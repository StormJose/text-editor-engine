import type { Document } from "../document/document";
import type { InsertTextOperation } from "./contracts/operations";
import { resolveOffset } from "./helpers/resolve-offset";

/**
 * Insert text into a text node
 * op.blockId is the TEXT NODE ID (not paragraph)
 * Returns the updated document and the paragraph ID as dirty
 */
export function insertText(
  doc: Document,
  op: InsertTextOperation,
): [Document, Set<string>] {

  const dirtyNodes = new Set<string>();

  const newDoc = {
    ...doc,
    children: doc.children.map((block) => {
        
      if (block.id !== op.blockId) return block  

      if (block.type !== "paragraph") return block;

      const resolved = resolveOffset(block, op.offset);
      if (!resolved) return block;

      dirtyNodes.add(block.id);

      return {
        ...block,
        children: block.children.map((inline) => {
          // Only update the specific text node
          if (inline.id !== resolved.node.id) return inline;
          if (inline.type !== "text") return inline;

          return {
            ...inline,
            text:
              inline.text.slice(0, resolved.localOffset) +
              op.text +
              inline.text.slice(resolved.localOffset),
          };
        }),
      };
    }),
  };

  return [newDoc, dirtyNodes];
}
