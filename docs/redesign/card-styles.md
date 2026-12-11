# Card styles

The owner can make a card look like their own. Text stays readable whatever they pick.

## Editor

1. **Themes:** ready combinations; one tap gives a finished card. A theme only fills in the fields below. It is client data, and the server does not know about themes.
2. **Own colors:** background (color, gradient or image), card color, button color, button shape, font.
3. **Palette from one color:** the owner picks a color and gets about four ready palettes shown as small card swatches. Tapping one fills in the colors. The palettes use color harmony rules (monochrome, complementary, triad), but the editor does not name them.
4. **Warning:** appears next to "Save" only when there is a problem, with a "Fix" button. Saving stays possible.

## What the editor checks

- Text color is never chosen by the owner. It is black or white, whichever has the higher WCAG contrast with the surface under it. On a solid color this always reaches 4.5:1.
- The warning covers what text color cannot fix: buttons that blend into the card. The threshold starts at a contrast of 1.5:1 and is tuned on real swatches.
- There is no "these colors go well together" verdict. It is a matter of taste, and a wrong verdict teaches people to ignore the warnings. Palettes cover that need.

`utils/color.ts` currently decides light or dark with a brightness threshold. It changes to WCAG relative luminance, with a test over a sweep of colors.

## Data

| Field                   | Change                                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------------------------------ |
| `font`                  | stores an id such as `manrope` instead of a CSS value; the server validates it (today it accepts any string) |
| `accentColor`           | unchanged, used as the color of the buttons and the card head                                                                          |
| `background.*`          | unchanged                                                                                                    |
| `buttonShape`           | new: `Square`, `Rounded`, `Pill`                                                                             |
| `cardColor`             | new: the color of the card surface; without it a dark card is impossible                                     |
| `displayName` (on user) | new, optional, up to 64 characters                                                                           |

One migration. There are no real users, so old values are replaced with the defaults.

## Open decisions

- **Themes and fonts.** Six themes and four fonts, all with Cyrillic; which ones is still open.

## Left out

Free text color, separate button text color, custom gradients with several stops, video, stickers, layout variants, custom CSS. Add one only when users ask for it.
