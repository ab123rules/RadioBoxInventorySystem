import React, { useState, useEffect } from "react";
import BoxCard from "./components/BoxCard";
import PrintView from "./components/PrintView";
import { loadBoxes, saveBoxes } from "./utils/storage";
import "./styles/index.css";

/**
 * App
 * ---
 * Root component. Owns the entire data model for the app: the list of
 * boxes, each with a list of items. All mutations (add/rename/delete
 * box or item, adjust quantity) live here as handler functions passed
 * down as props, following a standard "lift state up" React pattern --
 * BoxCard and ItemRow are purely presentational plus local UI state
 * (like "am I currently editing this name").
 *
 * State:
 *  - boxes: [{ id, name, items: [{ id, name, quantity }] }]
 *    the full data model, persisted to localStorage on every change
 *  - printTarget: null, { type: "box", boxId }, or { type: "master" }.
 *    Kept separate from `boxes` because it's transient UI/print state,
 *    not data that should be saved.
 *
 * localStorage sync:
 *  - On mount, boxes are loaded once from localStorage (see the
 *    initializer function passed to useState below).
 *  - On every change to `boxes`, a useEffect writes the new value back
 *    to localStorage, so a page refresh never loses data.
 */

// Generates a reasonably unique id without pulling in a uuid package --
// good enough for a local, single-user app with no id collisions across
// devices to worry about.
function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  // Lazy initializer so loadBoxes() only ever runs once, on first render,
  // instead of on every re-render.
  const [boxes, setBoxes] = useState(() => loadBoxes());
  const [newBoxName, setNewBoxName] = useState("");
  const [printTarget, setPrintTarget] = useState(null);

  // Persist to localStorage whenever the box list changes.
  useEffect(() => {
    saveBoxes(boxes);
  }, [boxes]);

  // When anything is queued for printing, trigger the browser print
  // dialog on the next tick so PrintView has already rendered, then
  // clear the queue once the dialog closes so a normal Ctrl+P later
  // doesn't reprint stale content.
  useEffect(() => {
    if (printTarget === null) return;

    const timer = setTimeout(() => window.print(), 50);

    function handleAfterPrint() {
      setPrintTarget(null);
    }
    window.addEventListener("afterprint", handleAfterPrint);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, [printTarget]);

  function handleAddBox(e) {
    e.preventDefault();
    const trimmed = newBoxName.trim();
    if (trimmed.length === 0) return;
    setBoxes((prev) => [...prev, { id: generateId(), name: trimmed, items: [] }]);
    setNewBoxName("");
  }

  function handleRenameBox(boxId, newName) {
    setBoxes((prev) =>
      prev.map((box) => (box.id === boxId ? { ...box, name: newName } : box))
    );
  }

  function handleDeleteBox(boxId) {
    setBoxes((prev) => prev.filter((box) => box.id !== boxId));
  }

  function handleAddItem(boxId, itemName, quantity = 1) {
    setBoxes((prev) =>
      prev.map((box) =>
        box.id === boxId
          ? {
              ...box,
              items: [
                ...box.items,
                { id: generateId(), name: itemName, quantity: Math.max(1, quantity) },
              ],
            }
          : box
      )
    );
  }

  function handleRenameItem(boxId, itemId, newName) {
    setBoxes((prev) =>
      prev.map((box) =>
        box.id !== boxId
          ? box
          : {
              ...box,
              items: box.items.map((item) =>
                item.id === itemId ? { ...item, name: newName } : item
              ),
            }
      )
    );
  }

  function handleChangeItemQuantity(boxId, itemId, newQuantity) {
    // Floor of 1 is enforced again here as a safety net, even though
    // ItemRow already prevents it at the UI layer -- state updates
    // should never trust the caller blindly.
    const safeQuantity = Math.max(1, newQuantity);
    setBoxes((prev) =>
      prev.map((box) =>
        box.id !== boxId
          ? box
          : {
              ...box,
              items: box.items.map((item) =>
                item.id === itemId ? { ...item, quantity: safeQuantity } : item
              ),
            }
      )
    );
  }

  function handleDeleteItem(boxId, itemId) {
    setBoxes((prev) =>
      prev.map((box) =>
        box.id !== boxId
          ? box
          : { ...box, items: box.items.filter((item) => item.id !== itemId) }
      )
    );
  }

  function handlePrint(boxId) {
    setPrintTarget({ type: "box", boxId });
  }

  function handlePrintMasterList() {
    setPrintTarget({ type: "master" });
  }

  const boxToPrint =
    printTarget?.type === "box"
      ? boxes.find((box) => box.id === printTarget.boxId) || null
      : null;

  const shouldPrintMasterList = printTarget?.type === "master";

  return (
    <div className="app">
      {/* Normal on-screen UI. Hidden entirely during print via the
          `.app` selector in the print media query in index.css. */}
      <div className="app-chrome">
        <header className="app-header">
          <div className="app-header-copy">
            <h1>Box Inventory Tracker</h1>
            <p className="app-subtitle">Keep track of what's in every box.</p>
          </div>
          <button
            type="button"
            className="secondary-button app-master-print-button"
            onClick={handlePrintMasterList}
          >
            Print Master List
          </button>
        </header>

        <form className="add-box-form" onSubmit={handleAddBox}>
          <input
            className="text-input"
            placeholder="New box name..."
            value={newBoxName}
            onChange={(e) => setNewBoxName(e.target.value)}
          />
          <button type="submit" className="primary-button">
            Add Box
          </button>
        </form>

        {boxes.length === 0 && (
          <p className="empty-state">No boxes yet. Create one above to get started.</p>
        )}

        <div className="box-grid">
          {boxes.map((box) => (
            <BoxCard
              key={box.id}
              box={box}
              onRenameBox={handleRenameBox}
              onDeleteBox={handleDeleteBox}
              onAddItem={handleAddItem}
              onRenameItem={handleRenameItem}
              onChangeItemQuantity={handleChangeItemQuantity}
              onDeleteItem={handleDeleteItem}
              onPrint={handlePrint}
            />
          ))}
        </div>
      </div>

      {/* Print-only content. Invisible on screen, shown only inside
          @media print (see index.css), and only for the box currently
          queued via printTarget. */}
      <PrintView
        box={boxToPrint}
        boxes={boxes}
        printMode={shouldPrintMasterList ? "master" : "box"}
      />
    </div>
  );
}

