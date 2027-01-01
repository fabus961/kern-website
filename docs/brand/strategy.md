[Brand guidelines](README.md)

# Positioning and evidence

Kern is an open-source, typed dataflow language. A JSON graph connects inputs, calculations and outputs. Each node names a calculation. People and AI agents can propose a focused change, inspect its effects and run embedded tests before accepting it. The CLI, local editor and JavaScript library are three ways to work with the same program.

## Graph and Ledger

Use **Kern** for the language. **Kern Graph** (`kern-graph`) runs typed JSON graphs and checks proposed edits. **Kern Ledger** (`kern-ledger`) records an encrypted history when enabled. The Graph package also includes the `kern ledger` command. The dedicated Ledger package brings a compatible Graph runtime. Keep both versions independently linked. The shared example demonstrates a failed test and its effect on the active rule. The example records no history.

## Tagline

**Trace the logic. Test the change.** The German website uses **Logik verfolgen. Änderungen testen.**

The two sentences describe actions available today. Show the deciding node in the graph and a test at a disputed boundary. The tagline makes no promise that an AI understands intent or that a team saves time.

## Demonstrate one decision

In the [restocking example](https://kern-artificial.dev/en/?example=stock#playground), the shop needs 23 units. The supplier ships cartons of twelve. Rounding up gives two cartons, or 24 units. Change the stock on hand to reach the target and the order drops to zero. In [IT support](https://kern-artificial.dev/en/?example=support#playground), show a number, a boolean and a string in one decision.

In the [upload planner](https://kern-artificial.dev/en/?example=upload#playground), exactly 50 MB goes in one piece. At 51 MB the example plans six chunks. The comparison is strictly greater than 50. Changing it to greater than or equal would split a 50 MB file into five parts. A threshold of 50.5 would mishandle 50.25. These are rules of the [sample program](https://github.com/fabus961/kern/blob/main/examples/upload.kern.json), not requirements for upload services.

| Claim | Demonstration | Qualification |
| --- | --- | --- |
| A patch can be checked | [Patch demo](https://kern-artificial.dev/en/#patch) | Tests cover only the stated expectations. |
| An output can be examined in isolation | [CLI](https://github.com/fabus961/kern/blob/main/docs/users/cli.md) and `slice` | The slice can omit other outputs. Review the complete program before accepting changes. |
| Examples run locally | Playground and downloaded editor with mock responses | A configured Node host can contact real services. |
| Costs can be measured | [Evaluation protocol](https://github.com/fabus961/kern/blob/main/docs/decisions/ADR-004-evaluation.md) | Report model, tasks, denominator, selection and failed attempts. |

When comparing tools, link the [research review](https://github.com/fabus961/kern/blob/main/docs/decisions/research-review.md). In the pilot each method solved three of four edits. JavaScript took 409 total tokens and Kern with a preselected slice took 983. That small experiment cannot establish a general advantage. A human-review benefit still requires actual observations.

Use **Kern** in either language. The file name `core.webp` describes a graphic. Preserve exact spellings in identifiers, including `kern`, `.kbc`, `kern-graph` and KERN 01.

[Voice](voice.md) · [Sample copy](communications.md)
