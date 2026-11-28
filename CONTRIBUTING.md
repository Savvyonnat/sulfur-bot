# Contributing to Sulfuric

Thanks for helping make Sulfuric better.

## Getting started

1. Fork and clone the repository.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and add a bot token for local testing.
4. Create a feature branch: `git checkout -b feat/your-idea`.

## How to add a command

This is the cleanest way to add features:

1. Create a new file in `commands/`, e.g. `commands/mycommand.js`.
2. Export a `data` (a `SlashCommandBuilder`) and an `async execute(interaction, ctx)` function.
3. Restart the bot — the command loads automatically. No other file to edit.

Shared helpers (permissions, `targetError`, `buildVcList`, `formatDuration`, `isOwner`) live in `lib/helpers.js`; runtime state (`db`, `vcJoins`) lives in `lib/state.js`.

See the [README "How to add a command" section](README.md#how-to-add-a-command) for a full example.

## Guidelines

- **One change per pull request.** Keep fixes and features separate.
- **Run `npm run check`** before opening a PR.
- **Do not commit secrets.** `.env`, `database.json`, tokens, and credentials must never be committed.
- **Match the existing style.** Plain CommonJS, no TypeScript, no linter config required.
- **Be kind in review.** This is a community project.

## Reporting bugs

Open an issue with:

- The command or action that triggered the problem.
- The expected and actual behavior.
- Node.js version and whether you ran it with `npm start` or Docker.
- Relevant log output with tokens redacted.

## Feature requests

Open an issue describing the feature and the problem it solves. Small, well-scoped requests are more likely to land than large rewrites.
