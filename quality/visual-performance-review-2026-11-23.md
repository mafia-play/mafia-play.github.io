# Visual identity, role selection and performance, 2026-11-23

This review continued from internal commit `b39d9eb` and was implemented in the actual project files. Three independent reviewers covered role selection, vector icons and performance. The output remained internal; no public publication occurred and approved product scope was not reduced.

## UI changes

- The new default palette uses burgundy, ink and muted gold. Previously saved user colors are preserved; burgundy is also selectable in settings. Header light/dark/automatic selection remains.
- Home has illustrated cards and a city-line view. The main symbol and installation icons use the same identity.
- 24 original role-family vector illustrations were created. The full mapping and role/edition boundaries are in `docs/icon-system.md`. Artwork is not evidence of valid rules or a new executable definition.
- Field-specific hints for game/player/group names, search and Builder were clarified. Primary labels were retained.
- Role selection has increment/decrement buttons, direct numeric input, existing role text, team indicators and remaining/excess card counts. More than four roles enables search and team/selected filters.
- Presets remain visible. Changing scenario applies a matching-player-count preset when available and preserves names/identifiers; no match does not delete names. Editing a preset activates custom mode.
- Numeric input may be temporarily empty or incomplete while typing; only valid integers update the roster. Blur or Enter/Escape restores a valid value.
- The catalog initially renders 24 cards and expands through Show more. Search runs across the entire dataset before limiting rendered cards.

## Performance and independence

After a document changes, that document is read back from the authoritative repository. Reading all four collections remains for initial opening or full workspace refresh. Each session's independent queue controls refresh ordering and vault changes. Revision comparison, validation, decryption, deletion and error contracts did not change.

In a defined experiment with one hundred twelve-player games, post-save reading fell from eight lists and two hundred document validations to at most two reads and two validations. Measured Node/fake-indexeddb means were 541.99 and 6.53 milliseconds. This excludes the game engine, writes, encryption, real disk and browser rendering and does not establish a whole-site speed multiplier. Method and evidence are in `quality/performance-ui-refresh.md`.

Public-display code loads on demand. All output chunks remain in the offline bundle. Local WOFF2 fonts retain Persian/Latin weights and subsets; fallback WOFF files unnecessary for target modern browsers were removed from offline download. Unsupported browsers use system fonts and are not certified target browsers. The font license remains in output.

Essential files decreased from 2,489,850 to **2,237,035 bytes**, a **10.15%** reduction. File count fell from 44 to 40. After all visual changes, the JavaScript entry was 688,723 bytes, slightly larger than the previous 685,338; offline-package size and initial-load size are different measures.

## Checks performed

| Check                          | Result and evidence limit                                                                                                                                                           |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Final test suite               | 409 tests passed in 39 files; report `identity-vitest.json`.                                                                                                                        |
| TypeScript, build and assets   | Passed; 40 hashed local assets with no external HTML/CSS references.                                                                                                                |
| Colors                         | 300 pairs passed; minimum text-token contrast 5.041:1; not full WCAG certification.                                                                                                 |
| Mobile and intermediate widths | Chrome frame widths 320, 390, 768 and 1000; no horizontal scroll. Increment/decrement controls were at least 44x44 pixels.                                                          |
| Large text                     | Width 320 with 130% text; no horizontal scroll and numeric controls adapted.                                                                                                        |
| Creation and private card      | Seven-player creation, moderator navigation, role reveal/hide and game start passed; the role glyph was absent from the DOM after hiding.                                           |
| Library                        | 24 of 203 initial cards, expanded to 48; searching Dadestan found nine roles at the list's end.                                                                                     |
| Host stopped                   | After cache readiness, the host was stopped and HTTP refusal confirmed; game reload, Pause save, another reload, public display in a fresh tab and catalog/English language worked. |
| Public privacy                 | No RoleGlyph in public display; only public roster and day appeared.                                                                                                                |

Chrome frame checks do not replace physical devices. The host-stopped test used a prepared profile; a fully cold browser process, cache deletion, airplane mode, Safari/iPhone and the complete offline matrix remain separate. Some research text remains in its source language, with that limitation explained in the UI.

Final build for this change: `b5b1f94c4f2ef12be59e`. Sizing was first checked with the same CSS version; final scenario selection, creation flow, card and host-stopped checks were repeated on this final package. The final inspection used Persian/dark/burgundy.

## Remaining work

This change is not evidence of a complete product release. Scenario rules and exact release-edition commitments, Golden tests for each automation, device/Screen Reader checks, actual moderator sessions, storage/restore and offline updates still need to meet the approved final matrix. Public release remained blocked. The research catalog was not turned into an executable engine and no rule was guessed.
