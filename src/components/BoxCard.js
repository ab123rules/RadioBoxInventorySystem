import React, { useState } from "react";
import ItemRow from "./ItemRow";

/**
 * BoxCard
 * -------
 * Renders one box: its name (editable), its list of items (via
 * ItemRow), a form to add new items, and buttons to print or delete
 * the whole box.
 *
 * Props:
 *  - box: { id, name, items }  the box being rendered
 *  - onRenameBox(boxId, newName)
 *  - onDeleteBox(boxId)
 *  - onAddItem(boxId, itemName, quantity)
 *  - onRenameItem(boxId, itemId, newName)
 *  - onChangeItemQuantity(boxId, itemId, newQuantity)
 *  - onDeleteItem(boxId, itemId)
 *  - onPrint(boxId): tells the parent this box should become the
 *    active print target, then triggers window.print()
 *
 * Local state:
 *  - isEditingName / draftName: same inline-rename pattern as ItemRow,
 *    kept local since only this card cares about its own edit mode
 *  - newItemName: the text currently typed into the "add item" input
 */
export default function BoxCard({
  box,
  onRenameBox,
  onDeleteBox,
  onAddItem,
  onRenameItem,
  onChangeItemQuantity,
  onDeleteItem,
  onPrint,
}) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(box.name);
  const [newItemName, setNewItemName] = useState("");
  const [newItemQuantity, setNewItemQuantity] = useState(1);

  function commitBoxName() {
    const trimmed = draftName.trim();
    if (trimmed.length > 0) {
      onRenameBox(box.id, trimmed);
    } else {
      setDraftName(box.name);
    }
    setIsEditingName(false);
  }

  function handleBoxNameKeyDown(e) {
    if (e.key === "Enter") commitBoxName();
    if (e.key === "Escape") {
      setDraftName(box.name);
      setIsEditingName(false);
    }
  }

  function handleAddItem(e) {
    e.preventDefault();
    const trimmed = newItemName.trim();
    if (trimmed.length === 0) return;
    onAddItem(box.id, trimmed, newItemQuantity);
    setNewItemName("");
    setNewItemQuantity(1);
  }

  function handleDeleteBox() {
    // A lightweight confirm guards against accidental clicks wiping out
    // a whole box's contents -- there's no undo in this app.
    if (window.confirm(`Delete "${box.name}" and all its items?`)) {
      onDeleteBox(box.id);
    }
  }

  return (
    <div className="box-card">
      <div className="box-card-header">
        {isEditingName ? (
          <input
            className="text-input box-name-input"
            autoFocus
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            onBlur={commitBoxName}
            onKeyDown={handleBoxNameKeyDown}
          />
        ) : (
          <button
            className="box-name-button"
            onClick={() => setIsEditingName(true)}
            title="Click to rename"
          >
            {box.name}
          </button>
        )}

        <div className="box-card-actions">
          <button className="secondary-button" onClick={() => onPrint(box.id)}>
            Print
          </button>
          <button className="danger-button" onClick={handleDeleteBox}>
            Delete Box
          </button>
        </div>
      </div>

      <div className="item-list">
        {box.items.length === 0 && (
          <p className="empty-state">No items yet. Add one below.</p>
        )}
        {box.items.map((item) => (
          <ItemRow
            key={item.id}
            item={item}
            onRename={(itemId, name) => onRenameItem(box.id, itemId, name)}
            onChangeQuantity={(itemId, qty) =>
              onChangeItemQuantity(box.id, itemId, qty)
            }
            onDelete={(itemId) => onDeleteItem(box.id, itemId)}
          />
        ))}
      </div>

      <form className="add-item-form" onSubmit={handleAddItem}>
        <div className="add-item-main">
          <input
            className="text-input"
            placeholder="Add an item..."
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
          />
        </div>
        <div className="add-item-quantity" aria-label="New item quantity">
          <button
            type="button"
            className="qty-button"
            onClick={() => setNewItemQuantity((current) => Math.max(1, current - 1))}
            disabled={newItemQuantity <= 1}
            aria-label="Decrease new item quantity"
          >
            &minus;
          </button>
          <input
            className="qty-input add-item-qty-input"
            type="number"
            min="1"
            value={newItemQuantity}
            onChange={(e) => {
              const nextQuantity = parseInt(e.target.value, 10);
              if (!Number.isNaN(nextQuantity) && nextQuantity >= 1) {
                setNewItemQuantity(nextQuantity);
              }
            }}
            aria-label="Quantity for new item"
          />
          <button
            type="button"
            className="qty-button"
            onClick={() => setNewItemQuantity((current) => current + 1)}
            aria-label="Increase new item quantity"
          >
            +
          </button>
        </div>
        <button type="submit" className="primary-button">
          Add Item
        </button>
      </form>
    </div>
  );
}
