# Card styles

The owner can make a card look like their own. Text stays readable whatever they pick.

## Editor

1. **Helpers:** "Themes" and "Palettes from one color", folded away; opening one closes the other. They only fill in the fields below, so everything they set can also be set by hand.
2. **Themes:** ready combinations of shape, font and colors; one tap gives a finished card.
3. **Palette from one color:** the owner picks a color and gets about four ready palettes shown as small card swatches. Tapping one fills in the colors. The palettes use color harmony rules (monochrome, complementary, triad), but the editor does not name them.
4. **Own settings:** card shape (six, drawn in the owner's colors), font, card color, button color, background (color, gradient or image). The shape is one setting; its corners, frame, photo and link style are not set separately.
5. **Warning:** appears next to "Save" only when there is a problem, with a "Fix" button. Saving stays possible.

## What the editor checks

- Text color is never chosen by the owner. It is black or white, whichever has the higher WCAG contrast with the surface under it. On a solid color this always reaches 4.5:1.
- The warning covers what text color cannot fix: buttons that blend into the card. The threshold starts at a contrast of 1.5:1 and is tuned on real swatches.
- There is no "these colors go well together" verdict. It is a matter of taste, and a wrong verdict teaches people to ignore the warnings. Palettes cover that need.

`utils/color.ts` currently decides light or dark with a brightness threshold. It changes to WCAG relative luminance, with a test over a sweep of colors.

## Data

| Field                   | Change                                                                                   |
| ----------------------- | ---------------------------------------------------------------------------------------- |
| `font`                  | stores an id such as `fira` instead of a CSS value; the server accepts only the four ids |
| `accentColor`           | unchanged, used as the color of the name cell and the buttons                            |
| `background.*`          | unchanged                                                                                |
| `cardColor`             | new: the color of the card surface; without it a dark card is impossible                 |
| `layout`                | new: the card shape; `draft` by default                                                  |
| `displayName` (on user) | new, optional, up to 64 characters                                                       |

There are no real users, so old values are replaced with the defaults. A second migration fills `layout` from the font.

## Themes and fonts

| Theme id   | Background         | Card color | Accent    | Font        |
| ---------- | ------------------ | ---------- | --------- | ----------- |
| `draft`    | color `#BFD8CC`    | `#FFFFFF`  | `#12211C` | `fira`      |
| `office`   | color `#1E2A3A`    | `#FFFFFF`  | `#1E3A5F` | `piazzolla` |
| `comic`    | color `#FFD23F`    | `#FFFFFF`  | `#2456E6` | `shantell`  |
| `party`    | gradient `#E8336D` | `#FFF4E0`  | `#7A1FA2` | `unbounded` |
| `midnight` | color `#0B0A0F`    | `#17141F`  | `#8E1B2E` | `piazzolla` |
| `neon`     | color `#24055E`    | `#101014`  | `#C6FF3D` | `unbounded` |

`draft` is the default. The four fonts are Fira Sans Condensed, Piazzolla, Shantell Sans and Unbounded; they replace the six in `constants/cardFonts.ts`.

There are six shapes, one for each theme. The font changes only the typeface.

| Layout     | Treatment                                                                          |
| ---------- | ---------------------------------------------------------------------------------- |
| `draft`    | ruled title block, square, numbered link rows, a small label over the bio          |
| `office`   | letterhead: a band on top, centred round photo, a short rule, a hairline link list |
| `comic`    | thick lines, round corners, link rows as separate blocks, hard shadows             |
| `party`    | no frame, dotted curved head, large round photo, pill-shaped links                 |
| `midnight` | inner frame, arched photo, spaced capitals, links split by short rules             |
| `neon`     | glowing frame, cut-corner photo, links as two columns of tiles                     |

The list scrolls inside the card, so 20 links do not read as a form. On short screens every layout folds the head into one row.

Reference render: `.impeccable/mocks/themes.html`.

## Left out

Free text color, separate button text color, custom gradients with several stops, video, stickers, separate controls for corners, frames, photo shape or link style, custom CSS. Add one only when users ask for it.
