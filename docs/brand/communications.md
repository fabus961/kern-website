[Brand guidelines](README.md)

# Communications and press copy

## Profile

**Kern — Trace the logic. Test the change.**

Kern is an open-source, typed dataflow language. A JSON graph connects inputs, named calculations and outputs. Kern checks types before execution. People and AI agents can edit one rule, see which outputs may change and run tests in the same file.

Use the [approved translations](voice.md) for localized pages. [Download the logo and brand kit](https://kern-artificial.dev/en/brand/). Lead with the full name and describe independent extensions as “for Kern”.

## Press example

**A single comparison decides whether 50 MB travels in one part or five.**

In Kern’s upload example a file of exactly 50 MB goes in one piece. At 51 MB the planner calculates six chunks. Make the comparison inclusive and the first case changes to five parts. A built-in test exposes the mistake. Readers can try the edit in the [playground](https://kern-artificial.dev/en/#patch) or inspect the [source](https://github.com/fabus961/kern/blob/main/examples/upload.kern.json).

The [editor](https://kern-artificial.dev/editor.html?lang=en) runs locally and is also available as a standalone HTML file. The [npm package](https://www.npmjs.com/package/kern-graph) includes the command line and JavaScript API. Host integrations can use separately authorized services.

## Short post

> Which operator changes an upload at exactly 50 MB? Switch the rule from “over” to “at least” in Kern and see the failing test. Try the example in your browser at [kern-artificial.dev](https://kern-artificial.dev/en/#patch).

## Technical announcements

Identify the version, affected users, behavior before and after the change, how to verify it, migration and rollback. Link the tag, changelog and installation steps. Use the actual release date only after the package is available.

> The upload example now tests 50.25 MB. A proposal that raises the threshold to 50.5 MB would keep that file in one piece. The new case expects six parts and rejects the proposal. Existing local files keep their own tests.

## Live demonstration

1. Show 50 MB and ask how many parts the program should produce.
2. Enter 51 MB. Open the trace and locate `chunked`.
3. Preview the inclusive comparison. Show the failed equality test and unchanged original.
4. Try an equivalent expression with swapped operands. Check both outputs.
5. Explain what happens when an expectation is missing. Use the historical 50.25 MB counterexample and the [research review](https://github.com/fabus961/kern/blob/main/docs/decisions/research-review.md).

Keep a local HTML copy and a static image with legible labels for offline presentations. Never use participant material, private graphs or service credentials in demos.

## Measurement and contribution

The pilot tested one model. For four edits, both approaches succeeded three times. Report 409 tokens for JavaScript and 983 for Kern with a preselected slice. Include search cost separately when measured. Never present synthetic decisions as observations from users. Link [current limitations](https://github.com/fabus961/kern/blob/main/docs/decisions/research-status.md) alongside positive results. For a contribution, request a minimal synthetic example with an independent expected output and point to [contributing](https://github.com/fabus961/kern/blob/main/CONTRIBUTING.md).
