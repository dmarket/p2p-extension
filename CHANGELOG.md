# Changelog

All notable changes to the DMarket Trade Tracker browser extension are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html), and commit messages follow
[Conventional Commits](https://www.conventionalcommits.org/).

**Releases are automated.** Branch off as `release/vX.Y.Z`, bump `version` in `package.json` to match,
add the matching section here, and push: after a manual approval CI tags `v<version>` and publishes a
GitHub Release whose notes are this file's section for that version, with the installable zip attached.
A push whose version already has a tag releases nothing, so re-pushing is safe. See "CI & releases" in
the README.

## [Unreleased]

## [1.0.9-beta] - 2026-12-10

Built against `@dmarket/p2p-tracker-core` `1.6.1-beta`.

### Changed

- Trade proofs can be switched remotely to proxy mode through the DMarket relay (DMA-1061). New remote-config key:
  `web.notaryEgress`.

## [1.0.8-beta] - 2026-12-03

Built against `@dmarket/p2p-tracker-core` `1.6.0-beta`.

### Fixed

- A trade that Steam answered with a timeout is no longer closed by mistake as the seller's fault (DMA-1117).

## [1.0.7-beta] - 2026-11-25

Built against `@dmarket/p2p-tracker-core` `1.4.0-beta`.

### Changed

- Trade proofs can be switched from MPC to proxy issuance remotely. New remote-config key: `tracker.notary.mode`
  (`mpc` by default, or `proxy`) (DMA-1061).

### Fixed

- Trade tracking works again after the Steam update of November 24, which left sellers showing as offline
  (DMA-1070).

## [1.0.6-beta] - 2026-11-10

Built against `@dmarket/p2p-tracker-core` `1.3.0-beta`.

### Added

- A banner on Steam's sent-offers and offer pages warns about an outgoing offer that gives items away with no
  DMarket deal, and about offers from known scam accounts or accounts posing as DMarket. New remote-config keys:
  `web.offerSelectors`, `web.offerPageAnchorSelector`, `web.knownScamPartners`, `tracker.receivedOfferNameCheck`
  and `tracker.isTradeOurGraceMs` (DMA-819).
- When Chrome has not installed a required update by itself, the popup shows "Update required" with a "How to
  update" guide, and the toolbar icon turns grey with an orange "↻" badge. The minimum version comes from the new
  remote-config key `web.minExtensionVersion`, which is not published yet (DMA-482).
- While a required update is pending, no new trade offers are created, and trades already in progress keep being
  tracked (DMA-482).
- Help → Troubleshooting can save the last 24 hours of the extension's activity to a file or copy it, so you can
  send it to support (DMA-678).
- Failed trade proofs are now included in error reports (DMA-516).

### Changed

- Remote configuration now comes from the DMarket CDN instead of Firebase, and the Firebase permission is removed
  (DMA-484).

### Fixed

- The "!" badge no longer blinks when two sent-offers tabs are open.
- Yellow offer warnings no longer disappear when the offer selector stops matching Steam's page (DMA-859).
- Closed Steam offers are no longer flagged as suspicious (DMA-849).
- Updates now install without restarting Chrome.

### Security

- The extension ignores messages from other extensions and web pages (DMA-813).
- Deactivating or signing out of DMarket removes the stored Steam token, which is no longer written to disk
  (DMA-817).
- Web pages can no longer read the Steam token or change the extension's remote config (DMA-816).
- A page on dmarket.com can no longer choose the counterparty of a Steam offer (DMA-814).
- Error reports no longer carry the dmarket.com analytics id, and they scrub deal, offer and trade ids.

## [1.0.5-beta] - 2026-09-23

Built against `@dmarket/p2p-tracker-core` `1.0.3-beta`.

### Fixed

- **Trade offers are created after a browser restart, without opening Steam first.** Closing the browser
  drops a short-lived Steam cookie that every offer and cancel has to carry, while the Steam login itself
  survives. Until the seller opened any Steam page, the extension looked for that cookie, did not find
  it, and failed the offer with "no Steam session cookie" without contacting Steam, so the deal could run
  out of time. It now asks Steam for a fresh cookie first and fails only if Steam does not give one.

## [1.0.4-beta] - 2026-09-23

Built against `@dmarket/p2p-tracker-core` `1.0.2-beta`.

### Fixed

- **A trade offer Steam closed is replaced by a new one, instead of by its own dead id.** When Steam
  cancelled the seller's offer before it went anywhere (most often at the mobile confirmation step, but
  also expired, declined or with items no longer available), DMarket asks for a fresh offer. The
  extension answered that request with the id of the offer Steam had just closed and sent nothing to
  Steam, so the deal stalled on an offer that no longer existed while the buyer's payment stayed held.
  It now creates the new offer.
