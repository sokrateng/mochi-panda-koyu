'use strict';
/* Yapımcı tarafı: POST {pw, action:'list'|'set'|'del', id, status, note, ver} • şifre ADMIN_PASSWORD ortam değişkeninden */
const L = require('./_lib');

module.exports = async (req, res) => {
  try {
    if (req.method !== 'POST') return L.send(res, 405, { ok: false, error: 'method' });
    const pw = process.env.ADMIN_PASSWORD;
    if (!pw) return L.send(res, 503, { ok: false, error: 'nopw' });
    const b = L.body(req);
    if (!(await L.limit('bf:' + L.ip(req), 10, 600))) return L.send(res, 429, { ok: false, error: 'limit' });
    if (typeof b.pw !== 'string' || !L.safeEq(b.pw, pw)) return L.send(res, 401, { ok: false, error: 'pw' });

    if (b.action === 'set' || b.action === 'del') {
      const r = await L.getReq(Number(b.id)); if (!r) return L.send(res, 404, { ok: false, error: 'yok' });
      if (b.action === 'del') r.hidden = true;
      else {
        if (!L.STATUS.includes(b.status)) return L.send(res, 400, { ok: false, error: 'status' });
        if (b.status !== r.status) r.statusAt = Date.now();
        r.status = b.status; r.note = L.clean(b.note, 240); r.ver = L.clean(b.ver, 12);
      }
      r.updatedAt = Date.now(); await L.putReq(r); return L.send(res, 200, { ok: true });
    }
    const ids = await L.db('LRANGE', 'reqs', 0, 499), items = [];
    for (const id of ids) { const r = await L.getReq(id); if (r && !r.hidden) items.push({ ...L.pub(r), name: r.name, dev: r.dev.slice(-4) }); }
    return L.send(res, 200, { ok: true, items });
  } catch (e) { return L.fail(res, e); }
};
