import fs from "fs";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, ThinkingLevel, Modality, Type } from "@google/genai";
import dotenv from "dotenv";
import { WebSocketServer, WebSocket } from "ws";
import multer from "multer";
import {
  evaluateIeltsWritingJsonFallback,
  evaluateIeltsWritingMarkdownFallback,
} from "./src/utils/ieltsFallbackEvaluator";

const upload = multer({ storage: multer.memoryStorage() });

process.env.DISABLE_HMR = "true";

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
});

dotenv.config();

function getGeminiApiKey(): string {
  const raw = process.env.GEMINI_API_KEY || process.env.API_KEY || "";
  return raw.trim().replace(/^["']|["']$/g, "");
}

function getGeminiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: getGeminiApiKey(),
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      const err: any = new Error(`${label} timed out after ${Math.round(timeoutMs / 1000)}s.`);
      err.isTimeout = true;
      reject(err);
    }, timeoutMs);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function normalizeMimeType(rawMime?: string, fallback = "audio/webm"): string {
  const cleaned = String(rawMime || "")
    .split(";")[0]
    .trim()
    .toLowerCase();
  if (!cleaned) return fallback;
  if (cleaned === "video/webm") return "audio/webm";
  if (cleaned === "audio/x-m4a" || cleaned === "audio/m4a") return "audio/mp4";
  if (cleaned === "audio/x-wav") return "audio/wav";
  if (cleaned === "audio/mpeg") return "audio/mp3";
  return cleaned;
}

function extractBase64Payload(rawInput: string, providedMime?: string, fallbackMime = "audio/webm"): { mimeType: string; data: string } {
  const trimmed = String(rawInput || "").trim();
  const dataUrlMatch = trimmed.match(/^data:([^;,]+)(?:;[^,]+)*;base64,([\s\S]+)$/i);
  if (dataUrlMatch) {
    return {
      mimeType: normalizeMimeType(providedMime || dataUrlMatch[1], fallbackMime),
      data: dataUrlMatch[2].replace(/\s+/g, ""),
    };
  }
  const stripped = trimmed.replace(/^data:[^,]+,/i, "").replace(/\s+/g, "");
  return {
    mimeType: normalizeMimeType(providedMime, fallbackMime),
    data: stripped,
  };
}

function parseJsonSafely<T = any>(rawText: string | undefined): T {
  const cleaned = String(rawText || "{}")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned || "{}");
}

function roundIeltsBand(val: unknown, fallback = 5.5): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  const clamped = Math.max(0, Math.min(9, num));
  return Math.round(clamped * 2) / 2;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isBillingDepletedError(err: any): boolean {
  const status = Number(err?.status || err?.code);
  const msg = String(err?.message || "");
  return (
    status === 402 ||
    msg.includes('"code":402') ||
    msg.toLowerCase().includes("prepayment credits") ||
    msg.toLowerCase().includes("credits are depleted")
  );
}

function isQuotaOrRateLimitError(err: any): boolean {
  if (isBillingDepletedError(err)) return false;
  const status = Number(err?.status || err?.code);
  const msg = String(err?.message || "");
  return (
    status === 429 ||
    status === 503 ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("quota") ||
    msg.includes("rate limit")
  );
}

function isAuthOrKeyError(err: any): boolean {
  const status = Number(err?.status || err?.code);
  const msg = String(err?.message || "");
  return (
    status === 403 ||
    msg.includes("PERMISSION_DENIED") ||
    msg.includes("API_KEY_INVALID") ||
    msg.includes("API key not valid")
  );
}

async function generateEvaluationWithRetry(params: {
  contents: any;
  config?: Record<string, any>;
  timeoutMs: number;
  label: string;
}) {
  const ai = getGeminiClient();
  const baseConfig = { ...(params.config || {}) };
  const hydrogenConfig = {
    ...baseConfig,
    thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
  };
  const liteConfig = { ...baseConfig };
  delete liteConfig.thinkingConfig;

  const attempts: Array<{ model: string; config: Record<string, any>; delayBeforeMs: number }> = [
    { model: "gemini-4-hydrogen", config: hydrogenConfig, delayBeforeMs: 0 },
    { model: "gemini-4-hydrogen", config: hydrogenConfig, delayBeforeMs: 1500 },
    { model: "gemini-3.1-flash-lite", config: liteConfig, delayBeforeMs: 1000 },
    { model: "gemini-3.1-flash-lite", config: liteConfig, delayBeforeMs: 2500 },
  ];

  let lastErr: any = null;
  for (const attempt of attempts) {
    if (attempt.delayBeforeMs > 0) {
      await sleep(attempt.delayBeforeMs);
    }
    try {
      return await withTimeout(
        ai.models.generateContent({
          model: attempt.model,
          contents: params.contents,
          config: Object.keys(attempt.config).length > 0 ? attempt.config : undefined,
        }),
        params.timeoutMs,
        `${params.label} (${attempt.model})`
      );
    } catch (err: any) {
      lastErr = err;
      if (isAuthOrKeyError(err) || isBillingDepletedError(err) || err?.isTimeout) {
        throw err;
      }
      if (!isQuotaOrRateLimitError(err)) {
        throw err;
      }
      console.warn(`[${params.label}] ${attempt.model} rate-limited/unavailable, retrying...`);
    }
  }
  throw lastErr;
}

interface ArenaPlayerState {
  playerId: string;
  name: string;
  course: string;
  score: number;
  correctCount: number;
  streak: number;
  lastAnswerIndex: number | null;
  lastAnswerCorrect: boolean | null;
  lastPointsEarned: number;
  answeredCurrentRound: boolean;
  connected: boolean;
}

interface ArenaQuestionItem {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
  points: number;
}

interface ArenaRoomState {
  roomCode: string;
  title: string;
  course: string;
  deckId: string;
  hostPlayerId: string;
  hostName: string;
  status: "LOBBY" | "QUESTION" | "ROUND_SUMMARY" | "FINISHED";
  questions: ArenaQuestionItem[];
  currentIndex: number;
  questionDurationMs: number;
  questionStartedAt: number | null;
  createdAt: number;
  players: Map<string, ArenaPlayerState>;
  sockets: Map<string, WebSocket>;
  timer: ReturnType<typeof setTimeout> | null;
}