- **A cancel that fails now tells DMarket why.** Steam's own reason travels with the failure, so an offer
  Steam has already closed is no longer indistinguishable from a network blip.

## [1.0.3-beta] - 2026-09-14

Built against `@dmarket/p2p-tracker-core` `1.0.1-beta`.

### Fixed

- **Trade tracking now really does stop until the user turns it on.** Activation controlled the toolbar
  icon, the popup screen and the Steam banner — and nothing else. The extension started its tracker on
  every run regardless, so an install whose onboarding was never completed still contacted DMarket (which
  recorded that person as an online seller), still created Steam trade offers when the website asked for
  one, and still produced the proofs that carry a deal through to completion, all while telling
  dmarket.com that it was not tracking. That is why the same seller was refused when they tried to list
  an item: one extension, two opposite answers about itself. Activation now gates the tracker itself —
  before it there is no contact with DMarket, no presence, and no Steam trade offer. Pressing Activate
  starts tracking at once rather than at the next scheduled check, and turning it off stops it.
- **A seller who never finished onboarding is no longer recorded as having refused a trade.** When the
  deadline to create a trade passes, DMarket separates a seller it could not see — the deal is frozen and
  looked at — from one who declined, which counts against them. An un-activated extension reported itself
  present the whole time, so a seller who had never been told there was anything to do took the second
  branch.
- **Re-enabling the extension re-checks your sessions instead of trusting what it remembered.** Signing
  out of DMarket or Steam while the extension was disabled — or during a reload, an update or a browser
  restart — left it showing "Trade tracking is ON" with a green icon, and telling dmarket.com the same,
  for up to a minute or two after it came back: nothing had been awake to notice the sign-out, and the
  next scheduled check was not yet due. The first start of a browser session now checks both sessions
  immediately.

## [1.0.2-beta] - 2026-09-11

Built against `@dmarket/p2p-tracker-core` `1.0.1-beta`.

### Fixed

- **Presence is answered after the core has booted, instead of from the pre-boot defaults.** The page
  bridge is registered on every worker spawn, but the core handle only exists once the boot finishes.
  Asked in between, the extension reported itself as activated, unblocked and not tracking — three
  claims that cannot all be true. Chrome evicts an idle worker after about 30 seconds, so on a quiet
  page that was the answer most requests got, and dmarket.com showed a set-up prompt over a working
  install. A presence request now waits for the boot, capped at a second.
- **Re-enabling the extension restores the page bridge in tabs that were already open.** Disabling and
  re-enabling leaves those tabs with an orphaned content script and raises no install event, so nothing
  was re-injected and the page kept timing out until someone reloaded it. The first worker spawn of a
  browser session now re-injects once, which is what being enabled looks like from the inside.

## [1.0.1-beta] - 2026-09-08

Built against `@dmarket/p2p-tracker-core` `1.0.1-beta`.

### Changed

- The debug console marks a directive the core refuses, and stops marking a report the core
  deliberately sent unproven.

## [1.0.0-beta.1] - 2026-09-04

First release. A public beta for manual installation — not published to any extension store.

Built against `@dmarket/p2p-tracker-core` `1.0.0-beta.1`, which is pinned to an exact version so
every build of a given release is reproducible.

### Added

- **Manifest V3 extension shell around the compiled Kotlin/JS trade-tracker core.** A service worker
  that boots and drives the core, a popup, the Steam on-page onboarding banner and modals, and the
  dmarket.com page bridge. Chrome is the shipping target.
