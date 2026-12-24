/**
 * Bring your own key.
 *
 * Every request goes straight from this page to the provider. There is no
 * server in the middle, which is the point: nothing to deploy beyond static
 * files, no place for a key to be logged, and no possibility of the app paying
 * for anyone's inference. The cost is that the key lives in the page — but it
 * is the viewer's own key in the viewer's own browser, which is the accepted
 * shape for a tool like this.
 *
 * Anthropic goes through the official SDK. The others are small enough over
 * their REST APIs that a dependency each would be a poor trade, and the
 * OpenAI-compatible entry is what makes "any API key" true rather than a claim
 * about four vendors — OpenRouter, Groq, Together and a local llama.cpp all
 * speak it.
 */

import Anthropic from "@anthropic-ai/sdk";

export type ProviderId =
  | "hosted"
  | "google"
  | "groq"
  | "anthropic"
  | "openai"
  | "compatible";

export type Provider = {
  id: ProviderId;
  label: string;
  defaultModel: string;
  /** Where to get a key, shown under the field. */
  keyHint: string;
  /** Only the OpenAI-compatible entry needs one typed in. */
  needsBaseUrl: boolean;
};

/**
 * `defaultModel` is a starting point, not a claim. Model names go stale faster
 * than anything else in this file — a hardcoded list is wrong within weeks, and
 * the failure it produces is a 404 that reads like a broken key. `listModels`
 * below asks the provider what it actually serves, which is the only version of
 * this that stays true.
 */
export const PROVIDERS: readonly Provider[] = [
  {
    id: "hosted",
    label: "Included AI",
    defaultModel: "openai/gpt-4o",
    keyHint: "Ready to use. No personal API key needed.",
    needsBaseUrl: false,
  },
  {
    id: "google",
    label: "Google Gemini",
    defaultModel: "gemini-3.5-flash",
    keyHint: "aistudio.google.com → Get API key",
    needsBaseUrl: false,
  },
  {
    id: "groq",
    label: "Groq",
    defaultModel: "openai/gpt-oss-120b",
    keyHint: "console.groq.com → API keys",
    needsBaseUrl: false,
  },
  {
    id: "anthropic",
    label: "Anthropic",
    defaultModel: "claude-opus-5",
    keyHint: "console.anthropic.com → API keys",
    needsBaseUrl: false,
  },
  {
    id: "openai",
    label: "OpenAI",
    defaultModel: "gpt-5.1",
    keyHint: "platform.openai.com → API keys",
    needsBaseUrl: false,
  },
  {
    id: "compatible",
    label: "OpenAI-compatible",
    defaultModel: "",
    keyHint: "OpenRouter, Together, or a local server",
    needsBaseUrl: true,
  },
];

export type Credentials = {
  effort?: "good" | "better" | "best";
  provider: ProviderId;
  apiKey: string;
  model: string;
  baseUrl: string;
};

export type AiUsage = {provider: ProviderId; model: string; inputTokens: number | null; outputTokens: number | null; thinkingTokens: number | null; totalTokens: number | null};
export type AiTask = "planning" | "concept" | "asset-review" | "visual-review" | "refinement" | "code";

export type GenerateOptions = {
  credentials: Credentials;
  /** A saved response is being continued from its last character. */
  continuation?: boolean;
  system: string;
  prompt: string;
  images?: {name: string; dataUrl: string; type: string}[];
  task?: AiTask;
  maxTokens?: number;
  signal?: AbortSignal;
  onToken?: (chunk: string) => void;
  onUsage?: (usage: AiUsage) => void;
};

const MAX_TOKENS = 32000;

/** Turns a provider's error body into something worth showing a person. */
const httpError = async (response: Response, provider: string) => {
  let detail = "";
  try {
    const body: unknown = await response.clone().json();
    const asRecord = body as { error?: { message?: string }; message?: string };
    detail = asRecord?.error?.message ?? asRecord?.message ?? "";
  } catch {
    detail = await response.clone().text().catch(() => "");
  }
  const hint =
    response.status === 401 || response.status === 403
      ? " Check the API key."
      : response.status === 429
        ? " Rate limited — wait and try again."
        : "";
  const model = response.headers.get("x-ai-model");
  const fallbackModel = response.headers.get("x-ai-fallback-model");
  const requestId = response.headers.get("x-ai-request-id");
  const reference = [
    model ? `model ${model}` : "",
    fallbackModel ? `fallback ${fallbackModel}` : "",
    requestId ? `reference ${requestId}` : "",
  ].filter(Boolean).join(" · ");
  return new Error(
    `${provider} returned ${response.status}. ${detail || "No detail."}${hint}${reference ? ` [${reference}]` : ""}`.trim(),
  );
};

