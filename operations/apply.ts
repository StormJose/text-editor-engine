import { EditorState } from "../state/editor-state";
import { Operation } from "./contracts/operations";
import { deleteRange } from "./delete-range";
import { insertText } from "./insert-text";
import { DeleteRangeOperation, InsertTextOperation, MergeBlocksOperation } from "./operations";
import { splitBlock } from "./split-block";

export function apply(
  state: EditorState,
  op: Operation,
): [EditorState, Operation | null, Set<string>] {
  
  const [newState, inverse, dirtyNodes] = applyOperation(state, op);

  return [newState, inverse, dirtyNodes];

}

export function applyOperation(
  state: EditorState,
  op: Operation,
): [EditorState, Operation | null, Set<string>] {
  switch (op.type) {
    case "insert_text": {
      const [newDoc, dirtyNodes] = insertText(state.doc, op);
      console.log("insert_text result", { newDoc, dirtyNodes });

      const inverse: DeleteRangeOperation = {
        type: "delete_range",
        blockId: op.blockId,
        offset: op.offset,
        length: op.text.length
      }

      return [{ ...state, doc: newDoc }, inverse, dirtyNodes];
    }

    case "delete_range": {
      const [newDoc, dirtyNodes, capturedText] = deleteRange(state.doc, op);

      const inverse: InsertTextOperation = {
        type: "insert_text",
        blockId: op.blockId, 
        offset: op.offset, 
        text: capturedText, 
      };

      return [{...state, doc: newDoc }, inverse, dirtyNodes];
    }

    case "split_block": {
      const [newDoc, dirtyNodes] = splitBlock(state.doc, op);

      const inverse: MergeBlocksOperation = {
        type: "merge_blocks",
        sourceBlockId: op.blockId,
        targetBlockId: op.newBlockId
      }

      return [{ ...state, doc: newDoc }, inverse, dirtyNodes];
    }

    // case "merge_blocks": {
    //   const [newDoc, dirtyNodes] = mergeBlocks(state.doc, op);
    //   return [{ ...state, doc: newDoc }, dirtyNodes];
    // }

    // case "delete_block": {
    //   const [newDoc, dirtyNodes] = deleteBlock(state.doc, op);
    //   return [{ ...state, doc: newDoc }, dirtyNodes];
    // }

    // case "split_text": {
    //   const [newDoc, dirtyNodes] = splitText(state.doc, op);
    //   return [{ ...state, doc: newDoc }, dirtyNodes];
    // }

    // case "add_marks": {
    //   const [newDoc, dirtyNodes] = addMarks(state.doc, op);
    //   return [{ ...state, doc: newDoc }, dirtyNodes];
    // }

    // case "remove_marks": {
    //   const [newDoc, dirtyNodes] = removeMarks(state.doc, op);
    //   return [{ ...state, doc: newDoc }, dirtyNodes];
    // }

    // case "set_selection": {
    //   return [{ ...state, selection: op.selection }, new Set()];
    // }

    default: {
      const _exhaustive: never = op;
      if (process.env.NODE_ENV === "development") {
        console.warn("applyOperation: unhandled op", _exhaustive);
      }
      return [state, null, new Set()];
    }
  }
}
