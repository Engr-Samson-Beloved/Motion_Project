import type { IncomingMessage, ServerResponse } from "node:http";
import { randomUUID } from "node:crypto";

const UPSTREAM = "https://openrouter.ai/api/v1/chat/completions";
const FREEMODEL_UPSTREAM = "https://freemodel.in/v1/chat/completions";
// Stay below Vercel's platform request ceiling; the browser compresses visual
// references before they reach this endpoint.
const MAX_BODY_BYTES = 4 * 1024 * 1024;
const MAX_OUTPUT_TOKENS = 12000;
const DEFAULT_MODEL = "openrouter/free";
const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash";
const DEFAULT_FREEMODEL_MODEL = "deepseek-v4.1-flash-1017";
const FREEMODEL_TIMEOUT_BY_EFFORT = { good: 90_000, better: 180_000, best: 180_000 } as const;
const WINDOW_MS = 60_000;
const REQUESTS_PER_WINDOW = 8;
const isCapacityResponse = (status: number | undefined) =>
  status === 429 || status === 503;

export const freemodelTimeoutForEffort = (
  effort: "good" | "better" | "best",
  configuredValue?: string,
): number => {
  const configured = Number(configuredValue);
  return Number.isFinite(configured) && configured >= 10_000
    ? Math.min(configured, 180_000)
    : FREEMODEL_TIMEOUT_BY_EFFORT[effort];
};

type Json = Record<string, unknown>;
type GeminiUsage = {
  promptTokenCount?: number;
  candidatesTokenCount?: number;
  thoughtsTokenCount?: number;
  totalTokenCount?: number;
};
type RequestWithBody = IncomingMessage & { body?: unknown };
type IncludedProvider = "gemini" | "freemodel" | "openrouter";
const attempts = new Map<string, { count: number; expires: number }>();

const reply = (res: ServerResponse, status: number, message: string) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify({ error: { message } }));
};

const readBody = async (req: RequestWithBody): Promise<Json> => {
  if (req.body && typeof req.body === "object") return req.body as Json;
  if (typeof req.body === "string") return JSON.parse(req.body) as Json;
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of req) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += bytes.length;
    if (size > MAX_BODY_BYTES) throw new Error("Request is too large.");
    chunks.push(bytes);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8")) as Json;
};

const cleanImages = (value: unknown) => {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 6) throw new Error("Upload at most six reference images.");
  return value.map((item) => {
    if (!item || typeof item !== "object") throw new Error("Invalid reference image.");
    const image = item as Json;
    if (typeof image.dataUrl !== "string" || !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(image.dataUrl)) {
      throw new Error("Use PNG, JPEG or WebP reference images.");
    }
    return { type: "image_url", image_url: { url: image.dataUrl } };
  });
};

const rateLimited = (req: IncomingMessage) => {
  const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown").split(",")[0].trim();
  const now = Date.now();
  const record = attempts.get(ip);
  if (!record || now >= record.expires) {
    attempts.set(ip, { count: 1, expires: now + WINDOW_MS });
    return false;
  }
  record.count += 1;
  return record.count > REQUESTS_PER_WINDOW;
};

