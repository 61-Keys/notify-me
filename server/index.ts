/**
 * notify-me: Dead simple Claude Code plugin that pings you on Telegram when done.
 *
 * That's it. No phone calls, no TTS, no WebSockets, no audio streaming.
 * One API call to Telegram. Done.
 *
 * Setup (5 minutes):
 *   1. Message @BotFather on Telegram → /newbot → get your BOT_TOKEN
 *   2. Message your new bot, then visit:
 *      https://api.telegram.org/bot<BOT_TOKEN>/getUpdates
 *      Find your chat_id in the response
 *   3. Set env vars in ~/.claude/settings.json
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// ============================================================================
// CONFIG
// ============================================================================

const TELEGRAM_BOT_TOKEN = process.env.NOTIFYME_TELEGRAM_BOT_TOKEN!;
const TELEGRAM_CHAT_ID = process.env.NOTIFYME_TELEGRAM_CHAT_ID!;

// ============================================================================
// TELEGRAM — literally one function
// ============================================================================

async function sendTelegramMessage(text: string): Promise<boolean> {
  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text: text,
      parse_mode: "Markdown",
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Telegram API error (${response.status}): ${err}`);
  }

  return true;
}

// ============================================================================
// MCP SERVER
// ============================================================================

const server = new McpServer({
  name: "notify-me",
  version: "1.0.0",
});

/**
 * TOOL: notify
 *
 * Send a Telegram message to the user. That's the whole plugin.
 */
server.tool(
  "notify",
  {
    message: z.string().describe("Message to send to the user on Telegram"),
  },
  async ({ message }) => {
    try {
      await sendTelegramMessage(message);
      return {
        content: [{
          type: "text" as const,
          text: "Notification sent to Telegram.",
        }],
      };
    } catch (err: any) {
      return {
        content: [{
          type: "text" as const,
          text: `Failed to send notification: ${err.message}`,
        }],
        isError: true,
      };
    }
  }
);

/**
 * TOOL: notify_done
 *
 * Convenience wrapper — sends a "task complete" notification with a summary.
 */
server.tool(
  "notify_done",
  {
    task: z.string().describe("What task was completed"),
    summary: z.string().describe("Brief summary of what was done").optional(),
  },
  async ({ task, summary }) => {
    let text = `✅ *Done:* ${task}`;
    if (summary) {
      text += `\n\n${summary}`;
    }

    try {
      await sendTelegramMessage(text);
      return {
        content: [{
          type: "text" as const,
          text: "Task completion notification sent.",
        }],
      };
    } catch (err: any) {
      return {
        content: [{
          type: "text" as const,
          text: `Failed to send notification: ${err.message}`,
        }],
        isError: true,
      };
    }
  }
);

/**
 * TOOL: notify_stuck
 *
 * Sends a "I'm stuck / need input" notification.
 */
server.tool(
  "notify_stuck",
  {
    problem: z.string().describe("What you're stuck on"),
    options: z.array(z.string()).describe("Possible options for the user to choose from").optional(),
  },
  async ({ problem, options }) => {
    let text = `🤔 *Need your input:*\n${problem}`;
    if (options && options.length > 0) {
      text += "\n\n*Options:*";
      options.forEach((opt, i) => {
        text += `\n${i + 1}. ${opt}`;
      });
    }

    try {
      await sendTelegramMessage(text);
      return {
        content: [{
          type: "text" as const,
          text: "Stuck notification sent. User will respond in Telegram or come back to chat.",
        }],
      };
    } catch (err: any) {
      return {
        content: [{
          type: "text" as const,
          text: `Failed to send notification: ${err.message}`,
        }],
        isError: true,
      };
    }
  }
);

/**
 * TOOL: notify_error
 *
 * Sends an error/failure notification.
 */
server.tool(
  "notify_error",
  {
    task: z.string().describe("What task failed"),
    error: z.string().describe("What went wrong"),
  },
  async ({ task, error }) => {
    const text = `❌ *Failed:* ${task}\n\n*Error:* ${error}`;

    try {
      await sendTelegramMessage(text);
      return {
        content: [{
          type: "text" as const,
          text: "Error notification sent.",
        }],
      };
    } catch (err: any) {
      return {
        content: [{
          type: "text" as const,
          text: `Failed to send notification: ${err.message}`,
        }],
        isError: true,
      };
    }
  }
);

// ============================================================================
// STARTUP
// ============================================================================

async function main() {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.error("Missing required env vars: NOTIFYME_TELEGRAM_BOT_TOKEN, NOTIFYME_TELEGRAM_CHAT_ID");
    console.error("");
    console.error("Setup:");
    console.error("  1. Message @BotFather on Telegram -> /newbot -> get token");
    console.error("  2. Message your bot, then visit:");
    console.error("     https://api.telegram.org/bot<TOKEN>/getUpdates");
    console.error("     to find your chat_id");
    console.error("  3. Add to ~/.claude/settings.json:");
    console.error('     { "env": { "NOTIFYME_TELEGRAM_BOT_TOKEN": "...", "NOTIFYME_TELEGRAM_CHAT_ID": "..." } }');
    process.exit(1);
  }

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("[notify-me] Connected. Telegram notifications ready.");
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
