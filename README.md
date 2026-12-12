# Mafia Play

I am building Mafia Play (مافیابازی) to run an in-person Mafia game from role allocation to the final result. I want the moderator to keep games, rules and backups on their own device. The application uses React, TypeScript and IndexedDB, with Persian and English interfaces and a static build for offline use after preparation.

Use Mafia Play at [mafia-play.github.io](https://mafia-play.github.io/). Prepare the players and roles, follow your chosen rules and keep the session on your own device. Development continues in [mafia-play/mafia-play.github.io](https://github.com/mafia-play/mafia-play.github.io).

Each scenario keeps its version and sources. Check its listed support before a session; manual moderation and automatic resolution have different scopes. The [verification records](quality/interface-redesign-live-2026-12-12.md), `handoff/REMAINING_WORK.fa.md` and `docs/open-issues.md` record unfinished acceptance and rule research.

For a regular group, open Groups and paste one name per line. Choose Save and choose scenario, or Set up game on an existing group. Setup keeps the roster in its own draft and shows presets matching its size. Names in a saved group and previous games stay unchanged. The interface bundles Vazirmatn for Persian and Nunito Sans for English, including their offline files and license notices.

In Scenarios, For a game shows the seven bundled definitions and your personal rules. Set up a game carries that exact choice into setup. If an earlier draft exists, choose whether to use the new scenario with the same names or continue the draft. Rule research holds the other dossiers and their remaining evidence needs. Guides have search and a section index for finding a power during play.

In setup, choose the scenario in step 1, review role counts and abilities in step 2, and check names in step 3. Step 4 offers I choose each player's role beside Random and In seat order. Each role brings its own abilities. Create saves the deal with cards covered; reveal privately and start play separately. The Learn section explains the same steps offline.

To change a role's abilities, use Edit roles and abilities in step 2. Save and use in setup returns your personal rules to the same setup with its players and card counts. Back to setup keeps unfinished edits for Resume. Review earlier player-role choices after changing the rules version, then confirm them explicitly before creating the game.

Collection passwords are optional. An encrypted Backup file has its own file passphrase. Use Restore from a backup file on the welcome screen to check and restore it into a separate collection, then explicitly open that collection. Existing collections stay separate; a forgotten encryption passphrase cannot be recovered.

The [current TODO list](docs/TODO.md) separates product gaps, research and all 30 feature acceptance rows. The [numbered question register](docs/open-questions-2026-12-02.md) retains 159 incomplete raw-history questions and their evidence needs; 158 remain in active discovery after retiring Coolly.

The archive was imported as a new history because the destination repository had no refs. Its original recorded commit remains in `handoff/ORIGIN.json` as provenance. Start with [START_HERE.fa.md](START_HERE.fa.md) and [CODEX_CONTINUE_PROMPT.fa.md](CODEX_CONTINUE_PROMPT.fa.md); engineering and handoff documentation is in English despite the retained historical filenames.

The published source checkpoint is `7668144`, with 1,923 tests in 139 files, TypeScript/build, 57 essential hashes, 300 contrast checks and Pages paths passing locally. I gave the game room its own table illustration and made scenario editions easier to compare, with complete summaries and visible preset sizes. [The live receipt](quality/interface-redesign-live-2026-12-12.md) records the exact build and preserved data. [Local evidence](quality/interface-redesign-local-2026-12-12.md) covers enlarged Persian/English layouts, appearance choices, encrypted restore and replay with the preview host stopped. Physical devices, other editions and full-release acceptance remain open. [Progress](docs/progress.md) preserves earlier checkpoints.

## Run locally

Use Node 24 LTS for local development and verification. GitHub CI is not used. The folder containing this file and `package.json` is the repository root.

Keep project files inside this folder. I keep private research, downloaded sources, backups, QA output and scratch scripts under ignored `.local-work/`, separate from the source and published site. Vitest writes temporary fixtures to `.local-work/tmp/`. Other local tools should use that temporary directory too. Move any project export saved by a browser into `.local-work/downloads/` immediately. The [folder consolidation record](quality/project-files-2026-12-02.md) maps the earlier layout without changing historical source hashes.

GitHub Actions is disabled again after the successful manual Pages run. `.github/workflows/pages.yml` only accepts an explicit dispatch for a reviewed static artifact; source pushes do not deploy. Before pushing, run `npm run check:pages-source` and inspect Actions and workflow triggers. Builds and tests stay local. Only free Pages deployment is permitted for an approved live update or an accepted full release. The hosting address is the domain root, not a project subdirectory.

```sh
npm ci
npm run dev
```

For verification and a preview of the static output:

```sh
npm run typecheck
npm test
npm run build
npm run check:assets
npm run check:themes
npm run check:pages-paths
npm run preview
```

`dist/` is the site artifact. Users of that build do not need Node, an account or a server process. Local testing needs HTTP; opening an HTML file directly does not test the PWA. Fonts, icons, workers and required assets are bundled locally. `npm run check:release` checks the release evidence and does not publish anything. It is expected to refuse an incomplete release.

## Games and rules

Games, groups, favorite compositions, scenario versions and history stay in the selected browser profile. Existing games keep their own ruleset snapshot when the catalog changes. Imported scenario files contain bounded data, never executable rules or scripts.

The raw research catalog retains 30 scenario records and 202 role/version records, with 29 research entries in active discovery after retiring the unidentified Coolly lead. Research entries are not certified automatic scenarios. Seven bundled profiles support manual moderation: Plotkin, Looney, Russian, Classic ten-player, two six-player Jester variants and Dadsetan ten-player. Their role powers, exact presets, selected table choices and bilingual guides stay with each saved game. Looney's 7-to-13 dealt-player restriction is the app's scope, not a resolved publisher headcount. Two distinct One Night guides use physical cards, including three center cards; app dealing and automatic swaps are not supplied. The Rofagha Capo role/day-one reference is not a complete game profile. Personal definitions and Custom composition remain available. Sources, 206 source records and stable questions are in `research/`; engine, storage, worker and statistics contracts are in `docs/`.

The Russian Mafia profile adds two plain roles and exact one-third Mafia presets for 6, 9 or 12 players. It has one opening recognition, then discussion and voting without night kills. Its guide separates source rules from the voting conventions the table must agree on and the general-site victory clause selected for this app profile. A nonplaying recorder handles the app's private roster; the source's physical version can use a playing facilitator. Custom decks need their own ratio review.

Read the seven guides for manual moderation, the two One Night guides for physical cards and the Capo role reference in Learn, or open a manual profile in Scenarios. The Capo reference follows the Rofagha source for roles and day one; its missing full-game rules are listed before play. The One Night base-role guide includes surviving Tanner outcomes and Hunter examples with original and copied Tanners. An existing game keeps its own guide with its rules; a library update does not replace that text. When making a personal version, edit its guide alongside the roles and rules in Builder.

## Keep a backup

Export an independent backup before moving browsers, devices or hosts. Data belongs to the browser origin, and the operational database name also depends on the base path. Games from localhost or an older host do not appear automatically on the final domain. Import first stages and validates a backup, then restores it into a new workspace.

Optional workspace encryption keeps the key in active memory. A plain workspace is a way to organize games, not a separate user account. Browser eviction, profile deletion and a forgotten encryption passphrase cannot be repaired by a server backup. No central server copy exists.

The visible brand does not change `mafia-platform:` database names, `mafia-platform-local` encryption identifiers, existing preference keys, backup contracts or the installed PWA identity. A compatibility change needs an explicit migration and recovery tests.

The encrypted fixture in `tests/fixtures/` contains synthetic test data. Its documented passphrase is a test constant. It is not part of the site build.

The user approved MIT for the project code and original artwork on 2026-12-01. See `LICENSE` and [asset provenance](docs/asset-provenance.md). Third-party fonts/dependencies keep their own notices, and research sources retain their separate rights. The build generates the original dependency notices into ignored `public/licenses/`. The reviewed deployment snapshot includes those notices unchanged.
