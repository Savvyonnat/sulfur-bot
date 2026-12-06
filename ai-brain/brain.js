// ai-brain/brain.js — the main Sulfuric AI brain.
//
// This is a thin, self-contained brain that the Discord bot can call. It:
//   - uses the Sulfuric persona from ai-brain/persona.js
//   - talks to its own LLM (any OpenAI-compatible chat-completions endpoint:
//     a local llama.cpp, Ollama, Groq, LongCat, Pollinations, ...)
//   - never moderates: it only answers. Auto-moderation, bans, and deletes are
//     handled by the Discord bot itself (automod.js), not this brain.
//   - remembers conversation history per user via the supplied messages array
//
// Its own LLM (separate from the bot's core ai.js):
//   BRAIN_AI_API_KEY set   -> uses BRAIN_AI_BASE_URL + BRAIN_AI_MODEL
//   BRAIN_AI_BASE_URL only -> uses it (e.g. a local llama.cpp on :8080)
//   neither set            -> defaults to a local llama.cpp on
//                            http://127.0.0.1:8080/v1 (set BRAIN_AI_BASE_URL
//                            to use another OpenAI-compatible endpoint)
//
//   BRAIN_AI_MODEL  model name (default "local-model")
//   BRAIN_AI_TIMEOUT_MS   per-request timeout (default 60000)
//   BRAIN_AI_COOLDOWN_MS  per-user cooldown (default 5000)
//   BRAIN_AI_MAX_TOKENS   max response tokens (default 1200; lower for CPU/phone)
//   BRAIN_AI_MAX_HISTORY_TURNS  conversation turns kept (default 10)

const { buildSystemPrompt } = require("./persona");

const BRAIN_AI_API_KEY = process.env.BRAIN_AI_API_KEY || "";
const BRAIN_AI_BASE_URL = (process.env.BRAIN_AI_BASE_URL || "http://127.0.0.1:8080/v1")
  .replace(/\/+$/, "");
const BRAIN_AI_MODEL = process.env.BRAIN_AI_MODEL || "local-model";
const BRAIN_AI_TIMEOUT_MS = Number(process.env.BRAIN_AI_TIMEOUT_MS || 60000);
const BRAIN_AI_COOLDOWN_MS = Number(process.env.BRAIN_AI_COOLDOWN_MS || 5000);
const BRAIN_AI_MAX_TOKENS = Math.max(1, Number(process.env.BRAIN_AI_MAX_TOKENS || 1200));
const MAX_HISTORY_TURNS = Math.max(1, Number(process.env.BRAIN_AI_MAX_HISTORY_TURNS || 10));
const MAX_PERSONAL_FACTS = 20;

const lastUsed = new Map();

function isConfigured() {
  return Boolean(BRAIN_AI_BASE_URL);
}

function providerName() {
  if (BRAIN_AI_API_KEY) return BRAIN_AI_MODEL;
  if (/pollinations\.ai/i.test(BRAIN_AI_BASE_URL)) return `Pollinations (${BRAIN_AI_MODEL})`;
  if (/127\.0\.0\.1|localhost|\[::1\]/.test(BRAIN_AI_BASE_URL)) return `local (${BRAIN_AI_MODEL})`;
  return BRAIN_AI_BASE_URL;
}

function buildHeaders() {
  const headers = { "Content-Type": "application/json" };
  if (BRAIN_AI_API_KEY) headers.Authorization = `Bearer ${BRAIN_AI_API_KEY}`;
  return headers;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function renderMemory(memories) {
  if (!Array.isArray(memories) || memories.length === 0) return "";
  const lines = memories
    .map((m) => String(m).trim().replace(/\s+/g, " ").slice(0, 200))
    .filter(Boolean)
    .slice(0, MAX_PERSONAL_FACTS);
  if (lines.length === 0) return "";
  return lines.map((f, i) => `${i + 1}. ${f}`).join("\n");
}

function buildMessages(prompt, history = [], memories = []) {
  const memoryText = renderMemory(memories);
  const system = buildSystemPrompt(memoryText);

  const usableHistory = Array.isArray(history)
    ? history.slice(-(MAX_HISTORY_TURNS * 2))
    : [];

  const messages = [
    { role: "system", content: system },
    ...usableHistory
      .filter((m) => m && typeof m === "object")
      .map((m) => ({
        role: m.role === "assistant" || m.role === "model" ? "assistant" : "user",
        content: String(m.content || "").slice(0, 4000),
      })),
    { role: "user", content: String(prompt || "").slice(0, 8000) },
  ];

  return messages;
}

async function ask(prompt, history = [], memories = [], systemExtra = "") {
  if (!isConfigured()) throw new Error("AI is not configured (check BRAIN_AI_BASE_URL)");

  const messages = buildMessages(prompt, history, memories);
  if (systemExtra) {
    const system = messages[0];
    messages[0] = { ...system, content: `${system.content}\n\n${systemExtra}` };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), BRAIN_AI_TIMEOUT_MS);

  try {
    const response = await fetch(`${BRAIN_AI_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: buildHeaders(),
      body: JSON.stringify({
        model: BRAIN_AI_MODEL,
        messages,
        temperature: 0.8,
        top_p: 0.9,
        max_tokens: BRAIN_AI_MAX_TOKENS,
        stream: false,
      }),
      signal: controller.signal,
    });

    const raw = await response.text();
    let data = null;
    try {
      data = JSON.parse(raw);
    } catch {
      data = null;
    }

    if (!response.ok) {
      const detail = data?.error?.message || data?.message || raw.slice(0, 300);
      throw new Error(`AI HTTP ${response.status}: ${detail}`);
    }
    if (data?.error) throw new Error(data.error.message || "AI returned an error");
    if (data?.success === false) throw new Error(data.error?.message || "AI request failed");

    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("AI returned an empty response");

    return text.replace(/\uFFFD/g, "").trim().slice(0, 6000);
  } finally {
    clearTimeout(timer);
  }
}

// One retry on transient failures (rate limit, 5xx, network blips).
async function askWithRetry(prompt, history = [], memories = [], systemExtra = "") {
  let lastError;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await ask(prompt, history, memories, systemExtra);
    } catch (e) {
      lastError = e;
      const retryable = /HTTP (402|429|5\d\d)|fetch failed|aborted|ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN/i.test(
        e.message
      );
      if (attempt === 0 && retryable) {
        await sleep(1500);
        continue;
      }
      throw e;
    }
  }
  throw lastError;
}

function checkCooldown(userId) {
  const now = Date.now();
  const last = lastUsed.get(userId) || 0;
  const wait = last + BRAIN_AI_COOLDOWN_MS - now;
  if (wait > 0) return Math.ceil(wait / 1000);
  lastUsed.set(userId, now);
  return 0;
}

module.exports = {
  ask: askWithRetry,
  askWithRetry,
  isConfigured,
  providerName,
  checkCooldown,
  AI_MODEL: BRAIN_AI_MODEL,
  AI_BASE_URL: BRAIN_AI_BASE_URL,
  MAX_HISTORY_TURNS,
  MAX_TOKENS: BRAIN_AI_MAX_TOKENS,
};