# sn-rights-signals

Cloudflare Worker that expresses one machine-readable rights position across
every relevant surface of juanlentino.com: search indexing permitted, AI
retrieval/grounding permitted and invited, AI training reserved under
Article 4 of EU Directive 2019/790 with a conditional attribution licence
offered on top of that reservation. No theme or plugin logic. Beside the
policy signals it carries the machine-readership sensor, Markdown content
negotiation, Web Bot Auth signature verification and the WebMCP bridge, each
described below. See the project's `machine-readable-rights-signals` session
notes for the full brief and rationale.

## Routes

Bound to a single wildcard route (`juanlentino.com/*`) and does its own
pathname dispatch (see `src/index.mjs`). More-specific Cloudflare routes on
the sibling workers (sn-analytics, sn-login-guard, sn-provenance,
sn-remote-mcp) take precedence over this wildcard, so it never shadows them. Auth-critical
WordPress surfaces (`/wp-admin`, `/wp-login.php`, `/xmlrpc.php`,
`/wp-cron.php`) bypass every other check immediately — see
`src/admin-bypass.mjs`, so a regression in this Worker's own logic can
never be the thing that breaks login or the admin dashboard. Since v1.26.2 the
handler also calls `passThroughOnException()`: an uncaught throw anywhere else
falls through to the origin instead of answering a 1101 page.

**Three routes carry no Worker at all** (dashboard: juanlentino.com → Workers
Routes, Worker "None"; added 2026-09-25). They live only in Cloudflare, not in
`wrangler.jsonc`: wrangler cannot declare a route without a script, and
`wrangler deploy` manages only this script's own routes, so a deploy neither
creates nor removes them.

| Route | Worker |
|---|---|
| `juanlentino.com/wp-content/plugins/*` | None |
| `juanlentino.com/wp-content/themes/*` | None |
| `juanlentino.com/wp-includes/*` | None |

Why: OpenStation prefetches every app's JS and CSS on each admin load, and
Cloudflare's **Speed Brain** answers any `Sec-Purpose: prefetch` request
itself. It refuses a URL a Worker route covers (`503`, `Cf-Speculation-Refused:
prefetch refused: disabled for worker requests`), and it never lets a prefetch
reach the origin, so anything not already in cache is a `503` too (every asset
after a plugin update bumps its `?ver=`). These routes removed the first cause.
**Speed Brain was switched off** (Speed → Settings → Content Optimization,
2026-09-25) for the second, and that is what cleared the ~43 red
`net::ERR_ABORTED 503` lines per load. Speed Brain was never doing anything here
anyway: it skips pages that run a Worker, and this Worker runs on every page.
Turning it back on brings the red lines back. The routes stay because this
Worker does not transform those responses: on a non-HTML response it only adds
the reservation headers and counts the read.
`/wp-content/uploads/*` stays on the Worker on purpose:
media is content, and its reads stay in the machine-readership counts. The
cost: crawler reads of plugin, theme and core assets no longer reach the
`asset` surface class of that sensor, and those responses do not carry the
`TDM-Reservation`, `TDM-Policy`, `Content-Signal` and `Link` headers. Do not
delete these routes to "tidy up" without reading this paragraph.

A browser prerender or prefetch (`Sec-Purpose` containing `prerender` or
`prefetch`, or the legacy `Purpose: prefetch`) is not counted as a read, since
the visitor may never see the page; its response is served unchanged (1.38.2).

