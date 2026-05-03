"use client";
import { Editor } from "@monaco-editor/react";
import { MonacoBinding } from "y-monaco";
import { useRef } from "react";
import * as Y from "yjs";

export default function Home() {
  const editorRef = useRef(null);

  const handleMount = (editor: any) => {
    editorRef.current = editor;
  };

  return (
    <main className="h-screen w-full bg-gray-950 flex gap-4 p-2">
      <aside className="h-full w-1/4 bg-neutral-100 rounded-lg"></aside>
      <section className="w-3/4 h-full bg-neutral-800 rounded-lg overflow-hidden p-1">
        <Editor
          height="100%"
          defaultLanguage="javascript"
          defaultValue="// some comment"
          theme="vs-dark"
        />
      </section>
    </main>
  );
}
