# Exact byte counting during Backup preparation

Local implementation evidence, 2026-12-30. These measurements describe Node 24 preparation work. They do not certify browser responsiveness, physical devices or full-release acceptance.

## Change

`src/storage/json.ts` previously allocated a `TextEncoder` byte array whenever a JSON traversal counted a property name or string. A large journal repeats those counts during parsing, record validation, restore revalidation and Worker preparation.

`byteLength` now searches for any code unit outside U+0000 through U+007F. If none exists, `text.length` is the exact UTF-8 byte count. Every other string follows the original native `TextEncoder` path. The regular expression has no anchors or stateful flags. Final U+2028/U+2029 line separators and isolated surrogates therefore keep the native path.

The byte, node, depth and record limits are unchanged. Every existing validator, prototype/accessor check, authentication step and replay check still runs. Text normalization, serialized content, encryption operations and Backup envelope formats keep their existing behavior.

## Input and method

The same synthetic plain gzip v2 file was used before and after the tracked change: 2,533,819 bytes, SHA-256 `131cf0852e3a370a14a84b76d8ed5a160a69639a08a2a3d010777e9839bba52e`. It contains one finished game with 100 players, 500 ability resources and 335 events. It uses TEST_ONLY identities and no real player data.

The probe ran the real parser with the application's document/event validators, the exact function used for restore revalidation, and the shared replay preparation through the real EngineClient's first dispatch. A controlled port then aborted. The probe accepted no import token, restored no collection and ran no replay engine on the main thread.

Both observations used Node 24.24.0, Vite SSR, a 5 ms timer probe and Node CPU sampling. The production modules were loaded without source transformation. Wrappers timed native parsing/cloning and application callbacks. Each column is one observed pass in a shared environment, without a warmup or a repeatability claim.

| Preparation stage                       | Before, ms | After, ms | Before maximum timer lateness, ms | After maximum timer lateness, ms |
| --------------------------------------- | ---------: | --------: | --------------------------------: | -------------------------------: |
| Actual parse with app validation        |   6,637.90 |  2,440.76 |                          6,426.13 |                         2,198.69 |
| Restore-equivalent revalidation         |   4,744.13 |  1,584.66 |                          4,739.26 |                         1,581.27 |
| Replay preparation until first dispatch |   3,086.85 |    979.45 |                          3,084.08 |                           974.53 |

The original 14,606.31 ms CPU sample contained 7,289.15 ms in `TextEncoder.encode` and 1,564.70 ms in its native UTF-8 encoding routine. Native `JSON.parse` took 90.94 ms by the wrapper; the two structured clones took 417.92 ms. This identified repeated byte-array allocation as a useful target before considering a broader parsing or scheduling change.

All 335 event callbacks still ran during each validation pass. Their observed total decreased from 2,046.78 to 1,084.95 ms during parsing, and from 1,975.23 to 1,002.43 ms during revalidation. No callback was omitted.

Private raw evidence is retained inside `.local-work/todo-completion-2026-12-30/performance/preparation-profile/`: `preparation-profile.json`, `current-grouped-cpu.json`, `preparation.cpuprofile` and `preparation-profile-tracked-ascii.json`. The tracked implementation was measured separately from the earlier private candidate.

## Verification and limits

`tests/storage/json-byte-length.test.ts` checks every ASCII code unit, explicit multibyte examples, a deterministic 20,000-string UTF-16 corpus against native `TextEncoder`, exact one-MiB acceptance/refusal boundaries, final line separators, property-name byte budgets and serialized JSON ceilings. The corpus includes malformed surrogate sequences without replacing the native encoder's behavior.

The focused command covering the new sizing tests, Backup budgets, compressed and ordinary Backups, EngineClient and bounded replay passed 92 tests across 6 files. TypeScript passed. The runtime change is limited to byte counting.

The integrator separately passed all 137 storage/replay tests in thirteen files and the complete 2,251-test suite in 169 files, with no failed or pending tests. An independent reviewer compared 196,608 UTF-16 boundary cases with native encoding and checked getter safety and unchanged budgets without finding a defect. TypeScript and scoped formatting also passed. Final-build browser checks and publication remain separate steps.

The after measurement still includes a 2.20-second Node timer delay. It is an improvement in these observed preparation stages, not a responsiveness guarantee. Browser bridge timeouts are not precise renderer-stall measurements. Root's actual browser restore/replay checks, physical Android/iPhone runs and human acceptance remain separate evidence. A single expensive record and whole-file native parsing/cloning can still require further work if browser measurements demonstrate a remaining problem.
