module.exports = {
  config: {
    name: "autoreact",
    aliases: ["selfreact", "react"],
    version: "1.0",
    author: "User",
    countDown: 3,
    role: 2,
    shortDescription: "Auto-react emoji to bot's own messages",
    longDescription: "Makes the bot automatically react with an emoji to every message it sends.",
    category: "utility",
    guide: {
      en: "{pn} on [emoji] | {pn} emoji [emoji] | {pn} off"
    }
  },

  onStart: async function ({ api, event, args }) {
    try {
      if (!global.autoSelfReact) {
        global.autoSelfReact = {};
      }

      const threadID = event.threadID;
      const action = args[0]?.toLowerCase();
      const customEmoji = args[1];

      if (!global.autoSelfReact[threadID]) {
        global.autoSelfReact[threadID] = {
          enabled: true,
          emoji: "😆"
        };
      }

      if (action === "on") {
        global.autoSelfReact[threadID].enabled = true;
        if (customEmoji) {
          global.autoSelfReact[threadID].emoji = customEmoji;
        }
        return api.sendMessage(
          `✅ Auto self-react is now ON.\nEmoji: ${global.autoSelfReact[threadID].emoji}`,
          threadID,
          event.messageID
        );
      }

      if (action === "off") {
        global.autoSelfReact[threadID].enabled = false;
        return api.sendMessage(
          "🛑 Auto self-react is now OFF in this chat.",
          threadID,
          event.messageID
        );
      }

      if (action === "emoji" && customEmoji) {
        global.autoSelfReact[threadID].emoji = customEmoji;
        return api.sendMessage(
          `✨ Self-react emoji updated to: ${customEmoji}`,
          threadID,
          event.messageID
        );
      }

      return api.sendMessage(
        "Usage:\n• (autoreact on ❤️\n• (autoreact emoji 😂\n• (autoreact off",
        threadID,
        event.messageID
      );
    } catch (err) {
      console.error("Error in autoreact onStart:", err);
      return api.sendMessage("❌ Something went wrong.", event.threadID);
    }
  },

  onChat: async function ({ api, event }) {
    try {
      const threadID = event.threadID;

      if (!global.autoSelfReact) global.autoSelfReact = {};
      if (!global.autoSelfReact[threadID]) {
        global.autoSelfReact[threadID] = {
          enabled: true,
          emoji: "😆"
        };
      }

      const settings = global.autoSelfReact[threadID];
      if (!settings.enabled) return;

      const botID = api.getCurrentUserID();

      if (event.senderID === botID && event.messageID) {
        api.setMessageReaction(settings.emoji, event.messageID, (err) => {
          if (err) console.error("Failed to set self-reaction:", err);
        }, true);
      }
    } catch (err) {
      console.error("Error in autoreact onChat:", err);
    }
  }
};
