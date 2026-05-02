import { Document } from "../document/document";
import { DeleteBlockOperation } from "./operations";

/**
 * Delete a block from the document
 * Returns the updated document and the set of dirty node IDs
 */
export function deleteBlock(
  doc: Document,
  op: DeleteBlockOperation,
): [Document, Set<string>] {
  const newDoc = {
    ...doc,
    children: doc.children.filter((block) => block.id !== op.blockId),
  };

  // Mark the document as dirty (children array changed)
  const dirtyNodes = new Set([doc.id]);

  return [newDoc, dirtyNodes];
}
