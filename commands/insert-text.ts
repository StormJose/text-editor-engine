import type { Selection } from "../state/selection";
import type { Command } from "./contracts/command";
import { createMeta } from "./create-meta";

export const InsertTextCommand: Command<string> = {
  name: "insert_text",
  execute(state, text) {
    const selection = state.selection;
    if (!selection) return null;

    const { anchor, focus } = selection;
    if (anchor.blockId !== focus.blockId) return null;

    const start = Math.min(anchor.offset, focus.offset);
    const end = Math.max(anchor.offset, focus.offset);
    const ops = [];

    if (start !== end) {
      ops.push({
        type: "delete_range",
        blockId: anchor.blockId,
        offset: start,
        length: end - start,
      });
    }

    ops.push({
      type: "insert_text",
      blockId: anchor.blockId,
      offset: start,
      text,
    });
    
    // console.log("InsertTextCommand producing transaction", {
    //   ops,
    //   start,
    //   text,
    // });

    const postOpSelection: Selection = {
      anchor: { blockId: anchor.blockId, offset: start + text.length },
      focus: { blockId: anchor.blockId, offset: start + text.length },
    };

  
    return {
      operations: ops,
      meta: createMeta("local", postOpSelection),
    };
  },
};
