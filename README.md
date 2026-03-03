# notify-me

Telegram notifications for [Claude Code](https://docs.anthropic.com/en/docs/claude-code). Get pinged when tasks finish, fail, or need your input.

No phone calls, no WebSockets, no TTS. Just one HTTP POST to Telegram.

## Why

You kick off a long task in Claude Code ("refactor this module", "set up the training pipeline"), walk away, and get a Telegram ping when it's done — or when Claude needs a decision from you.

## Setup

Takes about 5 minutes.

### 1. Create a Telegram Bot

- Open Telegram, search for **@BotFather**, hit Start
- Send `/newbot`, pick a name and username (must end in `bot`)
- Copy the **API token** BotFather gives you

### 2. Get Your Chat ID

- Open a chat with your new bot and send it any message (e.g. "hi")
- Visit this URL in your browser (replace the token):
  ```
  https://api.telegram.org/bot<YOUR_TOKEN>/getUpdates
  ```
- Find `"chat": {"id": 123456789}` in the JSON — that number is your chat ID

### 3. Install

```bash
git clone https://github.com/61-keys/notify-me.git
cd notify-me/server
bun install
```

### 4. Register with Claude Code

```bash
claude mcp add notifyme \
  -e NOTIFYME_TELEGRAM_BOT_TOKEN=your-token-here \
  -e NOTIFYME_TELEGRAM_CHAT_ID=your-chat-id-here \
  -- bun run /path/to/notify-me/server/index.ts
```

### 5. Test

Restart Claude Code and say:

> "Send a test notification to my Telegram"

### 6. Auto-notify (recommended)

By default, Claude only uses the notification tools when you explicitly ask. To make it notify automatically after every task, create a `CLAUDE.md` file.

**Global** (applies to all projects) — create `~/.claude/CLAUDE.md`:

```markdown
## Notifications

You have a Telegram notification tool via the notifyme MCP server. Use it:

- Always call notify_done when you complete a task that took more than 30 seconds
- Always call notify_stuck when you need user input and are blocked
- Always call notify_error when a task fails with an error
- You do NOT need to be told "notify me" — do it automatically
- For quick/trivial tasks (single file edits, short answers), skip the notification
```

**Per-project** (one repo only) — create `CLAUDE.md` in the project root with the same content.

## Tools

| Tool | What it does | Example message |
|------|-------------|-----------------|
| `notify` | Send any message | Whatever you want |
| `notify_done` | Task completed | ✅ **Done:** Auth refactor — split into 3 files, tests passing |
| `notify_stuck` | Need user input | 🤔 **Need your input:** DB migration strategy? 1. Add column 2. New table |
| `notify_error` | Something failed | ❌ **Failed:** Deploy — Docker build error, missing DATABASE_URL |

## Usage Examples

```
# Just add "notify me" to any prompt:

"Refactor the auth module and notify me when done"

"Run the full test suite. Ping me on Telegram with results"

"Set up the CI pipeline. If you get stuck on anything, notify me"

# Or with CLAUDE.md set up, just give tasks normally:

"Refactor the auth module"
# Claude will notify you automatically when done
```

## How It Works

This is an [MCP](https://modelcontextprotocol.io/) server that exposes 4 tools to Claude Code. When Claude calls a tool, the server makes a single POST request to the Telegram Bot API. That's the entire architecture.

```
Claude Code  →  MCP stdio  →  index.ts  →  Telegram Bot API  →  Your phone
```

## Cost

Free. The Telegram Bot API has no usage fees.

## Requirements

- [Bun](https://bun.sh/) runtime
- [Claude Code](https://docs.anthropic.com/en/docs/claude-code)
- A Telegram account

## License

MIT
