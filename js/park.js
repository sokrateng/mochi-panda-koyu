'use strict';
/* ============ Oyun Parkı: Panda Köyü'nün doğu yarısı. Trambolin, kaydırak, zip-line, salıncak, atlıkarınca, dönme dolap, parkur ============ */
const Park = (G.park = { ride: null, ang: 0, fw: 0, pads: [], swings: [], wheel: null, disc: null, built: false });
const PK = {
  gate: { x: 52, z: 10 },
  tramp: { x: 100, z: 78 }, mega: { x: 62, z: -62 }, slide: { x: 100, z: -80 }, zipA: { x: 175, z: -10 }, zipB: { x: 175, z: 112 },
  swing: { x: 222, z: 52 }, merry: { x: 222, z: -22 }, wheel: { x: 212, z: 128 }, parkour: { x: 125, z: -170 }, ball: { x: 70, z: 48 },
};
Park.flats = () => [[PK.gate.x + 10, PK.gate.z, 14, 24, 0], [PK.tramp.x, PK.tramp.z, 28, 40, 0], [PK.mega.x, PK.mega.z, 16, 26, 0], [PK.slide.x, PK.slide.z - 10, 34, 46, 0], [PK.zipA.x, PK.zipA.z + 12, 22, 34, 0], [PK.zipB.x, PK.zipB.z, 14, 24, 0],
  [PK.swing.x, PK.swing.z, 24, 34, 0], [PK.merry.x, PK.merry.z, 18, 28, 0], [PK.wheel.x, PK.wheel.z, 30, 42, 0], [PK.parkour.x, PK.parkour.z, 24, 36, 0], [PK.ball.x, PK.ball.z, 12, 20, 0]];
Park.paths = () => [[[PK.gate.x, PK.gate.z], [PK.tramp.x, PK.tramp.z]], [[PK.gate.x, PK.gate.z], [PK.mega.x, PK.mega.z]], [[PK.gate.x, PK.gate.z], [PK.slide.x, PK.slide.z]], [[PK.tramp.x, PK.tramp.z], [PK.swing.x, PK.swing.z]],
  [[PK.slide.x, PK.slide.z], [PK.merry.x, PK.merry.z]], [[PK.swing.x, PK.swing.z], [PK.wheel.x, PK.wheel.z]], [[PK.slide.x, PK.slide.z], [PK.parkour.x, PK.parkour.z]], [[PK.gate.x, PK.gate.z], [PK.ball.x, PK.ball.z]], [[PK.tramp.x, PK.tramp.z], [PK.zipA.x, PK.zipA.z]], [[PK.zipA.x, PK.zipA.z], [PK.zipB.x, PK.zipB.z]]];
const PKC = [0xff5f8d, 0xffd23f, 0x5ec8ff, 0x7ed957, 0xb28bff, 0xff9a3d];

/* ---------- Gezi motoru: oyuncuyu bir yol boyunca taşır ---------- */
Park.start = (r) => {
  if (Park.ride || Ex.seat || G.mode !== 'play') return;
  if (P.vehicle) G.selectVehicle(P.vehicle); P.fly = false; P.vel.set(0, 0, 0); P.rolling = 0; Park.ride = Object.assign({ t: 0 }, r); Sfx.play('dash'); if (r.toast) G.ui.toast(r.toast);
};
Park.end = (out) => {
  const r = Park.ride; if (!r) return; Park.ride = null; const o = out || r.out || { x: 0, y: 0, z: 0 }; P.vel.set(o.x, o.y, o.z); P.onGround = false; P.jumps = 0; P.inv = Math.max(P.inv, 0.3);
};
Park.hold = (dt) => {
  const r = Park.ride; if (!r) return false; r.t += dt;
  const pt = r.at(r.t, Math.min(1, r.t / r.dur));
  P.pos.set(pt.x, pt.y, pt.z); P.vel.set(0, 0, 0); P.onGround = false; if (pt.yaw !== undefined) P.yaw = pt.yaw;
  if (r.t >= r.dur) { Park.end(); return false; }
  if (r.t > 1.2 && (P.jumpHeld || Input.jumpTouch) && !r.noJump) { Park.end({ x: Math.sin(P.yaw) * 6, y: 8, z: Math.cos(P.yaw) * 6 }); return false; }
  return true;
};
Park.visual = (m) => {
  const u = m.userData; if (!Park.ride) { if (Park.posed) { Park.posed = false; } return; }
  Park.posed = true; if (u.armL) { u.armL.rotation.z = -2.4 + Math.sin(G.time * 9) * 0.15; u.armR.rotation.z = 2.4 - Math.sin(G.time * 9) * 0.15; u.legL.rotation.x = -0.4; u.legR.rotation.x = 0.4; }
};

