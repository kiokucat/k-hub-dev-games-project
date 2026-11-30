// ログインまわりの共通部分（_turso.js を使う）。
// パスワードは PBKDF2-SHA256 でハッシュ化して保存し、セッションはランダムなトークンの「ハッシュ」だけを DB に置く。
import { query, json } from './_turso.js';

const enc = new TextEncoder();
const hex = (buf) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');

export const COOKIE = 'kh_session';
export const SESSION_DAYS = 30;
export const NO_STORE = { 'Cache-Control': 'no-store' };

export const randomHex = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
export const sha256 = async (text) => hex(await crypto.subtle.digest('SHA-256', enc.encode(text)));

export async function hashPassword(password, saltHex) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const salt = Uint8Array.from(saltHex.match(/../g).map((h) => parseInt(h, 16)));
  // Cloudflare Workers の PBKDF2 は 100000 回が上限
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100000 }, key, 256));
}

export function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// テーブルは初回アクセス時に作る
let ready = null;
export function ensureAuthSchema(env) {
  if (!ready) {
    ready = query(env, [
      { sql: `CREATE TABLE IF NOT EXISTS users (
                id      INTEGER PRIMARY KEY AUTOINCREMENT,
                name    TEXT NOT NULL UNIQUE COLLATE NOCASE,
                salt    TEXT NOT NULL,
                hash    TEXT NOT NULL,
                created INTEGER NOT NULL
              )` },
      { sql: `CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id    INTEGER NOT NULL,
                expires    INTEGER NOT NULL
              )` },
      { sql: `CREATE TABLE IF NOT EXISTS favorites (
                user_id INTEGER NOT NULL,
                game    TEXT NOT NULL,
                ts      INTEGER NOT NULL,
                PRIMARY KEY (user_id, game)
              )` },
      { sql: `CREATE TABLE IF NOT EXISTS auth_fails (ip TEXT NOT NULL, ts INTEGER NOT NULL)` },
      { sql: `CREATE INDEX IF NOT EXISTS idx_auth_fails ON auth_fails (ip, ts)` },
    ]).catch((e) => {
      ready = null;
      throw e;
    });
  }
  return ready;
}

// 別サイトからの POST を弾く（Origin があれば同じオリジンだけ許可）
export function sameOrigin(request) {
  const o = request.headers.get('Origin');
  return !o || o === new URL(request.url).origin;
}

export async function clientKey(request) {
  return (await sha256('auth:' + (request.headers.get('CF-Connecting-IP') || 'unknown'))).slice(0, 16);
}

export function cookieHeader(request, token, maxAge) {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export function readToken(request) {
  const m = (request.headers.get('Cookie') || '').match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([0-9a-f]{64})'));
  return m ? m[1] : '';
}

export async function createSession(env, userId) {
  const token = randomHex(32);
  await query(env, [
    {
      sql: `INSERT INTO sessions (token_hash, user_id, expires) VALUES (?, ?, ?)`,
      args: [await sha256(token), userId, Date.now() + SESSION_DAYS * 86400 * 1000],
    },
  ]);
  return token;
}

// ログイン中のユーザー { id, name }（ログインしていなければ null）
export async function currentUser(env, request) {
  const token = readToken(request);
  if (!token) return null;
  const [rows] = await query(env, [
    {
      sql: `SELECT u.id, u.name FROM sessions s JOIN users u ON u.id = s.user_id
            WHERE s.token_hash = ? AND s.expires > ?`,
      args: [await sha256(token), Date.now()],
    },
  ]);
  return rows.length ? { id: rows[0][0], name: rows[0][1] } : null;
}

export { json };
