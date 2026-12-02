# UI cleanup and role artwork completion

Date: 2026-11-23.

## Result and scope

Starting from `d571d68e7a8740b748c25a33a7c6d0aa78f6f052`, this pass removed test-facing labels and entries from normal flows and expanded the vector role artwork to 128 designs. Three independent reviewers covered cleanup, artwork and readiness. The fresh static build was inspected in a browser. No public deployment occurred.

This was not engine or scenario-rule certification. Dadestan and other research status, contracts, storage and Backup formats were preserved. Blockers are recorded in `quality/launch-readiness-audit-2026-11-23.md` and `docs/open-issues.md`.

## Interface cleanup

- Preview and internal-test labels were removed from the shell and normal copy. The page and PWA used the historical display name Miz Mafia.
- Workshop was removed from new-game scenario selection, the public catalog and Builder/Learning shortcuts. Its old definition remains for existing games, drafts and engineering tests; no user game is automatically deleted or converted.
- Practical Learning content, the glossary, Backup guidance and source-validity explanations remain. Empty, unknown or not-yet-extracted summaries were removed from card summaries; complete source uncertainty remains in role details.
- Builder validation uses clearer copy. Codes and field paths are in collapsed technical validation details.
- New Builder drafts default to manual resolution. The incomplete-automation warning appears only after automation is selected; existing draft modes are unchanged.
- Known QA browser data was cleaned up. The old collection of 4 games and 1 group was backed up before deletion. Temporary games and drafts were removed at the end. Home then had 0 games, 0 groups and 0 custom scenarios. Opening Builder created the normal new template, without a personal example in Library.

No general deletion based on a name containing test was implemented. Reset was used only in the identified QA environment. Browser-local data is not part of the static bundle.

## Custom artwork and its use

The 128 vectors consist of 24 earlier designs and 104 new ones. All 199 current research role/edition rows map to known artwork, with no neutral fallback. This does not mean 199 unique roles or verified mechanics.

Explicit normalized-name mapping keeps Judge distinct from Prosecutor, Inspector from Detective, and Doctor from Watson, Lecter, Pascal and Bridget. Panahban, protector, guard and Mafia protector remain distinct. Shahnameh, ONUW and all 9 Dadestan identities have mappings. Team badges use shape as well as color. An edition border is a visual marker, not a unique ID or rules certificate.

Artwork is connected to Library, the roster, private cards, printing, the private table and ability tools. Builder offers search across all 128 designs in Persian and English. The full set renders only while the picker is open. Explicit `art:<id>` uses application IDs rather than arbitrary code, URLs or SVG. Opening and cancelling preserves the old ID.

Contact sheets were inspected at 72px and 28px. Assets are local, add no runtime dependency and do not copy another publisher's artwork. See `docs/icon-system.md` and `docs/asset-provenance.md`.

## Final automated evidence

| Check                | Recorded result                                                                                | Limit                                                 |
| -------------------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Vitest               | 422 tests passed in 41 files, zero failures/skips                                              | The tested cases do not certify the remaining rules.  |
| TypeScript and build | Passed for the final runtime                                                                   | The main chunk still produced a size warning.         |
| Offline assets       | 40 files, 2,255,873 bytes, hashes valid                                                        | This is not device acceptance.                        |
| Theme contrast       | 300/300 token pairs passed; minimum text ratio 5.041:1                                         | Opaque token calculation, not full WCAG conformance.  |
| Private table art    | Zero role glyphs while hidden; authorized reveal/hide works                                    | No physical-device screenshot or task-switcher claim. |
| Catalog and picker   | All 199 rows map; distinctions, malicious/unknown IDs, explicit choice and cancellation tested | Artwork does not verify scenario rules.               |

Reports: `quality/test-runs/launch-vitest.json`, `launch-vitest.log`, `launch-build.log`, `launch-assets.log` and `launch-themes.log`.

Build: `9c0ea87c6c31bb35a13a`. Its JS entry is 728,876 bytes and retains the chunk-size warning. Total bundle size increased by 18,838 bytes from the preceding checkpoint; no reduction or speed gain is claimed.

## Browser observations

Managed Chrome loaded `assets/index-DahFg1_a.js` from that same build.

1. A custom ten-player game opened directly in the moderator view. `.role-glyph` count was 0 before authorized reveal, 10 after reveal and 0 after hiding.
2. The private card had 0/1/0 glyphs across hidden/shown/hidden states. The public tab showed ten players with no images or DOM role/team attributes.
3. Library initially rendered 24 cards and showed the 9 Dadestan designs. A Simorgh artwork choice survived reload; opening, searching and cancelling did not change it.
4. At CSS iframe widths 320 and 390, content width equaled scrollWidth. At 320 the picker was 265px wide with two columns; 390 in English/light also had no horizontal overflow. These are desktop Chrome frames, not real Android/iPhone devices.
5. Escape and cancel returned focus to the picker trigger. A native search input may consume the first Escape to clear its text; the next closes the picker. This does not certify every focus flow.
6. After QA cleanup, a fresh Builder draft showed manual resolution without an incomplete-automation warning. Home was empty. Persian/dark settings were restored.

## Preview host stopped

After cache readiness, `sites-preview stop` stopped the host. A direct HTTP request returned `Connection refused`. Reload in the prepared profile loaded the final entry. Local Library routing showed the 9 Dadestan images; language, theme and the Builder's 128-art picker worked, with one Simorgh search result.

The host was restarted at the same URL. This verifies a prepared profile with its origin unavailable, not a cold browser process, airplane mode, cache deletion, Safari or the full offline matrix. The temporary responsive wrapper was removed from `dist/` before packaging.

## Release status

The release manifest's test/build references were updated without marking every capability or partial scenario passed. `check:release` returned `PUBLIC RELEASE BLOCKED` with exit code 1; see `quality/test-runs/launch-release-gate.log`. Visual and static work does not replace protection/block interactions, multistage voting, edition commitments or actual device/moderator acceptance.

No external repository, GitHub Pages address or public deployment was created or changed during this pass. Source, static output and progress records were updated in the same project continuation.
