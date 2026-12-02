# Static build and eventual GitHub Pages release

The owner's latest instruction authorizes an early public test at the same GitHub Pages address for friends. Follow [the public-test boundary](public-test-release.md) for that manual deployment. Full-release requirements below remain incomplete and are not bypassed or marked passed; their earlier no-public-test restriction is superseded only by this explicit new instruction.

## Current permission boundary

This checkout is development code in the public repository `mafia-play/mafia-play.github.io`. `quality/release-manifest.json` has `publicReleaseAllowed: false`. GitHub automatically deployed the initial source push from `main`; that deployment was unpublished, and the source was changed to GitHub Actions. The incident and recovery are recorded in `quality/continuation-2026-12-01.md`. A successful build or a locally viewable application does not satisfy the public-release conditions.

Before every push, run `npm run check:pages-source` and inspect the remote workflows. Builds and tests must run locally, with no GitHub CI budget. The user permits only a free Pages deployment after all release gates pass. No workflow is currently committed and repository Actions stays disabled during development. Do not restore direct branch publishing while the release gate is incomplete. A 404 before a repository's first push did not prevent automatic organization-site publication, so verify settings again after each push.

## Build contract

Run `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, `npm run check:assets` and `npm run check:themes` from the project root. The pinned lockfile is part of the source deliverable. All runtime JS, fonts, icons, notices, bundled research and help are local files in `dist/`. Node and npm are development tools, not requirements on a player's device.

`vite.config.ts` uses relative asset URLs. Navigation uses hash routes, so a game route does not require a backend rewrite rule. The manifest, service-worker scope and storage database name derive from the project path. Workspaces in two projects on the same origin remain a logical separation; they are not independent security principals.

`public/.nojekyll` is a deployment control file. It is carried to the static output but excluded from the required offline asset list. Third-party notices are copied unmodified from the installed packages before the build; the font does not call an online provider.

The offline manifest pins each required file by SHA-256. A partial or corrupt install does not receive a readiness marker. A prepared update waits instead of forcing activation during a game. The user is instructed to save, back up, close all app tabs and reopen when an update is waiting. Older completed asset caches are retained for documents still referring to their hashed chunks. This policy needs the release update-matrix tests before public distribution.

## Required pre-publication verification

1. Complete every essential feature and close the exact scenario/version commitments.
2. Run the automated and human/device acceptance matrix against the frozen source and built output. Record actual evidence, not only commands intended to run.
3. Check a project subdirectory such as `/mafia/`: load the entry point, reload a hash game route, activate the scoped worker, enter offline mode, load every lazily split page and the rules Worker, and restore a backup. Passing only the domain root does not close `github-pages-path`.
4. Verify that the final archive contains no synthetic browser workspace, passphrase, development credential or test-only responsive harness.
5. Run `npm run check:release`. Every pre-publication gate must pass; this command never publishes.
6. Only after those conditions pass, use the approved free Pages deployment exception to publish the exact locally verified artifact. Keep build/test CI off. Do not add paid runners or change spending limits. Inspect the proposed deployment before enabling it and restrict its jobs and permissions to Pages publication. The selected repository is `mafia-play/mafia-play.github.io`, and its publication path is the root of `https://mafia-play.github.io/`. Keep the separate subdirectory acceptance test.
7. On the actual HTTPS URL, perform the final installation, base-path, update and offline checks. Record `github-pages-url`, then run `npm run check:release -- --post-publish`.

Do not publish the internal static checkpoint to satisfy a failed gate. The public release must include all approved essentials. Browser storage deletion, future browser changes and the continued availability of the external host remain real limitations; a downloadable source/build archive and independent backups support recovery without claiming indefinite hosting guarantees.

## Local path preflight and hosting clarification

`npm run check:pages-paths` checks the built entry resources, installation identity/scope, essential asset list and required deployment files against the target domain root and a separate nested path. It refuses root-only, escaped, remote or missing resource paths. This static check complements the real nested-browser run; it does not replace it or publish a site.

On 2026-12-01, all 13 preflight regression cases passed on Node 24.23.0. The static check also passed against frozen mode build `fdceaa2c0f64651e9bb4` with 44 essential assets. This older scoped result does not certify a later build or close the live-URL or nested-browser gate.

GitHub's [current publishing documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#troubleshooting-publishing-from-a-branch), read on 2026-12-01, states that Pages publication itself uses an Actions deployment run, even when publishing prebuilt branch content. Its [billing documentation](https://docs.github.com/en/billing/concepts/product-billing/github-actions#included-compute-usage-and-storage) lists standard runners for Pages and public repositories as free. The user clarified on the same date: "Allow only free Pages deployment after all gates pass; keep build/test CI off". This conditional approval is recorded in [approved decisions](approved-decisions.md). It does not permit publishing an internal build, enabling CI now or changing spending settings. While release conditions are incomplete, repository Actions remains disabled and Pages has no direct publishing branch.