| Path | Behavior |
|---|---|
| `GET /robots.txt` | **Full ownership**: generates the entire content-signals block itself (`Content-Signal: search=yes,ai-train=no,ai-input=yes,use=reference`, the Article 4 preamble, the named-crawler `Disallow` list for the nine `NAMED_CRAWLERS`, and the shared AI training group `User-Agent: __usage_ai-training` of an individual IETF draft, 1.42.0), appends whatever WordPress's own origin file contributes, then a `License:` directive. Bare origin rules that precede the origin's first `User-agent` line are hoisted into the owned `User-agent: *` group (v1.15.0), and a `Sitemap:` pointer is appended unless the composed file already contains the text `Sitemap:` (a case-sensitive substring test, so a commented-out `# Sitemap:` line suppresses it and a lowercase `sitemap:` directive does not). An origin 4xx still answers `200` with the owned block; an origin 5xx or 429 passes through untouched (v1.4.4, RFC 9309), and so does an origin redirect or any other 3xx (1.40.1). When the origin answers with its file, the whole file is appended (1.40.1): the client's `If-None-Match`, `If-Modified-Since`, `If-Match`, `If-Unmodified-Since`, `If-Range` and `Range` are not forwarded, and the composed file carries no `ETag` or `Last-Modified`, so a revalidating crawler gets the whole file as a `200`. Every body the Worker composes is sent with `cache-control: public, max-age=3600` (1.42.0); the passthroughs keep the origin's own. See "robots.txt ownership" below for why this took two tries. |
| `GET /.well-known/tdmrep.json` | Worker-owned TDMRep well-known expression. |
| `GET /license.xml` | Worker-owned RSL 1.0 licence document. |
| `GET /ns/tdm(/)` | The vocabulary of the policy's own terms (`sn:` for short; the ODRL form writes `https://juanlentino.com/ns/tdm#` in full since policy 1.4): ten terms, each with a definition, a resolving fragment anchor, and a normative/non-normative marker. Same negotiation as `/tdm-policy/`. The term list is audited against the *emitted* ODRL document, because three terms are generated by interpolation and a source grep misses them. |
| `GET /tdm-policy(/)` | Worker-rendered policy document, **content-negotiated**: `text/html` by default, an ODRL policy in the W3C TDMRep profile (`application/ld+json`) when a client explicitly asks, and Markdown when a client prefers `text/markdown`. `Vary: Accept` on the representations. These are the operative terms every other layer points at. Terms in `src/tdm-policy-terms.mjs`, shell in `src/tdm-policy-page.mjs`. Currently `POLICY_STATUS = "published"`, `POLICY_VERSION = "1.4"` (see below). |
| `GET /tdm-policy/1.3(/)`, `GET /tdm-policy/1.4(/)` | Permanent addresses (1.42.0), negotiated like `/tdm-policy/`. The version in force is rendered from the current text; `1.3` is a fixed copy of the bytes it was served as (`src/tdm-policy-1.3.mjs`, the page of ledger record `rights-signals/tdm-policy/v10`) with one line that names the current version. Neither carries the WebMCP script tag, and each is its own canonical, the address its ODRL `uid` names. Any other version goes to the origin. |
| `GET /webmcp/bridge.js` | The WebMCP bridge script (v1.22.0), composed from `src/webmcp-bridge-client.mjs`. `text/javascript`, `max-age=300`, `nosniff`. See "Native WebMCP" below. |
| `POST /_sn/rights-signals/webmcp-call` | The bridge's beacon (v1.25.0): one sensor row per tool call. Always answers `204`. See "Native WebMCP" below. |
| Any other page (`GET`/`HEAD`) | Passed through to the origin with the reservation headers. Since 1.31.0 the forwarded URL drops marketing params (`utm_*`, `fbclid`, `gclid`, `dclid`, `msclkid`, `mc_cid`, `mc_eid`, `ref`; exact, case-sensitive keys), so a tracked copy reads the one cached page. Never a redirect of its own: the browser keeps its URL and the beacon its UTM, and an origin 3xx to a same-origin `Location` gets the stripped params appended back. Untouched: other methods, `/wp-*`, `/xmlrpc.php`, `/_sn/`, `/sn-login`, any path with a file extension, a `wordpress_logged_in_` cookie, and preview, customizer or `rest_route` queries. Other params keep their order and bytes. See `src/marketing-params.mjs`. |
| `GET /notes/<slug>.md`, `GET /notas/<slug>.md` | The note's Markdown at its own URL, English and Spanish, the same bytes the Accept negotiation produces for the note's page, gated on the theme's `<head>` advertisement; `404` otherwise. See "Markdown for agents". |
| Everything else | Proxies to origin. Every proxied response, `/wp-json` and non-HTML included, gets `TDM-Reservation: 1`, `TDM-Policy`, `Content-Signal` and `Link: <https://juanlentino.com/license.xml>; rel="license"; type="application/rsl+xml"` (v1.5.0, typed since 1.42.0). If `content-type` is `text/html`, it also injects `<meta name="tdm-reservation">` / `<meta name="tdm-policy">` and the WebMCP script tag into `<head>` via `HTMLRewriter`, drops `Content-Length`, re-keys the `ETag` with the bridge's SRI, and appends `Vary: Accept`. A request that prefers `text/markdown` gets the page as Markdown instead (see "Markdown for agents" below). Non-HTML bodies (images, CSS, JS, JSON) pass through unmodified. |
| `GET /_sn/rights-signals/version` | Deploy verification, mirrors the sibling workers' `/_sn/version` pattern (namespaced because sn-analytics already owns the bare path): `{ worker, version, source_commit, cf_version_id, cf_version_tag, deployed_at, sensor{ ae_bound, last_write_ok, last_write_at, detail_last_write_ok } }`. `no-store`. |
| `GET /_sn/rights-signals/crawler-list-status` | Last result of the weekly crawler-list drift check (see below), as `{ worker, last_check }`. The verdict is kept in isolate memory and in the colo's Cache API (v1.4.3), so it survives isolate eviction. When it is missing, failed or older than 8 days, the request starts one background re-check (v1.4.1), at most once every 10 minutes per isolate: the last-attempt time lives in isolate memory, so a fresh or concurrent isolate can start its own. A failed check publishes a classified code only; the raw reason stays in the logs. |
| `GET /_sn/rights-signals/taxonomy` | Public, cacheable (`max-age=3600`) copy of `src/machine-reader-taxonomy.json`, the published vendor and purpose definitions the sensor classifies with. `X-SN-Taxonomy-Version` names the version. |
| `GET /_sn/rights-signals/machine-readers` | Token-auth read path for the machine-readership dataset (`Authorization: Bearer <SN_MR_READ_TOKEN>`, compared in constant time). `?days=N` clamped to 1–90, default 30. `?view=` is `aggregate` (the default, and the fallback for an unknown value; up to 10,000 grouped rows; each row also carries `owner_identity` (blob 14) and `owner_agent` (blob 15), Traffic Lanes, `""` on rows written before them), `unknown` (unmatched User-Agent samples, hits descending, top 50 as `user_agent` and `hits`; with `&detail=network`, up to 10,000 rows where each row is one sample with one `verified_bot` category and one `network`, so a sample spans several rows and a reader sums them by `user_agent`, 1.30.0), `rights` (up to 500 rows of the rights-detail stream), `totals` (hits per day, WebMCP beacon rows excluded) or `echoes` (1.39.0; share echoes, newest first, up to 5,000 rows of `family`, `path`, `observed_at`, `verified`, `via` and `hits`; see `src/share-echoes.mjs`). `?view=rights` also takes `family=<one family>` and `exclude_purpose=<comma list of purposes>`, both allowlisted (400 otherwise, and 400 on any other view); the response echoes them as `filter`. The response is `{ worker, days, view, detail, taxonomy_version, taxonomy_effective_date, limit, rows, truncated, data }`. Queries the Analytics Engine SQL API (redirects refused, 10 s timeout, 10 MiB response cap); `401` on a bad token, `503` when `SN_MR_READ_TOKEN`, `CF_ACCOUNT_ID` or `SN_MR_SQL_TOKEN` is not configured, `502` on an upstream failure. |

