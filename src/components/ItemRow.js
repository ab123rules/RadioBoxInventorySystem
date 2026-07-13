import React, { useState } from "react";

/**
 * ItemRow
 * -------
 * Renders a single item inside a box: its name and quantity, with
 * controls to rename it, bump quantity up/down, and delete it.
 *
 * Props:
 *  - item: { id, name, quantity }  the item being rendered
 *  - onRename(itemId, newName): called when the user saves a new name
 *  - onChangeQuantity(itemId, newQuantity): called with the next
 *    quantity value whenever +/- is pressed or the number is edited
 *  - onDelete(itemId): called when the user deletes the item
 *
 * Local state:
 *  - isEditingName: whether the name field is currently an editable
 *    text input vs static text
 *  - draftName: the in-progress value of the name input while editing
 */
export default function ItemRow({ item, onRename, onChangeQuantity, onDelete }) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(item.name);

  // Commits the draft name (trimmed, and only if non-empty) and exits
  // edit mode. If the user cleared the field, we just revert instead
  // of allowing a blank item name.
  function commitName() {
    const trimmed = draftName.trim();
    if (trimmed.length > 0) {
      onRename(item.id, trimmed);
    } else {
      setDraftName(item.name);
    }
    setIsEditingName(false);
  }

  function handleNameKeyDown(e) {
    if (e.key === "Enter") commitName();
    if (e.key === "Escape") {
      setDraftName(item.name);
      setIsEditingName(false);
    }
  }

  // Quantity can never drop below 1 -- this is enforced here so every
  // caller (buttons, direct input) shares the same floor.
  function decrement() {
    onChangeQuantity(item.id, Math.max(1, item.quantity - 1));
  }

  function increment() {
    onChangeQuantity(item.id, item.quantity + 1);
  }

  function handleQuantityInput(e) {
    const value = parseInt(e.target.value, 10);
    // Ignore non-numeric input entirely; only commit valid positive integers.
    if (!Number.isNaN(value) && value >= 1) {
      onChangeQuantity(item.id, value);
    }
  }

  return (
    <div className="item-row">
      <div className="item-row-name">
        {isEditingName ? (
          <input
            className="text-input"
            autoFocus
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            onBlur={commitName}
            onKeyDown={handleNameKeyDown}
          />
        ) : (
          <button
            className="item-name-button"
            onClick={() => setIsEditingName(true)}
            title="Click to rename"
          >
            {item.name}
          </button>
        )}
      </div>

      <div className="item-row-quantity">
        <button
          className="qty-button"
          onClick={decrement}
          disabled={item.quantity <= 1}
          aria-label={`Decrease quantity of ${item.name}`}
        >
          &minus;
        </button>
        <input
          className="qty-input"
          type="number"
          min="1"
          value={item.quantity}
          onChange={handleQuantityInput}
          aria-label={`Quantity of ${item.name}`}
        />
        <button
          className="qty-button"
          onClick={increment}
          aria-label={`Increase quantity of ${item.name}`}
        >
          +
        </button>
      </div>

      <button
        className="delete-button"
        onClick={() => onDelete(item.id)}
        aria-label={`Delete ${item.name}`}
      >
        Delete
      </button>
    </div>
  );
}
