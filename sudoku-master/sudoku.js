'use strict';

// sabit
const BOSH = 0;
const Durum = { VERILMIS: 0, DOLDURULMUS: 1, BOS: 2 };

// oyun durumu
const O = {
  harita: [],
  seciliIdx: -1,
  geriAlYigini: [],
  sure: 0,
  sureTutacu: null,
  duraklatildi: false,
  notModu: false,
  hamle: 0,
  bitti: false,
  bosHucreSayisi: 40,
  zorlukEtiketi: 'Normal',
};

//yardımcılar
function birim()    { return [1,2,3,4,5,6,7,8,9]; }
function karistir() {
  const u = birim();
  for (let i = u.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [u[i], u[j]] = [u[j], u[i]];
  }
  return u;
}
function idx(s, c)  { return s * 9 + c; }
function satirOf(i) { return Math.floor(i / 9); }
function sutunOf(i) { return i % 9; }

// bulmaca üretimi
function uret() {
  const m = Array(81).fill(0);

  // kutuları doldur
  for (let k = 0; k < 3; k++) {
    const u = karistir();
    const b = k * 3;
    for (let s = b; s < b + 3; s++)
      for (let c = b; c < b + 3; c++)
        m[idx(s, c)] = u.pop();
  }

  // kalan hücreleri foldur
  const boslar = [];
  for (let i = 0; i < 81; i++) if (m[i] === 0) boslar.push(i);

  const uygunlar = new Map();
  let ei = 0;
  while (ei < boslar.length) {
    const i = boslar[ei];
    if (!uygunlar.has(i)) {
      let liste = birim();
      const ks = Math.floor(satirOf(i) / 3) * 3;
      const kc = Math.floor(sutunOf(i) / 3) * 3;
      for (let s = ks; s < ks + 3; s++)
        for (let c = kc; c < kc + 3; c++) {
          const v = m[idx(s, c)];
          if (v && liste.includes(v)) liste.splice(liste.indexOf(v), 1);
        }
      for (let c2 = 0; c2 < 9; c2++) {
        const v = m[idx(satirOf(i), c2)];
        if (v && liste.includes(v)) liste.splice(liste.indexOf(v), 1);
      }
      for (let s2 = 0; s2 < 9; s2++) {
        const v = m[idx(s2, sutunOf(i))];
        if (v && liste.includes(v)) liste.splice(liste.indexOf(v), 1);
      }
      uygunlar.set(i, liste);
    }
    const liste = uygunlar.get(i);
    if (liste.length === 0) {
      ei--;
      uygunlar.delete(i);
      m[boslar[ei < 0 ? 0 : ei]] = 0;
      if (ei < 0) { ei = 0; uygunlar.clear(); }
      continue;
    }
    m[i] = liste.pop();
    ei++;
  }
  return m;
}

function haritaOlustur(cozum) {
  O.harita = cozum.map(v => ({ deger: v, durum: Durum.VERILMIS, notlar: new Set() }));
  const indisler = Array.from({ length: 81 }, (_, i) => i);
  for (let i = 0; i < O.bosHucreSayisi; i++) {
    const r = Math.floor(Math.random() * indisler.length);
    const secilen = indisler.splice(r, 1)[0];
    O.harita[secilen].deger = BOSH;
    O.harita[secilen].durum = Durum.BOS;
  }
}

// doğrulama
function komsular(i) {
  const s = satirOf(i), c = sutunOf(i);
  const ks = Math.floor(s / 3) * 3, kc = Math.floor(c / 3) * 3;
  const set = new Set();
  for (let k = 0; k < 9; k++) { set.add(idx(s, k)); set.add(idx(k, c)); }
  for (let ds = 0; ds < 3; ds++)
    for (let dc = 0; dc < 3; dc++)
      set.add(idx(ks + ds, kc + dc));
  set.delete(i);
  return set;
}

