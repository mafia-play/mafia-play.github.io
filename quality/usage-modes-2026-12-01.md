# Usage mode verification, 2026-12-01

Quick, Beginner and Expert now share the existing game model through a saved display preference, explicit setup steps and derived guidance. Seven lobby entry points lead to moderation, distribution, Builder, public display or learning. The [contract](../docs/usage-modes.md) records mode semantics, route/draft identities and compatibility limits.

## Source and automated checks

The completed mode files were frozen separately from concurrent composition and research work. A plain source copy of `2a11eaf` plus the 16 mode files was built outside Git; no branch, checkout, history rewrite or other agent's working files were changed. The mode sources in that copy were compared with the files staged for this change.

On Node 24.23.0, 1089 tests in 86 files passed, including 38 new mode tests. Tests exercise actual identical create/allocation/start/ruling/announcement/advance/finish commands, events, final states and full replay across all three modes. They also cover legacy/invalid preference loads, persistence failures, current ownership and use counts, configured voter eligibility, manual fallback, separate victory review choices, no state mutation, pinned guide sources and safe links, covered cards, route identity, distributor/favorite/copy precedence, source-preset choices and retained legacy drafts.

Review found and fixed three integration issues: voting guidance initially led to an invalid manual-resolution path; a distributor query could override a favorite's mode; and opaque copy/favorite/task IDs could share a React route key. The new distributor draft uses `draft.task.setup.distributor` and never reads the legacy `draft.setup.distributor` copy draft. Existing copy/favorite key aliases remain a separate compatibility limit, as stated in the contract.

Typecheck, production build and asset hashes passed. Build `fdceaa2c0f64651e9bb4` contains 44 essential local files and 4,180,528 bytes. Shared setup code moved into the common bundle, so the file count differs from the preceding build. The existing large-chunk warning remains. These results are not real-device performance or accessibility certification.

## In-session Chromium

A delayed public test window was found holding the earlier worker active. It was closed, the browser inventory showed no remaining tabs, and reopening activated entry script `index-Dw8nWrqG.js`. This finding also corrected the earlier checkpoint report's claim that every client had closed; its successful fresh-tab offline result remains valid within that narrower scope.

The lobby showed all seven entries. Quick setup recovered the existing synthetic draft, displayed only the selected step and disabled creation in its first two steps. The review displayed the exact saved rules version, four-player total and ordered dealing method. Explicit creation made a new synthetic game; it did not start or reveal a card.

Switching to Beginner opened the game's frozen rules guide. Opening private cards showed the neutral cover and a separate Reveal control. Switching to Expert and opening history still showed exactly two events, creation and allocation. Explicit Start game produced event three and Beginner's manual-phase guidance. Its Open game controls action moved keyboard focus to the existing phase controls without submitting a command.

At a 390 by 844 CSS viewport, Persian RTL text, the mode picker and existing controls rendered without horizontal document overflow: both measured document widths were 375 pixels after scrollbar space. Arrow keys changed the native mode select and restored Beginner. This was an emulated viewport and native-control check, not an Android, iOS or screen-reader run. The viewport and interface language were restored afterward.

Settings reported all 44 essential files ready. The sole listed app tab was closed and the tab inventory was empty. The preview server was stopped; an independent HTTP request failed. A new tab opened the saved game's route from cache, retained Beginner, loaded the correct active phase and opened its frozen rules guide offline. The browser process itself remained running. Expert was restored after the check, and all test tabs and the owned server were closed.

## Remaining acceptance

Real devices, process termination/restart, interrupted update, storage eviction/quota, screen-reader work and experienced/new moderator sessions remain pending under [the acceptance procedure](device-acceptance-protocol.md). Composed definitions and source-backed catalog commitments are separate work. No feature acceptance status or publication gate was promoted by this run. GitHub Actions remains disabled; no public site was deployed.
