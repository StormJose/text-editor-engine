import { EditorState } from "../state/editor-state";
import { Selection } from "../state/selection";
import { generateID } from "../utils/generate-id";
import { apply } from "./apply";
import { Transaction } from "./contracts/transaction";
import { normalizeDocument } from "./normalize";
import { Operation, OperationSource } from "./operations";

/**
 * Apply a transaction (multiple operations) to the state
 * Returns the new state and accumulated dirty nodes from all operations
 */
export function applyTransaction(
  state: EditorState,
  transaction: Transaction,
  source: OperationSource = "local",
): [EditorState, Set<string>] {
  let nextState = state;
  const allDirtyNodes = new Set<string>();
  const inverseOps: Operation[] = [];

  for (const op of transaction.operations) {
    const [newState, inverseOp, dirtyNodes] = apply(nextState, op);
    nextState = newState;

    if (inverseOp !== null) {
      inverseOps.unshift(inverseOp);
    }

    dirtyNodes.forEach((id) => allDirtyNodes.add(id));
  }

  const nextSelection =
    transaction.meta.selection !== undefined
      ? transaction.meta.selection
      : nextState.selection;
  const normalizedDoc = normalizeDocument(nextState.doc);

  // Selection-only transactions (empty operations) have no inverse worth
  // recording — pushing them would bury real edits under no-op undo entries.
  const isUndoable =
    transaction.operations.length > 0 &&
    inverseOps.length === transaction.operations.length;

  const inverseTransaction: Transaction = {
    operations: inverseOps,
    meta: {
      id: generateID(),
      source,
      timestamp: Date.now(),
      selection: state.selection,
    },
  };
  
  let finalState: EditorState;
  switch (transaction.meta.source) {
    case "undo":
      finalState = {
        ...nextState,
        doc: normalizedDoc,
        selection: nextSelection,
        history: {
          undo: state.history.undo.slice(0, -1),
          redo: [...state.history.redo, inverseTransaction],
        },
      };
      break;

    case "redo":
      finalState = {
        ...nextState,
        doc: normalizedDoc,
        selection: nextSelection,
        history: {
          undo: [...state.history.undo, inverseTransaction],
          redo: state.history.redo.slice(0, -1),
        },
      };
      break;

    case "remote":
      finalState = {
        ...nextState,
        doc: normalizedDoc,
        selection: nextSelection,
        history: state.history,
      };
      break;

    case "local":
    default:
      finalState = {
        ...nextState,
        doc: normalizedDoc,
        selection: nextSelection,
        history: {
          undo: isUndoable
            ? [...state.history.undo, inverseTransaction]
            : state.history.undo,
          redo: [],
        },
      };
      break;
  }

  return [finalState, allDirtyNodes];
}

export function selectionTransaction(selection: Selection, currentState: EditorState): Transaction {
  return {
    operations: [],
    meta: {
      id: generateID(),
      source: "local",
      timestamp: Date.now(),
      selection
    }
  }
}
