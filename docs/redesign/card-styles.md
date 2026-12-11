# Card styles

The owner can make a card look like their own. Text stays readable whatever they pick.

## Editor

1. **Themes:** ready combinations; one tap gives a finished card. A theme only fills in the fields below. It is client data, and the server does not know about themes.
2. **Own colors:** background (color, gradient or image), card color, button color, font.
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
| `font`                  | stores an id such as `fira` instead of a CSS value; the server validates it (today it accepts any string) |
| `accentColor`           | unchanged, used as the color of the name cell and the buttons                                                                          |
| `background.*`          | unchanged                                                                                                    |
| `cardColor`             | new: the color of the card surface; without it a dark card is impossible                                     |
| `displayName` (on user) | new, optional, up to 64 characters                                                                           |

One migration. There are no real users, so old values are replaced with the defaults.

## Themes and fonts

| Theme id   | Background          | Card color | Accent    | Font        |
| ---------- | ------------------- | ---------- | --------- | ----------- |
| `draft`    | color `#BFD8CC`     | `#FFFFFF`  | `#12211C` | `fira`      |
| `office`   | color `#1E2A3A`     | `#FFFFFF`  | `#1E3A5F` | `piazzolla` |
| `comic`    | color `#FFD23F`     | `#FFFFFF`  | `#2456E6` | `shantell`  |
| `party`    | gradient `#E8336D`  | `#FFF4E0`  | `#7A1FA2` | `unbounded` |
| `midnight` | color `#0B0A0F`     | `#17141F`  | `#8E1B2E` | `piazzolla` |
| `neon`     | color `#24055E`     | `#101014`  | `#C6FF3D` | `unbounded` |

`draft` is the default. The four fonts are Fira Sans Condensed, Piazzolla, Shantell Sans and Unbounded; they replace the six in `constants/cardFonts.ts`.

Each font brings its own card treatment, so cards differ in character without another option:

| Font        | Treatment                                                              |
| ----------- | ---------------------------------------------------------------------- |
| `fira`      | ruled title block, square, small labels over name and bio              |
| `piazzolla` | double frame, centred head and links, round photo                      |
| `shantell`  | thick lines, round corners, link rows as separate blocks, hard shadows |
| `unbounded` | no outer frame, large name under the photo, heavy rules between links  |

In every treatment a link is a 48px row with its title only, and the list scrolls inside the card, so 20 links do not read as a form.

Reference render: `.impeccable/mocks/themes.html`.

## Left out

Free text color, separate button text color, custom gradients with several stops, video, stickers, a layout choice separate from the font, custom CSS. Add one only when users ask for it.
