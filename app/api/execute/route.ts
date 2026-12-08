import { NextRequest, NextResponse } from "next/server";

const LANGUAGE_IDS: Record<string, number> = {
  Python: 71,
  JavaScript: 63,
  Java: 62,
  C: 50,
  "C++": 54,
  SQL: 82,
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { language, code, stdin = "" } = body;

    if (
      typeof language !== "string" ||
      typeof code !== "string" ||
      typeof stdin !== "string"
    ) {
      return NextResponse.json(
        {
          error: "Language and code are required.",
        },
        { status: 400 }
      );
    }

    if (!code.trim()) {
      return NextResponse.json(
        { error: "Code cannot be empty." },
        { status: 400 }
      );
    }

    if (code.length > 100_000) {
      return NextResponse.json(
        { error: "Code exceeds the 100,000-character execution limit." },
        { status: 413 }
      );
    }

    if (stdin.length > 10_000) {
      return NextResponse.json(
        { error: "Standard input exceeds the 10,000-character limit." },
        { status: 413 }
      );
    }

    const languageId = LANGUAGE_IDS[language];

    if (!languageId) {
      return NextResponse.json(
        {
          error: `Unsupported language: ${language}`,
        },
        { status: 400 }
      );
    }

    const judge0Url =
      process.env.JUDGE0_API_URL || "https://ce.judge0.com";

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    // Optional API key.
    // If your Judge0 provider gives you one, store it
    // in .env.local as JUDGE0_API_KEY.
    if (process.env.JUDGE0_API_KEY) {
      headers["X-Auth-Token"] = process.env.JUDGE0_API_KEY;
    }
    if (process.env.JUDGE0_RAPIDAPI_HOST) {
      headers["X-RapidAPI-Host"] = process.env.JUDGE0_RAPIDAPI_HOST;
    }
    if (process.env.JUDGE0_RAPIDAPI_KEY) {
      headers["X-RapidAPI-Key"] = process.env.JUDGE0_RAPIDAPI_KEY;
    }

    // Create submission
    const submissionResponse = await fetch(
      `${judge0Url}/submissions?base64_encoded=false&wait=false`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          language_id: languageId,
          source_code: code,
          stdin,
        }),
      }
    );

    if (!submissionResponse.ok) {
      const errorText = await submissionResponse.text();

      return NextResponse.json(
        {
          error: `Judge0 submission failed: ${errorText}`,
        },
        { status: submissionResponse.status }
      );
    }

    const submission = await submissionResponse.json();

    const token = submission.token;

    if (!token) {
      return NextResponse.json(
        {
          error: "No submission token was returned.",
        },
        { status: 500 }
      );
    }

    // Wait for execution to finish
    for (let attempt = 0; attempt < 30; attempt++) {
      await new Promise((resolve) =>
        setTimeout(resolve, 500)
      );

      const resultResponse = await fetch(
        `${judge0Url}/submissions/${token}?base64_encoded=false&fields=stdout,stderr,compile_output,message,status,time,memory`,
        {
          method: "GET",
          headers,
        }
      );

      if (!resultResponse.ok) {
        const errorText = await resultResponse.text();

        return NextResponse.json(
          {
            error: `Failed to get execution result: ${errorText}`,
          },
          { status: resultResponse.status }
        );
      }

      const result = await resultResponse.json();

      // Status 1 = In Queue
      // Status 2 = Processing
      // Anything else means execution finished.
      if (
        result.status?.id !== 1 &&
        result.status?.id !== 2
      ) {
        return NextResponse.json({
          stdout: result.stdout || "",
          stderr: result.stderr || "",
          compile_output: result.compile_output || "",
          message: result.message || "",
          status_id: result.status?.id ?? null,
          status: result.status?.description || "Unknown",
          time: result.time || null,
          memory: result.memory || null,
        });
      }
    }

    return NextResponse.json(
      {
        error:
          "The code took too long to execute. Please try again.",
      },
      { status: 408 }
    );
  } catch (error) {
    console.error("Code execution error:", error);

    return NextResponse.json(
      {
        error: "Unable to execute code.",
      },
      { status: 500 }
    );
  }
}