/**
 * Web Bot Auth signature verification — a SENSOR, never a gate.
 *
 * Web Bot Auth (RFC 9421 HTTP Message Signatures, carried in Signature,
 * Signature-Input and Signature-Agent) lets an agent prove its identity
 * cryptographically instead of asserting it in a user-agent string anyone can
 * type. Cloudflare exposes the verdict as cf.bot_management.signed_agent, which
 * needs Enterprise with Bot Management; this zone does not have it, so the
 * check happens here — the same reasoning that put markdown negotiation in this
 * worker rather than renting it from a plan tier.
 *
 * NOTHING IN THIS MODULE MAY ALTER A RESPONSE. Every failure path resolves to
 * SIG_UNSIGNED, because "we could not tell" and "it did not sign" are the same
 * fact from the dataset's point of view, and neither is grounds for treating a
 * reader differently.
 *
 * @since 1.19.0
 */

import { parseSignatureAgentHeader, verify } from "web-bot-auth";
import { verifierFromJWK } from "web-bot-auth/crypto";
import { underWebmcpLimit } from "./webmcp-call.mjs";

export const SIG_UNSIGNED = "unsigned";
export const SIG_VALID = "valid";
export const SIG_INVALID = "invalid";
export const SIG_UNKNOWN_KEY = "unknown-key";

/**
 * Cheap synchronous gate. No network, no parsing, no crypto.
 *
 * This is the cost design of the whole feature: this worker runs on every
 * request to the zone, so a request that returns false here must cost two
 * header reads and nothing else. A test asserts that an unsigned request
 * performs no fetch at all.
 */
export function hasWebBotAuthHeaders(request) {
  return !!(request.headers.get("signature-input") && request.headers.get("signature"));
}

/**
 * The URI a Signature-Agent header names, or null. Two forms (1.42.0): a
 * structured STRING, "https://agent.example", and a DICTIONARY whose members
 * are strings, g="https://agent.example". Cloudflare's own troubleshooting list
 * names the unquoted form as the most common integration error, so an unquoted
 * or malformed value is treated as ABSENT rather than repaired: guessing what a
 * malformed header meant is how a sensor starts reporting things that were
 * never sent.
 *
 * Of several members, the one the signature covers is used, or none. A member
 * with another discovery type (jwks_uri, cimd) is absent too: this module reads
 * only the key directory at its fixed well-known path.
 */
function signatureAgentUri(request) {
  const raw = (request.headers.get("signature-agent") || "").trim();
  if (raw.startsWith('"')) return /^"([^"]+)"$/.exec(raw)?.[1] ?? null;
  if (!raw) return null;
  try {
    const { entries } = parseSignatureAgentHeader(raw);
    const key = entries.length === 1 ? entries[0].label : coveredAgentKey(request.headers.get("signature-input"));
    const entry = entries.find((e) => e.label === key);
    return entry?.type === "directory" ? entry.uri : null;
  } catch {
    return null;
  }
}

/**
 * The one Signature-Agent member named in the covered components, else null. A
 * component opens its list or follows a space; a parameter value follows "=".
 */
function coveredAgentKey(signatureInput) {
  const keys = new Set([...(signatureInput || "").matchAll(/[( ]"signature-agent";key="([^"]+)"/g)].map((m) => m[1]));
  return keys.size === 1 ? [...keys][0] : null;
}

/** The origin whose key directory is asked: https on a public hostname, whichever form named it. */
export function signatureAgentOrigin(request) {
  const uri = signatureAgentUri(request);
  if (!uri) return null;
  try {
    const url = new URL(uri);
    return url.protocol === "https:" && isPublicHostname(url.hostname) ? url.origin : null;
  } catch {
    return null;
  }
}

/**
 * 1.32.1 (2026-10-16 audit L1): the requester names the host we fetch, so a
 * host that is an IP literal or localhost is never fetched. The WHATWG URL
 * parser has already folded decimal, hex and octal IPv4 spellings
 * ("https://2130706433") to dotted form, so one dotted-quad test covers them.
 */
function isPublicHostname(hostname) {
  const h = hostname.toLowerCase().replace(/\.$/, "");
  if (h === "localhost" || h.endsWith(".localhost")) return false;
  if (h.startsWith("[")) return false;                     // IPv6 literal
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h)) return false;     // IPv4 literal
  return true;
}

