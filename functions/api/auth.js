// GET  /api/auth                                                  → { user: { name } | null }
// POST /api/auth { action: 'register' | 'login', name, password } → { user: { name } }（Cookie にセッションを入れる）
// POST /api/auth { action: 'logout' }                             → { ok: true }
import { query } from './_turso.js';
import {
  json, NO_STORE, SESSION_DAYS, ensureAuthSchema, currentUser, createSession, hashPassword, randomHex,
  safeEqual, sameOrigin, clientKey, cookieHeader, readToken, sha256,
} from './_auth.js';

const MAX_NAME = 20;
const MIN_PASS = 8;
const MAX_PASS = 100;
const TRY_MAX = 8;                    // 同じIPからは TRY_WINDOW の間に TRY_MAX 回まで（登録・ログイン失敗の合計）
const TRY_WINDOW = 10 * 60 * 1000;

function cleanName(v) {
  const s = String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  return Array.from(s).slice(0, MAX_NAME).join('');
}

export async function onRequestGet({ env, request }) {
  try {
    await ensureAuthSchema(env);
    const user = await currentUser(env, request);
    return json({ user: user ? { name: user.name } : null }, 200, NO_STORE);
  } catch (e) {
    console.error(e);
    return json({ user: null }, 200, NO_STORE);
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

  try {
    await ensureAuthSchema(env);
    const now = Date.now();

    if (data?.action === 'logout') {
      const token = readToken(request);
      if (token) await query(env, [{ sql: `DELETE FROM sessions WHERE token_hash = ?`, args: [await sha256(token)] }]);
      return json({ ok: true }, 200, { ...NO_STORE, 'Set-Cookie': cookieHeader(request, '', 0) });
    }

    const action = data?.action;
    if (action !== 'register' && action !== 'login') return json({ error: 'action が正しくありません' }, 400);

    const name = cleanName(data?.name);
    const password = String(data?.password ?? '');
    if (name.length < 2) return json({ error: '名前は2文字以上で入力してください' }, 400);
    if (password.length < MIN_PASS || password.length > MAX_PASS) {
      return json({ error: `パスワードは${MIN_PASS}〜${MAX_PASS}文字で入力してください` }, 400);
    }

    const ip = await clientKey(request);
    const [tries] = await query(env, [
      { sql: `SELECT COUNT(*) FROM auth_fails WHERE ip = ? AND ts >= ?`, args: [ip, now - TRY_WINDOW] },
    ]);
    if (Number(tries[0][0]) >= TRY_MAX) return json({ error: '試行が多すぎます。しばらく待ってください' }, 429);
    const note = () => query(env, [{ sql: `INSERT INTO auth_fails (ip, ts) VALUES (?, ?)`, args: [ip, now] }]);

    let userId;
    if (action === 'register') {
      await note(); // 登録の連打も制限する
      const salt = randomHex(16);
      const hash = await hashPassword(password, salt);
      try {
        await query(env, [{ sql: `INSERT INTO users (name, salt, hash, created) VALUES (?, ?, ?, ?)`, args: [name, salt, hash, now] }]);
      } catch (e) {
        if (/UNIQUE/i.test(String(e.message))) return json({ error: 'その名前はすでに使われています' }, 409);
        throw e;
      }
      const [rows] = await query(env, [{ sql: `SELECT id FROM users WHERE name = ?`, args: [name] }]);
      userId = rows[0][0];
    } else {
      const [rows] = await query(env, [{ sql: `SELECT id, salt, hash FROM users WHERE name = ?`, args: [name] }]);
      const row = rows[0];
      // 名前が無い場合も同じ計算をして、応答時間で存在を推測されにくくする
      const hash = await hashPassword(password, row ? row[1] : randomHex(16));
      if (!row || !safeEqual(hash, row[2])) {
        await note();
        return json({ error: '名前かパスワードが違います' }, 401);
      }
      userId = row[0];
    }

    const token = await createSession(env, userId);
    if (Math.random() < 0.02) {
      await query(env, [
        { sql: `DELETE FROM sessions WHERE expires < ?`, args: [now] },
        { sql: `DELETE FROM auth_fails WHERE ts < ?`, args: [now - TRY_WINDOW] },
      ]);
    }
    return json({ user: { name } }, 200, { ...NO_STORE, 'Set-Cookie': cookieHeader(request, token, SESSION_DAYS * 86400) });
  } catch (e) {
    console.error(e);
    return json({ error: 'うまくいきませんでした。もう一度試してください' }, 500);
  }
}
