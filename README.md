# Sulfuric

> A Discord bot for moderation, security, roles & channel tools, accurate weather, and friendly AI chat.

Text-face fluent: `>w<`, `>:3`, `:3c`, `^w^`. No Unicode emoji in replies.

---

## What it can do

| Category | Commands |
|---|---|
| **Moderation** | `/ban`, `/kick`, `/timeout`, `/warn add|revoke|list`, `/purge`, `/cleanup`, `/automod`, `/security` |
| **Roles & channels** | `/role add|remove`, `/nickname`, `/slowmode`, `/lock`, `/unlock`, `/say` |
| **Utilities** | `/ping`, `/avatar`, `/serverinfo`, `/userinfo`, `/membercount`, `/invite`, `/weather`, `/photo2gif`, `/ytmp3`, `/afk` |
| **AI** | `/ai` — chat with Sulfuric's brain |
| **Music** | `!play`, `!skip`, `!stop`, `!list`, `!ytmp3`, `/afkvc`, `/vclist` |

---

## Quick start (5 minutes)

```sh
# 1. Clone and enter
git clone https://github.com/YOUR_USERNAME/sulfur-bot.git
cd sulfur-bot

# 2. Install
npm install

# 3. Copy the template and fill in your credentials
cp .env.example .env        # then edit .env
```

Open `.env` and set:

| Variable | Required | What to put |
|---|---|---|
| `DISCORD_TOKEN` | ✅ | Bot token from the Developer Portal |
| `CLIENT_ID` | ✅ | Your application's Client ID |
| `GUILD_ID` | optional | A test server ID (so commands register instantly) |
| `BRAIN_AI_BASE_URL` / `BRAIN_AI_MODEL` | ❌ | Brain LLM endpoint/model. Empty base URL = local llama.cpp default; `.env.example` uses free Pollinations for a quick start. |

Then:

1. In the Discord Developer Portal, enable **Server Members Intent** and **Message Content Intent**.
2. Invite the bot to your server using the invite link from `npm run invite` (or generate one with `https://discord.com/api/oauth2/authorize?client_id=<CLIENT_ID>&permissions=8&scope=bot%20applications.commands`).
3. Put the **Sulfuric** role above members it needs to moderate.
4. Run `npm start`.

That's it — Sulfuric will log in, set its presence, and register all slash commands automatically.

> 💡 For development with auto-restart: `npm run dev`

---

## Setup — in detail

Newcomers should run `node scripts/setup.js` instead of doing the steps above by hand. It:

1. Checks you're on Node.js 20+
2. Runs `npm install`
3. Creates `.env` from `.env.example` if you don't have one
4. Prints a ready-to-paste invite link (with the right permissions)
5. Tells you how to start

```sh
node scripts/setup.js
```

### What each `.env` variable means

| Variable | Required | Description |
|---|---|---|
| `DISCORD_TOKEN` | ✅ | Bot token |
| `CLIENT_ID` | ✅ | Application (client) ID |
| `GUILD_ID` | ❌ | Test server ID — commands register instantly here |
| `STREAM_NAME` / `STREAM_URL` | ❌ | Streaming presence (Twitch/YouTube) |
| `BRAIN_AI_BASE_URL` | ❌ | Brain LLM endpoint (default: local llama.cpp on :8080; example uses Pollinations) |
| `BRAIN_AI_MODEL` | ❌ | Brain model name (default: `local-model`; example: `openai`) |
| `BRAIN_AI_API_KEY` | ❌ | API key for the brain endpoint, if needed |
| `BRAIN_AI_TIMEOUT_MS` / `BRAIN_AI_COOLDOWN_MS` | ❌ | Brain timeout / per-user cooldown (defaults 60000 / 5000) |
| `BRAIN_AI_MAX_TOKENS` / `BRAIN_AI_MAX_HISTORY_TURNS` | ❌ | Response tokens / history turns kept (defaults 1200 / 10; lower for phone/CPU) |
| `AI_BASE_URL` / `AI_MODEL` | ❌ | Core fallback only (used if the brain fails) |
| `AI_API_KEY` | ❌ | Core fallback key. Empty = free Pollinations fallback |
| `AI_TIMEOUT_MS` | ❌ | Core fallback timeout (default 60000) |
| `OWNER_ID` | ❌ | Your Discord user ID — used for the `/proxy` command |
| `PROXY_BOTS` | ❌ | Comma-separated bot IDs/usernames allowed as `/proxy` targets |
| `VOICE_DEBUG` | ❌ | Set to `1` to log voice state changes |
| `AUTOMOD_MIN_SCORE` | ❌ | Minimum severity to flag a message (1 = any, 2 = stricter) |
| `AFK_NOISE` | ❌ | Pink-noise amplitude for AFK voice mode (default 0.002) |