function celisimVar(i, deger) {
  if (deger === BOSH) return false;
  for (const k of komsular(i))
    if (O.harita[k].deger === deger) return true;
  return false;
}

function tamamlandi() {
  // hepsi dolu ve doğruysa
  for (let i = 0; i < 81; i++) {
    if (O.harita[i].deger === BOSH) return false;
    if (O.harita[i].durum !== Durum.VERILMIS && celisimVar(i, O.harita[i].deger)) return false;
  }
  return true;
}

// dom ve render
const $ = id => document.getElementById(id);
let hucreler = [];

function tahtaOlustur() {
  const tahta = $('sudokuGrid');
  tahta.innerHTML = '';
  hucreler = [];
  for (let i = 0; i < 81; i++) {
    const el = document.createElement('div');
    el.className = 'cell';
    el.style.animationDelay = `${i * 4}ms`;
    el.dataset.idx = i;
    el.addEventListener('click', () => hucreSeç(i));

    const ng = document.createElement('div');
    ng.className = 'notes-grid';
    for (let n = 1; n <= 9; n++) {
      const nd = document.createElement('div');
      nd.className = 'note-digit';
      nd.dataset.n = n;
      nd.textContent = n;
      ng.appendChild(nd);
    }
    el.appendChild(ng);
    tahta.appendChild(el);
    hucreler.push(el);
  }
}

function hepsiniRender() {
  O.harita.forEach((_, i) => hucreRender(i));
  vurgulariRender();
  ilerlemeGuncelle();
  rakamSayilariGuncelle();
}

function hucreRender(i) {
  const el = hucreler[i];
  const hucre = O.harita[i];
  const ng = el.querySelector('.notes-grid');

  el.classList.remove('state-given', 'state-filled', 'state-empty', 'state-conflict');
  if (hucre.durum === Durum.VERILMIS)    el.classList.add('state-given');
  if (hucre.durum === Durum.DOLDURULMUS) el.classList.add('state-filled');
  if (hucre.durum === Durum.BOS)         el.classList.add('state-empty');

  if (hucre.notlar.size > 0 && hucre.deger === BOSH) {
    ng.style.display = 'grid';
    ng.querySelectorAll('.note-digit').forEach(nd => {
      nd.classList.toggle('visible', hucre.notlar.has(+nd.dataset.n));
    });
    el.childNodes.forEach(n => { if (n.nodeType === Node.TEXT_NODE) n.remove(); });
  } else {
    ng.style.display = 'none';
    el.childNodes.forEach(n => { if (n.nodeType === Node.TEXT_NODE) n.remove(); });
    const metin = document.createTextNode(hucre.deger !== BOSH ? hucre.deger : '');
    el.insertBefore(metin, ng);

    // cakısma varsa kırmızı göster
    if (
      hucre.deger !== BOSH &&
      hucre.durum !== Durum.VERILMIS &&
      celisimVar(i, hucre.deger)
    ) {
      el.classList.add('state-conflict');
    }
  }
}

function vurgulariRender() {
  hucreler.forEach(el => el.classList.remove('hl-selected', 'hl-peer', 'hl-same-num'));
  if (O.seciliIdx < 0) return;

  const selDeger = O.harita[O.seciliIdx].deger;
  const kom = komsular(O.seciliIdx);

  hucreler.forEach((el, i) => {
    if (i === O.seciliIdx) { el.classList.add('hl-selected'); return; }
    if (kom.has(i))         el.classList.add('hl-peer');
    if (selDeger !== BOSH && O.harita[i].deger === selDeger) el.classList.add('hl-same-num');
  });
}

// hücre
function hucreSeç(i) {
  if (O.bitti || O.duraklatildi) return;
  O.seciliIdx = i;
  vurgulariRender();
}

