
import "./App.css";
import { useEffect, useRef } from "react";
import { DefaultEditorController } from "../../../../application/editor-controller";
import { EditorView } from "../../../../renderer/dom/editor-view";
import type { EditorState } from "../../../../state/editor-state";

const initialState: EditorState = {
  doc: {
    id: "doc-1",
    type: "document",
    children: [
      {
        id: "para-1",
        type: "paragraph",
        children: [
          {
            id: "text-1",
            type: "text",
            text: "Hell",
            marks: ["bold"],
          },
          {
            id: "text-2",
            type: "text",
            text: "o wo",
            marks: ["bold"],
          },
          {
            id: "text-3",
            type: "text",
            text: "rld",
          },
        ],
      },
    ],
  },
  selection: null,
  history: { undo: [], redo: [] },
};

function Editor() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const controller = new DefaultEditorController(initialState);
    const view = new EditorView(containerRef.current, controller);

    return () => view.destroy();
  }, []);

  return <div ref={containerRef} />;
}

function App() {
  return (
    <div>
      <Editor />
    </div>
  );
}

export default App;