import { Document } from "../document/document";
import { InlineNode } from "../document/nodes/inline";
import { ParagraphNode } from "../document/nodes/paragraph";
import { DeleteRangeOperation } from "./operations";
import { resolveOffset } from "./helpers/resolve-offset";

/**
 * Delete a range of text within a text node
 * op.blockId is the TEXT NODE ID (not paragraph)
 * Returns the updated document and the paragraph ID as dirty
 */
export function deleteRange(
  doc: Document,
  op: DeleteRangeOperation,
): [Document, Set<string>, string] {
  // third return: captured text for inverse

  let capturedText = "";

  const newDoc = {
    ...doc,
    children: doc.children.map((block) => {
      if (block.id !== op.blockId) return block;

      // Capture the text being deleted before mutating
      const resolved = resolveOffset(block, op.offset);
      if (resolved) {
        capturedText = resolved.node.text.slice(
          resolved.localOffset,
          resolved.localOffset + op.length,
        );
      }

      return {
        ...block,
        children: applyDeletion(block, op.offset, op.length),
      };
    }),
  };

  const dirtyNodes = new Set<string>([op.blockId]);
  return [newDoc, dirtyNodes, capturedText];
}

function applyDeletion(
  block: ParagraphNode,
  offset: number,
  length: number,
): InlineNode[] {
  const resolved = resolveOffset(block, offset);
  if (!resolved) return block.children;

  return block.children.map((inline) => {
    if (inline.id !== resolved.node.id) return inline;
    if (inline.type !== "text") return inline;

    return {
      ...inline,
      text:
        inline.text.slice(0, resolved.localOffset) +
        inline.text.slice(resolved.localOffset + length),
    };
  });
}