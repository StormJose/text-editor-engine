// restore-selection.ts

import { Selection, Point } from "../../state/selection";
import { DOMMapping } from "./dom-mapping";
import { ParagraphNode } from "../../document/nodes/paragraph";
import { Document } from "../../document/document";

// ─────────────────────────────────────────────
// Public entry point
// Called by EditorView#update when selection has changed.
// ─────────────────────────────────────────────

export function restoreSelection(
  selection: Selection | null,
  doc: Document,
  mapping: DOMMapping,
): void {
  const domSelection = window.getSelection();
  if (!domSelection) return;

  if (!selection) {
    domSelection.removeAllRanges();
    return;
  }

  const anchorPosition = resolvePoint(selection.anchor, doc, mapping);
  const focusPosition = resolvePoint(selection.focus, doc, mapping);

  if (!anchorPosition || !focusPosition) return;

  // Avoid touching the DOM selection if it already matches —
  // unnecessary range assignments cause scroll jumps in some browsers.
  const range = document.createRange();
  range.setStart(anchorPosition.node, anchorPosition.offset);
  range.setEnd(focusPosition.node, focusPosition.offset);

  domSelection.removeAllRanges();
  domSelection.addRange(range);
}

// ─────────────────────────────────────────────
// Resolves a logical Point to a DOM text node + local offset.
// Returns null if the point can't be resolved (missing element,
// offset out of bounds) — caller skips the restore safely.
// ─────────────────────────────────────────────

function resolvePoint(
  point: Point,
  doc: Document,
  mapping: DOMMapping,
): { node: globalThis.Text; offset: number } | null {
  // Find the logical paragraph
  const block = doc.children.find((b) => b.id === point.blockId);
  if (!block || block.type !== "paragraph") return null;

  // Resolve which text node the linear offset falls in
  const resolved = resolveLinearOffset(block, point.offset);
  if (!resolved) return null;

  // Find the corresponding DOM span via the mapping
  const spanEl = mapping.getElement(resolved.textNodeId);
  // console.log("spanEl: ", spanEl)
  if (!spanEl) return null;

  // The actual DOM Text node is the first child of the <span>
  const domTextNode = spanEl.firstChild;
  if (!domTextNode || domTextNode.nodeType !== Node.TEXT_NODE) return null;

  return { node: domTextNode as globalThis.Text, offset: resolved.localOffset };
}

// ─────────────────────────────────────────────
// Translates a linear character offset within a paragraph
// to a specific text node ID + local offset within that node.
//
// "Linear offset" counts characters left-to-right across
// all inline children. E.g. for ["Hello", " world"]:
//   offset 0 → textNode[0], localOffset 0
//   offset 5 → textNode[0], localOffset 5  (end of "Hello")
//   offset 6 → textNode[1], localOffset 1  (" w")
// ─────────────────────────────────────────────

function resolveLinearOffset(
  block: ParagraphNode,
  offset: number,
): { textNodeId: string; localOffset: number } | null {
  let remaining = offset;

  for (const inline of block.children) {
    if (inline.type !== "text") continue;

    // <= allows placing cursor at the very end of this node
    // before spilling into the next one
    if (remaining <= inline.text.length) {
      return { textNodeId: inline.id, localOffset: remaining };
    }

    remaining -= inline.text.length;
  }

  return null;
}
