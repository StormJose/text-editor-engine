import { ParagraphNode } from "../../document/nodes/paragraph";
import { Point, Selection } from "../../state/selection";
import { DOMMapping } from "./dom-mapping";

export function readSelectionFromDOM(
  doc: Document,
  mapping: DOMMapping,
  container: HTMLElement,
): Selection | null {
  const domSelection = window.getSelection();
  if (!domSelection || domSelection.rangeCount === 0) return null;

  const anchor = resolvePointFromDOM(
    domSelection.anchorNode,
    domSelection.anchorOffset,
    doc,
    mapping,
    container,
  );

  const focus = resolvePointFromDOM(
    domSelection.focusNode,
    domSelection.focusOffset,
    doc,
    mapping,
    container,
  );

  if (!anchor || !focus) return null;

  return { anchor, focus };
}


function resolvePointFromDOM(
  domNode: globalThis.Node | null,
  domOffset: number,
  doc: Document,
  mapping: DOMMapping,
  container: HTMLElement,
): Point | null {
  if (!domNode) return null;

  // Walk up to the nearest span with data-node-id
  const spanEl =
    domNode.nodeType === Node.TEXT_NODE
      ? domNode.parentElement
      : (domNode as HTMLElement);

  if (!spanEl || !container.contains(spanEl)) return null;

  // Resolve text node ID from the span
  const textNodeId = mapping.getNodeId(spanEl);
  if (!textNodeId) return null;

  // Find the paragraph that owns this text node
  const block = doc.children.find(
    (b) =>
      b.type === "paragraph" && b.children.some((c) => c.id === textNodeId),
  ) as ParagraphNode | undefined;

  if (!block) return null;

  // Translate local offset to linear offset within the paragraph
  const linearOffset = toLinearOffset(block, textNodeId, domOffset);
  if (linearOffset === null) return null;

  return { blockId: block.id, offset: linearOffset };
}

// ─────────────────────────────────────────────
// Sums character lengths of all preceding text nodes
// to convert a local offset into a paragraph-level
// linear offset.
// ─────────────────────────────────────────────

function toLinearOffset(
  block: ParagraphNode,
  textNodeId: string,
  localOffset: number,
): number | null {
  let linear = 0;

  for (const inline of block.children) {
    if (inline.type !== "text") continue;
    if (inline.id === textNodeId) return linear + localOffset;
    linear += inline.text.length;
  }

  return null;
}