## Native WebMCP — the fifth rights surface

The Worker injects an **anchored** WebMCP bridge, alongside `robots.txt`, the policy
document, the agent-discovery documents and the machine-readership sensor.

It is served by this Worker rather than by **Cloudflare's own WebMCP toggle, which
must stay off**. Two injectors on one surface is the failure mode: the anchored
bridge is the one that is versioned, SRI-pinned and deployed with the rest of this
code, and the vendor toggle would put a second, unversioned one beside it.

Gating is **behavioral, not user-agent string**: a UA allowlist is a guess about
who is asking, and this Worker's whole posture is to measure rather than guess.

The tag is `<script type="module" src="https://juanlentino.com/webmcp/bridge.js"
integrity="sha384-..." data-mcp-url="none">`, injected into the `<head>` of every
proxied origin HTML response next to the TDM meta tags. The Worker's own
`/ns/tdm` and `/tdm-policy/` pages carry the tag in their markup instead, without
the injected TDM meta tags. The SRI is computed from the exact served source, so
a page and a bridge served by the same Worker version agree. A cached page can
outlive a bridge change: `/ns/tdm` is cached for 3600 s and the bridge for 300 s,
so after a deploy a cached `/ns/tdm` can name the previous bridge's hash.
A proxied page cannot be revalidated into keeping an old hash: its `ETag` is
re-keyed with the bridge's SRI, its `Last-Modified` is dropped, and a page
request's `If-Modified-Since` is not forwarded to the origin (1.40.1; by path,
so assets, feeds and the REST API keep their `304`s).
`scripts/webmcp-bridge-bundle-gate.mjs` runs before the test suite (`pretest`),
and `wrangler.jsonc` sets `keep_names: false` so the bundler does not inject a
helper the browser does not have.

The bridge registers five tools: `verify-page` and `get-rights-terms`
(v1.22.0), and `related-notes`, `get-site-map` and `get-citation` (v1.25.0). Each reads public bytes and
calls no authenticated door. After a call the bridge posts a beacon to
`/_sn/rights-signals/webmcp-call`, which writes one row to `sn_machine_readers`
with family `webmcp`, the tool as the surface and the outcome (`ok`, `absent`,
`error`) in the purpose slot: no IP, no User-Agent, no page URL. The route
writes only for a POST whose body is at most 256 characters (a declared
`Content-Length` over 256 is refused first; otherwise the whole body is read and
its string length checked, so this is not an encoded-byte or streaming cap) with the site's `Origin`,
`Sec-Fetch-Site: same-origin`, a known tool and outcome, and `ms` between 0 and
60000, and only under the per-IP `WEBMCP_LIMITER` binding (10 per 10 seconds,
v1.25.1). It answers `204` in every case except one: if the `SN_MR` write itself
throws, the Worker's `passThroughOnException()` hands the POST to the origin,
whose answer need not be `204`. An unbound or failing limiter means no write.

Adoption is measured for the same reason: the sensor counts `markdown_requested`, so
the markdown-for-agents negotiation is judged by what clients actually request. And
agent-discovery documents carry their **own surface class** rather than being counted
as ordinary page reads, because conflating "an agent fetched the manifest that
describes our terms" with "an agent read an article" makes both numbers useless.

## Markdown for agents

Since v1.16.0 a `GET` that explicitly prefers Markdown gets Markdown (`GET` only
since 1.40.1: a `POST` is never converted, and a `HEAD` gets the origin's HTML
answer). The
predicate (`src/accept-markdown.mjs`) follows Cloudflare's Markdown for Agents:
`text/markdown` or `text/*` must be named and must not be outranked by an
explicit `text/html`; `*/*` alone keeps HTML, so a browser never receives
Markdown. Only a `200` `text/html` response converts
(`src/html-to-markdown.mjs`, an `HTMLRewriter` state machine with no
dependency). The Markdown response is `text/markdown; charset=utf-8` with
`Vary: Accept`, keeps the origin's `Cache-Control`, `X-Robots-Tag` and
`Content-Language` (`public, max-age=300` when the origin sent no
`Cache-Control`), and carries the same reservation headers. When the origin sent
no `Content-Language`, the page's own `<html lang>` is sent as one; a page that
states no language gets none. A conversion
failure is logged and falls back to the HTML (v1.24.3). It applies to proxied
pages, `/tdm-policy/` and `/ns/tdm`. On those two routes JSON is decided first,
against HTML only: any acceptable `application/ld+json` or `application/json`
that HTML does not outrank wins, even over a higher-ranked `text/markdown`.

