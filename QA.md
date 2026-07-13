# QA Checklist — Box Inventory Tracker

Manual test pass to run before shipping any change. (This list is also
kept as a comment at the bottom of `src/App.js`.)

## Boxes
- [ ] Create a box with a name -> appears in the grid
- [ ] Create a box with a blank/whitespace-only name -> rejected, no empty box added
- [ ] Rename a box (click name, edit, Enter to save, Escape to cancel)
- [ ] Delete a box -> confirm dialog appears; cancel keeps it, confirm removes it and its items

## Items
- [ ] Add an item to a box with the quantity adjuster -> appears with the chosen quantity
- [ ] Add an item with a blank name -> rejected
- [ ] Rename an item (click name, edit, Enter/blur to save, Escape to cancel)
- [ ] Delete an item -> removed from the list immediately

## Quantity edge cases
- [ ] Quantity starts at 1 for new items
- [ ] Pressing "−" at quantity 1 does nothing (button is disabled)
- [ ] Pressing "+" increments with no upper bound
- [ ] Typing a quantity directly into the number field updates state
- [ ] Typing 0 or a negative number into the field is ignored/blocked
- [ ] Clearing the number field does not crash the app

## Print layout
- [ ] Print a box with items -> qty-first layout keeps quantity and item on one line with a clear divider between them
- [ ] Print a box with 0 items -> shows "No items in this box" message
- [ ] Box name renders larger, centered, with extra gap before item rows
- [ ] If the list gets long, print layout switches to two columns to help keep output to one page where possible, and each column repeats QTY/ITEM headers
- [ ] Item rows alternate background color for readability (instead of horizontal row borders), using table rows
- [ ] Font sizing looks consistent regardless of item count
- [ ] Printed page fits on one A4 sheet (210mm × 297mm) without clipping
- [ ] No buttons, header, nav, or other boxes appear in the print preview — only the single printed box's content
- [ ] Print the master list -> boxes and items flow across multiple pages with summary format BOX: ITEM(QTY), NEXTITEM(QTY), ...

## Persistence
- [ ] Add boxes/items, refresh the page -> all data is still present
- [ ] Data survives closing and reopening the browser tab
- [ ] Corrupted or missing localStorage value does not crash the app on load
