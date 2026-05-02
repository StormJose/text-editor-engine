import { EditorState } from "../../state/editor-state";
import { RenderContext } from "./contracts/render";

export function reconcile(state: EditorState, dirtyNodeIds: Set<string>): void {

  if (dirtyNodeIds.size === 0) return;

  // Step 1: Save current selection (already in logical form)
  const savedSelection = state.selection;

  // Step 2: Build render context
  const ctx: RenderContext = {
    selection: savedSelection,
  };

  // Step 3: Reconcile each dirty node
  for (const nodeId of dirtyNodeIds) {
    const node = findNodeById(state.doc, nodeId);
    if (!node) continue;


    if (node.type === "text") {
      console.warn(
        `Text node ${nodeId} is dirty - operations should mark the parent paragraph as dirty instead.`,
      );
      continue;
    }

    reconcileNode(nodeId, state, ctx);
  }

  // Step 4: Restore selection
  restoreSelection(savedSelection, state);
}

export function insertAtIndex(
  parent: HTMLElement,
  element: HTMLElement,
  index: number,
): void {
  const children = Array.from(parent.children);

  if (index >= children.length) {
    parent.appendChild(element);
  } else {
    parent.insertBefore(element, children[index]);
  }
}
