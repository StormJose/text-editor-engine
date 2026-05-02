import { Document } from "../../document/document";
import { BlockNode } from "../../document/nodes/block";
import { InlineNode } from "../../document/nodes/inline";
import { RenderContext } from "./contracts/render";
import { DOMMapping } from "./dom-mapping";
import { renderNode } from "./render-node";

type RegistrableNode = Document | BlockNode | InlineNode;

/**
 * Renders a node to a DOM element, registers it in the mapping,
 * then recurses into children.
 *
 * Registration and rendering happen in the same pass so the mapping
 * is always consistent with what's in the DOM — no second walk needed.
 */
export function createDOMNode(
  node: RegistrableNode,
  ctx: RenderContext,
  mapping: DOMMapping,
): HTMLElement {
  const element = renderNode(node, ctx);

  const kind = node.type === "paragraph" ? "block" : "inline";
  mapping.register(node.id, element, kind);

  // Recurse into children if this node has them
  if (node.type === "paragraph") {
    for (const inline of node.children) {
      const inlineElement = createDOMNode(inline, ctx, mapping);
    
    }
  }

  return element;
}
