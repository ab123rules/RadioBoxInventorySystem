# Box Inventory Tracker

A lightweight React SPA for tracking items inside named boxes. No backend,
no UI libraries — just React, localStorage, and one stylesheet.

## Run it

This project is set up for `create-react-app`. From this folder:

```bash
npm install
npm start
```

Then open http://localhost:3000.

### Using Vite instead

Drop the `src/` folder into a Vite React template (`npm create vite@latest my-app -- --template react`),
replace the generated `src/` with this one, and update `src/index.js`'s
import in `index.html` if needed (Vite typically expects `src/main.jsx`
as the entry — just rename `index.js` to `main.jsx` and point
`index.html`'s script tag at it).

## Structure

```
src/
  App.js              # Root component, all box/item state, localStorage sync
  components/
    BoxCard.js         # One box: name, item list, add-item form, print/delete
    ItemRow.js         # One item: name + quantity controls
    PrintView.js       # Print-only layout for the box queued for printing
  styles/
    index.css          # All styles, including @media print rules
  utils/
    storage.js         # localStorage get/set helpers
```

## Printing

Each box has a Print button. Clicking it opens the browser's print dialog
showing only that box's name and items, laid out to fit one A4 page,
with column count based on item count (1–6 → 1 col, 7–12 → 2 cols,
13+ → 3 cols).

## QA

See `QA.md` for the manual test checklist.
