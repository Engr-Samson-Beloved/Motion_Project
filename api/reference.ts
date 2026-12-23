import { lookup } from "node:dns/promises";
import { request as httpRequest, type RequestOptions } from "node:http";
import { isIP, type LookupFunction } from "node:net";
import { request as httpsRequest } from "node:https";
import type { IncomingMessage, ServerResponse } from "node:http";

type RequestWithBody = IncomingMessage & { body?: unknown };
type Json = Record<string, unknown>;
const MAX_URLS = 3;
const MAX_HTML_BYTES = 1_000_000;
const MAX_TEXT_CHARS = 4_000;
const TIMEOUT_MS = 9_000;
const REDIRECT_LIMIT = 3;
const WINDOW_MS = 60_000;
const REQUESTS_PER_WINDOW = 12;
const attempts = new Map<string, { count: number; expires: number }>();

const reply = (res: ServerResponse, status: number, message: string) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify({ error: { message } }));
};

const isBlockedIpv4 = (address: string) => {
  const parts = address.split(".").map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return true;
  const value = parts.reduce((result, part) => (result * 256 + part) >>> 0, 0);
  const ranges: Array<[number, number]> = [
    [0x00000000, 8], [0x0a000000, 8], [0x64400000, 10], [0x7f000000, 8],
    [0xa9fe0000, 16], [0xac100000, 12], [0xc0000000, 24], [0xc0000200, 24],
    [0xc0a80000, 16], [0xc6120000, 15], [0xc6336400, 24], [0xc0586300, 24],
    [0xcb007100, 24], [0xe0000000, 4], [0xf0000000, 4],
  ];
  return ranges.some(([network, bits]) => {
    const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
    return (value & mask) === (network & mask);
  });
};

export const isPublicAddress = (address: string) => {
  const family = isIP(address);
  if (family === 4) return !isBlockedIpv4(address);
  if (family !== 6) return false;
  const value = address.toLowerCase().split("%")[0];
  if (value.startsWith("::ffff:") || value === "::" || value === "::1") return false;
  const first = Number.parseInt(value.split(":")[0] || "0", 16);
  if (first < 0x2000 || first >= 0x4000) return false;
  if (/^2001:(?:0{0,3}0|0{0,3}2|0db8):/i.test(value)) return false;
  return true;
};

const resolvePublicUrl = async (raw: string) => {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("Paste a complete public http or https link.");
  }
  if (!(url.protocol === "https:" || url.protocol === "http:"))
    throw new Error("Only public http and https pages can be read.");
  if (url.username || url.password || url.hash)
    url.hash = "";
  if (url.username || url.password)
    throw new Error("Links with embedded sign-in details cannot be read.");
  const expectedPort = url.protocol === "https:" ? "443" : "80";
  if (url.port && url.port !== expectedPort)
    throw new Error("This page uses a non-standard port and cannot be read.");
  const hostname = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!hostname || isIP(hostname) || /(?:^|\.)(?:localhost|local|internal|test|invalid|example)$/i.test(hostname))
    throw new Error("This link does not point to a public website.");
  let addresses;
  try {
    addresses = await lookup(hostname, { all: true, verbatim: true });
  } catch {
    throw new Error("The website address could not be found.");
  }
  if (!addresses.length || addresses.some(({ address }) => !isPublicAddress(address)))
    throw new Error("This link does not point to a public website.");
  return { url, address: addresses[0] };
};

const requestHtml = (url: URL, address: { address: string; family: number }, signal: AbortSignal) =>
  new Promise<{ status: number; location?: string; contentType: string; body: Buffer }>((resolve, reject) => {
    const pinnedLookup = ((_: string, __: unknown, callback: (error: NodeJS.ErrnoException | null, address: string, family: number) => void) => {
      callback(null, address.address, address.family);
    }) as LookupFunction;
    const options: RequestOptions = {
      protocol: url.protocol,
      hostname: url.hostname,
      port: url.port || undefined,
      path: `${url.pathname || "/"}${url.search}`,
      method: "GET",
      headers: {
        Accept: "text/html,application/xhtml+xml;q=0.9",
        "User-Agent": "MotionProjectReferenceReader/1.0 (+public-page summary)",
      },
      lookup: pinnedLookup,
    };
    const transport = url.protocol === "https:" ? httpsRequest : httpRequest;
    const request = transport(options, (response) => {
      const status = response.statusCode || 0;
      const location = response.headers.location;
      const contentType = String(response.headers["content-type"] || "");
      if (status >= 300 && status < 400 && location) {
        response.resume();
        resolve({ status, location, contentType, body: Buffer.alloc(0) });
        return;
      }
      if (status < 200 || status >= 300) {
        response.resume();
        reject(new Error("The website did not return a readable page."));
        return;
      }
      if (!/^(?:text\/html|application\/xhtml\+xml)(?:\s*;|$)/i.test(contentType)) {
        response.resume();
        reject(new Error("This link does not contain a readable web page."));
        return;
      }
      const declaredLength = Number(response.headers["content-length"] || 0);
      if (declaredLength > MAX_HTML_BYTES) {
        response.destroy(new Error("This web page is too large to read."));
        return;
      }
      const chunks: Buffer[] = [];
      let size = 0;
      response.on("data", (chunk: Buffer | Uint8Array) => {
        const bytes = Buffer.from(chunk);
        size += bytes.byteLength;
        if (size > MAX_HTML_BYTES) {
          response.destroy(new Error("This web page is too large to read."));
          return;
        }
        chunks.push(bytes);
      });
      response.on("end", () => resolve({ status, contentType, body: Buffer.concat(chunks) }));
      response.on("error", reject);
    });
    const abort = () => request.destroy(new Error("The page read was cancelled."));
    if (signal.aborted) abort();
    else signal.addEventListener("abort", abort, { once: true });
    request.setTimeout(TIMEOUT_MS, () => request.destroy(new Error("The web page took too long to respond.")));
    request.on("error", reject);
    request.on("close", () => signal.removeEventListener("abort", abort));
    request.end();
  });

