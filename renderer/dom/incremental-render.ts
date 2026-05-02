import { ParagraphNode } from "../../document/nodes/paragraph";
import { EditorState } from "../../state/editor-state";
import { DOMMapping } from "./dom-mapping";
import { RenderContext, renderNode } from "./render-node";

export function incrementalRender(
  container: HTMLElement,
  docRoot: HTMLElement,
  state: EditorState,
  dirtyIds: ReadonlySet<string>,
  mapping: DOMMapping,
): void {
  if (dirtyIds.size === 0) return;

  const ctx: RenderContext = { selection: state.selection };

  for (const blockId of dirtyIds) {
    const block = state.doc.children.find((b) => b.id === blockId);

    if (!block) {
      const el = mapping.getElement(blockId);
      el?.remove();
      mapping.unregister(blockId);
      continue;
    }

    const existingEl = mapping.getElement(blockId);

    if (!existingEl) {
      const newEl = renderNode(block, ctx);
      const blockIndex = state.doc.children.indexOf(block);
      insertAtIndex(docRoot, newEl, blockIndex);
    } else {
      reconcileParagraphChildren(existingEl, block, ctx, mapping);
    }
  }

  mapping.reconcile(state.doc, (nodeId) =>
    container.querySelector<HTMLElement>(`[data-node-id="${nodeId}"]`),
  );
}

function reconcileParagraphChildren(
  paragraphEl: HTMLElement,
  block: ParagraphNode,
  ctx: RenderContext,
  mapping: DOMMapping,
): void {
  paragraphEl.innerHTML = "";

  for (const inline of block.children) {
    const inlineEl = renderNode(inline, ctx);
    paragraphEl.appendChild(inlineEl);
    mapping.register(inline.id, inlineEl, "inline");
  }
}

export function insertAtIndex(
  parent: HTMLElement,
  element: HTMLElement,
  index: number,
): void {
  const children = Array.from(parent.children);
  console.log(children);
  if (index >= children.length) {
    parent.appendChild(element);
  } else {
   parent.insertBefore(element, children[index]);
  }
}