export const handleAi = async (req: RequestWithBody, res: ServerResponse, key = process.env.OPENROUTER_API_KEY, geminiKey = process.env.GEMINI_API_KEY, freeModelKey = process.env.FREEMODEL_ACTIVE_API_KEY || process.env.FREEMODEL_API_KEY, configuredProvider = process.env.INCLUDED_AI_PROVIDER, configuredFreeModelTimeout = process.env.FREEMODEL_TIMEOUT_MS) => {
  const preferred = configuredProvider === "freemodel" || configuredProvider === "gemini" || configuredProvider === "openrouter" ? configuredProvider : undefined;
  let provider: IncludedProvider | null = preferred === "freemodel" && freeModelKey ? "freemodel" : preferred === "gemini" && geminiKey ? "gemini" : preferred === "openrouter" && key ? "openrouter" : geminiKey ? "gemini" : freeModelKey ? "freemodel" : key ? "openrouter" : null;
  if (req.method === "GET") {
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify({ available: Boolean(provider), provider, model: provider === "gemini" ? (process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL) : provider === "freemodel" ? (process.env.FREEMODEL_MODEL || DEFAULT_FREEMODEL_MODEL) : (process.env.OPENROUTER_MODEL || DEFAULT_MODEL) }));
    return;
  }
  if (req.method !== "POST") return reply(res, 405, "Use POST to generate a video.");
  const requestId = randomUUID();
  res.setHeader("X-AI-Request-ID", requestId);
  if (!provider) return reply(res, 503, "Included AI is not configured. Add an included provider key to the server environment.");
  if (Number(req.headers["content-length"] || 0) > MAX_BODY_BYTES) return reply(res, 413, "Request is too large.");
  if (rateLimited(req)) return reply(res, 429, "Too many requests. Try again in a minute.");

  let body: Json;
  let images: ReturnType<typeof cleanImages>;
  try {
    body = await readBody(req);
    if (typeof body.system !== "string" || !body.system.trim() || body.system.length > 50_000) throw new Error("Invalid system prompt.");
    if (typeof body.prompt !== "string" || !body.prompt.trim() || body.prompt.length > 180_000) throw new Error("Enter a shorter prompt.");
    images = cleanImages(body.images);
  } catch (error) {
    return reply(res, 400, error instanceof Error ? error.message : "Invalid request.");
  }

  const maxTokens = typeof body.maxTokens === "number" && Number.isFinite(body.maxTokens)
    ? Math.min(MAX_OUTPUT_TOKENS, Math.max(128, Math.floor(body.maxTokens)))
    : MAX_OUTPUT_TOKENS;
  const controller = new AbortController();
  res.on("close", () => controller.abort());
  let geminiAttempted = false;
  const runGemini = async (fallback = false) => {
      geminiAttempted = true;
      const primaryModel = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
      const capacityModel = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.1-flash-lite";
      let model = primaryModel;
      let upstream!: Response;
      let result!: { error?: { message?: string }; candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[]; usageMetadata?: GeminiUsage };
      for(let attempt=0;attempt<2;attempt++){
      model=attempt===0?primaryModel:capacityModel;
      if(attempt>0)res.setHeader("X-AI-Fallback-Model",model);
      try {
      upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST",
        signal: AbortSignal.any([controller.signal,AbortSignal.timeout(45000)]),
        headers: { "Content-Type": "application/json", "x-goog-api-key": geminiKey! },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: body.system }] },
          contents: [{ role: "user", parts: [
            { text: body.prompt },
            ...images.map((image) => ({ inline_data: { mime_type: image.image_url.url.match(/^data:(.*?);base64,/)?.[1] || "image/png", data: image.image_url.url.split(",", 2)[1] || "" } })),
          ] }],
          generationConfig: { maxOutputTokens: maxTokens, ...(body.continuation !== true && ["planning","concept","asset-review","visual-review"].includes(String(body.task)) ? {responseMimeType:"application/json"} : {}) },
        }),
      });
      result = await upstream.json() as typeof result;
      if(upstream.ok || !isCapacityResponse(upstream.status))break;
      }catch(error){
        if(controller.signal.aborted)return;
        if(error instanceof Error&&error.name==="TimeoutError")
          return reply(res,504,"The AI request timed out before returning a complete result. The provider may still have processed it; retrying will start this unfinished stage again. Completed earlier stages remain saved.");
        return reply(res,502,"The AI connection ended before returning a complete result. The provider may still have processed it; retrying will start this unfinished stage again. Completed earlier stages remain saved.");
      }
      if(controller.signal.aborted)return;
      // A separate configured provider is preferable to retrying a busy model.
      if(!fallback && freeModelKey)return false;
      }
      if(!upstream?.ok && !fallback && freeModelKey && isCapacityResponse(upstream?.status))return false;
      if (!upstream.ok) return reply(res, upstream.status, result.error?.message || "Gemini could not create the video.");
      const usage = result.usageMetadata;
      // Provider-reported counts are authoritative. Keep prompts, assets and keys
      // out of logs; serverless logs are diagnostic, not a durable credit ledger.
      if (usage) console.info("ai_usage", JSON.stringify({
        requestId,
        provider: "gemini", model,
        inputTokens: usage.promptTokenCount ?? null,
        outputTokens: usage.candidatesTokenCount ?? null,
        thinkingTokens: usage.thoughtsTokenCount ?? null,
        totalTokens: usage.totalTokenCount ?? null,
      }));
      const output = result.candidates?.[0]?.content?.parts?.filter(part=>!part.thought).map((part) => part.text || "").join("") || "";
      if (!output.trim()) {
        console.warn("ai_failure", JSON.stringify({ requestId, provider: "gemini", model, status: 200, reason: "empty_response", usageReported: Boolean(usage) }));
        return reply(res, 502, `Gemini returned no answer. No automatic second request was made. ${usage ? "Provider usage was reported for this attempt." : "The provider did not report token usage, so billing for this attempt is unknown."} Your prompt and completed stages remain saved.`);
      }
      res.statusCode = 200;
      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: output }, finish_reason: result.candidates?.[0]?.finishReason === "MAX_TOKENS" ? "length" : "stop" }] })}\n\n`);
      if (usage) res.write(`data: ${JSON.stringify({ usage: {
        provider: "hosted", model,
        inputTokens: usage.promptTokenCount ?? null,
        outputTokens: usage.candidatesTokenCount ?? null,
        thinkingTokens: usage.thoughtsTokenCount ?? null,
        totalTokens: usage.totalTokenCount ?? null,
      } })}\n\n`);
      res.end("data: [DONE]\n\n");
      return;
  };
  try {
    if(provider === "gemini"){
      const completed=await runGemini();
      if(completed!==false)return;
      if(controller.signal.aborted)return;
      provider="freemodel";
      res.setHeader("X-AI-Fallback","freemodel");
    }
    if (provider === "freemodel") {
      const task = typeof body.task === "string" ? body.task : "";
      const effort = body.effort === "best" ? "best" : body.effort === "better" ? "better" : "good";
      const timeoutMs = freemodelTimeoutForEffort(effort, configuredFreeModelTimeout);
      res.setHeader("X-AI-Timeout-Ms", String(timeoutMs));
      const primary = effort === "best" ? (process.env.FREEMODEL_BEST_MODEL || "gpt-6.2-astra") : effort === "better" ? (process.env.FREEMODEL_BETTER_MODEL || "grok-4.7") : task === "refinement" ? (process.env.FREEMODEL_COPY_MODEL || "claude-haiku-5.5") : (process.env.FREEMODEL_MODEL || DEFAULT_FREEMODEL_MODEL);
      const fallbacks = effort === "good" && task !== "refinement" ? [process.env.FREEMODEL_GOOD_FALLBACK_MODEL || "gpt-6-luna"] : effort === "better" ? [process.env.FREEMODEL_BETTER_FALLBACK_MODEL || "grok-4.6"] : effort === "best" ? [process.env.FREEMODEL_BEST_FALLBACK_MODEL || "grok-4.7"] : [];
      // A continuation may start inside a JSON string or object. Requiring a
      // fresh JSON object would prevent the model from finishing the saved text.
      const structured = body.continuation !== true && (task === "planning" || task === "concept" || task === "asset-review" || task === "visual-review");
      let model = primary;
      let upstream: Response | undefined;
      let result: { error?: { message?: string } } | undefined;
      let transportError = "";
      for (const [candidateIndex, candidate] of [primary, ...fallbacks].entries()) {
        model = candidate;
        res.setHeader("X-AI-Model", model);
        if (candidateIndex > 0) res.setHeader("X-AI-Fallback-Model", model);
        try {
          upstream = await fetch(FREEMODEL_UPSTREAM, {
            method: "POST",
            signal: AbortSignal.any([controller.signal, AbortSignal.timeout(timeoutMs)]),
            headers: { "Content-Type": "application/json", "Authorization": `Bearer ${freeModelKey}` },
            body: JSON.stringify({
              model,
              max_tokens: maxTokens,
              stream: true,
              stream_options: { include_usage: true },
              ...(structured ? { response_format: { type: "json_object" } } : {}),
              messages: [
                { role: "system", content: body.system },
                { role: "user", content: images.length ? [{ type: "text", text: body.prompt }, ...images] : body.prompt },
              ],
            }),
          });
          if (upstream.ok && upstream.body) break;
          const detail = await upstream.text().catch(() => "");
          try {
            result = JSON.parse(detail) as typeof result;
          } catch {
            result = undefined;
          }
          if (!isCapacityResponse(upstream.status)) break;
        } catch (error) {
          transportError = error instanceof Error ? error.message : "The included AI could not be reached.";
          upstream = undefined;
          result = undefined;
          if(controller.signal.aborted)return;
          if(error instanceof Error&&error.name==="TimeoutError")
            return reply(res,504,"The AI request timed out before returning a complete result. The provider may still have processed it; retrying will start this unfinished stage again. Completed earlier stages remain saved.");
          return reply(res,502,"The AI connection ended before returning a complete result. The provider may still have processed it; retrying will start this unfinished stage again. Completed earlier stages remain saved.");
        }
      }
      if (!upstream || !upstream.ok || !upstream.body) {
        if (upstream?.ok && !upstream.body)
          return reply(res, 502, "FreeModel returned no design. Try a shorter request.");
        if(effort==="good" && geminiKey && !geminiAttempted && !controller.signal.aborted && isCapacityResponse(upstream?.status)){
          res.setHeader("X-AI-Fallback","gemini");
          return await runGemini(true);
        }
        const status = upstream?.status || 503;
        console.warn("ai_failure", JSON.stringify({ requestId, provider: "freemodel", model, status, reason: result?.error?.message ? "provider_error" : transportError ? "transport_error" : "unavailable" }));
        const detail = result?.error?.message || transportError;
        const guidance = status === 502
          ? " The provider did not return a complete answer. No extra retry was sent because usage for the failed attempt is unknown; your prompt and completed stages remain saved."
          : status === 429 || status === 503
            ? " The provider is busy or unavailable. Your prompt and completed stages remain saved."
            : " Your prompt and completed stages remain saved.";
        return reply(res, status, `${detail || "Included AI is temporarily unavailable."}${guidance}`);
      }
      res.statusCode = 200;
      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("X-Content-Type-Options", "nosniff");
      const reader = upstream.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let returnedText = false;
      let finishReason = "";
      let streamError = "";
      let usage: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number; completion_tokens_details?: { reasoning_tokens?: number } } | undefined;
      const inspectLine = (line: string) => {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) return;
        const data = trimmed.slice(5).trim();
        if (!data || data === "[DONE]") return;
        try {
          const event = JSON.parse(data) as { error?: { message?: string }; usage?: typeof usage; choices?: { delta?: { content?: string }; finish_reason?: string | null }[] };
          if (event.usage) usage = event.usage;
          if (event.error) streamError = event.error.message || "provider stream error";
          if (event.choices?.[0]?.delta?.content?.trim()) returnedText = true;
          if (event.choices?.[0]?.finish_reason) finishReason = event.choices[0].finish_reason || "";
        } catch {
          // Preserve provider-specific SSE events without parsing them.
        }
      };
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done || controller.signal.aborted) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";
          for (const line of lines) inspectLine(line);
          res.write(Buffer.from(value));
        }
        if (buffer.trim()) inspectLine(buffer);
        if (usage)
          console.info("ai_usage", JSON.stringify({
            requestId,
            provider: "freemodel",
            model,
            inputTokens: usage.prompt_tokens ?? null,
            outputTokens: usage.completion_tokens ?? null,
            thinkingTokens: usage.completion_tokens_details?.reasoning_tokens ?? null,
            totalTokens: usage.total_tokens ?? null,
          }));
        if (streamError)
          console.warn("ai_failure", JSON.stringify({ requestId, provider: "freemodel", model, status: 200, reason: "provider_stream_error", usageReported: Boolean(usage) }));
        if (!returnedText && !streamError) {
          const failure = "empty_stream";
          console.warn("ai_failure", JSON.stringify({ requestId, provider: "freemodel", model, status: 200, reason: failure, finishReason: finishReason || null, usageReported: Boolean(usage) }));
          const usageNote = usage
            ? "Provider-reported usage was received for this attempt."
            : "The provider did not report token usage, so billing for this attempt is unknown.";
          res.write(`data: ${JSON.stringify({ error: { message: `FreeModel's ${model} stream closed without an answer${finishReason ? ` (finish reason: ${finishReason})` : ""}. No automatic second request was made. ${usageNote} Your prompt and completed stages remain saved.` } })}\n\n`);
        }
      } catch (error) {
        if (!controller.signal.aborted && !res.writableEnded) {
          const timedOut = error instanceof Error && (error.name === "TimeoutError" || /aborted due to timeout/i.test(error.message));
          const usageNote = usage
            ? "Provider-reported usage was received for this attempt."
            : "No usage receipt arrived; provider processing and billing are unknown.";
          const message = timedOut
            ? `FreeModel's ${model} stream timed out after ${Math.round(timeoutMs / 1000)} seconds before a complete answer arrived. ${usageNote} Any streamed text remains saved; no automatic retry was sent.`
            : `${error instanceof Error ? error.message : "The AI stream ended unexpectedly."} ${usageNote} Any streamed text remains saved; no automatic retry was sent.`;
          const code = timedOut ? "upstream_timeout" : "stream_error";
          console.warn("ai_failure", JSON.stringify({ requestId, provider: "freemodel", model, status: 200, reason: code, usageReported: Boolean(usage) }));
          res.write(`data: ${JSON.stringify({ error: { code, message } })}\n\n`);
          res.write("data: [DONE]\n\n");
        }
      }
      if (!res.writableEnded) res.end();
      return;
    }
    const upstream = await fetch(UPSTREAM, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Authorization": `Bearer ${key}`,
        "Content-Type": "application/json",
        ...(process.env.PUBLIC_SITE_URL ? { "HTTP-Referer": process.env.PUBLIC_SITE_URL } : {}),
        "X-Title": "Motion Studio",
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || DEFAULT_MODEL,
        max_tokens: maxTokens,
        stream: true,
        messages: [
          { role: "system", content: body.system },
          { role: "user", content: images.length ? [{ type: "text", text: body.prompt }, ...images] : body.prompt },
        ],
      }),
    });
    if (!upstream.ok || !upstream.body) {
      const detail = await upstream.text().catch(() => "");
      let message = "The hosted model is unavailable. Try again shortly.";
      try { message = (JSON.parse(detail) as { error?: { message?: string } }).error?.message || message; } catch { /* Upstream returned non-JSON. */ }
      if (upstream.status === 402) {
        message = "Included AI has run out of credits for its selected model. The site owner can add OpenRouter credits or switch OPENROUTER_MODEL to openrouter/free. You can also use your own provider key in Studio.";
      }
      return reply(res, upstream.status || 502, message);
    }
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("X-Content-Type-Options", "nosniff");
    const reader = upstream.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done || controller.signal.aborted) break;
      res.write(Buffer.from(value));
    }
    res.end();
  } catch (error) {
    if (!controller.signal.aborted && !res.headersSent) {
      reply(res, 502, error instanceof Error && ["TimeoutError","AbortError"].includes(error.name) ? "The AI service took too long to respond. Please try again." : error instanceof Error ? error.message : "Hosted AI request failed.");
    } else if (!res.writableEnded) {
      res.end();
    }
  }
};

export default handleAi;
