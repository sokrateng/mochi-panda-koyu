'use strict';
/* ============ İstek Kutusu: oyuncu istek yazar, yapımcı durumunu işaretler, "yapıldı" olunca animasyonlu kutlama ============ */
const Wish = (G.wish = { items: [], tab: 'new', cat: 'ozellik', emoji: '', draft: '', busy: false, loaded: false, unread: 0, queue: [], err: '' });
const WISH_CATS = { ozellik: '🎮 Özellik', kiyafet: '👗 Kıyafet', hayvan: '🐾 Hayvan / Dünya', hata: '🐞 Bir şey bozuk', diger: '💬 Başka' };
const WISH_EMOJI = ['😀', '🎮', '🌈', '🐾', '🚀', '🏰', '🎁', '✨'];
const WISH_ST = { new: { i: '📨', t: 'Gönderildi', s: 1 }, seen: { i: '👀', t: 'Yapımcı baktı', s: 2 }, doing: { i: '🛠️', t: 'Yapılıyor', s: 3 }, done: { i: '🎉', t: 'Yapıldı!', s: 4 }, later: { i: '💭', t: 'Şimdilik olmaz', s: 0 } };
const WISH_ERR = { link: 'Link, telefon ya da e-posta yazma 🙂', kaba: 'Lütfen kibar kelimeler kullan 💛', kisa: 'Biraz daha uzun yaz 🙂', limit: 'Bugünlük 5 isteğini yazdın, yarın tekrar yaz! 🌙', nodb: 'İstek kutusu henüz hazır değil, biraz sonra dene.', net: 'İnternete bağlanamadım, biraz sonra dene.', dev: 'Bir şeyler ters gitti, sayfayı yenile.', server: 'Bir şeyler ters gitti, biraz sonra dene.' };

Wish.dev = () => {
  if (!save.devId) { try { save.devId = crypto.randomUUID(); } catch (e) { save.devId = 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12) + 'abcdef'; } queueSave(); }
  return save.devId;
};
async function wishApi(path, opt) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 9000);
  try {
    const r = await fetch(path, Object.assign({ signal: ac.signal, headers: { 'Content-Type': 'application/json' } }, opt)); let j = {}; try { j = await r.json(); } catch (e) { /* boş yanıt */ }
    return { ok: !!j.ok, status: r.status, json: j };
  } catch (e) { return { ok: false, status: 0, json: { error: 'net' } }; } finally { clearTimeout(t); }
}
const wishAgo = (ts) => { const m = Math.floor((Date.now() - ts) / 60000); return m < 1 ? 'şimdi' : m < 60 ? `${m} dk önce` : m < 1440 ? `${Math.floor(m / 60)} saat önce` : m < 2880 ? 'dün' : `${Math.floor(m / 1440)} gün önce`; };
const wishKnown = () => (save.seen.wk && typeof save.seen.wk === 'object' ? save.seen.wk : (save.seen.wk = {}));

