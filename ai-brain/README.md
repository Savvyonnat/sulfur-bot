# Sulfuric AI Brain

This folder contains the main AI brain for the Sulfuric Discord bot. It is
kept separate from the core bot so a brain update cannot break slash commands,
moderation, or the bot's connection to Discord.

## Files

| File | Purpose |
|---|---|
| `persona.js` | The Sulfuric personality / system prompt |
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

## Providers

- `AI_API_KEY` set   -> uses `AI_BASE_URL` + `AI_MODEL` (default Groq
  `openai/gpt-oss-120b`)
- `AI_API_KEY` empty -> free Pollinations endpoint (rate limited by provider)

Any OpenAI-compatible chat-completions endpoint works (Groq, LongCat, OpenRouter,
local llama.cpp, etc.). Point `AI_BASE_URL` + `AI_MODEL` at it.

## No moderation

The AI brain only answers. It does not delete, ban, timeout, or otherwise
moderate messages. Auto-moderation and punishment stay in the core bot's
`automod.js` and command handlers. The brain is a conversational partner, not
a moderator.