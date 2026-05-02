import { Document } from "../document/document";
import { TextNode } from "../document/nodes/text";
import { resolveOffset } from "./helpers/resolve-offset";
import { SplitBlockOperation } from "./operations";
import { generateID } from "../utils/generate-id";
import { ParagraphNode } from "../document/nodes/paragraph";

export function splitBlock( 
  doc: Document,
  op: SplitBlockOperation,
): [Document, Set<string>] {
  const blockIndex = doc.children.findIndex((b) => b.id === op.blockId);
  if (blockIndex === -1) return [doc, new Set()];

  const block = doc.children[blockIndex];
  if (block.type !== "paragraph") return [doc, new Set()];

  const resolved = resolveOffset(block, op.offset);

  // Build before and after children
  const beforeChildren: TextNode [] = [];
  const afterChildren: TextNode[] = [];

  let accumulated = 0;

  for (const inline of block.children) {
    if (inline.type !== "text") continue;

    const nodeStart = accumulated;
    const nodeEnd = accumulated + inline.text.length;

    if (nodeEnd <= op.offset) {
      // entirely before split
      beforeChildren.push(inline);
    } else if (nodeStart >= op.offset) {
      // entirely after split
      afterChildren.push(inline);
    } else {
      // split falls inside this node
      const localOffset = op.offset - nodeStart;
      beforeChildren.push({
        ...inline,
        text: inline.text.slice(0, localOffset),
      });
      afterChildren.push({
        id: generateID(),
        type: "text",
        text: inline.text.slice(localOffset),
      });
    }

    accumulated += inline.text.length;
  }

  // Guarantee at least one text node per paragraph
  if (beforeChildren.length === 0) {
    beforeChildren.push({ id: generateID(), type: "text", text: "" });
  }
  if (afterChildren.length === 0) {
    afterChildren.push({ id: generateID(), type: "text", text: "" });
  }

  const updatedBlock: ParagraphNode = {
    ...block,
    children: beforeChildren,
  };

  const newBlock: ParagraphNode = {
    id: op.newBlockId,
    type: "paragraph",
    children: afterChildren,
  };

  const newChildren = [...doc.children];
  newChildren.splice(blockIndex, 1, updatedBlock, newBlock);

  const dirtyNodes = new Set([op.blockId, op.newBlockId]);

  return [{ ...doc, children: newChildren }, dirtyNodes];
}
