import { describe, expect, it, vi, afterEach } from "vitest";
import worker from "../src/index.mjs";
import { observeMachineReader } from "../src/machine-readers.mjs";

// The notes in both languages: English at /notes/<slug>/, Spanish at
// /notas/<slug>/. One rule serves both, so every check here runs on each.
const BASE = "https://juanlentino.com";
const page = ({ html = "<html>", names = [] } = {}) =>
  `${html}<head><title>T</title>${names.map((n) => `<link rel="alternate" type="text/markdown" href="${BASE}${n}">`).join("")}</head>` +
  "<body><article><h1>T</h1><p>Prose.</p></article></body></html>";

function stubOrigin(body, headers = {}, status = 200) {
  const fn = vi.fn().mockImplementation(async () => new Response(body, { status, headers: { "content-type": "text/html", ...headers } }));
  vi.stubGlobal("fetch", fn);
  return fn;
}
const get = (path, headers = {}) => worker.fetch(new Request(BASE + path, { headers }), {});
const md = { accept: "text/markdown" };
const canonicals = (res) => (res.headers.get("link") || "").split(",").filter((l) => l.includes('rel="canonical"')).map((l) => l.trim());

afterEach(() => vi.unstubAllGlobals());

describe.each([["notes", "notas"], ["notas", "notes"]])("a note at /%s/<slug>/", (dir, other) => {
  it("answers its .md address with the bytes and the canonical of the negotiated page", async () => {
    const fn = stubOrigin(page({ names: [`/${dir}/a-note.md`] }));
    const byUrl = await get(`/${dir}/a-note.md?x=1`);
    // One request, for the page itself: without the query, and a redirect is
    // answered, not followed.
    expect(fn).toHaveBeenCalledTimes(1);
    const { url, redirect } = fn.mock.calls[0][0];
    expect({ url, redirect }).toEqual({ url: `${BASE}/${dir}/a-note/`, redirect: "manual" });
    expect(byUrl.status).toBe(200);
    expect(byUrl.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
    const negotiated = await get(`/${dir}/a-note/?ref=feed`, md);
    expect(canonicals(byUrl)).toEqual([`<${BASE}/${dir}/a-note/>; rel="canonical"`]);
    expect(canonicals(negotiated)).toEqual(canonicals(byUrl));
    expect(await byUrl.text()).toBe(await negotiated.text());
  });

  it.each([
    ["names no Markdown address", []],
    ["names the other language's address", [`/${other}/a-note.md`]],
    ["names another note's address", [`/${dir}/b-note.md`]],
  ])("answers the .md address with 404 when the page %s", async (_name, names) => {
    stubOrigin(page({ names }));
    const res = await get(`/${dir}/a-note.md`);
    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toContain("text/plain");
  });

  it("counts a read of the .md address as Markdown requested, surface html", () => {
    const written = [];
    const env = { SN_MR: { writeDataPoint: (d) => written.push(d) } };
    for (const path of [`/${dir}/a-note.md`, `/${dir}/a-note/`, `/${dir}.md`, `/${dir}/a/b.md`]) {
      observeMachineReader(new Request(BASE + path, { headers: { "user-agent": "GPTBot/1.2" } }), env, path);
    }
    expect(written.map((d) => d.blobs[9])).toEqual(["1", "0", "0", "0"]);
    expect(written[0].blobs[1]).toBe("html");
  });

  it("sends the list's own .md address and deeper paths to the origin as they are", async () => {
    for (const path of [`/${dir}.md`, `/${dir}/a/b.md`, `/${dir}/.md`, `/${dir}/a-note.md/`]) {
      const fn = stubOrigin("Not found", { "content-type": "text/plain" }, 404);
      expect((await get(path)).status).toBe(404);
      expect(fn.mock.calls[0][0].url).toBe(BASE + path);
    }
  });
});

it("the Spanish tag list, a page that names no Markdown address, answers 404 at /notas/etiquetas.md", async () => {
  const fn = stubOrigin(page({ html: '<html lang="es-AR">', names: ["/feed/markdown/"] }));
  expect((await get("/notas/etiquetas.md")).status).toBe(404);
  expect(fn.mock.calls[0][0].url).toBe(`${BASE}/notas/etiquetas/`);
});

describe("Content-Language of a page's Markdown", () => {
  // Both doors: the note's own address, and Accept on its page.
  const languages = async (html, headers) => {
    stubOrigin(page({ html, names: ["/notas/a-note.md"] }), headers);
    const doors = [await get("/notas/a-note.md"), await get("/notas/a-note/", md)];
    expect(doors.map((r) => r.status)).toEqual([200, 200]);
    expect(doors[1].headers.get("content-type")).toContain("text/markdown");
    return doors.map((r) => r.headers.get("content-language"));
  };

  it.each([
    ["the page's <html lang>", '<html lang="es-AR">', {}, "es-AR"],
    ["the same rule in English", '<html lang="en-US">', {}, "en-US"],
    ["the origin's header", "<html>", { "content-language": "es-AR" }, "es-AR"],
    ["the origin's header before the page's lang", '<html lang="en-US">', { "content-language": "es-AR" }, "es-AR"],
    ["none when neither says one", "<html>", {}, null],
    ["none for a page with no <html> tag", "", {}, null],
    ["none for an empty lang", '<html lang="">', {}, null],
    ["none for a lang that is not a language tag", '<html lang="es_AR\r\nx: y">', {}, null],
    ["none for a lang under another name", '<html xml:lang="es-AR" data-lang="es-AR">', {}, null],
  ])("is %s", async (_name, html, headers, expected) => {
    expect(await languages(html, headers)).toEqual([expected, expected]);
  });
});
