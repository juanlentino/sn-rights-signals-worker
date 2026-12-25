import { sign } from "web-bot-auth";
import { signerFromJWK } from "web-bot-auth/crypto";
import { thumbprint as jwkThumbprint } from "./hand-sign.mjs";

/**
 * Generate a keypair, sign a request with it, and return the request together
 * with the directory that publishes the matching public key.
 *
 * The fixture derives its own thumbprint rather than importing the module under
 * test, so a change in how that module derives one cannot silently agree with
 * itself. That is the whole point of a negative control.
 */
export async function signWithFixture(url, agent = "https://signature-agent.test") {
  const pair = await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"]);
  const publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
  const privateJwk = await crypto.subtle.exportKey("jwk", pair.privateKey);
  const pub = { kty: publicJwk.kty, crv: publicJwk.crv, x: publicJwk.x };
  const thumbprint = await jwkThumbprint(pub);

  const created = new Date();
  const expires = new Date(created.getTime() + 300_000);
  const unsigned = new Request(url, { headers: { "signature-agent": `"${agent}"` } });
  const f = await sign(unsigned, { signer: await signerFromJWK(privateJwk), created, expires });
  const headers = { Signature: f.signature, "Signature-Input": f.signatureInput };

  return {
    thumbprint,
    request: new Request(url, {
      headers: {
        "signature-agent": `"${agent}"`,
        // Cloudflare sets this on every real request; the directory-fetch
        // limiter (1.32.1) keys on it and refuses a request without it.
        "cf-connecting-ip": "203.0.113.7",
        Signature: headers["Signature"],
        "Signature-Input": headers["Signature-Input"],
      },
    }),
    directory: { keys: [pub] },
  };
}
