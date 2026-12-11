---
version: 1
slug: "client-src-app-page-tsx"
primary_target: "client/src/app/page.tsx"
related_targets: ["client/src/styles/_variables.scss","client/src/app/layout.tsx","client/src/app/dashboard/page.tsx","client/src/app/users/[username]/page.tsx","client/src/app/(auth)/login/page.tsx"]
---

# Visual direction: title block

Replaces the wallet-pass direction, rejected as too standard and too close to a bank card.
Scope: the whole frontend; proven first on the landing (Persuade). Dashboard, auth and public card inherit it (Operate for the dashboard).
Audience: owners of any kind, none favoured; visitors on phones.
Must have: a face of its own, serious enough for work. Must avoid: options nobody uses, inconsistency between screens, a bank-card look.
Plan: docs/redesign/plan.md, card editor: docs/redesign/card-styles.md.

## Direction contract

THESIS: a business card is the title block of an engineering drawing: every fact has its own labelled cell. Refuses the link-in-bio button column and the rounded bank-card object.

OWN-WORLD: drafting-mat mint #BFD8CC ground, white sheet in a heavy frame, ink #12211C, red pencil #C8361F for the primary action. Ruled cells with a small label above a bold value, square corners, no shadows on controls. Fira Sans Condensed (not Sofia Sans: it draws Bulgarian Cyrillic forms in Ukrainian). Mark: assets/icon/icon.svg, a person and a name rule in a ruled frame on red (it replaces the mark in the sketch). Cell sizes follow the owner's data; the owner's colour fills whole cells. App chrome never reads --card-*.

STORY: who you are, what you do, how to reach you; create a card or find one by username.

FIRST VIEWPORT: framed sheet with a header rule; headline, primary action and username search on the left, an example card of cells on the right. The sketch puts the QR code in a cell; the build keeps it on the back and flips the card. The sketch's "role" cell is not a field: the bio carries it. On phones the card follows the action.

FORM: title block, candidate 4 of the re-roll list, seed:575649f0db2c91e8 (re-roll 1). Sketch: .impeccable/mocks/decision/titleblock.html.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Decided

- accentColor paints the name cell and the actions; no new field for it. Six themes, four card fonts, all with Cyrillic. No button shape option. The app and the default card are square; an owner's card takes the treatment of its font (docs/redesign/card-styles.md), the comic one with round corners.
- Landing (phase 6, replaces FIRST VIEWPORT): the first block holds only the headline, one line, "Create your card" and a link to the search. The example card with a theme switcher is the next block; the username search sits beside the closing call to action.

## Settled in phase 1

- Themes, fonts and the link list: docs/redesign/card-styles.md.
