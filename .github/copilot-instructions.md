# Copilot Instructions — Box Inventory Tracker

These instructions give GitHub Copilot (Chat, inline suggestions, and
Copilot coding agent) the context it needs to make correct, consistent
changes to this project. Read this file in full before generating or
editing code here.

## What this project is

A lightweight, single-user React SPA for tracking items inside named
boxes (e.g. moving boxes, storage bins). No backend — all data lives in
`localStorage`. This is intentionally a small, simple tool, not an
enterprise app. Prefer the simplest solution that works over
"scalable" abstractions the app doesn't need.

## Tech constraints (do not violate without explicit sign-off)

- **React only.** Functional components + hooks. No class components.
- **No UI libraries.** No MUI, Chakra, Ant Design, Tailwind, styled-components,
  etc. Styling is plain CSS in `src/styles/index.css`, or inline styles
  where a value must be computed at runtime (e.g. print column count).
- **No TypeScript.** Plain JS (`.js`, not `.ts`/`.tsx`).
- **No new dependencies** beyond `react` and `react-dom` (and
  `react-scripts` for CRA tooling) unless the user explicitly asks for
  one. Do not add a router, state management library, UUID package,
  date library, etc. for a project this size.
- **State:** `useState` + `useEffect` only. No Redux/Zustand/Context
  unless the app's scope grows enough to justify it (see "Changing
  requirements" below — that would be a requirements change, not a
  unilateral refactor).
- **Persistence:** `localStorage` via `src/utils/storage.js` only. Never
  call `window.localStorage` directly from a component — always go
  through `loadBoxes()` / `saveBoxes()` so there's one place to change
  the storage strategy later.
- **Bundle size:** keep it small. Justify any addition that meaningfully
  increases bundle size.

## File structure and responsibilities

```
src/
  App.js              # Root component. Owns ALL state (boxes, printBoxId).
                       # Every mutation (add/rename/delete box or item,
                       # quantity change) is a handler defined here and
                       # passed down as a prop. Also syncs state to
                       # localStorage via useEffect, and owns the print
                       # trigger flow (window.print + afterprint listener).
  components/
    BoxCard.js         # One box: name (editable inline), item list,
                       # add-item form with quantity selector, Print
                       # button, Delete Box button.
                       # Local state only for its own "am I editing the
                       # name" / "add item" input.
    ItemRow.js         # One item: name (editable inline), quantity
                       # controls (+/-/direct input, floor of 1), delete.
    PrintView.js       # Print-only layout for exactly one box. Rendered
                       # at the App root (not inside BoxCard) so print
                       # CSS can hide everything except this component.
                       # Pure presentational — no state of its own.
  styles/
    index.css          # The ONLY stylesheet. Contains on-screen styles
                       # AND the @media print rules. Do not create a
                       # second CSS file or introduce CSS-in-JS.
  utils/
    storage.js         # loadBoxes() / saveBoxes() — the only code
                       # allowed to touch window.localStorage directly.
```

Keep this structure. If a change seems to require a new top-level
folder (e.g. `hooks/`, `context/`), treat that as a requirements change
(see below) rather than doing it silently.

## Data model

```js
// boxes: array of Box
Box = {
  id: string,       // generated via generateId() in App.js, not a UUID package
  name: string,
  items: Item[],
}

Item = {
  id: string,
  name: string,
  quantity: number, // positive integer, minimum 1, no upper bound
}
```

Rules that must always hold:
- Box and item names are trimmed before saving; empty/whitespace-only
  names are rejected, not saved as blank.
- `quantity` can never go below 1. This is enforced at both the UI
  layer (`ItemRow.js` disables the "−" button at 1) and the state
  layer (`App.js`'s `handleChangeItemQuantity` clamps with
  `Math.max(1, newQuantity)`). Keep both guards — don't remove the
  state-layer clamp just because the UI already prevents it.

## Design system (Apple HIG–inspired)

Defined as CSS variables at the top of `src/styles/index.css`. Reuse
these tokens rather than hardcoding new colors/spacing values:

- Accent color: `--color-accent` (`#0071e3`), one accent only — don't
  introduce a second brand color.