**A note's Markdown at its own URL** (`src/note-markdown-url.mjs`). `GET` or
`HEAD /notes/<slug>.md` reads `/notes/<slug>/` from the origin anonymously
(fresh headers: no cookie, `Authorization` or conditional header is forwarded, and redirects are not followed) and answers the
same bytes the negotiation produces for that page, whatever `Accept` says, with
`Link: </notes/<slug>/>; rel="canonical"` beside the licence link. It converts
only when the page's `<head>` advertises that exact URL as
`<link rel="alternate" type="text/markdown">`, which the theme emits on a
published, unprotected note only; anything else (a draft, a redirect, `/notes/tags.md`,
a page from before the theme's link shipped) is a plain-text `404`, an origin
`5xx` or `429` passes through as that status, and a conversion failure is a
`500`, never HTML. Caching rides the HTML: the edge stores only the
`/notes/<slug>/` object this route reads, the plugin's per-post purge of that
URL refreshes both, and the Worker stores no `.md` object of its own. This
route is not part of the deletable negotiation unit: Cloudflare's own Markdown
for Agents has no suffix URL. A Spanish note follows the same rule at
`/notas/<slug>.md`, from `/notas/<slug>/`: one pattern (`notePath()` in
`src/markdown-negotiation.mjs`) decides the route, the canonical `Link` header
and the count for both languages.
A `.md` read is recorded with `markdown_requested` = `1` (blob 10), surface
`html`, so the sensor counts both doors to the same Markdown.

## Web Bot Auth and the license offer

Since v1.19.0 the Worker verifies Web Bot Auth (RFC 9421 HTTP Message
Signatures) itself, as a sensor and never a gate. A request with no
`Signature-Input` and `Signature` headers costs two header reads and no fetch.
A signed request has the agent's key directory fetched from
`<Signature-Agent origin>/.well-known/http-message-signatures-directory`
(redirects refused, 2 s timeout, 64 KB cap, cached 6 hours, failures cached 15
minutes). `Signature-Agent` is read in both of its forms (1.42.0): a quoted string,
`"https://agent.example"`, or a dictionary, `g="https://agent.example"`. Of several
dictionary members, the one the signature covers is used, or none; an unquoted or
malformed value counts as absent. Since 1.32.1 the origin must be https on a hostname, never an IP
literal or localhost, and a cache miss spends the connecting IP's budget on the
`WEBMCP_LIMITER` binding (its own `wba-dir:` bucket, 10 per 10 seconds); over
it, or with the limiter unbound or failing, nothing is fetched and the request
reads as `unsigned`. It resolves to one of `unsigned`, `valid`, `invalid` or
`unknown-key`, recorded in blob 11 of the sensor row. Ed25519 keys only. An
empty or unreachable directory reads as `unsigned`; `unknown-key` means the
directory published keys and this one was not among them in a form that can be
imported; `invalid` means the key was found and the signature did not hold. Since 1.38.0 (web-bot-auth
0.2.0) a signature must also carry `alg="ed25519"`, cover bare `@authority` or
`@target-uri` and the `Signature-Agent` header, and use a canonical 64-byte
nonce if it has one; otherwise it is `invalid`. No age cap beyond `expires`,
which is compared in whole seconds.

Since v1.24.0 a `valid` signature is answered with the license offer
(`src/licence-handshake.mjs`): `TDM-Licence-Offer: conditional` (never
"granted"), `TDM-Licence-Policy` (the policy URL), `TDM-Licence-Version` (the
policy version), `TDM-Licence-Conditions: C1 C2 C3 C4 C5`, and
`TDM-Licence-Agent` (the verified `Signature-Agent` origin), with
`Vary: Signature-Agent`. The offer rides only the responses wrapped by
`withTdmHeaders()`: `/tdm-policy/`, `/ns/tdm`, `/webmcp/bridge.js` and responses
proxied from the origin. `/robots.txt`, `/.well-known/tdmrep.json`,
`/license.xml`, the `/_sn/` routes and the admin bypass paths never carry it.
Every other signature state receives the same response as before. There is no
price, payment or blocking branch.

The cache separation is partial. `Vary: Signature-Agent` is added only to a
response that carries the offer, and it keys on the claimed origin, not on
whether the signature verified. A shared cache can therefore replay a cached
offer to an `invalid` request naming the same `Signature-Agent`, and can serve a
cached offer-less response to a later `valid` request.

## The policy document, and its draft state

`/tdm-policy/` is the human-readable end of the chain: the `TDM-Policy` header,
`tdmrep.json`'s `tdm-policy` field and `license.xml`'s attribution `<standard>`
all resolve here. It is Worker-synthesized rather than a WordPress page on
purpose — if WordPress is down or the page gets unpublished, the URL every
signal names must still answer with terms.

Three constants in `src/constants.mjs` govern it: `POLICY_VERSION` (`"1.4"`),
`POLICY_DATE` (`"2026-12-28"`), `POLICY_STATUS` (`"published"`). A new version is
also added to `PERMANENT_POLICY_VERSIONS`, and the version it replaces needs a fixed
copy in `src/tdm-policy-versions.mjs`; a test fails without it.

**Two representations, one URL.** TDMRep treats a policy as machine-readable only
when served as `application/(ld+)json`, so `src/tdm-policy-odrl.mjs` serves an
ODRL policy in the TDMRep profile from the same address — modelled on Springer
Nature's production policy, not invented here. Its `@context` is exactly the two
contexts the report requires, so this site's own terms are written as full
addresses; `test/tdm-policy-odrl.test.mjs` pins what every name resolves to. `search` and `ai-input` are
permissions with no duty; `ai-train` carries an ODRL `attribute` duty, which is
ODRL's own name for a pre-condition on a permission. Negotiation is
conservative: HTML unless JSON is named explicitly, because crawlers send `*/*`
and must get the human terms, not the machine ones.

**It is in force, and it is self-drafted.** `POLICY_STATUS = "published"` since
v1.9.0. It has not been reviewed by a lawyer and the page says so on its face —
that assertion is checked in *both* status branches, so a future promotion
cannot quietly drop it. Drafting risk is reduced by borrowing rather than by
review: C1 incorporates **CC BY 4.0 §3(a)** as the definition of adequate
attribution.

**The line that must not move.** Incorporating §3(a) as a *standard* is not
licensing this content under CC BY 4.0. CC BY grants rights in the licensed
*material*, not in a *use*, so it cannot be narrowed to "training only" and stay
CC BY — a party accepting it would acquire reproduction, adaptation and
commercial redistribution of whole works. §2 therefore incorporates one clause
and names the reserved uses explicitly. `license.xml` deliberately does **not**
name the CC URL as its governing `<standard>` even though RSL's guide shows that
pattern: §3(a) alone is met by a model card and C2 is not, so a parser reading
the CC URL as the whole term would let a licensee satisfy the file while failing
the licence. One invariant in the check asserts this boundary across all three
layers.

**C2 is stricter than §3(a) on purpose** and is labelled `beyond §3(a)` in the
document. That is the one place borrowing CC would have weakened the position.

**If CC Signals ships,** revisit: it is the purpose-built framework for this and
was still in development at v1.9.0.

Editing the terms is a legal change, not an editorial one. The drafting rules
are at the top of `src/tdm-policy-terms.mjs`; read them first.

## Rights-signal check

`scripts/rights-assertions.mjs` runs the invariants (the checks live in
`scripts/rights-checks-transport.mjs` and `scripts/rights-checks-documents.mjs`)
across every layer:
headers on HTML *and* `/wp-json`, the robots.txt `Content-Signal`, `tdmrep.json`
parsing and matching the header, `license.xml` parsing and licensing what it
should, `/llms.txt` not stating the training exception as the rule, the policy page's sections and draft state,
the ODRL representation and the `/ns/tdm` vocabulary agreeing with it, the meta tags on a real
note, and the WebMCP tag, its five tools and its SRI parity with the served bridge. Two ways to run it:

```bash
npm test          # STATIC: included in the suite; drives the real Worker
                  # over a stubbed origin and checks the composed output
npm run check:live   # LIVE: fetches juanlentino.com and checks what is served
```

`npm run deploy` runs the live check automatically afterwards (`postdeploy`), so
a deploy that breaks the stack fails loudly. Exit 0 = consistent, 1 = drifted,
**2 = could not verify** — unreachable, or the expected version never went live.
Deliberately a different code: unverified is not a pass.

Two flags matter, and both exist because v1.9.0's deploy produced a 9-of-36
**false red**:

- `--await-version <v>` polls `/_sn/rights-signals/version` (which is
  `no-store`) until the Worker reports that version, instead of sleeping a
  guessed number of seconds. Opt-in, never inferred from `npm_package_version`,
  or `check:live` would refuse to run whenever main is ahead of production.
- **A deploy run retries; a plain run never does.** When `--await-version` is
  passed, the whole collect-and-check repeats up to 3 times 8s apart before a
  failure is believed: propagation is per-colo and the fetches go out in
  parallel, so a matched version at one endpoint says nothing about the colo
  serving the next request. A genuine defect fails every attempt and is still
  reported, labelled "this is drift, not propagation". Plain `check:live` gets
  one attempt: with no deploy in flight, retrying until it passes would be the
  tool lying on the site's behalf.
- `--fresh` sends `cache-control: no-cache`. `license.xml` and `tdmrep.json` are
  served `max-age=3600`, so a colo can return an hour-old copy long after the
  Worker updated — version-matching alone does **not** catch that. Not the
  default: without it the tool measures what a crawler actually receives, which
  is the honest question for a drift check. The report header names which mode
  ran.

Two things worth knowing:

- **The assertions compare layers against each other**, not each against the
  constant that produced it — `tdmrep.json`'s policy URL against the *header*,
  robots.txt's `Content-Signal` against the *header* value byte for byte. A
  guard sharing its producer's constant can only catch a typo, never a partial
  deploy.
- **A green static run is not a green live run.** Static proves the layers agree
  as composed; it cannot see an undeployed Worker, an edge rule, or a stale
  cache. The deploy gate is the live one.

The note URL is **discovered** from `/wp-sitemap.xml` at run time, not pinned —
a hardcoded slug rots the day a note is renamed, and a rotted fixture reads as
rights drift. `--note <url>` and `--origin <url>` override for staging.

In CI the static check runs with `npm test` on every push to `main` and every
pull request. The live check is a manual `workflow_dispatch` step only: it reads
the deployed site, so it means nothing on a pull request.

## Machine-readership sensor

`src/machine-readers.mjs` observes every non-`/_sn/` request on the way
through, except the admin bypass paths (`/wp-admin`, `/wp-login.php`,
`/xmlrpc.php`, `/wp-cron.php`), which go to the origin before the observer
runs. Two independent passes read the User-Agent: the frozen family enum
(18 values such as `openai`, `anthropic`, `perplexity`, `search`,
`feed`, ending in the generic `other-bot`) and the taxonomy in
`src/machine-reader-taxonomy.json` (vendor, purpose, agent id). When either
matches, it writes one datapoint to the Analytics Engine dataset
**`sn_machine_readers`**. A request neither pass recognizes (a browser) is
never recorded, whatever `SN-Owner-Agent` header it carries, and the observer skips internal `/_sn/` paths. The one
`/_sn/` route that writes is the WebMCP beacon, which records its own `webmcp`
row (see above). A row the taxonomy
matches and the frozen enum does not is stored under the family
`unclassified-machine` (v1.11.0).

| Blob | Field | Values |
|---|---|---|
| 1 | family | the enum above, `unclassified-machine`, or `webmcp` for a bridge beacon row |
| 2 | surface | `robots`, `rights`, `llms`, `agents-manifest`, `agent-discovery`, `well-known`, `feed`, `wp-json`, `sitemap`, `resume`, `asset`, `html`; on a `webmcp` beacon row, the tool name: `verify-page`, `get-rights-terms`, `related-notes`, `get-site-map`, `get-citation` |
| 3 | vendor | from the taxonomy; empty when it did not match |
| 4 | purpose | from the taxonomy's `purpose_vocabulary`; `unknown` when it did not match; on a `webmcp` beacon row, the call outcome: `ok`, `absent`, `error` |
| 5 | taxonomy version | |
| 6 | training corpus source | `1` or `0` |
| 7 | first party | `1` or `0`; `1` from the taxonomy's `first_party`, from the signed `x-sn-first-party` header (1.30.0, see below), or from a valid `SN-Owner-Agent` token |
| 8 | User-Agent sample | only when the taxonomy did not match: allowlisted characters, 96 at most (v1.11.0) |
| 9 | agent (v1.12.0) | the taxonomy entry id; an id whose entry carries `no_user_agent: true` (`google-extended`, `apple-bot-extended`, taxonomy 1.4.0) is a robots.txt control token the vendor never sends, so that hit is impersonation |
| 10 | markdown requested (v1.18.0; a `/notes/<slug>.md` or `/notas/<slug>.md` read counts too) | `1` or `0` |
| 11 | signed agent (v1.19.0) | `unsigned`, `valid`, `invalid`, `unknown-key` |
| 12 | verified bot (v1.27.0) | Cloudflare's verified-bot category, read from the `x-sn-verified-bot` header that a zone Transform Rule sets on every request; empty when Cloudflare did not verify the client |
| 13 | network (v1.28.0) | `cf.asOrganization`, 128 characters at most; empty when Cloudflare supplies none |
| 14 | owner identity (Traffic Lanes) | `2` valid `SN-Owner-Agent` token, `3` token present but invalid or expired, `0` otherwise (no header, or no key configured) |
| 15 | owner agent (Traffic Lanes) | the token's agent code when blob 14 is `2`: `1` browser, `2` chrome-extension, `3` claude-code, `4` playwright, `5` script, `6` mcp-local, `7` other; `0` otherwise |
| 16 | vendor verified (taxonomy 1.6.0) | the client IP checked against the vendor's own published IP ranges, for an agent whose entry has `ip_ranges_url` (PerplexityBot, Perplexity-User, CCBot): `1` in range, `0` the list was read and the IP is outside it, empty when not measured (no list for the agent, or the list could not be read). Only the answer is stored, never the IP |
| 17 | résumé format | `md`, `json`, `vcf`, `pdf` or `twin` for a read of the résumé's format files (surface `resume`: `/resume.md`, `/cv.md`, `/resume/json-resume.json`, `/cv/json-resume.json`, `/resume/contact.vcf`, a PDF under `/wp-content/uploads/resume/`, the operations PDF at `/resume/<file>.pdf`, and the `/resume.json` and `/cv.json` page twins); `html` or `md` for a read of the `/resume/` or `/cv/` page, `md` when it asked for Markdown by `Accept` or `?output_format=markdown` (the page stays surface `html`); empty for every other read |

Double 1 is the count (always 1) and index 1 is the family. The layout is
append-only: blob order is the read query's contract, and a row written before
a blob existed reads as an empty string, which means not measured.

The aggregate read also carries `cf_verified` (`1` or `0`, taxonomy 1.5.0),
which is not a blob: it is looked up from the taxonomy by the row's agent id at
read time, so every row has it, old rows included. `1` means Cloudflare's
verified-bots directory lists the agent, so a hit claiming it that Cloudflare
did not verify is an impostor. `0` claims nothing.

Taxonomy 1.6.0 adds `home_network` the same way: `1` when the row's network
contains one of the agent's `home_networks` (lowercase substrings of
`cf.asOrganization`: `amazon` for PerplexityBot, Perplexity-User and CCBot;
`bytedance`, `tiktok`, `byteplus` for Bytespider), `0` when it contains none,
empty when the agent has no list or the network was not measured. Empty never
reclassifies a hit.

