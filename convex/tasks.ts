import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { authComponent } from "./auth";

// Public query - anyone can see tasks for demo purposes
export const get = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("tasks").collect();
  },
});

// Authenticated query - get tasks for current user
export const getUserTasks = query({
  args: {},
  handler: async (ctx) => {
    try {
      const user = await authComponent.getAuthUser(ctx as any);
      if (!user) {
        return [];
      }

      // For demo, return all tasks but mark which ones belong to user
      const tasks = await ctx.db.query("tasks").collect();
      return tasks.map(task => ({
        ...task,
        isOwner: task.userId === user.userId,
      }));
    } catch {
      // Return empty array if not authenticated
      return [];
    }
  },
});

export const add = mutation({
  args: {
    text: v.string(),
  },
  handler: async (ctx, args) => {
    // Optional: Get current user for authenticated tasks
    let user = null;
    try {
      user = await authComponent.getAuthUser(ctx as any);
    } catch {
      // User not authenticated, continue without user
    }

    const taskId = await ctx.db.insert("tasks", {
      text: args.text,
      isCompleted: false,
      userId: user?.userId || undefined,
      createdAt: new Date().toISOString(),
    });
    return taskId;
  },
});

export const toggle = mutation({
  args: {
    id: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    const task = await ctx.db.get(args.id);
    if (!task) {
      throw new Error("Task not found");
    }

    // Optional: Check if user owns the task
    if (task.userId) {
      try {
        const user = await authComponent.getAuthUser(ctx as any);
        if (task.userId !== user?.userId) {
          throw new Error("Unauthorized");
        }
      } catch {
        throw new Error("Unauthorized");
      }
    }

    await ctx.db.patch(args.id, {
      isCompleted: !task.isCompleted,
    });
  },
});

export const remove = mutation({
  args: {
    id: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    const task = await ctx.db.get(args.id);
    if (!task) {
      throw new Error("Task not found");
    }

    // Optional: Check if user owns the task
    if (task.userId) {
      try {
        const user = await authComponent.getAuthUser(ctx as any);
        if (task.userId !== user?.userId) {
          throw new Error("Unauthorized");
        }
      } catch {
        throw new Error("Unauthorized");
      }
    }

    await ctx.db.delete(args.id);
  },
});