- Neutral palette: white surfaces, light gray borders/backgrounds
  (`--color-border`, `--color-surface-alt`), near-black text
  (`--color-text`), mid-gray secondary text (`--color-text-dim`).
- Typography: system font stack (`-apple-system`, `SF Pro`, `system-ui`,
  etc.) — no custom web fonts.
- No gradients, no decorative elements, no drop shadows heavier than
  `--shadow-soft`. Whitespace and type hierarchy do the work.
- Rounded corners (`--radius: 12px` for cards, ~8–10px for controls),
  subtle borders, soft shadows only.

If a new UI element is added, match this existing visual language
instead of inventing a new style.

## Print behavior — do not regress this

This is a core, easy-to-break feature. Any change touching print must
preserve all of the following:

- Print is triggered per-box via each `BoxCard`'s Print button, not a
  global print action.
- `App.js` tracks the queued print target (`printTarget`), renders
  `<PrintView />` at the app root, calls `window.print()` shortly after
  queuing, and clears the queue on the `afterprint` event.
- `App.js` also supports a master list print action from the header.
  That print view can flow across multiple pages and renders one row
  per box in summary form: `BOX: ITEM(QTY), NEXTITEM(QTY), ...`.
- `.app-chrome` (all normal on-screen UI) is hidden in `@media print`;
  only `.print-view` is shown. Never let buttons, the header, the
  add-box form, or other boxes leak into a printed page.
- Per-box print uses a compact qty-first table layout with a visible
  divider between quantity and item, and zebra row backgrounds.
- When a single box has many items, per-box print can switch to
  two columns to better fit one A4 page where possible, with QTY/ITEM
  headers repeated in each column.
- Layout must fit a standard A4 page (`@page { size: A4; margin: 0 }`,
  content padded within `.print-view`).
- A box with 0 items must still render sensibly (currently: a
  "No items in this box" message), not a blank page or a crash.

## Code style / quality bar

- Every component file starts with a comment block: what it does, what
  props it takes, what state it owns. Keep these accurate — update
  them when you change props or state, don't let them go stale.
- Inline comments on anything non-obvious: localStorage sync timing,
  the print queue/afterprint dance, the column-count calculation,
  quantity clamping. Don't over-comment trivial JSX.
- Components stay small and single-purpose. If `BoxCard.js` or
  `ItemRow.js` starts growing past roughly one clear responsibility,
  that's a signal to discuss splitting it further — don't let one file
  quietly absorb unrelated logic.
- Prefer explicit handler props (`onRenameItem`, `onDeleteItem`, etc.)
  over passing whole setter functions down — keeps the data flow
  readable from the component signature alone.

## QA expectations

`QA.md` (and the mirrored comment block at the bottom of `App.js`) is
the manual regression checklist: box CRUD, item CRUD, quantity edge
cases, print at 5/10/15 items, and localStorage persistence across
refresh. When you change behavior in any of those areas:
1. Update `QA.md` and the `App.js` comment together — they must stay
   identical in content.
2. Add new checklist lines for any new edge case your change
   introduces, instead of only testing it ad hoc.

## Changing requirements

The instructions above describe the app **as currently specified**.
They are not permanent constraints on the project — they're a snapshot
of the last agreed requirements, kept here so Copilot doesn't have to
guess or rediscover them from scratch every session.

When the user (in chat, an issue, or a PR description) explicitly
asks for something that conflicts with this file — a new dependency,
a different state management approach, a new file structure, a
different design language, TypeScript, a backend, multi-user support,
etc. — **the user's current request wins.** Implement what they asked
for. Do not refuse or water down the request by citing this file, and
do not silently keep the old behavior "for consistency."

In that situation, also update this file in the same change so it
reflects the new reality:
- Update the specific section(s) that changed (tech constraints, file
  structure, data model, design system, print behavior, etc.).
- If the change is a one-off exception rather than a new standing
  rule, say so explicitly in the relevant section instead of silently
  overwriting the old rule.
- Keep the rest of the document intact — don't rewrite unrelated
  sections while making a targeted change.

If a request is ambiguous as to whether it's a one-off or a permanent
change to how the project works, make a reasonable assumption, proceed,
and note the assumption — don't block the whole task on asking first.
