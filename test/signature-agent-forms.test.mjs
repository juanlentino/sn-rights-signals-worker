import { beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index.mjs";
import { handSign, keyPair } from "./helpers/hand-sign.mjs";
import { resolveSignatureState, signatureAgentOrigin, SIG_INVALID, SIG_UNSIGNED, SIG_VALID } from "../src/web-bot-auth.mjs";

const env = { WEBMCP_LIMITER: { limit: async () => ({ success: true }) } };
const PAGE = "https://juanlentino.com/notes/x";
let n = 0;
const agent = () => `https://agent-form-${++n}.test`; // a fresh origin: the directory cache is per origin
const originOf = (header, input) =>
  signatureAgentOrigin(new Request(PAGE, { headers: { "signature-agent": header, ...(input ? { "signature-input": input } : {}) } }));
const covering = (...keys) => `sig1=("@authority" ${keys.map((k) => `"signature-agent";key="${k}"`).join(" ")});created=1;keyid="k"`;

beforeEach(() => { vi.restoreAllMocks(); });

describe("Signature-Agent as a quoted string: unchanged", () => {
  it.each([
    ['"https://a.test"', "https://a.test"],
    ['  "https://a.test"  ', "https://a.test"],
    ['"https://a.test/some/path?q=1"', "https://a.test"],
    ['"https://a.test:8443"', "https://a.test:8443"],
    ['"http://a.test"', null],
    ['"https://127.0.0.1"', null],
    ['"https://2130706433"', null],
    ['"https://[::1]"', null],
    ['"https://x.localhost"', null],
    ['"https://a.test";type=directory', null],
    ['"https://a.test", "https://b.test"', null],
    ['""', null],
    ['"not a url"', null],
    ["https://a.test", null],
    ["a.test", null],
  ])("%s -> %s", (header, origin) => {
    expect(originOf(header)).toBe(origin);
  });
});

describe("Signature-Agent as a dictionary", () => {
  it.each([
    ["one member", 'g="https://agent.bot.goog"', undefined, "https://agent.bot.goog"],
    ["one member, with the type it has by default", 'g="https://a.test";type=directory', undefined, "https://a.test"],
    ["one member, with a path", 'g="https://a.test/x"', undefined, "https://a.test"],
    ["two members, the first covered", 'g="https://a.test", h="https://b.test"', covering("g"), "https://a.test"],
    ["two members, the second covered", 'g="https://a.test", h="https://b.test"', covering("h"), "https://b.test"],
    ["two members, neither covered", 'g="https://a.test", h="https://b.test"', covering(), null],
    ["two members, no Signature-Input", 'g="https://a.test", h="https://b.test"', undefined, null],
    ["two members, both covered", 'g="https://a.test", h="https://b.test"', covering("g", "h"), null],
    ["two members, one that is not there covered", 'g="https://a.test", h="https://b.test"', covering("z"), null],
    ["two members, one named in a parameter and not covered", 'g="https://a.test", h="https://b.test"', 'sig1=("@authority");nonce="signature-agent";key="g"', null],
    ["http", 'g="http://a.test"', undefined, null],
    ["an IPv4 literal", 'g="https://127.0.0.1"', undefined, null],
    ["an IPv4 literal in decimal", 'g="https://2130706433"', undefined, null],
    ["an IPv6 literal", 'g="https://[::1]"', undefined, null],
    ["localhost", 'g="https://localhost"', undefined, null],
    ["another discovery type", 'g="https://a.test/jwks";type=jwks_uri', undefined, null],
    ["a value that is not quoted", "g=https://a.test", undefined, null],
    ["a token value", "g=agent", undefined, null],
    ["a key with no value", "g", undefined, null],
    ["a list of values", 'g=("https://a.test")', undefined, null],
    ["an unclosed quote", 'g="https://a.test', undefined, null],
    ["one bad member beside a good one", 'g="https://a.test", h=5', covering("g"), null],
    ["not a URL", 'g="agent"', undefined, null],
  ])("%s", (_name, header, input, origin) => {
    expect(originOf(header, input)).toBe(origin);
  });
});

describe("a signed request with the dictionary form", () => {
  const DIR = "/.well-known/http-message-signatures-directory";

  async function run(opts, published) {
    const key = await keyPair();
    const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async () => new Response(JSON.stringify({ keys: published ?? [key.pub] })));
    const request = await handSign(PAGE, null, key, opts);
    return { result: await resolveSignatureState(request, env), spy, request };
  }
  const urls = (spy) => spy.mock.calls.map(([url]) => String(url));

  it("is valid when the signature covers the member", async () => {
    const a = agent();
    const { result, spy } = await run({ members: { g: a } });
    expect(result).toBe(SIG_VALID);
    expect(urls(spy)).toEqual([a + DIR]);
    expect(spy.mock.calls[0][1].redirect).toBe("manual");
  });

  it("asks only the covered member's directory when there are several", async () => {
    const [a, b] = [agent(), agent()];
    const { result, spy } = await run({ members: { g: a, h: b }, covers: ["h"] });
    expect(result).toBe(SIG_VALID);
    expect(urls(spy)).toEqual([b + DIR]);
  });

  it("is invalid when the one member sent is not covered, as the string form is", async () => {
    expect((await run({ members: { g: agent() }, covers: [] })).result).toBe(SIG_INVALID);
  });

  it("is unsigned, with no fetch, when several are sent and none is covered", async () => {
    const { result, spy } = await run({ members: { g: agent(), h: agent() }, covers: [] });
    expect(result).toBe(SIG_UNSIGNED);
    expect(spy).not.toHaveBeenCalled();
  });

  it("is unsigned, with no fetch, for http and for an IP literal", async () => {
    for (const g of ["http://agent-form.test", "https://10.0.0.1"]) {
      const { result, spy } = await run({ members: { g } });
      expect(result).toBe(SIG_UNSIGNED);
      expect(spy).not.toHaveBeenCalled();
    }
  });

  it("the license offer names the member that signed", async () => {
    const key = await keyPair();
    const [a, b] = [agent(), agent()];
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) =>
      String(input?.url ?? input).endsWith(DIR)
        ? new Response(JSON.stringify({ keys: [key.pub] }))
        : new Response("<html><head></head></html>", { headers: { "content-type": "text/html" } }));
    const res = await worker.fetch(await handSign(PAGE, null, key, { members: { g: a, h: b }, covers: ["h"] }), env);
    expect(res.headers.get("tdm-licence-offer")).toBe("conditional");
    expect(res.headers.get("tdm-licence-agent")).toBe(b);
  });
});
