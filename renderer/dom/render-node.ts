// render-node.ts

import type { Document } from "../../document/document";
import type { BlockNode } from "../../document/nodes/block";
import type{ InlineNode } from "../../document/nodes/inline"
import type{ ParagraphNode } from "../../document/nodes/paragraph"
import type{ TextNode } from "../../document/nodes/text"
import type { Selection } from "../../state/selection";

// ─────────────────────────────────────────────
// RenderContext
// ─────────────────────────────────────────────

/**
 * Passed through the render tree but never mutated.
 * Carries ambient state renderers may need to make
 * decisions — selection, future: decorations, theme, etc.
 */
export interface RenderContext {
  readonly selection: Selection | null;
}

// ─────────────────────────────────────────────
// Renderable union — the only types renderNode accepts.
// Adding a new node type to your contracts means adding
// it here and adding a case below. Nothing else changes.
// ─────────────────────────────────────────────

type RenderableNode = Document | BlockNode | InlineNode;

// ─────────────────────────────────────────────
// Public entry point
// ─────────────────────────────────────────────

/**
 * Pure construction — no mapping, no side effects.
 * Produces a DOM element for the given node and all its descendants.
 *
 * Invariant: this function never calls mapping.register().
 * Registration is exclusively createDOMNode's responsibility.
 */
export function renderNode(
  node: RenderableNode,
  ctx: RenderContext,
): HTMLElement {
  switch (node.type) {
    case "document":
      return renderDocument(node, ctx);
    case "paragraph":
      return renderParagraph(node, ctx);
    case "text":
      return renderText(node);
    default: {
      // Exhaustiveness check — if a new node type is added to
      // the union but not handled here, TypeScript will error.
      const _exhaustive: never = node;
      throw new Error(
        `No renderer for node type: ${(_exhaustive as RenderableNode).type}`,
      );
    }
  }
}

// ─────────────────────────────────────────────
// Renderers — each takes its specific contract type,
// not the broad union. CFA narrows automatically
// inside each case above, so these stay clean.
// ─────────────────────────────────────────────

function renderDocument(node: Document, ctx: RenderContext): HTMLElement {
  const el = document.createElement("div");
  el.dataset.editorRoot = "true";
  el.setAttribute("data-node-id", node.id);

  for (const child of node.children) {
    el.appendChild(renderNode(child, ctx));
  }

  return el;
}

function renderParagraph(node: ParagraphNode, ctx: RenderContext): HTMLElement {
  const el = document.createElement("p");
  el.setAttribute("data-node-id", node.id);
  el.setAttribute("data-type", "paragraph");

  for (const child of node.children) {
    el.appendChild(renderNode(child, ctx));
  }

  return el;
}

function renderText(node: TextNode): HTMLElement {
  const el = document.createElement("span");
  el.setAttribute("data-node-id", node.id);
  el.setAttribute("data-type", "text");
  el.textContent = node.text;

  if (node.marks && node.marks.length > 0) {
    for (const mark of node.marks) {
      el.classList.add(`mark-${mark}`);
    }
  }

  return el;
}
