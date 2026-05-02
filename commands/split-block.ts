export type { Selection } from "../state/selection";
import { Operation } from "../operations/operations";
import { Selection } from "../state/selection";
import { generateID } from "../utils/generate-id";
import type { Command } from "./contracts/command";
import { createMeta } from "./create-meta";

export const SplitBlockCommand: Command = {
  name: "split_block",
  execute(state) {
    const selection = state.selection;
    if (!selection) return null;

    const { anchor, focus } = selection;

    // Only handle collapsed selections for now
    // Range selection would require a delete_range first
    if (anchor.blockId !== focus.blockId) return null;

    const start = Math.min(anchor.offset, focus.offset);
    const end = Math.max(anchor.offset, focus.offset);

    const ops: Operation[] = [];

    // If range selected, delete it first then split
    if (start !== end) {
      ops.push({
        type: "delete_range",
        blockId: anchor.blockId,
        offset: start,
        length: end - start,
      });
    }

    const newBlockId = generateID();

    ops.push({
      type: "split_block",
      blockId: anchor.blockId,
      offset: start,
      newBlockId,
    });

    // Cursor lands at offset 0 of the new paragraph
    const postOpSelection: Selection = {
      anchor: { blockId: newBlockId, offset: 0 },
      focus: { blockId: newBlockId, offset: 0 },
    };

    return {
      operations: ops,
      meta: createMeta("local", postOpSelection),
    };
  },
};
