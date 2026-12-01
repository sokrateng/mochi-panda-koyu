'use strict';
/* ============ Yenilikler: sadece yeni bir sürümde, Hira'ya bir kez gösterilir ============ */
/* Yeni sürüm çıkarken: sadece NEWS'in başına yeni bir kayıt ekle (ver değişince mesaj yeniden görünür). */
const NEWS = [
  {
    ver: '1.6', title: 'Axolotl Geldi!',
    hello: 'Merhaba Hira! 🐼 İstek kutusuna gelen ilk isteğin yapıldı:',
    items: [
      { who: 'axolotl', t: 'Selam! Ben Axo, bir axolotlum! 🦎 Deniz Adaları\'nın ortasındaki adada kafeste bekliyorum. Beni kurtar!' },
      { who: 'kedi', t: 'Miyav! Hem suda hem karada gezebilir. Pembe solungaçlarına bak, çok tatlı! 💗' },
      { who: 'tilki', t: 'Sen de bir istek yaz, belki bir sonraki yeni arkadaş senin hayalin olur! 💡' },
    ],
    bye: 'Hayal et, yaz, oyunda gör! 🌈',
  },
  {
    ver: '1.5', title: 'İstek Kutusu!',
    hello: 'Merhaba Hira! 🐼 Artık oyunda olmasını istediklerini bize yazabilirsin:',
    items: [
      { who: 'kedi', t: 'Miyav! ☰ menüsünde yeni bir 💡 İstekler düğmesi var. Oyuna eklenmesini istediğin her şeyi yaz!' },
      { who: 'tilki', t: 'Yazdığın her isteğin bir numarası olur. Yapımcı baktı mı, yapıyor mu, hepsini oradan görürsün. 👀🛠️' },
      { who: 'tavsan', t: 'İsteğin yapılınca ekranda kocaman bir kutlama çıkar! Beğendiysen 😍 diyebilirsin. 🎉' },
    ],
    bye: 'Hayal et, yaz, oyunda gör! 🌈',
  },
  {
    ver: '1.4', title: 'Dev Evler ve Oyun Parkı!',
    hello: 'Merhaba Hira! 🐼 Mochi\'nin köyünde yepyeni şeyler var:',
    items: [
      { who: 'kedi', t: 'Miyav! Evler artık dev gibi geniş ve tam 10 katlı! Merdivenlerle en tepeye çık, manzara harika. 🏙️' },
      { who: 'tilki', t: 'Hii hii! Köyün yarısı Oyun Parkı oldu: trambolin, kaydırak, zip-line, salıncak, atlıkarınca ve dönme dolap! 🎡' },
      { who: 'tavsan', t: 'Zıp zıp! Karakterini dev yapabilirsin: Ayarlar > Boyut. Her adımda yer sarsılır! 🦖' },
      { who: 'kaplumbaga', t: 'Yavaş yavaş bak… G tuşuna (ya da 👁️ düğmesine) basınca Pandanın gözlerinden görürsün. Duvarlar engel olmaz! 👁️' },
      { who: 'minipanda', t: 'Uçan halı 🧞, tek pervaneli uçak 🛩️, arkadaşlarla yazışma 💬, mangal 🍖 ve pijama partisi 🌙 de var!' },
      { who: 'ordek', t: 'Vak vak! Hoparlör düğmesi artık her sesi kapatıyor, tıpış tıpış sessizlik. 🔇' },
    ],
    bye: 'İyi eğlenceler! 💖',
  },
  {
    ver: '1.3', title: 'Deniz Adaları ve Evcil Dostlar',
    hello: 'Merhaba Hira! 🐼 Bu sürümde denizlere açıldık:',
    items: [
      { who: 'yunus', t: 'Cik cik! Köyün limanından Deniz Adalarına gidebilirsin. Her hayvanı kurtardıkça yeni bir ada ve köprü açılır! 🏝️' },
      { who: 'tavsan', t: 'Panda Köyü büyüdü, yeni ev arsaları geldi. Evinin yerini sen seçersin! 🏡' },
      { who: 'kedi', t: 'Yeni kıyafetler giyebilir, peşinden gelen bir evcil hayvan seçebilirsin. 👗🐾' },
      { who: 'tilki', t: 'Hatta kedi, köpek, kuş, tavşan ya da kaplumbağa olabilirsin! 🦊' },
      { who: 'kaplumbaga', t: 'Odada arkadaşınla aynı ekranı görürsünüz, aracının rengi de ona görünür. 🤝' },
    ],
    bye: 'Denizde görüşürüz! 🌊',
  },
  {
    ver: '1.2', title: 'Sonsuz Dünyalar ve 3 Katlı Ev',
    hello: 'Merhaba Hira! 🐼 Bu sürümde macera hiç bitmiyor:',
    items: [
      { who: 'aslan', t: 'Rraaar! Her hayvanı kurtardığında yeni bir dünya açılır, bu böyle devam eder! 🌍' },
      { who: 'kopek', t: 'Hav hav! Araçlarının boyutunu ve rengini istediğin gibi ayarlayabilirsin. 🚗' },
      { who: 'maymun', t: 'Uu-aa! Uçarken bırakınca hızlıca yere inersin, yürümek de daha hızlı! 🪽' },
      { who: 'koyun', t: 'Mee! Arkadaşların evinde pijama partisi yapabilir, evini 3 kata kadar yükseltebilirsin. 🌙' },
    ],
    bye: 'Yeni dünyalarda görüşürüz! ✨',
  },
];
const NEWS_ART = `<svg viewBox="0 0 360 180" class="newsart" role="img" aria-label="Oyun parkı ve dev ev">
<defs><linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb8e0"/><stop offset=".55" stop-color="#c9e8ff"/><stop offset="1" stop-color="#fff4c8"/></linearGradient>
<linearGradient id="ngr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe35f"/><stop offset="1" stop-color="#58b83e"/></linearGradient></defs>
<rect width="360" height="180" rx="22" fill="url(#nsky)"/>
<circle cx="316" cy="36" r="22" fill="#ffe27a"/><circle cx="316" cy="36" r="30" fill="#ffe27a" opacity=".25"/>
<g fill="#fff" opacity=".9"><ellipse cx="70" cy="26" rx="26" ry="9"/><ellipse cx="92" cy="21" rx="18" ry="8"/><ellipse cx="200" cy="38" rx="24" ry="8"/></g>
<path d="M0 138 Q90 112 180 134 T360 128 V180 H0Z" fill="url(#ngr)"/>
<g transform="translate(30 20)"><rect x="0" y="30" width="62" height="108" fill="#ffe7c2" stroke="#e0b97c" stroke-width="2"/>${Array.from({ length: 10 }, (_, i) => `<rect x="8" y="${36 + i * 10.4}" width="46" height="5" rx="2" fill="${i % 2 ? '#9fdcff' : '#fff1a0'}"/>`).join('')}<path d="M-6 30 L31 -2 L68 30Z" fill="#d9534f"/></g>
<g transform="translate(250 82)"><circle r="46" fill="none" stroke="#ff5f8d" stroke-width="4"/><circle r="30" fill="none" stroke="#5ec8ff" stroke-width="3"/>
${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * 6.283; return `<line x1="0" y1="0" x2="${(Math.cos(a) * 46).toFixed(1)}" y2="${(Math.sin(a) * 46).toFixed(1)}" stroke="#fff" stroke-width="2"/><circle cx="${(Math.cos(a) * 46).toFixed(1)}" cy="${(Math.sin(a) * 46).toFixed(1)}" r="6" fill="${['#ff5f8d', '#ffd23f', '#5ec8ff', '#7ed957'][i % 4]}" stroke="#fff" stroke-width="2"/>`; }).join('')}<circle r="6" fill="#ffd23f"/></g>
<path d="M232 130 L250 82 L268 130" fill="none" stroke="#7a4a22" stroke-width="4" stroke-linecap="round"/>
<g class="newspanda" transform="translate(150 96)"><ellipse cx="0" cy="40" rx="34" ry="30" fill="#fff" stroke="#2b2b33" stroke-width="2.5"/><ellipse cx="-26" cy="46" rx="9" ry="16" fill="#2b2b33"/><ellipse cx="26" cy="46" rx="9" ry="16" fill="#2b2b33"/>
<circle cx="0" cy="0" r="30" fill="#fff" stroke="#2b2b33" stroke-width="2.5"/><circle cx="-22" cy="-22" r="10" fill="#2b2b33"/><circle cx="22" cy="-22" r="10" fill="#2b2b33"/>
<ellipse cx="-11" cy="-2" rx="8" ry="10" fill="#2b2b33" transform="rotate(20 -11 -2)"/><ellipse cx="11" cy="-2" rx="8" ry="10" fill="#2b2b33" transform="rotate(-20 11 -2)"/>
<circle cx="-10" cy="-4" r="3.2" fill="#fff"/><circle cx="10" cy="-4" r="3.2" fill="#fff"/><ellipse cx="0" cy="8" rx="5" ry="3.5" fill="#2b2b33"/><path d="M-6 14 Q0 20 6 14" fill="none" stroke="#2b2b33" stroke-width="2" stroke-linecap="round"/>
<ellipse cx="-20" cy="10" rx="6" ry="4" fill="#ff9db4" opacity=".7"/><ellipse cx="20" cy="10" rx="6" ry="4" fill="#ff9db4" opacity=".7"/></g>
<g>${[[40, 18, '#ff5f8d'], [120, 14, '#ffd23f'], [180, 30, '#5ec8ff'], [300, 76, '#7ed957'], [330, 120, '#ff5f8d'], [20, 100, '#ffd23f'], [110, 70, '#b28bff']].map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="7" height="7" rx="2" fill="${c}" transform="rotate(${i * 25} ${x} ${y})"/>`).join('')}</g></svg>`;
const News = (G.news = {});
/* arkadaşların neşeli yüzleri: ANIMALS tablosundaki renk ve kulak türünden çizilir */
const hexc = (n) => '#' + (n >>> 0).toString(16).padStart(6, '0').slice(-6);
News.face = (kind) => {
  if (kind === 'minipanda') return `<svg viewBox="-40 -42 80 84" class="nface"><circle cx="-24" cy="-24" r="10" fill="#2b2b33"/><circle cx="24" cy="-24" r="10" fill="#2b2b33"/><circle r="31" fill="#fff" stroke="#2b2b33" stroke-width="2.5"/><ellipse cx="-11" cy="-2" rx="8" ry="10" fill="#2b2b33" transform="rotate(20 -11 -2)"/><ellipse cx="11" cy="-2" rx="8" ry="10" fill="#2b2b33" transform="rotate(-20 11 -2)"/><circle cx="-10" cy="-4" r="3.2" fill="#fff"/><circle cx="10" cy="-4" r="3.2" fill="#fff"/><ellipse cy="9" rx="5" ry="3.5" fill="#2b2b33"/><path d="M-7 15 Q0 22 7 15" fill="none" stroke="#2b2b33" stroke-width="2.2" stroke-linecap="round"/><circle cx="-21" cy="10" r="5" fill="#ff9db4" opacity=".7"/><circle cx="21" cy="10" r="5" fill="#ff9db4" opacity=".7"/><circle cx="30" cy="-32" r="5" fill="#ffd23f"/></svg>`;
  const a = ANIMALS[kind]; if (!a) return '';
  const b = hexc(a.body), inn = hexc(a.earIn || a.belly || a.body), tip = a.earTip ? hexc(a.earTip) : b, muz = hexc(a.snout || a.belly || 0xffffff), nose = hexc(a.nose || 0x2b2023);
  let ears = '';
  if (a.ear === 'long') ears = `<ellipse cx="-12" cy="-36" rx="7" ry="20" fill="${b}" stroke="#0002"/><ellipse cx="12" cy="-36" rx="7" ry="20" fill="${b}" stroke="#0002"/><ellipse cx="-12" cy="-36" rx="3.5" ry="14" fill="${inn}"/><ellipse cx="12" cy="-36" rx="3.5" ry="14" fill="${inn}"/>`;
  else if (a.ear === 'round') ears = `<circle cx="-23" cy="-22" r="11" fill="${b}" stroke="#0002"/><circle cx="23" cy="-22" r="11" fill="${b}" stroke="#0002"/><circle cx="-23" cy="-22" r="6" fill="${inn}"/><circle cx="23" cy="-22" r="6" fill="${inn}"/>`;
  else if (a.ear === 'point') ears = `<path d="M-30 -14 L-22 -42 L-8 -24Z" fill="${b}" stroke="#0002"/><path d="M30 -14 L22 -42 L8 -24Z" fill="${b}" stroke="#0002"/><path d="M-25 -22 L-22 -36 L-15 -26Z" fill="${tip === b ? inn : tip}"/><path d="M25 -22 L22 -36 L15 -26Z" fill="${tip === b ? inn : tip}"/>`;
  if (a.ear === 'gill') ears = [-1, 1].map((s) => [-14, 0, 14].map((y) => `<path d="M${s * 24} ${-6 + y * 0.6} L${s * 42} ${-12 + y} L${s * 26} ${2 + y * 0.6}Z" fill="${inn}" stroke="#0002"/>`).join('')).join('');
  const stripes = a.stripes ? [-12, 0, 12].map((x) => `<line x1="${x}" y1="-30" x2="${x * 0.8}" y2="-17" stroke="${hexc(a.stripes)}" stroke-width="4" stroke-linecap="round"/>`).join('') : '';
  const shell = a.shell ? `<ellipse cy="-22" rx="26" ry="14" fill="${hexc(a.shell)}"/><circle cx="-10" cy="-24" r="4" fill="#0003"/><circle cx="10" cy="-24" r="4" fill="#0003"/><circle cy="-30" r="4" fill="#0003"/>` : '';
  return `<svg viewBox="-40 -46 80 88" class="nface">${ears}<circle r="31" fill="${b}" stroke="#0002" stroke-width="2"/>${shell}${stripes}<ellipse cy="12" rx="17" ry="12" fill="${muz}"/><circle cx="-11" cy="-3" r="6.5" fill="#fff"/><circle cx="11" cy="-3" r="6.5" fill="#fff"/><circle cx="-10" cy="-2" r="3.6" fill="#1b1b22"/><circle cx="12" cy="-2" r="3.6" fill="#1b1b22"/><circle cx="-9" cy="-3.4" r="1.2" fill="#fff"/><circle cx="13" cy="-3.4" r="1.2" fill="#fff"/><ellipse cy="6" rx="4.5" ry="3.2" fill="${nose}"/><path d="M-8 14 Q0 22 8 14" fill="none" stroke="#2b2023" stroke-width="2.2" stroke-linecap="round"/><circle cx="-21" cy="8" r="5" fill="#ff9db4" opacity=".6"/><circle cx="21" cy="8" r="5" fill="#ff9db4" opacity=".6"/></svg>`;
};
const NEWS_BG = ['#ffe3ef', '#fff1c2', '#d9f2ff', '#e4f7d2', '#ece0ff', '#ffe5cc'];
News.section = (n, i0) => `<h2>🎉 Yeni Sürüm ${n.ver}!</h2><p class="newstitle">${esc(n.title)}</p><p class="sub">${esc(n.hello)}</p>
  <div class="newslist">${n.items.map((it, i) => { const f = FRIENDS[it.who] || { name: 'Mochi' }; return `<div class="nrow ${(i + i0) % 2 ? 'rev' : ''}"><div class="nav" style="animation-delay:${i * 0.25}s">${News.face(it.who)}<b>${esc(f.name)}</b></div><div class="nbub" style="background:${NEWS_BG[(i + i0) % 6]}">${esc(it.t)}</div></div>`; }).join('')}</div><p class="sub" style="margin:6px 0 12px">${esc(n.bye)}</p>`;
/* Hira'nın görmediği tüm sürümler (en yeniden eskiye, en çok 3) */
News.unseen = () => { const i = NEWS.findIndex((n) => n.ver === save.seen.ver); return (i < 0 ? NEWS.slice(0, 1) : NEWS.slice(0, i)).slice(0, 3); };
News.show = () => {
  const list = News.unseen(); if (!list.length) return; save.seen.ver = NEWS[0].ver; queueSave();
  showScreen(`<div class="panel newspanel">${NEWS_ART}${list.map((n, k) => News.section(n, k)).join('')}<button class="btn" data-act="newsok">🐼 Hadi oynayalım!</button></div>`, 'news'); Sfx.play('quest');
};
Ex.acts.newsok = () => closeScreen();
/* tüm sürümler: menüden ve ana ekrandan açılır */
News.all = () => {
  showScreen(`<div class="panel newspanel">${closeBtn}<h2>📰 Yenilikler</h2><p class="sub">Bütün sürümler ve neler eklendi. En yeni en üstte!</p>${NEWS.map((n, k) => `<div class="nver">${News.section(n, k)}</div>`).join('')}<button class="btn" data-act="newsback">Tamam</button></div>`, 'newsall');
};
Ex.acts.newsall = () => News.all();
Ex.acts.newsback = () => { closeScreen(); if (G.mode === 'title') showTitle(); };
/* yeni oyuncuya gösterme (ilk kez oynuyor); sürüm değişince eski oyuncuya bir kez göster */
Ex.mods.push({
  update() {
    if (News.done || G.mode !== 'play' || Scr.open || G.time < 4) return;
    News.done = true; const n = NEWS[0]; if (!n || save.seen.ver === n.ver) return;
    if (!save.seen.ver && rescuedCount() === 0 && !save.stats.jumps) { save.seen.ver = n.ver; queueSave(); return; }
    News.show();
  },
});
