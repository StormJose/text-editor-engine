import { InlineNode } from "./inline";

export interface ParagraphNode {
  id: string;
  type: "paragraph";
  children: InlineNode[];
}
