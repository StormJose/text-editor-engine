
import type { Document } from "../document/document";
import type { History } from "./history";
import type { Selection } from "./selection";

export interface EditorState {
  readonly doc: Document;
  readonly selection: Selection | null;
  readonly history: History;
}
