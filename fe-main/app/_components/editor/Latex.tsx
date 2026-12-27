"use client";

import Editor, { type BeforeMount } from "@monaco-editor/react";
import { AlertTriangle, FileText, Loader2 } from "lucide-react";
import { cssHex, useIsDark } from "@/lib/hooks";

/** Monaco themes cut from the interface's own colours. */
const defineThemes: BeforeMount = (monaco) => {
  const colors = (dark: boolean) => ({
    "editor.background": cssHex("surface"),
    "editor.foreground": cssHex("ink"),
    "editorLineNumber.foreground": cssHex("ink-3"),
    "editorLineNumber.activeForeground": cssHex("accent"),
    "editor.lineHighlightBackground": cssHex("surface-2"),
    "editor.selectionBackground": dark ? "#2c4a8a" : "#c9d7f2",
    "editorCursor.foreground": cssHex("accent"),
    "editorIndentGuide.background1": cssHex("line"),
    "editorGutter.background": cssHex("surface"),
  });
  const dark = document.documentElement.classList.contains("dark");
  monaco.editor.defineTheme("research-it", {
    base: dark ? "vs-dark" : "vs",
    inherit: true,
    rules: [
      { token: "keyword", foreground: cssHex("accent").slice(1) },
      { token: "comment", foreground: cssHex("ink-3").slice(1), fontStyle: "italic" },
    ],
    colors: colors(dark),
  });
};

export function LatexMonacoEditor({ value, onChange }: { value: string; onChange: (value: string | undefined) => void }) {
  const dark = useIsDark();
  return (
    <div className="h-full">
      <Editor
        // Remount on a theme change so the theme is re-cut.
        key={dark ? "dark" : "light"}
        height="100%"
        defaultLanguage="latex"
        theme="research-it"
        beforeMount={defineThemes}
        value={value}
        onChange={onChange}
        loading={<p className="p-6 text-sm text-ink-3">Loading the editor…</p>}
        options={{
          minimap: { enabled: false },
          fontSize: 13.5,
          lineHeight: 21,
          fontFamily: "var(--font-jetbrains-mono), ui-monospace, monospace",
          lineNumbers: "on",
          scrollBeyondLastLine: false,
          wordWrap: "on",
          wrappingIndent: "indent",
          padding: { top: 16, bottom: 16 },
          renderLineHighlight: "line",
          scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
        }}
      />
    </div>
  );
}

export function LatexPreview({ pdfUrl, isCompiling, error }: { pdfUrl: string | null; isCompiling: boolean; error: string | null }) {
  if (pdfUrl && !isCompiling) {
    return <iframe src={pdfUrl} className="h-full w-full border-0 bg-white" title="Compiled PDF" />;
  }
  return (
    <div className="grid h-full place-items-center overflow-auto bg-surface-2 p-8">
      {isCompiling ? (
        <p className="flex items-center gap-2 text-sm text-ink-2" role="status">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          Compiling the PDF…
        </p>
      ) : error ? (
        <div role="alert" className="max-w-xl rounded-lg border border-danger/40 bg-danger-bg p-5 text-danger">
          <p className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4" aria-hidden />
            The LaTeX did not compile
          </p>
          <pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed">{error}</pre>
        </div>
      ) : (
        <div className="max-w-xs text-center text-ink-3">
          <FileText className="mx-auto h-8 w-8" aria-hidden />
          <p className="mt-2 text-sm">Compile to see the PDF here.</p>
        </div>
      )}
    </div>
  );
}