const generateAnthropic = async ({
  credentials,
  system,
  prompt,
  images = [],
  maxTokens = MAX_TOKENS,
  signal,
  onToken,
  onUsage,
}: GenerateOptions) => {
  const client = new Anthropic({
    apiKey: credentials.apiKey,
    // The key is the viewer's own and never leaves their browser except to
    // Anthropic. This is what the flag is for.
    dangerouslyAllowBrowser: true,
  });

  // Streaming, because a composition is a long output and a non-streaming
  // request of this size risks an HTTP timeout.
  const stream = client.messages.stream(
    {
      model: credentials.model,
      max_tokens: maxTokens,
      system,
      thinking: { type: "adaptive" },
      messages: [{ role: "user", content: [
        {type:"text", text:prompt},
        ...images.map((image) => ({type:"image" as const, source:{type:"base64" as const, media_type:image.type as "image/png"|"image/jpeg"|"image/webp", data:image.dataUrl.split(",",2)[1] ?? ""}})),
      ]}],
    },
    { signal },
  );

  if (onToken) {
    stream.on("text", onToken);
  }

  const message = await stream.finalMessage();
  onUsage?.({provider:"anthropic",model:credentials.model,inputTokens:message.usage.input_tokens,outputTokens:message.usage.output_tokens,thinkingTokens:null,totalTokens:message.usage.input_tokens+message.usage.output_tokens});

  if (message.stop_reason === "refusal") {
    throw new Error(
      "The model declined this request. Rephrase it and try again.",
    );
  }
  if (message.stop_reason === "max_tokens") {
    throw new Error("The model reached its output limit before finishing.");
  }

  return message.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("");
};

/**
 * OpenAI's chat completions shape, which is also what every "compatible"
 * endpoint implements. Streamed, and tolerant of the small differences between
 * implementations — some omit `choices` on the final chunk, some send comments.
 */
