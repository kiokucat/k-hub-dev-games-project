import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const ROOM_TTL = 12 * 60 * 60 * 1000;
const EMPTY_INPUT = { held: {}, events: {}, bm: "n" };
const cleanName = (value) => String(value || "Player").replace(/[<>\u0000-\u001f]/g, "").trim().slice(0, 16) || "Player";
const makeToken = () => Array.from({ length: 40 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join("");
const makeCode = () => Array.from({ length: 6 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join("");

async function findRoom(ctx, code) {
  return await ctx.db.query("rooms").withIndex("by_code", q => q.eq("code", String(code).toUpperCase())).unique();
}
async function findRoomState(ctx, roomId) {
  return await ctx.db.query("roomStates").withIndex("by_room", q => q.eq("roomId", roomId)).unique();
}
async function findRoomInput(ctx, roomId) {
  return await ctx.db.query("roomInputs").withIndex("by_room", q => q.eq("roomId", roomId)).unique();
}
function publicRoom(room) {
  if (!room) return null;
  return {
    code: room.code,
    hostClientId: room.hostClientId,
    status: room.status,
    stageId: room.stageId,
    rule: room.rule,
    createdAt: room.createdAt,
    players: room.players.map(p => ({
      clientId: p.clientId,
      name: p.name,
      characterId: p.characterId,
      ready: p.ready,
      joinedAt: p.joinedAt,
    })),
  };
}
function requirePlayer(room, clientId, token) {
  const index = room.players.findIndex(p => p.clientId === clientId && p.token === token);
  if (index < 0) throw new Error("このルームの参加者として認証できません。再参加してください。");
  return index;
}

export const createRoom = mutation({
  args: {
    clientId: v.string(), name: v.string(), characterId: v.number(),
    stageId: v.number(), rule: v.any(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    for (let attempt = 0; attempt < 8; attempt++) {
      const code = makeCode();
      if (await findRoom(ctx, code)) continue;
      const token = makeToken();
      const roomId = await ctx.db.insert("rooms", {
        code, hostClientId: args.clientId, status: "lobby",
        players: [{ clientId: args.clientId, token, name: cleanName(args.name),
          characterId: Math.max(0, Math.min(200, Math.floor(args.characterId))),
          ready: false, joinedAt: now }],
        stageId: Math.max(0, Math.min(1000, Math.floor(args.stageId))),
        rule: args.rule, createdAt: now, updatedAt: now,
      });
      await ctx.db.insert("roomStates", { roomId, seq: 0, snapshot: null, updatedAt: now });
      await ctx.db.insert("roomInputs", { roomId, clientId: "", seq: 0, input: EMPTY_INPUT, updatedAt: now });
      return { code, clientId: args.clientId, token };
    }
    throw new Error("ルームコードを作成できませんでした。もう一度お試しください。");
  },
});

export const joinRoom = mutation({
  args: { code: v.string(), clientId: v.string(), name: v.string(), characterId: v.number() },
  handler: async (ctx, args) => {
    const room = await findRoom(ctx, args.code);
    if (!room || Date.now() - room.updatedAt > ROOM_TTL) throw new Error("ルームが見つかりません。コードを確認してください。");
    if (room.status !== "lobby") throw new Error("この試合はすでに開始されています。");
    if (room.players.some(p => p.clientId === args.clientId)) throw new Error("このブラウザーはすでに参加しています。ページを再読み込みしてください。");
    if (room.players.length >= 2) throw new Error("このルームは満員です（オンライン版は現在2人対戦です）。");
    const token = makeToken();
    const players = [...room.players, {
      clientId: args.clientId, token, name: cleanName(args.name),
      characterId: Math.max(0, Math.min(200, Math.floor(args.characterId))),
      ready: false, joinedAt: Date.now(),
    }];
    await ctx.db.patch(room._id, { players, updatedAt: Date.now() });
    let inputDoc = await findRoomInput(ctx, room._id);
    if (inputDoc) await ctx.db.patch(inputDoc._id, { clientId: args.clientId, seq: 0, input: EMPTY_INPUT, updatedAt: Date.now() });
    else await ctx.db.insert("roomInputs", { roomId: room._id, clientId: args.clientId, seq: 0, input: EMPTY_INPUT, updatedAt: Date.now() });
    return { code: room.code, clientId: args.clientId, token };
  },
});

// Lobby-only subscription: it never returns the rapidly changing game state.
export const getByCode = query({
  args: { code: v.string() },
  handler: async (ctx, args) => publicRoom(await findRoom(ctx, args.code)),
});

// Guest subscribes only to this small snapshot record.
export const getSnapshot = query({
  args: { code: v.string(), clientId: v.string(), token: v.string() },
  handler: async (ctx, args) => {
    const room = await findRoom(ctx, args.code);
    if (!room || room.status !== "playing") return null;
    requirePlayer(room, args.clientId, args.token);
    const doc = await findRoomState(ctx, room._id);
    return doc ? { seq: doc.seq, snapshot: doc.snapshot ?? null, updatedAt: doc.updatedAt } : null;
  },
});

// Host subscribes only to the guest input record.
export const getGuestInput = query({
  args: { code: v.string(), clientId: v.string(), token: v.string() },
  handler: async (ctx, args) => {
    const room = await findRoom(ctx, args.code);
    if (!room || room.status !== "playing") return null;
    requirePlayer(room, args.clientId, args.token);
    if (room.hostClientId !== args.clientId) throw new Error("入力を受信できるのはホストだけです。");
    const doc = await findRoomInput(ctx, room._id);
    return doc ? { seq: doc.seq, input: doc.input, clientId: doc.clientId, updatedAt: doc.updatedAt } : null;
  },
});

export const updatePlayer = mutation({
  args: { code: v.string(), clientId: v.string(), token: v.string(), name: v.string(), characterId: v.number(), ready: v.boolean() },
  handler: async (ctx, args) => {
    const room = await findRoom(ctx, args.code);
    if (!room || room.status !== "lobby") throw new Error("ロビーが見つかりません。");
    const index = requirePlayer(room, args.clientId, args.token);
    const players = room.players.slice();
    players[index] = { ...players[index], name: cleanName(args.name),
      characterId: Math.max(0, Math.min(200, Math.floor(args.characterId))), ready: args.ready };
    await ctx.db.patch(room._id, { players, updatedAt: Date.now() });
    return true;
  },
});

export const updateSettings = mutation({
  args: { code: v.string(), clientId: v.string(), token: v.string(), stageId: v.number(), rule: v.any() },
  handler: async (ctx, args) => {
    const room = await findRoom(ctx, args.code);
    if (!room || room.status !== "lobby") throw new Error("ロビーが見つかりません。");
    requirePlayer(room, args.clientId, args.token);
    if (room.hostClientId !== args.clientId) throw new Error("設定を変更できるのはホストだけです。");
    await ctx.db.patch(room._id, { stageId: Math.max(0, Math.min(1000, Math.floor(args.stageId))), rule: args.rule, updatedAt: Date.now() });
    return true;
  },
});

export const startMatch = mutation({
  args: { code: v.string(), clientId: v.string(), token: v.string() },
  handler: async (ctx, args) => {
    const room = await findRoom(ctx, args.code);
    if (!room || room.status !== "lobby") throw new Error("ロビーが見つかりません。");
    requirePlayer(room, args.clientId, args.token);
    if (room.hostClientId !== args.clientId) throw new Error("試合を開始できるのはホストだけです。");
    if (room.players.length !== 2 || room.players.some(p => !p.ready)) throw new Error("2人とも準備完了にしてください。");
    await ctx.db.patch(room._id, { status: "playing", updatedAt: Date.now() });
    const now = Date.now();
    const stateDoc = await findRoomState(ctx, room._id);
    if (stateDoc) await ctx.db.patch(stateDoc._id, { seq: 0, snapshot: null, updatedAt: now });
    else await ctx.db.insert("roomStates", { roomId: room._id, seq: 0, snapshot: null, updatedAt: now });
    const inputDoc = await findRoomInput(ctx, room._id);
    const guest = room.players.find(p => p.clientId !== room.hostClientId);
    if (inputDoc) await ctx.db.patch(inputDoc._id, { clientId: guest?.clientId || "", seq: 0, input: EMPTY_INPUT, updatedAt: now });
    else await ctx.db.insert("roomInputs", { roomId: room._id, clientId: guest?.clientId || "", seq: 0, input: EMPTY_INPUT, updatedAt: now });
    return true;
  },
});

export const sendInput = mutation({
  args: { code: v.string(), clientId: v.string(), token: v.string(), seq: v.number(), input: v.any() },
  handler: async (ctx, args) => {
    const room = await findRoom(ctx, args.code);
    if (!room || room.status !== "playing") return false;
    const index = requirePlayer(room, args.clientId, args.token);
    if (room.hostClientId === args.clientId) return false;
    const doc = await findRoomInput(ctx, room._id);
    if (!doc || doc.clientId !== args.clientId || args.seq <= doc.seq) return false;
    await ctx.db.patch(doc._id, { seq: args.seq, input: args.input, updatedAt: Date.now() });
    return true;
  },
});

export const publishSnapshot = mutation({
  args: { code: v.string(), clientId: v.string(), token: v.string(), seq: v.number(), snapshot: v.any() },
  handler: async (ctx, args) => {
    const room = await findRoom(ctx, args.code);
    if (!room || room.status !== "playing" || room.hostClientId !== args.clientId) return false;
    requirePlayer(room, args.clientId, args.token);
    const doc = await findRoomState(ctx, room._id);
    if (!doc || args.seq <= doc.seq) return false;
    await ctx.db.patch(doc._id, { seq: args.seq, snapshot: args.snapshot, updatedAt: Date.now() });
    return true;
  },
});

export const leaveRoom = mutation({
  args: { code: v.string(), clientId: v.string(), token: v.string() },
  handler: async (ctx, args) => {
    const room = await findRoom(ctx, args.code);
    if (!room) return true;
    requirePlayer(room, args.clientId, args.token);
    const stateDoc = await findRoomState(ctx, room._id);
    const inputDoc = await findRoomInput(ctx, room._id);
    if (room.hostClientId === args.clientId) {
      if (stateDoc) await ctx.db.delete(stateDoc._id);
      if (inputDoc) await ctx.db.delete(inputDoc._id);
      await ctx.db.delete(room._id);
    } else {
      await ctx.db.patch(room._id, {
        players: room.players.filter(p => p.clientId !== args.clientId),
        status: room.status === "playing" ? "closed" : room.status,
        updatedAt: Date.now(),
      });
      if (inputDoc) await ctx.db.patch(inputDoc._id, { clientId: "", seq: 0, input: EMPTY_INPUT, updatedAt: Date.now() });
    }
    return true;
  },
});
