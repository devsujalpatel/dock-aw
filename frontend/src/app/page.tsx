"use client";
import { Editor } from "@monaco-editor/react";
import type * as monaco from "monaco-editor";
import { useEffect, useMemo, useRef, useState } from "react";
import * as Y from "yjs";
import { SocketIOProvider } from "y-socket.io";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [username, setUsername] = useState("");
  const [users, setUsers] = useState<{ username: string }[]>([]);

  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setUsername(params.get("username") || "");
  }, []);

  const yDoc = useMemo(() => new Y.Doc(), []);
  const yText = useMemo(() => yDoc.getText("monaco"), [yDoc]);

  useEffect(() => {
    if (username) {
      const provider = new SocketIOProvider(
        process.env.NEXT_SERVER_URL || "http://localhost:5000",
        "monaco",
        yDoc,
        { autoConnect: true },
      );

      provider.awareness.setLocalStateField("user", { username });

      const states = Array.from(provider.awareness.getStates().values());

      setUsers(
        states
          .filter((state) => state.user && state.user.username)
          .map((state) => state.user),
      );
      provider.awareness.on("change", () => {
        const states = Array.from(provider.awareness.getStates().values());
        setUsers(
          states
            .filter((state) => state.user && state.user.username)
            .map((state) => state.user),
        );
      });

      function handleBeforeUnload() {
        provider.awareness.setLocalStateField("user", null);
      }

      window.addEventListener("beforeunload", handleBeforeUnload);

      return () => {
        provider.disconnect();
        window.removeEventListener("beforeunload", handleBeforeUnload);
      };
    }
  }, [username]);

  const handleMount = async (editor: monaco.editor.IStandaloneCodeEditor) => {
    editorRef.current = editor;
    const { MonacoBinding } = await import("y-monaco");
    const model = editor.getModel();
    if (!model) return;
    new MonacoBinding(yText, model, new Set([editor]));
  };

  const handleJoin = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setUsername(e.target.username.value);
    window.history.pushState({}, "", "?username=" + e.target.username.value);
  };

  if (!username) {
    return (
      <main className="h-screen w-full bg-gray-950 flex gap-4 p-2 items-center justify-center">
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Enter your username</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleJoin} className="flex gap-2 items-center">
              <Input type="text" placeholder="john doe" name="username" />
              <Button type="submit">Join</Button>
            </form>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="h-screen w-full bg-gray-950 flex gap-4 p-2">
      <aside className="h-full w-1/4 bg-neutral-100 rounded-lg">
        <h2 className="text-lg font-semibold p-4 border-b">Users</h2>
        <ul>
          {users.map((user) => (
            <li key={user.username} className="p-2 bg-neutral-200/30 border-b border-neutral-300">
              {user.username}
            </li>
          ))}
        </ul>
      </aside>
      <section className="w-3/4 h-full bg-neutral-800 rounded-lg overflow-hidden p-1">
        <Editor
          onMount={handleMount}
          height="100%"
          defaultLanguage="javascript"
          defaultValue="// some comment"
          theme="vs-dark"
        />
      </section>
    </main>
  );
}
