import { Transaction } from "../operations/contracts/transaction";

export interface History {
  undo: Transaction[];
  redo: Transaction[];
}
