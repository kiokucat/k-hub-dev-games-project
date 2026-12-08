import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Low-frequency room/lobby metadata. Match traffic is stored separately so
  // room subscriptions are not invalidated by every input or game snapshot.
  rooms: defineTable({
    code: v.string(),
    hostClientId: v.string(),
    status: v.string(), // lobby | playing | closed
    players: v.array(v.object({
      clientId: v.string(),
      token: v.string(),
      name: v.string(),
      characterId: v.number(),
      ready: v.boolean(),
      joinedAt: v.number(),
      // Optional legacy fields retained for existing development documents.
      inputSeq: v.optional(v.number()),
      input: v.optional(v.any()),
    })),
    stageId: v.number(),
    rule: v.any(),
    snapshot: v.optional(v.any()), // legacy field; new snapshots live in roomStates
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_code", ["code"]),

  // One compact, independently subscribed snapshot stream per room.
  roomStates: defineTable({
    roomId: v.id("rooms"),
    seq: v.number(),
    snapshot: v.optional(v.any()),
    updatedAt: v.number(),
  }).index("by_room", ["roomId"]),

  // Guest input is isolated from room metadata and host snapshots.
  roomInputs: defineTable({
    roomId: v.id("rooms"),
    clientId: v.string(),
    seq: v.number(),
    input: v.any(),
    updatedAt: v.number(),
  }).index("by_room", ["roomId"]),
});
