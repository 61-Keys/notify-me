# notify-me

Telegram notifications for Claude Code. Dead simple.

## Setup (5 minutes)

1. Open Telegram, message @BotFather, send /newbot, follow prompts, get your BOT_TOKEN
2. Message your new bot (just say hi)
3. Visit: https://api.telegram.org/bot<YOUR_TOKEN>/getUpdates
4. Find your chat_id in the JSON response
5. Add to ~/.claude/settings.json:

{
  "env": {
    "NOTIFYME_TELEGRAM_BOT_TOKEN": "your-bot-token",
    "NOTIFYME_TELEGRAM_CHAT_ID": "your-chat-id"
  }
}

6. cd server && bun install
7. Install plugin in Claude Code, restart. Done.

## Tools

- notify: Send any message
- notify_done: Task completed
- notify_stuck: Need user input
- notify_error: Something failed

## Cost

Free. Telegram Bot API has no cost.

## Why not WhatsApp/Phone calls?

For just notifications, Telegram is: free, instant setup, no KYC, no business verification, no API approval. If you later need two-way voice conversations, see the call-me-india project.
