import { Transaction } from "../operations/contracts/transaction";
import { Selection } from "../state/selection";
import { generateID } from "../utils/generate-id";

export function buildSelectionTransaction(
  selection: Selection
): Transaction {
  return {
    operations: [],
    meta: {
      id: generateID(),
      source: "local",
      timestamp: Date.now(),
      selection,
    },
  };
}