- **One resolved state, one screen.** The popup, the on-page banner and the toolbar icon all render
  from a single ranked blocking reason — sign in to DMarket, sign in to Steam, wrong Steam account,
  onboarding not completed, connection error, or active tracking — so the three surfaces cannot
  disagree with each other. An unrecognised state fails closed to "paused", never to "tracking is on".
- **Steam session handling.** Anti-CSRF header rewriting (declarativeNetRequest on Chrome, blocking
  `webRequest` on Firefox), the per-domain keep-alive handshake, and minting a live session from
  Steam's persistent-login credential when one has expired — so a signed-out user is one click away
  rather than stuck.
- **TLSN notary proofs of Steam trade state.** Produced in an offscreen document's dedicated worker,
  with a proof deadline, a liveness watch that detects a wedged prover in seconds rather than
  minutes, and prover-realm recycling. A proof is submitted before the report it corroborates, and a
  report whose proof has not verified is withheld rather than refused by the backend.
- **Firebase Remote Config overlay** for tracker and web settings: every field optional, validated,
  range-gated and fail-safe, so a bad publish falls back to the compiled defaults instead of
  stopping the tracker. Endpoints, trust anchors and the definitions of what gets proven are
  deliberately not remotely settable.
- **Opt-out error reporting** to the DMarket collector, with credential and identifier redaction, a
  per-day budget, an occurrence ladder and an offline outbox. On Firefox it is opt-in, driven by the
  browser's own data-collection consent.
- **Developer-only debug console** (development builds only, stripped from production): live network
  log with redaction, session status, storage inspector/editor, endpoint switcher, force tick, retry
  proof, and a blocking-state simulator that reproduces each state by its real cause rather than by
  overwriting a flag.
- **Firefox target** — code-complete, not yet live-validated. A separate release track.

### Engineering

- Type-check, lint and a unit-test suite, plus four guard scripts that mechanise the invariants a
  test cannot: the core's positional configuration order, the blocking-state priority table, the
  create-trade cause mapping, and that a built output is the artifact we meant to ship (manifest
  version, the production permission and host surface, no debug tooling or wrapped `fetch` in a
  production bundle, and that the TLSN prover was copied in).
- CI on CircleCI: checks gate both manual-install artifacts (production and debug), which are built
  in parallel and downloadable from every push. On `main`, a version bump proposes a release, a human
  approves it, and a build made against a `-SNAPSHOT` core is skipped rather than published. Every
  release records its build id (`<sha>+core<version>`) — the same string a crash report carries as
  `appVersion`. Production deployment is a separate, approval-gated job, a stub until there is a
  store listing to publish to.

[1.0.9-beta]: https://github.com/dmarket/p2p-extension/compare/v1.0.8-beta...v1.0.9-beta
[1.0.8-beta]: https://github.com/dmarket/p2p-extension/compare/v1.0.7-beta...v1.0.8-beta
[1.0.7-beta]: https://github.com/dmarket/p2p-extension/compare/v1.0.6-beta...v1.0.7-beta
[1.0.6-beta]: https://github.com/dmarket/p2p-extension/compare/v1.0.5-beta...v1.0.6-beta
[1.0.5-beta]: https://github.com/dmarket/p2p-extension/compare/v1.0.4-beta...v1.0.5-beta
[1.0.4-beta]: https://github.com/dmarket/p2p-extension/compare/v1.0.3-beta...v1.0.4-beta
[1.0.3-beta]: https://github.com/dmarket/p2p-extension/compare/v1.0.2-beta...v1.0.3-beta
[1.0.2-beta]: https://github.com/dmarket/p2p-extension/compare/v1.0.1-beta...v1.0.2-beta
[1.0.1-beta]: https://github.com/dmarket/p2p-extension/compare/v1.0.0-beta.1...v1.0.1-beta
[1.0.0-beta.1]: https://github.com/dmarket/p2p-extension/releases/tag/v1.0.0-beta.1
