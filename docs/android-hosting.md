# Running Sulfuric with a local AI on Android (Termux)

Experimental/hobby setup. A Samsung A11 (3–4 GB RAM) can run a small text bot and a small quantized LLM, but replies will be slow, the phone will heat/drain battery, and Android may kill Termux. Do not rely on this for 24/7 moderation or music.

Assumption: the bot and the AI run on the same phone. If the bot runs elsewhere, use the phone's Tailscale IP instead of `127.0.0.1`.

## 1. Prepare Termux

- Install Termux from F-Droid or GitHub (not the Play Store build).
- `pkg update && pkg upgrade`
- `pkg install nodejs git python make g++ ffmpeg tmux`
- If needed: `pkg install yt-dlp` (or `pip install yt-dlp` if unavailable)
- Check: `node -v` (needs Node >= 20)

## 2. Run a local OpenAI-compatible LLM

### Option A: Ollama

- If available in your Termux/proot-distro setup: `ollama serve`
- `ollama pull qwen2.5:3b` (start with 1.5b/3b; 3b is heavier)
- Endpoint: `http://127.0.0.1:11434/v1`

### Option B: llama.cpp server

- `llama-server -m /path/to/model-Q4_K_M.gguf --host 127.0.0.1 --port 8080 --ctx-size 4096`
- Endpoint: `http://127.0.0.1:8080/v1`
- Use a 1.5B/3B Q4 model; 7B+ is not realistic on this phone.
- Package names/availability vary by Termux repo/Android version; if `pkg install` does not have it, use `proot-distro` or build it.

## 3. Configure the bot

- `git clone https://github.com/Savvyonnat/sulfur-bot.git`
- `cd sulfur-bot`
- `npm install`
- `cp .env.example .env`
- Edit `.env`:

```env
DISCORD_TOKEN=...
CLIENT_ID=...
GUILD_ID=...              # optional, instant slash registration
BRAIN_AI_BASE_URL=http://127.0.0.1:8080/v1
BRAIN_AI_MODEL=<model-name>
BRAIN_AI_MAX_TOKENS=300
BRAIN_AI_TIMEOUT_MS=120000
BRAIN_AI_COOLDOWN_MS=5000
```

Keep `.env` local; do not commit it.

## 4. Run

- `termux-wake-lock`
- `tmux new -s sulfuric`
- `node index.js`
- Detach: `Ctrl+B`, then `D`
- Keep the phone charged and cool; the screen can be off with the wake lock.
- Settings > Battery > Background usage limits > Never sleeping apps > add Termux; disable battery optimization for Termux; remove Termux from "sleep apps" if present.

## 5. Test

- `/ai halo`
- If slow: lower `BRAIN_AI_MAX_TOKENS`, use a smaller model, or reduce history.
- If out of memory: smaller model/context; close other apps.
- If ffmpeg/yt-dlp errors: `pkg install ffmpeg yt-dlp`. Music/voice is not recommended on this phone.

## 6. Limits

- Music/voice, yt-dlp, and photo2gif are heavy; not recommended.
- Android may kill Termux; this is not a reliable 24/7 server.
- 24/7 charging degrades the battery; keep the phone cool.
- For reliable 24/7, use a small VPS or always-on device; free tiers often sleep.