async function startServer() {
  const app = express();
  const portFlagIndex = process.argv.indexOf("--port");
  const cliPort =
    portFlagIndex >= 0 && process.argv[portFlagIndex + 1]
      ? Number(process.argv[portFlagIndex + 1])
      : NaN;
  const PORT =
    (Number.isFinite(cliPort) && cliPort > 0 ? cliPort : 0) ||
    Number(process.env.PORT) ||
    3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // Upload to Google Drive via Apps Script
  app.post("/api/upload-drive", upload.single("audio"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const folderId = req.body.folderId || process.env.GOOGLE_DRIVE_FOLDER_ID || "1d2io0UUmFF6OItoG_HybPZLe_noI5uxy";
      const scriptUrl = "https://script.google.com/macros/s/AKfycbyV0-09yEzIFZSzI8VtSur12zfKlJpUs8pPnq2VwNd3DgHOSV18EnzNmX3XCWKNaPlx/exec";

      const base64Data = req.file.buffer.toString("base64");

      const payload = {
        name: req.body.filename || req.file.originalname || `speaking_test_${Date.now()}.webm`,
        mimeType: req.file.mimetype || "audio/webm",
        data: base64Data,
        folderId,
      };

      const response = await fetch(scriptUrl, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain",
        },
        body: JSON.stringify(payload),
      });

      const resultText = await response.text();
      let result: any;
      try {
        result = JSON.parse(resultText);
      } catch (_e) {
        console.error("Apps script response:", resultText);
        throw new Error("Invalid response from Apps Script: " + resultText.substring(0, 100));
      }

      if (result && (result.success || result.url || result.fileId || result.webViewLink)) {
        res.json({
          success: true,
          fileId: result.fileId || result.id || "unknown",
          webViewLink: result.url || result.webViewLink || result.link || "",
        });
      } else {
        throw new Error(result?.error || "Unknown error from Apps Script");
      }
    } catch (err: any) {
      console.error("Drive upload error (Apps Script):", err);
      res.status(500).json({ error: err?.message || "Failed to upload to Google Drive via Apps Script" });
    }
  });

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // Speaking Recordings Storage
  const SPEAKING_DIR = path.join(process.cwd(), "uploads", "speaking");
  if (!fs.existsSync(SPEAKING_DIR)) {
    fs.mkdirSync(SPEAKING_DIR, { recursive: true });
  }

  app.post("/api/speaking/upload", upload.single("audio"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No audio file uploaded" });
      }

      const { submissionId, qId } = req.body;
      const originalExt = path.extname(req.file.originalname) || ".webm";
      const safeSubmissionId = (submissionId || "sub").replace(/[^a-zA-Z0-9_-]/g, "_");
      const safeQId = (qId || "rec").replace(/[^a-zA-Z0-9_-]/g, "_");
      const filename = `${safeSubmissionId}_${safeQId}${originalExt}`;
      const filePath = path.join(SPEAKING_DIR, filename);

      fs.writeFileSync(filePath, req.file.buffer);

      const audioUrl = `/api/speaking/audio/${filename}`;
      return res.json({
        success: true,
        url: audioUrl,
        filename,
        size: req.file.size,
      });
    } catch (err: any) {
      console.error("Error saving speaking audio:", err);
      return res.status(500).json({ error: err.message || "Failed to save audio" });
    }
  });

  app.get("/api/speaking/check/:filename", (req, res) => {
    const filename = req.params.filename.replace(/[^a-zA-Z0-9_.-]/g, "_");
    const filePath = path.join(SPEAKING_DIR, filename);
    const exists = fs.existsSync(filePath);
    return res.json({ exists });
  });

  app.get("/api/speaking/audio/:filename", (req, res) => {
    try {
      const filename = req.params.filename.replace(/[^a-zA-Z0-9_.-]/g, "_");
      const filePath = path.join(SPEAKING_DIR, filename);

      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: "Recording not found on server" });
      }

      const stat = fs.statSync(filePath);
      const ext = path.extname(filePath).toLowerCase();
      let contentType = "audio/webm";
      if (ext === ".mp3") contentType = "audio/mpeg";
      else if (ext === ".m4a" || ext === ".mp4") contentType = "audio/mp4";
      else if (ext === ".ogg") contentType = "audio/ogg";
      else if (ext === ".wav") contentType = "audio/wav";

      const range = req.headers.range;
      if (range) {
        const parts = range.replace(/bytes=/, "").split("-");
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;

        if (start >= stat.size) {
          res.status(416).send("Requested range not satisfiable\n" + start + " >= " + stat.size);
          return;
        }

        const chunksize = end - start + 1;
        const fileStream = fs.createReadStream(filePath, { start, end });
        res.writeHead(206, {
          "Content-Range": `bytes ${start}-${end}/${stat.size}`,
          "Accept-Ranges": "bytes",
          "Content-Length": chunksize,
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=86400",
        });
        fileStream.pipe(res);
      } else {
        res.writeHead(200, {
          "Content-Length": stat.size,
          "Content-Type": contentType,
          "Accept-Ranges": "bytes",
          "Cache-Control": "public, max-age=86400",
        });
        fs.createReadStream(filePath).pipe(res);
      }
    } catch (err: any) {
      console.error("Error streaming speaking audio:", err);
      res.status(500).send("Error streaming audio");
    }
  });

  app.get("/api/audio", async (req, res) => {
    try {
      const { id } = req.query;
      if (!id || typeof id !== "string") {
        return res.status(400).send("Missing audio id");
      }
      const url = `https://drive.usercontent.google.com/download?id=${encodeURIComponent(id)}&export=download&confirm=t`;
      const MAX_CHUNK = 4 * 1024 * 1024; // 4 MB per chunk to stay well under Cloud Run's 32 MB limit
      const headers: Record<string, string> = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      };

      const rawRange = req.headers.range;
      if (rawRange && rawRange.startsWith("bytes=")) {
        const [startStr, endStr] = rawRange.replace("bytes=", "").split("-");
        const start = parseInt(startStr, 10) || 0;
        const requestedEnd = endStr ? parseInt(endStr, 10) : NaN;
        const end = Number.isFinite(requestedEnd)
          ? Math.min(requestedEnd, start + MAX_CHUNK - 1)
          : start + MAX_CHUNK - 1;
        headers["Range"] = `bytes=${start}-${end}`;
      } else {
        headers["Range"] = `bytes=0-${MAX_CHUNK - 1}`;
      }

      const upstream = await fetch(url, {
        headers,
        redirect: "follow",
      });

      const contentType = upstream.headers.get("content-type") || "";
      if (!upstream.ok || contentType.includes("text/html")) {
        return res.status(upstream.status === 200 ? 404 : upstream.status).send("Audio stream unavailable");
      }

      res.status(upstream.status);
      res.setHeader("Content-Type", contentType.startsWith("audio/") ? contentType : "audio/mpeg");
      res.setHeader("Accept-Ranges", "bytes");
      res.setHeader("Cache-Control", "public, max-age=3600");

      const contentLength = upstream.headers.get("content-length");
      if (contentLength) {
        res.setHeader("Content-Length", contentLength);
      }
      const contentRange = upstream.headers.get("content-range");
      if (contentRange) {
        res.setHeader("Content-Range", contentRange);
      }

      if (!upstream.body) {
        return res.end();
      }

      const reader = upstream.body.getReader();
      req.on("close", () => {
        reader.cancel().catch(() => {});
      });

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!res.writableEnded) {
          res.write(Buffer.from(value));
        }
      }
      if (!res.writableEnded) {
        res.end();
      }
    } catch (err) {
      console.error("Audio Proxy Error:", err);
      if (!res.headersSent) {
        res.status(500).send("Failed to proxy audio.");
      }
    }
  });

  app.post("/api/evaluate-writing", async (req, res) => {
    const { inputText, taskType, rawPrompt } = req.body || {};
    if (!inputText) {
      return res.status(400).json({ error: "Input text is required" });
    }

    const systemPrompt = `You are ERA AI, an expert IELTS Writing Examiner trained to IELTS Band 9 standards.
Evaluate the student's ${taskType === "task1" || String(taskType) === "1" ? "Task 1" : "Task 2"} writing response against the prompt using official IELTS Writing Band Descriptors.
${rawPrompt ? `Task Prompt:\n${rawPrompt}\n` : ""}
Provide:
1. Inline Corrections using ~~incorrect~~ **correction**
2. Error Analysis Table (| Original | Correction | Error Type | Explanation |)
3. Grammar & Vocabulary Improvement Roadmap
4. Fully Corrected Essay & Band 8 Sample Rewrite
5. Official IELTS Band Score Estimation table (Task Achievement/Response, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy) and line: **Final IELTS Band = X.X**`;

    try {
      const response = await generateEvaluationWithRetry({
        contents: `${systemPrompt}\n\nStudent Essay:\n${inputText}`,
        timeoutMs: 40000,
        label: "IELTS writing markdown evaluation",
      });
      return res.json({ feedback: response.text || "" });
    } catch (err) {
      console.error("Evaluate writing markdown error, using fallback:", err);
      const fallback = evaluateIeltsWritingMarkdownFallback(inputText, taskType, rawPrompt || "");
      return res.json({ feedback: fallback });
    }
  });

  app.post("/api/evaluate-writing-json", async (req, res) => {
    const { inputText, taskType = "2", rawPrompt = "" } = req.body || {};
    if (!inputText) {
      return res.status(400).json({ error: "Input text is required" });
    }

    try {
      const response = await generateEvaluationWithRetry({
        contents: `You are a certified IELTS Writing Examiner. Evaluate this IELTS Writing Task ${taskType} essay strictly using official IELTS Band Descriptors.
${rawPrompt ? `Task Prompt:\n${rawPrompt}\n` : ""}
Student Essay:
${inputText}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              scores: {
                type: Type.OBJECT,
                properties: {
                  taskAchievement: { type: Type.STRING },
                  coherenceCohesion: { type: Type.STRING },
                  lexicalResource: { type: Type.STRING },
                  grammaticalRange: { type: Type.STRING },
                  overallBand: { type: Type.STRING },
                },
                required: ["taskAchievement", "coherenceCohesion", "lexicalResource", "grammaticalRange", "overallBand"],
              },
              feedback: {
                type: Type.OBJECT,
                properties: {
                  taskAchievement: { type: Type.STRING },
                  coherenceCohesion: { type: Type.STRING },
                  lexicalResource: { type: Type.STRING },
                  grammaticalRange: { type: Type.STRING },
                },
                required: ["taskAchievement", "coherenceCohesion", "lexicalResource", "grammaticalRange"],
              },
              keyStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              keyWeaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
              inlineMarkedEssay: {
                type: Type.STRING,
                description: "HTML paragraphs wrapping errors with <del class='text-red-500 line-through'>wrong</del> <ins class='text-green-600 font-bold no-underline'>right</ins>",
              },
              finalCorrectedAnswer: { type: Type.STRING },
              targetBand: { type: Type.STRING },
            },
            required: ["scores", "feedback", "keyStrengths", "keyWeaknesses", "inlineMarkedEssay", "finalCorrectedAnswer"],
          },
        },
        timeoutMs: 40000,
        label: "IELTS writing JSON evaluation",
      });

      const parsed = parseJsonSafely(response.text);
      if (!parsed || !parsed.scores || !(parseFloat(parsed.scores.overallBand) > 0) || !parsed.feedback) {
        throw new Error("Incomplete writing evaluation JSON returned by model");
      }
      return res.json(parsed);
    } catch (err) {
      console.error("Evaluate writing JSON error, using fallback:", err);
      const fallback = evaluateIeltsWritingJsonFallback(inputText, taskType, rawPrompt);
      return res.json(fallback);
    }
  });

  app.post("/api/evaluate-speaking", async (req, res) => {
    const { testTitle = "IELTS Speaking Test", audioRecordings = [] } = req.body || {};

    const apiKey = getGeminiApiKey();
    if (!apiKey) {
      return res.status(500).json({
        error: "Gemini API key is not configured. Please check or select a valid API key in Settings > Secrets.",
      });
    }
    const ai = getGeminiClient();

    const rawRecordings = Array.isArray(audioRecordings) ? audioRecordings.slice(0, 3) : [];
    const preparedClips = rawRecordings
      .map((rec: any, idx: number) => {
        if (!rec?.audioBase64 || typeof rec.audioBase64 !== "string") return null;
        const { mimeType, data } = extractBase64Payload(rec.audioBase64, rec.mimeType, "audio/webm");
        if (!data || data.length <= 50) return null;
        return {
          qId: String(rec.qId || `clip_${idx + 1}`),
          label: String(rec.label || rec.qId || `Clip ${idx + 1}`),
          questionText: String(rec.questionText || ""),
          mimeType,
          data,
        };
      })
      .filter((clip): clip is NonNullable<typeof clip> => clip !== null);

    if (preparedClips.length === 0) {
      return res.status(400).json({
        error: "No valid student audio recordings were provided for evaluation.",
      });
    }

    try {
      const speakingResponseConfig = {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scores: {
              type: Type.OBJECT,
              properties: {
                FC: { type: Type.NUMBER },
                LR: { type: Type.NUMBER },
                GRA: { type: Type.NUMBER },
                PR: { type: Type.NUMBER },
              },
              required: ["FC", "LR", "GRA", "PR"],
            },
            overallBand: { type: Type.NUMBER },
            feedback: { type: Type.STRING },
          },
          required: ["scores", "overallBand", "feedback"],
        },
      };

      // Single-call multimodal evaluation (uses 1 API call instead of 3 and directly assesses pronunciation)
      const multimodalParts: any[] = [];
      const clipSummaryLines: string[] = [];
      preparedClips.forEach((clip, idx) => {
        clipSummaryLines.push(
          `Clip ${idx + 1} (${clip.label}): ${clip.questionText || "(General IELTS Speaking prompt)"}`
        );
        multimodalParts.push({
          text: `Audio Clip ${idx + 1} — ${clip.label}. Prompt: ${clip.questionText || "(General IELTS Speaking prompt)"}`,
        });
        multimodalParts.push({
          inlineData: {
            mimeType: clip.mimeType,
            data: clip.data,
          },
        });
      });

      const directPrompt = `You are a certified IELTS Speaking Examiner evaluating the attached student audio recording(s) for "${testTitle}".
Questions covered:
${clipSummaryLines.join("\n")}

Listen carefully to the candidate's actual spoken audio and evaluate strictly using official IELTS Speaking Band Descriptors (0.0 to 9.0 in 0.5 increments):
- FC: Fluency & Coherence
- LR: Lexical Resource
- GRA: Grammatical Range & Accuracy
- PR: Pronunciation (clarity, stress, intonation, connected speech)

Be honest and evidence-based: if a recording is very short, off-topic, or mostly silent, reflect that accurately in the band scores.
Provide concise, constructive Markdown in "feedback" with these exact headings:
## Teacher's Feedback
## Fluency & Coherence
## Vocabulary & Word Choice
## Grammar & Sentence Structure
## Pronunciation

Quote short phrases the candidate actually spoke to justify your scoring.`;

      multimodalParts.push({ text: directPrompt });

      let evalResponse: any;
      try {
        evalResponse = await generateEvaluationWithRetry({
          contents: { parts: multimodalParts },
          config: speakingResponseConfig,
          timeoutMs: 45000,
          label: "IELTS speaking direct evaluation",
        });
      } catch (directErr: any) {
        if (isAuthOrKeyError(directErr) || isBillingDepletedError(directErr) || isQuotaOrRateLimitError(directErr) || directErr?.isTimeout) {
          throw directErr;
        }
        // Fallback path if inline audio format requires dedicated transcription first (run sequentially to stay within free-tier RPM)
        console.warn("Direct multimodal speaking evaluation failed, falling back to sequential transcription:", directErr?.message);
        const transcribedClips: Array<{ qId: string; label: string; questionText: string; transcript: string }> = [];
        for (const clip of preparedClips) {
          const trResp = await withTimeout(
            ai.models.generateContent({
              model: "gemini-3.5-transcribe",
              contents: {
                parts: [
                  { inlineData: { mimeType: clip.mimeType, data: clip.data } },
                  {
                    text: "Transcribe this IELTS Speaking candidate's recording verbatim, including pauses or hesitations. Return only the transcript.",
                  },
                ],
              },
            }),
            25000,
            `Audio transcription (${clip.label})`
          );
          transcribedClips.push({
            qId: clip.qId,
            label: clip.label,
            questionText: clip.questionText,
            transcript: (trResp.text || "").trim(),
          });
        }

        const transcriptBlocks = transcribedClips
          .map((item, idx) => `### Clip ${idx + 1}: ${item.label}\nPrompt: ${item.questionText || "(General speaking prompt)"}\nCandidate Transcript:\n${item.transcript || "[No clear speech detected]"}`)
          .join("\n\n");

        evalResponse = await generateEvaluationWithRetry({
          contents: `You are a certified IELTS Speaking Examiner evaluating "${testTitle}".
Evaluate strictly using official IELTS Speaking Band Descriptors (0.0 to 9.0 in 0.5 increments): FC, LR, GRA, PR.
Provide concise Markdown in "feedback" with headings:
## Teacher's Feedback
## Fluency & Coherence
## Vocabulary & Word Choice
## Grammar & Sentence Structure
## Pronunciation

${transcriptBlocks}`,
          config: speakingResponseConfig,
          timeoutMs: 35000,
          label: "IELTS speaking transcript evaluation",
        });
      }

      const parsed = parseJsonSafely<{
        scores?: { FC?: number; LR?: number; GRA?: number; PR?: number };
        overallBand?: number;
        feedback?: string;
      }>(evalResponse.text);

      const FC = roundIeltsBand(parsed.scores?.FC, 5.5);
      const LR = roundIeltsBand(parsed.scores?.LR, 5.5);
      const GRA = roundIeltsBand(parsed.scores?.GRA, 5.5);
      const PR = roundIeltsBand(parsed.scores?.PR, 5.5);
      const overallBand = roundIeltsBand((FC + LR + GRA + PR) / 4, roundIeltsBand(parsed.overallBand, 5.5));

      return res.json({
        scores: { FC, LR, GRA, PR },
        overallBand,
        bandScore: overallBand,
        feedback: parsed.feedback || "",
        improvements: [],
      });
    } catch (err: any) {
      console.error("Evaluate speaking error:", err);
      const msg = String(err?.message || "");

      if (err?.isTimeout) {
        return res.status(504).json({
          error: "Speaking evaluation timed out on the server. Please try again.",
        });
      }
      if (isBillingDepletedError(err)) {
        return res.status(402).json({
          error: "Your Gemini API prepayment credits are depleted. Please manage billing at ai.studio/projects or select another API key in Settings > Secrets.",
        });
      }
      if (isQuotaOrRateLimitError(err)) {
        return res.status(429).json({
          error: "Free-tier API quota was temporarily reached. Please wait 30–60 seconds and try again, or attach a billing-enabled API key in Settings > Secrets for higher limits.",
        });
      }
      if (isAuthOrKeyError(err)) {
        return res.status(403).json({
          error: "Invalid or unauthorized Gemini API key. Please check or select a valid API key in Settings > Secrets.",
        });
      }
      return res.status(500).json({
        error: msg || "Failed to evaluate speaking recordings. Please try again.",
      });
    }
  });

  app.post("/api/generate-image", async (req, res) => {
    try {
      const { prompt } = req.body || {};
      if (!prompt || typeof prompt !== "string") {
        return res.status(400).json({ error: "Image prompt is required." });
      }
      const response = await getGeminiClient().models.generateContent({
        model: "gemini-3.1-flash-lite-image",
        contents: prompt,
      });
      const candidateParts = response.candidates?.[0]?.content?.parts || [];
      for (const part of candidateParts) {
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType || "image/png";
          return res.json({ imageUrl: `data:${mime};base64,${part.inlineData.data}` });
        }
      }
      return res.status(500).json({ error: "No image data returned from model." });
    } catch (err: any) {
      console.error("Generate image error:", err);
      return res.status(500).json({ error: err?.message || "Failed to generate image" });
    }
  });

  // Multiplayer Arena Room State & Helpers
  const arenaRooms = new Map<string, ArenaRoomState>();

  const generateRoomCode = (): string => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    for (let attempt = 0; attempt < 20; attempt++) {
      let code = "";
      for (let i = 0; i < 6; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
      }
      if (!arenaRooms.has(code)) return code;
    }
    return `ERA${Date.now().toString().slice(-4)}`;
  };

  const broadcastArenaState = (room: ArenaRoomState) => {
    const payload = JSON.stringify({
      type: "arena:state",
      roomCode: room.roomCode,
      title: room.title,
      course: room.course,
      deckId: room.deckId,
      hostPlayerId: room.hostPlayerId,
      hostName: room.hostName,
      status: room.status,
      currentIndex: room.currentIndex,
      totalQuestions: room.questions.length,
      currentQuestion: room.questions[room.currentIndex] || null,
      questionDurationMs: room.questionDurationMs,
      questionStartedAt: room.questionStartedAt,
      players: Array.from(room.players.values()).sort((a, b) => b.score - a.score),
    });

    for (const sock of room.sockets.values()) {
      if (sock.readyState === WebSocket.OPEN) {
        sock.send(payload);
      }
    }
  };

  const finalizeArenaRound = (room: ArenaRoomState) => {
    if (room.timer) {
      clearTimeout(room.timer);
      room.timer = null;
    }
    if (room.currentIndex + 1 >= room.questions.length) {
      room.status = "FINISHED";
    } else {
      room.status = "ROUND_SUMMARY";
    }
    broadcastArenaState(room);
  };

  const beginArenaQuestion = (room: ArenaRoomState, index: number) => {
    if (room.timer) {
      clearTimeout(room.timer);
      room.timer = null;
    }
    if (index >= room.questions.length) {
      room.status = "FINISHED";
      broadcastArenaState(room);
      return;
    }
    room.currentIndex = index;
    room.status = "QUESTION";
    room.questionStartedAt = Date.now();
    for (const p of room.players.values()) {
      p.lastAnswerIndex = null;
      p.lastAnswerCorrect = null;
      p.lastPointsEarned = 0;
      p.answeredCurrentRound = false;
    }
    broadcastArenaState(room);
    room.timer = setTimeout(() => {
      finalizeArenaRound(room);
    }, room.questionDurationMs);
  };

  setInterval(() => {
    const cutoff = Date.now() - 3 * 60 * 60 * 1000;
    for (const [code, room] of arenaRooms.entries()) {
      if (room.createdAt < cutoff && room.sockets.size === 0) {
        if (room.timer) clearTimeout(room.timer);
        arenaRooms.delete(code);
      }
    }
  }, 15 * 60 * 1000);

  app.get("/api/arena/rooms", (_req, res) => {
    const rooms = Array.from(arenaRooms.values())
      .filter((r) => r.status !== "FINISHED")
      .map((r) => ({
        roomCode: r.roomCode,
        title: r.title,
        course: r.course,
        hostName: r.hostName,
        status: r.status,
        playerCount: r.players.size,
        totalQuestions: r.questions.length,
        createdAt: r.createdAt,
      }))
      .sort((a, b) => b.createdAt - a.createdAt);
    res.json({ rooms });
  });

  // ============================================================================
  // ERA FACULTY HQ: AI EMPLOYEE EXAM ASSESSMENT & CREATIVE CONTENT PRODUCTION
  // ============================================================================
  app.post("/api/faculty/assess-exam", async (req, res) => {
    try {
      const {
        examProfile = "ielts_academic",
        skill = "Writing",
        employeeName = "Dr. Victoria Sterling",
        employeeTitle = "Writing Examiner",
        promptOrQuestion = "",
        studentResponseText = "",
        answerKeyText = "",
        studentName = "Student",
        fileBase64,
        fileMimeType,
      } = req.body || {};

      const rubricSystemMap: Record<string, string> = {
        cambridge_starters:
          "Cambridge Young Learners Pre-A1 Starters Official Rubric. Score strictly in 1 to 5 Cambridge Shields (🛡️). NEVER use IELTS band scores. Evaluate picture-word matching, letter/word spelling, and simple Pre-A1 comprehension or spoken naming.",
        cambridge_movers:
          "Cambridge Young Learners A1 Movers Official Rubric. Score strictly in 1 to 5 Cambridge Shields (🛡️). NEVER use IELTS band scores. Evaluate A1 reading/listening comprehension, Part 6 picture sentence writing, or 4-picture story speaking.",
        cambridge_flyers:
          "Cambridge Young Learners A2 Flyers Official Rubric. Score strictly in 1 to 5 Cambridge Shields (🛡️). NEVER use IELTS band scores. Evaluate A2 open cloze, Part 7 three-picture short story writing (20+ words), or information-exchange speaking.",
        cambridge_ket:
          "Official Cambridge A2 Key (KET) Rubric. NEVER use IELTS band scores. For Writing (Part 6 Email / Part 7 Story) score 0–5 each on Content, Organisation, and Language (/15 total, mapped to Cambridge English Scale 100–150). For Speaking score 0–5 on Grammar & Vocabulary, Pronunciation, and Interactive Communication. For Reading/Listening mark objective answers against the answer key and map to 100–150 scale.",
        cambridge_pet:
          "Official Cambridge B1 Preliminary (PET) Rubric. NEVER use IELTS band scores. For Writing (Part 1 Email / Part 2 Article or Story, ~100 words) score 0–5 each on Content, Communicative Achievement, Organisation, and Language (/20 total, mapped to Cambridge English Scale 120–170). For Speaking score 0–5 on Grammar & Vocabulary, Discourse Management, Pronunciation, and Interactive Communication. For Reading/Listening mark objective answers and map to 120–170 scale.",
        ielts_academic:
          "Official IELTS Academic 0.0–9.0 Band Descriptors (0.5 increments). For Writing evaluate Task Achievement (Task 1) / Task Response (Task 2), Coherence & Cohesion, Lexical Resource, and Grammatical Range & Accuracy. For Speaking evaluate Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy, and Pronunciation. For Reading/Listening mark objective answers and convert raw score (/40) to IELTS Academic Band.",
        ielts_general:
          "Official IELTS General Training 0.0–9.0 Band Descriptors (0.5 increments). For Writing Task 1 evaluate Letter tone, purpose, and bullet coverage; Task 2 evaluate discursive essay. For Speaking evaluate FC, LR, GRA, Pron. For Reading/Listening mark objective answers and convert to IELTS General Training Band.",
      };

      const selectedRubricRule = rubricSystemMap[examProfile] || rubricSystemMap.ielts_academic;

      let transcribedOrExtractedInput = studentResponseText || "";
      if (fileBase64 && fileMimeType && fileMimeType.startsWith("audio/")) {
        const extractedAudio = extractBase64Payload(String(fileBase64), fileMimeType, "audio/webm");
        const trResp = await getGeminiClient().models.generateContent({
          model: "gemini-3.5-transcribe",
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: extractedAudio.mimeType,
                  data: extractedAudio.data,
                },
              },
              {
                text: "Transcribe this student's spoken English recording verbatim, including natural pauses or pronunciation slips.",
              },
            ],
          },
        });
        if (trResp.text) {
          transcribedOrExtractedInput = `${transcribedOrExtractedInput ? transcribedOrExtractedInput + "\n\n" : ""}[Audio Transcript]: ${trResp.text.trim()}`;
        }
      }

      const parts: any[] = [];
      if (fileBase64 && fileMimeType && !fileMimeType.startsWith("audio/")) {
        const extractedFile = extractBase64Payload(String(fileBase64), fileMimeType, fileMimeType);
        parts.push({
          inlineData: {
            mimeType: extractedFile.mimeType,
            data: extractedFile.data,
          },
        });
      }

      const instructionText = `You are ${employeeName}, ${employeeTitle} at ERA FACULTY HQ.
You are evaluating a student assessment for:
- Examination Profile: ${examProfile}
- Skill: ${skill}
- Student / Batch: ${studentName}
- Mandatory Rubric Rule: ${selectedRubricRule}

Task / Exam Prompt:
${promptOrQuestion || "(General assessment for the selected exam and skill)"}

Official Answer Key (if Reading/Listening objective marking):
${answerKeyText || "(Use standard official answers or evaluate open response)"}

Student Submission / Transcript:
${transcribedOrExtractedInput || "(Extract student handwriting/answers from the attached image via OCR)"}

Perform a thorough, authentic assessment:
1. If an image of handwritten writing or an answer sheet is attached, perform full OCR extraction into extractedTextOcrOrTranscript. If audio was transcribed, include the full transcript in extractedTextOcrOrTranscript.
2. Strictly apply the ${examProfile} rubric for ${skill}. NEVER apply IELTS band scores to Cambridge Starters, Movers, Flyers, KET, or PET.
3. For Reading/Listening: mark objective answers, calculate the score, identify incorrect answers, and explain why the correct answer is right.
4. For Writing/Speaking: provide inline error corrections (using ~~mistake~~ **correction** format), evaluate every rubric criterion, list concrete strengths and weaknesses, write a comprehensive examiner report in Markdown, and provide an elevated model answer or improved version appropriate to the target exam level.
5. Remember this assessment is PROVISIONAL until approved by Teacher Jan.`;

      parts.push({ text: instructionText });

      const response = await getGeminiClient().models.generateContent({
        model: "gemini-4-hydrogen",
        contents: { parts },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summaryScoreLabel: { type: Type.STRING },
              numericScore: { type: Type.NUMBER },
              maxNumericScore: { type: Type.NUMBER },
              cefrEstimate: { type: Type.STRING },
              extractedTextOcrOrTranscript: { type: Type.STRING },
              inlineCorrectionsOrMarking: { type: Type.STRING },
              criteriaBreakdown: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    criterion: { type: Type.STRING },
                    score: { type: Type.STRING },
                    feedback: { type: Type.STRING },
                  },
                  required: ["criterion", "score", "feedback"],
                },
              },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
              examinerReportMarkdown: { type: Type.STRING },
              suggestedImprovementOrModelAnswer: { type: Type.STRING },
            },
            required: [
              "summaryScoreLabel",
              "numericScore",
              "maxNumericScore",
              "cefrEstimate",
              "extractedTextOcrOrTranscript",
              "inlineCorrectionsOrMarking",
              "criteriaBreakdown",
              "strengths",
              "weaknesses",
              "examinerReportMarkdown",
              "suggestedImprovementOrModelAnswer",
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      return res.json({ success: true, result: parsed });
    } catch (err: any) {
      console.error("Faculty assess-exam error:", err);
      return res.status(500).json({
        error: err?.message || "Failed to run AI examination assessment.",
      });
    }
  });

  app.post("/api/faculty/generate-content", async (req, res) => {
    try {
      const {
        creativeTool = "mcq",
        examProfile = "cambridge_movers",
        cefrLevel = "A1",
        topic = "Daily Routines & School Life",
        questionCount = 8,
        difficulty = "Medium",
        employeeName = "Lucas Vega",
        employeeTitle = "Quiz Maker",
        customInstructions = "",
      } = req.body || {};

      const safeCount = Math.max(3, Math.min(20, Number(questionCount) || 8));

      const prompt = `You are ${employeeName}, ${employeeTitle} in the Creative Teaching Department at ERA FACULTY HQ.
Generate high-quality, classroom-ready educational material with these exact parameters:
- Generator Tool: ${creativeTool}
- Target Examination / Course: ${examProfile} (CEFR Level: ${cefrLevel})
- Topic / Theme: ${topic}
- Number of Items / Questions / Slides: ${safeCount}
- Difficulty: ${difficulty}
${customInstructions ? `- Additional Teacher Notes: ${customInstructions}` : ""}

Requirements:
1. Create a complete, printable Markdown document in 'examinerReportMarkdown' containing the full worksheet, lesson plan, reading passage, listening script, writing prompt + model essay, or slide deck + answer key.
2. Also populate 'generatedQuestions' with ${safeCount} multiple-choice / quiz items (each with 4 options and correctIndex 0–3) so the teacher can publish this content directly to EraGames (Bubble Island) or Homework in 1 click!
3. If creativeTool is 'ppt_lesson', populate 'generatedSlides' with ${safeCount} structured slides (title, bullets, speakerNotes).
4. If creativeTool is 'flashcards' or 'vocab_worksheet', populate 'generatedFlashcards' with ${safeCount} vocabulary flashcards (front, back, example).`;

      const response = await getGeminiClient().models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              summaryScoreLabel: { type: Type.STRING },
              cefrEstimate: { type: Type.STRING },
              examinerReportMarkdown: { type: Type.STRING },
              suggestedImprovementOrModelAnswer: { type: Type.STRING },
              generatedQuestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                  required: ["question", "options", "correctIndex", "explanation"],
                },
              },
              generatedSlides: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    slideNumber: { type: Type.INTEGER },
                    title: { type: Type.STRING },
                    bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                    speakerNotes: { type: Type.STRING },
                  },
                  required: ["slideNumber", "title", "bullets", "speakerNotes"],
                },
              },
              generatedFlashcards: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    front: { type: Type.STRING },
                    back: { type: Type.STRING },
                    example: { type: Type.STRING },
                  },
                  required: ["front", "back", "example"],
                },
              },
            },
            required: [
              "title",
              "summaryScoreLabel",
              "cefrEstimate",
              "examinerReportMarkdown",
              "suggestedImprovementOrModelAnswer",
              "generatedQuestions",
              "generatedSlides",
              "generatedFlashcards",
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      return res.json({
        success: true,
        result: {
          ...parsed,
          numericScore: safeCount,
          maxNumericScore: safeCount,
          criteriaBreakdown: [
            { criterion: "Target Level Alignment", score: cefrLevel, feedback: `Aligned with ${examProfile} standards.` },
            { criterion: "Interactive Items Generated", score: `${parsed.generatedQuestions?.length || safeCount} Items`, feedback: "Ready for PDF export, Homework, or EraGames Bubble Island." },
          ],
          strengths: ["Includes full Teacher Answer Key", "Directly publishable to EraGames & Homework"],
          weaknesses: [],
        },
      });
    } catch (err: any) {
      console.error("Faculty generate-content error:", err);
      return res.status(500).json({
        error: err?.message || "Failed to generate creative teaching material.",
      });
    }
  });

  let resolvedVite: Awaited<ReturnType<typeof createViteServer>> | null = null;
  const vitePromise =
    process.env.NODE_ENV !== "production"
      ? createViteServer({
          server: {
            middlewareMode: true,
            hmr: false,
            ws: false,
            watch: null,
          },
          appType: "spa",
        })
      : null;

  if (vitePromise) {
    vitePromise.then((v) => {
      resolvedVite = v;
      console.log("Vite dev middleware ready");
    }).catch((err) => {
      console.error("Failed to initialize Vite dev middleware:", err);
    });

    const fileMtimeCache = new Map<string, number>();
    app.use(async (req, res, next) => {
      try {
        const vite = resolvedVite ?? (await vitePromise);
        if (!vite) {
          return res.status(503).send("Dev middleware unavailable");
        }
        const cleanUrl = (req.url || "").split("?")[0];
        if (cleanUrl.startsWith("/src/")) {
          const absPath = path.join(process.cwd(), cleanUrl);
          try {
            const stat = fs.statSync(absPath);
            const prevMtime = fileMtimeCache.get(absPath);
            if (prevMtime !== undefined && prevMtime !== stat.mtimeMs) {
              const mods = vite.moduleGraph.getModulesByFile(absPath);
              if (mods) {
                mods.forEach((m) => vite.moduleGraph.invalidateModule(m));
              }
            }
            fileMtimeCache.set(absPath, stat.mtimeMs);
          } catch {
            // Virtual or non-existent path; let Vite handle it
          }
        }
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  server.on("error", (err: any) => {
    console.error("HTTP Server error:", err);
  });

  const wss = new WebSocketServer({ noServer: true });
  const arenaWss = new WebSocketServer({ noServer: true });
  const eraverseWss = new WebSocketServer({ noServer: true });

  wss.on("error", (err) => {
    console.error("WebSocket server error:", err);
  });

  arenaWss.on("error", (err) => {
    console.error("Arena WebSocket server error:", err);
  });

  eraverseWss.on("error", (err) => {
    console.error("EraVerse WebSocket server error:", err);
  });

  const shutdown = () => {
    wss.close();
    arenaWss.close();
    eraverseWss.close();
    if (resolvedVite) {
      resolvedVite.close().catch(() => {});
    }
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 2000).unref();
  };
  process.once("SIGTERM", shutdown);
  process.once("SIGINT", shutdown);

  // Authoritative in-memory presence registry for live EraVerse classmates
  interface EraVersePeerRecord {
    peerId: string;
    userId: string;
    name: string;
    role: string;
    cohort: string;
    zone: string;
    x: number;
    y: number;
    z: number;
    rotY: number;
    moving: boolean;
    sprinting: boolean;
    sitting: boolean;
    emote: string;
    pet: string | null;
    petName: string;
    avatar: Record<string, unknown>;
    ws: WebSocket;
    lastSeen: number;
    lastSeq: number;
    dirty: boolean;
  }

  const eraversePeers = new Map<string, EraVersePeerRecord>();
  const round2 = (n: number) => Math.round(n * 100) / 100;
  const clampEraCoord = (v: unknown, min: number, max: number) => {
    const n = Number(v);
    return Number.isFinite(n) ? round2(Math.max(min, Math.min(max, n))) : 0;
  };

  const serializeEraVersePeer = (p: EraVersePeerRecord) => ({
    peerId: p.peerId,
    userId: p.userId,
    name: p.name,
    role: p.role,
    cohort: p.cohort,
    zone: p.zone,
    x: p.x,
    y: p.y,
    z: p.z,
    rotY: p.rotY,
    moving: p.moving,
    sprinting: p.sprinting,
    sitting: p.sitting,
    emote: p.emote,
    pet: p.pet,
    petName: p.petName,
    avatar: p.avatar,
  });

  const broadcastEraVerse = (payload: Record<string, unknown>, excludePeerId?: string) => {
    const raw = JSON.stringify(payload);
    eraversePeers.forEach((peer) => {
      if (peer.peerId === excludePeerId) return;
      if (peer.ws.readyState === WebSocket.OPEN) {
        try {
          peer.ws.send(raw);
        } catch {}
      }
    });
  };

  // Authoritative 25 Hz (40ms) zone-filtered compact movement batcher for ultra low-latency sync
  setInterval(() => {
    if (eraversePeers.size < 2) {
      eraversePeers.forEach((p) => {
        p.dirty = false;
      });
      return;
    }

    const dirtyByZone = new Map<string, Array<[string, number, number, number, number, number]>>();
    eraversePeers.forEach((p) => {
      if (!p.dirty) return;
      p.dirty = false;
      const flags = (p.moving ? 1 : 0) | (p.sprinting ? 2 : 0) | (p.sitting ? 4 : 0);
      let list = dirtyByZone.get(p.zone);
      if (!list) {
        list = [];
        dirtyByZone.set(p.zone, list);
      }
      list.push([p.peerId, p.x, p.y, p.z, p.rotY, flags]);
    });

    if (dirtyByZone.size === 0) return;

    dirtyByZone.forEach((tuples, zone) => {
      const raw = JSON.stringify({ type: "eraverse:batch", z: zone, p: tuples });
      eraversePeers.forEach((recipient) => {
        if (recipient.zone !== zone) return;
        if (tuples.length === 1 && tuples[0][0] === recipient.peerId) return;
        if (recipient.ws.readyState === WebSocket.OPEN) {
          try {
            recipient.ws.send(raw);
          } catch {}
        }
      });
    });
  }, 40);

  // =========================================================================
  // LOW-LATENCY MULTIPLAYER HAMSTER PAINTBALL ROOMS (30 Hz / 33ms relay)
  // =========================================================================
  interface PaintballPeerRecord {
    peerId: string;
    name: string;
    team: "red" | "blue";
    skinIdx: number;
    x: number;
    y: number;
    z: number;
    rotY: number;
    stance: number; // 0=stand, 1=crouch, 2=crawl
    hp: number;
    shield: number;
    kos: number;
    alive: boolean;
    dirty: boolean;
    avatarProfile?: Record<string, string | boolean>;
    ws: WebSocket;
  }

  interface PaintballRoomState {
    roomId: string;
    hostPeerId: string;
    redScore: number;
    blueScore: number;
    peers: Map<string, PaintballPeerRecord>;
  }

  const paintballRooms = new Map<string, PaintballRoomState>();

  const serializePbPeer = (p: PaintballPeerRecord) => ({
    peerId: p.peerId,
    name: p.name,
    team: p.team,
    skinIdx: p.skinIdx,
    x: p.x,
    y: p.y,
    z: p.z,
    rotY: p.rotY,
    stance: p.stance,
    hp: p.hp,
    shield: p.shield,
    kos: p.kos,
    alive: p.alive,
    avatarProfile: p.avatarProfile || {},
  });

  const broadcastPbRoom = (
    room: PaintballRoomState,
    payload: Record<string, unknown>,
    excludePeerId?: string
  ) => {
    const raw = JSON.stringify(payload);
    room.peers.forEach((p) => {
      if (p.peerId === excludePeerId) return;
      if (p.ws.readyState === WebSocket.OPEN) {
        try {
          p.ws.send(raw);
        } catch {}
      }
    });
  };

  const leavePaintballRoom = (roomId: string | null, peerId: string) => {
    if (!roomId) return;
    const room = paintballRooms.get(roomId);
    if (!room) return;
    if (!room.peers.delete(peerId)) return;
    if (room.peers.size === 0) {
      paintballRooms.delete(roomId);
      return;
    }
    if (room.hostPeerId === peerId) {
      room.hostPeerId = Array.from(room.peers.keys())[0] || "";
    }
    broadcastPbRoom(room, {
      type: "pb:leave",
      peerId,
      hostPeerId: room.hostPeerId,
    });
  };

  // 30 Hz (33ms) ultra-low-latency paintball player position & aim batcher
  setInterval(() => {
    paintballRooms.forEach((room) => {
      if (room.peers.size < 2) {
        room.peers.forEach((p) => {
          p.dirty = false;
        });
        return;
      }
      const tuples: Array<[string, number, number, number, number, number, number, number]> = [];
      room.peers.forEach((p) => {
        if (!p.dirty) return;
        p.dirty = false;
        // [peerId, x, y, z, rotY, stanceAndAlive, hp, shield]
        const flags = (p.stance & 3) | (p.alive ? 4 : 0);
        tuples.push([p.peerId, p.x, p.y, p.z, p.rotY, flags, p.hp, p.shield]);
      });
      if (tuples.length === 0) return;
      const raw = JSON.stringify({ type: "pb:batch", p: tuples });
      room.peers.forEach((recipient) => {
        if (tuples.length === 1 && tuples[0][0] === recipient.peerId) return;
        if (recipient.ws.readyState === WebSocket.OPEN) {
          try {
            recipient.ws.send(raw);
          } catch {}
        }
      });
    });
  }, 33);

  // Heartbeat sweep to clean up stale EraVerse sockets
  setInterval(() => {
    const now = Date.now();
    eraversePeers.forEach((peer, peerId) => {
      if (peer.ws.readyState !== WebSocket.OPEN || now - peer.lastSeen > 90000) {
        eraversePeers.delete(peerId);
        broadcastEraVerse({ type: "eraverse:peer_leave", peerId });
      }
    });
  }, 25000);

  eraverseWss.on("connection", (ws) => {
    const peerId = `ev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    let activePbRoomId: string | null = null;

    ws.on("message", (raw) => {
      try {
        const msg = JSON.parse(raw.toString());
        const type = String(msg?.type || "");

        // ---- Hamster Paintball Live Multiplayer Events ----
        if (type === "pb:join") {
          const roomId = String(msg.roomId || "stadium:teams").slice(0, 48);
          if (activePbRoomId && activePbRoomId !== roomId) {
            leavePaintballRoom(activePbRoomId, peerId);
          }
          let room = paintballRooms.get(roomId);
          if (!room) {
            room = {
              roomId,
              hostPeerId: peerId,
              redScore: 0,
              blueScore: 0,
              peers: new Map(),
            };
            paintballRooms.set(roomId, room);
          }
          // Co-op mode: ALL human players join the same Players team; only AI shooters are enemies
          const team: "red" | "blue" = "red";
          const rawProfile = msg.avatarProfile && typeof msg.avatarProfile === "object" ? msg.avatarProfile : {};
          const safeProfile: Record<string, string | boolean> = {};
          const allowedKeys = [
            "id", "name", "fullName", "cohort", "gender",
            "shirtColor", "topColor", "hairColor", "skinColor", "skinTone",
            "eyeColor", "pantsColor", "bottomColor", "shoeColor",
            "hatType", "hatStyle", "accessoryType", "glassesStyle",
            "bagType", "backGear", "bodyType"
          ];
          for (const k of allowedKeys) {
            const val = rawProfile[k];
            if (typeof val === "string" && val.length > 0) {
              safeProfile[k] = val.slice(0, 48);
            }
          }
          if (rawProfile.allowShopGear === true) safeProfile.allowShopGear = true;

          const pbPeer: PaintballPeerRecord = {
            peerId,
            name: String(msg.name || "Player").trim().slice(0, 24) || "Player",
            team,
            skinIdx: Math.max(0, Math.min(5, Number(msg.skinIdx) || 0)),
            x: clampEraCoord(msg.x, -62, 62),
            y: clampEraCoord(msg.y, -2, 32),
            z: clampEraCoord(msg.z, -52, 52),
            rotY: Number.isFinite(Number(msg.rotY)) ? round2(Number(msg.rotY)) : 0,
            stance: 0,
            hp: 100,
            shield: 100,
            kos: 0,
            alive: true,
            dirty: false,
            avatarProfile: safeProfile,
            ws,
          };
          room.peers.set(peerId, pbPeer);
          if (!room.hostPeerId || !room.peers.has(room.hostPeerId)) {
            room.hostPeerId = peerId;
          }
          activePbRoomId = roomId;

          if (ws.readyState === WebSocket.OPEN) {
            ws.send(
              JSON.stringify({
                type: "pb:snapshot",
                selfPeerId: peerId,
                roomId,
                hostPeerId: room.hostPeerId,
                assignedTeam: team,
                redScore: room.redScore,
                blueScore: room.blueScore,
                peers: Array.from(room.peers.values()).map(serializePbPeer),
              })
            );
          }
          broadcastPbRoom(
            room,
            {
              type: "pb:join",
              peer: serializePbPeer(pbPeer),
              hostPeerId: room.hostPeerId,
            },
            peerId
          );
          return;
        }

        if (type === "pb:leave") {
          leavePaintballRoom(activePbRoomId, peerId);
          activePbRoomId = null;
          return;
        }

        if (type === "pb:move" && activePbRoomId) {
          const room = paintballRooms.get(activePbRoomId);
          const p = room?.peers.get(peerId);
          if (!room || !p) return;
          if (Number.isFinite(Number(msg.x))) p.x = clampEraCoord(msg.x, -62, 62);
          if (Number.isFinite(Number(msg.y))) p.y = clampEraCoord(msg.y, -2, 32);
          if (Number.isFinite(Number(msg.z))) p.z = clampEraCoord(msg.z, -52, 52);
          if (Number.isFinite(Number(msg.rotY))) p.rotY = round2(Number(msg.rotY));
          if (Number.isFinite(Number(msg.st))) p.stance = Math.max(0, Math.min(2, Number(msg.st) | 0));
          if (Number.isFinite(Number(msg.hp))) p.hp = Math.max(0, Math.min(100, Math.round(Number(msg.hp))));
          if (Number.isFinite(Number(msg.sh))) p.shield = Math.max(0, Math.min(100, Math.round(Number(msg.sh))));
          p.alive = msg.al !== 0;
          p.dirty = true;
          return;
        }

        if (type === "pb:fire" && activePbRoomId) {
          const room = paintballRooms.get(activePbRoomId);
          const p = room?.peers.get(peerId);
          if (!room || !p) return;
          // Zero-latency immediate relay of paintball shots!
          broadcastPbRoom(
            room,
            {
              type: "pb:fire",
              peerId,
              name: p.name,
              team: p.team,
              ox: round2(Number(msg.ox) || p.x),
              oy: round2(Number(msg.oy) || p.y + 1.3),
              oz: round2(Number(msg.oz) || p.z),
              vx: round2(Number(msg.vx) || 0),
              vy: round2(Number(msg.vy) || 0),
              vz: round2(Number(msg.vz) || 0),
              color: Number(msg.color) || (p.team === "red" ? 0xf43f5e : 0x38bdf8),
            },
            peerId
          );
          return;
        }

        if (type === "pb:bot_sync" && activePbRoomId) {
          const room = paintballRooms.get(activePbRoomId);
          if (!room || room.hostPeerId !== peerId) return;
          if (!Array.isArray(msg.b)) return;
          broadcastPbRoom(room, { type: "pb:bot_sync", b: msg.b.slice(0, 10) }, peerId);
          return;
        }

        if (type === "pb:score" && activePbRoomId) {
          const room = paintballRooms.get(activePbRoomId);
          const p = room?.peers.get(peerId);
          if (!room || !p) return;
          const addRed = Math.max(0, Math.min(150, Number(msg.addRed) || 0));
          const addBlue = Math.max(0, Math.min(150, Number(msg.addBlue) || 0));
          room.redScore += addRed;
          room.blueScore += addBlue;
          if (msg.koBotId) {
            broadcastPbRoom(
              room,
              {
                type: "pb:ko",
                killerId: peerId,
                killerName: p.name,
                killerTeam: p.team,
                botId: String(msg.koBotId).slice(0, 32),
                botName: String(msg.botName || "AI Hamster").slice(0, 28),
                redScore: room.redScore,
                blueScore: room.blueScore,
              },
              peerId
            );
          } else {
            broadcastPbRoom(room, {
              type: "pb:score",
              redScore: room.redScore,
              blueScore: room.blueScore,
            });
          }
          return;
        }

        if (type === "pb:hit_peer" && activePbRoomId) {
          // Disabled: human players are co-op teammates and cannot shoot/damage each other.
          return;
        }

        if (type === "eraverse:join") {
          const record: EraVersePeerRecord = {
            peerId,
            userId: String(msg.userId || peerId).slice(0, 96),
            name: String(msg.name || "Student").trim().slice(0, 40) || "Student",
            role: String(msg.role || "Student").slice(0, 32),
            cohort: String(msg.cohort || "IELTS").slice(0, 32),
            zone: String(msg.zone || "campus").slice(0, 48),
            x: clampEraCoord(msg.x, -260, 580),
            y: clampEraCoord(msg.y, -10, 140),
            z: clampEraCoord(msg.z, -260, 580),
            rotY: Number.isFinite(Number(msg.rotY)) ? round2(Number(msg.rotY)) : 0,
            moving: Boolean(msg.moving),
            sprinting: Boolean(msg.sprinting),
            sitting: Boolean(msg.sitting),
            emote: String(msg.emote || "none").slice(0, 24),
            pet: typeof msg.pet === "string" ? msg.pet.slice(0, 24) : null,
            petName: String(msg.petName || "").slice(0, 20),
            avatar: typeof msg.avatar === "object" && msg.avatar ? msg.avatar : {},
            ws,
            lastSeen: Date.now(),
            lastSeq: 0,
            dirty: false,
          };
          eraversePeers.set(peerId, record);

          // Send authoritative snapshot to joining student
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(
              JSON.stringify({
                type: "eraverse:snapshot",
                selfPeerId: peerId,
                peers: Array.from(eraversePeers.values()).map(serializeEraVersePeer),
              })
            );
          }
          broadcastEraVerse({ type: "eraverse:peer_join", peer: serializeEraVersePeer(record) }, peerId);
        } else if (type === "eraverse:move") {
          const peer = eraversePeers.get(peerId);
          if (!peer) return;
          peer.lastSeen = Date.now();

          if (typeof msg.seq === "number" && Number.isFinite(msg.seq)) {
            if (msg.seq <= peer.lastSeq && peer.lastSeq - msg.seq < 1000) return;
            peer.lastSeq = msg.seq;
          }

          const prevZone = peer.zone;
          if (typeof msg.zone === "string") peer.zone = msg.zone.slice(0, 48);
          if (Number.isFinite(Number(msg.x))) peer.x = clampEraCoord(msg.x, -260, 580);
          if (Number.isFinite(Number(msg.y))) peer.y = clampEraCoord(msg.y, -10, 140);
          if (Number.isFinite(Number(msg.z))) peer.z = clampEraCoord(msg.z, -260, 580);
          if (Number.isFinite(Number(msg.rotY))) peer.rotY = round2(Number(msg.rotY));

          if (typeof msg.f === "number") {
            peer.moving = (msg.f & 1) !== 0;
            peer.sprinting = (msg.f & 2) !== 0;
            peer.sitting = (msg.f & 4) !== 0;
          } else {
            peer.moving = Boolean(msg.moving);
            peer.sprinting = Boolean(msg.sprinting);
            peer.sitting = Boolean(msg.sitting);
          }

          if (peer.zone !== prevZone) {
            // Immediate lightweight zone-change notification so rooms update instantly
            broadcastEraVerse(
              {
                type: "eraverse:peer_zone",
                peerId,
                zone: peer.zone,
                x: peer.x,
                y: peer.y,
                z: peer.z,
                rotY: peer.rotY,
              },
              peerId
            );
            peer.dirty = false;
          } else {
            peer.dirty = true;
          }
        } else if (type === "eraverse:profile") {
          const peer = eraversePeers.get(peerId);
          if (!peer) return;
          peer.lastSeen = Date.now();
          if (typeof msg.name === "string" && msg.name.trim()) peer.name = msg.name.trim().slice(0, 40);
          if (msg.pet !== undefined) peer.pet = typeof msg.pet === "string" ? msg.pet.slice(0, 24) : null;
          if (typeof msg.petName === "string") peer.petName = msg.petName.slice(0, 20);
          if (typeof msg.avatar === "object" && msg.avatar) peer.avatar = msg.avatar;
          broadcastEraVerse({ type: "eraverse:peer_update", peer: serializeEraVersePeer(peer) }, peerId);
        } else if (type === "eraverse:emote") {
          const peer = eraversePeers.get(peerId);
          if (!peer) return;
          peer.lastSeen = Date.now();
          peer.emote = String(msg.emote || "wave").slice(0, 24);
          broadcastEraVerse({ type: "eraverse:emote", peerId, emote: peer.emote }, peerId);
        } else if (type === "eraverse:chat") {
          const peer = eraversePeers.get(peerId);
          if (!peer) return;
          peer.lastSeen = Date.now();
          const text = String(msg.text || "").trim().slice(0, 140);
          if (!text) return;
          broadcastEraVerse({ type: "eraverse:chat", peerId, name: peer.name, text }, peerId);
        }
      } catch {}
    });

    ws.on("close", () => {
      leavePaintballRoom(activePbRoomId, peerId);
      if (eraversePeers.delete(peerId)) {
        broadcastEraVerse({ type: "eraverse:peer_leave", peerId });
      }
    });
  });

  server.on("upgrade", (request, socket, head) => {
    try {
      const pathname = new URL(request.url || "/", "http://localhost").pathname;
      if (pathname === "/live") {
        wss.handleUpgrade(request, socket, head, (ws) => {
          wss.emit("connection", ws, request);
        });
      } else if (pathname === "/arena-ws") {
        arenaWss.handleUpgrade(request, socket, head, (ws) => {
          arenaWss.emit("connection", ws, request);
        });
      } else if (pathname === "/eraverse-ws") {
        eraverseWss.handleUpgrade(request, socket, head, (ws) => {
          eraverseWss.emit("connection", ws, request);
        });
      } else {
        socket.destroy();
      }
    } catch {
      socket.destroy();
    }
  });

  arenaWss.on("connection", (ws) => {
    let joinedRoomCode: string | null = null;
    let joinedPlayerId: string | null = null;

    const sendError = (message: string) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: "arena:error", error: message }));
      }
    };

    ws.on("message", (raw) => {
      try {
        const msg = JSON.parse(raw.toString());
        const type = String(msg?.type || "");

        if (type === "arena:create") {
          const questions = Array.isArray(msg.questions) ? msg.questions.slice(0, 25) : [];
          if (questions.length === 0) {
            return sendError("Cannot create arena without at least 1 question.");
          }
          const playerId = String(msg.playerId || `host_${Date.now()}`);
          const hostName = String(msg.playerName || msg.hostName || "Teacher").trim().slice(0, 40) || "Teacher";
          const roomCode = generateRoomCode();
          const room: ArenaRoomState = {
            roomCode,
            title: String(msg.title || "Era Live Quiz Battle").slice(0, 80),
            course: String(msg.course || "Starter").slice(0, 24),
            deckId: String(msg.deckId || "custom"),
            hostPlayerId: playerId,
            hostName,
            status: "LOBBY",
            questions: questions.map((q: any, idx: number) => ({
              id: String(q.id || `q_${idx}`),
              prompt: String(q.prompt || q.question || "Question"),
              options: Array.isArray(q.options) ? q.options.slice(0, 4).map(String) : ["Option A", "Option B"],
              correctIndex: Number.isFinite(Number(q.correctIndex)) ? Number(q.correctIndex) : 0,
              explanation: q.explanation ? String(q.explanation) : "",
              points: Number.isFinite(Number(q.points)) ? Number(q.points) : 100,
            })),
            currentIndex: 0,
            questionDurationMs: Math.min(30000, Math.max(8000, Number(msg.questionDurationMs) || 15000)),
            questionStartedAt: null,
            createdAt: Date.now(),
            players: new Map(),
            sockets: new Map(),
            timer: null,
          };

          room.players.set(playerId, {
            playerId,
            name: hostName,
            course: String(msg.course || "Starter"),
            score: 0,
            correctCount: 0,
            streak: 0,
            lastAnswerIndex: null,
            lastAnswerCorrect: null,
            lastPointsEarned: 0,
            answeredCurrentRound: false,
            connected: true,
          });
          room.sockets.set(playerId, ws);
          arenaRooms.set(roomCode, room);
          joinedRoomCode = roomCode;
          joinedPlayerId = playerId;
          broadcastArenaState(room);
          return;
        }

        if (type === "arena:join" || type === "arena:reconnect") {
          const code = String(msg.roomCode || "").trim().toUpperCase();
          const room = arenaRooms.get(code);
          if (!room) {
            return sendError(`Arena room "${code}" not found or has ended.`);
          }
          const playerId = String(msg.playerId || `player_${Date.now()}_${Math.floor(Math.random() * 999)}`);
          const playerName = String(msg.playerName || "Student").trim().slice(0, 40) || "Student";
          const existing = room.players.get(playerId);
          if (existing) {
            existing.connected = true;
            existing.name = playerName;
          } else {
            room.players.set(playerId, {
              playerId,
              name: playerName,
              course: String(msg.course || room.course),
              score: 0,
              correctCount: 0,
              streak: 0,
              lastAnswerIndex: null,
              lastAnswerCorrect: null,
              lastPointsEarned: 0,
              answeredCurrentRound: false,
              connected: true,
            });
          }
          room.sockets.set(playerId, ws);
          joinedRoomCode = code;
          joinedPlayerId = playerId;
          broadcastArenaState(room);
          return;
        }

        const roomCode = String(msg.roomCode || joinedRoomCode || "").trim().toUpperCase();
        const room = arenaRooms.get(roomCode);
        if (!room) return sendError("Room no longer exists.");
        const actorId = String(msg.playerId || joinedPlayerId || "");

        if (type === "arena:start") {
          if (actorId !== room.hostPlayerId) return sendError("Only the host can start the match.");
          beginArenaQuestion(room, 0);
          return;
        }

        if (type === "arena:next") {
          if (actorId !== room.hostPlayerId) return sendError("Only the host can advance questions.");
          if (room.status === "QUESTION") {
            finalizeArenaRound(room);
          } else if (room.status === "ROUND_SUMMARY") {
            beginArenaQuestion(room, room.currentIndex + 1);
          }
          return;
        }

        if (type === "arena:end") {
          if (actorId !== room.hostPlayerId) return sendError("Only the host can end the match.");
          if (room.timer) {
            clearTimeout(room.timer);
            room.timer = null;
          }
          room.status = "FINISHED";
          broadcastArenaState(room);
          return;
        }

        if (type === "arena:answer") {
          if (room.status !== "QUESTION") return;
          const player = room.players.get(actorId);
          if (!player || player.answeredCurrentRound) return;
          const answerIndex = Number(msg.answerIndex);
          const currentQ = room.questions[room.currentIndex];
          if (!currentQ) return;

          const isCorrect = answerIndex === currentQ.correctIndex;
          const elapsed = Math.max(0, Date.now() - (room.questionStartedAt || Date.now()));
          const ratioRemaining = Math.max(0, 1 - elapsed / room.questionDurationMs);
          const basePoints = currentQ.points || 100;
          const pointsEarned = isCorrect ? Math.round(basePoints + ratioRemaining * 60 + player.streak * 15) : 0;

          player.answeredCurrentRound = true;
          player.lastAnswerIndex = answerIndex;
          player.lastAnswerCorrect = isCorrect;
          player.lastPointsEarned = pointsEarned;
          if (isCorrect) {
            player.score += pointsEarned;
            player.correctCount += 1;
            player.streak += 1;
          } else {
            player.streak = 0;
          }

          broadcastArenaState(room);

          const connectedPlayers = Array.from(room.players.values()).filter((p) => p.connected);
          if (connectedPlayers.length > 0 && connectedPlayers.every((p) => p.answeredCurrentRound)) {
            setTimeout(() => {
              if (room.status === "QUESTION") {
                finalizeArenaRound(room);
              }
            }, 650);
          }
          return;
        }
      } catch (err) {
        console.error("Arena WS message error:", err);
      }
    });

    ws.on("close", () => {
      if (joinedRoomCode && joinedPlayerId) {
        const room = arenaRooms.get(joinedRoomCode);
        if (room) {
          room.sockets.delete(joinedPlayerId);
          const player = room.players.get(joinedPlayerId);
          if (player) {
            player.connected = false;
            broadcastArenaState(room);
          }
        }
      }
    });
  });

  wss.on("connection", async (clientWs) => {
    clientWs.on("error", (err) => {
      console.error("Client WS error:", err);
    });
    clientWs.send(JSON.stringify({ text: "Hello from server /live" }));
    try {
      const session = await getGeminiClient().live.connect({
        model: "gemini-3.8-live",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: {
            parts: [
              {
                text: `You are a professional IELTS Speaking examiner. Conduct a full speaking test: Part 1, Part 2, and Part 3. Be conversational, strict but friendly, and pace appropriately.`,
              },
            ],
          },
        },
        callbacks: {
          onmessage: (message) => {
            const parts = message.serverContent?.modelTurn?.parts || [];
            let textOutput = "";
            for (const p of parts) {
              if (p.text) textOutput += p.text;
            }
            if (textOutput) clientWs.send(JSON.stringify({ text: textOutput, isExaminer: true }));
            const audio = parts[0]?.inlineData?.data;
            if (audio) clientWs.send(JSON.stringify({ audio }));
            if (message.serverContent?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
          },
          onclose: () => {
            clientWs.close();
          },
          onerror: (err) => {
            console.error("Gemini Live error:", err);
          },
        },
      });

      clientWs.on("message", async (data) => {
        try {
          const { audio, text } = JSON.parse(data.toString());
          if (audio) {
            session.sendRealtimeInput({ media: { data: audio, mimeType: "audio/pcm;rate=16000" } });
          }
          if (text) {
            await session.sendClientContent({
              turns: [{ parts: [{ text }] }],
              turnComplete: true,
            });
          }
        } catch (e) {
          console.error("Error processing client ws message:", e);
        }
      });

      clientWs.on("close", () => {
        console.log("Client disconnected, closing session");
      });
    } catch (e) {
      console.error("Failed to connect to Live API:", e);
      clientWs.close();
    }
  });
}

startServer();
