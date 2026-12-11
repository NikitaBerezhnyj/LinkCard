---
name: LinkCard
description: A link-in-bio card drawn as the title block of an engineering drawing.
colors:
  drafting-mat: "#bfd8cc"
  sheet: "#ffffff"
  tint: "#e8f1ed"
  ink: "#12211c"
  ink-soft: "#3d5249"
  red-pencil: "#c8361f"
  red-pencil-deep: "#a32a17"
typography:
  display:
    fontFamily: "Fira Sans Condensed, system-ui, sans-serif"
    fontSize: "5rem"
    fontWeight: 800
    lineHeight: 1.02
  headline:
    fontFamily: "Fira Sans Condensed, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 1.1
  title:
    fontFamily: "Fira Sans Condensed, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.2
  body:
    fontFamily: "Fira Sans Condensed, system-ui, sans-serif"
    fontSize: "1.15rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Fira Sans Condensed, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
rounded:
  none: "0px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "28px"
  lg: "64px"
  section: "96px"
components:
  button-primary:
    backgroundColor: "{colors.red-pencil}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.none}"
    height: "48px"
    padding: "0 24px"
  button-primary-hover:
    backgroundColor: "{colors.red-pencil-deep}"
  button-ghost:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: "48px"
    padding: "0 24px"
  text-field:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: "46px"
    padding: "0 14px"
  panel:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "28px 36px"
  panel-footer:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.ink}"
    padding: "12px 36px"
  option-tile-checked:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    height: "52px"
---

# Design System: LinkCard

## Overview

**Creative North Star: "The Title Block"**

A business card is the title block of an engineering drawing: every fact has its own ruled, labelled cell. Screens are white sheets in a heavy ink frame laid on a mint drafting mat, and the only colour that asks for attention is the red pencil on the one action that matters. It refuses the button-column look of link-in-bio tools and the rounded, glossy object of a bank card.

The tone is serious and a little dry, so it suits a freelancer, a clinic or a market stall equally; no audience is favoured. The app is flat and square. Personality belongs to the owner's card, which has six layouts (draft, office, comic, party, midnight, neon) and takes its colours, font and shape from the owner's choices. App chrome never reads those card variables.

**Key Characteristics:**
- Ruled cells, square corners, no shadows on controls.
- One red action per view; everything else is ink on white.
- Heavy 4px frames for sheets and standalone panels, 2px rules between cells, 1px for fields.
- Wide gaps of mint between sheets, tight groups inside them.
- Formal address in all four languages (uk, en, es, fr); phones first, nothing scrolls sideways from 320px.

## Colors

Mint ground, white sheets, near-black green ink and one red. Nothing else belongs to the app.

