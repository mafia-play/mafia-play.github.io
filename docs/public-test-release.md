# Owner-approved public test

On 2026-12-01, after receiving the frozen internal acceptance packet and its remaining device requirements, the owner instructed: "Launch on github.io and I'll share the link so my friends use it, not sure what they have".

This authorizes a public test at `https://mafia-play.github.io/` before the unfinished full-release acceptance matrix is complete. It supersedes the earlier prohibition on early public testing for this deployment. The project goal remains a complete product. No scenario, device study or release gate becomes passed through this permission, and scope is not silently reduced.

## Deployment boundary

Publish locally built, checked static files from the existing repository on main. Keep package.json at the repository root. Create no branch, repository, backend, account system or alternate host. Use only a manually dispatched Pages deployment on a standard free runner. No build/test CI, dependency installation, paid runner, cache workflow or spending change is authorized.

The deployment must check its exact file set and hashes, offline build ID, reviewed source ancestry and allowed deployment/documentation changes. Upload only the prepared site directory, including `.nojekyll`, with one-day artifact retention. Deploy that same run's Pages artifact. Source pushes must not trigger deployment. One-day artifact retention does not expire the published site.

The interface identifies the public test. Research support limits and manual-rule boundaries remain visible. `quality/release-manifest.json` stays an incomplete full-release record, and `npm run check:release` must continue refusing full-release status until its actual conditions pass. Public-test deployment evidence is recorded separately.

Verify the real HTTPS origin after deployment: root startup, assets, hash navigation/refresh, scoped offline preparation, Worker/replay, privacy and Backup/Restore. Keep Android/iOS, actual cold process/device restart, accessibility, performance and moderator/novice studies pending until performed. Friends may report the device/browser versions they actually used when returning observations.

Data at localhost or another origin does not automatically appear on GitHub Pages. Existing users should export Backup from their old origin and restore into a new workspace at the published site. No private workspace, dealt roles, passphrase or browser backup belongs in the public artifact.
