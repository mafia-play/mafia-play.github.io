# Mafia Play engineering instructions

Read docs/approved-decisions.md and docs/implementation-plan.md before changes.

For the 2026-12-01 handoff, read START_HERE.fa.md and handoff/REMAINING_WORK.fa.md first. Use CODEX_CONTINUE_PROMPT.fa.md for the complete continuation brief. Historical evidence keeps its original date and scope; do not treat an old count or limitation as current without checking the code.

The selected destination is the existing public repository mafia-play/mafia-play.github.io, with https://mafia-play.github.io/ as the intended release URL. Do not create another organization or repository. Inspect current refs and access before integration. Display branding is implemented as Mafia Play and the Persian UI name “مافیابازی”. Preserve database names, encryption AAD, backup contracts, storage keys and stable identifiers. Documentation changes do not authorize deployment.

- Full-release acceptance is incomplete. The owner authorized the live site on mafia-play.github.io, then requested language for real use and verified updates. Follow docs/public-test-release.md: no general test banner, accurate scenario support and no invented acceptance results.
- Run builds/tests locally, with no build/test CI. The owner permits only manual free Pages deployment for that public test or an accepted full release, without paid runners or spending changes. Keep the Pages source from publishing development pushes directly. No push-triggered workflow is allowed.
- Runtime is static HTML/CSS/JavaScript only. No backend, cloud database, account, paid API, analytics, CDN, remote font or mandatory network dependency.
- All game state is browser-local. Never add real player data, dealt roles, keys, tokens or secrets to source or fixtures.
- Domain rules are pure TypeScript and versioned data. Never infer missing scenario rules or claim automation for untested content.
- Read the engine and storage contracts before their implementations. Change a contract deliberately and keep tests/adapters in agreement.
- Imported files are untrusted bounded data. No executable script, eval, dynamic module, remote schema or active markup from an import.
- Save complete accepted commands atomically with expected revisions. Storage failure is visible; tab notifications are not a concurrency guarantee.
- Maintain Persian RTL and English LTR, keyboard use, non-color status cues and reduced-motion behavior.
- Keep tests meaningful: independent rule expectations, corruption recovery, adversarial import, stale writer and privacy projection tests.
- Record actual test evidence and unresolved work in quality/ and docs/progress.md. A successful build is not an offline, security or human usability certification.
- Root owns integration/package files/UI. Domain and storage owners keep changes in their assigned directories until coordinated.
- Preserve the research baseline and provenance. Source metadata alone never proves an entire rulebook was read.
- Write engineering, architecture, handoff, status and test documentation in English. Keep existing filenames and stable references. Preserve an original UI label or source quotation in another language only when it is needed as evidence, with English context. Product interfaces remain Persian and English.
- Keep all project files inside the project folder. Its `package.json` and `.git` belong at the root, with no nested checkout. Put private research, downloaded sources, browser exports, backups, QA packets, scratch scripts and temporary files in ignored `.local-work/` subdirectories. Configure project tools to write there; immediately relocate any project download a browser saves elsewhere. Do not move unrelated shared tool installations or caches. Preserve historical source paths and hashes as provenance, with current locations recorded separately.
- Work on main only and preserve existing history. The root integrator creates and pushes completed changes using only the user's identity, with no coauthor line. Do not create branches, force-push, rebase or amend existing commits.

User approval on 2026-11-23 authorizes specification completion and implementation. Reapproval is only needed for a change to product scope, cost, primary architecture or final commitments.
