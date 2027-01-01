[Brand guidelines](README.md)

# Voice and terminology

Write as if you and a colleague were looking at the same failing test. Name the input, the expected result and the observed difference. Give the reader an action they can take.

> Change the file size from 50 to 51 MB. Follow the trace to see why the planner now produces six chunks.

Use active verbs. State who decides. An agent proposes an edit, Kern checks it, a person chooses the requirement and a host authorizes external access. Explain a technical term at the point where it helps. Retain the exact ID or path when reporting an error.

## Approved interface copy

Use each sentence of the tagline on its own line in the hero. Keep both full stops. Use English for GitHub documentation and package materials. German below is reference copy for the localized interface. Address the reader informally in German with lowercase “du”.

| Use | English | German UI |
| --- | --- | --- |
| Tagline | Trace the logic. Test the change. | Logik verfolgen. Änderungen testen. |
| Introduction | Kern is a typed dataflow language. | Kern ist eine typisierte Datenflusssprache. |
| Graph action | Try Graph | Graph ausprobieren |
| Ledger action | View history | Verlauf ansehen |
| Tutorial | Learn Kern | Kern lernen |
| First example | Restocking | Nachbestellung |
| Second example | IT support | IT-Support |
| Code graph | Node | Knoten |
| Inspect execution | Trace | Trace |
| Save a copy | Download offline editor | Offline-Editor herunterladen |
| Copy confirmation | Copied | Kopiert |

## Terms and feedback

- Name the language first. Explain how the JSON graph connects inputs to outputs and how Kern checks types. Describe AI agents as one possible way to propose an edit.
- A graph contains named calculations. A node is a single calculation. A trace lists the nodes evaluated for the current inputs. A static dependency may never run.
- A slice retains dependencies for chosen outputs. A patch replaces specific expressions under a precondition. Explain which outputs might change and show the actual test result.
- Source is readable JSON. Bytecode contains executable data. The VM runs the program. The host grants storage and external access. Explain which component receives data.
- Prefer “Over 50 MB” when equality stays direct. “50 MB or more” includes 50. Do not interchange them in translations.
- For an error, report the outcome and a concrete next step. “Patch rejected. At 50 MB the test expects one part. The proposed change produces five. Check the comparison in chunked.”
- A passing test confirms an expectation for the tested inputs. Avoid promises of complete correctness, general safety, model understanding or universal savings.
- Keep examples, command names, identifiers and technical units identical in both languages. Read both pages aloud, check long labels at narrow widths and test keyboard feedback before publication.

[Accessibility](accessibility.md) · [Communications](communications.md)
