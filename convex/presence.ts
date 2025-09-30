import { Presence } from "@convex-dev/presence";
import { v } from "convex/values";
import { components } from "./_generated/api";
import { mutation, query } from "./_generated/server";
import { authComponent } from "./auth";

export const presence = new Presence(components.presence);

export const heartbeat = mutation({
  args: {
    roomId: v.string(),
    userId: v.string(),
    sessionId: v.string(),
    interval: v.number(),
  },
  handler: async (ctx, { roomId, userId, sessionId, interval }) => {
    // Auth check - ensure user is authenticated
    const user = await authComponent.getAuthUser(ctx as any);
    if (!user) {
      throw new Error("Unauthorized: Must be logged in");
    }
    // Use the authenticated user's ID instead of the passed userId for security
    return await presence.heartbeat(ctx, roomId, user._id, sessionId, interval);
  },
});

export const list = query({
  args: { roomToken: v.string() },
  handler: async (ctx, { roomToken }) => {
    // Get presence list
    const presenceList = await presence.list(ctx, roomToken);

    // Get user info - first try messages, then fall back to looking up user in auth tables
    const messages = await ctx.db.query("messages").collect();
    const userMap = new Map();
    for (const message of messages) {
      if (!userMap.has(message.userId)) {
        userMap.set(message.userId, {
          userName: message.userName || "Unknown User",
        });
      }
    }

    // Join presence state with user info
    const listWithUserInfo = presenceList.map((entry: any) => {
      const userInfo = userMap.get(entry.userId);
      return {
        userId: entry.userId,
        userName: userInfo?.userName || entry.userId,
        updated: entry.updated || Date.now(),
        data: entry.data,
      };
    });

    return listWithUserInfo;
  },
});

export const disconnect = mutation({
  args: { sessionToken: v.string() },
  handler: async (ctx, { sessionToken }) => {
    // Can't check auth here because it's called over http from sendBeacon.
    return await presence.disconnect(ctx, sessionToken);
  },
});
