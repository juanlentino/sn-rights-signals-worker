import { describe, expect, it } from "vitest";
import { fullRobotsTxt, originTail, OWNED_ROBOTS_HEADER } from "../src/robots-block.mjs";

// Wired into robots.mjs as of 2026-07-23 (the owner disabled Cloudflare's
// "Managed robots.txt" toggle, making full ownership safe — see robots.mjs).

describe("originTail", () => {
  it("returns the whole text when no Cloudflare marker is present", () => {
    expect(originTail("Disallow: /tools/\n")).toBe("Disallow: /tools/");
  });

  it("strips everything up to and including the Cloudflare end marker", () => {
    const raw = "preamble\n\n# END Cloudflare Managed Content\n\nDisallow: /tools/\n";
    expect(originTail(raw)).toBe("Disallow: /tools/");
  });
});

// Resolves which group a rule actually lands in, the way RFC 9309 §2.2.1
// does: a rule belongs to the nearest PRECEDING user-agent line, and only a
// user-agent line closes a group — not a blank line, not a comment, not an
// "# END ..." marker. A toContain() assertion cannot see any of this, which
// is exactly how the misbinding survived: the line was always present, it
// just governed meta-externalagent instead of *.
function groupFor(robotsTxt, rule) {
  let agent = null;
  for (const line of robotsTxt.split("\n")) {
    const ua = line.match(/^\s*user-agent\s*:\s*(.+)$/i);
    if (ua) agent = ua[1].trim();
    else if (line.trim().toLowerCase() === rule.toLowerCase()) return agent;
  }
  return null;
}

describe("fullRobotsTxt", () => {
  // v1.15.0: the bare rule is spliced into the wildcard group, so it is no
  // longer a separate tail below the block. Derived from OWNED_ROBOTS_HEADER
  // rather than retyped so the two can never drift apart.
  it("is exactly the owned header with the hoisted rule + License: + Sitemap: lines (v1.15.0 contract)", () => {
    const out = fullRobotsTxt("Disallow: /tools/");
    const withTools = OWNED_ROBOTS_HEADER.replace("Allow: /\n", "Allow: /\nDisallow: /tools/\n");
    expect(out).toBe(`${withTools}\n\nLicense: https://juanlentino.com/license.xml\nSitemap: https://juanlentino.com/wp-sitemap.xml\n`);
  });

  it("binds a bare origin rule to User-agent: *, not to the last crawler block", () => {
    expect(groupFor(fullRobotsTxt("Disallow: /tools/"), "Disallow: /tools/")).toBe("*");
  });

  it("leaves a rule that already belongs to an origin group where the origin put it", () => {
    const out = fullRobotsTxt("User-agent: Foo\nDisallow: /bar");
    expect(groupFor(out, "Disallow: /bar")).toBe("Foo");
  });

  it("keeps group-independent origin records in the tail rather than hoisting them", () => {
    const out = fullRobotsTxt("# origin note\nDisallow: /tools/");
    expect(out).toContain("# origin note");
    expect(groupFor(out, "Disallow: /tools/")).toBe("*");
  });

  it("omits the blank tail gap when there is no origin tail (v1.6.1 contract)", () => {
    const out = fullRobotsTxt("");
    expect(out).toBe(`${OWNED_ROBOTS_HEADER}\n\nLicense: https://juanlentino.com/license.xml\nSitemap: https://juanlentino.com/wp-sitemap.xml\n`);
  });
});

describe("Sitemap pointer guarantee (v1.6.1)", () => {
  it("appends the Sitemap line when no source provides one (the live regression: a physical origin robots.txt bypasses WordPress's pointer)", () => {
    const out = fullRobotsTxt("Disallow: /tools/");
    expect(out).toContain("Sitemap: https://juanlentino.com/wp-sitemap.xml");
    expect(out.trimEnd().split("\n").at(-1)).toContain("Sitemap:");
  });

  it("appends it on the empty-tail fallback too (origin 4xx path)", () => {
    expect(fullRobotsTxt("")).toContain("Sitemap: https://juanlentino.com/wp-sitemap.xml");
  });

  it("is idempotent: an origin tail that already carries a Sitemap line is left alone", () => {
    const out = fullRobotsTxt("Sitemap: https://juanlentino.com/wp-sitemap.xml\nDisallow: /tools/");
    expect(out.match(/Sitemap:/g)).toHaveLength(1);
  });
});

// 1.42.0: the shared AI training signal of an individual IETF draft
// (draft-kelley-aipref-training-preference-signal-01).
describe("shared AI training group (1.42.0)", () => {
  const GROUP = "User-Agent: __usage_ai-training\nDisallow: /";
  const out = fullRobotsTxt("Disallow: /tools/");

  it("is present exactly once, spelled as the draft spells it", () => {
    expect(out.split(`\n${GROUP}\n`)).toHaveLength(2);
    expect(out.match(/__usage_ai-training/g)).toHaveLength(1);
  });

  it("leaves a bare origin rule in User-agent: *", () => {
    expect(groupFor(out, "Disallow: /tools/")).toBe("*");
    expect(out.match(/^Disallow: \/tools\/$/gm)).toHaveLength(1);
  });

  it("closes the last crawler's group, so nothing of that group changes", () => {
    expect(out).toContain("User-agent: meta-externalagent\nDisallow: /\n\n#");
  });

  it("keeps one Content-Signal line, with the same bytes", () => {
    expect(out.match(/^\s*content-signal\s*:.*$/gim)).toEqual([
      "Content-Signal: search=yes,ai-train=no,ai-input=yes,use=reference",
    ]);
  });

  it("names the draft and the conditional license in the comment above it", () => {
    const comment = out.slice(out.indexOf("User-agent: meta-externalagent"), out.indexOf(GROUP));
    expect(comment).toContain("https://www.ietf.org/archive/id/draft-kelley-aipref-training-preference-signal-01.txt");
    expect(comment).toContain("https://juanlentino.com/tdm-policy/#grant");
    expect(comment).toMatch(/draft/);
  });
});

describe("the use=reference note (1.42.0)", () => {
  it("says Cloudflare documents the field, and that nothing here depends on it", () => {
    expect(OWNED_ROBOTS_HEADER).not.toMatch(/NOT part of the Cloudflare/);
    expect(OWNED_ROBOTS_HEADER).toMatch(/Cloudflare documents a "use" field/);
    expect(OWNED_ROBOTS_HEADER).toMatch(/NOT load-bearing/);
  });
});
