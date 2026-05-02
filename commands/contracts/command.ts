import { Transaction } from "../../operations/contracts/transaction";
import { Operation } from "../../operations/operations";
import { EditorState } from "../../state/editor-state";

export type CommandResult = {
  operations: Operation[];
};

// Payload represents intent modifiers
export interface Command<Payload = void> {
  readonly name: string;

  execute(state: EditorState, payload: Payload): Transaction | null;
}
