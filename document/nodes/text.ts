export type TextMark =
  | "bold"
  | "italic"
  | "underline"
  | "code"
  | "strikethrough";

export interface TextNode {
  id: string;
  type: "text";
  text: string;
  marks?: TextMark[];
}