const generateOpenAiShaped = async (
  { credentials, system, prompt, signal, onToken, onUsage, images = [], maxTokens = MAX_TOKENS }: GenerateOptions,
  baseUrl: string,
  label: string,
) => {
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    signal,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${credentials.apiKey}`,
    },
    body: JSON.stringify({
      model: credentials.model,
      max_completion_tokens: maxTokens,
      stream: true,
      ...(credentials.provider === "openai" ? {stream_options:{include_usage:true}} : {}),
      messages: [
        { role: "system", content: system },
        { role: "user", content: images.length ? [
          {type:"text",text:prompt},
          ...images.map((image)=>({type:"image_url",image_url:{url:image.dataUrl}})),
        ] : prompt },
      ],
    }),
  });

  if (!response.ok || !response.body) {
    throw await httpError(response, label);
  }

  return readOpenAiStream(response.body, onToken, onUsage, credentials.provider, credentials.model);
};

const readOpenAiStream = async (body: ReadableStream<Uint8Array>, onToken?: (chunk: string) => void, onUsage?: (usage: AiUsage) => void, provider: ProviderId = "compatible", model = "") => {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  let finishReason: string | null = null;
  let streamModel = model;

  const consume = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed.startsWith("data:")) return;
    const payload = trimmed.slice(5).trim();
    if (!payload || payload === "[DONE]") return;
    let parsed: { model?: string; error?: { message?: string }; choices?: { delta?: { content?: string }; finish_reason?: string | null }[]; usage?: {prompt_tokens?:number;completion_tokens?:number;total_tokens?:number;provider?:ProviderId;model?:string;inputTokens?:number|null;outputTokens?:number|null;thinkingTokens?:number|null;totalTokens?:number|null} };
    try { parsed = JSON.parse(payload) as typeof parsed; } catch { return; }
    if (parsed.error) throw new Error(parsed.error.message || "The model returned an error.");
    if (parsed.model) streamModel = parsed.model;
    if (parsed.usage) {
      const usage=parsed.usage;
      onUsage?.({provider:usage.provider||provider,model:usage.model||streamModel,inputTokens:usage.inputTokens??usage.prompt_tokens??null,outputTokens:usage.outputTokens??usage.completion_tokens??null,thinkingTokens:usage.thinkingTokens??null,totalTokens:usage.totalTokens??usage.total_tokens??null});
    }
    const choice = parsed.choices?.[0];
    if (choice?.finish_reason) finishReason = choice.finish_reason;
    const chunk = choice?.delta?.content;
    if (chunk) { text += chunk; onToken?.(chunk); }
  };

  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) consume(line);
  }
  if (buffer.trim()) consume(buffer);
  if (finishReason && finishReason !== "stop") {
    throw new Error(finishReason === "length" ? "The model reached its output limit before finishing." : `The model stopped early (${finishReason}). Try again.`);
  }
  if (!text.trim()) throw new Error("The model finished without returning any usable text. Your prompt is still here. No automatic second request was made, so you can retry when you’re ready.");
  return text;
};

const generateHosted = async ({credentials, system, prompt, images = [], task, continuation, maxTokens = MAX_TOKENS, signal, onToken, onUsage}: GenerateOptions) => {
  const response = await fetch("/api/ai", {
    method: "POST",
    signal,
    headers: {"content-type": "application/json"},
    body: JSON.stringify({system, prompt, images, task, continuation, effort:credentials.effort||"good", maxTokens}),
  });
  const model = response.headers.get("x-ai-model");
  const fallbackModel = response.headers.get("x-ai-fallback-model");
  const requestId = response.headers.get("x-ai-request-id");
  const reference = [
    model ? `model ${model}` : "",
    fallbackModel ? `fallback ${fallbackModel}` : "",
    requestId ? `reference ${requestId}` : "",
  ].filter(Boolean).join(" · ");
  if (!response.ok || !response.body) throw await httpError(response, "Included AI");
  try {
    return await readOpenAiStream(response.body, onToken, onUsage, "hosted", model || "");
  } catch (error) {
    const message = error instanceof Error ? error.message : "The included AI response ended unexpectedly.";
    throw new Error(reference ? `${message} [${reference}]` : message);
  }
};

/** Gemini's generateContent, non-streaming — its stream format differs enough
 *  from SSE that the extra branch is not worth it for one provider. */
const generateGoogle = async ({
  credentials,
  system,
  prompt,
  images = [],
  maxTokens = MAX_TOKENS,
  signal,
  onToken,
  onUsage,
}: GenerateOptions) => {
  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/` +
    `${encodeURIComponent(credentials.model)}:generateContent`;

  const response = await fetch(url, {
    method: "POST",
    signal,
    headers: {
      "content-type": "application/json",
      "x-goog-api-key": credentials.apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [
        { text: prompt },
        ...images.map((image)=>({inline_data:{mime_type:image.type,data:image.dataUrl.split(",",2)[1] ?? ""}})),
      ] }],
      generationConfig: { maxOutputTokens: maxTokens },
    }),
  });

  if (!response.ok) {
    throw await httpError(response, "Google");
  }

  const body = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[];
    usageMetadata?: {promptTokenCount?:number;candidatesTokenCount?:number;thoughtsTokenCount?:number;totalTokenCount?:number};
  };
  if(body.usageMetadata){const usage=body.usageMetadata;onUsage?.({provider:"google",model:credentials.model,inputTokens:usage.promptTokenCount??null,outputTokens:usage.candidatesTokenCount??null,thinkingTokens:usage.thoughtsTokenCount??null,totalTokens:usage.totalTokenCount??null});}
  const text = (
    body.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("") ?? ""
  );
  if (body.candidates?.[0]?.finishReason === "MAX_TOKENS") {
    if (text) onToken?.(text);
    throw new Error("The model reached its output limit before finishing.");
  }
  if (!text.trim()) throw new Error("Gemini returned no design. Try again with a shorter request or choose another Gemini model.");
  return text;
};

