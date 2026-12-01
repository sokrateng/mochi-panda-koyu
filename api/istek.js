'use strict';
/* Oyuncu tarafı: GET ?dev=KOD -> kendi istekleri • POST {action:'new'|'fb', dev, ...} */
const L = require('./_lib');

module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') {
      const dev = String((req.query && req.query.dev) || '');
      if (!L.isDev(dev)) return L.send(res, 400, { ok: false, error: 'dev' });
      const ids = await L.db('LRANGE', 'dev:' + dev, 0, 99), items = [];
      for (const id of ids) { const r = await L.getReq(id); if (r && !r.hidden && r.dev === dev) items.push(L.pub(r)); }
      return L.send(res, 200, { ok: true, items });
    }
    if (req.method !== 'POST') return L.send(res, 405, { ok: false, error: 'method' });
    const b = L.body(req), dev = b.dev;
    if (!L.isDev(dev)) return L.send(res, 400, { ok: false, error: 'dev' });

    if (b.action === 'fb') {
      const r = await L.getReq(Number(b.id));
      if (!r || r.dev !== dev || r.status !== 'done' || !L.FB.includes(b.fb)) return L.send(res, 400, { ok: false, error: 'fb' });
      r.fb = b.fb; r.fbAt = Date.now(); await L.putReq(r); await L.notify(`${b.fb} ${r.no} geri bildirimi`, r.text); return L.send(res, 200, { ok: true, item: L.pub(r) });
    }

    const text = L.clean(b.text, 200), err = L.checkText(text);
    if (err) return L.send(res, 400, { ok: false, error: err });
    const cat = L.CATS.includes(b.cat) ? b.cat : 'diger', emoji = L.clean(b.emoji, 4);
    const day = new Date().toISOString().slice(0, 10);
    if (!(await L.limit(`rl:d:${dev}:${day}`, 5, 86400)) || !(await L.limit(`rl:i:${L.ip(req)}:${day}`, 40, 86400))) return L.send(res, 429, { ok: false, error: 'limit' });
    const id = await L.db('INCR', 'req:seq'), devNo = await L.db('INCR', 'devn:' + dev), now = Date.now();
    const r = { id, no: 'İST-' + L.pad(id), dev, devNo, name: L.clean(b.name, 12) || 'Oyuncu', cat, emoji, text, status: 'new', note: '', ver: '', fb: '', createdAt: now, updatedAt: now };
    await L.putReq(r); await L.db('LPUSH', 'reqs', String(id)); await L.db('LPUSH', 'dev:' + dev, String(id));
    await L.notify(`💡 ${r.no} • ${r.name}`, `${r.emoji} ${r.text}`);
    return L.send(res, 200, { ok: true, item: L.pub(r) });
  } catch (e) { return L.fail(res, e); }
};
