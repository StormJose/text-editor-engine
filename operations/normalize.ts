import type { Document } from "../document/document";
import type  { InlineNode } from "../document/nodes/inline";
import type { ParagraphNode } from "../document/nodes/paragraph";
import type { TextMark, TextNode } from "../document/nodes/text";
import { generateID } from "../utils/generate-id";



function createEmptyTextNode(): TextNode {
    return {
        id: generateID(),
        type: "text",
        text: ""
    }
}

function createEmptyParagraph(): ParagraphNode {
  return {
    id: generateID(),
    type: "paragraph",
    children: [
      createEmptyTextNode()
    ],
  };
}

function sameMarks(a?: TextMark[], b?:TextMark[]):boolean {
    const left = a ?? [];
    const right = b ?? [];

    if (left.length !== right.length) return false;

    return left.every((mark) => right.includes(mark));
}

export function normalizeTextChildren(children: InlineNode[]): InlineNode[] {
    const normalized: TextNode[] = []

    for (const child of children) {
        if (child.type !== "text") continue;

        const previous = normalized[normalized.length - 1];

        if (previous && sameMarks(previous.marks, child.marks)) {
            normalized[normalized.length - 1] = {
                ...previous,
                text: previous.text + child.text
            }

            continue;
        }

        normalized.push(child)
    }

    const nonEmpty = normalized.filter((child) => child.text.length > 0);

    return nonEmpty.length > 0 ? nonEmpty : [createEmptyTextNode()];
}

export function normalizeParagraph(paragraph: ParagraphNode): ParagraphNode {
    return {
        ...paragraph,
        children: normalizeTextChildren(paragraph.children)
    }
}

export function normalizeDocument(doc: Document): Document {
  const paragraphs = doc.children.filter(
    (child): child is ParagraphNode => child.type === "paragraph",
  ).map(normalizeParagraph);

  return {
    ...doc,
    children: paragraphs.length > 0 ? paragraphs : [createEmptyParagraph()],
  };
}
