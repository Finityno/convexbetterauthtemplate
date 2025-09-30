import { v } from "convex/values";
import { query } from "./_generated/server";

// Get all users who have sent messages in a channel (for @mention autocomplete)
export const listInChannel = query({
  args: { channelId: v.id("channels") },
  handler: async (ctx, { channelId }) => {
    // Get unique users from messages in this channel
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_channelId", (q) => q.eq("channelId", channelId))
      .collect();

    // Create a map to deduplicate users
    const usersMap = new Map<
      string,
      { userId: string; userName: string; email: string }
    >();

    for (const message of messages) {
      if (!usersMap.has(message.userId)) {
        usersMap.set(message.userId, {
          userId: message.userId,
          userName: message.userName || "Unknown User",
          email: message.userId, // For now, we'll use userId as email fallback
        });
      }
    }

    return Array.from(usersMap.values());
  },
});

// Search users by name for autocomplete
export const searchByName = query({
  args: {
    channelId: v.id("channels"),
    query: v.string(),
  },
  handler: async (ctx, { channelId, query }) => {
    const users = await ctx.db
      .query("messages")
      .withIndex("by_channelId", (q) => q.eq("channelId", channelId))
      .collect();

    // Deduplicate and filter users
    const usersMap = new Map<
      string,
      { userId: string; userName: string; email: string }
    >();

    for (const message of users) {
      const userName = message.userName || "Unknown User";
      if (
        !usersMap.has(message.userId) &&
        userName.toLowerCase().includes(query.toLowerCase())
      ) {
        usersMap.set(message.userId, {
          userId: message.userId,
          userName,
          email: message.userId,
        });
      }
    }

    return Array.from(usersMap.values()).slice(0, 10);
  },
});
