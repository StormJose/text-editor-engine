import { Selection } from "../../../state/selection";

export interface RenderContext {
    selection: Selection | null;
}

export type CompositionSession = {
  baseSelection: Selection | null;
  data: string;
};

export type RenderOutput = HTMLElement 

export type NodeRenderer<T extends Node = Node> = (
    node: T,
    ctx: RenderContext
) => RenderOutput