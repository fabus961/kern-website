[Brand Handbook](README.md)

# Interface and Interaction

The homepage introduces Kern as a typed dataflow language. **Try Graph** opens the playground with the restocking example by default. **View history** opens the Ledger example with the proposed change to the upload limit. Each package has its own illustration, version, repository and copyable install command. Visitors can use both examples without installing either package.

Primarily [Page Template](../../src/home.html), [Stylesheet](../../dist/site.css), [Interaction](../../dist/app.js), and [Example Logic](../../dist/playground.js) are decisive. The following metrics refer to the website. The [Editor](../../dist/editor.html) utilizes Kern's workspace with the site's typography and navigation. The logo leads to the homepage. The footer links to guides and operations in the active language. EN and DE switch the language within the live editor. The offline file contains the same operation logic and uses locally available fonts.

## Structure and Sizes

On large screens, `.wrap` keeps content centered at `min(85%, 1192px)`. At 1440 CSS pixels width, there are 124 px left on each side. The 80 px high header remains at the top via `position: sticky`. The same value applies to `scroll-padding-top`, ensuring space for navigation when a section is reached.

| Area | Layout on Large Screens | Purpose of Space |
| --- | --- | --- |
| Entry | Centered tagline, two equal columns aligned by image, name, explanation, actions and install command | Compare the programs and see where to start. |
| Section | Top and bottom `clamp(68px, 7vw, 116px)`, divider line 1 px | One task per section. The Playground begins with slightly less spacing. |
| Playground | 56 % source view, rest controls, shared footer | Program, input, and result can be compared simultaneously. |
| Patch, Documentation, and FAQ | 44 % text, 48 % demonstration or references | The question stands next to the example or answer. |
| Readings | `min(88%, 780px)` for main content | Longer guides receive a continuous reading column. |

Use Manrope 700 for the main heading. On desktop it scales from 46 to 76 px with a line height of 1.06. Keep the second sentence in mint on its own line. Both product names are level-two headings. Give each a visible npm version and the same visual weight. Keep the mobile product illustrations beside their headings.

Navigation uses **Graph** and **Ledger** to reach the playground and example history. **Editor** remains visible next to the language switch even when navigation collapses. The language switch keeps the current section. Both GitHub repositories also appear in the footer.

## Testing