/** The keyid is the JWK thumbprint of the signing key, not a free-form name. */
export function keyIdFromSignatureInput(header) {
  if (typeof header !== "string") return null;
  const m = /;keyid="([^"]+)"/.exec(header);
  return m ? m[1] : null;
}

const DIRECTORY_PATH = "/.well-known/http-message-signatures-directory";
const DIRECTORY_TTL_S = 21600;       // 6 hours, positive
const DIRECTORY_FAIL_TTL_S = 900;    // 15 minutes, negative
const MAX_DIRECTORY_BYTES = 64 * 1024;
const FETCH_TIMEOUT_MS = 2000;

/**
 * Resolve an agent's published Ed25519 keys.
 *
 * Cached in the Cache API keyed by directory URL — a directory IS an HTTP
 * response, and colo-local caching is sufficient for a key set that rotates on
 * the order of months. FAILURES ARE CACHED TOO, on a shorter TTL: without that,
 * one broken or hostile directory means one outbound fetch per request, which
 * is the cost failure this whole design exists to avoid.
 *
 * Every failure returns [] rather than throwing. A caller cannot distinguish
 * "no keys" from "fetch failed", and must not: both mean the signature cannot
 * be checked, and both resolve to unsigned.
 */
export async function fetchDirectoryKeys(origin, admit = async () => true) {
  const url = origin + DIRECTORY_PATH;
  const cache = caches.default;
  const cacheKey = new Request(url, { method: "GET" });

  const hit = await cache.match(cacheKey);
  if (hit) {
    try {
      const body = await hit.json();
      return Array.isArray(body?.keys) ? body.keys : [];
    } catch {
      return [];
    }
  }

  // 1.32.1 (2026-10-16 audit L1): only a cache MISS costs an outbound fetch to
  // a host the requester chose, so only a miss spends the per-IP budget. Over
  // it, return [] (unsigned) and cache nothing: the refusal is about this
  // requester, not the directory, and must not poison it for everyone else.
  if (!(await admit())) return [];

  let res;
  try {
    // manual, not follow: the requester names this URL in its Signature-Agent
    // header, so a redirect would let it point our fetch at any host. Keys must
    // come from the host that was named; any 3xx is a failed key fetch below.
    res = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { accept: "application/http-message-signatures-directory+json, application/json" },
    });
  } catch {
    await cache.put(cacheKey, emptyDirectory(DIRECTORY_FAIL_TTL_S));
    return [];
  }

  if (!res.ok) {
    await cache.put(cacheKey, emptyDirectory(DIRECTORY_FAIL_TTL_S));
    return [];
  }

  const text = await readCapped(res, MAX_DIRECTORY_BYTES);
  if (text === null) {
    await cache.put(cacheKey, emptyDirectory(DIRECTORY_FAIL_TTL_S));
    return [];
  }

  let keys = [];
  try {
    const body = JSON.parse(text);
    keys = Array.isArray(body?.keys) ? body.keys : [];
  } catch {
    await cache.put(cacheKey, emptyDirectory(DIRECTORY_FAIL_TTL_S));
    return [];
  }

  await cache.put(
    cacheKey,
    new Response(JSON.stringify({ keys }), {
      headers: {
        "content-type": "application/json",
        "cache-control": `public, max-age=${DIRECTORY_TTL_S}`,
      },
    })
  );
  return keys;
}

/**
 * The body as text, or null when it exceeds `cap` bytes. A declared
 * content-length over the cap is refused unread; otherwise the stream is read
 * chunk by chunk and cancelled the moment it passes the cap, so a hostile
 * directory never gets buffered whole.
 */
