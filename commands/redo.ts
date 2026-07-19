import { Command } from "./contracts/command";
import { createMeta } from "./create-meta";

export const RedoCommand: Command = {
  name: "redo",
  execute(state) {
    const tx = state.history.redo.at(-1);
    if (!tx) return null;
    return { ...tx, meta: createMeta("redo", tx.meta.selection) };
  },
};