### Required bot permissions

When inviting the bot, grant: **View Channels, Send Messages, Embed Links, Read Message History, Manage Messages, Moderate Members, Kick Members, Ban Members, Manage Roles, Manage Channels, Manage Nicknames, Create Invite, Add Reactions** — plus **Connect, Speak, Priority Speaker** for music/voice.

---

## Commands reference

### Moderation (`/ban`, `/kick`, `/timeout`, `/warn`, `/purge`, `/cleanup`, `/automod`, `/security`)

All moderation commands require the bot's role to be **above** the target's role. `/purge` and `/cleanup` run in the channel the command is used in.

- **`/warning add <user> [reason]`** — add a warning
- **`/warning revoke <user>`** — remove one warning
- **`/warning list [user]`** — list warnings in this server (or for a user)
- **`/automod <true\|false>`** — toggle the toxic-message filter
- **`/security <true\|false>`** — toggle anti-raid protection

> 📖 **AutoMod** deletes toxic messages, records a warning, and escalates: warning #3 = 10-min timeout, warning #5 = ban.

### Roles & channels

- **`/role add <user> <role>`**, **`/role remove <user> <role>`**
- **`/nickname <user> [name]`** — change or clear a nickname
- **`/slowmode <seconds>`** — set channel slowmode (0 = off)
- **`/lock`**, **`/unlock`** — restrict a channel to moderators only
- **`/say <text>`** — send a message as the bot

### Utilities

- **`/ping`** — latency
- **`/avatar [user]`** — view an avatar
- **`/serverinfo`** — server stats
- **`/userinfo [user]`** — user details (warnings, account age, AFK status)
- **`/membercount`** — member breakdown
- **`/invite`** — invite link for the current channel
- **`/weather [city]`** — current weather + today's high/low (Open-Meteo, no key needed)
- **`/photo2gif <image>`** — turn an image into a GIF
- **`/afk [message]`** — set or clear your AFK status
- **`/ytmp3 <url\|title>`** — download a YouTube song as MP3

### AI

- **`/ai <message>`** — chat with Sulfuric's AI brain
- **`@Sulfuric` + reply** — same brain from a message

The brain lives in `ai-brain/` and runs on its own OpenAI-compatible LLM configured with `BRAIN_AI_*` (`BRAIN_AI_BASE_URL`, `BRAIN_AI_MODEL`, optional `BRAIN_AI_API_KEY`). It replies in English by default, keeps Sulfuric's text-face personality, and never moderates. If the brain endpoint fails, the bot falls back to the core AI (`AI_*`) so `/ai` still answers.

The bot keeps a short conversation history per chat. There is no long-term memory.

For a phone/CPU host, use a small model and lower `BRAIN_AI_MAX_TOKENS` (e.g. 300–500); see [`docs/android-hosting.md`](docs/android-hosting.md).

### Music (voice)

- `!play <song>` — play from YouTube (or `/play <song>`)
- `!skip` / `/skip`
- `!stop` / `/stop` — stop and clear the queue
- `!list` / `/list` — show the queue
- `!ytmp3 <url\|title>` — download as MP3
- `/afkvc <true\|false> [channel]` — keep the bot in voice so it never gets disconnected
- `/vclist [channel]` — who is in voice, and for how long

> 🎤 Music requires **Connect/Speak/Priority Speaker** permissions and a stable voice connection.

---

## Features worth knowing

### Anti-raid security (`/security`)
When enabled, Sulfuric watches for repeat joiners and freshly-created accounts. After 5 joins it bans; after 2 it times out the joiner. First joins of brand-new accounts are also delayed slightly to stop raiders from bypassing with throwaway accounts.

### AFK voice mode (`/afkvc true`)
Keeps the bot in a voice channel 24/7 so it never gets disconnected by Discord's idle timer. `!play` and `/play` will now work even while the bot is "AFK".

### Welcome messages & the `afk` map
When someone mentions an AFK member, Sulfuric announces it. Set AFK with `/afk "doing X"`.

