'use strict';
/* ============ Ev süsleri: duvar resimleri (bebeklik fotoğrafları vb.) ve merdiven korkulukları ============ */
const Gal = { cache: {}, KINDS: ['baby', 'party', 'bamboo', 'sleepy', 'swim'] };

/* küçük bir yavru yüzü çizer; fid 'mochi' ise panda, diğerleri ANIMALS tablosundaki renklerle */
const galHex = (n) => '#' + (n >>> 0).toString(16).padStart(6, '0');
Gal.spec = (fid) => {
  if (fid === 'mochi' || fid === 'minipanda' || !ANIMALS[fid]) return { panda: true, fur: '#ffffff', patch: fid === 'minipanda' ? '#7a4a5a' : '#2b2b33', ear: 'round', earIn: '#2b2b33', nose: '#222', name: fid === 'minipanda' ? FRIENDS.minipanda.name : 'Mochi' };
  const a = ANIMALS[fid];
  return { panda: false, fur: galHex(a.body), belly: galHex(a.belly || a.body), ear: a.ear, earIn: galHex(a.earIn || a.body), nose: galHex(a.nose || 0x222222), name: FRIENDS[fid] ? FRIENDS[fid].name : fid };
};

Gal.paint = (kind, fid) => {
  const sp = Gal.spec(fid), W = 256, H = 304, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const rr = (px, py, w, h, r) => { x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r); x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath(); };
  const bg = { baby: ['#ffe1ec', '#ffc2d8'], party: ['#fff3b0', '#ffd36b'], bamboo: ['#d8f5c8', '#9fdc8a'], sleepy: ['#d6dcff', '#a9b6f5'], swim: ['#c9f0ff', '#7fd0f5'] }[kind];
  /* çerçeve */
  rr(0, 0, W, H, 14); x.fillStyle = '#8b5a2b'; x.fill(); rr(6, 6, W - 12, H - 12, 10); x.fillStyle = '#c99a5c'; x.fill(); rr(14, 14, W - 28, H - 28, 6); x.fillStyle = '#fff6e3'; x.fill();
  /* resim alanı */
  x.save(); rr(24, 24, 208, 208, 4); x.clip(); const gr = x.createRadialGradient(128, 110, 20, 128, 130, 150); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); x.fillStyle = gr; x.fillRect(24, 24, 208, 208);
  const cx = 128, cy = 142, R = 58, fur = sp.fur, circ = (px, py, r, col) => { x.beginPath(); x.arc(px, py, r, 0, 6.2832); x.fillStyle = col; x.fill(); };
  if (kind === 'swim') { x.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(40 + i * 44, 226, 22, Math.PI, 0); x.fill(); } }
  if (kind === 'bamboo') { x.fillStyle = '#4f9a3c'; x.fillRect(196, 50, 14, 190); x.fillStyle = '#2f6a22'; for (let y = 70; y < 230; y += 36) x.fillRect(194, y, 18, 4); x.fillStyle = '#6cc04f'; x.beginPath(); x.ellipse(184, 88, 16, 6, -0.6, 0, 6.2832); x.ellipse(222, 130, 16, 6, 0.6, 0, 6.2832); x.fill(); }
  /* gövde */
  x.beginPath(); x.ellipse(cx, 226, 58, 40, 0, 0, 6.2832); x.fillStyle = kind === 'baby' ? '#ffffff' : sp.panda ? '#2b2b33' : fur; x.fill();
  if (kind === 'baby') { x.fillStyle = '#ffd1e0'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(86 + i * 17, 196, 6, 0, 6.2832); x.fill(); } }
  if (kind === 'swim') { x.lineWidth = 14; x.strokeStyle = '#ff8a3d'; x.beginPath(); x.ellipse(cx, 212, 66, 22, 0, 0, 6.2832); x.stroke(); x.lineWidth = 14; x.strokeStyle = '#fff'; x.setLineDash([22, 22]); x.beginPath(); x.ellipse(cx, 212, 66, 22, 0, 0, 6.2832); x.stroke(); x.setLineDash([]); }
  /* kulaklar */
  if (sp.ear === 'round') { circ(cx - 44, cy - 46, 20, sp.panda ? sp.patch : fur); circ(cx + 44, cy - 46, 20, sp.panda ? sp.patch : fur); if (!sp.panda) { circ(cx - 44, cy - 46, 11, sp.earIn); circ(cx + 44, cy - 46, 11, sp.earIn); } }
  else if (sp.ear === 'long') { [-1, 1].forEach((k) => { x.beginPath(); x.ellipse(cx + k * 30, cy - 78, 14, 42, k * 0.15, 0, 6.2832); x.fillStyle = fur; x.fill(); x.beginPath(); x.ellipse(cx + k * 30, cy - 76, 7, 30, k * 0.15, 0, 6.2832); x.fillStyle = sp.earIn; x.fill(); }); }
  else if (sp.ear === 'point') { [-1, 1].forEach((k) => { x.beginPath(); x.moveTo(cx + k * 18, cy - 50); x.lineTo(cx + k * 58, cy - 54); x.lineTo(cx + k * 50, cy - 98); x.closePath(); x.fillStyle = fur; x.fill(); x.beginPath(); x.moveTo(cx + k * 28, cy - 54); x.lineTo(cx + k * 50, cy - 56); x.lineTo(cx + k * 47, cy - 82); x.closePath(); x.fillStyle = sp.earIn; x.fill(); }); }
  /* kafa */
  circ(cx, cy, R, fur);
  if (!sp.panda && sp.ear === 'none') { circ(cx, cy - 6, R - 6, '#9ad66f'); x.beginPath(); x.arc(cx, cy - 18, R + 2, Math.PI * 1.1, Math.PI * 1.9); x.fillStyle = '#3f9b4a'; x.fill(); }
  if (sp.panda) { [-1, 1].forEach((k) => { x.save(); x.translate(cx + k * 22, cy + 2); x.rotate(k * 0.5); x.beginPath(); x.ellipse(0, 0, 14, 19, 0, 0, 6.2832); x.fillStyle = sp.patch; x.fill(); x.restore(); }); }
  else { x.beginPath(); x.ellipse(cx, cy + 20, 26, 18, 0, 0, 6.2832); x.fillStyle = sp.belly; x.fill(); }
  const sleepy = kind === 'sleepy';
  [-1, 1].forEach((k) => { const ex = cx + k * 22, ey = cy + 2; if (sleepy) { x.lineWidth = 3.5; x.strokeStyle = sp.panda ? '#fff' : '#2b2023'; x.beginPath(); x.arc(ex, ey, 7, 0.15, Math.PI - 0.15); x.stroke(); } else { circ(ex, ey, 8, sp.panda ? '#fff' : '#2b2023'); circ(ex, ey + 1, 5, '#2b2023'); circ(ex - 2, ey - 2, 2.2, '#fff'); } });
  x.beginPath(); x.ellipse(cx, cy + 20, 9, 6, 0, 0, 6.2832); x.fillStyle = sp.panda ? '#222' : sp.nose; x.fill();
  x.lineWidth = 2.5; x.strokeStyle = '#3a2a1a'; x.beginPath(); x.arc(cx - 6, cy + 28, 6, 0.1, Math.PI * 0.85); x.arc(cx + 6, cy + 28, 6, Math.PI * 0.15, Math.PI * 0.9); x.stroke();
  circ(cx - 38, cy + 24, 9, 'rgba(255,120,150,.45)'); circ(cx + 38, cy + 24, 9, 'rgba(255,120,150,.45)');
  /* konuya göre aksesuar */
  let cap = '';
  if (kind === 'baby') { x.beginPath(); x.arc(cx, cy - 2, R + 3, Math.PI * 1.04, Math.PI * 1.96); x.closePath(); x.fillStyle = '#ffd1e0'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 3; x.setLineDash([5, 5]); x.beginPath(); x.arc(cx, cy - 2, R - 4, Math.PI * 1.08, Math.PI * 1.92); x.stroke(); x.setLineDash([]); circ(cx, cy + 48, 9, '#7fd8ff'); circ(cx, cy + 48, 4.5, '#fff'); cap = `Bebek ${sp.name}`; }
  if (kind === 'party') { x.beginPath(); x.moveTo(cx - 24, cy - 48); x.lineTo(cx + 24, cy - 48); x.lineTo(cx, cy - 112); x.closePath(); x.fillStyle = '#ff5c8a'; x.fill(); x.fillStyle = '#ffd23f'; x.fillRect(cx - 18, cy - 70, 36, 7); x.fillRect(cx - 10, cy - 90, 20, 6); circ(cx, cy - 113, 7, '#7fd8ff'); [[50, 60, '#ff5c8a'], [210, 70, '#4aa8ff'], [60, 190, '#ffd23f'], [200, 180, '#4cc76a'], [40, 120, '#a56bff'], [216, 110, '#ff8a3d']].forEach(([px, py, col]) => circ(px, py, 5, col)); cap = '1. yaş günü!'; }
  if (kind === 'bamboo') cap = 'Bambu keyfi';
  if (kind === 'sleepy') { x.beginPath(); x.moveTo(cx - 34, cy - 46); x.quadraticCurveTo(cx, cy - 98, cx + 34, cy - 46); x.closePath(); x.fillStyle = '#5b7cff'; x.fill(); circ(cx + 40, cy - 82, 8, '#fff'); x.fillStyle = '#3a4aa8'; x.font = '900 30px sans-serif'; x.fillText('Z', 186, 70); x.font = '900 22px sans-serif'; x.fillText('z', 208, 48); cap = 'Uykucu bebek'; }
  if (kind === 'swim') cap = 'İlk yüzme';
  x.restore();
  /* alt yazı */
  x.fillStyle = '#5a3a1a'; x.textAlign = 'center'; x.textBaseline = 'middle'; let fs = 24; x.font = `900 ${fs}px Fredoka, "Baloo 2", system-ui, sans-serif`; const txt = cap || sp.name; while (x.measureText(txt).width > 196 && fs > 12) { fs -= 2; x.font = `900 ${fs}px Fredoka, "Baloo 2", system-ui, sans-serif`; }
  x.fillText(txt, W / 2, 262);
  const tex = new T.CanvasTexture(c); if (typeof renderer !== 'undefined' && renderer.outputEncoding === T.sRGBEncoding) tex.encoding = T.sRGBEncoding; tex.anisotropy = 4; return tex;
};