Wish.html = () => {
  const list = Wish.items, tabs = `<div class="tabs"><button class="tab ${Wish.tab === 'new' ? 'on' : ''}" data-act="wishtab" data-t="new">✍️ Yeni İstek</button><button class="tab ${Wish.tab === 'list' ? 'on' : ''}" data-act="wishtab" data-t="list">📋 İsteklerim${list.length ? ' (' + list.length + ')' : ''}</button></div>`;
  let body;
  if (Wish.tab === 'new') {
    body = `<p class="note">Oyunda olmasını istediğin bir şey var mı? Yaz, yapımcı okuyup yapmaya çalışsın!</p>
      <div class="wchips">${Object.entries(WISH_CATS).map(([k, v]) => `<button class="tab ${Wish.cat === k ? 'on' : ''}" data-act="wishcat" data-c="${k}">${v}</button>`).join('')}</div>
      <textarea id="wishText" maxlength="200" rows="4" placeholder="Örneğin: Bir ejderha evcil hayvanım olsun!">${esc(Wish.draft)}</textarea>
      <div class="wrow"><span id="wishCount" class="note">${Wish.draft.length}/200</span><span class="wemo">${WISH_EMOJI.map((e) => `<button class="${Wish.emoji === e ? 'on' : ''}" data-act="wishemoji" data-e="${e}" aria-label="${e}">${e}</button>`).join('')}</span></div>
      ${Wish.err ? `<p class="werr">${esc(Wish.err)}</p>` : ''}
      <button class="btn" data-act="wishsend" ${Wish.busy ? 'disabled' : ''}>${Wish.busy ? '⏳ Gönderiliyor…' : '📨 Gönder'}</button>`;
  } else if (!Wish.loaded) body = '<p class="note">⏳ İstekler yükleniyor…</p>';
  else if (!list.length) body = `${Wish.err ? `<p class="werr">${esc(Wish.err)}</p>` : ''}<p class="note">Henüz isteğin yok. "Yeni İstek" sekmesinden yazabilirsin!</p>`;
  else body = (Wish.err ? `<p class="werr">${esc(Wish.err)}</p>` : '') + list.map((r) => {
    const st = WISH_ST[r.status] || WISH_ST.new, steps = r.status === 'later' ? '' : `<div class="wsteps">${[1, 2, 3, 4].map((n) => `<i class="${st.s >= n ? 'on' : ''}"></i>`).join('')}</div>`;
    const fb = r.status === 'done' ? (r.fb ? `<div class="wfb">Beğenin: ${{ love: '😍', like: '👍', meh: '🤔' }[r.fb]}</div>` : `<div class="wfb">Beğendin mi? ${['love:😍', 'like:👍', 'meh:🤔'].map((x) => `<button data-act="wishfb" data-id="${r.id}" data-v="${x.split(':')[0]}">${x.split(':')[1]}</button>`).join('')}</div>`) : '';
    return `<div class="wcard st-${r.status}"><div class="whead"><b>#${r.devNo}</b><small>${esc(r.no)} • ${wishAgo(r.createdAt)} • ${esc(WISH_CATS[r.cat] || '')}</small></div>
      <p class="wtxt">${r.emoji ? esc(r.emoji) + ' ' : ''}${esc(r.text)}</p><div class="wst"><span class="wchip">${st.i} ${st.t}${r.status === 'done' && r.ver ? ' • Sürüm ' + esc(r.ver) : ''}</span>${steps}</div>
      ${r.note ? `<div class="wnote">💬 Yapımcı: ${esc(r.note)}</div>` : ''}${fb}</div>`;
  }).join('');
  return `<div class="panel wishpanel">${closeBtn}<h2>💡 İstekler</h2>${tabs}${body}<div class="admlink"><a href="/yonetim" target="_blank" rel="noopener">🔐 Yapımcı girişi</a></div></div>`;
};
Wish.render = () => { if (Scr.open && Scr.kind === 'wish') { const t = $('wishText'), keep = t ? t.selectionStart : 0; showScreen(Wish.html(), 'wish'); const n = $('wishText'); if (n && t) { n.focus(); n.setSelectionRange(keep, keep); } } };
Wish.open = (tab) => {
  if (tab) Wish.tab = tab; Wish.err = ''; showScreen(Wish.html(), 'wish'); Wish.unread = 0; Wish.badge();
  if (Wish.tab === 'list') Wish.load();
};
Wish.load = async () => {
  const r = await wishApi('/api/istek?dev=' + encodeURIComponent(Wish.dev())); Wish.loaded = true;
  if (r.ok) { Wish.items = r.json.items || []; Wish.err = ''; Wish.sync(false); } else Wish.err = WISH_ERR[r.json.error] || WISH_ERR.net;
  Wish.render();
};
Wish.send = async () => {
  if (Wish.busy) return; const text = Wish.draft.trim();
  if (text.length < 3) { Wish.err = WISH_ERR.kisa; Wish.render(); return; }
  Wish.busy = true; Wish.err = ''; Wish.render();
  const r = await wishApi('/api/istek', { method: 'POST', body: JSON.stringify({ dev: Wish.dev(), name: save.name, cat: Wish.cat, emoji: Wish.emoji, text }) });
  Wish.busy = false;
  if (!r.ok) { Wish.err = r.status === 429 ? WISH_ERR.limit : WISH_ERR[r.json.error] || WISH_ERR.net; Wish.render(); return; }
  const it = r.json.item; Wish.items.unshift(it); wishKnown()[it.id] = 'new'; save.seen.wishN = (save.seen.wishN || 0) + 1; queueSave();
  Wish.draft = ''; Wish.emoji = ''; Wish.tab = 'list'; Wish.loaded = true; Sfx.play('quest'); G.ui.toast(`📨 İsteğin gönderildi! (${it.no})`, 'gold'); Wish.render();
};
Wish.fb = async (id, v) => {
  const r = await wishApi('/api/istek', { method: 'POST', body: JSON.stringify({ dev: Wish.dev(), action: 'fb', id: +id, fb: v }) });
  if (!r.ok) { G.ui.toast('😕 Şimdi gönderemedim, sonra dene.'); return; }
  const it = Wish.items.find((x) => x.id === +id); if (it) it.fb = v; Sfx.play('pop'); G.ui.toast(v === 'love' ? '😍 Çok sevindim, teşekkürler!' : '💖 Teşekkürler!', 'gold');
  const d = $('wishDoneFb'); if (d) d.innerHTML = '<p class="sub">💖 Teşekkürler!</p>'; Wish.render();
};

