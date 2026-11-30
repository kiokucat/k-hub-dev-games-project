// GET  /api/favorites                       → { favorites: ["ゲーム名", ...] }（新しい順）  ※ログイン必須
// POST /api/favorites { game, on: true|false } → { favorites: [...] }                     ※ログイン必須
import { query } from './_turso.js';
import { json, NO_STORE, ensureAuthSchema, currentUser, sameOrigin } from './_auth.js';

const MAX_GAME = 100;
const MAX_FAVS = 200;

async function list(env, uid) {
  const [rows] = await query(env, [{ sql: `SELECT game FROM favorites WHERE user_id = ? ORDER BY ts DESC`, args: [uid] }]);
  return rows.map((r) => r[0]);
}

export async function onRequestGet({ env, request }) {
  try {
    await ensureAuthSchema(env);
    const user = await currentUser(env, request);
    if (!user) return json({ error: 'ログインが必要です' }, 401, NO_STORE);
    return json({ favorites: await list(env, user.id) }, 200, NO_STORE);
  } catch (e) {
    console.error(e);
    return json({ error: 'お気に入りを取得できませんでした' }, 500);
  }
}

export async function onRequestPost({ env, request }) {
  if (!sameOrigin(request)) return json({ error: '許可されていないリクエストです' }, 403);

  let data;
  try {
    data = await request.json();
  } catch {
    return json({ error: 'リクエストが正しくありません' }, 400);
  }
  const game = typeof data?.game === 'string' ? data.game.trim() : '';
  if (!game || game.length > MAX_GAME || typeof data?.on !== 'boolean') {
    return json({ error: 'game（ゲーム名）と on（true / false）が必要です' }, 400);
  }

  try {
    await ensureAuthSchema(env);
    const user = await currentUser(env, request);
    if (!user) return json({ error: 'ログインが必要です' }, 401, NO_STORE);

    if (data.on) {
      const [n] = await query(env, [{ sql: `SELECT COUNT(*) FROM favorites WHERE user_id = ?`, args: [user.id] }]);
      if (Number(n[0][0]) >= MAX_FAVS) return json({ error: `お気に入りは${MAX_FAVS}件までです` }, 400);
      await query(env, [{ sql: `INSERT OR IGNORE INTO favorites (user_id, game, ts) VALUES (?, ?, ?)`, args: [user.id, game, Date.now()] }]);
    } else {
      await query(env, [{ sql: `DELETE FROM favorites WHERE user_id = ? AND game = ?`, args: [user.id, game] }]);
    }
    return json({ favorites: await list(env, user.id) }, 200, NO_STORE);
  } catch (e) {
    console.error(e);
    return json({ error: '保存できませんでした' }, 500);
  }
}