Gal.mat = (kind, fid) => { const k = kind + '|' + fid; return Gal.cache[k] || (Gal.cache[k] = new T.MeshLambertMaterial({ map: Gal.paint(kind, fid) })); };
Gal.geo = null;

/* duvara bir resim as: (x,y,z) duvar yüzeyinde, rot = bakış yönü (Y dönüşü) */
Gal.hang = (g, x, y, z, rot, kind, fid, w = 3) => {
  Gal.geo = Gal.geo || new T.PlaneGeometry(1, 304 / 256); const m = new T.Mesh(Gal.geo, Gal.mat(kind, fid)); m.scale.set(w, w, 1); m.position.set(x, y, z); m.rotation.y = rot; g.add(m); return m;
};

/* bir katın duvarlarına resimler: batı duvarı (n adet) ve kuzey/güney duvarları (m adet) */
Gal.floor = (g, o) => {
  const { hx, hz, y0, inset, fid, f = 0, west = [-8, 0, 8], ns = [-9, 9] } = o, cy = y0 + 7.6, K = Gal.KINDS;
  west.forEach((z, i) => Gal.hang(g, -hx + inset, cy, z, Math.PI / 2, K[(f + i) % K.length], fid));
  ns.forEach((px, i) => { Gal.hang(g, px, cy, -hz + inset, 0, K[(f + i + 1) % K.length], fid); Gal.hang(g, px, cy, hz - inset, Math.PI, K[(f + i + 3) % K.length], fid); });
};

