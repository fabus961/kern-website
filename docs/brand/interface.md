[Brand Handbook](README.md)

# Interface and Interaction

The homepage guides from the question to a verifiable rule. **Try Kern** opens the playground with the restocking example by default. Change the stock to see the difference between a full shelf and a one-unit shortage. This sequence serves as the model for a new view: name the task, show the editable input, and place the result nearby.

Primarily [Page Template](../../src/home.html), [Stylesheet](../../dist/site.css), [Interaction](../../dist/app.js), and [Example Logic](../../dist/playground.js) are decisive. The following metrics refer to the website. The [Editor](../../dist/editor.html) utilizes Kern's workspace with the site's typography and navigation. The logo leads to the homepage. The footer links to guides and operations in the active language. EN and DE switch the language within the live editor. The offline file contains the same operation logic and uses locally available fonts.

## Structure and Sizes

On large screens, `.wrap` keeps content centered at `min(85%, 1192px)`. At 1440 CSS pixels width, there are 124 px left on each side. The 80 px high header remains at the top via `position: sticky`. The same value applies to `scroll-padding-top`, ensuring space for navigation when a section is reached.

| Area | Layout on Large Screens | Purpose of Space |
| --- | --- | --- |
| Entry | Minimum height `clamp(602px, 48.5vw, 712px)`, text column 53 %, image from 44 % with 68 % width | Version link, tagline, brief context, two actions, and copyable npm command |
| Section | Top and bottom `clamp(68px, 7vw, 116px)`, divider line 1 px | One task per section. The Playground begins with slightly less spacing. |
| Playground | 56 % source view, rest controls, shared footer | Program, input, and result can be compared simultaneously. |
| Patch, Documentation, and FAQ | 44 % text, 48 % demonstration or references | The question stands next to the example or answer. |
| Readings | `min(88%, 780px)` for main content | Longer guides receive a continuous reading column. |

On the homepage, the main title uses Manrope 700 in `clamp(46px, 4.95vw, 70px)` for German and `min(5.95vw, 85px)` for English, with a line height of 1.09. Set the second sentence in a mint gradient on its own line. Section titles use `clamp(38px, 3.8vw, 57px)`, resource titles 21 px, body text 18 px. The small section label in JetBrains Mono 500 at 14 px aids orientation. A single `h1`, the `h2` of sections, and the `h3` of resources form the document structure.

Navigation shows **Editor** between Playground and Operations. From 841 to 925 px, the GitHub link remains visible as a labeled icon. On the learning page, Program and Patch lead to the same editor dialog. The examples use the same four tests as in the displayed source code. On the first call, the file size is 51 MB.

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

**Getting Started with Kern** displays the npm version and two commands. With the first line you install `kern-graph` in the project. The second checks three rounding cases. Each copy action takes over its own line without the dollar sign. Check for text selection when clipboard access is denied. The changelog link in this section refers to the package status. The version above the main heading belongs to the embedded runtime.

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

The separate patch demo shows an old instruction and a proposed one with minus and plus. **50 MB or more** fails at the boundary. **Over 50.5 MB** misses 50.25 MB. The equivalent comparison passes all six tests. All variants start from the original program.

## Try operations in the graph

The [Language Reference](../../dist/operationen/index.html) links the operation name with its signature and an executable example. On wide screens, a search field with thematically sorted operations stands on the left. Up to 840 px width opens **Choose Operation** this list. An exact name like `gt` takes precedence over text matches. Input opens the first match. The link to the other language keeps the selected operation in the URL fragment.

The graph flows from input fields through the operation to the result. Up to 600 px, data flow runs top to bottom. Numbers allow a decimal comma or a dot. Lists use JSON notation with a decimal point. Text fields also accept spaces and leading dollar signs. On invalid input, the previous result disappears and a hint explains the correction.

Under **Test Cases**, each button loads the displayed inputs. **Reset** loads the first case. **Program** opens the entire source text. **Copy Program** takes over the original example with all test cases. Current inputs do not change this template. Without JavaScript, signatures, explanations, and programs for all operations are readable one below the other.

## Responsive Behavior

All values refer to the browser window width in CSS pixels. With multiple matching rules, the stylesheet cascade applies.

| Width | Key Adjustment |
| --- | --- |
| At 1650 px | The entry area receives a 750 px minimum height. |
| Up to 1160 px | Content width 90 %, smaller inner margins, 24 px in the control panel. |
| Up to 990 px | Content width 92 %, header 70 px, source column 53 %, German title 5.35vw. |
| Up to 840 px | Content width 89 %, menu toggle, centered hero with artwork below, English title `min(11.45vw, 80px)`. Playground and two-column sections stand one below the other. Source view 312 px high. |
| Up to 560 px | Header 64 px, German title `clamp(30px, 9.85vw, 55px)`, body text 16 px, section title 36 px. Source view 270 px, control panel with 18 px inner margin. |
| Up to 540 px | On reading pages, header actions become more compact. |
| Up to 489 px | Image captions are removed. |
| Up to 415 px | Next to the install command stands the short npm link. The package version remains visible in the documentation section. |
| Up to 380 px | Actions in entry and exit stand individually across full width. The three source views use 10 px font size. |

Switch between both language versions for acceptance review. Pay special attention to the longest button texts, the view `monitor.kern.json`, and the message about invalid lists. The [Control Review](accessibility.md) describes steps with keyboard, zoom, and reduced movement.
