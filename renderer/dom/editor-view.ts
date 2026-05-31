import { DefaultEditorController } from "../../application/editor-controller";
import { buildSelectionTransaction } from "../../commands/build-selection-transaction";
import { DeleteContentBackwardCommand } from "../../commands/delete-content-backward";
import { InsertTextCommand } from "../../commands/insert-text";
import { SplitBlockCommand } from "../../commands/split-block";
import { selectionTransaction } from "../../operations/apply-transaction";
import { EditorState } from "../../state/editor-state";
import { Selection } from "../../state/selection";
import { CompositionSession } from "./contracts/render";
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
  readonly #onBeforeInput: (e: InputEvent) => void;
  readonly #onKeyDown: (e: KeyboardEvent) => void;

  readonly #onCompositionStart: (e: CompositionEvent) => void;
  readonly #onCompositionUpdate: (e: CompositionEvent) => void;
  readonly #onCompositionEnd: (e: CompositionEvent) => void;

  readonly #unsubscribe: () => void;

  #prevSelection: Selection | null = null;
  #isApplyingSelection: boolean;

  #isComposing: boolean = false;
  #composition: CompositionSession | null = null;

  #ignoreNextInsertText: boolean = false;

  constructor(container: HTMLElement, controller: DefaultEditorController) {
    this.#container = container;
    this.#mapping = new DOMMapping();
    this.#controller = controller;
    this.#isApplyingSelection = false;
    initialRender(this.#container, controller.getState(), this.#mapping);

    this.#unsubscribe = controller.subscribe(
      (state: EditorState, dirtyIds: ReadonlySet<string>) => {
        this.#update(state, dirtyIds);
      },
    );

    this.#onSelectionChange = () => {
      if (this.#isApplyingSelection) return;
      if (this.#isComposing) return;

      const selection = readSelectionFromDOM(
        this.#controller.getState().doc,
        this.#mapping,
        this.#container,
      );

      if (!selection) return;

      this.#controller.dispatch(buildSelectionTransaction(selection));
    };

    this.#onBeforeInput = (e: InputEvent) => {
      const isCompositionInput =
        e.isComposing ||
        e.inputType === "insertCompositionText" ||
        e.inputType === "deleteCompositionText";

      if (isCompositionInput) {
        return;
      }

      switch (e.inputType) {
        case "insertText": {
          e.preventDefault();
          if (!e.data) return;

          const transaction = InsertTextCommand.execute(
            this.#controller.getState(),
            e.data,
          );

          if (transaction) this.#controller.dispatch(transaction);
          break;
        }
        case "deleteContentBackward": {
          e.preventDefault();
          const transaction = DeleteContentBackwardCommand.execute(
            this.#controller.getState(),
          );
          if (transaction) this.#controller.dispatch(transaction);
          break;
        }

        default: {
          e.preventDefault();
          return;
        }
      }
    };

    this.#onKeyDown = (e: KeyboardEvent) => {
      // e.preventDefault();
      if (this.#isComposing || e.isComposing) return;

      if (e.key === "Enter") {
        e.preventDefault();
        const transaction = SplitBlockCommand.execute(
          this.#controller.getState(),
        );
        if (transaction) this.#controller.dispatch(transaction);
      }
    };

    // composition
    this.#onCompositionStart = (e: CompositionEvent) => {
      this.#isComposing = true;

      this.#composition = {
        baseSelection: this.#controller.getState().selection,
        data: "",
      };
    };

    this.#onCompositionUpdate = (e: CompositionEvent) => {
      if (!this.#composition) return;

      this.#composition.data = e.data ?? "";
    };

    this.#onCompositionEnd = (e: CompositionEvent) => {
      const session = this.#composition;

      this.#isComposing = false;
      this.#composition = null;

      if (!session) return;

      const committedText = e.data ?? session.data ?? "";

      if (!committedText) return;

      const state = this.#controller.getState();

      const transaction = InsertTextCommand.execute(
        {
          ...state,
          selection: session.baseSelection,
        },
        committedText,
      );

      if (transaction) {
        this.#ignoreNextInsertText = true;
        this.#controller.dispatch(transaction);
      }
    };

    document.addEventListener("selectionchange", this.#onSelectionChange);
    this.#container.addEventListener("beforeinput", this.#onBeforeInput);
    this.#container.addEventListener("keydown", this.#onKeyDown);

    this.#container.setAttribute("contenteditable", "true");
    // composition
    this.#container.addEventListener(
      "compositionstart",
      this.#onCompositionStart,
    );
    this.#container.addEventListener(
      "compositionupdate",
      this.#onCompositionUpdate,
    );
    this.#container.addEventListener("compositionend", this.#onCompositionEnd);
  }

  #update(state: EditorState, dirtyIds: ReadonlySet<string>): void {
    if (this.#isComposing) return;

    const docRoot = this.#container.querySelector<HTMLElement>(
      '[data-editor-root="true"]',
    );
    incrementalRender(this.#container, docRoot, state, dirtyIds, this.#mapping);

    if (!selectionsEqual(this.#prevSelection, state.selection)) {
      this.#isApplyingSelection = true;
      try {
        restoreSelection(state.selection, state.doc, this.#mapping);
        this.#prevSelection = state.selection;
      } finally {
        this.#isApplyingSelection = false;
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

    // composition
    this.#container.removeEventListener(
      "compositionstart",
      this.#onCompositionStart,
    );
    this.#container.removeEventListener(
      "compositionupdate",
      this.#onCompositionUpdate,
    );
    this.#container.removeEventListener(
      "compositionend",
      this.#onCompositionEnd,
    );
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