The roadmap leads to [Testing](../../dist/review.html) and the download of the same file. The standalone view uses system fonts, local sample data, and a fixed tab order. Check language switching before starting. After starting, each task must receive focus. Compare controls for equality, reset, next state, test result, and explanation at 375 and 1240 pixels. After **Reset value**, the Tab key must lead to the unified announcement of output, next state, and test result. The next focus is the explanation. Pay attention to repeated announcements when tabbing. Pre-start language switching retains the practice place. There is no transfer of decisions. Changes to the flow occur [in Kern](https://github.com/fabus961/kern/tree/main/tools/study).

## Actions and States

| Element | Dimensions in Standard Layout | Behavior |
| --- | --- | --- |
| Primary Action `.btn.primary` | Minimum 54 px height, Radius 10 px, 12 × 23 px padding, 16 px Manrope 700 font | Mint background with dark text. It becomes lighter on hover. |
| Secondary Action `.btn` | Same base dimensions, 11 px between icon and text | Dark surface with outline. Hover and pressed states use a green background and mint text. |
| Compact Action `.btn.small` | Minimum 42 px height, 10 × 16 px padding, Radius 9 px, 15 px font | GitHub link and variants of the patch demo. |
| Segment Selection `.segments` | 4 px padding, 3 px between options, 12 px outer radius | An active option with `aria-pressed="true"`, lighter label text, bottom marker, and its own surface. |
| Number Field `#field` | Minimum 46 px height, Radius 8 px, 17 px JetBrains Mono 500 font | The label names the size. The unit is positioned on the right side. |
| Copy Notification `#toast` | 15 px font, 12 × 18 px padding, bottom centered | "Copied" or a hint for manually copying the selected selection. The message disappears after 2.6 seconds. |

**Which package do I need?** shows two independent command pairs. Graph runs the three rounding tests. Ledger displays its CLI help. Copy each line without the dollar sign and check the text selection fallback with clipboard access denied. The runtime beside the offline editor has its own version link. Independent package versions come from their verified npm snapshots.

Use a link to change location and a button for state change at the same location. The direct link to the editor opens the full environment. **Download Offline Editor** saves the standalone HTML file without website navigation. The label makes the intent clear.

Selecting **Save → Workspace · JSON** in the editor exports all open programs. The file contains private inputs and also unfinished text. When opening, the user confirms replacing the previous workspace. Test the abort with an open draft.

## How the Playground Responds

The source view is a focusable, scrollable read area. The filename shows JSON, **Trace** the actually calculated nodes, and **Bytecode** up to twelve bytes per line. The selected view remains active when switching examples. The copy action takes over the currently displayed version. **Continue in Editor** opens the full editor in a dialog. The [Handover](../../dist/editor-bridge.js) loads it on first open and keeps it ready until page switch. Both sides check origin and sending window. Closing the dialog returns focus to the initiating link synchronously. A queued close event must leave the next keyboard selection intact. Only provided examples can be selected. Inputs go directly to the editor, not appearing in the link. Whoever opens the link in a new tab receives the example's output values.

| Example | Input | Test Result |
| --- | --- | --- |
| Restocking | 57 and 56 units on hand with the other defaults | No order at 57. At 56 order one carton of twelve. |
| IT support | Twelve customers, 35 minutes, toggle workaround | On-call with no workaround. Team lead with a workaround. |
| Upload | 50 and 51 MB | For 50 MB `direct` applies with one part. For 51 MB `chunked` applies with six parts. |
| File batch | `9,10,11` or `[]` | Four parts total or an empty list with sum 0. The slider is omitted. |
| API Monitor | 239 and 240 ms | The fixed average is 240 ms. For 239 ms an alarm appears, for equality it is omitted. |

On a change the local VM recalculates immediately. The number field also processes decimal numbers. The stock and support inputs accept whole numbers from 0 to 1,000,000,000 and a boolean checkbox where specified. The upload slider uses quarter MB steps. The monitor slider uses whole milliseconds. A list includes at most 32 numbers, commas separate entries and the dot marks decimal places. **Reset** loads the initial input for the current example.

On invalid input, `aria-invalid` marks the field. A specific correction hint replaces the result and the step count disappears. The test number in the footer describes the embedded cases of the example program. Entering your own input does not add a test.

The patch and history examples share one comparison. Selecting a rule in either section updates the diff, the six test results, the active rule and the editor links. **50 MB or more** fails at the boundary. **Over 50.5 MB** misses 50.25 MB. The equivalent comparison passes all six tests. Every choice starts from the original program. This sample creates no ledger.

## Try operations in the graph

The [Language Reference](../../dist/operationen/index.html) links the operation name with its signature and an executable example. On wide screens, a search field with thematically sorted operations stands on the left. Up to 840 px width opens **Choose Operation** this list. An exact name like `gt` takes precedence over text matches. Input opens the first match. The link to the other language keeps the selected operation in the URL fragment.

The graph flows from input fields through the operation to the result. Up to 600 px, data flow runs top to bottom. Numbers allow a decimal comma or a dot. Lists use JSON notation with a decimal point. Text fields also accept spaces and leading dollar signs. On invalid input, the previous result disappears and a hint explains the correction.

Under **Test Cases**, each button loads the displayed inputs. **Reset** loads the first case. **Program** opens the entire source text. **Copy Program** takes over the original example with all test cases. Current inputs do not change this template. Without JavaScript, signatures, explanations, and programs for all operations are readable one below the other.

## Responsive Behavior

All values refer to the browser window width in CSS pixels. With multiple matching rules, the stylesheet cascade applies.

| Width | Key Adjustment |
| --- | --- |
| Up to 1160 px | The content width increases to 90%. |
| Up to 990 px | The content width increases to 92%. The header is 70 px high. |
| Up to 840 px | Show the menu toggle. Stack the playground and the text and demo sections. |
| Up to 740 px | Stack Graph and Ledger. Place the illustration beside each name and keep versions visible. |
| Up to 560 px | Use a 64 px header and 16 px body text. |
| Up to 365 px | Hide the editor icon and keep the text link. |

Switch between both language versions for acceptance review. Pay special attention to the longest button texts, the view `monitor.kern.json`, and the message about invalid lists. The [Control Review](accessibility.md) describes steps with keyboard, zoom, and reduced movement.
