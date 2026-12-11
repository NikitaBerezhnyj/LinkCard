---
version: 1
slug: "client-src-app-page-tsx"
primary_target: "client/src/app/page.tsx"
related_targets: ["client/src/styles/_variables.scss","client/src/app/layout.tsx","client/src/app/dashboard/page.tsx","client/src/app/users/[username]/page.tsx","client/src/app/(auth)/login/page.tsx"]
---

# Visual direction: wallet pass

Scope: the whole frontend; proven first on the landing (Persuade). Dashboard, auth and public card inherit it (Operate for the dashboard).
Audience: owners of any kind, none favoured; visitors on phones.
Must avoid: options nobody uses, inconsistency between screens.
Plan: docs/redesign/plan.md, card editor: docs/redesign/card-styles.md.

## Direction contract

THESIS: every card is a pass in a phone wallet. Refuses the link-in-bio button column on a gradient.

OWN-WORLD: cool grey ground #E6E8EF, ink #101119, ultramarine #2B38D9 for the primary action. White passes with large corners, a solid colour head with the name, a dashed fold line. Pill actions. Golos Text. One card proportion everywhere, from theme swatch to public page. One selected-state rule. App chrome never reads --card-*. On a card, "Save contact" takes the card's button colour with computed text, not the yellow of the sketch.

STORY: show the code, leave the contact; create a card or find one by username.

FIRST VIEWPORT: headline, primary action and username search on the left; on the right a stack of example passes with heads peeking out, the front one open. The sketch shows the QR code under the fold line; the build keeps it on the back and flips the card. On phones the stack follows the action.

FORM: wallet pass, candidate 4 of the ordered list, seed:575649f0db2c91e8. Sketch: .impeccable/mocks/decision/wallet.html.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Held from the dealt hand

- The owner's background fills the whole public card screen.
- Header, preview and save action keep their places between dashboard sections.

## Unresolved

- Decided: accentColor paints both the pass head and the buttons; no new field. Six themes, four card fonts, all with Cyrillic.
- Link layout for up to 20 links and long labels (the sketch's two columns hold four).
- Wordmark, icon, the six themes and which four fonts.
