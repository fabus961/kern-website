[Brand Guidelines](README.md)

# Readability and Usability

Can someone find the edge case at 50 MB, change the value to 51, and trace the result if the mouse fails or the page is significantly enlarged? We test the design against this workflow. The [Surface Description](interface.md) documents the components and their sizes.

## Color Contrast

Values are based on sRGB colors in the [Stylesheet](../../dist/site.css). For design purposes, 4.5 to 1 serves as an orientation value for normal text, and 3 to 1 for essential graphical boundaries. The combination that is actually visible at each location is always decisive.

| Application | Foreground | Background | Ratio |
| --- | --- | --- | ---: |
| Light heading on base surface | `#F6FAF9` | `#060909` | 19.00 ∶ 1 |
| Body text on base surface | `#A9B3B4` | `#060909` | 9.32 ∶ 1 |
| Hint below the Playground | `#8D999A` | `#090D0E` | 6.65 ∶ 1 |
| Primary action | `#08241B` | `#86F5C5` | 12.42 ∶ 1 |
| Primary action on Hover | `#08241B` | `#ACFBD7` | 13.71 ∶ 1 |
| Secondary action | `#F6FAF9` | `#101414` | 17.63 ∶ 1 |
| Active example | `#86F5C5` | `#19322A` | 10.37 ∶ 1 |
| Number field | `#86F5C5` | `#070A0C` | 15.01 ∶ 1 |
| Field outline to surrounding area | `#647777` | `#0E1314` | 3.96 ∶ 1 |
| Field outline to input area | `#647777` | `#070A0C` | 4.20 ∶ 1 |
| Source code | `#E1E6E8` | `#090D0F` | 15.51 ∶ 1 |
| Line numbers | `#728182` | `#090D0F` | 4.81 ∶ 1 |
| Result and focus on the control surface | `#86F5C5` | `#0E1314` | 14.16 ∶ 1 |
| Input error or rejected patch | `#FFAF98` | `#0E1314` | 10.55 ∶ 1 |
| Pine on light material | `#0A674E` | `#F6FAF9` | 6.52 ∶ 1 |

**Calculation.** Divide each RGB channel by 255. Linearized channels result from dividing up to and including 0.04045 by 12.92, and above that by `((c + 0.055) / 1.055) ** 2.4`. Calculate the relative luminance `L = 0.2126 R + 0.7152 G + 0.0722 B` for both colors from the linear values. Divide the lighter value plus 0.05 by the darker value plus 0.05. Only then round the result.

**Calculation Limits.** The table compares covering color areas. Check text wrapping in the title, the transparent header area, the motif, and native sliders at the rendered location. The active background surface of the example selection differs from the group's base surface by only 1.36 ∶ 1. The continuous 2-px line under the active option marks the selection also in grayscale. Maintain the clear text signal and `aria-pressed`. The small line numbers have little reserve for further darkening.

## Testing with Keyboard

Start with the [German homepage](../../dist/index.html) via a local web server. Repeat the steps on the [English page](../../dist/en/index.html). The following table describes the expected operation and serves as a test plan.

| Step | Expectation |
| --- | --- |
| Reload, Tab, then press Enter | **To Content** becomes visible and leads past the header to the main content. |
| Open menu with keyboard at 390 px width | The switch reports the expanded state. Focus jumps to the first navigation link. Tab moves to the next entries. Escape closes the menu and sets focus back to the switch. |
| Select Graph, then Ledger in the menu | Each section is visible below the sticky header. Switching language retains the section. |
| Copy each install command | Both copies of each command give the correct package. Without clipboard permission, the exact command remains selected. |
| Move through the playground with Tab and Shift+Tab | Focus stays visible. Select the example and view with Space or Enter. The selected button is clearly marked. |
| Select **Trace**, then switch to the source area | Arrow keys or Page Up and Page Down move content within the focused area. Tab moves focus out again. The focus frame remains visible at the edges. |
| Set 50 MB, press right arrow on the slider | Field and slider show 51. The result displays six parts. Focus remains on the slider. |
| Enter `9,,11` in **File batch**, then `9,10,11` | A correction notice and `aria-invalid="true"` appear first. Then the state reverts and the sum is four. |
| Activate both patch variants | "Rejected" and "Accepted" explain the effect in words. Plus and minus distinguish the two code lines. |
| Expand a question under FAQ and close it again | The heading and open state are accessible. Focus remains on the question. |
| Open **Operations**, search for `gt`, and press Enter | Focus reaches the `gt` heading. At 390 px, searching via **Select Operation** opens. A language switch preserves `gt`. |
| Set Divisor to 0 in `div`, then to 2 | The field reports the error. After correction, the result for 51 is `25.5`. **Reset** restores the first test case. |
| Select the `[]` test case for `fold` and open **Program** | The result is 50. The source area can be read via keyboard. The copy button names the program even in narrow views. |

Visible keyboard focus has a 2 px mint outline with 4 px spacing. In the source area and code blocks of reading pages, the outline is inside with `outline-offset: -3px`. Check at transitions between 840 and 841 px width whether an open menu closes when switching layouts.

Repeat the checks with a screen reader. The number field needs a visible label and a hint from `aria-describedby`. Live areas for result and patch evaluation use `aria-live="polite"`. Watch for outdated announcements during fast typing. Copy confirmation appears via `role="status"`. If clipboard access is denied, selection should remain copyable after the message with Ctrl+C or ⌘C.

Select **Continue in editor** at 51 MB. Verify that six blocks appear. Change inputs, press Escape, and check focus on the triggering link. On reopening, changes must be preserved. In an open patch preview, the first Escape only closes the preview.

Open the editor and replace the program with a single opening brace. After **Run**, the screen reader should announce the error position once. The status line keeps the message visible. Use Tab and Enter to reach the error location. Restore a valid program and check that the status line announces successful runs.

## Zoom and reduced motion

1. Start at 1280 px window width and 100 % browser zoom. Repeat sequence with 200 % and 400 %. Additionally check a view width of 320 CSS pixels. Verify actual available space in the browser.
2. Check long terms, menu, error messages, npm commands, and buttons at narrow widths. Page should remain operable without horizontal scrolling. Long code lines may scroll within their own area. Ensure the sticky header keeps the target and keyboard focus visible.
3. Enable reduced motion in the system or browser emulation. At `prefers-reduced-motion: reduce`, scrolling is direct and transitions are disabled. The pulsing lights of the theme start only at `no-preference`. The subtle light on each product illustration takes five seconds per transition.
4. Check both language versions without JavaScript. Instructions and FAQ remain readable. A note explains why the interactive Playground is missing.

Record the browser, operating system, language, zoom, window width, assistive technology and first failing step. Contrast calculations and these checks alone cannot establish accessibility conformance.
