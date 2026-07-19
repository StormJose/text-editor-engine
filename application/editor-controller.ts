import { applyTransaction } from "../operations/apply-transaction";
import type { Transaction } from "../operations/contracts/transaction";
import type { EditorState } from "../state/editor-state"

export interface StateChangeListener {
    (state: EditorState, dirtyIds: ReadonlySet<string>): void;
}

export interface IEditorController {
    getState(): EditorState; 
    dispatch(transaction: Transaction): void;
    subscribe(listener: StateChangeListener): () => void;
}

export class DefaultEditorController implements IEditorController {
  #state: EditorState;
  #listeners: Set<StateChangeListener> = new Set();

  constructor(initialState: EditorState) {
    this.#state = initialState;
  }

  getState(): EditorState {
    return this.#state;
  }

  dispatch(transaction: Transaction): void {

    const [newState, dirtyIds] = applyTransaction(this.#state, transaction, transaction.meta.source)
    this.#state = newState

    for (const listener of this.#listeners) {
      listener(this.#state, dirtyIds);
    }
  }

  subscribe(listener: StateChangeListener): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }


}