### Primary
- **Red Pencil** (#c8361f): the primary action and the error accent. White text on it reaches about 5.2:1. Pressed state uses **Deep Red Pencil** (#a32a17), also the colour of error text.

### Neutral
- **Drafting Mat** (#bfd8cc): the page ground behind every sheet and the gap between sheets.
- **Sheet** (#ffffff): the surface of panels, fields, headers and cards in the app.
- **Tint** (#e8f1ed): panel footers, hover fill and the quiet background of empty states.
- **Ink** (#12211c): text, every border and rule, the footer ground and the checked state of option tiles.
- **Soft Ink** (#3d5249): secondary text, placeholders and descriptions; about 8:1 on white.

### Named Rules
**The One Red Rule.** Red marks the single action a screen exists for, plus error text. If two red buttons sit in one view, one of them is wrong.

**The Mat Rule.** The page ground is always the mint mat. White sheets sit on it; a sheet never sits directly on another sheet.

## Typography

**Display, headline and body font:** Fira Sans Condensed (with system-ui). Chosen over Sofia Sans because it draws the correct Cyrillic forms for Ukrainian. The owner's card may use Piazzolla, Shantell Sans or Unbounded; the app never does.

**Character:** a narrow, engineered sans that fits long French and Spanish strings into small cells and stays readable at 14px.

### Hierarchy
- **Display** (800, clamp(2.4rem, 7vw, 5rem), 1.02): the landing headline only; balanced wrapping.
- **Headline** (800, clamp(1.8rem, 4vw, 3rem)): section titles on the landing.
- **Title** (800, 36px standalone panel, 22px in-app panel, 1.2): panel and page titles.
- **Body** (400, 1.15rem, 1.55): descriptions on the landing, 17px inside auth panels; policy text is held to about 66ch.
- **Label** (600, 14px): field labels and small captions; buttons are 15px at 600 (13px for the small header size).

### Named Rules
**The Plain Heading Rule.** A heading carries its own weight. No eyebrow or kicker sits above it, and numbers appear only where the order matters (the three steps).

## Layout

A sheet is at most 1200px wide, centred on the mat. Landing sections are separate sheets with 96px of mint between them (40px on phones). Inside, sheets divide into cells by 2px ink rules and 64px padding (32px at 768px and below, 16px at 480px and below). Standalone panels (sign in, reset, 404, error) are 480px wide and centred. The dashboard puts the editor on the left and the live card on the right; on phones a bottom tab bar replaces the side layout and the preview is one tap away.

Breakpoints are 480, 768 and 1024px. The site header sticks to the top, stays on one row down to 320px, and ends in a 4px rule. Primary targets are at least 44px tall; dense swatches are never below 28px.

## Elevation & Depth

Flat. Depth comes from rules and frames, not shadows. The only shadows in the app are functional: a link row being dragged and the colour popover. The owner's card carries its own depth: a soft drop shadow (`0 16px 36px rgba(0,0,0,0.22)`) by default, a hard offset in the comic layout and a glow in neon. That depth belongs to the card and never spreads to app chrome.

### Named Rules
**The Flat-By-Default Rule.** A control gets no shadow at rest or on hover. State is shown by fill (tint on hover, ink when checked) and by a 2px focus ring.

## Shapes

Square corners everywhere in the app (0px). Borders are always ink: 4px for sheets and standalone panels, 2px for rules between cells and panel sections, 1px for fields and ghost buttons. The one deliberate exception is the owner's comic layout, which rounds its own card.

## Components

### Buttons
- **Shape:** square, 48px tall (44px small), 24px side padding (10px small on phones).
- **Primary:** Red Pencil fill, white 15px semibold text; Deep Red Pencil on hover; 60% opacity when disabled.
- **Ghost:** transparent on white, 1px ink border, ink text.
- **Focus:** 2px ink outline, 2px offset (white on the ink footer).

### Panels
- **Style:** white, 2px ink border; the standalone form is 4px with 28px and 36px padding. The header, body and footer are separated by 2px rules, and the footer sits on Tint.
- **Footer links:** underlined, 700, at least 44px tall.

### Inputs / Fields
- **Style:** 46px, white, 1px ink border, square; placeholder in Soft Ink; label above at 14px semibold.
- **Focus:** 2px ink outline, 1px offset. The landing search is an underline field whose focus turns the 3px underline red and adds a 3px red outline.
- **Error:** red border and Deep Red Pencil message below the field; the form-level error sits above the submit button.

### Option tiles
- **Style:** a radio group drawn as ruled tiles, 44 to 52px tall; the checked tile is filled with ink and white text. Used for landing themes, card shape and background type.

### Navigation
- **Site header:** white, mark and wordmark left, language menu and one action right. **Dashboard:** the same header with section links; on phones a fixed bottom tab bar with icon and label.

### Public card (signature component)
The owner's card in one of six layouts. A cell for the name filled with the accent colour, a bio cell, link cells, a "Save contact" action and a flip to the QR code. The logo takes black or white from the page background (white with a shadow over a photo).

## Do's and Don'ts

### Do:
- **Do** keep every app surface square, flat and ruled, on the mint mat.
- **Do** put one red action in a view and let everything else be ink on white.
- **Do** give every new string a key in all four locale files, in formal address.
- **Do** test at 320px in French and Spanish and with the longest names; nothing may scroll sideways.
- **Do** keep targets at 44px where there is room, and never below 24px.

### Don't:
- **Don't** make the app look like a bank card: no rounded glossy objects, gradients or shadows on controls.
- **Don't** put an eyebrow above a heading, or a grid of identical icon-heading-text cards.
- **Don't** read `--card-*` variables in app chrome, or favour one audience in copy or imagery.
- **Don't** invent testimonials, numbers or logos; demo content must read as an example.
- **Don't** add an option nobody will find and use.
