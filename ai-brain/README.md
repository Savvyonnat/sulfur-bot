# Sulfuric AI Brain

This folder contains the main AI brain for the Sulfuric Discord bot. It is
kept separate from the core bot so a brain update cannot break slash commands,
moderation, or the bot's connection to Discord.

## Files

| File | Purpose |
|---|---|
| `persona.js` | The Sulfuric personality / system prompt (full English) |
| `brain.js` | Chat-completions client + retry + cooldown + memory rendering |
| `index.js` | Entry point: `require("./ai-brain")` |
| `test.js` | Standalone smoke test (no Discord needed) |

## Quick start (test without Discord)

```sh
node ai-brain/test.js
```

It prints the loaded provider/model and asks a question through the AI
endpoint.

## Wiring into the bot

```js
const brain = require("./ai-brain");

// ...
const reply = await brain.ask(prompt, history, memories);
```

`ask` takes:
- `prompt` — the user's message (string)
- `history` — recent `{ role, content }` turns (array)
- `memories` — per-user facts the bot has stored (array of strings)

It returns the assistant's text, or throws on failure (the bot should catch
and fall back to a friendly message).

The bot calls `brain.ask(prompt, history)` from `/ai` and from @mention replies.
It no longer stores long-term memory, so the `memories` argument is optional and
normally empty. `lib/brain-client.js` calls the brain first and falls back to the
core AI if the brain fails.

## Its own LLM

The brain talks to **its own LLM**, separate from the bot's core `ai.js`.
Configure it with the `BRAIN_AI_*` environment variables:

| Variable | Default | Purpose |
|---|---|---|
| `BRAIN_AI_BASE_URL` | `http://127.0.0.1:8080/v1` | OpenAI-compatible endpoint (local llama.cpp, Ollama, Groq, LongCat, Pollinations, ...) |
| `BRAIN_AI_API_KEY` | *(empty)* | API key if the endpoint needs one |
| `BRAIN_AI_MODEL` | `local-model` | Model name |
| `BRAIN_AI_TIMEOUT_MS` | `60000` | Per-request timeout |
| `BRAIN_AI_COOLDOWN_MS` | `5000` | Per-user cooldown |
| `BRAIN_AI_MAX_TOKENS` | `1200` | Max response tokens; lower for phone/CPU |
| `BRAIN_AI_MAX_HISTORY_TURNS` | `10` | Conversation turns kept |

Defaults to a local llama.cpp on `http://127.0.0.1:8080/v1` with model
`local-model`. Point it at any OpenAI-compatible endpoint.

For a quick smoke test without a local server:

```sh
BRAIN_AI_BASE_URL=https://text.pollinations.ai/openai \
BRAIN_AI_MODEL=openAI \
node ai-brain/test.js
```

## No moderation

The AI brain only answers. It does not delete, ban, timeout, or otherwise
moderate messages. Auto-moderation and punishment stay in the core bot's
`automod.js` and command handlers. The brain is a conversational partner, not
a moderator.