/* Durum değişimlerini yakala: yapıldı -> kutlama, diğerleri -> bildirim */
Wish.sync = (notify) => {
  const k = wishKnown();
  Wish.items.forEach((r) => {
    const was = k[r.id]; if (was === r.status) return; k[r.id] = r.status;
    if (was === undefined && r.status === 'new') return;
    if (r.status === 'done') Wish.queue.push(r); else if (r.status !== 'new' && notify) { Wish.unread++; G.ui.toast(`${WISH_ST[r.status].i} ${r.no}: ${WISH_ST[r.status].t}`, 'gold'); }
  });
  queueSave(); Wish.badge();
};
Wish.badge = () => { const b = $('btnMenu'); if (b) b.classList.toggle('wishdot', Wish.unread > 0 || Wish.queue.length > 0); };
Wish.hasAny = () => (save.seen.wishN || 0) > 0 || Object.keys(wishKnown()).length > 0;
Wish.poll = async () => {
  if (!Wish.hasAny() || G.mode !== 'play' || document.visibilityState === 'hidden') return;
  const r = await wishApi('/api/istek?dev=' + encodeURIComponent(Wish.dev())); if (!r.ok) return;
  Wish.items = r.json.items || []; Wish.loaded = true; Wish.sync(true);
};

/* ---------- Kutlama ekranı ---------- */
Wish.celebrate = (r) => {
  const pool = Object.keys(FRIENDS).filter((f) => save.rescued[f] && ANIMALS[f]).concat(['minipanda']), who = pick(pool), f = FRIENDS[who] || { name: 'Mochi' };
  const conf = Array.from({ length: 34 }, (_, i) => `<i style="left:${(i * 29) % 100}%;background:${['#ff5f8d', '#ffd23f', '#5ec8ff', '#7ed957', '#b28bff', '#ff9a3d'][i % 6]};animation-delay:${(i % 9) * 0.18}s;animation-duration:${2.2 + (i % 5) * 0.4}s"></i>`).join('');
  showScreen(`<div class="panel wishdone"><div class="wconf">${conf}</div><div class="wface">${News.face(who)}</div><b class="wname">${esc(f.name)}</b>
    <h2>🎉 İsteğin yapıldı!</h2><p class="wq">“${r.emoji ? esc(r.emoji) + ' ' : ''}${esc(r.text)}”</p><p class="sub">${esc(r.no)}${r.ver ? ' • Sürüm ' + esc(r.ver) + ' ile geldi!' : ''}</p>
    ${r.note ? `<div class="wnote">💬 Yapımcı: ${esc(r.note)}</div>` : ''}
    <button class="btn" data-act="close">🎮 Hemen dene</button><div id="wishDoneFb" class="wfb">Beğendin mi? ${['love:😍', 'like:👍', 'meh:🤔'].map((x) => `<button data-act="wishfb" data-id="${r.id}" data-v="${x.split(':')[0]}">${x.split(':')[1]}</button>`).join('')}</div></div>`, 'wishdone');
  Sfx.play('rescue'); try { celebrate(P.pos.x, P.pos.y, P.pos.z, true, '🎉'); } catch (e) { /* sahne yoksa geç */ }
};

Ex.acts.wishopen = () => Wish.open('new');
Ex.acts.wishtab = (d) => { Wish.tab = d.t; Wish.err = ''; Wish.render(); if (d.t === 'list') { Wish.unread = 0; Wish.badge(); Wish.load(); } };
Ex.acts.wishcat = (d) => { Wish.cat = d.c; Wish.render(); };
Ex.acts.wishemoji = (d) => { Wish.emoji = Wish.emoji === d.e ? '' : d.e; Wish.render(); };
Ex.acts.wishsend = () => Wish.send();
Ex.acts.wishfb = (d) => Wish.fb(d.id, d.v);
addEventListener('input', (e) => { if (e.target && e.target.id === 'wishText') { Wish.draft = e.target.value; const c = $('wishCount'); if (c) c.textContent = Wish.draft.length + '/200'; } });
setInterval(() => Wish.poll(), 150000);
Ex.mods.push({
  update() {
    if (G.mode !== 'play') return;
    if (!Wish.first && G.time > 6) { Wish.first = true; Wish.poll(); }
    if (Wish.queue.length && !Scr.open) Wish.celebrate(Wish.queue.shift());
  },
});