### Slash vs prefix
- **Slash commands** (`/`) — registered automatically on startup. Use these.
- **Prefix commands** (`!play`, `!skip`, `!stop`, `!list`, `!ytmp3`, `!afkvc`, `!vclist`) — still work for convenience.

---

## How to add a command

This is the big win of the new structure: **commands live in `commands/`, one file each.**

1. Create a new file in `commands/`, e.g. `commands/mycommand.js`.
2. Export a `data` (a `SlashCommandBuilder`) and an `async execute(interaction, ctx)` function:

```js
const { SlashCommandBuilder } = require("discord.js");

const data = new SlashCommandBuilder()
  .setName("hello")
  .setDescription("Say hello")
  .addStringOption((o) => o.setName("name").setDescription("Who to greet"));

async function execute(interaction, ctx) {
  const name = interaction.options.getString("name") || "there";
  return interaction.reply(`Hello, ${name!} >w<`);
}

module.exports = { data, execute };
```

3. Restart the bot — the command loads automatically. No other file to edit.

Shared helpers (permissions, `targetError`, `buildVcList`, `formatDuration`, `isOwner`) live in `lib/helpers.js`. Runtime state (`db`, `vcJoins`) lives in `lib/state.js`. Music helpers live in `music.js`.

---

## Troubleshooting

**The bot won't start.**
- `Missing DISCORD_TOKEN` — copy `.env.example` to `.env` and fill in the token.
- `Missing CLIENT_ID` — it's in `.env` (or set it in the Developer Portal).
- Node version too old — Node 20+ required.

**Commands don't appear.**
- Slash commands take up to **1 hour** to propagate globally. Use `GUILD_ID` for instant register.
- The bot needs the `applications.commands` scope when inviting.

**Music isn't working.**
- The bot needs to be in a voice channel (or use `/afkvc true`).
- Grant **Connect/Speak/Priority Speaker**.
- On Linux/Android, `yt-dlp` and `ffmpeg` must be available (they are by default, or via `bin/`).

**AI replies are slow or fail.**
- Check `BRAIN_AI_BASE_URL` / `BRAIN_AI_MODEL` in `.env`. The brain defaults to a local llama.cpp on `http://127.0.0.1:8080/v1` unless you set an endpoint.
- For a free quick test, use `BRAIN_AI_BASE_URL=https://text.pollinations.ai/openai` and `BRAIN_AI_MODEL=openai`.
- If the brain is down, the bot falls back to the core AI (`AI_API_KEY` / `AI_BASE_URL`).

---

## Deployment

### GitHub Actions (Android APK)
Push to `main` and `.github/workflows/android.yml` builds a debug APK automatically.

### PM2 (persistent Linux server)
```sh
npm install -g pm2
pm2 start index.js --name sulfuric
pm2 logs sulfuric
```

### Docker
```sh
docker build -t sulfuric .
docker run --env-file .env sulfuric
```

### Termux (Android)
See `termux/README.md` for the Termux installer.

---

## Project layout

```
sulfur-bot/
├── index.js            # Entry point: client + events + command dispatch
├── commands/           # One file per command: { data, execute }
├── ai-brain/
│   ├── persona.js       # Sulfuric system prompt (English, no moderation)
│   ├── brain.js         # Brain LLM client (BRAIN_AI_*)
│   └── test.js          # Standalone smoke test
├── lib/
│   ├── state.js        # Runtime state (db map, voice-join times, AI history)
│   ├── brain-client.js # Brain primary + core fallback
│   ├── helpers.js      # Shared utilities (permissions, targetError, formatDuration, ...)
│   ├── weather.js      # Weather helpers
│   └── command-utils.js# Shared command helpers
├── music.js            # Music playback, queue, YouTube, voice
├── automod.js          # Toxic-message filter
├── ai.js               # Core AI fallback (Groq / LongCat / Pollinations)
├── tools.js            # Binary resolution (yt-dlp, ffmpeg)
├── scripts/
│   └── setup.js        # Guided first-run setup
├── database.json       # Runtime state (warnings, joins, afk)
├── .env.example        # Template for .env
└── README.md           # You are here
```

---

## Contributing

1. Fork, then `npm install`.
2. Add features as commands in `commands/`.
3. Run `npm run check` to verify all core files parse.
4. Open a PR with a clear description.

---

## License

MIT © Sulfuric
