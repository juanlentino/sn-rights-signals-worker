import { afterEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index.mjs";
import { PERMANENT_POLICY_VERSIONS, POLICY_VERSION } from "../src/constants.mjs";
import { classifySurface } from "../src/machine-readers.mjs";
import { tdmPolicyHtml } from "../src/tdm-policy-page.mjs";
import { POLICY_SECTIONS } from "../src/tdm-policy-terms.mjs";

// 1.42.0: each version of the policy keeps an address of its own.
const ORIGIN = "from the origin";
async function get(path, accept) {
  vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => new Response(ORIGIN, { status: 404 })));
  return worker.fetch(new Request(`https://juanlentino.com${path}`, { headers: accept ? { accept } : {} }), {});
}
const text = async (path, accept) => (await get(path, accept)).text();
const LD = "application/ld+json";
const sha256 = async (s) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");

afterEach(() => vi.unstubAllGlobals());

describe("permanent policy addresses", () => {
  // A new POLICY_VERSION needs a fixed copy of the one it replaces: without it
  // the old address stops answering, and this fails.
  it.each(["1.3", "1.4"])("%s answers as HTML, JSON and Markdown, with and without the slash", async (v) => {
    for (const path of [`/tdm-policy/${v}`, `/tdm-policy/${v}/`]) {
      const html = await get(path);
      expect(html.status).toBe(200);
      expect(html.headers.get("content-type")).toBe("text/html; charset=utf-8");
      expect(html.headers.get("vary")).toBe("Accept");
      expect(html.headers.get("tdm-reservation")).toBe("1");
      const body = await html.text();
      expect(body).toContain(`<meta name="tdm-policy-version" content="${v}">`);
      expect(body.match(/<link rel="canonical"[^>]*>/g)).toEqual([`<link rel="canonical" href="https://juanlentino.com/tdm-policy/${v}">`]);
      expect(body).not.toContain("<script");

      const json = await get(path, LD);
      expect(json.headers.get("content-type")).toBe("application/ld+json; charset=utf-8");
      expect(json.headers.get("vary")).toBe("Accept");
      // The document names this very address as its identifier.
      expect((await json.json()).uid).toBe(`https://juanlentino.com/tdm-policy/${v}`);

      const md = await get(path, "text/markdown");
      expect(md.headers.get("content-type")).toContain("text/markdown");
      expect(await md.text()).toContain(`Version ${v}`);
    }
    expect(PERMANENT_POLICY_VERSIONS).toContain(v);
  });

  it("lists the version in force", () => {
    expect(PERMANENT_POLICY_VERSIONS.at(-1)).toBe(POLICY_VERSION);
  });

  it("the version in force has the text of the main page", async () => {
    const strip = (s) => s.replace(/<link rel="canonical"[^>]*>/, "").replace(/<!-- The WebMCP bridge script;[^\n]*\n<script[^>]*><\/script>\n/, "");
    expect(strip(await text(`/tdm-policy/${POLICY_VERSION}`))).toBe(strip(tdmPolicyHtml()));
    expect(await text(`/tdm-policy/${POLICY_VERSION}`, LD)).toBe(await text("/tdm-policy/", LD));
  });

  it("an unknown version, or a deeper path, goes to the origin", async () => {
    for (const path of ["/tdm-policy/1.0", "/tdm-policy/1.2/", "/tdm-policy/1.5", "/tdm-policy/1.30", "/tdm-policy/1x3", "/tdm-policy/1.3/x", "/tdm-policy//", "/tdm-policy/1.3//"]) {
      const res = await get(path);
      expect(res.status, path).toBe(404);
      expect(await res.text(), path).toBe(ORIGIN);
      expect(classifySurface(path), path).toBe("html");
    }
  });

  it("reads of every policy address count as rights", () => {
    for (const path of ["/tdm-policy", "/tdm-policy/", "/tdm-policy/1.3", "/tdm-policy/1.3/", "/tdm-policy/1.4", "/tdm-policy/1.4/"]) {
      expect(classifySurface(path), path).toBe("rights");
    }
  });
});

describe("version 1.3 is the page as it was served", () => {
  // The three edits, undone, give the bytes of ledger record
  // rights-signals/tdm-policy/v10, whose content_hash is this one.
  it("differs from its ledger record by the script tag, the canonical and one line", async () => {
    const body = await text("/tdm-policy/1.3");
    const line = '\n<p>This is a fixed copy of version 1.3. The current version is <a href="https://juanlentino.com/tdm-policy/">1.4</a>.</p>\n';
    expect(body.split(line)).toHaveLength(2);
    const served = body
      .replace(line, "")
      .replace('href="https://juanlentino.com/tdm-policy/1.3">', 'href="https://juanlentino.com/tdm-policy/">')
      .replace("keep tag-free. -->\n", 'keep tag-free. -->\n<script type="module" src="https://juanlentino.com/webmcp/bridge.js" integrity="sha384-qMuHbfXTfqWRIqCXa017XswwUJnTM6qFhmW6EIkuGFrF+wxXZIhSeJT9hB0DrMV/" data-mcp-url="none"></script>\n');
    expect(await sha256(served)).toBe("14ae060115a77d102ba45ff62713549f57c3b3923b7d32eef203cafa846c190d");
  });

  it("keeps the JSON byte for byte", async () => {
    expect(await sha256(await text("/tdm-policy/1.3", LD))).toBe("9afcc0131e9803494242093350f92969341f2e74770b1f9c1b41954898e53bd1");
  });

  it("has the same sections 1, 2 and 3 as the version in force", async () => {
    const old = await text("/tdm-policy/1.3");
    for (const id of ["reservation", "grant", "unconditional"]) {
      const section = POLICY_SECTIONS.find((s) => s.id === id);
      expect(old, id).toContain(`<section id="${id}">\n<h2>${section.heading}</h2>\n${section.html.trim()}\n</section>`);
    }
  });

  it("grants and asks the same in its JSON as the version in force", async () => {
    // 1.3 wrote the same terms with two other key names and the sn: prefix.
    const ns = "https://juanlentino.com/ns/tdm#";
    const old = JSON.parse(
      (await text("/tdm-policy/1.3", LD))
        .replaceAll('"odrl:leftOperand"', '"leftOperand"')
        .replace(/"odrl:rightOperand": "sn:([a-z-]+)"/g, `"rightOperand": {"@id": "${ns}$1"}`)
        .replaceAll('"sn:', `"${ns}`),
    );
    const now = JSON.parse(await text("/tdm-policy/", LD));
    for (const key of ["@type", "profile", "assigner", "permission", `${ns}status`, `${ns}humanReadable`]) {
      expect(now[key], key).toEqual(old[key]);
    }
    expect(old[`${ns}note`]).toBe("");
  });
});
