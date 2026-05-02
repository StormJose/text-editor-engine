import { ParagraphNode } from "../../document/nodes/paragraph";
import { TextNode } from "../../document/nodes/text";

/**
 * Resolves a linear character offset within a paragraph
 * to a specific text node and a local offset within that node.
 *
 * Linear offset counts characters across all inline children
 * left to right, treating the paragraph as a flat character sequence.
 *
 * @returns { node, localOffset } if the offset is in bounds, null otherwise
 */
export function resolveOffset(
  block: ParagraphNode,
  offset: number,
): { node: TextNode; localOffset: number } | null {
  if (offset < 0) return null;

  let remaining = offset;

  for (const child of block.children) {
    if (child.type !== "text") continue;

    // offset sits within this node
    if (remaining <= child.text.length) {
      return { node: child, localOffset: remaining };
    }

    remaining -= child.text.length;
  }

  return null; // offset is out of bounds
}