function degerGir(rakam) {
  if (O.seciliIdx < 0 || O.bitti || O.duraklatildi) return;
  const hucre = O.harita[O.seciliIdx];
  if (hucre.durum === Durum.VERILMIS) return;

  // Not modu
  if (O.notModu && rakam !== BOSH) {
    const ani = {
      idx: O.seciliIdx,
      eskiDeger: hucre.deger,
      eskiDurum: hucre.durum,
      eskiNotlar: new Set(hucre.notlar),
    };
    if (hucre.notlar.has(rakam)) hucre.notlar.delete(rakam);
    else hucre.notlar.add(rakam);
    O.geriAlYigini.push(ani);
    hucreRender(O.seciliIdx);
    O.hamle++;
    return;
  }

  const ani = {
    idx: O.seciliIdx,
    eskiDeger: hucre.deger,
    eskiDurum: hucre.durum,
    eskiNotlar: new Set(hucre.notlar),
  };
  hucre.notlar.clear();

  if (rakam === BOSH) {
    hucre.deger = BOSH;
    hucre.durum = Durum.BOS;
  } else {
    if (hucre.deger === rakam) return;
    hucre.deger = rakam;
    hucre.durum = Durum.DOLDURULMUS;
  }

  O.geriAlYigini.push(ani);
  O.hamle++;
  hepsiniRender();

  // Bulmaca doğru tamamlandıysa kazanma ekranı
  if (tamamlandi()) setTimeout(kazanildi, 400);
}

function geriAl() {
  if (!O.geriAlYigini.length || O.bitti) return;
  const ani = O.geriAlYigini.pop();
  const hucre = O.harita[ani.idx];
  hucre.deger   = ani.eskiDeger;
  hucre.durum   = ani.eskiDurum;
  hucre.notlar  = ani.eskiNotlar;
  O.seciliIdx   = ani.idx;
  hepsiniRender();
  bildirim('Geri alındı');
}

// ── Oyun Akışı ────────────────────────────────────────────────────────────────
function oyunuBaslat(bosCount, etiket) {
  if (bosCount) O.bosHucreSayisi = bosCount;
  if (etiket) O.zorlukEtiketi = etiket;

  O.seciliIdx    = -1;
  O.geriAlYigini = [];
  O.hamle        = 0;
  O.bitti        = false;
  O.duraklatildi = false;
  sureyiDurdur();

  tahtaOlustur();
  const cozum = uret();
  haritaOlustur(cozum);
  hepsiniRender();

  const diffBadge = $('diffBadge');
  if (diffBadge) diffBadge.textContent = O.zorlukEtiketi;

  $('pauseLabel').textContent = 'Duraklat';
  $('pauseOverlay').classList.add('hidden');
  sureyiBaslat();
  modalGizle('startModal');
}

function kazanildi() {
  O.bitti = true;
  sureyiDurdur();
  $('winTime').textContent  = sureFormatla(O.sure);
  $('winDiff').textContent  = O.zorlukEtiketi;
  $('winMoves').textContent = O.hamle;
  modalGoster('winModal');
  konfetiFırlat();
}

// ── Zamanlayıcı ───────────────────────────────────────────────────────────────
function sureyiBaslat() {
  O.sure = 0;
  O.sureTutacu = setInterval(() => {
    if (!O.duraklatildi) {
      O.sure++;
      $('timerText').textContent = sureFormatla(O.sure);
    }
  }, 1000);
}
function sureyiDurdur() { clearInterval(O.sureTutacu); O.sureTutacu = null; }
function sureFormatla(s) {
  const d = Math.floor(s / 60), sn = s % 60;
  return `${String(d).padStart(2, '0')}:${String(sn).padStart(2, '0')}`;
}

function duraklatToggle() {
  O.duraklatildi = !O.duraklatildi;
  $('pauseOverlay').classList.toggle('hidden', !O.duraklatildi);
  $('pauseLabel').textContent = O.duraklatildi ? 'Devam Et' : 'Duraklat';
}

