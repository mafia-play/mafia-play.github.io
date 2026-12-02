# Public test deployment, 2026-12-02 UTC

The owner asked to launch on github.io so friends could test on their own devices. [That instruction](../docs/public-test-release.md) explicitly authorized this labeled public test before full-release acceptance. The test is live at [mafia-play.github.io](https://mafia-play.github.io/). It does not certify named scenario rules, devices or the complete product.

## Source, build and publication

- Source `048cbf55aeb0bcc02750fa7a7d90e56b6484fdce`, committed and pushed on main as `ImanM02`, adds the bilingual test notice and artifact verifier.
- Artifact/workflow commit `0196e8693dfc23d6c4ce7ee6be7f8cb7a5c4b4c5`, also pushed as the owner, contains the exact reviewed build and dispatch-only Pages workflow.
- Build `967d0338fd4ead6b9e30`: 45 essential assets, 4,314,560 essential bytes; the complete 48-file site is 4,332,181 bytes. Entry: `index-BlodTphX.js`. Replay Worker: `engine.worker-HsCIYr6N.js`.
- All 1,263 tests in 99 files passed locally on Node 24.23.0, with zero failed/pending tests. TypeScript, production build, 45 asset hashes, 300 computed contrast checks and root/nested static resource checks passed. Large-chunk build warnings remain; this is not a target-device performance pass.
- The new verifier has 47 regression cases. An independent reviewer reran all 60 artifact/path cases and reviewed action pins, YAML, Bash, permissions and the exact action allowlist. No blocking finding remained.
- [The deployment receipt](../deployment/pages-manifest.json) lists every site's file size and SHA-256, including `.nojekyll`, `sw.js` and the offline manifest. The verifier passed on actual copied files, and staged Git blobs matched those bytes. A credential/contact scan covered all 51 deployment files; only unchanged upstream license contact references were retained under their original terms. The copied site contains no QA workspace, browser backup, passphrase, transcript key or dependency tree.

Manual [run 46811263115](https://github.com/mafia-play/mafia-play.github.io/actions/runs/46811263115) succeeded. Its job ran from 04:38:10 to 04:38:27 UTC on the standard `ubuntu-24.04` runner. It checked the receipt/build, source ancestry, allowed source delta and main tip, uploaded only the prepared site, rechecked main and deployed that run's `github-pages` artifact. There was no npm install, build, test or cache step. One-day artifact retention does not expire the live site.

Actions was disabled again immediately after success. Pages reports `built`, workflow publishing and enforced HTTPS. Its retained `source.branch = main` field is not branch publishing while `build_type = workflow`. The main-only Pages environment and read-default workflow permission were preserved. Source pushes do not trigger deployment. Earlier repository workflow history was not rewritten or deleted; the no-build/test statement here concerns this deployment.

## Actual browser observations

All observations used the in-session Chromium browser, not a desktop browser.

| Check                           | Observed result                                                                                                                                                                                                                                                                              |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fresh HTTPS root                | Persian branding, first-run form and public-test notice loaded. English switch changed branding and the notice. A new encrypted synthetic collection opened successfully.                                                                                                                    |
| New-origin restore              | A known synthetic v1 game backup validated as one game/four events, then restored into a new encrypted workspace without overwriting the existing collection. Unlock opened the pinned composed game.                                                                                        |
| Hash refresh                    | Refreshing the game hash route returned to the locked gate. Selecting and unlocking the restored collection reopened the same game.                                                                                                                                                          |
| Replay and assets               | Four-event reconstruction reported Replay verified. The page asset inventory contained the expected entry and actual replay Worker URL, plus local fonts and lazy scripts.                                                                                                                   |
| Public view                     | The separate player display showed the four synthetic players and public phase, with no role text or private controls.                                                                                                                                                                       |
| Private card                    | Initially covered. Reveal showed Citizen and exactly its custom-manual source/version. Hide/Next removed that origin from the DOM before the next player. The deliberate disclosure added event five.                                                                                        |
| Compressed encrypted round trip | A live v2 workspace export downloaded as 5,554 bytes. Its encrypted file validated as compressed, one game/five events. Restore created another encrypted workspace; unlock and full five-event replay passed. Original workspaces remained listed. The backup stays outside Git/site files. |
| Offline readiness               | Rechecking reported all 45 essential files ready on the live origin. This does not establish loss of the live site's network connection.                                                                                                                                                     |
| Closed clients                  | After every app client closed, a fresh live-root tab retained the encrypted collections and required unlock. The browser process was not terminated.                                                                                                                                         |
| Diagnostics                     | No warning/error console entries were recorded in the checked live flow.                                                                                                                                                                                                                     |

Before deployment, the identical new build also passed a stronger local network-absence check: the collection opened, all app tabs closed, the verified Vite preview process stopped and port 5175 had no listener. A fresh tab still opened the cached app/settings and reported all essential files ready. At a 390 by 844 viewport, the notice wrapped with client/scroll widths both 375 pixels. Viewport settings were reset. This is a same-process local offline pass, not a physical-device or cold-process pass.

[Earlier root/nested evidence](github-pages-path-2026-12-01.md) belongs to source `0363d70` and build `e75725c9c55990245e90`. It covers offline unvisited lazy sections, replay, export and encrypted gzip restore below `/mafia/`. It was not silently relabeled as the newer build.

## Remaining acceptance

The full-release record remains incomplete and unchanged by this exception. The pre-publication command still refuses 45 findings; post-publication mode refuses 46, including `github-pages-url`. That row also requires installation/update/network-loss acceptance, beyond the live checks above. It stays pending rather than claiming a complete PWA/device pass.

Exact catalog editions/support commitments, complete sourced guides/definitions, unresolved interactions and independent rule expectations remain open. Research remains 178 questions: 19 documented within a profile, 109 partial, 25 unresolved and 25 version-dependent. Research descriptions are not automatic scenario definitions.

Real Android/iOS, the remaining desktop matrix, actual cold-process/device restart, interrupted updates, quota/eviction, large-history/100-player memory, manual accessibility, print and experienced/novice studies still need observed results. Friends can use the published HTTPS link and return their actual device/browser details with [the acceptance procedure](device-acceptance-protocol.md). No new device inventory question blocks the public test.

Data from localhost or another host does not automatically move to this origin. Export Backup at the old origin and restore into a new workspace at the public site. Local browser deletion, eviction and forgotten passphrases still have no server recovery.
