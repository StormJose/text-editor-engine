import { Selection } from "../../../state/selection";

export interface RenderContext {
    selection: Selection | null;
}

export type RenderOutput = HTMLElement 

export type NodeRenderer<T extends Node = Node> = (
    node: T,
    ctx: RenderContext
) => RenderOutput