// arayüz
function ilerlemeGuncelle() {
  const dolu = O.harita.filter(h => h.deger !== BOSH).length;
  const yuzde = Math.round((dolu / 81) * 100);
  const offset = 201.06 * (1 - dolu / 81);
  $('progressRing').style.strokeDashoffset = offset;
  $('progressPct').textContent = yuzde + '%';
}

function rakamSayilariGuncelle() {
  const sayilar = new Array(10).fill(0);
  O.harita.forEach(h => { if (h.deger) sayilar[h.deger]++; });
  const kap = $('numCounts');
  kap.innerHTML = '';
  for (let n = 1; n <= 9; n++) {
    const kalan = 9 - sayilar[n];
    const ogr = document.createElement('div');
    ogr.className = 'nc-item' + (kalan === 0 ? ' done' : '');
    ogr.innerHTML = `<span class="nc-num">${n}</span><span class="nc-left">${kalan}</span>`;
    kap.appendChild(ogr);
    const nbtn = document.querySelector(`.num-btn[data-num="${n}"]`);
    if (nbtn) nbtn.classList.toggle('disabled', kalan === 0);
  }
}

// modal
function modalGoster(id) { $(id).classList.add('active'); }
function modalGizle(id)  { $(id).classList.remove('active'); }
function bildirim(mesaj, sure = 2000) {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
  el.textContent = mesaj;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), sure);
}

// ── Kaydet / Yükle ────────────────────────────────────────────────────────────
function oyunuKaydet() {
  const veri = {
    harita: O.harita.map(h => ({ d: h.deger, s: h.durum, n: [...h.notlar] })),
    seciliIdx: O.seciliIdx,
    sure: O.sure,
    hamle: O.hamle,
    geriAlYigini: O.geriAlYigini,
    bosHucreSayisi: O.bosHucreSayisi,
    zorlukEtiketi: O.zorlukEtiketi
  };
  const a = document.createElement('a');
  a.href = 'data:application/json,' + encodeURIComponent(JSON.stringify(veri));
  a.download = `sudoku-${Date.now()}.json`;
  a.click();
  bildirim('Oyun kaydedildi ✓');
}

function oyunuYukle() {
  const girdi = document.createElement('input');
  girdi.type = 'file'; girdi.accept = '.json';
  girdi.onchange = e => {
    const dosya = e.target.files[0];
    if (!dosya) return;
    const okuyucu = new FileReader();
    okuyucu.onload = ev => {
      try {
        const veri = JSON.parse(ev.target.result);
        sureyiDurdur();
        O.harita       = veri.harita.map(h => ({ deger: h.d, durum: h.s, notlar: new Set(h.n) }));
        O.seciliIdx    = veri.seciliIdx;
        O.sure         = veri.sure;
        O.hamle        = veri.hamle;
        O.geriAlYigini = veri.geriAlYigini || [];
        if (veri.bosHucreSayisi) O.bosHucreSayisi = veri.bosHucreSayisi;
        if (veri.zorlukEtiketi) O.zorlukEtiketi = veri.zorlukEtiketi;
        O.bitti = false; O.duraklatildi = false;
        tahtaOlustur();
        hepsiniRender();
        const diffBadge = $('diffBadge');
        if (diffBadge) diffBadge.textContent = O.zorlukEtiketi;
        $('pauseLabel').textContent = 'Duraklat';
        sureyiBaslat(); O.sure = veri.sure;
        $('timerText').textContent = sureFormatla(O.sure);
        modalGizle('startModal');
        bildirim('Oyun yüklendi ✓');
      } catch { bildirim('Geçersiz kayıt dosyası.'); }
    };
    okuyucu.readAsText(dosya);
  };
  girdi.click();
}

