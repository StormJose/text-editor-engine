import { Selection } from "../../state/selection";
import { Operation, OperationSource } from "./operations";

export interface OperationMeta {
  readonly id: string;
  readonly source: OperationSource;
  readonly timestamp: number;
  readonly author?: string;
  readonly selection?: Selection | null | undefined;
}

export interface Transaction {
  readonly operations: Operation[];
  readonly meta: OperationMeta;
}
