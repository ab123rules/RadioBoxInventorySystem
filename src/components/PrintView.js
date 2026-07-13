import React from "react";

/**
 * PrintView
 * ---------
 * Renders the print-only layout for exactly one box. This component is
 * mounted at the root of the app (see App.js) rather than inside the
 * BoxCard itself, so that when print CSS hides everything except
 * `.print-view`, the printed page shows only this content -- no nav,
 * no buttons, no other boxes.
 *
 * Props:
 *  - box: { id, name, items } | null  the box currently queued for
 *    printing. When null, this component renders nothing.
 *  - boxes: array of boxes used by the master list print mode
 *  - printMode: "box" | "master". "box" keeps the existing single
 *    box print flow; "master" prints every box and item across pages.
 *
 * State: none -- this is a pure presentational component. Which box
 * to show is owned by App.js (the "box to print" state), because
 * only one component should be responsible for deciding what's queued.
 *
 */
export default function PrintView({ box, boxes, printMode }) {
  if (printMode === "master") {
    return (
      <div className="print-view print-view-master">
        <h1 className="print-master-title">Box Inventory Master List</h1>
        <table className="print-table print-master-table">
          <thead>
            <tr>
              <th className="print-col-box">Box</th>
              <th className="print-col-item">Items (Qty)</th>
            </tr>
          </thead>
          <tbody>
            {boxes.length === 0 ? (
              <tr>
                <td className="print-empty-cell" colSpan={2}>
                  No boxes yet
                </td>
              </tr>
            ) : (
              boxes.map((currentBox) => {
                const summary =
                  currentBox.items.length === 0
                    ? "No items in this box"
                    : currentBox.items
                        .map((item) => `${item.name}(${item.quantity})`)
                        .join(", ");

                return (
                  <tr key={currentBox.id}>
                    <td className="print-box-cell">{currentBox.name}</td>
                    <td className="print-summary-cell">{summary}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    );
  }

  if (!box) return null;

  const count = box.items.length;
  const useTwoColumns = count >= 24;

  function renderBoxTable(items, keyPrefix) {
    return (
      <table className="print-table print-box-table" key={keyPrefix}>
        <thead>
          <tr>
            <th className="print-col-qty">Qty</th>
            <th className="print-col-item">Item</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={`${keyPrefix}-${item.id}`}>
              <td className="print-qty-cell">{item.quantity}</td>
              <td className="print-item-cell">{item.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  function renderAllItemsTable() {
    return renderBoxTable(box.items, "all-items");
  }

  return (
    <div className="print-view print-view-box">
      <h1 className="print-box-name">{box.name}</h1>
      {count === 0 ? (
        <div className="print-empty">No items in this box</div>
      ) : (
        useTwoColumns ? (
          <div className="print-box-tables print-box-tables-two-columns">
            {renderBoxTable(box.items.slice(0, Math.ceil(count / 2)), "col-a")}
            {renderBoxTable(box.items.slice(Math.ceil(count / 2)), "col-b")}
          </div>
        ) : (
          <div className="print-box-tables">{renderAllItemsTable()}</div>
        )
      )}
    </div>
  );
}