export const generateComposition = async (
  options: GenerateOptions,
): Promise<string> => {
  const { credentials } = options;

  if (credentials.provider !== "hosted" && !credentials.apiKey.trim()) {
    throw new Error("Add an API key first.");
  }
  if (credentials.provider !== "hosted" && !credentials.model.trim()) {
    throw new Error("Name a model first.");
  }

  switch (credentials.provider) {
    case "hosted":
      return generateHosted(options);
    case "anthropic":
      return generateAnthropic(options);
    case "openai":
      return generateOpenAiShaped(options, "https://api.openai.com/v1", "OpenAI");
    case "google":
      return generateGoogle(options);
    case "groq":
      return generateOpenAiShaped(
        options,
        "https://api.groq.com/openai/v1",
        "Groq",
      );
    case "compatible": {
      if (!credentials.baseUrl.trim()) {
        throw new Error("Add the base URL for the compatible endpoint.");
      }
      return generateOpenAiShaped(
        options,
        credentials.baseUrl,
        "The endpoint",
      );
    }
    default:
      throw new Error(`Unknown provider: ${String(credentials.provider)}`);
  }
};

/* --------------------------------------------------- listing what is there */

/**
 * Model ids that are real but useless here — speech, embeddings, image and
 * safety-classifier endpoints that appear in the same list as the text models.
 * Excluded so the picker shows things that can actually write a composition.
 */
const NOT_TEXT =
  /whisper|tts|transcribe|embedding|guard|moderation|orpheus|lyria|-image|image-|robotics|computer-use/i;

const sortModels = (ids: string[]) =>
  [...new Set(ids)].filter((id) => !NOT_TEXT.test(id)).sort();

const listOpenAiShaped = async (
  credentials: Credentials,
  baseUrl: string,
  label: string,
) => {
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/models`, {
    headers: { authorization: `Bearer ${credentials.apiKey}` },
  });
  if (!response.ok) {
    throw await httpError(response, label);
  }
  const body = (await response.json()) as { data?: { id?: string }[] };
  return sortModels((body.data ?? []).map((m) => m.id ?? ""));
};

/**
 * Asks the provider what it serves. This is also the key test: a 401 here is
 * an unambiguous "the key is wrong", told in one click instead of being
 * inferred from a failed generation.
 */
export const listModels = async (
  credentials: Credentials,
): Promise<string[]> => {
  if (credentials.provider === "hosted") return [credentials.model || "openrouter/free"];
  if (!credentials.apiKey.trim()) {
    throw new Error("Add an API key first.");
  }

  switch (credentials.provider) {
    case "anthropic": {
      const client = new Anthropic({
        apiKey: credentials.apiKey,
        dangerouslyAllowBrowser: true,
      });
      const page = await client.models.list({ limit: 100 });
      return sortModels(page.data.map((m) => m.id));
    }

    case "openai":
      return listOpenAiShaped(credentials, "https://api.openai.com/v1", "OpenAI");

    case "groq":
      return listOpenAiShaped(
        credentials,
        "https://api.groq.com/openai/v1",
        "Groq",
      );

    case "google": {
      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models?pageSize=200",
        { headers: { "x-goog-api-key": credentials.apiKey } },
      );
      if (!response.ok) {
        throw await httpError(response, "Google");
      }
      const body = (await response.json()) as {
        models?: { name?: string; supportedGenerationMethods?: string[] }[];
      };
      return sortModels(
        (body.models ?? [])
          // Only the ones that can answer a prompt at all.
          .filter((m) =>
            (m.supportedGenerationMethods ?? []).includes("generateContent"),
          )
          .map((m) => (m.name ?? "").replace(/^models\//, "")),
      );
    }

    case "compatible": {
      if (!credentials.baseUrl.trim()) {
        throw new Error("Add the base URL for the compatible endpoint.");
      }
      return listOpenAiShaped(credentials, credentials.baseUrl, "The endpoint");
    }

    default:
      throw new Error(`Unknown provider: ${String(credentials.provider)}`);
  }
};

/* ------------------------------------------------------------ key storage */

const STORAGE_KEY = "motion-project.credentials";

/**
 * sessionStorage, not localStorage: the key is gone when the tab closes, which
 * is the behaviour someone pasting a secret into a web page should get by
 * default. Both can throw outright in a private window or with site data
 * blocked, so both directions are guarded.
 */
export const loadCredentials = (): Credentials | null => {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Credentials) : null;
  } catch {
    return null;
  }
};

export const saveCredentials = (credentials: Credentials) => {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(credentials));
  } catch {
    // Storage unavailable. The key still works for this session in memory.
  }
};

export const clearCredentials = () => {
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to do.
  }
};