// ── Konfeti ───────────────────────────────────────────────────────────────────
function konfetiFırlat() {
  const canvas = $('confettiCanvas');
  const ctx = canvas.getContext('2d');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const renkler = ['#000000', '#4a7fff', '#f5c842', '#1f9e54', '#d93025', '#1a1a2e'];
  const parcaciklar = Array.from({ length: 140 }, () => ({
    x: Math.random() * canvas.width, y: -10,
    r: Math.random() * 6 + 3,
    renk: renkler[Math.floor(Math.random() * renkler.length)],
    egim: Math.random() * 10 - 10,
    egimAcisi: Math.random() * Math.PI,
    egimHizi: Math.random() * 0.1 + 0.05,
    hiz: Math.random() * 3 + 2,
  }));

  let kare;
  function ciz() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    parcaciklar.forEach(p => {
      ctx.beginPath();
      ctx.lineWidth = p.r;
      ctx.strokeStyle = p.renk;
      ctx.moveTo(p.x + p.egim + p.r / 3, p.y);
      ctx.lineTo(p.x + p.egim, p.y + p.egim + p.r / 3);
      ctx.stroke();
      p.egimAcisi += p.egimHizi;
      p.y  += p.hiz;
      p.egim = Math.sin(p.egimAcisi) * 12;
      if (p.y > canvas.height) { p.y = -10; p.x = Math.random() * canvas.width; }
    });
    kare = requestAnimationFrame(ciz);
  }
  ciz();
  setTimeout(() => {
    cancelAnimationFrame(kare);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, 4500);
}

// ── Klavye ────────────────────────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (O.bitti) return;
  const s = O.seciliIdx >= 0 ? satirOf(O.seciliIdx) : 0;
  const c = O.seciliIdx >= 0 ? sutunOf(O.seciliIdx) : 0;
  switch (e.key) {
    case 'ArrowUp':    case 'w': case 'W': e.preventDefault(); hucreSeç(idx(Math.max(0, s - 1), c)); break;
    case 'ArrowDown':  case 's': case 'S': e.preventDefault(); hucreSeç(idx(Math.min(8, s + 1), c)); break;
    case 'ArrowLeft':  case 'a': case 'A': e.preventDefault(); hucreSeç(idx(s, Math.max(0, c - 1))); break;
    case 'ArrowRight': case 'd': case 'D': e.preventDefault(); hucreSeç(idx(s, Math.min(8, c + 1))); break;
    case '1': case '2': case '3': case '4': case '5':
    case '6': case '7': case '8': case '9': degerGir(+e.key); break;
    case '0': case 'Delete': case 'Backspace': degerGir(BOSH); break;
    case 'u': case 'U': geriAl(); break;
    case 'n': case 'N':
      $('notesToggle').checked = !$('notesToggle').checked;
      O.notModu = $('notesToggle').checked;
      break;
    case 'Escape': case 'p': case 'P': duraklatToggle(); break;
  }
});

// ── Başlangıç ─────────────────────────────────────────────────────────────────
(function baslat() {
  let seciliSil = 40, seciliEtiket = 'Normal';

  document.querySelectorAll('.diff-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      seciliSil = +btn.dataset.erase;
      seciliEtiket = btn.dataset.label;
    });
  });

  $('startBtn').addEventListener('click', () => oyunuBaslat(seciliSil, seciliEtiket));

  $('playAgainBtn').addEventListener('click', () => {
    modalGizle('winModal');
    modalGoster('startModal');
  });

  $('undoBtn').addEventListener('click', geriAl);
  $('newGameBtn').addEventListener('click', () => {
    modalGizle('winModal');
    modalGoster('startModal');
  });
  $('pauseBtn').addEventListener('click', duraklatToggle);
  $('resumeBtn').addEventListener('click', duraklatToggle);
  $('saveBtn').addEventListener('click', oyunuKaydet);
  $('loadBtn').addEventListener('click', oyunuYukle);
  $('notesToggle').addEventListener('change', e => { O.notModu = e.target.checked; });

  document.querySelectorAll('.num-btn').forEach(btn => {
    btn.addEventListener('click', () => degerGir(+btn.dataset.num));
  });

  modalGoster('startModal');
})();
