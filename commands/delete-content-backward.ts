import { Selection } from "../state/selection";
import { Command } from "./contracts/command";
import { createMeta } from "./create-meta";

export const DeleteContentBackwardCommand: Command = {
  name: "delete_content_backward",
  execute(state) {
    const selection = state.selection;
    if (!selection) return null;

    const { anchor, focus } = selection;
    const start = Math.min(anchor.offset, focus.offset);
    const end = Math.max(anchor.offset, focus.offset);
    const isCollapsed = start === end;

    // Case 1: collapsed at offset 0 — no-op until merge_blocks exists
    if (isCollapsed && start === 0) return null;

    // Case 2: collapsed in the middle — delete one character backward
    if (isCollapsed) {
      const postOpSelection: Selection = {
        anchor: { blockId: anchor.blockId, offset: start - 1 },
        focus: { blockId: anchor.blockId, offset: start - 1 },
      };

      return {
        operations: [
          {
            type: "delete_range",
            blockId: anchor.blockId,
            offset: start - 1,
            length: 1,
          },
        ],
        meta: createMeta("local", postOpSelection),
      };
    }

    // Case 3: range selected — delete the range, collapse to start
    if (anchor.blockId !== focus.blockId) return null;

    const postOpSelection: Selection = {
      anchor: { blockId: anchor.blockId, offset: start },
      focus: { blockId: anchor.blockId, offset: start },
    };

    return {
      operations: [
        {
          type: "delete_range",
          blockId: anchor.blockId,
          offset: start,
          length: end - start,
        },
      ],
      meta: createMeta("local", postOpSelection),
    };
  },
};
