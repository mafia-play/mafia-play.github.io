# Composition review interaction readiness

The full local continuation run first passed 1,391 of 1,392 tests. The retained-source composition case timed out waiting for its final Use callback. Its focused ten-case file passed, so the failure required checking its asynchronous ordering rather than increasing a timeout.

The background source-availability check can show a changed-version notice while an earlier Use request is still compiling. The hook scheduler directly invoked handlers from that busy render, although the real control was disabled. That Use handler correctly refused the request. A controlled compile promise now reproduces this ordering in the existing case: the changed-source notice appears while Use is disabled, compilation is released, and the test waits for the enabled control before reviewing and using the retained version once.

The engine owner demonstrated the old failure with that controlled ordering, then verified all ten focused cases after the fix. Root independently passed those ten cases and 24 question-reader cases, TypeScript and the final full run of 1,392 tests in 107 files on Node 24.23.0. No product code, timeout or retry policy changed. Initial and final reports remain under ignored `.local-work/review-probes/`. This is test-scheduler evidence, not a browser or human-study pass.
