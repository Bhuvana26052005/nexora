export type DiagnosticSeverity = "error" | "warning" | "info";

export type CompilerDiagnostic = {
  severity: DiagnosticSeverity;
  errorType: string;
  message: string;
  fileName?: string;
  lineNumber?: number;
  columnNumber?: number;
  raw: string;
};

function toPositiveNumber(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : undefined;
}

function inferErrorType(message: string, raw: string): string {
  const firstLine = message.split("\n")[0] || raw.split("\n")[0] || "";

  if (/SyntaxError/i.test(raw)) return "SyntaxError";
  if (/IndentationError/i.test(raw)) return "IndentationError";
  if (/TypeError/i.test(raw)) return "TypeError";
  if (/NameError/i.test(raw)) return "NameError";
  if (/ZeroDivisionError/i.test(raw)) return "ZeroDivisionError";
  if (/IndexError/i.test(raw)) return "IndexError";
  if (/KeyError/i.test(raw)) return "KeyError";
  if (/ReferenceError/i.test(raw)) return "ReferenceError";
  if (/RuntimeException/i.test(raw) || /Exception/i.test(raw)) return "Runtime Error";
  if (/compilation|compile/i.test(raw)) return "Compilation Error";
  if (/warning/i.test(raw)) return "Warning";
  if (/error/i.test(raw)) return "Error";
  return firstLine.includes(":") ? firstLine.split(":")[0].trim() : "Execution Error";
}

export function parseCompilerDiagnostics(
  text: string,
  language: string
): CompilerDiagnostic[] {
  if (!text.trim()) return [];

  const diagnostics: CompilerDiagnostic[] = [];
  const rawLines = text.split(/\r?\n/);
  const normalizedLanguage = language.toLowerCase();

  for (let index = 0; index < rawLines.length; index++) {
    const line = rawLines[index];

    // GCC/Clang: file.cpp:12:8: error: message
    let match = line.match(
      /^([^:\n]+?):(\d+)(?:[:](\d+))?:\s*(fatal\s+)?(error|warning|note):\s*(.*)$/i
    );
    if (match) {
      const severity = match[5].toLowerCase();
      diagnostics.push({
        severity: severity === "warning" ? "warning" : severity === "note" ? "info" : "error",
        errorType: inferErrorType(match[6], line),
        message: match[6].trim(),
        fileName: match[1].trim(),
        lineNumber: toPositiveNumber(match[2]),
        columnNumber: toPositiveNumber(match[3]),
        raw: line,
      });
      continue;
    }

    // Java: Main.java:4: error: message
    match = line.match(
      /^([^:\n]+\.java):(\d+):\s*(error|warning):\s*(.*)$/i
    );
    if (match) {
      const severity = match[3].toLowerCase();
      diagnostics.push({
        severity: severity === "warning" ? "warning" : "error",
        errorType: inferErrorType(match[4], line),
        message: match[4].trim(),
        fileName: match[1].trim(),
        lineNumber: toPositiveNumber(match[2]),
        raw: line,
      });
      continue;
    }

    // Python traceback locations: File "main.py", line 3
    match = line.match(/File\s+["']([^"']+)["'],\s*line\s+(\d+)/i);
    if (match) {
      const finalLine = rawLines[index + 1]?.trim();
      const typeLine = rawLines
        .slice(index + 1)
        .find((candidate) => /(?:Error|Exception):/.test(candidate));
      const message = typeLine?.trim() || finalLine || "Python execution error";
      diagnostics.push({
        severity: "error",
        errorType: inferErrorType(message, text),
        message,
        fileName: match[1],
        lineNumber: toPositiveNumber(match[2]),
        raw: line,
      });
      continue;
    }

    // Python syntax error: File "main.py", line 3
    match = line.match(/(?:SyntaxError|IndentationError|TabError):\s*(.*)$/i);
    if (match) {
      const location = rawLines
        .slice(Math.max(0, index - 4), index)
        .find((candidate) => /line\s+(\d+)/i.test(candidate));
      const locationMatch = location?.match(/line\s+(\d+)/i);
      diagnostics.push({
        severity: "error",
        errorType: inferErrorType(match[0], text),
        message: match[1]?.trim() || match[0],
        lineNumber: toPositiveNumber(locationMatch?.[1]),
        raw: line,
      });
      continue;
    }

    // JavaScript and Node style: evalmachine.<anonymous>:3
    match = line.match(/(?:evalmachine[^:]*|<anonymous>|main\.js):(\d+)(?::(\d+))?/i);
    if (match) {
      diagnostics.push({
        severity: "error",
        errorType: inferErrorType(
          rawLines[index - 1] || rawLines[index + 1] || line,
          text
        ),
        message:
          rawLines[index - 1]?.trim() ||
          rawLines[index + 1]?.trim() ||
          "JavaScript execution error",
        lineNumber: toPositiveNumber(match[1]),
        columnNumber: toPositiveNumber(match[2]),
        raw: line,
      });
      continue;
    }

    // SQL position/line diagnostics: LINE 2: ... or at position 12
    if (normalizedLanguage === "sql") {
      match = line.match(/LINE\s+(\d+)\s*:\s*(.*)$/i);
      if (match) {
        diagnostics.push({
          severity: "error",
          errorType: inferErrorType(match[2], text),
          message: match[2].trim(),
          lineNumber: toPositiveNumber(match[1]),
          raw: line,
        });
        continue;
      }
    }
  }

  if (diagnostics.length === 0) {
    diagnostics.push({
      severity: "error",
      errorType: inferErrorType(text, text),
      message: text.trim(),
      raw: text,
    });
  }

  return diagnostics;
}
