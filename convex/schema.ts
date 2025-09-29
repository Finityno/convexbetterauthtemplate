import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  tasks: defineTable({
    text: v.string(),
    isCompleted: v.boolean(),
    userId: v.optional(v.string()),
    createdAt: v.optional(v.string()),
  }),

  // Better Auth tables are automatically created by the component
  // when you register it in convex.config.ts
});