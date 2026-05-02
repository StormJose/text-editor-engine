import { DefaultEditorController } from "../../application/editor-controller";
import { buildSelectionTransaction } from "../../commands/build-selection-transaction";
import { DeleteContentBackwardCommand } from "../../commands/delete-content-backward";
import { InsertTextCommand } from "../../commands/insert-text";
import { SplitBlockCommand } from "../../commands/split-block";
import { selectionTransaction } from "../../operations/apply-transaction";
import { EditorState } from "../../state/editor-state";
import { Selection } from "../../state/selection";
import { DOMMapping } from "./dom-mapping";
import { readSelectionFromDOM } from "./dom-to-selection";
import { incrementalRender } from "./incremental-render";
import { initialRender } from "./initial-render";
import { restoreSelection } from "./restore-selection";

export class EditorView {
  readonly #container: HTMLElement;
  readonly #mapping: DOMMapping;
  readonly #controller: DefaultEditorController;
  // listeners
  readonly #onSelectionChange: () => void;
  readonly #onBeforeInput: (e:InputEvent) => void;
  readonly #onKeyDown: (e: KeyboardEvent) => void;
  readonly #unsubscribe: () => void;
  #prevSelection: Selection | null = null;
  #isApplyingSelection: boolean;

  constructor(container: HTMLElement, controller: DefaultEditorController) {
    this.#container = container;
    this.#mapping = new DOMMapping();
    this.#controller = controller
    this.#isApplyingSelection = false
    initialRender(this.#container, controller.getState() , this.#mapping);

    this.#unsubscribe = controller.subscribe((state:EditorState, dirtyIds: ReadonlySet<string>) => {
      this.#update(state, dirtyIds)
    })
    
    this.#onSelectionChange = () => {
      if (this.#isApplyingSelection) return;
  
      const selection = readSelectionFromDOM(this.#controller.getState().doc, this.#mapping, this.#container)

      if (!selection) return

      this.#controller.dispatch(
        buildSelectionTransaction(selection)
      )
    }

    this.#onBeforeInput = (e: InputEvent) => {
      e.preventDefault();

      switch (e.inputType) {
        case "insertText": {
          if (!e.data) return;
       
          const transaction = InsertTextCommand.execute(this.#controller.getState(),
          e.data
        );
        console.log("dispatching insertText transaction", transaction);

        if (transaction) this.#controller.dispatch(transaction);
        break;
        
        }
        case "deleteContentBackward": {
          const transaction = DeleteContentBackwardCommand.execute(this.#controller.getState());
          if (transaction) this.#controller.dispatch(transaction);
          break;
        }
      }
    }

    this.#onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const transaction = SplitBlockCommand.execute(
          this.#controller.getState()
        )
        if (transaction) this.#controller.dispatch(transaction);
      }
    }
    
    document.addEventListener("selectionchange", this.#onSelectionChange);
    this.#container.addEventListener("beforeinput", this.#onBeforeInput);
    this.#container.addEventListener("keydown", this.#onKeyDown);

    this.#container.setAttribute("contenteditable", "true");
  }

  #update(state: EditorState, dirtyIds: ReadonlySet<string>): void {

    const docRoot = this.#container.querySelector<HTMLElement>('[data-editor-root="true"]');
    incrementalRender(this.#container, docRoot, state, dirtyIds, this.#mapping);

    if (!selectionsEqual(this.#prevSelection, state.selection)) {
      this.#isApplyingSelection = true;
      try {

        restoreSelection(state.selection, state.doc, this.#mapping);
        this.#prevSelection = state.selection;
      } finally {
        this.#isApplyingSelection = false
      }
    }
  }

  destroy(): void {
    this.#unsubscribe();
    document.removeEventListener("selectionchange", this.#onSelectionChange);
    this.#container.removeEventListener("beforeinput", this.#onBeforeInput);
    this.#container.removeEventListener("keydown", this.#onKeyDown);
    this.#mapping.reset();
    this.#container.innerHTML = "";

    this.#container.removeAttribute("contenteditable");
  }
  // Future: update(state: EditorState) will call an incrementalRender
  // and pass the same #mapping instance through
}

function selectionsEqual(a: Selection | null, b: Selection | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;

  return (
    a.anchor.blockId === b.anchor.blockId &&
    a.anchor.offset === b.anchor.offset &&
    a.focus.blockId === b.focus.blockId &&
    a.focus.offset === b.focus.offset
  );
}