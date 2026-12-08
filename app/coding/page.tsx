"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import type { OnMount } from "@monaco-editor/react";
import type * as Monaco from "monaco-editor";
import {
  parseCompilerDiagnostics,
  type CompilerDiagnostic,
} from "../../lib/compilerDiagnostics";

const Editor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[480px] items-center justify-center text-sm text-gray-500">
      Loading VS Code editor...
    </div>
  ),
});

const languages = ["Python", "JavaScript", "Java", "C", "C++", "SQL"] as const;

type Language = (typeof languages)[number];

type ExecutionResult = {
  stdout?: string;
  stderr?: string;
  compile_output?: string;
  message?: string;
  status?: string;
  status_id?: number;
  time?: string | null;
  memory?: number | null;
  error?: string;
};

type OutputTab = "output" | "errors" | "compiler" | "details";

const starterCode: Record<Language, string> = {
  Python: 'print("Hello, NEXORA!")',
  JavaScript: 'console.log("Hello, NEXORA!");',
  Java:
    'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, NEXORA!");\n    }\n}',
  C: '#include <stdio.h>\n\nint main() {\n    printf("Hello, NEXORA!");\n    return 0;\n}',
  "C++":
    '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, NEXORA!";\n    return 0;\n}',
  SQL: "SELECT 'Hello, NEXORA!';",
};

const monacoLanguages: Record<Language, string> = {
  Python: "python",
  JavaScript: "javascript",
  Java: "java",
  C: "c",
  "C++": "cpp",
  SQL: "sql",
};

const fileNames: Record<Language, string> = {
  Python: "main.py",
  JavaScript: "main.js",
  Java: "Main.java",
  C: "main.c",
  "C++": "main.cpp",
  SQL: "query.sql",
};

