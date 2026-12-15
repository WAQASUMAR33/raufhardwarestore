/**
 * Shared Excel-style 4-way arrow-key & Enter cell navigation + row utilities
 * for POS transaction tables (Sales, Purchases, Quotations, Sale Returns, Orders).
 */

export const GRID_ROW_TINTS = [
  '#e8f4fd',
  '#e8f8f0',
  '#f3e8fd',
  '#fef9e7',
  '#fdecea',
  '#e8f6fd',
];

export function getGridRowBg(rowIndex, isFlashed = false) {
  if (isFlashed) return '#bbf7d0';
  return GRID_ROW_TINTS[rowIndex % GRID_ROW_TINTS.length];
}

export function createRowKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `row-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Tag an editable cell input for 4-way arrow + Enter navigation. */
export function gridNavProps(rowIndex, colKey) {
  return {
    'data-grid-row': String(rowIndex),
    'data-grid-col': String(colKey),
  };
}

/** Guard number inputs against accidental scroll-wheel increments/decrements. */
export function gridNumberWheelGuard(e) {
  if (e?.currentTarget) {
    e.currentTarget.blur();
  }
}

/** Swap an item up/down by delta (-1 or +1). Returns a new array. */
export function moveGridRow(items, index, delta) {
  const nextIndex = index + delta;
  if (!Array.isArray(items) || nextIndex < 0 || nextIndex >= items.length) {
    return items;
  }
  const copy = [...items];
  const [moved] = copy.splice(index, 1);
  copy.splice(nextIndex, 0, moved);
  return copy;
}

/** Insert N deep-cloned copies directly below `index` with fresh unique row keys. */
export function duplicateGridRow(items, index, count = 1, keyField = '_rowKey') {
  if (!Array.isArray(items) || index < 0 || index >= items.length) return items;
  const safeCount = Math.max(1, Math.min(100, parseInt(count, 10) || 1));
  const source = items[index];
  const clones = [];
  for (let i = 0; i < safeCount; i += 1) {
    const cloned = {
      ...source,
      [keyField]: createRowKey(),
    };
    if ('id' in source && typeof source.id === 'string') {
      cloned.id = createRowKey();
    } else if ('id' in source && typeof source.id === 'number') {
      cloned.id = Date.now() + Math.floor(Math.random() * 100000) + i + 1;
    }
    clones.push(cloned);
  }
  const copy = [...items];
  copy.splice(index + 1, 0, ...clones);
  return copy;
}

function isInputVisibleAndEnabled(el) {
  if (!el || el.disabled || el.readOnly) return false;
  if (el.offsetParent === null) return false;
  return true;
}

function focusAndSelectInput(input) {
  if (!input) return;
  input.focus();
  try {
    if (typeof input.select === 'function') {
      input.select();
    }
  } catch {
    /* ignore selection errors on non-text inputs */
  }
}

function canNavigateHorizontally(input, direction) {
  const inputType = String(input.type || 'text').toLowerCase();
  if (inputType === 'number') return true;

  const val = String(input.value ?? '');
  if (val.length === 0) return true;

  let start = null;
  let end = null;
  try {
    start = input.selectionStart;
    end = input.selectionEnd;
  } catch {
    return true;
  }

  if (start === null || end === null) return true;
  // Entire text selected -> allow horizontal navigation immediately
  if (start === 0 && end === val.length) return true;
  if (direction === 'left') return start === 0 && end === 0;
  if (direction === 'right') return start === val.length && end === val.length;
  return false;
}

/**
 * 4-way arrow key + Enter navigation handler for editable POS tables.
 * Attach to <TableContainer onKeyDown={(e) => handleGridKeyDown(e, columnOrder, options)}>.
 *
 * @param {KeyboardEvent} e
 * @param {string[]} [columnOrder] - Ordered list of col keys for vertical fallback
 * @param {Object} [options]
 * @param {Function} [options.onReachEnd] - Called when pressing Enter on the very last cell
 */
export function handleGridKeyDown(e, columnOrder = [], options = {}) {
  const key = e.key;
  if (
    key !== 'ArrowUp' &&
    key !== 'ArrowDown' &&
    key !== 'ArrowLeft' &&
    key !== 'ArrowRight' &&
    key !== 'Enter'
  ) {
    return;
  }

  const target = e.target;
  if (!target || target.tagName !== 'INPUT' || !target.hasAttribute('data-grid-row')) {
    return;
  }

  const container =
    target.closest('[data-grid-container]') ||
    target.closest('table') ||
    e.currentTarget;
  if (!container) return;

  const allInputs = Array.from(container.querySelectorAll('input[data-grid-row]')).filter(
    isInputVisibleAndEnabled
  );
  if (allInputs.length === 0) return;

  const currentIndex = allInputs.indexOf(target);
  if (currentIndex === -1) return;

  const currentRow = parseInt(target.getAttribute('data-grid-row') || '0', 10);
  const currentCol = target.getAttribute('data-grid-col') || '';

  if (key === 'ArrowUp' || key === 'ArrowDown') {
    e.preventDefault();
    const targetRow = key === 'ArrowUp' ? currentRow - 1 : currentRow + 1;
    if (targetRow < 0) return;

    const rowInputs = allInputs.filter(
      (el) => parseInt(el.getAttribute('data-grid-row') || '-1', 10) === targetRow
    );
    if (rowInputs.length === 0) return;

    // Exact column match first
    let nextInput = rowInputs.find((el) => el.getAttribute('data-grid-col') === currentCol);

    // Fallback to nearest column index in columnOrder
    if (!nextInput && columnOrder.length > 0) {
      const colIdx = columnOrder.indexOf(currentCol);
      if (colIdx !== -1) {
        let bestDist = Infinity;
        for (const el of rowInputs) {
          const elColIdx = columnOrder.indexOf(el.getAttribute('data-grid-col') || '');
          if (elColIdx !== -1) {
            const dist = Math.abs(elColIdx - colIdx);
            if (dist < bestDist) {
              bestDist = dist;
              nextInput = el;
            }
          }
        }
      }
    }

    focusAndSelectInput(nextInput || rowInputs[0]);
    return;
  }

  if (key === 'ArrowLeft') {
    if (!canNavigateHorizontally(target, 'left')) return;
    if (currentIndex > 0) {
      e.preventDefault();
      focusAndSelectInput(allInputs[currentIndex - 1]);
    }
    return;
  }

  if (key === 'ArrowRight') {
    if (!canNavigateHorizontally(target, 'right')) return;
    if (currentIndex < allInputs.length - 1) {
      e.preventDefault();
      focusAndSelectInput(allInputs[currentIndex + 1]);
    }
    return;
  }

  if (key === 'Enter') {
    e.preventDefault();
    if (currentIndex < allInputs.length - 1) {
      focusAndSelectInput(allInputs[currentIndex + 1]);
    } else if (typeof options.onReachEnd === 'function') {
      options.onReachEnd();
    }
  }
}
