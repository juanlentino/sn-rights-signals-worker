# Changelog

## Unreleased

## 1.43.0 - 2026-12-29

### Added
- **A Spanish note has its Markdown at its own address, `/notas/<slug>.md`, as an English note does at `/notes/<slug>.md`.** The rules are the same ones: it answers only when the note's page names that exact address, the answer carries the canonical `Link` header of `/notas/<slug>/` at both Markdown doors (the `.md` address and `Accept: text/markdown`), and the read counts as Markdown requested. One pattern decides all three for both languages. Tests: `test/note-markdown-languages.test.mjs` runs each check on both languages, and pins the one request the address sends: the note's page, without the query, a redirect not followed.
- **The Markdown of a page says its language.** `Content-Language` is the origin's own header, or else the page's `<html lang>` (`es-AR` on a Spanish page, `en-US` on an English one). A page that states no language gets no header.

### Changed
- **wrangler 4.153.0 -> 4.164.0** (development only; the lockfile also moves miniflare to 5.20261117.0-beta and workerd to 1.20261117.1, the builds wrangler 4.164.0 pins, all with SLSA provenance). From Dependabot #141.

## 1.42.0 - 2026-12-28

Policy version 1.4. No term in sections 1, 2 or 3 changed.

### Added
- **`/robots.txt` carries the shared AI training group** of an individual IETF draft ([draft-kelley-aipref-training-preference-signal-01](https://www.ietf.org/archive/id/draft-kelley-aipref-training-preference-signal-01.txt)): `User-Agent: __usage_ai-training` with `Disallow: /`. The comment above it says that it is a draft and that the conditional training license still stands for a party that accepts it. The file keeps one `Content-Signal` line with the same value, a bare origin rule still joins `User-agent: *`, and the weekly crawler-list check skips the token, which names a use and not a crawler.
- **Permanent addresses for the policy: `/tdm-policy/1.3` and `/tdm-policy/1.4`**, with or without a trailing slash, as HTML, JSON or Markdown like `/tdm-policy/`. 1.3 is a fixed copy of the bytes it was served as, with its own canonical, without the WebMCP script tag and with one line that names the current version; a test undoes those edits and compares the hash with the public ledger record. 1.4 is rendered from the current text, also without the tag. Any other version goes to the origin as before. Reads of these addresses count as `rights`, and the policy links to the ledger records of 1.1 and 1.2.
- **`Signature-Agent` is read as a dictionary too** (`g="https://agent.example"`), with the parser `web-bot-auth` already exports. Of several members, the one the signature covers is used, or none. https, a public hostname, no redirects, the size cap and the fixed directory path apply to both forms; the quoted string reads as before, and an unquoted or malformed value counts as absent.

### Changed
- **The JSON form of the policy follows the [TDMRep report](https://www.w3.org/community/reports/tdmrep/CG-FINAL-tdmrep-20240510/).** `@context` is exactly the two values it requires, `tdm:mine` resolves to `http://www.w3.org/ns/tdmrep#mine`, and the constraint resolves to ODRL's own terms; the contact addresses (`vcard:hasURL`) read as plain text under the two contexts, as in the report's own example. **For a program that reads this JSON by key name:** two keys changed name, `odrl:leftOperand` to `leftOperand` and `odrl:rightOperand` to `rightOperand`; the value of `rightOperand` is now an object, `{"@id": "https://juanlentino.com/ns/tdm#search"}`; the `sn:` keys are written as full addresses (`https://juanlentino.com/ns/tdm#version`), which they already resolved to; and the empty `sn:note` is gone. The permissions, the duty and its conditions are the same, and a test compares them with 1.3. `/tdm-policy/1.3` keeps the old form.
- **`/robots.txt` is sent with `cache-control: public, max-age=3600`** whenever the Worker composes the body, instead of the origin's value; the origin's `Age` and `Expires` are dropped with it. The 5xx, 429 and 3xx passthroughs are unchanged.
- **The license links are typed `application/rsl+xml`** ([RSL 1.0](https://rslstandard.org/rsl), 4.5 and 4.6.1): the `Link` header on every response and the policy page's link tag. `/license.xml` itself is still served as `application/xml`.
- **The note on `use=reference`** in `/robots.txt` and in the policy's appendix says that Cloudflare documents a `use` field, with the value `reference`, as an optional extension to Content Signals that it is testing. Nothing here depends on it, and the served value is the same.
- The live check asserts the training group and the typed license link, and compares the ODRL duty's conditions and attribution standard with their exact addresses.
- README: the `echoes` view of the machine-readers endpoint is documented.

## 1.41.1 - 2026-12-25

### Fixed
- **The WebMCP bridge finds the tool-registration object where current Chrome keeps it.** Chrome moved it from `navigator.modelContext` to `document.modelContext` and removed the old address in 152, so the bridge registered nothing from that version on. It now looks at `document.modelContext`, then `navigator.modelContext`, then `window.agent`. A browser without WebMCP still registers nothing. The bridge's bytes change, so its `integrity` hash changes on every page that carries the tag. Tests: `test/webmcp-bridge-client.test.mjs` adds a case for a window that has only `document.modelContext`, also run on the composed source; red without the change.

### Changed
- **The Web Bot Auth check uses the key id `web-bot-auth` already computes.** The Worker's own thumbprint code and the direct `jsonwebkey-thumbprint` dependency are gone; `web-bot-auth` stays at 0.2.0. One verdict differs: a `keyid` that matches a directory key which cannot be imported is recorded as `unknown-key`, not `invalid`.

### Removed
- Two functions with no caller in the Worker (`appendLicenseOnly`, `strippedForwardUrl`) and two re-exports. Nothing served changes.
- The `postcss` override. vite asks for a newer `postcss` itself; the lockfile moves `postcss` to 8.5.35 and `source-map-js` to 1.3.0, both test tooling.

## 1.41.0 - 2026-12-22

### Changed
- **A preview Meta makes of a coded CV link, `/cv/CODE`, is a share echo, as one of `/r/CODE` is.** The echoes read keeps Meta's fetches of coded links; the plugin reads the code out of the path and leaves the rest of `/cv/` out. Test: `test/share-echoes.test.mjs`.

### Security
- **`ws` is held at 8.23.0 or later.** An `overrides` entry moves the test tooling's `ws` from 8.21.3 to 8.23.1. Versions before 8.23.0 can be made to run out of memory by a flood of pings (GHSA-37g9-w4hg-h9qr). `ws` is a development dependency of miniflare here: the deployed Worker never included it.
- **Dependabot holds wrangler below 4.165.0.** From 4.165.0 wrangler depends on `cloudflare` 5.2.0, which brings 42 packages with no provenance attestation; the attestation gate refused the bump and the allowlist was not widened for it (owner, 2026-12-09). Lift the ignore in `.github/dependabot.yml` when wrangler moves to `cloudflare` 7 or later.

## 1.40.1 - 2026-11-22

### Fixed
- **`/robots.txt` appends the origin's file whole, never a `304` or a partial answer.** The request was forwarded with the client's validators, and the origin's `ETag` and `Last-Modified` rode the rewritten file, so a crawler revalidating its copy could draw a `304` (or a `206` for a `Range`) from the origin, which the Worker answered as a `200` holding the owned block alone, without the origin's `Disallow` and `Sitemap` lines. `If-None-Match`, `If-Modified-Since`, `If-Match`, `If-Unmodified-Since`, `If-Range` and `Range` are no longer forwarded on this route, and the composed file carries no `ETag` or `Last-Modified`. An origin redirect (any 3xx) now passes through unchanged; it used to become that same bare `200`. Unchanged, and deliberate (RFC 9309): an origin 4xx still answers `200` with the owned block, and a 5xx or 429 passes through.
- **A rewritten page no longer carries the origin's `Last-Modified`.** The `ETag` was already re-keyed per bridge release, but an `If-Modified-Since` revalidation could still draw a `304` and keep a page whose injected `integrity` attribute no longer matched `/webmcp/bridge.js`. The injector drops `Last-Modified`, and a page request's `If-Modified-Since` is not forwarded to the origin. That is decided by path (the `html` surface), since the type is not known before the fetch: assets, feeds, sitemaps and the REST API keep their `304`s, and a request without the header is forwarded as the same object as before. `If-None-Match` is still forwarded; the re-keyed `ETag` never matches the origin's.
- **Only a `GET` is converted to Markdown.** A `POST` or `HEAD` with `Accept: text/markdown` was converted too, and could fetch the Markdown file the origin names. A `POST` now gets the origin's answer as it is, and a `HEAD` passes through to the origin as the HTML answer (matching a `GET`'s Markdown headers would cost a second origin request for the named file). `/notes/<slug>.md` is unchanged and still answers `HEAD`.
- **Only a `GET` writes a share echo.** A request of any method with a preview agent wrote a row. This narrows the write and does not bound it: a `GET` with a `WhatsApp/2.x.y` agent on any path still writes one.
- Tests: 12 added (4 in `test/robots.test.mjs`, 1 in `test/html-injector.test.mjs`, 6 in `test/markdown-negotiation.test.mjs`, 1 in `test/share-echoes.test.mjs`); 11 are red without the change, and the twelfth (an asset, a feed and an admin path still forward `If-Modified-Since` as the same request object) is red when the path check is removed.

## 1.40.0 - 2026-11-15

### Added
- **Meta's previews for Instagram and Facebook are share echoes, recognized by Meta's network.** On 2026-11-15 an Instagram DM of `/resume` drew two fetches from Meta data centers (Boardman and Luleå) with an ordinary phone-browser agent that even ran the page's beacon, and no echo was written, because only the user agent was checked. A page fetch with a browser agent (`Mozilla/…`, and not a declared crawler such as `Mozilla/5.0 (compatible; FacebookBot/1.0; …)`) from Meta's network (`cf.asn` 32934, or an organization starting `Facebook` or `Meta Platforms` when the edge sends no number) now writes a `meta` echo. A new blob5 says how the family was matched, `agent` or `network`; the ASN, organization, IP and user agent are never stored. Meta's named crawlers (`meta-externalagent`, `meta-externalfetcher`) still write nothing, and every agent rule is unchanged. The read returns blob5 as `via` and lets a network-matched Meta row through both of its share filters (off `/r/`, unverified), since the network is its proof and it is a send, not a crawl; rows written before this read `via` empty and filter as before. The plugin release after 2026.11.43 reads `via` (older plugins ignore it). `test/share-echoes.test.mjs` adds 2 checks (a Meta-network phone browser by number and by name, nothing stored about the network; the same browser elsewhere, Meta's trainer and a Mozilla-first declared crawler such as FacebookBot write nothing) and pins the read; 3 checks are red without the change.

## 1.39.0 - 2026-11-14

### Added
- **Share echoes: each link-preview fetch of a page is recorded as one row (owner decision 2026-11-14).** When a link to the site is pasted into WhatsApp, Messenger, LinkedIn, Slack, Discord, Telegram, X or Apple Messages, that app fetches the page within seconds to build a preview. `src/share-echoes.mjs` writes one row per such fetch to the new `sn_share_echoes` dataset (binding `SN_ECHO`): the preview family, the path, the time and whether Cloudflare verified the fetcher (blob1 to blob4, verified from the zone's `x-sn-verified-bot` header, because a preview agent is easy to spoof: 20 of 20 Discordbot reads in the last 14 days came from Google's cloud). Nothing else is stored: no IP address, no user agent, no query string, no visitor identifier. Families come from a fixed list: `meta` (`facebookexternalhit`, Meta's preview fetcher for Facebook, Instagram and Messenger), `whatsapp` (`WhatsApp/<full version>`, from the sender's device), `linkedin`, `slack`, `discord`, `telegram`, `x`, `apple-messages` (the `facebookexternalhit/1.1 Facebot Twitterbot/1.0` agent Messages sends from the sender's own device) and `other-preview` (Teams, Bluesky, Mastodon in both orders of its agent, Snapchat's preview service, KakaoTalk, Embedly, Iframely, Reddit, Pinterest, and two apps that borrow another's name: Signal, which sends exactly `WhatsApp/2`, and LINE, which sends `facebookexternalhit/1.1;line-poker/1.0`). The list is its own, most specific first, because Telegram's agent names TwitterBot and Apple's names facebookexternalhit, so the taxonomy's first match would file both under another app. `meta-externalagent` and `meta-externalfetcher` are left out on purpose: Meta files the first as its training crawler and the second as an AI agent fetching at a user's request, and `facebookcatalog` is its product-catalog crawler. Pages only (surface `html`); the site's own tools never write an echo; the machine-readers sensor and every response are unchanged. The plugin reads the rows through the existing read endpoint with `view=echoes` (per event, newest first, at most 5,000 rows, 1 to 90 days). The read spends that cap on shares only: Meta rows off an `/r/` link and unverified rows claiming Meta, LinkedIn, Slack, Discord or X stay in the dataset and are not read, because Meta's own re-fetching (about 300 pages a day) would otherwise fill the cap and cut off older shares. Agent tokens are the crawler forms only: WhatsApp's fetcher starts with `WhatsApp/`, Mastodon's is `http.rb/… (Mastodon/…`, and a bare `snapchat` or `viber` is left out because those name the apps' own in-app browsers, which are people. `test/share-echoes.test.mjs` adds 12 checks: each family; an in-app browser and an ordinary browser write nothing; no IP, user agent or query string is stored; the read; and two through the Worker itself. The storage check is red when the user agent is written, and a Worker check is red when the call is removed.

## 1.38.3 - 2026-11-10

### Fixed
- **Accept-negotiated Markdown names its HTML page as canonical, as `/notes/<slug>.md` already did.** A note asked for with `Accept: text/markdown` returned the same bytes as the `.md` route but no `Link: rel="canonical"`. The converted twin of `/notes/<slug>/` now sends `<https://<host>/notes/<slug>/>; rel="canonical"`, built by the same helper the `.md` route uses and from the path only, so a query string never enters it. The origin's own `Link` header now rides the Markdown too, so its other relations survive, and when it already names a canonical none is added. Any other page whose canonical the edge cannot know gets none. The HTML, a failed conversion and the origin's own Markdown file are unchanged; `Vary: Accept` is unchanged. `test/negotiated-canonical.test.mjs` adds 5 checks; the three canonical and Link checks are red without the change.

## 1.38.2 - 2026-11-02

### Fixed
- **A browser prerender or prefetch is no longer counted as a machine read (owner decision).** A request whose `Sec-Purpose` contains `prerender` or `prefetch`, or whose legacy `Purpose` header is `prefetch`, may never be seen, so `observeMachineReader` now records nothing for it: no aggregate row and no rights-detail row. The response is served unchanged. Same check as sn-analytics' beacon gate. `test/prerender-skip.test.mjs` adds 4 checks (three headers not recorded with an identical response, a normal read still recorded); the three header checks are red without the change, and disabling either header test or the early return turns them red again.

## 1.38.1 - 2026-11-02

### Fixed
- **The operations PDF counts as a résumé PDF read, not a page read.** WordPress serves it at `/resume/<file>.pdf` (`JuanLentino_Resume_Operations.pdf` by default, the name an admin setting), not under `/wp-content/uploads/resume/`, so the résumé PDF match missed it: its machine reads filed under surface `html` with an empty `resume_format`, and the Machine readers Résumé panel never saw them. The match now covers both directories, one path segment, PDFs only, so those reads land in surface `resume` with blob17 `pdf`, beside the music PDF and the Spanish CV. What moves: reads of `/resume/<file>.pdf` leave `html`. No new value: the plugin already accepts `resume` and `pdf`. `/cv/<file>.pdf`, a deeper path and a `.pdf.html` stay `html`. The noindex rule is unchanged and still covers the uploads directory only. `test/resume-surface.test.mjs` adds 2 checks and one line to the format check: the new check and that line are red without the change, and the lookalike check fails if the match widens to `/cv/`.

## 1.38.0 - 2026-11-02

### Changed
- **Web Bot Auth verification moves to web-bot-auth 0.2.0, with its stricter rules (owner decision).** A signed request that 1.37 recorded as `valid` now reads `invalid` when its Signature-Input:
  - has no `alg` parameter;
  - has an `alg` that does not name the key's algorithm (only `ed25519` is accepted);
  - covers neither bare `@authority` nor bare `@target-uri`;
  - does not cover the `Signature-Agent` header the request sent;
  - carries a `nonce` that is not 64 bytes in canonical base64 or unpadded base64url.

  Signers built on Cloudflare's library, either version, already meet all five. Every other verdict is unchanged: no 24-hour age cap is added (0.2.0's default `maxAge` is lifted), and only a directory key's `kty`, `crv` and `x` reach the verifier, so its own `alg` or `kid` still does not matter. Still a sensor: no response changes.
- **The expiry second.** 0.2.0 compares `expires` in whole seconds, 0.1.3 in milliseconds, so a signature is now `valid` until the end of the second its `expires` names, up to one second longer than before.

### Tests
- `test/web-bot-auth-equivalence.test.mjs`: 24 checks against a WebCrypto-only signer (`test/helpers/hand-sign.mjs`), written against 0.1.3 before the port. The five rows above flip to `invalid`; the rest keep their 0.1.3 verdict. New: `@target-uri` coverage is valid, and the expiry second (valid 500 ms in, invalid at the next second). Mutation-checked: accepting a failed verify (15 red), dropping the `maxAge` lift, passing the whole JWK, skipping the thumbprint match, and expiring by milliseconds each go red.

## 1.37.4 - 2026-11-02

### Changed
- **wrangler 4.151.1 -> 4.152.0** (dev only; the lockfile also moves miniflare to 5.20261019.2-beta and workerd to 1.20261019.1, the builds wrangler 4.152.0 pins, all with SLSA provenance). The safe part of Dependabot #112.
- **Dependabot skips `@cloudflare/vitest-pool-workers` 0.23.0.** That release ships no provenance attestation, so the dependency-provenance gate refuses it; the same `ignore` entry and comment as sn-remote-mcp-worker (its PR #84). A later release is proposed and gated again.

### Not taken from #112
- **vitest 5.0.5:** `@cloudflare/vitest-pool-workers` peers on vitest ^4.1.0, so `npm ci` fails with ERESOLVE (#112's own CI). Stays on 4.1.12.
- **web-bot-auth 0.1.3 -> 0.2.0:** breaking API change on a runtime signature-verification path; ported in its own PR.

## 1.37.3 - 2026-11-01

### Fixed
- **A refused Markdown alternate is logged.** When the file a page names in its `Link` header answers anything but a 200 `text/markdown`, the Worker falls back to converting the HTML, and until now said nothing: only a thrown fetch logged. It now logs one `console.warn` with the file's path and the status it answered (a 200 there means the type was not Markdown). The path only: no query value, no header. `test/origin-markdown.test.mjs` checks one warning on a 404 and on an HTML answer, none on success, and no `lane` in the line; red without the log.

### Tests
- **The lane is pinned end to end.** The origin stub in `test/origin-markdown.test.mjs` routed by path only, so a Worker that dropped `?lane=operations` on either fetch still passed. It now routes by path and query, and a new check drives `/resume/?lane=operations` with `Accept: text/markdown` through the `Link` header to a fetch of `/resume.md?lane=operations`, asserts both fetched URLs, and asserts bare `/resume/` still gets the music Markdown. Red with the alternate fetched without its query.
- **The operations PDF passes through as WordPress sends it.** `/resume/<file>.pdf` is not under `/wp-content/uploads/resume/`, so the noindex rule leaves it alone, but the Worker still fronts it and adds the TDM reservation. `test/resume-pdf-noindex.test.mjs` checks that its `X-Robots-Tag: noindex, nofollow`, `Content-Disposition`, `Cache-Control` and body arrive unchanged beside `tdm-reservation: 1`; red with that header dropped on the pass-through.

## 1.37.2 - 2026-11-01

### Changed
- **A Markdown alternate may carry `?lane=<letters>`.** /resume's operations lane names its own Markdown, `/resume.md?lane=operations`, in its `Link` header. The Worker read only a same-origin `.md` path with no query, so it refused that name and fell back to converting the HTML. The rule now accepts exactly one query shape, `?lane=` followed by lowercase letters, and still refuses any other query, any other host and any non-`.md` path. `test/origin-markdown.test.mjs` adds 5 checks, which fail without the change.

## 1.37.1 - 2026-11-01

### Fixed
- **The Markdown of /resume is the lane a person sees.** /resume stores both of its résumés and hides the one `?lane=` did not ask for, so `Accept: text/markdown` on `/resume/` and `/resume/?lane=operations` each came back as both résumés, back to back. The converter now skips `[hidden]` subtrees. Across the live pages that touches only /resume's other lane and /verify's empty result sections, which its script fills in.
- **A skipped block element no longer blanks the rest of the page.** workerd keeps one end-tag handler per element, and a later `onEndTag()` replaces the earlier one. A content handler that matched a skipped element, like a hidden `<div>` or a `<p class="screen-reader-text">`, replaced the skip's decrement, and everything after it was dropped. A list, quote or `<pre>` inside a skipped subtree also left its state raised. Content handlers now do nothing inside a skipped subtree, including on the element that started it (`live()` in `src/html-to-markdown.mjs`).
- **Tests:** `test/html-to-markdown.test.mjs` gains 3 checks: the hidden lane in every form of the attribute, a skipped block element, and no list, quote or pre state left behind. Without the guard they fail, and the live /resume HTML for both lanes was converted to check them.

## 1.37.0 - 2026-11-01

### Added
- **The résumé PDFs stay out of search.** A PDF under `/wp-content/uploads/resume/` (the music résumé, `JuanLentino_Resume.pdf`, any `?v=`, and the Spanish CV) now answers with `X-Robots-Tag: noindex, nofollow`, beside the TDM reservation it already carried. The /resume/ page is the canonical résumé, and both of its PDFs are now linked from its lane switch (owner brief 2026-11-01 #2). A static file's headers are the web server's, and the owner was unsure a Cloudflare rule was available for it, so this Worker, which already fronts those reads, adds it; the Download URL and its `?v=` cache busting stay as they are. The operations PDF (`/resume/<file>.pdf`) is served by WordPress with its own header and is not touched. An origin noindex is kept as it is; the body, status and every other header pass through unchanged. Exact directory, PDFs only (`src/resume-pdf-noindex.mjs`, the machine-readers résumé match). `test/resume-pdf-noindex.test.mjs`, 4 checks, red without the wiring.

## 1.36.2 - 2026-10-24

### Fixed
- **/verify's Markdown no longer opens with "Skip to content".** The standalone /verify page prints its own skip link (`.sn-verify-skip`), which the skip list did not name. Its header keeps the h1 and the lede; only the link is dropped.

## 1.36.1 - 2026-10-24

### Fixed
- **A note's Markdown starts at the note, not at the site chrome.** The converter that answers `Accept: text/markdown` and `/notes/<slug>.md` skipped core's `.skip-link`, but the theme's own skip link is `.sn-skip-link`, so every live note still opened with "Skip to content" and the "Juan Lentino" wordmark link, and closed with the footer's five empty social links, "© Juan Lentino 2026" and "889296100104108" (the tick labels of the aria-hidden reading dial). The skip list now adds `.sn-skip-link`, `.sn-article-dial` and the site header and footer by position: `.wp-site-blocks > header`, `.wp-site-blocks > footer`, and `body > header`, `body > footer` for templates without that wrapper (the /notes/ archive). Not by tag or class: a bare `header` would drop the h1 from an article header, and the note's provenance record sits in a `footer.wp-block-template-part` inside `<main>`, the same class as the site footer. Everything inside `<main>` is kept: the date, updated date, reading time, tags, the Verified and Verify links, the provenance panel and printed record, previous and next, "More on this" and "Cited by". On the live note the only lines that go are the chrome above. `test/markdown-live-note.test.mjs` adds 4 checks against the real page saved as `test/fixtures/the-pen-is-not-the-notary.html` (3 red before; the fourth guards what must stay).
- **`&rarr;` is decoded.** The provenance panel's "See it on the public Bitcoin ledger (mempool.space) →" link reached every note's Markdown as `&rarr;`: the entity table had no arrows. It now decodes `&rarr;` and its mirror `&larr;`. Converting 20 live pages (notes, the archive, home, the pillars, objections, now, verify), `&rarr;` was the only named entity that survived; `&raquo;` appears only in a `<link title>` in the head and never reaches the Markdown. 2 more checks in the same file, both red before.

## 1.36.0 - 2026-10-19

### Changed
- CI: the dependency-provenance, dependency cooldown and outbound redirect gates now run from one canonical copy, the `juanlentino/gha` worker-gates composite action, still as steps inside the one test job. `scripts/attestation-gate.mjs`, `scripts/dependency-cooldown.mjs` and `scripts/outbound-redirect-gate.mjs` are removed; this repo's outbound floors are now action inputs. The attestation gate gains the #31 fix: drift is judged per `name@version`, so an unattested older copy of a package can no longer hide behind an attested newer one.

### Added
- **Which crawlers and agents read the résumé, and in which format.** A new surface class, `resume`, covers the résumé's format files: `/resume.md` and `/cv.md`, `/resume/json-resume.json` and `/cv/json-resume.json`, `/resume/contact.vcf`, a PDF under `/wp-content/uploads/resume/`, and the `/resume.json` and `/cv.json` page twins. Exact paths only. The sensor appends **blob17 `resume_format`**: `md`, `json`, `vcf`, `pdf` or `twin` for those files, and `html` or `md` for a read of the `/resume/` or `/cv/` page itself (`md` when it asked by `Accept: text/markdown` or `?output_format=markdown`), empty for everything else. The aggregate read selects and groups it. What moves: the two page twins leave `html` and the PDF leaves `asset`; the other files are new. The pages stay `html`, so a negotiated Markdown read is not drained out of it. `resume` is not a rights surface and writes nothing to the detail stream. The plugin coerces a surface it does not know to `html`, so this can ship first. A MINOR release when cut.

### Changed
- **Taxonomy 1.6.1: four Cloudflare-verified agents are named.** They matched no entry, so their reads filed under agent `""` with purpose `unknown`, though Cloudflare verified nearly all of them (30 days to 2026-10-19). `exa-searchbot` (ExaSearchBot, vendor `exa`, `search`; 309 of 319 reads verified; https://crawler.exa.ai/), `parallel-shapbot` (ShapBot, `parallel`, `search`; 274 of 274; https://docs.parallel.ai/resources/crawler), `seo-babbar` (Barkrowler, `babbar`, `seo`; 308 of 310; https://babbar.tech/crawler) and `reflection-bot` (Reflectionbot, `reflection-ai`, `train` with `training_corpus_source: true`, from "help build and improve Reflection AI's models"; 148 of 207; https://reflection.ai/bot). Each carries `cf_verified: true`: Cloudflare's verified-bots directory lists all four (Radar categories SEARCH_ENGINE_CRAWLER, AI_SEARCH, SEARCH_ENGINE_OPTIMIZATION and AI_CRAWLER), so an unverified read claiming one now counts as an impostor. Families are untouched (the frozen classifier keeps them `other-bot`). Not added: DuckAssistBot is in that directory too, but none of its 771 reads here was verified (491 from Google LLC networks), and the Google Cloud rotator names (Qwenbot, GrokBot, DeepSeekBot, Kimi and the rest) are not verified at all. Entries only, so a PATCH taxonomy version; `test/taxonomy-1.6.1.test.mjs` adds 6 checks (5 red before).

### Fixed
- **`WEBMCP_LIMITER` has its own rate-limit namespace, `1004`.** It shared `namespace_id` `1001` with the analytics Worker's `PX_LIMITER`. A namespace is account-wide, not per-Worker, so the two shared counters, and an IPv4 key here (the client IP) could collide with the same IP's pageview key there: the shape of the login-guard outage, where sharing `1001` let eight pageviews in a minute 429 the next login POST. Cloudflare's docs ask for a unique id per binding unless sharing is intended. In use on the account: `1001` analytics, `1002` login guard, `1003` provenance. `test/ratelimit-namespace.test.mjs` fails if the binding reuses one of them. The first minute after the deploy starts from empty counters.

## 1.35.0 - 2026-10-18

### Added
- **A page can name its own Markdown.** When an agent asks for a page with `Accept: text/markdown` and the origin's HTML response carries `Link: <...md>; rel="alternate"; type="text/markdown"`, the Worker fetches that file and serves it instead of converting the HTML. The plugin sends it on the résumé, whose generic conversion opened with "Skip to content", split each stat from its label and kept the footer icons as empty links; `/resume.md` is written for AI readers instead. Same origin and a `.md` path with no query only, fetched with fresh headers and no redirects; the file's cache-control and x-robots-tag carry over, `Vary: Accept` and the reservation headers ride it as on any Markdown answer. Anything but a 200 `text/markdown` falls back to the conversion, so the plugin and the Worker can ship in either order, and a page that names nothing converts exactly as before. A MINOR release when cut.

## 1.34.0 - 2026-10-18

### Added
- **Taxonomy 1.6.0: vendor-published IP ranges and home networks.** A MINOR release when cut. Two per-entry data fields: `ip_ranges_url`, the vendor's own list of its crawler's ranges (PerplexityBot `https://www.perplexity.ai/perplexitybot.json` and Perplexity-User `https://www.perplexity.ai/perplexity-user.json`, both named on docs.perplexity.ai/docs/resources/perplexity-crawlers under perplexity.com, which redirects to these; CCBot `https://index.commoncrawl.org/ccbot.json`, named on commoncrawl.org/ccbot), and `home_networks`, lowercase substrings of `cf.asOrganization` (`amazon` for the three; `bytedance`, `tiktok`, `byteplus` for Bytespider, from RIPEstat's AS396986, AS137775, AS138699 and AS150436 holders). The sensor appends **blob16 `vendor_verified`**: the client IP checked against the list, `1` in range, `0` read and out of range, `''` not measured. Only the answer is stored, never the IP. Lists refresh in the background at most daily per list, redirect manual (a moved list reads as a failure), 3 second timeout, colo Cache API; any failure fails closed to `''`. The aggregate read selects and groups `vendor_verified`, and stamps `home_network` (`1`/`0`/`''`) on every row at read time beside `cf_verified`, so rows from before 1.6.0 carry it too. The validator requires an https `ip_ranges_url` and a non-empty lowercase `home_networks`, neither beside `observable: false`. This lets the plugin call an unverified PerplexityBot, CCBot or Bytespider read from someone else's network an impostor: over 14 days, 1,800 of their 1,950 reads came from "Google LLC".

## 1.33.0 - 2026-10-18

### Added
- **Taxonomy 1.5.0: `cf_verified` on 55 agents, and on every aggregate row.** An entry carries `"cf_verified": true` when Cloudflare's verified-bots directory lists the agent, so Cloudflare sets its verified-bot category on a genuine request from it. Source: the Radar bots directory as mirrored in microlinkhq/cloudflare-bot-directory (`src/index.json`, pushed 2026-10-12, a copy of `api.cloudflare.com/client/v4/radar/bots`), matched by each entry's `match` token against the directory's user-agent patterns; Radar itself refused a direct read. Agents the directory does not list stay unmarked (PerplexityBot, Perplexity-User, CCBot, Bytespider, cohere-ai among them), as do Googlebot-News and Uptime Kuma, which only matched a shorter pattern. The aggregate read stamps `cf_verified` (`1` or `0`) on each row from its agent id at read time, so rows written before this release carry it too; the other views are unchanged. The validator requires a boolean and refuses it beside `observable: false`. This lets the plugin count a hit that claims a verified agent but failed Cloudflare's check as an impostor (counted, never credited): over 14 days, 1,378 of ClaudeBot's 1,436 reads came from "Google LLC" networks with no verification.

### Dependencies
- The npm group update from Dependabot (#93), test and build tooling.

## 1.32.1 - 2026-10-16

### Security
- **Security hardening from the 2026-10-16 audit.** The Web Bot Auth key-directory fetch goes to a host the requester names in `Signature-Agent`. That origin must now be https on a hostname: an IP literal (any IPv4 spelling the URL parser folds to dotted form, or IPv6) or `localhost` / `*.localhost` reads as no header, and nothing is fetched (L1).
- A cache miss on the directory now spends a per-IP budget on the existing `WEBMCP_LIMITER` binding, in its own `wba-dir:<ip>` bucket (10 per 10 seconds). Over it, or with the limiter unbound or failing, nothing is fetched, the request reads as `unsigned`, and nothing is cached, so the refusal never poisons the directory for other readers. Cache hits spend nothing (L1).
- The rights-detail stream (`SN_MR_RIGHTS`) takes at most 30 rows per connecting IP per minute, counted per isolate. Past that the read still lands in the aggregate row; only the detail row is skipped (L2).
- Actions pinned to commit SHAs (`actions/checkout` and `actions/setup-node` v4.4.0). A new `.github/dependabot.yml` covers npm and GitHub Actions, weekly, grouped, with the same 7-day cooldown as the cooldown gate.
- The two 0.x runtime dependencies are pinned exactly: `web-bot-auth` 0.1.3 and `jsonwebkey-thumbprint` 0.1.0 (were `^`, which for 0.x still floats patches).

## 1.32.0 - 2026-10-16

### Added
- **Owner agent token (Traffic Lanes Phase 1).** A request carrying `SN-Owner-Agent: v1.<agent>.<exp>.<sig>` is verified at the edge: HMAC-SHA256 over `v1|agent|<agent>|<exp>` with the 32-byte key hex-decoded from the secret `SN_OWNER_KEY`, then `SN_OWNER_KEY_PREVIOUS` (the one owner key, shared with the analytics Worker, which checks the `v1|dev|...` device marker with it; the domain-separated messages keep a marker from passing as a token), compared in constant time (`crypto.subtle.verify`). Valid iff the signature matches, `now < exp`, and `exp - now <= 43500`; the agent must be on the contract's allowlist and the signature in its canonical 43-character spelling. The contract's test vector is pinned byte for byte, with tampered, expired, too-far-future and previous-key cases. Only a request carrying the header pays the verify.
- **`sn_machine_readers` blob14 (identity) and blob15 (agent), appended.** blob14 is `2` (valid token), `3` (invalid or expired) or `0` (anything else, including no key configured); blob15 is the token's agent code (`1` browser to `7` other) when blob14 is `2`, else `0`. Decimal strings. Blobs 1 to 13 are untouched; rows from before this release read `""`, not measured.
- **The token never creates a row.** A request is recorded exactly when it would be without the header, so totals, daily figures, families and every remote reader stay byte-identical. On a recorded row, a valid token (code 2) sets `first_party` = `1` (blob7), own infrastructure like the site's other tools, and an invalid one (code 3) changes blob14 only. Code-3 requests are also counted in an isolate-memory counter, never in Analytics Engine. An empty header value is the same as no header.
- **Rights detail: code 2 stays out, code 3 stays in.** A valid token's read of a rights file is self-traffic (the 1.26.1 rule `x-sn-first-party` already follows). An invalid one is recorded as before, so a junk header cannot drop a crawler out of the evidence record.
- **The aggregate view reads blob14 and blob15** as `owner_identity` and `owner_agent` (selected and grouped, after `network`), so the plugin can derive machine-side lanes. `agent` was already blob9, hence the prefix. Rows split further by the two codes; their hits sum the same. The totals, unknown (both shapes) and rights queries are byte-identical, pinned by tests.
- **README: token handling.** CLI output straight into an environment variable, never echoed; no `curl -L` with the header; Playwright attaches it with `page.route` limited to `https://juanlentino.com/**`, never `extraHTTPHeaders`.

### Changed
- **`SN-Owner-Agent` never reaches the origin.** It is stripped with `x-sn-first-party` at the same three forwarding sites (admin bypass, `robots.txt`, page passthrough), whatever its value and whether or not a key is set. Its value is never written to a row (aggregate or rights detail), a log line or a response.

### Notes
- Owner action: merge = deploy (Workers Builds ships `main`). Set `SN_OWNER_KEY` (the plugin keyring's `owner_key`, 64 hex characters, the same value as on the analytics Worker) BEFORE merging, following the first-party runbook's version and Workers Logs checks (while this PR is open its preview may be the latest upload; runbook step 1 covers setting the secret on the deployed version). Unset, a token gets code 0, the Worker logs `owner_key_unset` once per isolate, and rows only gain blob14 and blob15 as `"0"`, `"0"`. No version bump in this entry; the cut names the number.
- The 1.30.0 note "a browser is still not recorded, header or not" holds for `SN-Owner-Agent` too.

## 1.31.0 - 2026-10-13

### Added
- **Tracked copies of a page share its one cached copy.** The page passthrough now forwards the URL without `utm_*` (any), `fbclid`, `gclid`, `dclid`, `msclkid`, `mc_cid`, `mc_eid` and `ref` (APO's baseline; exact, case-sensitive keys, so `ref_src` and `referrer` stay). The zone caches HTML by full URL and the Free plan has no query-string cache-key control, so every RSS, JSON-feed, share and ad click was its own edge entry and its first read a PHP render (0.58 to 0.87 s measured, against 0.14 s on a hit). Every other param keeps its order and its bytes (no `URLSearchParams` rebuild), and a URL with nothing to strip is forwarded as the same request object as before. Only `GET` and `HEAD`; never `/wp-*` (REST, admin, login, assets), `/xmlrpc.php`, `/_sn/`, `/sn-login`, a path with a file extension, a request carrying a `wordpress_logged_in_` cookie, or a query naming `preview`, `preview_id`, `preview_nonce`, `rest_route` or a `customize_*` key the customizer sends. The copy keeps method, headers and `cf`, and its redirect mode is pinned to `manual`, the incoming request's own. Empty pairs (`?&utm_source=x`, `?a=1&&utm_source=x`) are dropped once something was stripped, so those land on `/` and `/?a=1`.
- **An origin redirect of a stripped request keeps its tags.** When the origin answers a stripped request with a 3xx to a same-origin `Location` (WordPress's canonical redirect: a missing slash, `?p=N`, a renamed slug), the stripped params are appended to that `Location`, after any query it carries, in their original order and bytes. The browser lands tagged and the beacon records the campaign. A cross-origin `Location` is left alone.
- **A note's Markdown at its own URL: `/notes/<slug>.md`.** Same converter and same bytes as `Accept: text/markdown` on `/notes/<slug>/`, for readers that cannot send that header (the audit counted 8,377 AI-training reads of note HTML in 30 days; a note is about 158 KB as HTML and 5.7 KB as Markdown). `text/markdown; charset=utf-8`, the origin's cache and robots directives, the reservation headers, and `Link: <.../notes/<slug>/>; rel="canonical"`. The HTML is read anonymously and unconditionally (no cookie, `Authorization`, `If-None-Match` or `If-Modified-Since` forwarded, no redirect followed) and converted only when its `<head>` advertises that exact URL as a `text/markdown` alternate, which the theme does on a published, unprotected note only; every other case is a `404` (an origin `5xx` or `429` keeps its status, a conversion failure is a `500`, never HTML). Until the theme ships its link, every `.md` URL stays a `404`.
- **A `/notes/<slug>.md` read counts as `markdown_requested` = `1`** (blob10), whatever `Accept` says: the reader asked for Markdown by URL. The surface stays `html` (no new class), and the match is the route's own, so `/notes/a/b.md` stays `0`. This makes the audit's 30-day check of the new URL readable from the existing field. Changed: blob10 now counts suffix reads as well as header requests, so from this release it is "asked for Markdown by header or by URL".

### Notes
- Never a redirect of the Worker's own. The browser URL keeps its params, so the analytics beacon still reads UTM from `location.search`. No PHP in the plugin or the theme reads these params (re-grepped 2026-10-13; the theme's `feed-json.php` and `post-share.php` only write them). Machine-readers counting is unchanged by construction: it observes the request as it arrived, before the copy exists, and records the path, never the query. What does change: origin access logs, and the theme's path-based cache-header rules, now see the bare URL, so `/feed/?utm_source=x` gets the listed-feed lifetimes the bare `/feed/` gets.
- `/notes/<slug>.md` already read the bare `/notes/<slug>/`, so a tracked `.md` read was on the clean key before this release. The admin bypass and `robots.txt` are not stripped.
- Tag purges already cleared every tracked copy (`sn-note-<ID>`), so this changes hit rate and first-byte time, not freshness.
- Caching: the route reads `/notes/<slug>/`, so the edge serves and stores the same HTML object a browser gets, and the plugin's existing per-post purge of that URL refreshes the Markdown with it. The Worker keeps no `.md` object, so there is nothing new to purge.


### Security
- Test tooling only, nothing the worker serves: sharp 0.35.4 → 0.35.5 with its libvips builds (high, CVE-2026-96889, reached through miniflare) and source-map-js 1.2.1 → 1.2.2 (high, through vite). Supersedes Dependabot #84, whose security run could not update sharp.

## 1.30.0 - 2026-10-11

### Added
- **The unknown view can carry verification and network, on request.** `?view=unknown&detail=network` returns rows with `verified_bot` (blob12) and `network` (blob13), the aggregate view's names, beside `user_agent` and `hits`, grouped by all three. A reader can then say, per sampled user agent, how many hits Cloudflare verified and which networks sent them, in the same shape as the plugin's `agent_networks`. One sample then spans several rows (one per verified-bot category and network), and its rows sum to the sample's total, so a consumer that ranks samples must sum by `user_agent` first. Without `detail` the view is byte for byte what it was (top 50, `user_agent` and `hits`), because a deployed plugin that does not fold split rows would list one sample once per network. The response carries `detail` (`network` or `null`).
- **The detailed unknown view's cap is 10,000 rows.** With rows split, `ORDER BY hits` ranks fragments, not samples, so no cap that bites can keep a top-20 sample whole. The cap is set where it should not bite, and `truncated` (now computed from the same cap the response reports) says when it does. The split adds the user-agent sample dimension the aggregate lacks, so its size is bounded by the distinct unknown samples times their networks (hundreds to low thousands at 2026-10 volumes); that is an estimate, not a live count.
- **First-party by signed header.** A request carrying `x-sn-first-party` equal to the secret `SN_FIRST_PARTY_TOKEN` is recorded with `first_party` = `1` (blob7) whatever its user agent. The agent id (blob9) stays the taxonomy's, so `dev-curl` stays `dev-curl`, now marked ours. The value is compared in constant time (SHA-256 both sides, then `timingSafeEqual`) and never logged or echoed. The feature is off while the secret is unset or empty; an empty header never matches an empty secret. Only a request carrying the header pays the async compare. A header-proved first-party read of a rights file also stays out of the rights-detail stream, the 1.26.1 rule.
- **Taxonomy 1.4.0: `no_user_agent` on the two robots.txt control tokens.** `google-extended` and `apple-bot-extended` carry `"no_user_agent": true`. Google: "Google-Extended doesn't have a separate HTTP request user agent string". Apple: "Applebot-Extended does not crawl webpages". A request presenting either token is therefore never the vendor; the sensor already records the entry id as `agent`, and the flag lets a reader count those hits as impersonation. Over the last 90 days `google-extended` read 782 times, 258 of the measured hits from "Google LLC" networks with no Cloudflare verification. The flag is documented in `field_contract`; the validator requires a boolean and requires `observable: false` beside it, so the two statements of one fact cannot drift.

### Changed
- **The `x-sn-first-party` header never reaches the origin.** It is removed before the three origin fetches (the admin bypass, `robots.txt`, and the page passthrough), whatever its value and whether or not the secret is set. A request without the header is forwarded as the same object as before.
- **Taxonomy 1.4.0: `cohere-ai` and `google-other` re-checked, purposes unchanged.** Cohere now publishes a crawler page (https://docs.cohere.com/docs/cohere-web-crawlers), now `cohere-ai`'s `source`; it rules out training crawlers "at this time" and does not name the token, and the best third-party record still calls it unconfirmed, so `unknown` and `declared: false` stand. Google adds that GoogleOther may run one-off crawls for internal research and development (https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers); no purpose in the vocabulary names that, and `unknown` is defined to cover it.

### Notes
- Owner action after merge and deploy, never before: `wrangler secret put SN_FIRST_PARTY_TOKEN`. See the README runbook: a secret edit deploys the latest uploaded version (a PR preview upload included), so confirm the deployed version first, and check Workers Logs for a dummy header value before choosing the real one. Until then the feature is off and nothing changes.
- The plugin's unknown-agents list renders one row per worker row, so until its fold PR lands a sample can appear once per network on the Machine Readers page. Nothing breaks; the list gets longer.
- A request whose user agent neither pass recognizes (a browser) is still not recorded, header or not: the header flips blob7 on rows that would have been written anyway.
- The strip covers what this Worker forwards. A path a sibling Worker owns through a more specific route never reaches it, and an uncaught throw hands the original request to the origin through `passThroughOnException`; tools should send the header only to paths this Worker fronts.

## 1.29.1 - 2026-10-10

- Fixed: the totals view no longer drops today on a 90-day read. A rolling window of N days touches N+1 UTC dates, so `?view=totals&days=90` can hold 91 day-rows, and `LIMIT 90` (ordered oldest first) cut the newest one while the plugin summed the rest as the exact total. The limit is now `DAYS_MAX + 2` (one spare row), so a full window is never reported `truncated` and a real overflow still is.
- Test: the crawler-list-status leak pin strips ISO timestamps before checking for `503`, so a time whose milliseconds read .503 no longer fails it (about one run in eleven). A real leaked status code still fails it.

## 1.29.0 - 2026-09-30

### Added
- **The rights view takes two optional filters: `family` and `exclude_purpose`.** `?view=rights&family=openai` keeps one crawler family; `?view=rights&exclude_purpose=ops,dev` drops purposes. Our own traffic filled the stream's 500-row cap: in September, 1,042 rows were first-party ops probes (`unclassified-machine`, purpose `ops`) and 165 an external RSL client in development (purpose `dev`), so a 30-day read began on 09-16 and the plugin's monthly rights-evidence record came out incomplete. The filter is emitted as literal SQL (`AND blob2 = '...'`, `AND blob4 NOT IN (...)`) in the WHERE clause, before GROUP BY and LIMIT, so the cap counts only the rows that survive it.
- **The rights response echoes the filter it applied** as `filter: {family, exclude_purpose}` beside `limit` and `truncated`, with `family: null` and an empty list when none was asked for.

### Security
- Both values are matched against allowlists of what the writer can store, never interpolated from the request: `family` must match `^[a-z0-9-]{1,40}$` and be a frozen `MACHINE_FAMILIES` name or `unclassified-machine` (the taxonomy file lists purposes, not families); every `exclude_purpose` item must be a key of the taxonomy's `purpose_vocabulary`. Anything else, including an empty value or an empty list item, is a 400 `bad_filter` before the SQL API is called. `buildQuery` checks the allowlists again at the point of interpolation and throws on a value that skipped the parser.
- Either parameter on any view other than `rights` is a 400, not ignored: a filter that silently did nothing would return the unfiltered, truncated stream looking like a filtered one.

### Notes
- Backward compatible: without the parameters the rights query is byte-identical to 1.28.0, pinned as a literal in `test/rights-filter.test.mjs`. The plugin's `?view=rights&days=N` call is unchanged.

## 1.28.0 - 2026-09-29

### Added
- **The network behind every machine-read row (`blob13`, read back as `network`).** A User-Agent claims an agent and many claimed AI crawlers carry no Cloudflare verified category, so a claim alone could not be told from an impostor. The sensor now records `cf.asOrganization` (the network owner name), trimmed and clamped to 128 characters, or an empty string when Cloudflare supplies none. The numeric ASN is not stored: blobs are strings and the organisation name is what a reader acts on.
- **The aggregate read query selects and groups it.** `/machine-readers` rows gain a `network` column. Additive only: blobs 1 to 12 keep their positions, pinned by tests that go red with the change reverted.

### Notes
- Network is only recorded for rows written after this deploys. Older rows carry an empty `network`, which means not measured.
- No personal data: the network name is the same field the analytics worker already stores for visits, and no IP address is recorded.
- Row budget: the 30-day aggregate is 3,288 grouped rows today against the 10,000 row limit, from 61,927 raw points. Grouping by network multiplies rows by the networks seen per agent and day; if the read starts reporting `truncated`, the fix is a separate per-agent network view rather than a higher limit.

## 1.27.0 - 2026-09-27

### Added
- **Verified-bot category on every machine-read row (`blob12`, read back as `verified_bot`).** Crawler counts so far trusted the User-Agent alone, so anyone could claim to be GPTBot and inflate a published number. A Cloudflare Transform Rule now sets `x-sn-verified-bot` to `cf.verified_bot_category` on every request, overwriting whatever the client sent, and the sensor records it trimmed and clamped to 64 characters. A client Cloudflare did not verify records an empty string.
- **The aggregate read query selects and groups it.** `/machine-readers` rows gain a `verified_bot` column. Additive only: no existing column is renamed and blobs 1 to 11 keep their positions, pinned by tests that go red with the change reverted.

### Notes
- Counts are only spoof-resistant for rows written after this deploys. Older rows carry an empty `verified_bot`, which means not measured, not unverified.
- Plugin side: an older plugin ignores the extra column; reading it needs an additive normaliser change there.

## 1.26.3 - 2026-09-27

### Security
- **The Web Bot Auth key fetch no longer follows redirects.** The key-directory URL comes from the requester's own `Signature-Agent` header, so following a redirect let a requester point this Worker's fetch at any host. The fetch now uses `redirect: "manual"` and any 3xx counts as a failed key fetch, which resolves to unsigned exactly like an unverifiable signature.
- **An oversized key directory is refused without buffering it.** A declared `content-length` over the 64 KB cap is refused unread; otherwise the body is read as a stream and cancelled the moment it passes the cap. Before, the whole body was read into memory and only then measured. Three new tests cover the redirect, the declared length and the streamed length; each goes red with its fix removed.

## 1.26.2 - 2026-09-27

### Fixed
- **A throw in this Worker falls through to the origin instead of taking the site down.** It fronts every page (`juanlentino.com/*`); the sensor and the markdown path already fail open, but an uncaught throw elsewhere (header rebuild, TDM meta injection, robots) returned a 1101 on the whole site. `fetch()` now arms `ctx.passThroughOnException()` first, so such a request reaches the origin and only loses its reservation headers for that one response. A test asserts it is armed on a page and on a bypass path; removing it goes red. Found in the 2026-09-27 worker research.

### CI
- Semgrep scan (p/javascript + p/security-audit, pinned image) as a step in the test job, like the sibling workers; this was the only one without it. 2026-09-27 security audit.

## 1.26.1 - 2026-09-19

### Fixed
- **The provenance worker's hourly capture is first-party.** Taxonomy 1.3.1 adds `self-provenance-ledger` (`sn-provenance-worker`, first-party, ops) beside `self-provenance` and `self-ledger`. sn-provenance 1.21.1 names its capture with that string; before that it sent no User-Agent and every capture of the three rights files filed as `unclassified-machine`, 468 of the last 500 rows of the rights stream on 2026-09-19, which drowned the stream the monthly rights-evidence records read. Headline totals already exclude first-party reads, so the machine-readers counts move by the captures' share from the next read on.
- **A first-party read never spends the rights-detail stream's cap.** `observeRightsSurfaceDetail` returns before writing when the reader is first-party (the aggregate row still lands, with its flag), so the stream holds what it was scoped for, strangers' reads of the rights files, and the plugin's `get-rights-reads` and the monthly evidence read weeks instead of days. Verified RED by removing the guard.

## 1.26.0 - 2026-09-19

### Added
- **TDM policy 1.3: reads are timestamped too.** One paragraph in section 6, after "Supersession is timestamped": from September 2026 a record is anchored in the same ledger for each calendar month and each crawler family that read the site (which policy and reservation versions were in force, how many times the family fetched them and on which days, how much it crawled with the training share; counts and paths, never a browser string or an address; evidence of what was published and read, not a finding of acceptance or breach). The records are the plugin's (17.0.0) and the provenance worker's (1.21.0), filed under `rights-evidence/`. An appendix note records 1.3 the way the 1.0 note does: no term in sections 1 to 3 differed from 1.2. `POLICY_VERSION` 1.3, `POLICY_DATE` 2026-09-19; the header, the footer, the ODRL `uid` and the `TDM-Licence-Version` handshake header follow the constant, and the ledger's hourly sweep anchors the new version.

## 1.25.4 - 2026-09-17

### Security
- The `sharp` override moves to `^0.35.4` (Dependabot #3, high: libheif GHSA-g89c-p67h-r497 and GHSA-2jg2-4ch7-h545, patched in 0.35.4). `sharp` is a dev-side transitive dependency (through miniflare and lightningcss); the runtime never loads it. Lockfile regenerated; `npm audit` reports 0.

## 1.25.3 - 2026-09-16

### Fixed
- `get-citation`: `urldate` is zero-padded ISO (`2026-09-16`, not `2026-9-16`); BibTeX values are TeX-escaped (`& % $ # _`, braces stripped). (#61)

### Added
- `get-citation`: the BibTeX entry carries `organization = {Signal \& Noise}`, a biblatex `date` beside `year`/`month`, `keywords` from the Article's keywords, `version` from the ledger subject on a signed page, and `language`; the CSL-JSON carries `abstract`, `keyword`, `language` and, when anchored, a `note` with the content hash and record; and a `plain` line, APA-shaped: "Lentino, J. (2026, May 12). Title. Signal & Noise. URL". (#61)

## 1.25.2 - 2026-09-16

### Fixed
- `get-citation`: the page's own Article is the one whose `mainEntityOfPage` (or `@id`, minus its fragment) equals the canonical URL, and the citation's URL is that canonical. On the notes archive, whose graph lists ten notes as `Article` items inside an `ItemList`, the bridge cited the first listed note as if it were the page; the archive now reads "not a note". Trailing slashes and fragments on either side do not break the match. (#61)

## 1.25.1 - 2026-09-16

### Fixed
- The beacon route is rate-limited per client IP through the Workers Rate Limiting binding (`WEBMCP_LIMITER`, 10 per 10 seconds; the same infrastructure as rate-limiting rules, spending none of the zone's rules). Over the limit, unbound, without a connecting IP, or with a failing limiter, the route answers the same 204 and writes nothing: the write fails closed, a signal lost rather than a flood admitted. (#58)

## 1.25.0 - 2026-09-16

### Added
- WebMCP bridge v2, arc one (design: signal-and-noise-tools `docs/webmcp-bridge-v2-design.md`). Three tools join `verify-page` and `get-rights-terms`, each reading public bytes and calling no authenticated door: `related-notes` (the plugin's `#sn-related` manifest; not a note, not built and nothing related are three distinct answers), `get-site-map` (`/notes/index.json`, fetched once per page; 404 reads "not built"), `get-citation` (BibTeX and CSL-JSON from the page's JSON-LD, author "Lentino, Juan" with ORCID on every note, plus the ledger record's content hash and URL on a signed note; a failed record fetch is named, never fatal). Every tool's execute is wrapped by `snWebmcpMeasured`, which reports `{tool, outcome, ms}` and nothing else through `sendBeacon` to `POST /_sn/rights-signals/webmcp-call`; the route writes one row to the machine-readers dataset as family `webmcp`, surface the tool, the outcome in the purpose slot, and answers 204 whatever it did. It writes nothing unless the call is a same-origin POST (`Origin` the site, `Sec-Fetch-Site: same-origin`) under 256 bytes naming a known tool, a known outcome and an integer `ms` in range; each row counts one, never a client count, so a forger's ceiling is the edge's per-IP rate-limiting rule on the path. The totals view excludes the family, so the plugin's exact total agrees with its split aggregate. (#58)

## 1.24.3 - 2026-09-12

### Fixed
- Markdown fallback: `maybeMarkdown()` converts a clone of the origin response, so a converter failure falls back to the HTML instead of rejecting with "ReadableStream has been locked" (a 1101 page). The unread branch is cancelled on success. (#49)
- `html-to-markdown`: a self-closing foreign element (`<svg/>`, or `<a/>`/`<p/>` inside `<svg>`/`<math>`) no longer aborts the conversion — one `onEnd()` helper runs the close callback when HTMLRewriter reports "No end tag". (#50)
- `verify-page`: the signature leg passes `cred.proof.pubkey_id` to `Core.deriveKeyAgreement()`, so a record signed under a rotated key verifies under the key it names rather than the did's first key. (#51)
- `verify-page`: `checkRetraction` is ported from the docket as a fifth, non-check leg. The retraction record is fetched, classified (`Core.deriveRetraction`), and verified (content hash, then Ed25519 under the key it names) before `Core.retractionOutcome`'s state reaches `Core.deriveOverallVerdict`. A retraction that fails to verify, an unreachable path, a missing credential or a core without retraction support all yield `{ retraction: null, unknown: true }` — a qualified verdict, never a clean one. The tool result gains a top-level `retraction` field; key documents are fetched once and shared with the signature leg. (#52)
- `html-to-markdown`: `td`/`th` are separated by ` | ` (reset per row), `figure`/`figcaption` are blocks, and text is buffered per text node before entity decoding so an entity split across stream chunks (`&am` | `p;`) decodes instead of being emitted raw. (#53)
- Content negotiation: `withVaryAccept()` compares `Vary` tokens, so `Accept-Language` no longer suppresses the `Accept` append; `prefersOdrl()` reuses `parseAccept()` and honours q (`application/ld+json, text/html;q=0.5` is a JSON preference; a tie stays HTML); `prefersMarkdown()` lets an explicit `text/markdown` entry outrank the `text/*` range either way (so `text/markdown;q=0` is a refusal) and no longer lets `text/*` win a tie against an explicit `text/html`. (#54)
- Rewritten HTML drops `Content-Length` and suffixes the `ETag` with the bridge SRI prefix, so a bridge release invalidates cached pages instead of a 304 keeping a stale `integrity` attribute; `/tdm-policy/` and `/ns/tdm` answer `Accept: text/markdown` through the same negotiation as origin pages (JSON-LD forms are never converted); the `sitemap` surface matches `^/(wp-)?sitemap[^/]*\.xml$` only, so a note mentioning the word is recorded as `html`. (#55)
- The markdown twin keeps the origin's `cache-control`, `x-robots-tag` and `content-language` (defaulting `public, max-age=300` only when the origin sent none), so a private/no-store or noindex page does not become a public, indexable markdown document. A licence offer appends `Signature-Agent` to `Vary` on every surface that emits one.

## 1.24.2 - 2026-09-08

### Fixed
- Pin authenticated Analytics Engine SQL requests against redirects, cap them at 10 seconds, and enforce a 10 MiB streamed response limit. Release rejected bodies and report upstream failures without changing taxonomy or SQL results.

## 1.24.1 - 2026-09-05

**Headline:** a rights-detail write failure is no longer booked as the
aggregate sensor dying.

### Fixed

- `observeMachineReader()` marks the aggregate write successful BEFORE calling the
  rights-detail stream, and the detail call has its own try/catch and its own
  outcome, `detail_last_write_ok`. It used to share the aggregate's bookkeeping:
  a detail write that threw flipped `last_write_ok` to false after the aggregate
  row had already landed, so `/_sn/rights-signals/version` read the sensor as dead
  for a failure in a stream that sees ~80 rows a month. Verified by mutation before
  the fix (aggregate ok + detail throwing on `/.well-known/tdmrep.json` gave
  `last_write_ok: false`). The version endpoint's `sensor` block gains
  `detail_last_write_ok` additively; `last_error` is still never serialised.

### Tests

- `machine-readers.test.mjs`: aggregate lands + detail throws keeps the aggregate
  true and the detail false, with the failure logged; both land is both true; a
  non-rights path leaves the detail outcome null; the aggregate failing is still
  the aggregate dying.

## 1.24.0 - 2026-08-30

**Headline:** the rights position stops being purely declaratory — a verified
agent is answered with a licence offer keyed to the identity it proved.

Survey item **A2** (`signal-and-noise-tools`
`docs/proposals/edge-capability-survey-2026-08-23.md`). Until now the position
was a DECLARATION: `TDM-Reservation`, `TDM-Policy` and `Content-Signal` ride
every response (v1.5.0), addressed to a reader who may or may not exist and who
could not be identified either way. A1 (v1.19.0) made identity checkable —
Ed25519 HTTP Message Signatures verified in this Worker rather than rented from
a plan tier. This release spends that capability.

**Built on a measurement, not on principle.** A2's gate was whether agents
reaching this site sign at all. In the week to 2026-08-30 the sensor recorded
**311 verified reads against a pre-ship forecast of ~0**, with the verified share
rising across three readings (0.74% → 1.66% → 2.35%, marginal rate 2.57%).

### Added — `src/licence-handshake.mjs`

Five headers, and only for a proved identity:

- `TDM-Licence-Offer: conditional` — **never** "granted". The §2 conditions are
  conditions *precedent*; this Worker can observe who is asking, never whether
  they will meet them. Any word implying the licence is held would be an
  assertion the edge is in no position to make.
- `TDM-Licence-Policy` / `TDM-Licence-Version` — where the operative text lives
  and which version it is. §2 already requires a `POLICY_VERSION` bump on any
  change to itself; an offer that did not name its version could not tell a
  licensee *which* text they met.
- `TDM-Licence-Conditions` — the five condition ids, C1–C5.
- `TDM-Licence-Agent` — the verified `Signature-Agent` origin, echoed back. This
  is the half that makes it a **handshake rather than a broadcast**.

Nothing restates the terms. A header that paraphrased §2 would become a second,
unversioned copy of a legal document — the exact drift this stack exists to
avoid.

**A HANDSHAKE, NOT A PAYWALL.** Cloudflare sells the paywall version (402 plus
`crawler-price`, Stripe-backed). A homebrew charging mechanism is out of scope
and off-brand, and a test asserts the emitted headers carry no price, payment,
or purchase signal of any kind.

**FAIL OPEN, like A1 itself.** Every state that is not a proved identity — did
not sign, signature did not hold, key nobody vouches for — receives *exactly*
the response it received before this release. There is no branch here that
removes anything.

### Changed — a signed request now awaits verification

v1.19.0 deferred the whole observation into `waitUntil` on the rule that no
reader should wait on our telemetry to get their bytes. **That rule is
superseded, deliberately**, and its test is rewritten rather than deleted: the
state now shapes the *response*, so it must be known before the response is
composed. A licence offer computed after the bytes have gone is not an offer.

The cost falls only on requests carrying Web Bot Auth headers, and key
directories are Cache-API cached (6h positive, 15m negative) — so the common
case is an edge-local lookup plus an Ed25519 verify. **No unsigned request pays
anything**; that branch is untouched. The state is resolved **once** and reused
for both the observation and the headers, so verification is never doubled and
the recorded state can never disagree with the offered one.

### Tests — 17 new, every guard negative-controlled

- The offer's content is pinned against the policy, including a **bidirectional
  drift guard**: every advertised condition must appear in §2, and every
  condition §2 states must be advertised. Dropping C5 fails one direction;
  inventing a C6 fails the other. A header advertising fewer conditions than the
  grant requires would describe a licence the rightsholder never offered — the
  same class of failure `constants.mjs` already names for `Content-Signal`,
  where a header and a file stating different terms is "worse than saying
  nothing".
- A third assertion guards the guard: it fails if the prose regex ever stops
  matching, so the two directions cannot pass vacuously.
- End-to-end through `worker.fetch` with a really-signed request (the existing
  `sign-fixture` helper), over a stub serving **both** the key directory and the
  origin — a stub answering only the origin would resolve every signature to
  `unsigned` and leave the negative tests as the only ones really running.
- Leaking the offer to an unverified agent fails 3; dropping the offer from the
  HTML branch fails the end-to-end pin; computing it without awaiting
  verification fails it too.

Suite: 368 passing.

## 1.23.0 - 2026-08-29

**Headline:** the aggregate read declares its own row cap, and a totals view that
cannot truncate.

The machine-readers sensor serves three views. Two declare a `LIMIT` and **report
it** — the comment above them says why: *"a silently truncated leaderboard reads
as 'that is all of them' when it is not."* The aggregate, the view every consumer
sums to get a total, declared none, and therefore inherited the SQL API's own row
cap silently while reporting `limit: null`.

It groups by **eleven dimensions x day**, so its row count scales with the window.
A wide window truncates, and because the consumer derives a total by summing the
returned rows, a truncated read does not look degraded — it looks like less
traffic.

**Measured consequence:** a 60-day read summed to barely more than a 30-day read
(69,216 vs 64,825), so a derived prior period reported a 15x surge that never
happened. It also contradicted this site's own published figure of ~17,463 reads,
which is what made it visible at all.

- **`AGGREGATE_LIMIT = 10000`**, declared and reported. This makes truncation
  ours and visible. It does NOT make a truncated total correct — dropped rows
  stay dropped — which is what the next item is for.
- **New `totals` view**: `sum(_sample_interval)` grouped by **day alone**, so a
  90-day window returns at most 90 rows and the sum is exact however wide the
  window gets. A separate query on purpose: the breakdown needs its dimensions,
  and the total needs to not have them.
- **`rows` and `truncated` in every response.** The upstream row count was
  already present and was being discarded, which is why truncation has been
  unobservable rather than merely unnoticed. A consumer can now refuse to derive
  a total from a read that says it is truncated.

Consumers reading `data` for breakdowns are unaffected. The plugin must adopt
`totals` for its headline count before that number can be trusted — deploy this
first.

## 1.22.0 - 2026-08-28

**Headline:** the site hands browser agents its own provenance tools — from inside the
anchored bytes.

Born from the 2026-08-23 incident: Cloudflare's WebMCP preview injected a script tag at
the zone layer, above the provenance sweep's vantage, leaving `/tdm-policy/` permanently
un-anchorable until the toggle came off. The principle extracted there is now built in:
**agent surfaces ship only from inside the anchored bytes.** Design and plan live in
signal-and-noise-tools `docs/webmcp-native-design.md` / `docs/webmcp-native-plan.md`.

### Added

- **`/webmcp/bridge.js`** ([src/webmcp-bridge.mjs](src/webmcp-bridge.mjs)) — a
  self-hosted WebMCP bridge registering two page-local tools with
  `navigator.modelContext` (W3C draft, Chrome 146+; spec pinned in a comment):
  `verify-page` (a DOM-free port of the /verify docket's four checks — signature,
  content hash, live match, anchor — every verdict delegated to the plugin's
  `prov-verify-core.js` decision core, loaded at runtime) and `get-rights-terms`
  (the negotiated ODRL plus pointers). No MCP server connection
  (`data-mcp-url="none"`); no agent API → silent no-op. Source of truth is
  [src/webmcp-bridge-client.mjs](src/webmcp-bridge-client.mjs); the served asset is
  composed via `Function.prototype.toString()` — no bundler — so the unit-tested
  functions ARE the shipped bytes.
- **The SRI-pinned tag on every HTML surface** ([src/html-injector.mjs](src/html-injector.mjs),
  [src/tdm-policy-page.mjs](src/tdm-policy-page.mjs), [src/ns-tdm.mjs](src/ns-tdm.mjs)):
  `integrity="sha384-…"` is computed at module scope from the exact served source, so
  the tag — which lives inside anchored tdm-policy bytes — attests the exact executable
  it loads. Deploying this mints tdm-policy v4 in the ledger within the hour, by design.
  Non-HTML representations (ODRL, license.xml, tdmrep, robots, markdown, ns/tdm JSON)
  stay tag-free, invariant-pinned.
- **A bundled-artifact gate** ([scripts/webmcp-bridge-bundle-gate.mjs](scripts/webmcp-bridge-bundle-gate.mjs),
  wired as `pretest`): builds through wrangler's real esbuild pipeline and drives the
  composed registration behaviorally. Exists because esbuild's `keepNames` injected
  `__name()` refs into `toString()` output — the served asset would have thrown for
  exactly the Chrome 146+ agents it targets while every vitest-side gate stayed green.
  Neutralized twice over: `keep_names: false` in wrangler.jsonc AND a defensive shim
  baked into the source. The vitest artifact and the wrangler artifact are different
  files; the gate is the one that watches the shipped one.
- **Six new rights invariants + four mutations**
  ([scripts/rights-checks-documents.mjs](scripts/rights-checks-documents.mjs)): tag on
  the policy HTML exactly once; tag on every HTML surface (html, note, ns/tdm); no
  non-HTML leak; JS content-type; behavioral registration of both tools (a syntax-only
  gate was proven green on the broken artifact — this one runs it); SRI parity between
  the tag and the served bytes. The live checker currently fails on exactly these six
  against production — the guard proving it can go red before it gates a deploy.
- `/webmcp/bridge.js` classifies as `agent-discovery` in the machine-readership sensor
  ([src/machine-readers.mjs](src/machine-readers.mjs)) rather than falling into the
  html catch-all bucket.

## 1.21.0 - 2026-08-28

**Headline:** the R6c minimum-age cooldown lands beside the attestation gate.

### Added

- `scripts/dependency-cooldown.mjs` + `.cooldown-accept.json` (min_age_days: 7), a CI
  step after the attestation gate. No locked version may be younger than the policy's
  minimum age; deliberate young bumps are accepted per `name@version` with a reason,
  never silently; stale accepts are reported for pruning; unmeasured ages fail closed.
  Full rationale and the negative-control proof (RED at 11d, per-version accept) live
  in sn-remote-mcp-worker v1.1.0 — the script is byte-identical across all five
  workers, like the attestation gate before it. Verified live against THIS repo's
  tree: PASS at 7d.

## 1.20.0 - 2026-08-23

**Headline:** v1.19.0 recorded the signature state and then did not let anyone read it.

### Added

- **`signed_agent` on the aggregate read query.** v1.19.0 appended `blob11` to
  the WRITE path and stopped there. The plugin reads this dataset through THIS
  worker's `/machine-readers` endpoint, not by querying Analytics Engine
  directly — so a column the read query does not select is a column that does
  not exist as far as every consumer is concerned. The sensor was writing into
  a room with no door.

- **The first tests that pin the read query's shape at all.** blob10's
  exposure was never covered either, so the same omission could have happened
  twice. The suite now asserts that every column v1.18.0 exposed is still
  exposed, that `signed_agent` is both selected AND grouped (without the GROUP
  BY the aggregate sums valid and unsigned into one row, losing the dimension),
  and that `blob8` is still never selected — the raw user-agent sample must not
  escape the aggregate.

### Notes

- `buildQuery` is now exported. It is a pure function of (view, days); exporting
  it is what makes the contract testable.
- The RULE 3 rights-detail view is untouched: a different dataset with its own
  blob order, asserted by test.

## 1.19.0 - 2026-08-23

**Headline:** the site can now tell a signed agent from one that merely says so.

### Added

- **`signed_agent` — an eleventh blob on the aggregate dataset.** Web Bot Auth
  verification (RFC 9421 HTTP Message Signatures, carried in `Signature`,
  `Signature-Input` and `Signature-Agent`), recorded as one of four states:
  `unsigned`, `valid`, `invalid`, `unknown-key`.

  Until now, every rights signal this worker ships has been a declaration
  addressed to an agent whose identity was a string it typed itself. Nothing on
  this site could distinguish an agent that *is* ChatGPT from one that says so
  in a user-agent header. This is the first measurement that can.

### Why four states and not a boolean

`invalid` and `unknown-key` are the two populations that would matter first if
this ever became a gate — an agent signing incorrectly, and an agent signing
with a key no directory vouches for. A boolean erases both. An EMPTY or
unreachable directory reads as `unsigned`, not `unknown-key`: "published
nothing" and "we could not reach it" are the same evidence, and neither says
anything about the key.

### Why this changes no response

Verification is a SENSOR. Every failure path in `src/web-bot-auth.mjs` resolves
to `unsigned`, and nothing in it can alter a status, header or body. Signed
requests defer their whole observation into `waitUntil`, so no reader waits on a
key-directory fetch to get their bytes. An unsigned request — which is nearly
all of them — costs two header reads and performs no fetch at all; a test
asserts that by failing if `fetch` is called.

### Why the packages

`web-bot-auth` and `jsonwebkey-thumbprint` are this worker's first runtime
dependencies. Both are Cloudflare-authored, and both are confined to
`src/web-bot-auth.mjs`. Signature-base construction IS the security property
here, and Cloudflare writes both the IETF draft and the implementation;
hand-rolling it to preserve a zero-dependency count would have been vanity.

Cloudflare exposes the same verdict as `cf.bot_management.signed_agent`, which
requires Enterprise with Bot Management. This zone does not have it — the same
reason markdown negotiation lives in this worker rather than in a plan tier.

### Notes

- Blob order **is** the read query's contract, so the new axis is APPENDED,
  never inserted. Old rows carry `""` and read as not-measured, which is a
  different fact from `unsigned`, itself a measurement.
- **Cross-repo:** the plugin's read query gains the column separately. An older
  plugin against this worker drops it and degrades the readout, never errors.

## 1.18.0 - 2026-08-23

**Headline:** the markdown door gets a number. v1.16.0 opened it and left it
unmeasurable.

### Added

- **`markdown_requested` — a tenth blob on the aggregate dataset**, and a new column
  on the read query. `"1"` when the reader explicitly preferred `text/markdown`,
  `"0"` otherwise.

  Until now, *"how many agents actually use the markdown door?"* — the one number that
  says whether v1.16.0 was worth building — had no answer. A markdown request lands on a
  content page, so it classifies as `html` like any other page read, and the `Accept`
  header is retained only for rights surfaces (`DETAIL_SURFACES`). The representation was
  invisible.

### Why a DIMENSION and not a new surface class

A `markdown` surface class would drain reads **out of** `html`, changing the meaning and
population of a value that already exists. This tree's additive rule (the v1.11.0 family
note) forbids exactly that. A tenth blob changes nothing that already exists; it adds an
axis, and old rows carry `""` and read as not-requested.

Blob order **is** the read query's contract, so the new axis is APPENDED, never inserted —
inserting one would silently relabel every column after it. Pinned positionally by test.

### Why "requested" and not "served"

The sensor runs before the origin fetch, so whether conversion succeeded is not yet known.
That is *our* reliability and it is answerable from logs. **Adoption is a fact about the
agent**, and the request alone states it.

The metric calls the SAME `prefersMarkdown()` the Worker serves markdown with, rather than
re-deriving the rule — a test pins that, because two copies of the predicate would report
adoption of a door that was not actually opened for that request.

### Notes

- `observeMachineReader()`'s RETURN value is deliberately unchanged. Two tests pin its
  shape and nothing in the Worker reads it; widening it would break an existing contract
  to carry a field no caller wants.
- **Cross-repo:** the plugin normalises the new field additively (v12.16.0). An older
  plugin against this Worker simply drops the column — the readout degrades, never errors.

## 1.17.0 - 2026-08-23

**Headline:** the agent-discovery documents get their own surface class — which stops
them being counted as reads of the terms.

### Fixed

- **`/.well-known/mcp/server-card.json` and `/.well-known/api-catalog` were classifying as
  `well-known`** — and `well-known` sits inside the plugin's `snt_mr_rights_surfaces()`,
  the set published as *"a machine read the terms"*. So since v12.14.0, an agent fetching
  a server card was being counted as a machine reading the TDM policy. It never was: a
  server card is **discovery**, not terms.

  `classifySurface()` now returns a new `agent-discovery` class for the three standard
  discovery documents (server card, RFC 9727 api-catalog, ARD ai-catalog), and that class
  is deliberately **absent** from the rights subset. The published rights-reads figure
  therefore gets SMALLER for windows containing such reads. That is the correction, not a
  regression.

### Why it is also the thing that makes the doors measurable

In one shared bucket with `security.txt`, `gpc.json`, `did.json` and `webfinger`, the
question *"did any agent actually use the doors we opened?"* had no answer the sensor
could give. It does now — `ai_surfaces` breaks out `agent-discovery` on its own.

Opening a discovery surface and being unable to measure whether anything reads it is the
same defect as shipping a setting with no control.

### Notes

- The match list is **EXACT, never a prefix**. A future file under `/.well-known/mcp/`
  lands in `well-known` until someone classifies it deliberately, rather than silently
  inheriting this class. Pinned by test.
- **Cross-repo mirror:** `snt_mr_valid_surfaces()` in the plugin must carry the same
  eleven values (plugin v12.15.0). The read path is fail-SOFT per row — an unrecognised
  surface normalises to `html` — so an old plugin against this Worker misattributes those
  rows briefly rather than blacking the readout out. Ship the plugin first anyway.

## 1.16.0 - 2026-08-22

**Headline:** the site answers `Accept: text/markdown`. Cloudflare's own Markdown for
Agents needs a Pro zone; this zone is not on one, and the criterion is about what the
site ANSWERS, not about who converts.

### Added

- **Markdown content negotiation at the edge.** A request that explicitly prefers
  `text/markdown` now receives the page as markdown; every other request receives exactly
  the HTML it received before. Measured on a real Note: **138,512 bytes of HTML in,
  6,622 bytes of markdown out — 95.2% smaller**, with headings, links, emphasis and
  frontmatter intact.
- **`src/accept-markdown.mjs`** — the negotiation predicate, deliberately matching
  Cloudflare's four documented rows (`text/markdown` → markdown, `text/markdown,
  text/html;q=0.9` → markdown, `text/*` → markdown, `*/*` → HTML). Matching their
  semantics is the point: agents written against Cloudflare's implementation work here
  unchanged, and if this zone ever moves to a plan that includes it, these three modules
  delete cleanly and behaviour does not change.
- **`src/html-to-markdown.mjs`** — an HTMLRewriter state machine. No dependency: every JS
  html→markdown library assumes a DOM, and shipping a DOM shim into the Worker on the
  site's wildcard route to serve a minority representation is a bad trade against ~200
  lines.
- **`src/markdown-negotiation.mjs`** — response construction and `Vary: Accept`.

### Why the safety argument is the whole design

Every human visit to this site flows through this Worker's wildcard route, so a
negotiation predicate that is loose by one case turns the site into a text dump for real
readers. `prefersMarkdown()` fails toward HTML in every ambiguous case, and the suite
pins a **verbatim Chrome Accept header** as the case that must never convert. That
assertion was mutation-tested: loosening the predicate turns it, and the end-to-end
"serves untouched HTML to a real browser" test, red.

`Vary: Accept` rides **both** representations. Putting it on only the markdown response is
the bug, not half the fix — a downstream cache holding the HTML without it would replay
that HTML to an agent, and a cached markdown body to a browser. Cloudflare's own edge
cache is not the exposure: it stores this Worker's origin subrequest, which is always the
HTML, and conversion happens after that lookup.

### Notes

- The reservation rides the markdown representation too (`TDM-Reservation`,
  `Content-Signal`, `rel="license"`), per v1.5.0's rule that content taken in ANY
  representation is content taken.
- Non-200 responses are never converted: a Cloudflare 1xxx interstitial rendered as
  markdown is a confident-looking document about nothing.
- A conversion failure logs and falls back to HTML rather than 500-ing the page.
  Observability is on, so a converter that starts failing is visible rather than quietly
  serving HTML.
- **Fidelity is a deliberate floor.** Tables, footnotes and definition lists come through
  as their text. The consumer is an LLM reading prose, and a wrong table is worse than a
  flat one.
- **URL scheme allowlist on links and images.** The first version checked
  `startsWith("javascript:")`; CodeQL flagged it (`js/incomplete-url-scheme-check`, high)
  for missing `data:` and `vbscript:`, and it was right. The fix is not two more strings:
  a denylist must enumerate every dangerous scheme forever, an allowlist only the few
  that are useful (`http:`, `https:`, `mailto:`, and scheme-less relative URLs). This
  matters even though the output is markdown — `[click](data:text/html;base64,...)` is a
  live link in whatever renders it. Converting a document does not sanitize it.
- Three defects were found only by converting **real** pages, after twelve synthetic
  fixtures were green: HTMLRewriter does not entity-decode text or attributes
  (`isn&#039;t` reached the markdown); a bare `title` selector also matched an inline
  `<svg><title>` and concatenated both into the frontmatter; and skip links leaked in as
  content. All three are now pinned.

## 1.15.0 - 2026-08-22

**Headline:** `Disallow: /tools/` governs `*` again, instead of a bot that was already shut out.

### Fixed

- **Bare origin rules are hoisted into the `User-agent: *` group** rather than appended
  below the rights-signals block. A rule belongs to the nearest **preceding** `user-agent`
  line, and RFC 9309 §2.2.1 ends a group only at the next `user-agent` line — a blank line,
  a comment, and the `# END Signal & Noise rights signals` marker all close nothing that a
  parser can see. So the origin's bare `Disallow: /tools/`, appended after the block, bound
  itself to `meta-externalagent` — the last group opened, and one already under a blanket
  `Disallow: /`. `/tools/` was therefore never disallowed for Googlebot.
- Only rules **before** the tail's first `user-agent` line are hoisted; once the origin opens
  a group of its own, its rules stay in it. Comments, `Sitemap:`, and the origin's own groups
  are left in the tail untouched.

### Notes

- **Search Console could not have caught this.** It flagged the two deliberately non-standard
  lines it does not implement (`Content-Signal`, line 47, and `License:`, line 81 — both
  ignored per RFC 9309 §2.2.4, both harmless) and said nothing about the one rule that parses
  perfectly and governs the wrong agent. Well-formed and wrong is invisible to a linter.
- **The tests could not have caught it either, as written.** They asserted the composed string
  and `toContain("Disallow: /tools/")` — presence, never binding. The line was always there.
  `groupFor()` in `test/robots-block.test.mjs` now resolves a rule to its owning group the way
  the RFC does, and is checked against the pre-fix layout to confirm it fails on it.
- This was never a regression the Worker introduced: before composition the origin's rule
  preceded every group, which RFC 9309 discards outright. It went from ignored to misbound —
  both equally not what it looked like.

## 1.14.1 - 2026-08-22

**Headline:** the machine-readers bearer gate compares in constant time, like its siblings.

### Changed

- **`src/machine-readers.mjs` — `SN_MR_READ_TOKEN` is now compared via `safeEqual()`**,
  the SHA-256-then-`crypto.subtle.timingSafeEqual` helper sn-analytics-worker and
  sn-login-guard-worker already use for their bearer secrets, replacing a plain `!==`.
  A 2026-08-22 cross-repo security review judged the timing channel not practically
  exploitable through edge jitter, but this worker was the one deviation from the
  family's own constant-time convention; now all three compare secrets the same way.

## 1.14.0 - 2026-08-18

**Headline:** R6c's gate lands — the dependency-provenance check that the 2026-08-14
attestation audit licensed, now enforced on every run.

### Added

- **`scripts/attestation-gate.mjs` — the dependency-provenance gate.** Two legs, and only
  two: (1) every installed package must carry a valid npm **registry signature** —
  `invalid` or `missing` non-empty is a hard fail; (2) the set of packages lacking a
  **provenance attestation** must not grow beyond `.attestation-allowlist.json`.
- **`.attestation-allowlist.json` — 34 names, pinned BY NAME**, per the audit's condition.
  One name (`lightningcss-linux-x64-gnu`) was added as a **reviewed event** after the first
  CI run, and the file records why: a local `npm install --os=linux --cpu=x64` does not
  resolve that platform binary (libc gnu/musl is outside what the os/cpu override
  simulates), so the gate caught a real gap between the simulated and actual runner
  population. Accepted on the same basis as its already-pinned parent `lightningcss`.
  Adding a name is a reviewed event, never a way to make CI green. When a package starts
  attesting, the gate reports the stale entry as a NOTICE so the list shrinks on its own.

### Notes on what this gate deliberately does NOT do

- **It does not enforce a coverage percentage.** Coverage is reported (56.0%) and never
  gated. This tree is pure toolchain — zero runtime dependencies — so the meaningful
  question is "did the unattested set change?", not "is the ratio high?". Gating a ratio
  creates pressure to push names onto the allowlist to move a number, which inverts an
  allowlist into a pass-through.
- The 2026-08-14 audit predicted low-80s coverage after a toolchain refresh. That
  prediction is superseded, and not because the refresh failed: the vitest 4 jump
  *removed* the `@esbuild/*` and `@cloudflare/workerd-*` families, which were exactly the
  ones that would have started attesting. The tree got smaller and proportionally more
  never-attests. Signatures are 100%; that is the leg with teeth.

### Changed

- **CI now runs node 24 (was 22) — required, not cosmetic.** The gate needs npm >= 11:
  npm 10 accepts `--include-attestations` but silently omits the `verified` array, which
  would make every package read as unattested. node 24 bundles npm 11 at no extra step,
  where `npm i -g npm@11` would have added ~8s to a job already at 36-60s — enough to tip
  a run into a second billed minute. The gate asserts the npm version rather than
  trusting it, and exits 2 with a clear message if it is ever downgraded.
- The gate runs as a **step in the existing job**, never its own job — Actions bills per
  job rounded up to the whole minute.

## 1.13.2 - 2026-08-18

**Headline:** the nested-wrangler advisory closes — and a test isolation gap it was hiding.

### Security

- **Nested `wrangler` OS-command-injection advisory (high) closed.** `@cloudflare/vitest-pool-workers`
  pinned its own `wrangler 4.44.0` beneath the patched top-level copy, so no lockfile refresh could
  reach it. Deferred 2026-08-04 with a stated revisit condition; that condition is now met.
  **Every** pool-workers release peering `vitest 3.x` tops out at `wrangler 4.57.0` — two releases
  *below* the 4.59.1 fix — so the vitest 4 jump was not a preference but the only path. Moving to
  `@cloudflare/vitest-pool-workers ^0.22.0` (ships `wrangler 4.124.0`) collapses the duplicate tree
  to a single hoisted copy: the advisory closes by deduplication, not by an override.
- `npm audit`: 0 vulnerabilities. Signatures 80/80 verified, 45 attested (was 52 of 109 — the tree
  lost 38 packages, so coverage rises 47.7% → 56.3%). R6c gate condition 1.

### Changed

- **`vitest` 3 → 4, and the config moves to the plugin API.** v4 removes the
  `@cloudflare/vitest-pool-workers/config` subpath: `defineWorkersConfig({ test.poolOptions.workers })`
  becomes `defineConfig({ plugins: [cloudflareTest(...)] })`. The options object relocates verbatim —
  same shape, new home. Matches the `vitest ^4.1.9` the analytics and login-guard workers already run.

### Fixed

- **Two self-heal tests were relying on isolation the pool no longer provides.** v4 isolates storage
  **per test file**, not per test — Cloudflare's documented change, matching Vitest's own model, and
  the `isolatedStorage` option is gone entirely. A healed `ok:true` verdict written to the colo cache
  therefore survived into the following cases: one read that stale verdict as its own, the other
  skipped a self-heal it should have kicked. The cache **outliving** the in-memory wipe is deliberate
  — that is precisely how the eviction tests simulate a cold isolate — so the purge belongs in
  `afterEach`, not in `_resetCrawlerListStateForTests()`. Added
  [`_purgeCrawlerCacheForTests()`](src/crawler-list-status.mjs) and awaited it between cases.
  209 tests pass, the same 209 as before the upgrade.

## 1.13.1 - 2026-08-17

**Headline:** R6c toolchain refresh.

### Changed

- **Lockfile updated within declared ranges.** 209 tests, dry-run build, 109/109 registry
  signatures verified, 52 attested. R6c gate condition 1.

All notable changes to sn-rights-signals are documented here.

### 1.13.0 - 2026-08-13 - the auto-deploy starts saying which build it is

Found from the WordPress side: Measurement → Machine Readers showed **"Sensor unreachable"** while
every other indicator on the tab was green and the data below was current to the same day. The
sensor was fine. `/_sn/rights-signals/version` answered HTTP 200 in 0.13s with `ae_bound: true` —
and `version: null`.

**A git-connected worker never runs its own `deploy` script.** Workers Builds executes its own
deploy command, defaulting to `npx wrangler deploy`. The `--var SN_VERSION:$npm_package_version`
that names the build lives only in the `deploy` script, so every automatic deploy shipped with the
variable unset and the endpoint honestly reported that it did not know its own version.

`deploy:ci` is that command, made explicit and pointed at by the dashboard Deploy command. It is a
**separate script from `deploy` on purpose**: `deploy` carries a `postdeploy` hook that probes the
live URL and waits for a version to appear, which inside a build container either hangs or fails
the build.

The commit comes from `WORKERS_CI_COMMIT_SHA`, injected by Workers Builds, and falls back to
`git rev-parse HEAD` so the same script still works when run by hand. Cloudflare documents that
variable as injected into the *build* process and does not explicitly promise it to the *deploy*
command — the fallback means the script is correct either way rather than resting on that reading.

**`source_commit` is now in the version response.** Setting a deploy var that nothing reads back is
inert: it looks identical whether it was plumbed correctly or not. The field is what makes the
change verifiable, so it ships with it rather than after it.

Both fields stay `null` when a deploy did not pass them. A null means *this deploy did not say*,
never *the sensor is down* — a distinction the reader on the WordPress side was collapsing, which is
what produced the false "unreachable" in the first place. That half is fixed separately in the
plugin.

### 1.12.0 - 2026-08-11 - the surface names the agent, and its own traffic

**Taxonomy 1.3.0.** Both changes come from one afternoon in Workers Logs, chasing two questions the
dataset could not answer about itself.

#### The exact agent, stored

`vp.id` now rides as blob9 and comes back as `agent`. Answering *"was the 8 August sweep GPTBot or
ChatGPT-User?"* meant leaving the dataset for the Cloudflare dashboard, where logs live 7 days.
Analytics Engine keeps 90. The agent id closes that gap: the next question of that shape is
answerable from the sensor, and the answer survives thirteen times longer.

For the record, that sweep was **GPTBot**. Over 4 to 11 August OpenAI's agents split GPTBot 670,
ChatGPT-User 240, OAI-SearchBot 160, so **37% of what the frozen `openai` family reports as
AI-training is not training at all.**

#### Five first-party agents, flagged

Every one of the top ten readers of the rights surfaces turned out to be this site's own tooling:
the hourly smoke test (330), the Worker's post-deploy gate (120), the plugin's anchor and drift
probes, the provenance integrity checker, and the ledger verifier. Most matched no frozen family, so
they recorded nothing and the surface could not say the rights-read count was self-traffic.

They are now `first_party: true`, which existing code already excludes from headline totals.

**curl is deliberately NOT flagged.** The 63 `other-bot` rights reads on 9 August were almost
certainly the owner hand-testing during that day's deploys, but curl is a generic client and
flagging it first-party would silently discard real third-party traffic. It stays `dev`.

202 tests pass.

### 1.11.1 - 2026-08-11 — the unknown-agent review pays for itself in 40 minutes

**Taxonomy 1.2.0, effective 2026-08-11.** Data-only; no code change.

Forty minutes after v1.11.0 went live, the RULE 2 unknown-agent view returned exactly one string:
`Amzn-SearchBot/0.1`. Following it up found that **Amazon documents three agents on one page**, not
one:

| Agent | Purpose | Trains? |
| --- | --- | --- |
| `Amazonbot` | improve products and services | *"may be used to train Amazon AI models"* |
| `Amzn-SearchBot` | search experiences, incl. Alexa | explicitly **no** |
| `Amzn-User` | user-initiated live fetches | explicitly **no** |

Neither new token is matched by the frozen `/amazonbot/i` family: `Amzn-SearchBot` lands in
`other-bot`, `Amzn-User` is not recorded at all without `unclassified-machine`. Same shape as
Claude-SearchBot and facebookexternalhit, found the same way the file predicted it would be.

**`Amazonbot` is RECLASSIFIED `search` → `train`.** The 1.0.0 filing rested on Amazon leading with
product improvement while hedging training as *"may be used"*. That reading does not survive a
dedicated `Amzn-SearchBot` existing: with search and user-directed fetching carved into their own
agents, the only AI purpose Amazonbot still declares is training. Filing it `search` double-booked a
purpose Amazon assigns elsewhere and buried the signal the rights claim turns on.
`training_corpus_source` stays true either way, which is the boolean doing its job.

Honest note on how this was missed: v1.11.0 fetched this exact page and asked only what *Amazonbot*
was for. The page answered the question asked. Asking it to enumerate every token surfaced all three.

Rows written under 1.1.0 keep `taxonomy_version: "1.1.0"`, so a window spanning the change reports
`mixed` rather than being silently restated. 196 tests pass.

### 1.11.0 - 2026-08-10 — vendor and purpose, on two new axes beside a frozen one

> **Taxonomy 1.1.0** (bumped from 1.0.0 before first deploy, on further verification):
> `cohere-ai` moves from `train` to `unknown` — Cohere publishes no crawler page and the purpose is
> explicitly *unconfirmed* across training collection, index building and an unannounced
> experiment, so filing `train` asserted one of three. `Diffbot-User` splits out of `Diffbot`
> (Diffbot documents both; the frozen `/diffbot/i` family swallows the pair). And `ads` joins the
> vocabulary as a thirteenth value so `OAI-AdsBot` and `meta-externalads` are not stretched into
> `security`.

The sensor could say *which crawler family* read a surface. It could not say **why**, and purpose is
the axis the published claims actually run along. 73% of 30 days of reads sat in two buckets that
answer nothing: `uptime` 6,403 and `other-bot` 6,295, of 17,463.

**`family` is frozen. Nothing in this release changes what any existing family value means or which
requests it counts.** A published number depends on the old definition and the field has moved
underneath a published figure once already. `MACHINE_FAMILIES` now carries a DO-NOT-EDIT banner
saying so, including that two of its entries are known-wrong and stay wrong deliberately.

#### The taxonomy is data

`src/machine-reader-taxonomy.json` — versioned (`1.1.0`), dated (`2026-08-10`), and served verbatim
and unauthenticated at **`GET /_sn/rights-signals/taxonomy`**. Every entry carries a match token, a
vendor, a purpose from a closed thirteen-value vocabulary, the URL of the vendor's own published
declaration, a `declared` flag separating first-party declarations from third-party inference, and a
note wherever the call is contested. `src/taxonomy.mjs` is a loader and a matcher; it holds no
classification decisions.

Vendor and purpose are matched **independently against the raw User-Agent** and never derived from
`family`. That is what lets `Claude-SearchBot` keep `family=other-bot` — exactly as it has counted
since v1.4.0 — while becoming visible as `anthropic` / `search`.

#### What the vendors' own docs said that the code did not

Verified against each vendor's page, not from memory:

- **`Claude-SearchBot` was never matched.** `/claudebot|claude-web|claude-user/i` does not contain
  it; Anthropic's search crawler has been counting as `other-bot` since v1.4.0.
- **`facebookexternalhit` was never recorded at all** — no bot/crawler/spider substring, so the
  classifier returned `null` and Meta's unfurler was treated as a human. Same for `meta-webindexer`,
  Slackbot, WhatsApp and `ia_archiver`.
- **`Google-CloudVertexBot` and `OAI-AdsBot`** fall to `other-bot`.
- **`Applebot-Extended` does not crawl.** Apple documents it as a robots.txt control token only, so
  the `apple-ai` family reports a phantom: any non-zero count is spoofed or synthetic. The requested
  Apple train/search split is not measurable from request logs, and the file says so.
- **Two live over-counts, both inside the published AI-training set**: `google-ai` matches
  `googleother`, which Google documents as a *generic* crawler; and `/mistralai/i` swallows
  `MistralAI-Index` and `MistralAI-User`, both of which Mistral states are **not** used for training.
  The families stay wrong (frozen); `purpose` is now the honest reading, and three tests pin the
  disagreement so it is deliberate rather than unnoticed.

#### The ambiguous cases, decided

- **CCBot → `archive`, `training_corpus_source: true`.** Common Crawl's own declaration is an open
  repository, not model training; its role as a training corpus is a fact about consumers, not the
  operator's stated purpose. The boolean exists for exactly this.
- **Amazonbot → `search`, `training_corpus_source: true`.** Amazon leads with product and service
  improvement and hedges training as *"may be used"*. Filing it `train` would overstate a hedged
  claim. Same treatment as CCBot, so the two are comparable.
- **Every `*-User` agent is `user`, never `train`** — pinned by test, since this is the call that
  would most overstate the published number.

#### One additive family value

`unclassified-machine` carries only rows the frozen classifier would have **dropped entirely**. No
existing family value changes meaning or population, so any query filtering the original 18 families
returns bit-identical results across the cutover.

#### RULE 2 — the unknown bucket becomes reviewable

`GET /_sn/rights-signals/machine-readers?view=unknown` returns the top 50 unclassified user-agent
strings by volume, so the taxonomy can be extended from evidence. **This narrows one clause of the
v1.4.0 privacy contract**, deliberately: a sanitised UA sample is now stored for requests the
taxonomy did not match. Strict character **allowlist** (`[A-Za-z0-9._/+ -]`) plus a 96-character cap,
so the stored value cannot carry markup, quotes, backslashes or control bytes at all, and the admin
lane escapes it again. Recognised agents still store nothing but their enum values. The posture moves
from *safe by construction* to *safe by sanitisation and escaping* — a real, bounded loss, recorded
here rather than discovered later.

#### RULE 3 — full fidelity where the claim lives

A second dataset, `sn_machine_readers_rights` (binding `SN_MR_RIGHTS`), keeps the complete User-Agent,
path, `Accept` header and timestamp for **rights-surface reads only** — 80 events in 30 days, ~0.5% of
the dataset. Defensible because it is rare, because rights surfaces are a closed set of four fixed
URLs whose path leaks nothing about who asked, and because "do the declared AI-training crawlers read
the rights declarations?" is not answerable from an aggregate. Read via `?view=rights`. Never summed
with the aggregate stream.

#### Schema

Checked against Cloudflare's documented limits before adding a field: 20 blobs, 20 doubles, **exactly
one index**, 96 bytes per index, 16 KB of blobs, three-month retention. The aggregate row goes from 2
blobs to 8 of 20 — it fits, and no dimension was dropped. The binding constraint is the single index:
`indexes: [family]` stays, so `purpose` cannot also be indexed. That costs sampling granularity on the
purpose axis, not queryability.

#### Also

`taxonomy_version` rides both the response envelope and every row, so a window spanning a definition
change is visibly mixed rather than quietly so. `first_party` flags the site's own Better Stack
monitor — 6,403 reads, 37% of the total, the site measuring itself — so headline totals can exclude
it instead of silently carrying it. Truncated views report their own `limit`.

Load-time validation rejects an unknown purpose, a duplicate id, a non-lowercase match token, and the
ordering bug where a generic token shadows a specific one declared later. All four were confirmed to
fire by mutating the file and re-running the suite; the first is the one that would otherwise make an
entire vendor split silently unreachable. 194 tests pass.

### 1.10.3 - 2026-08-09 — the check learns about /llms.txt

**Tooling only — no `src/` change, nothing to deploy.**

A concurrent session found `/llms.txt` announcing *"AI training permitted with attribution"* — the
exception stated as the rule. A machine reading only that file, which is the reader it exists for,
takes away a permission and never learns the default is **no**. They fixed it. **This check would
not have caught it**, and that is the interesting part: 39 invariants covered headers, robots.txt,
tdmrep.json, license.xml, both policy representations, `/ns/tdm` and a note — and said nothing about
a file that makes substantive claims about the licence position in prose.

The blind spot had a shape: `/llms.txt` is **WordPress-owned prose**, not a Worker surface, so it
fell outside the boundary every other assertion here draws. The Worker knows the path exists —
`machine-readers.mjs` classifies it as a surface class — and never looked at what it says.

#### The invariant

If `/llms.txt` mentions training at all, the **list item making that claim** must also carry
reservation or conditioning language, and the file must link both the policy and `license.xml`.
Silence on the subject is not a misstatement and passes.

Deliberately loose on wording, strict on substance: this is hand-written prose that will be
reworded, and a brittle check gets deleted the first time it cries wolf.

#### Three versions of this check were killed by its own mutation test

Worth recording, because each failure was the regex being looser than the intent:

1. `/reserv/` **document-wide** — passed on the gutted bullet, because a *later* bullet contained
   the word "reservation". Document-wide presence is not a statement about the claim being made.
2. A **±160-character window** — passed too, since adjacent bullets sit inside it.
3. Per-bullet, but with an unanchored `/condition/` — **matched "unconditionally"**, which is the
   opposite meaning.

Now: per list item, with `\bconditions?\b`. The unit of a claim is the sentence making it, not the
document and not a character radius. Without the mutation test, all three would have shipped looking
green.

#### Static vs live

`/llms.txt` is proxied, not synthesized, so the static run checks the **assertion logic** against a
stub modelled on the live Rights block, and the live run checks the **content**. The two mutations
are what give the static half its value.

**40 invariants, 22 mutations.** Verified against production: `all 40 checks passed`.

> **Why PATCH:** an addition to a development tool. No published artifact changed.

### 1.10.2 - 2026-08-09 — §6 stops over-promising the anchoring

**Policy prose 1.1 → 1.2. DO NOT DEPLOY BEFORE THE 19:00 UTC SWEEP** — see the sequencing note below.

§6 claimed: *"Each published version of this policy is cryptographically timestamped into the
OpenTimestamps ledger."* That is false, and this stack produced the counterexample within hours of
publishing it. **Version 1.0 was live for about twenty minutes and was replaced before the hourly
sweep could fire**, so it carries no anchor.

The over-claim sat in the one section of the document that talks about *evidence*, which is the
worst place in it to carry one.

#### The correction

§6 now separates the guarantee from its limit:

- **Guaranteed:** superseded versions keep their anchors, and no version is ever silently rewritten
  in place — a change to the terms produces a new version rather than an edit to a published one.
  The substantive commitment is untouched; weakening an over-claim must not quietly weaken the
  promise underneath it.
- **Not guaranteed:** anchoring runs on a periodic sweep, not at publication, so a version published
  and superseded *within a single sweep interval* may carry no anchor of its own. Every version in
  force across a sweep is anchored.

#### The gap is recorded, not left to be found

The appendix names version 1.0 explicitly: when it was published and superseded, and **what
differed** — §5's pointer table did not yet list `/ns/tdm`, and no term in §1, §2 or §3 differed at
all. An unexplained missing anchor invites the reading that terms changed unrecorded; naming the
difference forecloses it. Better for the document to explain the gap than for a reader to discover
it by going looking for an anchor that isn't there.

#### Pinned by tests

Three assertions (157 total): that §6 no longer carries the old "each published version" sentence,
that it states both the sweep-interval limit and what survives it, and that the appendix records the
instance *with* what differed. Prose that is only correct until someone tidies it is not correct.

#### Sequencing — why this must not deploy yet

Policy 1.1 is **currently unanchored**: it went live at 18:32 UTC and the 19:00 sweep has not run.
Deploying 1.2 before that sweep would supersede 1.1 inside its own interval and leave **two**
consecutive unanchored versions — while shipping the very section that explains why that happens.
Self-consistent, and absurd.

Hold until `/_sn/status` shows a `last_cron` after 19:00 with 1.1 anchored, then deploy. Costs
nothing; there is no deploy in flight.

> **Why PATCH:** a correction to published prose. No permission, value, route or representation
> changed.

### 1.10.1 - 2026-08-09 — the deploy gate stops crying wolf, second cause

**No `src/` change — nothing to deploy.** Tooling only; the fix is live for the next `npm run deploy`
from this checkout.

The v1.10.0 deploy produced a second false red, from a cause v1.9.1's version poll does not cover:
`/ns/tdm` answered correctly on the plain request and **404'd on the `ld+json` one, in the same
parallel batch, milliseconds apart.** Both were correct within a minute, and the full check passed
39/39 immediately after.

#### Why version-matching was not enough

Propagation is per-colo, and the ten artifact fetches go out in parallel. Matching the version at
one endpoint proves that endpoint's colo is current; it proves nothing about the colo that serves
the next request. A **brand-new route** is the worst case, because the pre-deploy 404 can still be
cached at an edge the version poll never touched — which is exactly what `/ns/tdm` was.

`--fresh` did not save it either: revalidation asks an edge to check with the origin, and an edge
that has not yet learned the route exists is not an edge that will discover it mid-request.

#### The fix

A deploy run re-collects and re-checks up to **3 times**, 8s apart, before believing a failure. Each
retry names what failed and why it is retrying, so a retry can never be mistaken for the tool
quietly hiding something.

**This does not weaken the gate.** A genuine defect fails every attempt and is still reported — with
`still failing after 3 attempts over ~16s — this is drift, not propagation`, so the report says which
of the two it concluded. The cost is ~16 seconds on a run that was going to fail anyway. What it
removes is the failure mode where a real problem gets waved through because the gate has cried wolf
twice in one afternoon.

**A plain `check:live` retries nothing.** Retries are keyed to `--await-version`, which only
postdeploy passes. With no deploy in flight a failure is a fact about the live site, and retrying
until it passes would be the tool lying on the site's behalf.

#### Verified, all three paths

| Run | Result |
|---|---|
| deploy mode, healthy | passes on attempt 1, no retry noise |
| deploy mode, genuinely broken artifact | retries 2×, then `1 of 39 FAILED` + "this is drift, not propagation", **exit 1** |
| plain drift check, same broken artifact | **zero** retries, exit 1 |

> **Why PATCH:** a fix to a development tool. No published artifact changed and no consumer of this
> Worker can observe it.

### 1.10.0 - 2026-08-09 — the sn: namespace resolves, and §5 stops pointing at a 404

Three loose ends from the post-deploy audit. Policy prose moves to **1.1**; see the supersession
note below for why it is a bump and not an edit.

#### New — `GET /ns/tdm`, the vocabulary behind the `sn:` prefix

The ODRL policy declares `"sn": "https://juanlentino.com/ns/tdm#"` and uses ten terms from it, and
that URI returned **404**. JSON-LD never required it to resolve, so nothing was broken — but a
published URI that does not resolve is a poor argument on a site whose whole claim is that
assertions should be checkable.

Negotiated identically to `/tdm-policy/` (HTML by default, JSON-LD on an explicit ask, `Vary:
Accept` on both), because the same clients read both for the same reason and diverging would be a
trap. Every term renders with `id="<term>"`, so the fragment the ODRL document actually uses —
`/ns/tdm#ai-train` — lands on its definition.

Each entry gives the URI, a one-line definition, and what it corresponds to in Content-Signal or in
the policy. Terms are marked **normative** or **non-normative**: `sn:conditions` governs;
`sn:attributionStandard` explicitly does not, because CC BY §3(a) alone is satisfied by a model card
and C2 is not.

**The term list is audited, not maintained by hand.** The obvious way to build it — grep the source
for `sn:` — **misses three of the ten**. `sn:search`, `sn:ai-input` and `sn:ai-train` are generated
by interpolation (`` `sn:${token}` ``) and exist as literals in no source file. So the test walks
the *emitted* ODRL document and fails if any term it finds is undefined, and the live check does the
same against the *deployed* document. A hand-maintained list under-covers silently, and the terms it
forgets are exactly the ones nobody thought about.

#### Investigated — RSL multi-value permits are conforming, and the proposed fix was not

`<permits type="usage">search ai-input</permits>` was raised as possibly non-conforming, with a
proposed split into two `<permits>` elements. **RSL 1.0 §3.5 settles it both ways.** Space
separation conforms:

> "the listed values, separated by one or more spaces, are allowed"

and, in the same section:

> "A `<license>` element MAY contain at most one `<permits>` element for each distinct value of the
> `type` attribute"

so **the remedy would itself have been non-conforming** — two `<permits type="usage">` siblings in
one `<license>` is the thing §3.5 forbids. Splitting the grant means splitting the `<license>`,
which says something different: two term sets rather than one licence covering both uses.

Left as-is, with the spec text quoted in a source comment so the next audit does not re-raise it,
plus a test asserting exactly one `<permits>` per type **and** that both tokens survive parsing. The
worry behind the item was real — a strict parser reading only the first token would silently drop
the `ai-input` grant — but that is a parser risk, and the fix for it is a conforming document with a
test, not a non-conforming one.

#### Extended — the deploy-time check §5 promises

It already existed and already ran: `scripts/rights-assertions.mjs`, static on every PR inside
`npm test`, live at deploy via `postdeploy`. **§5 was true**, so nothing was softened. It now also
asserts:

- `/ns/tdm` resolves 200 in both representations, with `Vary: Accept` on each;
- every `sn:` term the **live** ODRL document emits is defined at `/ns/tdm` **and** has a resolving
  fragment anchor — cross-repo, so a term added in one session and undocumented in another fails;
- the ODRL purposes cover **exactly** the published Content-Signal terms, no more and no fewer. A
  purpose the signal never mentions is an unannounced grant; a signal term with no purpose is a
  permission the machine document forgot.

**39 invariants, 20 mutations.** Three new mutations: an undocumented `sn:` term, `/ns/tdm` ceasing
to resolve, and an ODRL purpose robots.txt never declares.

#### Policy 1.0 → 1.1, and why it is a bump

§5 gained a row for `/ns/tdm`. At that moment the only anchored `tdm-policy` record in the ledger was
the **old placeholder page** (`rights-signals/tdm-policy/v1`, Bitcoin block 960034) — 1.0 itself had
not been swept yet, so an in-place edit was technically available.

Declined. The sweep runs hourly on the hour and anchors whatever is live when it fires, so "edit in
place" meant racing a cron for the right to rewrite a published version — the precise thing §6 was
written to prevent, dressed as a technicality. A bump costs one constant and exercises the rule the
policy states. **§1, §2 and C1–C5 are untouched.**

> **Why MINOR:** a new route and a new published document. No existing permission or value changed.

### 1.9.1 - 2026-08-09 — the deploy gate stops crying wolf

**Headline:** the v1.9.0 deploy landed correctly and `postdeploy` reported **9 of 36 failed**. The
gate was wrong, not the deploy. A gate that cries wolf is worse than no gate, because the next real
failure gets waved through by someone who has learned to re-run it.

#### Two causes, and why a bigger sleep fixes neither

`--settle 8` guessed at a duration and hoped. It was wrong twice over:

1. **Propagation is not a fixed interval.** Replaced the blind sleep with a poll of
   `/_sn/rights-signals/version` until it reports the version being shipped (`--await-version`).
   That endpoint is `cache-control: no-store`, so it flips the instant the deploy lands: the wait is
   exactly as long as it needs to be. Measured against production, **0 seconds** — the padded eight
   was pure superstition even when it worked.

2. **Edge caching outlives propagation, and version-matching alone would NOT have caught it.**
   `license.xml` and `tdmrep.json` are served `public, max-age=3600`, so a colo can hand back an
   hour-old copy long after the Worker itself has updated. That is what actually produced most of
   the nine failures. `--fresh` sends `cache-control: no-cache` so the documents are revalidated
   against the Worker instead of read out of a colo.

#### `--fresh` is deliberately not the default

Without it the tool reports **what a crawler actually receives**, cache and all — the honest thing
for a drift check to measure. With it, it reports **what the Worker is serving now** — the right
question immediately after a deploy, and the only one `postdeploy` cares about. The report header
names which mode ran (`as cached` / `revalidated`) so a reader is never guessing which question was
answered.

#### Version gating is opt-in, never inferred

npm exports `npm_package_version` to *every* script, so reading it as a default would have made a
plain `npm run check:live` exit 2 whenever `main` was ahead of production — silently converting a
drift report into a deploy gate for someone who only wanted to look. `postdeploy` passes
`--await-version $npm_package_version` explicitly, so the expectation still comes from package.json
and the number is still written exactly once.

#### Exit codes keep their meanings

A version that never goes live exits **2** (not verified), not 1 (drifted). Nothing was checked
against the expected build, and reporting that as drift would misname the fault: the stack is not
inconsistent, it is unconfirmed. `--await-timeout` bounds the wait (default 120s, generous so a slow
rollout never reads as a failure) and makes the give-up path exercisable.

#### Verified against production, both paths

- `--await-version 1.9.0 --fresh` → live in 0s, **36/36 passed**, exit 0
- `--await-version 99.0.0 --await-timeout 6` → `never reported v99.0.0 (last seen: 1.9.0)`, **exit 2**

The failure path is tested by running it, not by asserting a mock: the bug being fixed was one a
mocked clock and a mocked cache would both have missed.

> **Why PATCH:** a fix to a broken gate. The three new flags exist to serve it. Judgment call worth
> flagging — additive CLI surface has a MINOR case, but nothing a consumer of this Worker can see
> changed.

### 1.9.0 - 2026-08-09 — the attribution standard comes from Creative Commons, and the terms come into force

**Headline:** the definition of "adequate attribution" is no longer bespoke. Section 2's C1 now
incorporates **CC BY 4.0 §3(a)** — a drafted, translated, widely-construed clause, and the reference
RSL's own guide names for `payment type="attribution"`. With the riskiest piece of drafting borrowed
rather than invented, `POLICY_STATUS` moves from `draft` to `published` and the version to **1.0**.

#### What CC does and does not do here

**Incorporated as a STANDARD, not granted as a LICENCE.** This distinction is the whole position and
every layer is asserted against it:

> CC BY 4.0 grants rights in the licensed *material*, not in a particular *use*. It cannot be
> narrowed to "training only" and still be CC BY. A party accepting it would acquire reproduction,
> adaptation and commercial redistribution of whole works.

So §2 incorporates one clause and expressly reserves the rest. A new **"What this section does not
license"** block names the reserved uses — republication, distribution, public display, translation,
adaptation, commercial exploitation — rather than leaving them to inference from "everything not
granted". The policy also states in terms that it is *not* a grant of CC BY 4.0.

**C2 stays stricter than §3(a), and says so.** §3(a) asks for attribution "in any reasonable manner
based on the medium, means, and context" — written for republication, and silent on where credit
belongs when the medium is a generated answer. On its own it is satisfied by a model card. C2 is
not, and the policy states that C2 governs where the two could be met by different placements. This
is the one place borrowing CC would have *weakened* the position, so it is the one place the bespoke
condition is kept and labelled `beyond §3(a)`.

**CC Signals was the better fit and is not available.** Creative Commons' purpose-built framework —
credit, compensation, contribution — remains in development with no released text and no
machine-readable identifiers. Revisit when it ships; the promotion path is a constant, not a rewrite.

#### Where the reference appears, and where it deliberately does not

| Layer | Carries the CC reference? |
|---|---|
| policy prose (§2 C1) | **yes** — incorporated by link, with the non-grant denial beside it |
| ODRL duty | **yes**, as namespaced `sn:attributionStandard` |
| ODRL `sn:conditions` | **no** — governing conditions stay the policy URL |
| `license.xml` `<standard>` | **no** — deliberately, see below |

RSL's guide shows `<standard>https://creativecommons.org/licenses/by/4.0/</standard>` for attribution
payments, and this file does **not** follow it. §3(a) alone is satisfied by a model card and C2 is
not, so naming the CC URL as the governing standard would let a parser read the weaker half as the
whole term — a licensee could satisfy the file while failing the licence. One `<standard>`, pointing
at the complete conditions. The CC reference is published only where it cannot be mistaken for what
governs.

#### Status

`POLICY_STATUS = "published"`, `POLICY_VERSION = "1.0"`. The banner now reads *"In force —
self-drafted, not legal advice"* and says plainly that the terms are written by the rightsholder,
not a lawyer, and lean on a standard public licence clause for the part that matters most. The
HTML-comment status block says the same. **No layer claims a legal review that has not happened** —
that assertion holds in both status branches, so it cannot be lost by a future promotion.

#### Checks

One new invariant (36 total), asserting the standard-not-grant boundary across all three layers at
once: the policy incorporates §3(a) *and* denies granting CC BY; `license.xml` does **not** name CC
as its governing `<standard>`; the ODRL duty names it only under the local namespace and never in
`sn:conditions`. Three new mutations (17 total) — `license.xml` renamed to the CC URL, the non-grant
denial removed, the ODRL standard dropped — each must turn the run red.

> **Why MINOR:** the terms come into force and their scope is stated more tightly, but no permission
> is added or withdrawn. A party meeting C1–C5 held a licence before this release and holds the same
> licence after it.

### 1.8.0 - 2026-08-09 — the policy becomes machine-readable, on the same URL

**Headline:** v1.7.0 gave `/tdm-policy/` real terms. It gave them only to humans. TDMRep treats a
TDM Policy as machine-readable **only** when it is served as `application/json` or
`application/ld+json` — so the `tdm-policy` field in tdmrep.json, the `TDM-Policy` header on every
response, and the attribution `<standard>` in license.xml all resolved to a document no crawler
could act on. The reservation was machine-readable; the terms that lift it were not.

#### New — an ODRL policy in the W3C TDMRep profile

[src/tdm-policy-odrl.mjs](src/tdm-policy-odrl.mjs). Not invented here: modelled on the W3C TDMRep
techniques note and on Springer Nature's production policy at
`datasolutions.springernature.com/tdm/SNTDMPolicy.json` — same `@context` stack (ODRL + vCard +
`tdm:`), same `Offer` / `profile` / `assigner` / `permission` shape, same practice of versioning
inside the `uid` path.

**The ODRL fit is exact, which is why none of the prose had to bend.** ODRL defines a Duty as *"a
pre-condition which must be fulfilled in order to receive the Permission"* — which is precisely what
§2's C1–C5 are: conditions precedent, not covenants. So:

- `search` and `ai-input` are permissions with **no duty** — nothing is owed;
- `ai-train` is a permission carrying an `attribute` duty (ODRL's own action, *"To attribute the use
  of the Asset"*) naming the `attributedParty`.

`consequence` is deliberately absent: there is no remedial step that cures a failed condition
precedent, and modelling one would restate the grant as a covenant with a remedy.

**Purpose tokens are namespaced local terms** (`sn:ai-train`, resolvable under
`https://juanlentino.com/ns/tdm#`), because ODRL has no standard right-operand for "train a model"
versus "ground an answer". That is the `use=reference` lesson applied on the way in rather than
retrofitted: a local term that resolves to a documented URI is honest; a bare token sitting beside
standard ones is not. Likewise `sn:conditions` points at the operative prose instead of faking an
ODRL left operand for "visible to the end user in the same response" — a term no processor could
evaluate while implying it can.

#### New — content negotiation, one URL

Same `/tdm-policy/`, two representations. Not a second URL: five layers already name this one, and
a parallel `/tdm-policy.json` would be a fifth pointer to update and a fifth thing to drift.

`prefersOdrl()` is deliberately conservative — the JSON type must be named **explicitly** and must
not be outranked by `text/html`. The trap it exists for: crawlers send `Accept: */*`, so a naive
"does Accept mention json" test would hand every crawler the machine document and never the terms a
human reviewer reads. Six cases are pinned by table.

`Vary: Accept` rides **both** representations, and the check asserts it on both. Without it a shared
cache serves the JSON to a browser and the HTML to a crawler — worse than not negotiating at all.

#### Changed — the attribution standard is borrowed, not invented

C1 now defers, where it is silent, to the attribution requirements of **CC BY 4.0 §3(a)** — a
lawyer-drafted, widely-construed clause, and the reference RSL's own guide names for
`payment type="attribution"`. Scoped explicitly: it defines *adequate attribution* and nothing else.
The policy states in terms that this is **not** a grant of CC BY 4.0 over the content, which would
license reproduction, adaptation and commercial use of whole works — far beyond training.

#### Checks

Four new invariants (35 total): the ld+json representation answers with the right content-type and
profile; `Vary: Accept` on both representations; **the ODRL permissions mirror the RSL licences
exactly**; and the ODRL version and draft status match the HTML representation's meta tags, with the
`uid` versioned to match. Three new mutation tests — ai-train's duty stripped, the ODRL version
drifting from the HTML, `Vary` dropped — each must turn the run red.

The RSL-vs-ODRL mirror check is the one that earns its keep: two machine-readable expressions of one
grant, asserted against **each other**. Either drifting alone is the whole failure mode.

> **Why MINOR:** a new representation of an existing resource. No published value changed and no
> existing consumer is affected — HTML remains the default for everything that does not explicitly
> ask for JSON.

### 1.7.0 - 2026-08-09 — the policy page stops being a placeholder, and the stack starts checking itself

**Headline:** every rights layer pointed at `/tdm-policy/`, and `/tdm-policy/` said "Placeholder."
The reservation was real, the signals were live, and there was nothing at the end of the chain for
a party to read or accept. This closes that, makes `license.xml` self-consistent when read alone,
disclaims the one non-standard term, and adds a check so none of it can drift back unnoticed.

Nothing already live was changed: the headers, the `Content-Signal` value, the named-crawler blocks,
the `Link: rel="license"` and the `tdmrep.json` reservation are byte-identical to 1.6.1. The live
check below was run against production BEFORE this change and passed 26 of 31 — the 5 failures were
exactly the four defects being fixed here.

#### New — `/tdm-policy/` is an operative document

- **[src/tdm-policy-terms.mjs](src/tdm-policy-terms.mjs)** (new) holds the terms as a document,
  apart from the page shell, so counsel reviews prose and not markup. Eight sections: the Article
  4(3) reservation asserted globally; the conditional training licence; the unconditional permits;
  acceptance; the machine-readable pointer table; version and supersession; what the document does
  **not** claim; and a non-normative appendix.

- **The attribution condition is testable, not aspirational.** Five conditions precedent
  (C1–C5), each stating what is owed *and* how compliance is verified from the outside:
  the author name verbatim and the canonical URL (C1), in the output itself and visible to the end
  user (C2), corpus-level disclosure at a public URL (C3), when C2 triggers — including that a
  licensee who operates no provenance machinery fails C2 for every output rather than escaping it
  (C4), and non-transferability (C5). Failure of any one means no licence, with no cure period:
  they are conditions precedent, not covenants.

- **Marked as a draft in three places** — an HTML comment, a `tdm-policy-status` meta tag, and a
  rendered banner — all driven by one `POLICY_STATUS` constant, so promotion after counsel's review
  is a one-line edit that cannot leave a stale banner behind. §7 states plainly what is unsettled:
  Article 4(3) supplies the mechanism, it does not decide the case; no major provider honours RSL
  today; Content Signals are honoured voluntarily.

#### Fixed — `license.xml` no longer reads as a naked grant to train

A parser reading only `/license.xml` — the normal case, since robots.txt points at it with a
`License:` line — saw `<permits type="usage">ai-train</permits>` and nothing else. The
`ai-train=no` reservation the grant is an exception *to* lived in robots.txt, in the headers, and on
the policy page, but not in the file itself. Correct as one layer of a stack; wrong as the
standalone document most machines will actually read.

Fixed in RSL's own grammar rather than in prose. §3.4 permits multiple `<license>` elements per
`<content>`, so the two tiers are now two licences: `search ai-input` under `<payment type="free"/>`,
and `ai-train` under `<payment type="attribution">` naming the policy as its `<standard>`. Plus
`<copyright type="person">` and `<terms>` so the file names its own rightsholder and human terms.
No `<content server=…>` — the owner is not joining the RSL Collective, and an unreachable license
server would be worse than none. Validated well-formed with `xmllint`, independently of the reader
this repo ships.

#### Fixed — `use=reference` is disclaimed where a machine will meet it

`use` is not in the Cloudflare Content Signals vocabulary. It was listed in robots.txt alongside
`search`, `ai-train` and `ai-input` as though it were, which is the actual defect — not its
presence. The term is kept; it now sits under its own `NON-NORMATIVE LOCAL EXTENSION` block stating
that it is locally defined, that nothing depends on it, and that a parser may ignore it without
loss. The same caveat appears in the policy appendix for human readers.

#### New — a deploy check that fails loud on drift

- **[scripts/rights-assertions.mjs](scripts/rights-assertions.mjs)** — 31 invariants over all four
  layers, run from two artifact sources:
  - **static**, on every PR, inside the existing `npm test` job
    ([test/rights-consistency.test.mjs](test/rights-consistency.test.mjs)) — drives the real Worker
    over a stubbed origin, so the header wrap, the HTMLRewriter injection and the robots composition
    all really run;
  - **live**, at deploy, via `postdeploy` in package.json
    ([scripts/check-rights-signals.mjs](scripts/check-rights-signals.mjs)).

- **The assertions compare layers against each other**, not each against the constant that produced
  it. `tdmrep.json`'s policy URL is asserted equal to the `TDM-Policy` *header*; robots.txt's
  `Content-Signal` equal to the *header* value byte for byte. A guard built from the same constant
  as the thing it guards can only catch a typo — it cannot catch a partial deploy, which is the
  failure that actually happens.

- **`license.xml` is really parsed** ([scripts/mini-xml.mjs](scripts/mini-xml.mjs), strict,
  dependency-free — neither Node nor workerd has a DOM parser). The old test asserted
  `RSL_XML.toContain('<permits type="usage">ai-train</permits>')`, which stayed green for the entire
  life of the defect it was meant to guard: a naked grant contains that substring exactly as happily
  as a conditioned one. Structural assertions replace it, including one that fails if `all` or
  `ai-all` ever re-grants training through a superset token.

- **Eleven mutation tests assert the checker can fail.** Each flips a real regression — reservation
  to 0, the two licences merged back into one, a second `Content-Signal` line, a crawler quietly
  un-blocked, the extension notice removed, the `Link` header clobbering WordPress's own entries —
  and each must turn the run red. A guard that cannot fail is decoration.

- **Exit 2 means "could not run"**, distinct from exit 1 "drifted". Unreachable is not consistent
  and must never be read as a pass.

#### Notes

- **CI adds no job.** The static check is a step in the existing `test` job and the live check is a
  gated step in that same job (`workflow_dispatch` only). Actions bills per job rounded up, so a
  second job for a four-second check would cost a whole extra minute on every run.
- **Timestamping needs no new work.** `sn-provenance-worker` already fetches and OTS-anchors all
  four rights surfaces hourly, content-hash de-duplicated and versioned. Deploying this produces
  `tdm-policy/v2`, `license-xml/v2` and `robots-txt/v3` in the ledger on the next sweep, with no
  manual step. Verify after deploy rather than assuming.

> **Why MINOR:** new user-visible capability (a real policy document where a placeholder stood) with
> no breaking change to any published signal value.

### 1.6.1 - 2026-08-08

- **Fix (lost Sitemap pointer):** the composed robots.txt now GUARANTEES a
  `Sitemap:` line (idempotent — appended only when no source provides one).
  The regression: this Worker owns /robots.txt and appends the origin's
  contribution, but a physical robots.txt file on the host's disk bypasses
  WordPress's virtual robots entirely — so neither WP core's Sitemap line nor
  the plugin's idempotent pointer ever ran, the origin contributed a bare
  `Disallow: /tools/`, and the pointer vanished from the internet until
  Search Console dropped the sitemap. The Worker owns the route, so it now
  owns the guarantee: the pointer survives ANY origin state (virtual robots,
  physical file, or the 4xx empty-tail fallback). Why the edge never noticed:
  sitemap discovery is a crawler-side behavior — nothing this Worker measures
  could see it; Search Console was the only instrument that could, and did.

## Known: 2 dev-only advisories, deliberately not fixed (re-evaluated 2026-08-05)

`@cloudflare/vitest-pool-workers@0.9.x` bundles its own `wrangler` in a vulnerable range. The advisory is **OS command injection in `wrangler pages deploy`** — a command this repo never runs; it deploys a Worker, not Pages, via `npm run deploy`. Dev-only, never in the bundle.

Four fixes were attempted and all fail cleanly rather than silently:

1. a top-level `wrangler` override → npm `EOVERRIDE` (conflicts with the direct devDependency)
2. a nested override under `@cloudflare/vitest-pool-workers` → accepted but does not take effect
3. the same nested override with the parent version pinned → `EOVERRIDE` again
4. bumping the pool alone → npm rejects it as invalid against `vitest@3`

The fifth **does** work and was tried in full: `vitest@^4.1.0` + `@cloudflare/vitest-pool-workers@^0.20.1` resolves to **0 vulnerabilities**. It requires migrating `vitest.config.mjs` off the removed `defineWorkersConfig` / `./config` export to the `cloudflareTest()` plugin form (shape taken from the package's own `codemods/vitest-v3-to-v4`). With that migration applied, **76 of 78 tests pass** — the two failures are both in the crawler-list self-heal group (`survives a missing ctx`, `throttles repeated reads`), and both indicate the 0.20 pool **reuses isolates**, so module-level state that the old pool reset between cases now persists.

Those two assertions guard the self-heal and throttle behavior of the Worker that owns the site's rights surface. Making them pass means changing their isolation assumptions, which is a change that deserves review on its own rather than riding along as collateral of an advisory cleanup. Parked with that evidence rather than forced.

## [1.6.0] - 2026-08-07

**Headline:** the machine-readership sensor can now prove it is alive, so a quiet `sn_machine_readers` dataset stops being ambiguous between "no crawlers came" and "the sensor died in a deploy".

### Added

- **Sensor-alive state** ([src/machine-readers.mjs](src/machine-readers.mjs)). `observeMachineReader()` was fully fail-open — correct, observation must never break serving — but its failure modes were *silent*: a bare `catch { return null; }`, and an unbound `SN_MR` binding that also returned null. If the binding were dropped in a deploy, the dataset behind a published argument would simply go quiet with nothing anywhere saying why. Every observe attempt now updates isolate-memory state (`ae_bound`, `last_write_ok`, `last_write_at`, `last_error`), and both failure paths `console.error` with the message — the return-null contract is unchanged, the silence is not. Same isolate-memory/best-effort convention as the crawler-list check: resets on eviction/redeploy, no new bindings.
- **`sensor` block on `GET /_sn/rights-signals/version`** ([src/version.mjs](src/version.mjs)): `{ ae_bound, last_write_ok, last_write_at }`. `ae_bound` reflects `env.SN_MR` at the request itself, so a dropped binding is visible on the next deploy-verification curl — before any crawler ever hits. `last_error` is deliberately **not** exposed: raw error text stays in Workers Logs only, pinned by a test.
- **README catch-up:** the routes table now documents `GET /_sn/rights-signals/machine-readers` (Bearer `SN_MR_READ_TOKEN`, `?days=N` clamped 1–90), and a new section documents the sensor and the `sn_machine_readers` dataset (blobs `[family, surface]`, humans and `/_sn/` paths never recorded) — both had shipped in v1.4.0 undocumented.

> **Why MINOR:** a new field on the version endpoint's response and new module exports. No removed or renamed export, no configuration change, nothing requiring operator action.

## [1.5.0] - 2026-08-04

**Headline:** the rights reservation now travels with every HTML response, so a crawler that never reads robots.txt still receives it alongside the content it is taking.

### Added

- **The reservation rides EVERY response, not just HTML and REST.** Driven by the live machine-readership sensor: across 30 days the declared AI-training crawlers made **172 reads** — 110 html, 27 robots, 18 asset, 15 wp-json, 1 sitemap, 1 feed, and **zero of the rights files**. Every response the Worker passed through untouched was content taken with no reservation attached, and two of those buckets are prime training material: the feed carries full prose, and images are copyrighted works in their own right. Coverage of the granular signal goes from **42/172 (~24%)** to effectively all of it. Only the `<head>` meta injection stays HTML-gated — `HTMLRewriter` has nothing to rewrite in a PNG.
- **`Content-Signal` on HTML responses** ([src/constants.mjs](src/constants.mjs), [src/index.mjs](src/index.mjs)). It was previously REST-only, which was backwards: `/wp-json` is `noindex` and is not where a scraper takes prose from — the HTML pages are. HTML carried `TDM-Reservation: 1` (the TDMRep binary reservation) but not the granular `search=yes,ai-train=no,ai-input=yes,use=reference` signal that separates indexing from training.
- **`Link: <https://juanlentino.com/license.xml>; rel="license"`** on every HTML and REST response. `rel="license"` is a registered RFC 8288 relation, so the license becomes machine-discoverable straight off the content fetch instead of requiring a crawler to know to look for `/license.xml`. It is **appended, never set** — WordPress emits its own `Link` entries (REST discovery, shortlink) and replacing them would break API autodiscovery. Pinned by a test.

### Changed

- **`Content-Signal` is now one constant** (`CONTENT_SIGNAL`), interpolated into both the robots.txt block and the response header, so the file and the header can never state different terms. Contradictory permissions between two surfaces a crawler reads would be worse than saying nothing at all. The robots.txt tests pass unchanged, proving the block is byte-identical.

### Why this shape, and not "make crawlers read the rights first"

Fetch order cannot be enforced. HTTP is client-driven, and the only way to force a crawler to read the rights files before the content is to gate content until it has — which requires per-client state (against this site's cookieless principle) and serves crawlers something different from humans, which is cloaking. It would also penalize well-behaved crawlers arriving on a deep link while doing nothing to the bad ones.

It is also unnecessary: [RFC 9309](https://www.rfc-editor.org/rfc/rfc9309) already requires compliant crawlers to fetch and honor `/robots.txt` before crawling, and a crawler ignoring that would ignore a gate too. So rather than controlling *when* the rights are read, this release makes ordering **irrelevant** — the reservation rides the same response as the content.

> **Why MINOR:** new response headers on every HTML and REST response. No removed or renamed export, no configuration change, nothing requiring operator action.

### Tests

- 75 passing (8 new): Content-Signal on HTML, the RFC 8288 link, the append-not-replace guarantee against a WordPress `Link` header, the feed / sitemap / image surfaces, that non-HTML bodies are never altered, and that auth-critical paths still bypass everything.
- One pre-existing assertion was **inverted deliberately**: `passes non-HTML origin responses through with no header additions` encoded the gap the sensor exposed. It now asserts headers are added while the body stays untouched.

## [1.4.4] - 2026-08-04

**Headline:** an origin 404 no longer erases every rights signal on the site. `robots.txt` failure handling now follows RFC 9309, which gives 4xx and 5xx opposite meanings — the previous single "not ok" branch treated them identically.

### Fixed

- **`robotsResponse()` returned the origin's response verbatim whenever the origin was not OK**, which on any 4xx dropped the entire owned block: the Article 4 reservation, `Content-Signal: search=yes,ai-train=no,ai-input=yes,use=reference`, all nine named-crawler `Disallow`s, and the `License:` line. That is the harmful direction, because [RFC 9309 §2.3.1](https://www.rfc-editor.org/rfc/rfc9309#section-2.3.1) defines a 4xx `robots.txt` as "unavailable", meaning crawlers **may access any resource** — so a transient origin 404 would publish "no restrictions of any kind" on the site's primary machine-readable rights surface. On a 4xx the Worker now composes `fullRobotsTxt("")` and serves it with a 200: the owned block is self-contained, and the origin simply had no directives of its own to contribute. The origin's error body is never echoed into the response.
- **5xx and 429 still pass through untouched, deliberately.** RFC 9309 defines 5xx as "unreachable", which crawlers **must** treat as a complete disallow — strictly more protective than anything this Worker could compose, so converting it to a 200 would *weaken* the signal. The old single-branch behavior was correct for exactly this half of the status space; it is now pinned by its own test instead of riding on a shared one.

> **Why PATCH:** a correctness fix to a failure mode. No new capability, no renamed or removed export, no configuration or user action required. The observable change is confined to origin-failure states.

### Known, not addressed here

- `package-lock.json` still reports `version: 1.0.0`, unchanged since the repo was created — it has never tracked `package.json`. The deploy stamp reads `$npm_package_version` from `package.json`, so nothing deployed is affected. Left alone rather than hand-edited; a routine `npm install` resyncs it.

## [1.4.3] - 2026-07-28

**Headline:** the crawler-list verdict survives isolate eviction — the self-heal's result now lands somewhere the plugin's next poll can actually find it.

### Fixed

- v1.4.1's self-heal stored its result in isolate memory only. The plugin polls once per 15 minutes, long enough for Cloudflare to evict the isolate between polls, so "poll returns null (heal kicks), isolate dies, next poll returns null" could repeat indefinitely — observed live: the pill stayed "unchecked" through two deploys and multiple poll cycles. The verdict now also persists in the colo-local Cache API (`caches.default`, 14-day TTL, no new bindings): the heal and the Monday cron both write it, and a cold isolate answers from the cache before deciding whether to re-check. Staleness is still judged by `checked_at`, failed verdicts stay heal-eligible, and every cache touch is try/caught so a cache failure degrades to the v1.4.1 behavior, never a fatal.

### Deploy notes

`npm run deploy` from this tag; no new secrets, vars, or bindings.

## [1.4.2] - 2026-07-28

**Headline:** the first live self-healed check found real drift, and this release records the review verdict instead of leaving a permanent warning.

### Changed

- Cloudflare's managed-robots.txt docs page no longer lists `CloudflareBrowserRenderingCrawler` (verified live 2026-07-28; the page now shows 8 crawlers). The block STAYS — the crawler still exists, and removing it would silently relax a public rights signal on a site whose posture is restrictive (ai-train=no, TDM reservation). The verdict is encoded as `REVIEWED_EXTRAS` in `crawler-list-sync.mjs`: reviewed deltas are reported separately (`reviewed_extra`) and excluded from `drift`, so the plugin's pill reads "in sync" while any UNREVIEWED delta — Cloudflare adding a crawler, or dropping one we haven't reviewed — still warns.

### Deploy notes

`npm run deploy` from this tag (the npm script is what stamps `SN_VERSION`; a bare `wrangler deploy` reports `version: null`, which the plugin renders as sensor-unknown).

## [1.4.1] - 2026-07-28

**Headline:** the crawler-list status self-heals — the plugin's "Crawler list" pill no longer sits on "unchecked" for up to a week after every deploy.

### Fixed

- The weekly drift-check result lives in isolate memory by design, so a deploy or isolate eviction erased it and `GET /_sn/rights-signals/crawler-list-status` answered `last_check: null` until the next Monday 07:23 UTC cron. The endpoint now kicks ONE background re-check via `ctx.waitUntil` whenever its stored result is missing, failed, or older than 8 days — throttled to one attempt per 10 minutes per isolate (the URL is public; the outbound docs fetch stays rate-bound) — and still answers immediately with the current state. The caller's next poll sees the healed result. A failed check is deliberately heal-eligible so a transient docs blip cannot pin "check failed" for a week.
- One shared `runAndRecordCrawlerListCheck()` path now serves both the Monday cron and the lazy self-heal; the drift/failure `console.error` trail is unchanged.

### Deploy notes

`npm run deploy` from this tag; no new secrets, vars, or bindings.

## [1.4.0] - 2026-07-28

**Headline:** the machine-readership sensor — the edge half of the plugin's v10.0.0 Machine Readers surface. The Worker that already intercepts every zone request now records WHICH machine families read WHICH surfaces, aggregate-only.

### New

- `src/machine-readers.mjs`: fixed-enum UA classification (18 named families, specific-before-generic ordering, `other-bot` fallback — the raw User-Agent never leaves the module, killing the stored-XSS-into-admin class by construction) + fixed surface-class enum (robots/rights/llms/agents-manifest/feed/wp-json/sitemap/asset/html/well-known). One Analytics Engine datapoint per classified request: `blobs [family, surface]`, `doubles [1]`, `indexes [family]`. No IPs, no full paths, no raw UAs; humans (browser UAs) are never recorded — human readership stays the beacon pipeline's, and the two are never summed.
- `GET /_sn/rights-signals/machine-readers?days=N` (1-90, default 30): token-auth read path for the plugin (Bearer `SN_MR_READ_TOKEN`), querying the AE SQL API with `sum(_sample_interval)` (sampled-count correct), grouped by family + surface + day. 401 unauthorized, 503 not-configured, 502 upstream — misconfiguration is visible, never silent.
- `wrangler.jsonc`: `SN_MR` Analytics Engine binding, dataset `sn_machine_readers` (auto-creates on first write).
- Observation is fire-and-forget: fully try/catch'd, skips `/_sn/*` internals, and can never alter or block a response.

### Deploy notes

Set before or with the deploy (values never in repo): secret `SN_MR_READ_TOKEN` (the bearer the plugin will present), secret `SN_MR_SQL_TOKEN` (a Cloudflare API token with Analytics Engine read), var `CF_ACCOUNT_ID`. The sensor itself works without them (writes need only the binding); the read path answers 503 until they exist.

## [1.3.0] - 2026-07-23

### New

- Weekly crawler-list drift check (`src/crawler-list-sync.mjs`, cron
  `23 7 * * 1`): fetches Cloudflare's published managed-robots-txt docs (the
  page `NAMED_CRAWLERS` was seeded from), extracts the crawler list they
  currently document, and diffs it against `robots-block.mjs`'s
  hand-maintained list — the tradeoff accepted in `v1.2.0`. Logs loudly on
  drift or a failed check; `GET /_sn/rights-signals/crawler-list-status`
  surfaces the last result (isolate-memory, best-effort, same convention as
  sn-provenance's `/_sn/status`).
- `robots-block.mjs` refactored: `NAMED_CRAWLERS` is now a plain array that
  both generates the served block and the sync check compares against —
  single source of truth, output verified byte-identical to before.
- **First real finding, live 2026-07-23:** the parser needed to strip HTML
  tags before matching — Cloudflare's docs page renders the example as a
  syntax-highlighted code block (each line in its own nested `<span>`s),
  which defeated a naive regex entirely (0 matches) until fixed. Once
  fixed, it flagged that `CloudflareBrowserRenderingCrawler` — present in
  our list (seeded from the live robots.txt output during this session) —
  isn't mentioned in Cloudflare's current docs example. Left as-is pending
  review: the docs example may simply be illustrative/incomplete rather
  than exhaustive; this is exactly the kind of discrepancy the job exists
  to surface, not silently resolve.

## [1.2.0] - 2026-07-23

### New

- **`Content-Signal: ai-input=yes` is live.** The owner disabled Cloudflare's
  "Managed robots.txt" dashboard toggle for juanlentino.com, which is the
  precondition v1.1.1 identified as the only real unblock — with the toggle
  off, Cloudflare no longer wraps its own block around this Worker's
  response, so full ownership (`robots-block.mjs`'s `fullRobotsTxt`,
  written and tested since v1.1.0) is now safe to run. `robots.mjs` flipped
  from `appendLicenseOnly` to `fullRobotsTxt(originTail(body))`. Verified
  live: single `Content-Signal` line, `ai-input=yes` present, Article 4
  preamble and full named-crawler block intact, `License:` directive still
  appended.
- Accepts the tradeoff flagged since v1.1.0: the named-crawler `Disallow`
  list is now a hand-maintained snapshot, not Cloudflare-auto-updating.

## [1.1.1] - 2026-07-23

### Fixed (reverts most of 1.1.0's `/robots.txt` change)

- **1.1.0 shipped a live regression:** composing the full owned block while
  Cloudflare's "Managed robots.txt" was still on produced TWO conflicting
  `Content-Signal` lines (Cloudflare's ai-input-less one, then ours) —
  because Cloudflare wraps its own block around whatever this Worker
  returns, unconditionally, independent of what the Worker's response
  contains. A same-session follow-up attempt to self-detect this via the
  Worker's own `fetch(request)` result also failed: that internal subrequest
  never sees Cloudflare's block regardless of the dashboard toggle state
  (confirmed live, twice, with a debug endpoint dumping the exact bytes) —
  so there is genuinely no signal available to Worker code that
  distinguishes "safe to own" from "will get double-wrapped."
- `/robots.txt` is back to `v1.0.0`-era behavior: append `License:` only,
  touch nothing else. `robots-block.mjs`'s full-ownership functions
  (`fullRobotsTxt`, `originTail`) are kept, tested, and documented as ready
  for a **manual** code change once the owner confirms "Managed robots.txt"
  is disabled in the Cloudflare dashboard — see `robots.mjs`'s comment for
  the exact one-line swap.
- `Content-Signal: ai-input=yes` is NOT live. Back to the v1.0.0 known
  limitation, now with a corrected root-cause understanding and a concrete
  unblock condition (owner disables the dashboard toggle) instead of an
  open-ended "wait for Cloudflare."

## [1.1.0] - 2026-07-23 (partially reverted by 1.1.1 — see above)

### New

- **`/robots.txt` takes full ownership** of the managed-content-signals
  block instead of patching Cloudflare's. `Content-Signal: ai-input=yes` is
  now live — resolves the v1.0.0 known limitation, which turned out to be
  structural (Cloudflare's managed block wraps around a Worker's response
  rather than being editable by one) rather than a bug on this side.
  `src/robots-block.mjs` hand-authors the Article 4 preamble and
  named-crawler `Disallow` list byte-identical to Cloudflare's last-observed
  managed output, and defensively strips a still-active Cloudflare block out
  of the origin fetch so the transition (before the dashboard toggle is
  disabled) never produces a duplicated block. Accepts a real tradeoff: the
  crawler list is now hand-maintained, not Cloudflare-auto-updating — see
  README.
- Auth-critical WordPress surfaces (`/wp-admin`, `/wp-login.php`,
  `/xmlrpc.php`, `/wp-cron.php`) now bypass every dispatcher check
  immediately (`src/admin-bypass.mjs`), instead of the wildcard route
  unconditionally routing them through HTMLRewriter/header logic that has
  no reason to touch them. Security-reviewer finding.
- `robots.mjs` now also strips `content-encoding` (not just
  `content-length`) after rewriting the body — a latent bug (never
  observed live, since the origin body was always tiny and uncompressed)
  caught by code review.
- Test coverage: `src/index.mjs`'s dispatcher (header merge, `/wp-json`
  branch, content-type sniff) and `src/admin-bypass.mjs` were previously
  untested; both now have direct coverage. 24 tests total (was 11).

## [1.0.0] - 2026-07-23

### New

- Initial release. Serves the machine-readable rights-signal surface for
  juanlentino.com: TDMRep (header pair, `<head>` meta tags, and
  `/.well-known/tdmrep.json`), an RSL 1.0 licence at `/license.xml`, a
  `License:` directive appended to `/robots.txt`, TDM headers on every
  `/wp-json/*` response, and a placeholder `/tdm-policy/` page pending
  counsel's terms.
- `GET /_sn/rights-signals/version` for deploy verification.

### Known limitation

- `Content-Signal: ai-input=yes` cannot be set from this repo. Cloudflare's
  managed content-signals feature wraps its own `robots.txt` block around
  whatever this Worker returns, after the Worker runs — the `Content-Signal`
  line is never visible to Worker code, and Cloudflare's dashboard doesn't
  yet expose an `ai-input` toggle. See README "Known limitation" for detail
  and the owner-side options.
