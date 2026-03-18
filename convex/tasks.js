import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const create = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    columnId: v.id("columns"),
    order: v.number(),
    priority: v.optional(v.string()),
    subtasks: v.optional(
      v.array(
        v.object({
          text: v.string(),
          completed: v.boolean(),
        })
      )
    ),
    boardId: v.id("boards"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("User Not Found");

    const board = await ctx.db.get(args.boardId);
    if (!board || board.userId !== user._id) {
      throw new Error("Board not found");
    }
    const column = await ctx.db.get(args.columnId);
    if (!column || column.boardId !== args.boardId || column.userId !== user_id) {
      throw new Error("Column not found")
    }
    const tasks = await ctx.db.query("tasks").filter((q) => q.eq(q.field("columnId"), args.columnId)).collect();

    const maxOrder = Math.max(...tasks.map((t) => t.order), -1);

    const taskId = await ctx.db.insert("tasks", {
      title: args.title,
      description: args.description,
      priority: args.priority || "medium",
      subtasks: args.subtasks || [],
      columnId: args.columnId,
      order: maxOrder + 1,
      boardId: args.boardId,
      userId: user._id,
      createdAt: Date.now(),
    });
    return await ctx.db.get(taskId);
  }
})

export const list = query({
  args: {
    boardId: v.optional(v.id("boards")),
    columnId: v.optional(v.id("columns")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return [];

    const priorityOrder = { high: 0, medium: 1, low: 2 };

    if (args.boardId) {
      const board = await ctx.db.get(args.boardId);
      if (!board || board.userId !== user._id) return [];

      const tasks = await ctx.db
        .query("tasks")
        .withIndex("by_board", (q) => q.eq("boardId", args.boardId))
        .collect();

      return tasks.sort((a, b) => {
        const aPriority = priorityOrder[a.priority || "medium"];
        const bPriority = priorityOrder[b.priority || "medium"];

        if (aPriority !== bPriority) {
          return aPriority - bPriority;
        }

        return (a.order ?? 0) - (b.order ?? 0);
      });
    }

    if (args.columnId) {
      const column = await ctx.db.get(args.columnId);
      if (!column || column.userId !== user._id) return [];

      const tasks = await ctx.db
        .query("tasks")
        .withIndex("by_column", (q) => q.eq("columnId", args.columnId))
        .collect();

      return tasks.sort((a, b) => {
        const aPriority = priorityOrder[a.priority || "medium"];
        const bPriority = priorityOrder[b.priority || "medium"];

        if (aPriority !== bPriority) {
          return aPriority - bPriority;
        }

        return (a.order ?? 0) - (b.order ?? 0);
      });
    }

    return [];
  },
});