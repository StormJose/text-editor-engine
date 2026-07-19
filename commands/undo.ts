import type { Command } from "./contracts/command";
import { createMeta } from "./create-meta";

export const UndoCommand: Command = {
  name: "undo",
  execute(state) {
    const tx = state.history.undo.at(-1);
    if (!tx) return null;

    return { ...tx, meta: createMeta("undo", tx.meta.selection) };
  },
};
