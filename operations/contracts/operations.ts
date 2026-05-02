import { BlockNode } from "../../document/nodes/block";
import { TextMark } from "../../document/nodes/text";

export type Operation =
  | InsertTextOperation
  | DeleteRangeOperation
  | InsertBlockOperation
  | DeleteBlockOperation
  | SetSelectionOperation
  | SplitBlockOperation
  | MergeBlocksOperation
  | SplitTextOperation
  | AddMarksOperation
  | RemoveMarksOperation;

export type OperationSource = "local" | "undo" | "redo" | "remote";

interface BaseOperation {
  type: string;
}

export interface SetSelectionOperation extends BaseOperation {
  type: "set_selection";
  selection: Selection | null;
}

export interface InsertTextOperation extends BaseOperation {
  type: "insert_text";
  blockId: string;
  offset: number;
  text: string;
}

export interface InsertBlockOperation extends BaseOperation {
  type: "insert_block";
  afterBlockId: string;
  block: BlockNode;
}

export interface DeleteBlockOperation extends BaseOperation {
  type: "delete_block";
  blockId: string;
}

// export type InsertParagraphOperation = {
//   type: "insert_paragraph";
//   blockId: string;
//   offset: number;
//   newBlockId: string;
// };

export interface DeleteRangeOperation extends BaseOperation {
  type: "delete_range";
  blockId: string;
  offset: number;
  length: number;
}

export interface SplitBlockOperation extends BaseOperation {
  type: "split_block";
  blockId: string;
  offset: number;
  newBlockId: string;
}

export interface MergeBlocksOperation extends BaseOperation {
  type: "merge_blocks";
  sourceBlockId: string;
  targetBlockId: string;
}

export interface SplitTextOperation extends BaseOperation {
  type: "split_text";
  textNodeId: string;
  offsets: number[];
  newIds: string[];
}

export interface AddMarksOperation extends BaseOperation {
  type: "add_marks";
  textNodeId: string;
  marks: TextMark[];
}

export interface RemoveMarksOperation extends BaseOperation {
  type: "remove_marks";
  textNodeId: string;
  marks: TextMark[];
}