/* ---------- Merdiven korkulukları ---------- */
Gal.rail = (g, o) => {
  const { north, base, top, HX0, HX1, HL, Z0, Z1, rise, run, N, cb } = o, wood = hm(0xb98550), dark = hm(0x7a4a22), zs = north ? -1 : 1, zr = zs * (Z0 + 0.1), hh = 1.0;
  const bx = (m, px, py, pz, sx, sy, sz) => { const b = mesh(BOX(), m, px, py, pz); b.scale.set(sx, sy, sz); b.castShadow = true; g.add(b); return b; };
  const last = N - 3;
  for (let i = 0; i <= last; i += 3) { const px = HX0 + (i + 0.5) * run, py = base + (i + 1) * rise; bx(dark, px, py + hh / 2, zr, 0.13, hh, 0.13); }
  const xa = HX0 + 0.5 * run, ya = base + rise + hh, xb = HX0 + (last + 0.5) * run, yb = base + (last + 1) * rise + hh, len = Math.hypot(xb - xa, yb - ya);
  const hr = bx(wood, (xa + xb) / 2, (ya + yb) / 2, zr, len, 0.14, 0.16); hr.rotation.z = Math.atan2(yb - ya, xb - xa);
  for (let i = 0; i <= last; i++) cb(HX0 + (i + 0.5) * run, zr, run, 0.2, base - 0.2, base + (i + 1) * rise + hh + 0.2);
  /* üst kattaki merdiven boşluğunun açık kenarları: kat seviyesinde düz korkuluk */
  const ze = zs * (Z0 - 0.1), flat = (px, pz, sx, sz) => { bx(wood, px, top + hh, pz, sx, 0.14, sz); cb(px, pz, sx, sz, top - 0.4, top + hh + 0.2); };
  flat((HL + HX0) / 2, ze, HX0 - HL, 0.16); bx(dark, HL + 0.1, top + hh / 2, ze, 0.13, hh, 0.13); bx(dark, HX0, top + hh / 2, ze, 0.13, hh, 0.13);
  flat(HL + 0.1, zs * (Z0 + Z1) / 2, 0.16, Z1 - Z0 + 0.0); bx(dark, HL + 0.1, top + hh / 2, zs * (Z1 - 0.05), 0.13, hh, 0.13);
};