/* ---------- Yapı taşları ---------- */
const pkBox = (w, g, c, x, y, z, sx, sy, sz) => { const b = mesh(BOX(), M(c), x, y, z); b.scale.set(sx, sy, sz); b.castShadow = true; g.add(b); return b; };
function pkStairs(w, x0, z0, dirZ, n, rise, depth, width, type = 'wood') {
  for (let i = 0; i < n; i++) solid(w, x0, (i + 1) * rise, z0 + dirZ * (i * depth + depth / 2), width, depth, { h: (i + 1) * rise, type });
}
function pkSign(w, x, z, text) { addSign(w, x, gy(w, x, z), z, text); }

Park.build = (w) => {
  Park.pads = []; Park.swings = []; Park.wheel = null; Park.disc = null; Park.ride = null;
  const G0 = PK.gate, g0 = new T.Group(); g0.position.set(G0.x, gy(w, G0.x, G0.z), G0.z); w.group.add(g0);
  /* giriş kapısı */
  [-8, 8].forEach((dz) => { pkBox(w, g0, 0xff5f8d, 0, 5, dz, 1.2, 10, 1.2); g0.add(mesh(geo('sph', 1.0, 10, 8), M(0xffd23f), 0, 10.4, dz)); });
  pkBox(w, g0, 0x5ec8ff, 0, 9.6, 0, 1.4, 1.6, 18); [0, 1, 2, 3, 4].forEach((i) => g0.add(mesh(geo('sph', 0.8, 8, 6), M(PKC[i]), 0, 11.1, -6 + i * 3)));
  pkSign(w, G0.x + 4, G0.z + 11, '🎡 OYUN PARKI! Trambolin, kaydırak, zip-line, salıncak, atlıkarınca ve dönme dolap seni bekliyor. Zıpla, kay, uç!');
  /* ---- trambolin alanı ---- */
  const T0 = PK.tramp; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) Park.pad(w, T0.x + i * 12, T0.z + j * 12, 4.2, 28 + (i + j + 2) * 2, PKC[(i + 1 + (j + 1) * 3) % 6]);
  pkSign(w, T0.x, T0.z + 22, '🤸 Trambolin Alanı! Üstüne çık, sek sek zıpla. Ortadakiler en yükseğe fırlatır!');
  Park.pad(w, PK.mega.x, PK.mega.z, 10, 46, 0xff5f8d); pkSign(w, PK.mega.x, PK.mega.z + 14, '🚀 Mega Trambolin! Çok yükseğe fırlarsın, havada uçmayı dene (F).');
  /* ---- kaydıraklar ---- */
  const S0 = PK.slide, topY = 12, plz = S0.z + 14;
  const sg = new T.Group(); w.group.add(sg);
  pkStairs(w, S0.x, S0.z - 40, 1, 24, 0.5, 1.2, 4, 'wood');
  solid(w, S0.x, topY, S0.z - 6, 26, 10, { h: topY, type: 'wood', color: 0xb98550 });
  [-11, -3.5, 4, 11].forEach((dx) => { pkBox(w, sg, 0x7a4a22, S0.x + dx - 0.2, topY + 2.2, S0.z - 11, 0.4, 4.4, 0.4); });
  pkBox(w, sg, 0xff5f8d, S0.x, topY + 4.6, S0.z - 11, 27, 0.6, 1.2);
  [[-8, 0xff5f8d], [0, 0x5ec8ff], [8, 0xffd23f]].forEach(([dx, col], i) => {
    const x = S0.x + dx, z0 = S0.z - 2, z1 = S0.z + 48, L = Math.hypot(z1 - z0, topY - 0.4), ang = Math.atan2(topY - 0.4, z1 - z0);
    const sl = new T.Group(); sl.position.set(x, (topY + 0.4) / 2 - 0.2, (z0 + z1) / 2); sl.rotation.x = ang; w.group.add(sl);
    pkBox(w, sl, col, 0, 0, 0, 5, 0.4, L); [-2.6, 2.6].forEach((sx) => pkBox(w, sl, 0xffffff, sx, 0.5, 0, 0.3, 0.9, L));
    w.interacts.push({ x, z: S0.z - 4, r: 3.4, y: topY, label: '🛝 Kay!', fn: () => Park.start({ dur: 3.6, toast: '🛝 Weeee!', at: (t, k) => { const e = k * k * (1.4 - 0.4 * k); return { x, y: topY + 0.4 - (topY - 0.4) * e, z: z0 + (z1 - z0) * e, yaw: 0 }; }, out: { x: 0, y: 2, z: 13 } }) });
  });
  pkSign(w, S0.x - 8, S0.z - 42, '🛝 Dev Kaydıraklar! Merdivenden yukarı çık, kaydırağın başında E\'ye bas.');
  /* ---- zip-line ---- */
  const ZA = PK.zipA, ZB = PK.zipB, ztop = 16, zend = 5;
  pkStairs(w, ZA.x, ZA.z - 34, 1, 32, 0.5, 1.0, 4, 'wood'); solid(w, ZA.x, ztop, ZA.z + 3, 8, 8, { h: ztop, type: 'wood', color: 0xb98550 }); solid(w, ZB.x, zend, ZB.z, 10, 10, { h: zend, type: 'wood', color: 0xb98550 });
  { const dz = ZB.z - ZA.z, dy = zend - ztop, L = Math.hypot(dz, dy), rope = mesh(geo('cyl', 0.08, 0.08, L, 6), M(0x2b2b33), ZA.x, (ztop + zend) / 2 + 2.6, (ZA.z + ZB.z) / 2); rope.rotation.x = Math.atan2(dz, dy); w.group.add(rope); }
  w.interacts.push({ x: ZA.x, z: ZA.z + 5, r: 5, y: ztop, label: '🧗 Zip-line ile süzül!', fn: () => Park.start({ dur: 7, toast: '🧗 Süzülüyorsun!', at: (t, k) => ({ x: ZA.x, y: ztop + 0.3 - (ztop - zend) * k - Math.sin(k * 3.14) * 1.2, z: ZA.z + 4 + (ZB.z - ZA.z - 4) * k, yaw: 0 }), out: { x: 0, y: 3, z: 6 } }) });
  pkSign(w, ZA.x - 6, ZA.z - 36, '🧗 Zip-line! Merdivenden kulenin tepesine çık, E ile süzül. Yolda zıpla (Boşluk) = bırak.');
  /* ---- salıncaklar ---- */
  const SW = PK.swing;
  for (let i = 0; i < 3; i++) {
    const fx = SW.x, fz = SW.z + (i - 1) * 22, g = new T.Group(); g.position.set(fx, gy(w, fx, fz), fz); w.group.add(g);
    [-1, 1].forEach((s) => { const leg = pkBox(w, g, 0x7a4a22, 0, 3.6, s * 6, 0.5, 8, 0.5); leg.rotation.x = 0; pkBox(w, g, 0x7a4a22, 0, 3.6, s * 6 + s * 2.4, 0.5, 8, 0.5).rotation.x = s * 0.35; });
    pkBox(w, g, PKC[i], 0, 7.2, 0, 0.7, 0.7, 14);
    const seat = new T.Group(); seat.position.set(0, 2.2, 0); g.add(seat); pkBox(w, seat, 0xffd23f, 0, 0, 0, 1.8, 0.2, 2.4); [-1, 1].forEach((s) => pkBox(w, seat, 0x2b2b33, s * 0.8, 2.4, 0, 0.06, 5.0, 0.06));
    Park.swings.push({ seat, x: fx, y: gy(w, fx, fz), z: fz, g });
    w.interacts.push({ x: fx, z: fz, r: 4, label: '🪢 Salıncağa bin!', fn: () => Park.start({ dur: 16, toast: '🪢 Salın! Bırakmak için zıpla.', at: (t) => { const th = 1.15 * Math.sin(2.1 * t) * Math.min(1, t / 1.5), L = 5.2; return { x: fx + L * Math.sin(th), y: gy(w, fx, fz) + 7.2 - L * Math.cos(th) - 0.6, z: fz, yaw: th > 0 ? Math.PI / 2 : -Math.PI / 2 }; }, out: { x: 8, y: 7, z: 0 } }) });
  }
  pkSign(w, SW.x + 8, SW.z - 28, '🪢 Salıncaklar! Biniş için E, yüksekte zıplayıp havaya uç.');
  /* ---- atlıkarınca ---- */
  const M0 = PK.merry, mg = new T.Group(); mg.position.set(M0.x, gy(w, M0.x, M0.z), M0.z); w.group.add(mg);
  const disc = new T.Group(); mg.add(disc); Park.disc = disc; Park.discPos = { x: M0.x, z: M0.z, y: gy(w, M0.x, M0.z) };
  const dsk = mesh(geo('cyl', 7, 7, 0.5, 28), M(0xffd23f), 0, 0.5, 0); dsk.receiveShadow = true; disc.add(dsk); disc.add(mesh(geo('cyl', 6, 6, 0.55, 28), M(0xff5f8d), 0, 0.52, 0));
  disc.add(mesh(geo('cyl', 0.5, 0.5, 6, 10), M(0xffffff), 0, 3.4, 0)); disc.add(mesh(geo('cone', 7.4, 2.4, 20), M(0x5ec8ff), 0, 6.8, 0));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283, hz = new T.Group(); hz.position.set(Math.cos(a) * 4.6, 0, Math.sin(a) * 4.6); disc.add(hz); hz.add(mesh(geo('cyl', 0.07, 0.07, 5, 5), M(0xffffff), 0, 3, 0)); hz.add(mesh(geo('sph', 0.8, 8, 6), M(PKC[i]), 0, 1.6, 0)); }
  w.interacts.push({ x: M0.x, z: M0.z, r: 8, label: '🎠 Atlıkarıncaya bin!', fn: () => {
    const th = Park.ang, ox = P.pos.x - M0.x, oz = P.pos.z - M0.z, lx0 = ox * Math.cos(th) - oz * Math.sin(th), lz0 = ox * Math.sin(th) + oz * Math.cos(th), rr = Math.min(5.5, Math.max(2, Math.hypot(lx0, lz0))), a0 = Math.atan2(lz0, lx0), lx = Math.cos(a0) * rr, lz = Math.sin(a0) * rr;
    Park.start({ dur: 16, toast: '🎠 Dön dön dön! Bırakmak için zıpla.', at: () => { const t2 = Park.ang; return { x: M0.x + lx * Math.cos(t2) + lz * Math.sin(t2), y: Park.discPos.y + 1.0, z: M0.z - lx * Math.sin(t2) + lz * Math.cos(t2), yaw: Park.ang }; }, out: { x: 4, y: 5, z: 4 } }); } });
  pkSign(w, M0.x + 10, M0.z + 10, '🎠 Atlıkarınca! Üstüne çık ve dön.');
  /* ---- dönme dolap ---- */
  const FW = PK.wheel, R = 22, HY = 26, wg = new T.Group(); wg.position.set(FW.x, gy(w, FW.x, FW.z), FW.z); w.group.add(wg);
  [-5, 5].forEach((dx) => { const ll = new T.Group(); ll.position.set(dx, 0, 0); wg.add(ll); const a = pkBox(w, ll, 0x7a4a22, 0, HY / 2, 6, 1, HY + 1, 1); a.rotation.x = -0.25; const b = pkBox(w, ll, 0x7a4a22, 0, HY / 2, -6, 1, HY + 1, 1); b.rotation.x = 0.25; });
  const rot = new T.Group(); rot.position.set(0, HY, 0); wg.add(rot); Park.wheel = { rot, cabins: [], x: FW.x, y: gy(w, FW.x, FW.z), z: FW.z, R, HY };
  for (let k = 0; k < 2; k++) { const ring = mesh(geo('tor', R, 0.35, 8, 40), M(k ? 0xff5f8d : 0x5ec8ff), k ? 4.2 : -4.2, 0, 0); ring.rotation.y = Math.PI / 2; rot.add(ring); }
  for (let k = 0; k < 8; k++) { const sp = pkBox(w, rot, 0xffffff, 0, 0, 0, 0.3, 0.3, R * 2); sp.rotation.x = (k / 8) * Math.PI; sp.position.set(0, 0, 0); sp.scale.set(0.3, R * 2, 0.3); sp.rotation.x = (k / 8) * Math.PI; }
  rot.add(mesh(geo('sph', 1.8, 10, 8), M(0xffd23f), 0, 0, 0));
  for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283, cb = new T.Group(); cb.position.set(0, R * Math.cos(a), R * Math.sin(a)); rot.add(cb); const body = pkBox(w, cb, PKC[k % 6], 0, -1.6, 0, 4.6, 2.2, 3.2); cb.add(mesh(geo('cone', 2.7, 1.4, 4), M(0xffffff), 0, -0.1, 0)); pkBox(w, cb, 0x2b2b33, 0, -0.4, 0, 0.1, 1.2, 0.1); void body; Park.wheel.cabins.push({ cb, a }); }
  Park.wheel.pos = (k) => { const th = Park.fw + (k / 12) * 6.283; return { x: Park.wheel.x, y: Park.wheel.y + HY + R * Math.cos(th), z: Park.wheel.z + R * Math.sin(th) }; };
  w.interacts.push({ x: FW.x, z: FW.z, r: 7, label: '🎡 Dönme Dolaba bin!', fn: () => {
    let best = 0, bd = 1e9; for (let k = 0; k < 12; k++) { const q = Park.wheel.pos(k); if (q.y < bd) { bd = q.y; best = k; } }
    Park.start({ dur: 29, toast: '🎡 Manzaranın tadını çıkar!', noJump: false, at: () => { const q = Park.wheel.pos(best); return { x: q.x, y: q.y - 2.6, z: q.z, yaw: 0 }; }, out: { x: 0, y: 1, z: 0 } }); } });
  pkSign(w, FW.x - 10, FW.z - 14, '🎡 Dönme Dolap! Alt kabine bin, bir tur dön, çok yükseklerden köyü gör.');
  /* ---- parkur kulesi ---- */
  const PQ = PK.parkour; let py = 1.5;
  for (let i = 0; i < 30; i++) { const a = i * 0.58, rr = 15, x = PQ.x + Math.cos(a) * rr, z = PQ.z + Math.sin(a) * rr; py += 1.35; solid(w, x, py, z, 5, 5, { h: py, type: i % 3 === 0 ? 'stone' : i % 3 === 1 ? 'wood' : 'sand' }); if (i % 3 === 2) addCoin(w, x, py + 1.6, z); }
  { const a = 30 * 0.58, x = PQ.x + Math.cos(a) * 15, z = PQ.z + Math.sin(a) * 15; addChest(w, 'park1', x, py + 1.35 * 0, z); addCoin(w, x, py + 2.5, z, true); }
  pkSign(w, PQ.x, PQ.z + 24, '🧗 Parkur Kulesi! Basamak basamak zıpla, tepede sandık var. (Çift zıplama, halı ve uçak yardımcı olur!)');
  /* ---- top havuzu ---- */
  const B0 = PK.ball; pkBox(w, w.group, 0xff9a3d, B0.x, gy(w, B0.x, B0.z) + 0.6, B0.z - 7.5, 15, 1.2, 0.5); pkBox(w, w.group, 0xff9a3d, B0.x, gy(w, B0.x, B0.z) + 0.6, B0.z + 7.5, 15, 1.2, 0.5); pkBox(w, w.group, 0xff9a3d, B0.x - 7.5, gy(w, B0.x, B0.z) + 0.6, B0.z, 0.5, 1.2, 15); pkBox(w, w.group, 0xff9a3d, B0.x + 7.5, gy(w, B0.x, B0.z) + 0.6, B0.z, 0.5, 1.2, 15);
  for (let i = 0; i < 60; i++) { const x = B0.x + (Math.random() - 0.5) * 13, z = B0.z + (Math.random() - 0.5) * 13; w.group.add(mesh(geo('sph', 0.7, 8, 6), M(PKC[i % 6]), x, gy(w, x, z) + 0.7, z)); }
  Park.pad(w, B0.x, B0.z, 5.5, 34, 0xffffff, true); pkSign(w, B0.x, B0.z + 11, '⚽ Top Havuzu! İçine atla, zıpla zıpla.');
  /* jeton izleri */
  Park.paths().forEach((p) => coinsAlong(w, p, 7));
  w.fhouses = w.fhouses || []; Park.built = true;
};
Park.pad = (w, x, z, r, v, col, hidden) => {
  const y = gy(w, x, z), g = new T.Group(); g.position.set(x, y, z); w.group.add(g);
  if (!hidden) { g.add(mesh(geo('cyl', r + 0.3, r + 0.3, 0.7, 24), M(0x2b2b33), 0, 0.35, 0)); const top = mesh(geo('cyl', r, r, 0.25, 24), M(col, { roughness: 0.4 }), 0, 0.8, 0); g.add(top); g.userData.top = top; [0, 1, 2, 3].forEach((i) => g.add(mesh(geo('cyl', 0.12, 0.12, 0.7, 6), M(0xcfd3dc), Math.cos(i * 1.57) * (r + 0.2), 0.3, Math.sin(i * 1.57) * (r + 0.2)))); }
  Park.pads.push({ x, z, y, r, v, g, sq: 0 });
};

