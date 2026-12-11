# Frontend redesign

Product facts are in [../PRODUCT.md](../PRODUCT.md), the card editor in [card-styles.md](card-styles.md).

## Problems with the current frontend

- Screens look unrelated. The landing, dashboard, auth and public card headers are four separate implementations with different widths and spacing; privacy and 404 have none.
- Little reuse. `FormCard` and `SectionCard` are two versions of one panel, `StylePreview` redraws the public card by hand, and `PixelInput` is not used at all.
- Weak on phones. The card has a fixed height of 500px, and the dashboard is one long column of five sections.
- Generic look: cream background, serif headings and a warm accent.
- The logo on the public card is dark ink over the user's background and disappears on a dark one.
- A long username or bio sticks out past the card edges on a phone, and little room is left for links.

## Goals

- One design system and one app shell on every screen.
- Phone layout designed first; no horizontal scroll from 320px.
- A look that belongs to LinkCard.
- A dashboard where editing the card and seeing it happen together.

## Scope

Changes: look, layout, dashboard structure, card style options, display name, "save contact".

Unchanged: authentication flows, the link model, routes other than the dashboard's, the four languages. No dark theme for the app (cards can be dark). No analytics, stickers, video backgrounds or custom CSS.

## Structure

### Shell

One `AppHeader` with two forms:

| Form | Screens                            | Content                                   |
| ---- | ---------------------------------- | ----------------------------------------- |
| Site | landing, auth, privacy, 404, error | logo, language, log in or go to dashboard |
| App  | dashboard                          | logo, sections, language, log out         |

The public card page keeps only a small logo and "Create your own card", each on its own backing so they read on any background.

### Shared components

| Component              | Replaces                                                 |
| ---------------------- | -------------------------------------------------------- |
| `Panel`                | `FormCard`, `SectionCard`                                |
| `Field`                | the label and error markup of `TextField` and `Textarea` |
| `Button`, `IconButton` | the one-off buttons in nav, card, share block, link rows |
| `Dialog`               | delete confirmation and `CropModal` shells               |
| `Segmented`            | `ToggleGroup`                                            |
| `PublicCard`           | `StylePreview` and the landing preview                   |

Tokens in `styles/` are split in two: app tokens (fixed) and card variables (`--card-*`, set by the owner's style). Components of the app never read card variables.

### Dashboard

| Route                 | Content                           |
| --------------------- | --------------------------------- |
| `/dashboard`          | links                             |
| `/dashboard/design`   | themes and card style             |
| `/dashboard/profile`  | photo, name, username, email, bio |
| `/dashboard/settings` | account deletion                  |

- Desktop: editor on the left, live card preview on the right.
- Phone: bottom tab bar, with the preview one tap away.
- The preview is the real `PublicCard` and shows unsaved changes.
- Unsaved drafts live in a store, so switching sections loses nothing; only closing the tab warns.
- "Copy link" and "Show my QR" are reachable from every section. "Show my QR" opens the card already flipped.

### Public card

- Keeps the card shape and the flip to the QR code.
- Height follows the screen instead of a fixed 500px; long link lists scroll inside the card.
- Shows the display name, with the username under it; without a display name, the username.
- "Save contact" on the front builds a vCard in the browser from the name, the card address and the `mailto:` and `tel:` links.

## Phases

Each phase ends with lint, tests and build passing, and its commits on `dev`.

- [x] 0. Screenshots of every screen, desktop and phone, as "before" (local, not in git).
- [x] 1. Visual direction with `/impeccable`: several directions to choose from, then one confirmed. Covers app colors, type, wordmark and icon. Direction chosen: [brief](../../.impeccable/surfaces/client-src-app-page-tsx.md).
- [x] 2. Foundation: tokens, shared components, `AppHeader`. The shared `PublicCard` and the `--card-*` variables come with phase 4.
- [x] 3. Server: display name and card style changes, with a migration and tests. The client already uses the four font ids; `cardColor` is not drawn until phase 4.
- [x] 4. Public card. On a 320x568 screen a card with the longest name and bio scrolls as a whole before the links show.
- [ ] 5. Dashboard and card editor. The crop dialog still masks photos round; match it to the card.
- [ ] 6. Landing.
- [ ] 7. Auth, privacy, 404, error, password reset email.
- [ ] 8. Stress test (long names, empty states, French and Spanish strings, 320px, keyboard), polish, "after" screenshots, `docs/DESIGN.md`.

## Verification

- `npm run lint`, `npm test`, `npm run build`, `dotnet test`, `node e2e/run.mjs`.
- End-to-end tests keep finding elements by role and English name. Where a flow moves (dashboard sections, color presets), the test changes in the same commit.
- Every new string goes into all four locale files.
- Each fixed bug gets a test that failed before the fix.
