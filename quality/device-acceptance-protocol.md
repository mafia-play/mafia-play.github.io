# Release acceptance on real devices

This is a procedure, not a test result. Keep each row pending until its recorded run has passed. Use synthetic players and a separate test workspace. The owner-approved public test is now available at [mafia-play.github.io](https://mafia-play.github.io/), from source `048cbf5`, build `967d0338fd4ead6b9e30`. Friends can use this HTTPS origin without arranging another host. [Live in-app-browser checks](public-test-release-2026-12-02.md) are separate from the pending device and human rows below.

## Record the tested build

Record the source commit, offline build ID, date, device model, operating system, browser/version and whether the app was installed. Save failures and screenshots with the step that produced them. A later code change needs a rerun of the affected cases.

Use the published HTTPS origin or serve the frozen production `dist/` output on the same secure local origin throughout a run. HTTPS or localhost is required for service workers and encryption APIs. A phone's plain HTTP connection to a computer's LAN address does not establish an offline-ready or encryption-capable test. Record the actual secure origin used; do not bypass certificate warnings. Data from localhost or another browser does not automatically appear at the public origin; use Backup and Restore when moving a test game.

## Required device runs

Run on a real Android device with Chrome and a real iOS device with Safari. Record desktop Chromium and the other desktop browsers selected for release separately. An emulated viewport or another tab in the existing browser process is different evidence.

1. Prepare the essential offline files while online. Close every app tab. Open a fresh tab and verify the expected build ID and offline status.
2. Create a test workspace, a four-player custom game and a group. Deal once, reveal one role privately, hide it and refresh. Check that the same player retains the same role.
3. Reveal a role again. Switch apps, lock/unlock the device, rotate it and use browser back/forward where available. On return, the private card must be covered before another reveal. Check a granted ability after an ownership change too.
4. Complete a synthetic night and a configured staged vote. Check eligibility, abstention, threshold, ties, private preview and the separate public announcement. A private result must remain private until the relevant disclosure.
5. Schedule a deferred effect, transfer an item remainder and transfer a used ability at an allowed intake point. Refresh, continue and verify the original deferred source, unchanged resource history and retained consumed/revoked entries.
6. Open the same workspace in two tabs. Submit competing changes from the same revision. Exactly one may commit. The other must show a conflict without overwriting the accepted game or losing the entered reason/note.
7. Export a plain backup, an encrypted backup and a compressed encrypted backup. Try a wrong phrase and a corrupted file. Existing workspaces must remain unchanged. Restore a valid file into a new encrypted workspace, close/reopen it and replay the full game history.
8. Finish and correct a result with a private reason. Verify the effective statistics and public winner fields. The previous result must remain in the journal and the reason must remain private.
9. Terminate the browser process, disable network access and reopen the same installed app or origin. Test Games, Scenarios, Builder, Learn, Settings, game replay and file export/restore. Record whether the process was actually terminated. Repeat across a device restart.
10. Interrupt an update before all essential files arrive. The old complete build must remain usable, and the incomplete build must not be reported as ready. Reconnect, complete the update, close all app tabs and verify activation.
11. Exercise low-storage/quota failure using the browser/device's supported controls. A failed save must be visible and must not leave a partially committed game. Preserve a backup before any deliberate storage removal. Test reset only in the disposable test installation and confirm its scope.
12. Test touch targets, keyboard focus, screen-reader names, safe-area insets, orientation, mixed Persian/English names, both interface languages, all themes and enlarged text. Record defects beyond token contrast results.

Use separate games for 4, 7, 10, 13, 15, 20, 30, 50 and 100 synthetic players. Record load, selection, preview, commit, replay and backup durations, freezes and memory failures. Only test compositions permitted by the selected custom fixture; these sizes are performance cases, not rules for a named scenario.

## Human moderation sessions

Prepare one complete versioned scenario guide and fixture before the sessions. An experienced moderator should run a full game and independently check choices, resolution explanations, corrections, disclosure and recovery against that guide. A new moderator should attempt setup and the guided workflow without developer coaching, then locate help and recover from an ordinary error. Record task outcomes, observed mistakes, help needed and changes to repeat. Do not record real dealt roles or participant contact details in the repository.

Source-rule review, scenario version commitments and redistribution permissions remain separate requirements. Neither a successful user session nor a device pass establishes a commercial scenario's missing rules.

## Results to return

| Run                   | Build/commit | Device/browser | Cases completed | Result  | Evidence or failure |
| --------------------- | ------------ | -------------- | --------------- | ------- | ------------------- |
| Android               | Pending      | Pending        | Pending         | Pending | Pending             |
| iOS                   | Pending      | Pending        | Pending         | Pending | Pending             |
| Desktop matrix        | Pending      | Pending        | Pending         | Pending | Pending             |
| Experienced moderator | Pending      | Not applicable | Pending         | Pending | Pending             |
| New moderator         | Pending      | Not applicable | Pending         | Pending | Pending             |

Keep release gates unchanged until the results have been reviewed against their declared scope. This procedure does not grant permission to publish an incomplete build.