/**
 * QA CHECKLIST (manual test pass before shipping changes)
 * ---------------------------------------------------------------
 * Boxes
 *   [ ] Create a box with a name -> appears in the grid
 *   [ ] Create a box with blank/whitespace-only name -> rejected, no
 *       empty box added
 *   [ ] Rename a box (click name, edit, Enter to save, Escape to cancel)
 *   [ ] Delete a box -> confirm dialog appears, cancel keeps the box,
 *       confirm removes it and its items
 *
 * Items
 *   [ ] Add an item to a box with the quantity adjuster -> appears with
 *       the chosen quantity
 *   [ ] Add an item with blank name -> rejected
 *   [ ] Rename an item (click name, edit, Enter/blur to save, Escape to cancel)
 *   [ ] Delete an item -> removed from the list immediately
 *
 * Quantity edge cases
 *   [ ] Quantity starts at 1 for new items
 *   [ ] Pressing "-" at quantity 1 does nothing (button is disabled)
 *   [ ] Pressing "+" increments with no upper bound
 *   [ ] Typing a quantity directly into the number field updates state
 *   [ ] Typing 0 or a negative number into the field is ignored/blocked
 *   [ ] Clearing the number field does not crash the app
 *
 * Print layout
 *   [ ] Print a box with items -> qty-first layout keeps quantity and
 *       item on one line with a clear divider between them
 *   [ ] Print a box with 0 items -> shows "No items in this box" message
 *   [ ] Box name renders larger, centered, with extra gap before item rows
 *   [ ] If the list gets long, print layout switches to two columns to
 *       help keep output to one page where possible, and each column
 *       repeats QTY/ITEM headers
 *   [ ] Item rows alternate background color for readability (instead
 *       of horizontal row borders), using table rows
 *   [ ] Font sizing looks consistent regardless of item count
 *   [ ] Printed page fits on one A4 sheet (210mm x 297mm) without clipping
 *   [ ] No buttons, header, nav, or other boxes appear anywhere in the
 *       print preview -- only the single printed box's content
 *   [ ] Print the master list -> boxes and items flow across multiple pages
 *       with summary format BOX: ITEM(QTY), NEXTITEM(QTY), ...
 *
 * Persistence
 *   [ ] Add boxes/items, refresh the page -> all data is still present
 *   [ ] Data survives closing and reopening the browser tab
 *   [ ] Corrupted/missing localStorage value does not crash the app on load
 * ---------------------------------------------------------------
 */
