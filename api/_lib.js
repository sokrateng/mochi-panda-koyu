'use strict';
/* Ortak yardımcılar: veri deposu (Upstash Redis REST), istek doğrulama, yanıt. Başında _ olduğu için Vercel bunu bir adres yapmaz. */
const crypto = require('node:crypto');
/* Vercel bağlantıya ön ek koyabilir (STORAGE_KV_REST_API_URL gibi); bu yüzden sonu eşleşen değişkeni ararız. */
const envFind = (...ends) => { const k = Object.keys(process.env).find((n) => ends.some((e) => n === e || n.endsWith('_' + e)) && process.env[n]); return k ? process.env[k] : ''; };
const DB_URL = envFind('KV_REST_API_URL', 'UPSTASH_REDIS_REST_URL');
const DB_TOKEN = envFind('KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_TOKEN');
const mem = global.__mochiMem || (global.__mochiMem = { kv: new Map(), exp: new Map() });

/* Yerel deneme için bellek deposu (sadece Vercel dışında çalışır) */
function memCmd(a) {
  const [c, k, ...r] = a, now = Date.now();
  if (mem.exp.has(k) && mem.exp.get(k) < now) { mem.kv.delete(k); mem.exp.delete(k); }
  switch (String(c).toUpperCase()) {
    case 'GET': return mem.kv.has(k) ? mem.kv.get(k) : null;
    case 'SET': mem.kv.set(k, String(r[0])); return 'OK';
    case 'INCR': { const v = Number(mem.kv.get(k) || 0) + 1; mem.kv.set(k, String(v)); return v; }
    case 'EXPIRE': mem.exp.set(k, now + Number(r[0]) * 1000); return 1;
    case 'LPUSH': { const l = mem.kv.get(k) || []; l.unshift(String(r[0])); mem.kv.set(k, l); return l.length; }
    case 'LRANGE': { const l = mem.kv.get(k) || [], s = Number(r[0]), e = Number(r[1]); return l.slice(s, e === -1 ? undefined : e + 1); }
    default: throw new Error('bilinmeyen komut ' + c);
  }
}
/* Normal redis:// bağlantısı (Vercel'in Redis ürünü / Redis Cloud): REDIS_URL */
const RURL = envFind('REDIS_URL');
async function rclient() {
  if (!global.__mochiRedis) {
    const { createClient } = require('redis');
    const c = createClient({ url: RURL, socket: { connectTimeout: 5000, reconnectStrategy: (n) => (n > 3 ? new Error('redis') : 200) } });
    c.on('error', () => { global.__mochiRedis = null; });
    global.__mochiRedis = c.connect().then(() => c);
  }
  return global.__mochiRedis;
}
async function db(...args) {
  if (RURL && !(DB_URL && DB_TOKEN)) {
    try { const c = await rclient(); return await c.sendCommand(args.map(String)); }
    catch (e) { global.__mochiRedis = null; throw new Error('db: ' + (e && e.message)); }
  }
  if (DB_URL && DB_TOKEN) {
    const r = await fetch(DB_URL, { method: 'POST', headers: { Authorization: `Bearer ${DB_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
    const j = await r.json(); if (!r.ok || j.error) throw new Error('db: ' + (j.error || r.status)); return j.result;
  }
  if (process.env.VERCEL) throw new Error('nodb');
  return memCmd(args);
}
const send = (res, code, obj) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(obj)); };
const fail = (res, e) => (String(e && e.message) === 'nodb' ? send(res, 503, { ok: false, error: 'nodb' }) : send(res, 500, { ok: false, error: 'server' }));
const body = (req) => { const b = req.body; if (!b) return {}; if (typeof b === 'string') { try { return JSON.parse(b); } catch { return {}; } } return b; };
const ip = (req) => String((req.headers && req.headers['x-forwarded-for']) || (req.socket && req.socket.remoteAddress) || 'x').split(',')[0].trim();
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();
const safeEq = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));

const CATS = ['ozellik', 'kiyafet', 'hayvan', 'hata', 'diger'];
const STATUS = ['new', 'seen', 'doing', 'done', 'later'];
const FB = ['love', 'like', 'meh'];
const isDev = (d) => typeof d === 'string' && /^[a-z0-9-]{16,48}$/.test(d);
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const BAD = /(^|[^a-zçğıöşü])(amk|aq|orospu|piç|siktir|yarrak|amına|sikeyim|göt)([^a-zçğıöşü]|$)/i;
const checkText = (t) => (t.length < 3 ? 'kisa' : /(https?:|www\.|\.com|\.net|\.org|\.tr\b|@)/i.test(t) || /\d[\d\s.-]{6,}\d/.test(t) ? 'link' : BAD.test(t) ? 'kaba' : '');
const pad = (n) => String(n).padStart(4, '0');
const getReq = async (id) => { const v = await db('GET', 'req:' + id); return v ? JSON.parse(v) : null; };
const putReq = (r) => db('SET', 'req:' + r.id, JSON.stringify(r));
const pub = (r) => ({ id: r.id, no: r.no, devNo: r.devNo, cat: r.cat, emoji: r.emoji, text: r.text, status: r.status, note: r.note || '', ver: r.ver || '', fb: r.fb || '', createdAt: r.createdAt, updatedAt: r.updatedAt });
async function limit(key, max, ttl) { const n = await db('INCR', key); if (n === 1) await db('EXPIRE', key, ttl); return n <= max; }

/* Yapımcıya telefon bildirimi (ntfy.sh). NTFY_TOPIC yoksa hiçbir şey yapmaz; hata oyunu etkilemez. */
async function notify(title, message) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return;
  try {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 2500);
    await fetch('https://ntfy.sh', { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, title, message, priority: 4, tags: ['panda_face'], click: process.env.NTFY_CLICK || undefined }) });
    clearTimeout(t);
  } catch (e) { /* sessizce geç */ }
}

module.exports = { notify, db, send, fail, body, ip, safeEq, CATS, STATUS, FB, isDev, clean, checkText, pad, getReq, putReq, pub, limit };