const decodeEntities = (value: string) => value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp|copy|reg);/gi, (entity, key: string) => {
  const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", copy: "©", reg: "®" };
  if (key[0] !== "#") return named[key.toLowerCase()] || entity;
  const numeric = key[1]?.toLowerCase() === "x" ? Number.parseInt(key.slice(2), 16) : Number.parseInt(key.slice(1), 10);
  try { return Number.isFinite(numeric) ? String.fromCodePoint(numeric) : entity; } catch { return entity; }
});

const textFromHtml = (html: string) => decodeEntities(html
  .replace(/<!--[\s\S]*?-->/g, " ")
  .replace(/<(script|style|noscript|svg|form|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
  .replace(/<\/(?:p|div|section|article|h[1-6]|li|br|tr|td|blockquote)>/gi, " ")
  .replace(/<[^>]*>/g, " ")
  .replace(/\s+/g, " ")
  .trim());

const attrs = (tag: string) => Object.fromEntries(
  Array.from(tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g), (match) => [
    match[1].toLowerCase(), decodeEntities(match[2] ?? match[3] ?? match[4] ?? ""),
  ]),
);

export const extractPageContent = (html: string, finalUrl: string) => {
  const title = textFromHtml(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "").slice(0, 180);
  const metadata = Array.from(html.matchAll(/<meta\b[^>]*>/gi), (match) => attrs(match[0]));
  const metaValue = (names: string[]) => metadata.find((item) =>
    names.includes(String(item.name || item.property || "").toLowerCase()),
  )?.content || "";
  const description = textFromHtml(metaValue(["description", "og:description", "twitter:description"]) || "").slice(0, 500);
  const headings = Array.from(html.matchAll(/<h[1-3]\b[^>]*>([\s\S]*?)<\/h[1-3]\s*>/gi), (match) => textFromHtml(match[1]))
    .filter(Boolean).slice(0, 12);
  const main = html.match(/<(?:main|article)\b[^>]*>([\s\S]*?)<\/(?:main|article)\s*>/i)?.[1] || html;
  const content = textFromHtml(main).slice(0, MAX_TEXT_CHARS);
  if (!title && !description && !content)
    throw new Error("This page did not expose any readable text.");
  return { url: finalUrl, title, description, headings, content };
};

export const readPublicPage = async (raw: string, signal: AbortSignal) => {
  let current = raw;
  for (let redirect = 0; redirect <= REDIRECT_LIMIT; redirect++) {
    const { url, address } = await resolvePublicUrl(current);
    const response = await requestHtml(url, address, signal);
    if (response.location) {
      if (redirect === REDIRECT_LIMIT) throw new Error("This page redirected too many times.");
      current = new URL(response.location, url).toString();
      continue;
    }
    const page = extractPageContent(response.body.toString("utf8"), url.toString());
    return page;
  }
  throw new Error("This page could not be read.");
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

export const handleReference = async (req: RequestWithBody, res: ServerResponse) => {
  if (req.method !== "POST") return reply(res, 405, "Use POST to read a public page.");
  if (rateLimited(req)) return reply(res, 429, "Too many page reads. Try again shortly.");
  let body: Json;
  try {
    if (req.body && typeof req.body === "object") body = req.body as Json;
    else if (typeof req.body === "string") body = JSON.parse(req.body) as Json;
    else {
      const chunks: Uint8Array[] = [];
      let size = 0;
      for await (const chunk of req) {
        const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        size += bytes.byteLength;
        if (size > 16_000) throw new Error("Too many links were supplied.");
        chunks.push(bytes);
      }
      body = JSON.parse(Buffer.concat(chunks).toString("utf8")) as Json;
    }
  } catch (error) {
    return reply(res, 400, error instanceof Error ? error.message : "Invalid page reference request.");
  }
  const urls = body.urls;
  if (!Array.isArray(urls) || urls.length < 1 || urls.length > MAX_URLS || urls.some((url) => typeof url !== "string" || url.length > 2048))
    return reply(res, 400, `Paste one to ${MAX_URLS} public page links.`);
  const controller = new AbortController();
  res.on("close", () => controller.abort());
  try {
    const references = await Promise.all(urls.map((url) => readPublicPage(url as string, controller.signal)));
    if (controller.signal.aborted) return;
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify({ references }));
  } catch (error) {
    if (controller.signal.aborted) return;
    const message = error instanceof Error ? error.message : "The public page could not be read.";
    return reply(res, message.includes("public website") || message.includes("http and https") ? 400 : 422, message);
  }
};

export default handleReference;