async function readCapped(res, cap) {
  if (Number(res.headers.get("content-length")) > cap) {
    res.body?.cancel().catch(() => {});
    return null;
  }
  if (!res.body) return "";
  const reader = res.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > cap) {
        reader.cancel().catch(() => {});
        return null;
      }
      chunks.push(value);
    }
  } catch {
    return null;
  }
  const buf = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) { buf.set(c, off); off += c.byteLength; }
  return new TextDecoder().decode(buf);
}

function emptyDirectory(ttl) {
  return new Response(JSON.stringify({ keys: [] }), {
    headers: { "content-type": "application/json", "cache-control": `public, max-age=${ttl}` },
  });
}

/**
 * Four states, never two.
 *
 * Collapsing these to signed/unsigned would erase the two populations that
 * would matter first if this ever became a gate: an agent signing incorrectly,
 * and an agent signing with a key nobody vouches for.
 *
 * An EMPTY or unreachable directory reads as `unsigned`, not `unknown-key` —
 * "the agent published nothing" and "we could not reach what it published" are
 * the same evidence, and neither says anything about the key itself.
 * `unknown-key` is reserved for a directory that answered, published keys, and
 * did not include this one in a form that can be imported.
 *
 * Anything unexpected resolves to SIG_UNSIGNED. This function has no failure
 * mode that reaches the caller.
 */
export async function resolveSignatureState(request, env) {
  try {
    if (!hasWebBotAuthHeaders(request)) return SIG_UNSIGNED;

    const origin = signatureAgentOrigin(request);
    const keyId = keyIdFromSignatureInput(request.headers.get("signature-input"));
    if (!origin || !keyId) return SIG_UNSIGNED;

    // Per-IP cap on directory fetches, on the existing WEBMCP_LIMITER binding
    // under its own "wba-dir:" bucket. Unbound or failing means no fetch.
    const keys = await fetchDirectoryKeys(origin, () => underWebmcpLimit(request, env, "wba-dir:"));
    if (keys.length === 0) return SIG_UNSIGNED;

    // verifierFromJWK names each key by its JWK thumbprint, which is what a
    // keyid must be. An x that is not 32 bytes of base64url is skipped before
    // the import, which is the slow step; the import ignores ASCII white space
    // and takes + and / too, so the test does the same.
    let verifier = null;
    for (const jwk of keys) {
      if (jwk?.kty !== "OKP" || jwk?.crv !== "Ed25519" || typeof jwk?.x !== "string") continue;
      if (!/^[\w+/-]{43}=?$/.test(jwk.x.replace(/[\t\n\f\r ]/g, ""))) continue;
      const v = await verifierFromJWK({ kty: jwk.kty, crv: jwk.crv, x: jwk.x }).catch(() => null);
      if (v?.keyid === keyId) { verifier = v; break; }
    }
    if (!verifier) return SIG_UNKNOWN_KEY;

    try {
      // 1.38.0: web-bot-auth 0.2.0. Only kty/crv/x go to the verifier, so a
      // directory JWK's own alg or kid never changes the verdict. maxAge is
      // lifted (0.2.0 defaults to 24 hours; `expires` alone bounds a
      // signature here, as before). Infinity is refused, so the largest
      // finite value. 0.2.0 also requires `alg`, a matching algorithm, bare
      // @authority or @target-uri covered, Signature-Agent covered when
      // sent, and a canonical nonce; those have no switch, and fail here.
      const verified = await verify(request, {
        resolver: async () => verifier,
        algorithms: ["ed25519"],
        maxAge: Number.MAX_SAFE_INTEGER,
      });
      // The member that was verified is the one whose directory was asked.
      return new URL(verified.signatureAgent.uri).origin === origin ? SIG_VALID : SIG_INVALID;
    } catch {
      // verify() throws on a bad signature, an expired `expires`, or a
      // component mismatch. All three are the same finding: it signed, and the
      // signature does not hold.
      return SIG_INVALID;
    }
  } catch {
    return SIG_UNSIGNED;
  }
}
