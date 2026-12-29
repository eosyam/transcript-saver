// Transkriptin nereden okunacağını bilen kısım. SharePoint dışındaki her kaynak burada:
//   recap : Teams'in web sürümünde Recap > Transcript (Teams bunu sharepoint.com'dan bir iframe içinde açar)
//   meet  : Google Meet toplantısı, ekrandaki canlı altyazı
//   zoom  : Zoom web toplantısı, ekrandaki canlı altyazı
//   zoomKayit : Zoom bulut kaydı sayfasındaki hazır transkript
//   kayit : eklentinin kendi sayfası, daha önce toplanmış bir toplantı
// Hepsi content.js'in kullandığı durum yapısını (kayitlar, konusmacilar, ...) üretir.
globalThis.TS_KAYNAK = globalThis.TS_KAYNAK || (() => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const duz = s => (s || '').replace(/\s+/g, ' ').trim();

  const CANLI_ON = 'canli:';
  const ARSIV = 'arsiv';                 // true: toplantılar silinmeden saklanır (kullanıcı arsiv.html'de açar)
  const GUN = 24 * 60 * 60 * 1000;
  const SAKLAMA = 7 * GUN;               // canlı toplantı bu kadar süre saklanır
  const KAPANDI_SURE = 8 * 1000;         // altyazı kaybolduktan bu kadar sonra uyarılır
  const SESSIZ_SURE = 5 * 60 * 1000;     // bu kadar süre yeni konuşma gelmezse uyarılır
  const OKUNMAYAN_ESIK = 4;              // okunamayan altyazı bu kadar kez değişirse uyarılır
  const DEVAM_SURE = 2 * 60 * 60 * 1000; // sayfa yenilenirse aynı toplantıya bu kadar süre içinde devam edilir

  // ---------- Sayfa tanıma ----------
  function bul(adres) {
    let u;
    try { u = new URL(adres); } catch { return null; }
    if (/\.sharepoint\.com$/i.test(u.hostname)) {
      if (/\/xplatplugins\.aspx$/i.test(u.pathname)) return { yer: 'recap', anahtar: u.origin + u.pathname };
      if (!/stream\.aspx/i.test(adres)) return null;
      // Oynatıcı adrese zaman, gezinme gibi parametreler ekleyebilir; kayıt aynıysa anahtar değişmemeli
      const id = u.searchParams.get('id');
      return { yer: 'stream', anahtar: id ? u.origin + u.pathname + '?id=' + id : adres };
    }
    if (u.hostname === 'meet.google.com') {
      const m = /^\/(?:meet\/)?([a-z]{3}-[a-z]{4}-[a-z]{3})(?:\/|$)/i.exec(u.pathname);
      return m ? { yer: 'meet', canli: true, anahtar: 'meet:' + m[1].toLowerCase() } : null;
    }
    if (/(^|\.)zoom\.us$/i.test(u.hostname)) {
      if (/^\/rec\/(play|share)\//.test(u.pathname)) return { yer: 'zoomKayit', anahtar: u.origin + u.pathname };
      const m = /^\/wc\/(?:join\/)?(\d{9,12})(?:\/|$)/.exec(u.pathname);
      return m ? { yer: 'zoom', canli: true, anahtar: 'zoom:' + m[1] } : null;
    }
    if (u.protocol === 'chrome-extension:' && u.pathname === '/kayit.html') return { yer: 'kayit', anahtar: u.searchParams.get('id') || '' };
    return null;
  }

  // ---------- Canlı altyazı: değişen metni birleştirme ----------
  // Altyazı satırı konuşma sürerken büyür, geriye dönük düzeltilir, uzayınca da baştan kırpılır.
  const kelimeler = s => [...s.matchAll(/\S+/g)]
    .map(m => ({ k: m[0].toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, ''), i: m.index })).filter(x => x.k);

  // Eski kelimelerin (a, i'den sonrası) ne kadarı yeni metinde aynı sırayla duruyor (0-1)
  function benzerlik(a, b, i = 0, j = 0) {
    const toplam = a.length - i;
    let ortak = 0;
    for (; i < a.length; i++) {
      for (let n = j; n < b.length && n < j + 6; n++) {
        if (b[n].k === a[i].k) { ortak++; j = n + 1; break; }
      }
    }
    return toplam ? ortak / toplam : 0;
  }

  // Yeni görünen metni eskisiyle birleştirir; bambaşka bir konuşmaysa null döner
  const ESIK = 0.6;
  function birlestir(eski, yeni) {
    if (!eski || yeni.startsWith(eski)) return yeni;
    if (eski.startsWith(yeni)) return eski;
    const a = kelimeler(eski), b = kelimeler(yeni);
    if (!b.length) return eski;
    if (!a.length) return yeni;
    // yer 0: aynı konuşma düzeltilmiş ya da uzamış. yer > 0: metin baştan kırpılmış, öncesi eskiden alınır.
    let puan = benzerlik(a, b), yer = 0, bas = 0;
    for (let atla = 0; atla <= Math.min(2, b.length - 1) && (atla === 0 || puan < ESIK); atla++) {
      const ilk = b.slice(atla, atla + 3);
      if (ilk.length < Math.min(3, b.length)) break;
      for (let i = 1; i <= a.length - ilk.length; i++) {
        if (!ilk.every((x, n) => x.k === a[i + n].k)) continue;
        const p = benzerlik(a, b, i, atla);
        if (p > puan) { puan = p; yer = i; bas = atla; }
      }
    }
    if (puan < ESIK) return null;
    return yer ? eski.slice(0, a[yer].i) + yeni.slice(b[bas].i) : yeni;
  }

  // Uzun konuşmayı zaman damgalı parçalara böler. Parçalar her zaman metnin tamamını tam bir kez kapsar.
  const PARCA = 180;
  function parcala(blok, sn) {
    const son = blok.kesim[blok.kesim.length - 1];
    const cumle = /[.!?…]\s+(?=\S)/g;
    cumle.lastIndex = son.i + PARCA;
    const m = cumle.exec(blok.metin);
    let yer = m ? m.index + m[0].length : -1;
    if (yer === -1 && blok.metin.length > son.i + PARCA * 2) yer = blok.metin.indexOf(' ', son.i + PARCA * 2) + 1 || -1;
    if (yer > 0) blok.kesim.push({ i: yer, sn });
  }
  function parcalar(blok) {
    const s = blok.metin;
    const yer = blok.kesim.map(({ i }) => {
      if (i === 0) return 0;
      if (i >= s.length) return s.length;
      const b = s.lastIndexOf(' ', i - 1); // düzeltme sonrası kesim kelime ortasına düşmüş olabilir
      return b + 1;
    });
    return yer.map((i, n) => ({ sn: blok.kesim[n].sn, metin: s.slice(i, Math.max(i, yer[n + 1] ?? s.length)).trim() })).filter(p => p.metin);
  }

  // Bir toplantının birikimi. satirlar: [{ el, kisi, metin }], ekranda o an görünenler
  function yeniOturum(bas, eskiKayitlar = [], satirSabit = false) {
    const bloklar = eskiKayitlar.map(([kisi, sn, metin]) => ({ kisi, metin, kesim: [{ i: 0, sn }], son: 0, el: null }));
    const elden = new WeakMap();
    let surum = 0;

    function isle(satirlar, simdi = Date.now()) {
      const sn = Math.max(0, Math.round((simdi - bas) / 1000));
      for (const { el, kisi, metin } of satirlar) {
        let blok = elden.get(el);
        if (blok && blok.kisi !== kisi) blok = null;
        if (!blok) {
          // Sayfa aynı satırı yeniden çizmiş ya da sayfa yenilenmiş olabilir
          blok = bloklar.slice(-8).reverse().find(b => b.kisi === kisi && !b.el?.isConnected && (
            (b.metin === metin && simdi - b.son < 5000) ||
            (kelimeler(metin).length >= 3 && b.metin !== metin && birlestir(b.metin, metin) !== null) ||
            (kelimeler(metin).length >= 3 && b.metin === metin))) || null;
          if (blok) { blok.el = el; elden.set(el, blok); }
        }
        if (blok) {
          if (blok.metin === metin || blok.gorunen === metin) { blok.son = simdi; continue; }
          let m = birlestir(blok.metin, metin);
          // Konuşmanın ilk bir iki kelimesi çoğu zaman tamamen değişerek düzeltilir. Meet'te satır hep
          // aynı konuşmaya aittir; Zoom aynı satıra yeni konuşma da yazabildiği için orada süreye bakılır.
          if (m === null && (satirSabit || simdi - blok.son < 1500) && kelimeler(blok.metin).length <= 3) m = metin;
          if (m !== null) {
            blok.metin = m; blok.gorunen = metin; blok.son = simdi;
            blok.kesim = blok.kesim.filter(k => k.i === 0 || k.i < m.length);
            parcala(blok, sn);
            surum++;
            continue;
          }
        }
        blok = { kisi, metin, gorunen: metin, kesim: [{ i: 0, sn }], son: simdi, el };
        bloklar.push(blok);
        elden.set(el, blok);
        surum++;
      }
    }

    return { bas, isle, bloklar, get surum() { return surum; }, kayitlar: ad => bloklar.flatMap(b => parcalar(b).map(p => [ad(b.kisi), p.sn, p.metin])) };
  }

  // [kişi, sn, metin] listesinden content.js durumu
  function durumYap(kayitlar) {
    const d = { kayitlar: new Map(), konusmacilar: new Set(), sira: 0, maxSn: -1, ham: [], hamGorulen: new Set() };
    for (const [kisi, sn, metin] of kayitlar) {
      d.konusmacilar.add(kisi);
      d.maxSn = Math.max(d.maxSn, sn);
      d.kayitlar.set(d.sira, { tur: 'konusma', konusmaci: kisi, sn, parcalar: [metin], kesin: true, sira: d.sira++ });
    }
    return d;
  }

  // ---------- Depo ----------
  // Arşiv büyüyebilir; başka kayıtlar okunurken bütün toplantılar belleğe alınmasın
  async function onekliOku(on) {
    const d = depo();
    const anahtarlar = (d.getKeys ? await d.getKeys() : Object.keys(await d.get(null))).filter(k => k.startsWith(on));
    return anahtarlar.length ? Object.entries(await d.get(anahtarlar)) : [];
  }

  // Hazır bir kaydın transkriptini arşive koyar; aynı kayıt yeniden okunursa eskisinin yerine geçer
  async function arsivle(yer, adres, baslik, kayitlar, kimlik = adres) {
    if (!kayitlar.length || !(await depo().get(ARSIV))[ARSIV]) return;
    const anahtar = 'kayit:' + kimlik, simdi = Date.now();
    const eski = (await onekliOku(CANLI_ON)).find(([, v]) => v.anahtar === anahtar);
    await depo().set({ [eski ? eski[0] : CANLI_ON + crypto.randomUUID()]: {
      yer, anahtar, baslik, adres, bas: eski ? eski[1].bas : simdi, son: simdi, kayitlar, kalici: true,
    } });
  }

  // ---------- Kaydırarak toplama (hazır transkript listeleri) ----------
  // Chrome gizli sekmede zamanlayıcıları yavaşlatır, bir süre sonra dakikada bire indirir; süreyi background.js tutar.
  async function sureBekle(ms) {
    if (!document.hidden) return sleep(ms);
    try { await chrome.runtime.sendMessage({ is: 'bekle', ms }); } catch { await sleep(ms); }
  }
  const gorunurOl = () => new Promise(r => {
    if (!document.hidden) return r();
    const f = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', f); r(); } };
    document.addEventListener('visibilitychange', f);
  });

  // Listenin görünen bölümü gerçekten çizilmiş mi? Çizilmeyen yer boş kalır; boşluk bir adımdan küçükse
  // sonraki ya da önceki görüntü onu zaten kapsar. 'tam', 'kismi' (büyük boşluk var) ya da 'bos' döner.
  function cizim(p) {
    const k = p.getBoundingClientRect(), ust = k.top + p.clientTop, alt = ust + p.clientHeight;
    const enBosluk = Math.max(p.clientHeight * 0.35, 60);
    const yer = [], r = document.createRange(), w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      if (!w.currentNode.data.trim()) continue;
      r.selectNodeContents(w.currentNode);
      const b = r.getBoundingClientRect();
      if (b.height && b.bottom > ust && b.top < alt) yer.push([b.top, b.bottom]);
    }
    let son = ust;
    for (const [a, b] of yer.sort((x, y) => x[0] - y[0])) {
      if (a - son > enBosluk) return 'kismi';
      son = Math.max(son, b);
    }
    return !yer.length ? 'bos' : alt - son <= enBosluk ? 'tam' : 'kismi';
  }

  // Listeyi baştan sona kaydırır, her durakta yakala(panel) çağırır. is.yer kalınan yerdir: yarıda kalırsa
  // aynı nesneyle yeniden çağrılınca oradan sürer. Sonuna vardıysa true döner.
  // Sayfa gizliyken yeni satır çizmiyorsa boş yeri geçmez, sekme görünene kadar bekler (kare.js bunu çoğu listede önler).
  async function kaydir(...a) {
    dispatchEvent(new Event('foxey-kare-ac'));
    try { return await kaydirIc(...a); } finally { dispatchEvent(new Event('foxey-kare-kapat')); }
  }
  async function kaydirIc(is, bul, yakala, { adim, ms, durakladi }) {
    let p = null, takilma = 0;
    const eskiYer = bul()?.scrollTop ?? 0;
    const git = y => {
      p.scrollTop = y;
      if (document.hidden) p.dispatchEvent(new Event('scroll')); // gizliyken tarayıcı kaydırma olayı göndermez
    };
    for (let tekrar = 0; ;) {
      if (!p?.isConnected || !p.clientHeight) { // sekmeye dönülünce sayfa paneli yeniden kurabilir
        for (let i = 0; i < 20 && !(p = bul()); i++) await sureBekle(500);
        if (!p) return false;
        is.yer = Math.max(0, is.yer - p.clientHeight);
      }
      git(is.yer);
      await sureBekle(ms);
      for (let i = 0; i < (document.hidden ? 12 : 6) && p.isConnected && cizim(p) !== 'tam'; i++) await sureBekle(ms);
      if (!p.isConnected) continue;
      const c = cizim(p);
      if (document.hidden && c !== 'tam') {
        durakladi(true);
        await gorunurOl();
        durakladi(false);
        continue;
      }
      if (c === 'bos') return false; // görünür sekmede bile çizilmedi, atlayıp eksik dosyaya tam demektense
      // Oynayan video ya da kullanıcı listeyi başka yere kaydırdıysa aynı yere dön
      const hedef = Math.min(is.yer, p.scrollHeight - p.clientHeight);
      if (Math.abs(p.scrollTop - hedef) > p.clientHeight * 0.4 && tekrar++ < 10) continue;
      tekrar = 0;
      yakala(p);
      if (p.scrollTop + p.clientHeight >= p.scrollHeight - 5) {
        // Son satırları sonraki durak kapsamaz, devamı da yeni yüklenebilir: metin durulana kadar bekle
        for (let onceki = null, i = 0; i < 10 && p.isConnected && p.innerText !== onceki; i++) {
          onceki = p.innerText;
          for (let t = 0; t < (document.hidden ? 1500 : ms); t += ms) await sureBekle(ms);
        }
        if (!p.isConnected) continue;
        yakala(p);
        if (p.scrollTop + p.clientHeight >= p.scrollHeight - 5) break;
      }
      const yeni = p.scrollTop + Math.max(40, p.clientHeight * adim);
      takilma = yeni <= is.yer ? takilma + 1 : 0;
      if (takilma > 4) { is.yer = 0; return false; }
      is.yer = yeni;
    }
    p.scrollTop = eskiYer;
    return true;
  }

  // ---------- Kelime ve ad düzeltmeleri ----------
  // Her düzeltme ayrı bir depo kaydıdır (duz:<uuid> = { yanlis, dogru, eklendi }) ve bütün toplantılara uygulanır.
  const DUZ_ON = 'duz:';
  const duzeltmeleriOku = async () => (await onekliOku(DUZ_ON)).map(([id, x]) => ({ ...x, id })).sort((a, b) => a.eklendi - b.eklendi);

  // Meet, kullanıcının kendisini "You" diye yazar. Bu sözcükler konuşmada da geçtiği için yalnızca konuşmacı adında değişir.
  const KENDI_RE = /^(you|sen|siz|vous|tú|usted|du|sie|você|voi|tu|jij|u|あなた)$/i;

  // { ad, metin }: konuşmacı adını ve konuşma metnini düzelten iki fonksiyon
  const duzeltici = liste => ({ ad: degistirici(liste), metin: degistirici(liste.filter(x => !KENDI_RE.test(duz(x.yanlis)))) });

  // Yalnızca tam kelimeler değişir; tek geçiş olduğu için düzeltmeler zincirlenmez.
  function degistirici(liste) {
    const anahtar = s => duz(s).toLowerCase();
    const harita = new Map(liste.map(x => [anahtar(x.yanlis), x.dogru])); // aynı kelime iki kez eklendiyse sonuncusu geçerli
    if (!harita.size) return s => s;
    const kalip = [...harita.keys()].sort((a, b) => b.length - a.length)
      .map(k => k.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&').replace(/ /g, '\\s+')).join('|');
    const re = new RegExp(`(?<![\\p{L}\\p{N}])(?:${kalip})(?![\\p{L}\\p{N}])`, 'giu');
    return s => s.replace(re, m => harita.get(anahtar(m)) ?? m);
  }

  // ---------- Google Meet ----------
  const ALTYAZI_RE = /caption|subtitle|altyaz|subt[ií]t|sous-titre|untertitel|sottotitol|legenda|ondertitel|napisy|субтитр|字幕|자막/i;

  // Satır yapısı: [profil resmi + ad] [metin]. Sınıf adları sık değiştiği için yalnızca yapıya bakılır.
  function meetSatir(cocuk) {
    let e = cocuk;
    while (e.children.length === 1 && e.firstElementChild.tagName !== 'IMG') e = e.firstElementChild;
    const img = e.querySelector('img');
    if (!img || e.querySelector('button, [role="button"]')) return null;
    const ust = [...e.children].find(c => c.contains(img));
    if (!ust || ust === img) return null;
    const metin = duz([...e.children].filter(c => c !== ust).map(c => c.textContent).join(' '));
    const ad = duz([...ust.querySelectorAll('span')].map(s => s.textContent).find(s => s.trim()) || ust.textContent);
    return metin && ad ? { el: cocuk, kisi: ad, metin } : null;
  }
  function meetBolge(belge) {
    const hepsi = [...belge.querySelectorAll('[role="region"]')];
    return hepsi.find(r => ALTYAZI_RE.test(r.getAttribute('aria-label') || ''))
      || hepsi.find(r => r.getAttribute('tabindex') === '0' && !r.querySelector('[role="listitem"]') && [...r.children].some(meetSatir)) || null;
  }
  const meetSatirlar = bolge => [...bolge.children].map(meetSatir).filter(Boolean);

  // ---------- Zoom web toplantısı ----------
  // Toplantı çoğu zaman aynı kökenli bir iframe içinde açılır
  function zoomBelge(belge) {
    try { return belge.querySelector('iframe#webclient')?.contentDocument || belge; } catch { return belge; }
  }
  const zoomBolge = belge => zoomBelge(belge).querySelector('#live-transcription-subtitle, .live-transcription-subtitle__box');
  // Altyazıda ad yazmaz, yalnızca konuşanın profil resmi vardır; kişi önce resim adresiyle tutulur
  function zoomSatirlar(bolge) {
    const s = [];
    let satir = null;
    for (const e of bolge.querySelectorAll('img, .live-transcription-subtitle__item')) {
      if (e.tagName === 'IMG') { satir = { el: e, kisi: e.src || '?', metin: '' }; s.push(satir); }
      else {
        if (!satir) { satir = { el: e, kisi: '?', metin: '' }; s.push(satir); }
        satir.metin = duz(satir.metin + ' ' + e.textContent);
      }
    }
    return s.filter(x => x.metin && !/^(captions are on|you have turned on live transcription)\.?$/i.test(x.metin));
  }
  const adTemizle = s => duz(s).replace(/\s*\([^)]*\)\s*$/, '');
  function zoomAdlar(belge) {
    const b = zoomBelge(belge), adlar = new Map();
    // Aynı resmi (ör. varsayılan resim) iki kişi kullanıyorsa ad verilmez, yanlış kişiye yazmaktansa
    const koy = (src, ad) => { if (src && ad) adlar.set(src, adlar.has(src) && adlar.get(src) !== ad ? null : ad); };
    for (const li of b.querySelectorAll('.participants-li')) {
      koy(li.querySelector('img')?.src, adTemizle(li.querySelector('.participants-item__display-name')?.textContent));
    }
    for (const img of b.querySelectorAll('.video-avatar__avatar img')) {
      koy(img.src, adTemizle(img.closest('.video-avatar__avatar').querySelector('.video-avatar__avatar-footer')?.textContent));
    }
    return adlar;
  }

  // ---------- Zoom bulut kaydı ----------
  // aria-label: "Ad Soyad, 0 hours 9 minutes 49 seconds, metin". Birim adları arayüz diline göre değişir.
  const ETIKET_RE = /^(.*?)[,，、]\s*((?:\d+\s*[^\d\s,，、]+\s*){1,3})[,，、]\s*([\s\S]*)$/;
  function sureOku(s) {
    const n = [...s.matchAll(/(\d+)\s*([^\d\s]+)/g)];
    if (n.length === 1) {
      const b = n[0][2].toLowerCase();
      return +n[0][1] * (/^(h|saat|std|stund)/.test(b) ? 3600 : /^(m|dak|dk)/.test(b) ? 60 : 1);
    }
    return n.reduce((t, x) => t * 60 + +x[1], 0);
  }
  const saatOku = s => s.split(':').reduce((t, x) => t * 60 + +x, 0);

  // Stream ve Recap listesi, yalnızca sayfanın kendi işaretleriyle (dilden bağımsız): satır no -> [kişi, sn, metin].
  // Zaman satır başlığından gelir, bu yüzden aynı kişinin art arda cümleleri tek zaman taşır.
  function streamSatirlar(panel, satirlar) {
    for (const h of panel.querySelectorAll('.ms-List-cell[data-list-index]')) {
      const kisi = duz(h.querySelector('[class*="itemDisplayName"]')?.textContent), z = duz(h.querySelector('[id^="Header-timestamp-"]')?.textContent);
      const metin = [...h.querySelectorAll('[id^="sub-entry-"]')].map(e => duz(e.innerText)).filter(Boolean).join(' ');
      if (kisi && metin && /^\d{1,2}(:\d{2}){1,2}$/.test(z)) satirlar.set(+h.dataset.listIndex, [kisi, saatOku(z), metin]);
    }
  }

  function zoomKayitSatiri(el, onceki) {
    const m = ETIKET_RE.exec(el.getAttribute('aria-label') || '');
    if (m && m[3].trim()) return { kisi: duz(m[1]) || onceki?.kisi || '', sn: sureOku(m[2]), metin: duz(m[3]) };
    // Etiket yoksa görünen metin: [ad] [00:12] metin; ad ve saat yalnızca konuşmacı değişince yazılır
    const metinEl = el.querySelector('.text');
    const s = el.innerText.split('\n').map(duz).filter(Boolean);
    const z = s.findIndex(x => /^\d{1,2}:\d{2}(:\d{2})?$/.test(x));
    const kisi = duz(el.querySelector('.user-name-span')?.textContent) || (z > 0 ? s[z - 1] : '') || onceki?.kisi || '';
    const metin = duz(metinEl ? metinEl.textContent : s.slice(z + 1).join(' '));
    return metin ? { kisi, sn: z >= 0 ? saatOku(s[z]) : onceki?.sn ?? 0, metin } : null;
  }

  const gorunur = e => e.getClientRects().length > 0;
  function zoomKayitListe(belge) {
    const satir = [...belge.querySelectorAll('.transcript-list-item')].filter(gorunur);
    const kayan = [...belge.querySelectorAll('.vue-recycle-scroller')].filter(gorunur)
      .find(s => (satir.length ? s.contains(satir[0]) : /\b\d{1,2}:\d{2}\b/.test(s.innerText)));
    return satir.length || kayan ? { kayan } : null;
  }

  // is: { yer, satirlar } yarıda kalırsa sonraki çağrıda sürer; is.tamam listenin sonuna varıldığını söyler
  async function zoomKayitTopla(belge, ilerleme, is = { yer: 0 }, durakladi = () => {}) {
    const l = zoomKayitListe(belge);
    if (!l) return null;
    const satirlar = is.satirlar ||= new Map();
    const yakala = () => {
      const kap = kayan || belge;
      let g = [...kap.querySelectorAll('.transcript-list-item')];
      if (!g.length && kayan) g = [...kayan.querySelectorAll('.vue-recycle-scroller__item-view')];
      // Sanal listede yalnızca görünen satırlar vardır ve DOM sırası karışıktır
      const yer = e => {
        const v = e.closest('.vue-recycle-scroller__item-view');
        const m = v && /translateY\(\s*(-?[\d.]+)px/.exec(v.style.transform || '');
        return m ? +m[1] : null;
      };
      g = g.map((e, i) => ({ e, y: yer(e) ?? i })).filter(x => x.y >= 0 && gorunur(x.e)).sort((a, b) => a.y - b.y);
      let onceki = null;
      for (const { e, y } of g) {
        const k = zoomKayitSatiri(e, onceki || satirlar.get(y));
        if (!k) continue;
        onceki = k;
        if (!satirlar.has(y)) satirlar.set(y, k);
      }
      ilerleme(satirlar.size);
    };
    let kayan = l.kayan;
    if (!kayan) { yakala(); is.tamam = true; }
    else is.tamam = await kaydir(is, () => zoomKayitListe(belge)?.kayan || null, p => { kayan = p; yakala(); }, { adim: 0.5, ms: 250, durakladi });
    return [...satirlar].sort((a, b) => a[0] - b[0]).map(([, k]) => [k.kisi || '?', k.sn, k.metin]);
  }

  // ---------- Canlı toplantı dinleyicisi ----------
  const depo = () => globalThis.chrome?.storage?.local;
  // Sekme başlığı: "Meet - Haftalık toplantı" -> "Haftalık toplantı"; kod ya da boşsa hizmetin adı
  function toplantiAdi(yer, baslik) {
    const b = duz(baslik).replace(/^\(\d+\)\s*/, '');
    if (yer === 'meet') {
      const t = b.replace(/^(Google )?Meet\s*[-–:]\s*/i, '');
      return !t || /^(google )?meet$/i.test(t) || /^[a-z]{3}-[a-z]{4}-[a-z]{3}$/i.test(t) ? 'Google Meet' : t;
    }
    return b.replace(/\s*[-|–]\s*Zoom( Workplace)?$/i, '') || 'Zoom';
  }

  function dinle(kaynak, bilinmeyen, degisti) {
    const yer = kaynak.yer;
    // Meet, sekme değişince toplantıyı küçük bir üst pencereye taşıyabilir; altyazı oradaysa oradan okunur
    const bolgeBul = () => {
      if (yer === 'zoom') return zoomBolge(document);
      const ust = globalThis.documentPictureInPicture?.window?.document;
      return meetBolge(document) || (ust ? meetBolge(ust) : null);
    };
    let sonDegisim = Date.now(), bolgesiz = 0, okunmayan = 0, okunmayanMetin = '', depoHata = false, sonTara = 0;
    let oturum = null, bolge = null, id = null, baslik = '', yazilan = 0, bitti = false, bekleyen = null;
    const adlar = new Map(), sira = new Map();

    // Zoom'da ad sonradan öğrenilebilir; o yüzden her okumada yeniden çözülür
    const ad = kisi => {
      if (yer === 'meet' || oturum?.eskiKisiler.has(kisi)) return kisi;
      if (adlar.get(kisi)) return adlar.get(kisi);
      if (!sira.has(kisi)) sira.set(kisi, sira.size + 1 + (oturum?.eskiKisiler.size || 0));
      return bilinmeyen(sira.get(kisi));
    };
    const kayitlar = () => (oturum ? oturum.kayitlar(ad) : []);

    async function basla() {
      const simdi = Date.now();
      let eski = null;
      try {
        eski = (await onekliOku(CANLI_ON)).filter(([, v]) => v.anahtar === kaynak.anahtar && simdi - v.son < DEVAM_SURE)
          .sort((a, b) => b[1].son - a[1].son)[0] || null;
      } catch { /* eklenti güncellendi: bellekte toplamaya devam et */ }
      if (bitti) return;
      id = eski ? eski[0] : CANLI_ON + crypto.randomUUID();
      oturum = yeniOturum(eski ? eski[1].bas : simdi, eski ? eski[1].kayitlar : [], yer === 'meet');
      oturum.eskiKisiler = new Set(eski ? eski[1].kayitlar.map(k => k[0]) : []);
      baslik = eski ? eski[1].baslik : '';
      tara();
    }

    async function yaz() {
      if (!oturum || oturum.surum === yazilan) return;
      const surum = oturum.surum;
      try {
        await depo().set({ [id]: {
          yer, anahtar: kaynak.anahtar, baslik: tamBaslik(), adres: location.origin + location.pathname,
          bas: oturum.bas, son: Date.now(), kayitlar: kayitlar(), kalici: !!(await depo().get(ARSIV))[ARSIV],
        } });
        yazilan = surum;
        depoHata = false;
      } catch { depoHata = true; /* veri bellekte duruyor, kullanıcı uyarılır */ }
    }

    const tamBaslik = () => {
      const t = new Date(oturum ? oturum.bas : Date.now()), p = n => String(n).padStart(2, '0');
      const gun = `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}`;
      const b = baslik || toplantiAdi(yer, document.title);
      return b.endsWith(gun) ? b : `${b} ${gun}`;
    };

    function tara() {
      if (bitti || !oturum) return;
      sonTara = Date.now();
      const b = bolgeBul();
      if (b !== bolge) {
        gozcu.disconnect();
        bolge = b;
        if (b) gozcu.observe(b, { childList: true, subtree: true, characterData: true });
      }
      if (b) {
        const once = oturum.surum;
        if (yer === 'zoom') for (const [src, a] of zoomAdlar(document)) if (a) adlar.set(src, a);
        const satirlar = yer === 'meet' ? meetSatirlar(b) : zoomSatirlar(b);
        oturum.isle(satirlar);
        // Altyazı alanındaki yazı değişip duruyor ama satır çıkmıyorsa sayfanın yapısı değişmiştir
        const yazi = satirlar.length ? '' : duz(b.textContent);
        if (!yazi) okunmayan = 0;
        else if (yazi !== okunmayanMetin) okunmayan++;
        okunmayanMetin = yazi;
        // Toplantı bitince sekme başlığı değişir; konuşma sürerken görülen başlık saklanır
        if (oturum.surum !== once) { baslik = toplantiAdi(yer, document.title); sonDegisim = Date.now(); }
        bolgesiz = 0;
      } else bolgesiz ||= Date.now();
      degisti();
    }
    // Not alma sessizce durmasın: kullanıcıya gösterilecek sorun ya da null
    function sorun() {
      const n = oturum ? oturum.bloklar.length : 0, simdi = Date.now();
      if (depoHata && n) return 'depo';
      if (okunmayan >= OKUNMAYAN_ESIK) return 'okunmuyor';
      if (!n) return null; // henüz başlamadı, durum satırı ne yapılacağını zaten söylüyor
      // Zoom altyazı kutusunu sessizlikte de kaldırabilir, orada yalnızca süreye bakılır
      if (yer === 'meet' && bolgesiz && simdi - bolgesiz > KAPANDI_SURE) return 'kapandi';
      return simdi - sonDegisim > SESSIZ_SURE ? 'sessiz' : null;
    }
    const gozcu = new MutationObserver(() => {
      // Gizli sekmede zamanlayıcı saniyede bire iner, bu arada satır silinebilir; hemen okunur
      if (document.hidden) { if (Date.now() - sonTara > 150) tara(); }
      if (!bekleyen) bekleyen = setTimeout(() => { bekleyen = null; tara(); }, 150);
    });
    const saat = setInterval(tara, 1000);
    const kayitSaati = setInterval(yaz, 5000);
    const ayril = () => { tara(); yaz(); };
    addEventListener('pagehide', ayril);
    basla();

    return {
      anahtar: kaynak.anahtar,
      baslik: tamBaslik,
      kayitlar,
      acikMi: () => !!bolge,
      sorun,
      adsizMi: () => yer === 'zoom' && !!oturum && oturum.bloklar.some(b => !adlar.get(b.kisi) && !oturum.eskiKisiler.has(b.kisi)),
      kapat() { ayril(); bitti = true; gozcu.disconnect(); clearInterval(saat); clearInterval(kayitSaati); removeEventListener('pagehide', ayril); },
    };
  }

  return {
    CANLI_ON, SAKLAMA, ARSIV, DUZ_ON, onekliOku, arsivle, kaydir, duzeltmeleriOku, duzeltici, bul, birlestir, yeniOturum, durumYap, streamSatirlar, toplantiAdi, dinle,
    meetBolge, meetSatirlar, zoomBolge, zoomSatirlar, zoomAdlar, zoomKayitSatiri, zoomKayitTopla, sureOku,
  };
})();
