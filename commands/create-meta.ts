import { OperationMeta } from "../operations/contracts/transaction";
import { Selection } from "../state/selection";
import { generateID } from "../utils/generate-id";

export function createMeta(
  source: OperationMeta["source"],
  selection?: Selection | null,
): OperationMeta {
  return {
    id: generateID(),
    timestamp: Date.now(),
    source,
    selection,
  };
}