The vendor lists are fetched in the background at most once a day per list
(`ctx.waitUntil`, 3 second timeout, kept in the colo Cache API), and only once
a request claiming that agent arrives. A fetch that fails leaves blob 16 empty:
it fails closed to not measured, never to `0`.

For a recognized agent nothing but the fields above is stored: enum values plus blob 13, a free-form network name truncated to 128 characters. Rights-surface
reads (`/.well-known/tdmrep.json`, `/license.xml`, `/tdm-policy/` and its permanent addresses) are also
written in full to a second dataset, **`sn_machine_readers_rights`** (binding
`SN_MR_RIGHTS`, v1.11.0): surface, family, vendor, purpose, path, the full
User-Agent (512 characters at most), the `Accept` header and a timestamp. A
first-party read (the provenance worker's hourly capture, for example) is not
written there (v1.26.1), so it does not spend the stream's 500-row read cap.
Since 1.32.1 one connecting IP writes at most 30 detail rows a minute (counted
per isolate); past that its reads still land in the aggregate.
The two datasets are never summed.

Observation is fail-open by contract (a sensor failure can
never affect a response) but not silent: failures and a missing `SN_MR`
binding are `console.error`'d, and `GET /_sn/rights-signals/version` carries
a `sensor` block (`ae_bound`, `last_write_ok`, `last_write_at`,
`detail_last_write_ok`; isolate-memory, error text log-only) so a dead sensor
is distinguishable from "no crawlers came". A rights-detail write failure is
booked under `detail_last_write_ok` and not against the aggregate (v1.24.1).

### First-party by signed header (1.30.0)

The site's own tools can say they are ours without a special user agent. A
request carrying `x-sn-first-party` whose value equals the secret
`SN_FIRST_PARTY_TOKEN` is recorded with blob 7 `first_party` = `1`, whatever
its user agent; blob 9 stays the taxonomy's agent id, so a curl probe is still
`dev-curl`, now marked first-party. The compare is constant-time, the value is
never logged or echoed, and the feature is off while the secret is unset or
empty. The header is removed, whatever its value, before this Worker forwards
a request to the origin. Two cases it cannot reach: a path a sibling Worker
owns through a more specific route (`/_sn/px*`, `/sn-login*`) never reaches this
Worker, and an uncaught throw hands the ORIGINAL request to the origin through
`passThroughOnException`. Send the header only to paths this Worker fronts. It only flags rows the sensor would record
anyway: a browser user agent is still not recorded. A first-party read of a
rights file stays out of `sn_machine_readers_rights`, like the taxonomy's
first-party agents.

Setting the secret is an owner step, AFTER this version is merged and
deployed:

1. Confirm what is deployed: `/_sn/rights-signals/version` reports 1.30.0 or
   later, and `wrangler deployments list` names the same version as the newest
   entry of `wrangler versions list`. A secret edit deploys the latest UPLOADED
   version, and a PR's preview build is an upload: if a newer version than the
   deployed one exists, use `wrangler versions secret put` on the deployed
   version id instead, and never accept "deploy latest" while a PR is open.
2. Check that Workers Logs does not keep the header: send one request with a
   dummy value (`curl -H "x-sn-first-party: canary-not-the-secret" ...`) and
   search the Worker's logs for `canary-not-the-secret`. Observability is on in
   `wrangler.jsonc`; Cloudflare redacts authorization and cookie headers, but a
   custom header may be captured. If it is, the secret would sit in seven days of
   owner-only logs: note that before choosing the real value.
3. Use an ASCII value (the runtime warns on non-ASCII header values):

```bash
wrangler secret put SN_FIRST_PARTY_TOKEN
```

A tool then sends it like this. Do not add `-L`: curl forwards custom headers
to every host a redirect leads to.

```bash
curl -H "x-sn-first-party: $SN_FIRST_PARTY_TOKEN" https://juanlentino.com/llms.txt
```

### Owner agent token (Traffic Lanes Phase 1)

The owner's own tools (Bash curl, Playwright, the local MCP server) can say
they are his with a short-lived signed header, so their reads land in lane
`owner_agent` instead of passing as crawlers. The design and the shared contract
are in signal-and-noise-tools `docs/plans/traffic-lanes-2026-10-15.md`.

```
SN-Owner-Agent: v1.<agent>.<exp>.<sig>
sig = base64url, no padding, of HMAC-SHA256(key, "v1|agent|<agent>|<exp>")
```

- The key is 32 random bytes held as 64 hex characters in the secret
  `SN_OWNER_KEY`; `SN_OWNER_KEY_PREVIOUS` is also accepted during a rotation.
  It is the one owner key: the analytics Worker holds the same value and checks
  the device marker with it. The signed messages are domain-separated
  (`v1|agent|...` here, `v1|dev|...` for the marker), so one can never pass as
  the other. The plugin mints tokens (`wp sn owner-token --agent=<label>`) with
  the same key from its keyring.
- Valid iff the signature matches either key, `now < exp`, and
  `exp - now <= 43500` (12 hours plus 5 minutes of clock skew). `agent` must be
  one of `browser`, `chrome-extension`, `claude-code`, `playwright`, `script`,
  `mcp-local`, `other`. The signature must be the canonical 43-character
  spelling. Anything else is invalid (code 3). Expiry and key rotation are the
  only revocation.
- An empty header value is the same as no header.
- With neither key set (or not 64 hex characters), a token gets no verdict:
  code 0, never 3, and the Worker logs `owner_key_unset` once per isolate.
  Nothing else changes.
- Recorded as blob 14 (identity) and blob 15 (agent), and read back by the
  aggregate view as `owner_identity` and `owner_agent`. The header never
  creates a row: a request is recorded exactly when it would be without it, so
  every total stays the same. On a recorded row, a valid token (code 2) also
  sets `first_party` = `1` (blob 7, own infrastructure like the site's other
  tools) and stays out of `sn_machine_readers_rights`; an invalid one (code 3)
  changes only blob 14 and stays IN the rights-detail stream, so a junk header
  cannot take a crawler out of the evidence record. The Worker also counts
  code-3 requests in isolate memory. The admin bypass and `/_sn/*` paths are
  never observed. `webmcp` beacon rows are written elsewhere and do not carry
  blobs 14 and 15.
- The header is removed before every origin fetch, with `x-sn-first-party`,
  whatever its value and whether or not a key is set. Its value is never
  stored, logged or echoed; only the two codes are written. The same two limits
  as the first-party header apply: a sibling Worker's more specific route never
  reaches this Worker, and `passThroughOnException` forwards the original
  request on an uncaught throw.

Handling a token (it is a bearer credential for its TTL):

- Put `wp sn owner-token` output straight into an environment variable, never
  echo it into a terminal or an agent transcript:
  `export SN_OWNER_AGENT="$(wp sn owner-token --agent=script)"`.
- curl: `curl -H "SN-Owner-Agent: $SN_OWNER_AGENT" https://juanlentino.com/...`,
  never with `-L` (curl forwards custom headers to every host a redirect leads to).
- Playwright: attach it with `page.route` limited to `https://juanlentino.com/**`,
  never with `extraHTTPHeaders`, which sends it to every host the page loads:

```js
await page.route("https://juanlentino.com/**", (route) =>
  route.continue({ headers: { ...route.request().headers(), "sn-owner-agent": process.env.SN_OWNER_AGENT } }),
);
```

**Merge = deploy.** This Worker ships through the Workers Builds git
integration when the PR merges to `main`. **Set `SN_OWNER_KEY` before merging**
(the same value as the plugin's `owner_key` and the analytics Worker's
`SN_OWNER_KEY`), following steps 1 to 3 of the first-party runbook above. While
the PR is open its preview build may be the latest UPLOADED version; runbook
step 1 says how to set the secret on the deployed version instead, and never to
accept "deploy latest" then. Check that Workers Logs does not keep the header. If the key is
unset when the merge deploys, the only change is that rows gain blob 14 and
blob 15 as `"0"`, `"0"`.

```bash
wrangler secret put SN_OWNER_KEY   # only when the deployed version is the latest upload; see runbook step 1
```

## What this Worker serves gets anchored

The sibling `sn-provenance` Worker's hourly cron (`src/rights-signals.mjs`)
independently fetches the five published surfaces this Worker owns
(`/robots.txt`, `/.well-known/tdmrep.json`, `/license.xml`, `/tdm-policy/`,
`/webmcp/bridge.js`)
and, when a file's content hash has changed since the last anchored
version, signs and OTS-stamps it into the provenance ledger under
`rights-signals/<slug>/v<n>`. Unchanged files are skipped. Practical
consequence for anyone editing this repo: changing any of those five
outputs mints a new signed, dated ledger record within the hour, so "what
reservation was in force on date X" is answerable after the fact.

## robots.txt ownership: what was tried, and where it landed

Empirically verified (2026-07-23), twice, with a debug endpoint dumping the
exact bytes each layer sees: this Worker's own `fetch(request)` call for
`/robots.txt` only EVER reached WordPress's bare origin file — it never saw
Cloudflare's managed content-signals block, regardless of whether "Managed
robots.txt" was on or off in the dashboard. Meanwhile, the response this
Worker returned to the client got Cloudflare's block prepended
unconditionally whenever that dashboard toggle was on — including a
response that already contained a hand-authored look-alike block, which
produced two conflicting `Content-Signal` lines rather than replacing
Cloudflare's. This shipped live for a few minutes on 2026-07-23 (`v1.1.0`)
before being reverted (`v1.1.1`): there was no signal available to Worker
code that distinguished "safe to compose our own block" from "will get
double-wrapped," so full ownership could only go live as a manual code
change made AFTER the toggle was actually disabled — not something a
Worker could ever detect or force itself.

**Resolved in `v1.2.0`:** the owner disabled "Managed robots.txt" in the
Cloudflare dashboard for juanlentino.com, and `robots.mjs` was flipped to
call `fullRobotsTxt(originTail(body))`. `Content-Signal: ai-input=yes` is
live. `originTail()` still defensively strips a Cloudflare block out of the
origin fetch as belt-and-suspenders, in case the toggle is ever re-enabled
by mistake — though that alone wouldn't be enough; see `robots.mjs`'s
comment for what "still wrapped" looks like and how to revert (`git log`
`v1.1.1`).

**The tradeoff this accepted:** the named-crawler `Disallow` list
(`NAMED_CRAWLERS` in `robots-block.mjs`) is a **hand-maintained snapshot**
of what Cloudflare's managed feature was serving live as of 2026-07-23, not
an auto-updating feed.

**Mitigated in `v1.3.0`:** `src/crawler-list-sync.mjs` runs weekly
(`23 7 * * 1`), fetches
[Cloudflare's managed-robots-txt docs](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/)
— the page `NAMED_CRAWLERS` was seeded from — and diffs its published
crawler list against ours, logging loudly on drift (`GET
/_sn/rights-signals/crawler-list-status` for the last result). Still
manual to *fix* (this only detects drift, it doesn't rewrite
`robots-block.mjs`), but no longer manual to *notice*. The first runs flagged
that `CloudflareBrowserRenderingCrawler`, present in our list, is no longer on
Cloudflare's docs page. That was reviewed in v1.4.2: the block stays, because
removing it would relax a public rights signal. The verdict is `REVIEWED_EXTRAS`
in `src/crawler-list-sync.mjs`: a reviewed delta is reported as `reviewed_extra`
and excluded from `drift`, while any unreviewed delta still warns.

## Development

```bash
npm install
npm test        # real workerd runtime via @cloudflare/vitest-pool-workers;
                # pretest runs scripts/webmcp-bridge-bundle-gate.mjs first
npm run deploy   # wrangler deploy --var SN_VERSION:$npm_package_version,
                 # then the live check (postdeploy)
```

`npm run deploy` does not set `SN_COMMIT`; `npm run deploy:ci` sets both
`SN_VERSION` and `SN_COMMIT`, and is the command for a Workers Builds deploy.
`/_sn/rights-signals/version` reports `null` for whichever was not passed.

Bindings in `wrangler.jsonc`: the `SN_MR` and `SN_MR_RIGHTS` Analytics Engine
datasets, the `WEBMCP_LIMITER` rate limit, `CF_VERSION_METADATA`, the weekly
cron (`23 7 * * 1`) and the `juanlentino.com/*` route. The read path needs
`SN_MR_READ_TOKEN`, `SN_MR_SQL_TOKEN` and `CF_ACCOUNT_ID`, which are not in
`wrangler.jsonc`. The optional secret `SN_FIRST_PARTY_TOKEN` turns on the
first-party header (1.30.0); unset, the header is ignored and still stripped.
The optional secrets `SN_OWNER_KEY` and `SN_OWNER_KEY_PREVIOUS` (the one owner
key, shared with the analytics Worker) verify the owner agent token; unset, it gets code 0 and is still stripped.

CI (`.github/workflows/test.yml`) runs, as steps of one job, the
dependency-provenance gate, the dependency cooldown gate, the outbound redirect
gate, `npm test` and a Semgrep scan.
