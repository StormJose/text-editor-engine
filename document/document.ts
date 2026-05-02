import { BlockNode } from "./nodes/block";

export interface Document {
  id: string;
  type: "document";
  children: BlockNode[];
}
