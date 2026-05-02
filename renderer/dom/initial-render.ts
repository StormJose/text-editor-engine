import { EditorState } from "../../state/editor-state";
import { DOMMapping } from "./dom-mapping";
import { RenderContext } from "./contracts/render";
import { createDOMNode } from "./create-dom-node";

export function initialRender(
    container: HTMLElement,
    state: EditorState,
    mapping: DOMMapping

): void {
    container.innerHTML = "";

    const ctx: RenderContext = {
        selection: state.selection
    };

    const documentElement = createDOMNode(state.doc, ctx, mapping);
    container.appendChild(documentElement);

    mapping.reconcile(state.doc, (nodeId) => container.querySelector<HTMLElement>(`[data-node-id="${nodeId}"]`) )

}