/* ---------- Güncelleme: trambolinler, dönen eşyalar ---------- */
Park.update = (dt) => {
  const w = G.world; if (!w || w.id !== 'village' || !Park.built) return;
  Park.ang += dt * 1.1; Park.fw += dt * 0.22;
  if (Park.disc) Park.disc.rotation.y = Park.ang;
  if (Park.wheel) { Park.wheel.rot.rotation.x = Park.fw; Park.wheel.cabins.forEach((c) => { c.cb.rotation.x = -Park.fw; }); }
  Park.swings.forEach((s, i) => { s.seat.rotation.z = 0; s.seat.rotation.x = Math.sin(G.time * 1.6 + i * 2) * 0.25; });
  const k = Math.max(1, charSize());
  for (const p of Park.pads) {
    if (p.sq > 0) { p.sq -= dt * 3; if (p.g.userData.top) p.g.userData.top.scale.y = 1 - Math.max(0, p.sq) * 0.7; }
    if (Park.ride) continue;
    if (Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < p.r + 0.3 * k && P.pos.y <= p.y + 1.0 * k && P.vel.y <= 2) {
      P.vel.y = p.v * Math.sqrt(k); P.onGround = false; P.jumps = 1; p.sq = 1; Sfx.play('jump2'); FX.burst(P.pos.x, p.y + 0.8, P.pos.z, [0xffffff, 0xffd23f], 8, 3, 0.25, 0.5, 2, 0.6);
      if (p.v > 40 && !P.fly) G.ui.toast('🚀 Hoop! Havada uçmak için F\'ye bas.');
    }
  }
};
Ex.mods.push({
  onWorld(w) { Park.built = false; Park.ride = null; if (w.id === 'village') Park.build(w); },
  hold: (dt) => Park.hold(dt), visual: (m) => Park.visual(m), update: (dt) => Park.update(dt),
});
