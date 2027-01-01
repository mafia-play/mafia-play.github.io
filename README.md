# Mafia Play

I am building Mafia Play (مافیابازی) to run an in-person Mafia game from role allocation to the final result. I want the moderator to keep games, rules and backups on their own device. The application uses React, TypeScript and IndexedDB, with Persian and English interfaces and a static build for offline use after preparation.

Use Mafia Play at [mafia-play.github.io](https://mafia-play.github.io/). Prepare the players and roles, follow your chosen rules and keep the session on your own device. Development continues in [mafia-play/mafia-play.github.io](https://github.com/mafia-play/mafia-play.github.io).

Each scenario keeps its version and sources. Check its listed support before a session; manual moderation and automatic resolution have different scopes. The [verification records](quality/scenario-completion-live-2026-12-31.md), `handoff/REMAINING_WORK.fa.md` and `docs/open-issues.md` record unfinished acceptance and rule research.

For a regular group, open Groups and paste one name per line. Choose Save and choose scenario, or Set up game on an existing group. Setup keeps the roster in its own draft and shows presets matching its size. Names in a saved group and previous games stay unchanged. The interface bundles Vazirmatn for Persian and Nunito Sans for English, including their offline files and license notices.

In Scenarios, For a game shows the ten bundled manual definitions and your personal rules. Set up a game carries that exact choice into setup. If an earlier draft exists, choose whether to use the new scenario with the same names or continue the draft. Rule research holds the other dossiers and their remaining evidence needs. Guides have search and a section index for finding a power during play.

In setup, choose the scenario in step 1, review role counts and abilities in step 2, and check names in step 3. Step 4 offers I choose each player's role beside Random and In seat order. Each role brings its own abilities. Create saves the deal with cards covered; reveal privately and start play separately. The Learn section explains the same steps offline.

To change a role's abilities, use Edit roles and abilities in step 2. Save and use in setup returns your personal rules to the same setup with its players and card counts. Back to setup keeps unfinished edits for Resume. Review earlier player-role choices after changing the rules version, then confirm them explicitly before creating the game.

Collection passwords are optional. An encrypted Backup file has its own file passphrase. Use Restore from a backup file on the welcome screen to check and restore it into a separate collection, then explicitly open that collection. Existing collections stay separate; a forgotten encryption passphrase cannot be recovered.

The [current TODO list](docs/TODO.md) separates product gaps, research and all 30 feature acceptance rows. The [numbered question register](docs/open-questions-2026-12-02.md) retains 159 incomplete raw-history questions and their evidence needs; 158 remain in active discovery after retiring Coolly.

The archive was imported as a new history because the destination repository had no refs. Its original recorded commit remains in `handoff/ORIGIN.json` as provenance. Start with [START_HERE.fa.md](START_HERE.fa.md) and [CODEX_CONTINUE_PROMPT.fa.md](CODEX_CONTINUE_PROMPT.fa.md); engineering and handoff documentation is in English despite the retained historical filenames.

The current published source is `a31b053`, artifact `45102df`, build `5795360e5b97c15090f0`. I added a separate fifteen-player Looney profile, Masked and Ranger source guides, and a fuller Capo reference. [Local verification](quality/scenario-completion-local-2026-12-31.md) records 2,408 passing tests in 181 files and an actual encrypted three-game export and recovery with the host stopped. [The live receipt](quality/scenario-completion-live-2026-12-31.md) records all 62 HTTPS hashes, retained collections and replay of all three histories before and after reload. Real-device, human and full-release acceptance remain open. [Progress](docs/progress.md) keeps dated evidence.

The December 30 publication used source `5d71013` and build `d6e028799c20336c9c4b`. It added the Representative and Cafe Mafia source guides and fixed large-history recovery and pending-request handling. Its [local verification](quality/todo-completion-local-2026-12-30.md) records 2,251 passing tests and complete 100-player/335-event encrypted recovery with the host stopped. Its [live receipt](quality/todo-completion-live-2026-12-30.md) records all 62 HTTPS hashes, retained collections and full replay before and after reload. The latest update did not repeat that large-history performance case.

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

The research catalog retains 30 scenario records and 202 role/version records, with 29 entries in active discovery after retiring the unidentified Coolly lead. Ten bundled profiles support manual moderation: Plotkin, two Looney profiles, Russian, Classic ten-player, both six-player Jester variants, Dadsetan ten-player and both ten-player Negotiation armor variants. Exact decks, table decisions and bilingual guides stay with each saved game. The original Looney profile keeps its 7-to-13 dealt-player scope. The separate fifteen-player profile deals three Werewolves, one Seer and eleven Villagers, with a nonplaying moderator. Two One Night guides use physical cards, including three center cards; virtual dealing and automatic swaps are not supplied. Personal definitions and Custom composition remain available. The 213 catalog sources and original questions remain in `research/`; contracts are in `docs/`.

The Russian Mafia profile adds two plain roles and exact one-third Mafia presets for 6, 9 or 12 players. It has one opening recognition, then discussion and voting without night kills. Its guide separates source rules from the voting conventions the table must agree on and the general-site victory clause selected for this app profile. A nonplaying recorder handles the app's private roster; the source's physical version can use a playing facilitator. Custom decks need their own ratio review.

Learn offers twenty-three choices: ten manual-profile guides, two physical-card guides and eleven source references. The references cover Capo, Negotiation, Bazpors, Hannibal, Representative, Cafe Mafia, Zodiac, Mythic12, Godfather Nostradamus, Masked and Ranger. Each reference separates known clauses from missing full-game procedures. The One Night base-role guide includes surviving Tanner outcomes and Hunter examples with original and copied Tanners. Saved games retain their own guide when the library changes. Edit the guide alongside roles and rules when making a personal version in Builder.

## Keep a backup

Export an independent backup before moving browsers, devices or hosts. Data belongs to the browser origin, and the operational database name also depends on the base path. Games from localhost or an older host do not appear automatically on the final domain. Import first stages and validates a backup, then restores it into a new workspace.

Optional workspace encryption keeps the key in active memory. A plain workspace is a way to organize games, not a separate user account. Browser eviction, profile deletion and a forgotten encryption passphrase cannot be repaired by a server backup. No central server copy exists.

The visible brand does not change `mafia-platform:` database names, `mafia-platform-local` encryption identifiers, existing preference keys, backup contracts or the installed PWA identity. A compatibility change needs an explicit migration and recovery tests.

The encrypted fixture in `tests/fixtures/` contains synthetic test data. Its documented passphrase is a test constant. It is not part of the site build.

The user approved MIT for the project code and original artwork on 2026-12-01. See `LICENSE` and [asset provenance](docs/asset-provenance.md). Third-party fonts/dependencies keep their own notices, and research sources retain their separate rights. The build generates the original dependency notices into ignored `public/licenses/`. The reviewed deployment snapshot includes those notices unchanged.