export default function CodingPlayground() {
  const [language, setLanguage] = useState<Language>("Python");
  const [code, setCode] = useState(starterCode.Python);
  const [stdin, setStdin] = useState("");
  const [activeTab, setActiveTab] = useState<OutputTab>("output");
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [diagnostics, setDiagnostics] = useState<CompilerDiagnostic[]>([]);
  const [running, setRunning] = useState(false);
  const [networkError, setNetworkError] = useState("");
  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof Monaco | null>(null);

  function clearMarkers() {
    if (!editorRef.current || !monacoRef.current) return;
    const model = editorRef.current.getModel();
    if (model) {
      monacoRef.current.editor.setModelMarkers(model, "nexora", []);
    }
  }

  function applyMarkers(items: CompilerDiagnostic[]) {
    if (!editorRef.current || !monacoRef.current) return;
    const model = editorRef.current.getModel();
    if (!model) return;

    const markers: Monaco.editor.IMarkerData[] = items
      .filter((item) => item.lineNumber)
      .map((item) => {
        const lineNumber = item.lineNumber ?? 1;
        const columnNumber = item.columnNumber ?? 1;
        const lineLength = model.getLineMaxColumn(lineNumber) - 1;
        const startColumn = Math.min(columnNumber, Math.max(1, lineLength));
        const endColumn = item.columnNumber
          ? Math.min(item.columnNumber + 1, Math.max(startColumn + 1, lineLength + 1))
          : Math.max(startColumn + 1, lineLength + 1);

        return {
          severity:
            item.severity === "warning"
              ? monacoRef.current!.MarkerSeverity.Warning
              : item.severity === "info"
                ? monacoRef.current!.MarkerSeverity.Info
                : monacoRef.current!.MarkerSeverity.Error,
          message: item.message,
          startLineNumber: lineNumber,
          startColumn,
          endLineNumber: lineNumber,
          endColumn,
          source: item.errorType,
        };
      });

    monacoRef.current.editor.setModelMarkers(model, "nexora", markers);
  }

  function changeLanguage(newLanguage: Language) {
    setLanguage(newLanguage);
    setCode(starterCode[newLanguage]);
    setResult(null);
    setDiagnostics([]);
    setNetworkError("");
    setActiveTab("output");
    clearMarkers();
  }

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    editor.onKeyDown((event) => {
      if (language !== "Python" || event.keyCode !== monaco.KeyCode.Enter) return;

      const model = editor.getModel();
      const position = editor.getPosition();
      if (!model || !position) return;
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;

      const line = model.getLineContent(position.lineNumber);
      if (position.column !== line.length + 1) return;

      const leadingWhitespace = line.match(/^\s*/)?.[0] ?? "";
      const trimmedLine = line.trim();
      let nextIndent = leadingWhitespace;

      if (trimmedLine.endsWith(":")) {
        nextIndent += "    ";
      } else if (
        /^(return|break|continue|pass|raise)\b/.test(trimmedLine) &&
        nextIndent.length >= 4
      ) {
        nextIndent = nextIndent.slice(0, -4);
      }

      event.preventDefault();
      editor.executeEdits("python-auto-indent", [
        {
          range: new monaco.Range(
            position.lineNumber,
            position.column,
            position.lineNumber,
            position.column
          ),
          text: `\n${nextIndent}`,
          forceMoveMarkers: true,
        },
      ]);
      editor.setPosition({
        lineNumber: position.lineNumber + 1,
        column: nextIndent.length + 1,
      });
    });
  };

  async function runCode() {
    setRunning(true);
    setNetworkError("");
    setResult(null);
    setDiagnostics([]);
    clearMarkers();
    setActiveTab("output");

    try {
      const response = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, code, stdin }),
      });

      const nextResult = (await response.json()) as ExecutionResult;
      if (!response.ok) {
        setNetworkError(nextResult.error || "Code execution failed.");
        setResult(nextResult);
        setActiveTab("errors");
        return;
      }

      setResult(nextResult);

      const diagnosticText = [
        nextResult.compile_output,
        nextResult.stderr,
        nextResult.status_id &&
        nextResult.status_id !== 3 &&
        nextResult.status_id !== 4
          ? nextResult.message
          : "",
      ]
        .filter((value): value is string => Boolean(value?.trim()))
        .join("\n");

      const nextDiagnostics = parseCompilerDiagnostics(
        diagnosticText,
        language
      );
      setDiagnostics(nextDiagnostics);
      applyMarkers(nextDiagnostics);

      if (
        nextResult.compile_output ||
        nextResult.stderr ||
        (nextResult.status_id && nextResult.status_id !== 3)
      ) {
        setActiveTab("errors");
      }
    } catch (error) {
      console.error("Execution error:", error);
      setNetworkError("Unable to connect to the code execution server.");
      setActiveTab("errors");
    } finally {
      setRunning(false);
    }
  }

  const compilerOutput =
    result?.compile_output?.trim() || "No compiler output.";
  const standardError =
    result?.stderr?.trim() ||
    networkError ||
    "No standard error.";
  const standardOutput =
    result?.stdout?.trim() ||
    (running ? "Running..." : "Program finished with no output.");

  const tabs: { id: OutputTab; label: string }[] = [
    { id: "output", label: "Output" },
    {
      id: "errors",
      label: `Errors${diagnostics.length || networkError ? ` (${diagnostics.length || 1})` : ""}`,
    },
    { id: "compiler", label: "Compiler Output" },
    { id: "details", label: "Execution Details" },
  ];

  return (
    <main className="min-h-screen bg-black text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-xl font-bold tracking-[0.25em]">
            NEXORA
          </Link>
          <Link
            href="/"
            className="rounded-full border border-white/20 px-5 py-2 text-sm text-gray-300 transition hover:bg-white hover:text-black"
          >
            Back to Home
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-8">
        <p className="text-sm uppercase tracking-[0.3em] text-gray-500">
          NEXORA LAB
        </p>
        <h1 className="mt-3 text-4xl font-bold md:text-5xl">
          Coding Playground
        </h1>
        <p className="mt-3 max-w-2xl text-gray-400">
          Write, run and diagnose code inside the NEXORA learning universe.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-16">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#09090b] shadow-2xl">
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 p-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
                Current Language
              </p>
              <p className="mt-1 font-medium">{language}</p>
            </div>

            <button
              type="button"
              onClick={runCode}
              disabled={running}
              className="rounded-full bg-white px-7 py-3 text-sm font-semibold text-black transition hover:scale-105 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {running ? "Running..." : "▶ Run Code"}
            </button>
          </div>

          <div className="grid md:grid-cols-[220px_1fr]">
            <aside className="border-b border-white/10 p-5 md:border-b-0 md:border-r">
              <p className="mb-4 text-xs uppercase tracking-[0.2em] text-gray-500">
                Languages
              </p>
              <div className="space-y-2">
                {languages.map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => changeLanguage(item)}
                    className={`w-full rounded-lg px-4 py-3 text-left text-sm transition ${
                      language === item
                        ? "bg-white font-medium text-black"
                        : "text-gray-400 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </aside>

            <div className="min-w-0">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
                <div>
                  <p className="text-sm font-medium">{fileNames[language]}</p>
                  <p className="text-xs text-gray-500">NEXORA Editor</p>
                </div>
                <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-gray-500">
                  {language}
                </span>
              </div>

              <Editor
                height="480px"
                language={monacoLanguages[language]}
                value={code}
                theme="vs-dark"
                onMount={handleEditorMount}
                onChange={(value) => {
                  setCode(value ?? "");
                  clearMarkers();
                  setDiagnostics([]);
                }}
                options={{
                  automaticLayout: true,
                  minimap: { enabled: true },
                  fontSize: 14,
                  fontFamily: "JetBrains Mono, Consolas, monospace",
                  lineNumbers: "on",
                  roundedSelection: true,
                  scrollBeyondLastLine: false,
                  tabSize: 4,
                  insertSpaces: true,
                  wordWrap: "on",
                  padding: { top: 12 },
                }}
              />

              <div className="border-t border-white/10 p-5">
                <label
                  htmlFor="stdin"
                  className="mb-2 block text-xs uppercase tracking-[0.2em] text-gray-500"
                >
                  Standard Input
                </label>
                <textarea
                  id="stdin"
                  value={stdin}
                  onChange={(event) => setStdin(event.target.value)}
                  placeholder="Optional program input"
                  spellCheck={false}
                  className="h-20 w-full resize-y rounded-lg border border-white/10 bg-black p-3 font-mono text-sm text-gray-200 outline-none focus:border-white/30"
                />
              </div>

              <div className="border-t border-white/10">
                <div className="flex overflow-x-auto border-b border-white/10 px-3">
                  {tabs.map((tab) => (
                    <button
                      type="button"
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm transition ${
                        activeTab === tab.id
                          ? "border-cyan-400 text-white"
                          : "border-transparent text-gray-500 hover:text-gray-300"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="min-h-[190px] p-5">
                  {activeTab === "output" && (
                    <pre className="whitespace-pre-wrap font-mono text-sm leading-7 text-gray-300">
                      {standardOutput}
                    </pre>
                  )}

                  {activeTab === "errors" && (
                    <div className="space-y-3">
                      {networkError && (
                        <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                          {networkError}
                        </div>
                      )}
                      {diagnostics.map((diagnostic, index) => (
                        <div
                          key={`${diagnostic.raw}-${index}`}
                          className="rounded-lg border border-red-500/15 bg-red-500/[0.04] p-3"
                        >
                          <div className="flex flex-wrap items-center gap-2 text-sm">
                            <span className="font-semibold text-red-300">
                              {diagnostic.errorType}
                            </span>
                            {diagnostic.fileName && (
                              <span className="text-gray-500">
                                {diagnostic.fileName}
                              </span>
                            )}
                            {diagnostic.lineNumber && (
                              <span className="text-cyan-400">
                                Line {diagnostic.lineNumber}
                                {diagnostic.columnNumber
                                  ? `, Column ${diagnostic.columnNumber}`
                                  : ""}
                              </span>
                            )}
                          </div>
                          <pre className="mt-2 whitespace-pre-wrap font-mono text-sm text-gray-300">
                            {diagnostic.message}
                          </pre>
                        </div>
                      ))}
                      {!networkError && diagnostics.length === 0 && (
                        <p className="text-sm text-gray-500">No errors detected.</p>
                      )}
                    </div>
                  )}

                  {activeTab === "compiler" && (
                    <pre className="whitespace-pre-wrap font-mono text-sm leading-6 text-gray-300">
                      {compilerOutput}
                    </pre>
                  )}

                  {activeTab === "details" && (
                    <div className="grid gap-3 text-sm sm:grid-cols-2">
                      <Detail label="Status" value={result?.status || (running ? "Running" : "Not executed")} />
                      <Detail label="Status ID" value={result?.status_id?.toString() || "—"} />
                      <Detail label="Execution Time" value={result?.time ? `${result.time} s` : "Unavailable"} />
                      <Detail label="Memory" value={result?.memory ? `${result.memory} KB` : "Unavailable"} />
                      <div className="sm:col-span-2">
                        <Detail label="Standard Error" value={standardError} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-black/40 p-3">
      <p className="text-xs uppercase tracking-[0.15em] text-gray-500">{label}</p>
      <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-sm text-gray-300">
        {value}
      </pre>
    </div>
  );
}
