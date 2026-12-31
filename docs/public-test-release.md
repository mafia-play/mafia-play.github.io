# Owner-approved public test

On 2026-12-01, after receiving the frozen internal acceptance packet and its remaining device requirements, the owner instructed: "Launch on github.io and I'll share the link so my friends use it, not sure what they have".

This authorizes a public test at `https://mafia-play.github.io/` before the unfinished full-release acceptance matrix is complete. It supersedes the earlier prohibition on early public testing for this deployment. The project goal remains a complete product. No scenario, device study or release gate becomes passed through this permission, and scope is not silently reduced.

## Current product presentation

On 2026-12-02, the owner requested language for real use rather than a test appearance, while continuing scenario verification and requiring verification before live updates. Remove the general test banner and use practical session guidance. Keep scenario support, manual handling and actual storage/privacy limits clear where they affect a player's choice. Historical deployment records and internal receipt channel names remain unchanged. Removing the banner does not mark unperformed full-release checks passed or waive local verification before an update.

## Verified deployment

The app is live at [mafia-play.github.io](https://mafia-play.github.io/). Manual [Pages run 52984312018](https://github.com/mafia-play/mafia-play.github.io/actions/runs/52984312018) succeeded on December 31, 2026, with source `d36933c`, artifact `40c03b5` and build `5f359707b8bbb2b5c73d`. Its only job deployed prepared files on standard Ubuntu 24.04, with Actions disabled again afterward and no build/test CI. [Live evidence](../quality/scenario-guides-live-2026-12-31.md) records all 62 HTTPS hashes, twenty retained collection IDs/labels and a separate encrypted two-game restore with complete fourteen/four-event replays before/after reload. Nine manual profiles and twenty Learn choices retain their support limits; the actual export has 178 latest/432 historical reviews. [Local evidence](../quality/scenario-guides-local-2026-12-31.md) records all 2,320 tests and final-build host-absent recovery. The [December 30 receipt](../quality/todo-completion-live-2026-12-30.md) retains the earlier 100-player/335-event scope. Full-release acceptance remains incomplete.

Friends can open that link directly. They can record their actual device, OS, browser/version, language, steps, expected result and observed result when returning feedback. Screenshots should omit private roles, passphrases and real participant details. The [device/moderator procedure](../quality/device-acceptance-protocol.md) keeps required runs pending until observed.

## Deployment boundary

Publish locally built, checked static files from the existing repository on main. Keep package.json at the repository root. Create no branch, repository, backend, account system or alternate host. Use only a manually dispatched Pages deployment on a standard free runner. No build/test CI, dependency installation, paid runner, cache workflow or spending change is authorized.

The deployment must check its exact file set and hashes, offline build ID, reviewed source ancestry and allowed deployment/documentation changes. Upload only the prepared site directory, including `.nojekyll`, with one-day artifact retention. Deploy that same run's Pages artifact. Source pushes must not trigger deployment. One-day artifact retention does not expire the published site.

The interface uses the owner's current product presentation. Research support limits and manual-rule boundaries remain visible. `quality/release-manifest.json` stays an incomplete full-release record, and `npm run check:release` must continue refusing full-release status until its actual conditions pass. Deployment evidence is recorded separately.

Verify the real HTTPS origin after deployment: root startup, assets, hash navigation/refresh, scoped offline preparation, Worker/replay, privacy and Backup/Restore. Keep Android/iOS, actual cold process/device restart, accessibility, performance and moderator/novice studies pending until performed. Friends may report the device/browser versions they actually used when returning observations.

Data at localhost or another origin does not automatically appear on GitHub Pages. Existing users should export Backup from their old origin and restore into a new workspace at the published site. No private workspace, dealt roles, passphrase or browser backup belongs in the public artifact.

## Repeat an approved manual deployment

1. Freeze and locally test the source and production build. Use the approved product copy and retain accurate scenario support and operational limits. Commit and push the source on main with Actions disabled.
2. Prepare an exact static snapshot under `deployment/site/`, without old extra chunks. Record its complete file hashes, source commit, offline build ID and actual local test result in `deployment/pages-manifest.json`.
3. Run `node scripts/verify-pages-artifact.mjs`, review the workflow and scan the files before committing. Push the artifact only after inspecting Pages source, remote main, Actions and dispatch-only triggers.
4. Temporarily enable only selected actions, then apply `deployment/actions-policy.json`. The selected-actions API requires Actions enabled; if that policy fails, disable Actions again. Keep default workflow permission read and the main-only Pages environment.
5. Dispatch `pages.yml` on main with the exact `source_commit` and `build_id`. Record the returned run URL and monitor that exact run; an immediately empty run list does not mean dispatch failed. Wait for the known run to finish before disabling Actions or making another push; both main-tip checks must match its deployment commit. The uploader's exact artifact ID must become visible for this run/head before settlement and same-run deployment. Never substitute an older run's artifact. The [visibility recovery record](../quality/pages-artifact-readiness-2026-12-02.md) describes the bounded check and its REST/Twirp limitation.
6. Disable Actions again and verify the real HTTPS app. Record actual results separately from full-release gates. Do not claim a device, cold-process or source-rule pass from a deployment success.
