(() => {
  const AYAR = globalThis.TS_CONFIG;
  const KOK_ID = 'transcript-saver-root';
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const ZAMAN_RE = /\b\d{1,2}:\d{2}(?::\d{2})?\b/g;

  // ---------- Arayüz dili: tarayıcı Türkçeyse Türkçe, değilse İngilizce ----------
  const TR = (typeof navigator !== 'undefined' && (navigator.language || '').toLowerCase().startsWith('tr'));
  const S = TR ? {
    title: 'Transkript',
    copy: 'Kopyala',
    openPanel: 'Önce transkript panelini aç',
    collecting: n => `Toplanıyor… ${n}`,
    downloaded: n => `İndirildi: ${n} konuşma`,
    copied: n => `Kopyalandı: ${n} konuşma`,
    copyRetry: 'Hazır, tekrar Kopyala\'ya bas',
    copyFailed: 'Kopyalanamadı',
    noSrt: 'Bu transkriptte zaman bilgisi bulunamadı',
    fileSuffix: 'transkript',
    fallbackTitle: 'toplanti',
    askRate: 'İşine yaradı mı?',
    rate: 'Chrome Web Store\'da puan ver ★',
    later: 'Belki sonra',
    pro: {
      open: 'Pro',
      close: 'Kapat',
      speakers: 'Konuşmacılar',
      shareHint: 'Yüzdeler, söylenen kelimelerin payıdır',
      range: 'Zaman aralığı',
      from: 'Başlangıç', to: 'Bitiş',
      rangePh: ['0:00', 'son'],
      badRange: 'Zamanı 12:30 ya da 1:05:00 gibi yaz',
      empty: 'Bu seçimde konuşma yok',
      noSpeakers: 'Bu transkriptte konuşmacı bilgisi bulunamadı',
      save: 'Seçimi kaydet',
      ai: 'Yapay zekâ için kopyala',
      aiCopy: 'Komutla kopyala',
      aiDone: 'Kopyalandı. Yapay zekâ asistanına yapıştır',
      left: n => `Lisanssız ${n} deneme hakkın kaldı`,
      none: 'Deneme hakkın bitti',
      active: 'Pro etkin',
      preview: 'Önizleme sürümü',
      buy: 'Pro\'yu satın al',
      haveKey: 'Lisans anahtarı',
      activate: 'Etkinleştir',
      working: 'Kontrol ediliyor…',
      findKey: 'Anahtarımı bul',
      remove: 'Lisansı bu cihazdan kaldır',
      needPro: 'Bunun için Pro gerekiyor',
      revoked: 'Lisansın artık geçerli değil',
      reload: 'Eklenti güncellendi, sayfayı yenile',
      errors: {
        gecersiz: 'Bu anahtar geçerli değil. Satın alma e-postandan yeniden kopyala',
        limit: 'Bu anahtar en fazla sayıda cihazda etkin. Birinden kaldırıp yeniden dene',
        baglanti: 'Lisans sunucusuna ulaşılamadı. Biraz sonra yeniden dene',
      },
      csv: ['Zaman', 'Konuşmacı', 'Metin'],
      prompts: [
        ['Toplantı tutanağı', 'Aşağıdaki toplantı transkriptinden bir toplantı tutanağı hazırla. Bölümler: katılımcılar, görüşülen konular, alınan kararlar, aksiyon maddeleri (sorumlu ve varsa tarih), açık kalan sorular.'],
        ['Kararlar ve aksiyonlar', 'Aşağıdaki toplantı transkriptinden alınan kararları ve aksiyon maddelerini çıkar. Aksiyonları tablo yap: iş, sorumlu, tarih, transkriptteki zaman.'],
        ['Kısa özet', 'Aşağıdaki toplantı transkriptini, toplantıya katılmamış biri için en fazla 10 maddede özetle.'],
        ['Gereksinim listesi', 'Aşağıdaki toplantı transkriptinden gereksinimleri çıkar. Her biri için: gereksinim, isteyen kişi, gerekçe, transkriptteki zaman. Belirsiz ya da çelişen noktaları ayrıca listele.'],
      ],
      promptRule: 'Yalnızca transkriptte geçen bilgiyi kullan. Sorumlu ya da tarih söylenmemişse "belirtilmedi" yaz. Yanıtı transkriptin dilinde ver.',
    },
  } : {
    title: 'Transcript',
    copy: 'Copy',
    openPanel: 'Open the transcript panel first',
    collecting: n => `Collecting… ${n}`,
    downloaded: n => `Downloaded: ${n} entries`,
    copied: n => `Copied: ${n} entries`,
    copyRetry: 'Ready, click Copy again',
    copyFailed: 'Could not copy',
    noSrt: 'No timing info found in this transcript',
    fileSuffix: 'transcript',
    fallbackTitle: 'meeting',
    askRate: 'Did it save you time?',
    rate: 'Rate it on the Chrome Web Store ★',
    later: 'Maybe later',
    pro: {
      open: 'Pro',
      close: 'Close',
      speakers: 'Speakers',
      shareHint: 'Percentages are the share of words spoken',
      range: 'Time range',
      from: 'From', to: 'To',
      rangePh: ['0:00', 'end'],
      badRange: 'Write times like 12:30 or 1:05:00',
      empty: 'No speech in this selection',
      noSpeakers: 'No speaker info found in this transcript',
      save: 'Save selection',
      ai: 'Copy for AI',
      aiCopy: 'Copy with prompt',
      aiDone: 'Copied. Paste it into your AI assistant',
      left: n => `${n} free ${n === 1 ? 'try' : 'tries'} left`,
      none: 'No free tries left',
      active: 'Pro is active',
      preview: 'Preview build',
      buy: 'Get Pro',
      haveKey: 'License key',
      activate: 'Activate',
      working: 'Checking…',
      findKey: 'Find my key',
      remove: 'Remove license from this device',
      needPro: 'This needs Pro',
      revoked: 'Your license is no longer valid',
      reload: 'The extension was updated, reload the page',
      errors: {
        gecersiz: 'This key is not valid. Copy it again from your purchase email',
        limit: 'This key is active on its maximum number of devices. Remove it from one and try again',
        baglanti: 'Could not reach the license server. Try again in a moment',
      },
      csv: ['Time', 'Speaker', 'Text'],
      prompts: [
        ['Meeting minutes', 'Write meeting minutes from the transcript below. Sections: participants, topics discussed, decisions made, action items (owner and due date if stated), open questions.'],
        ['Decisions and action items', 'Extract the decisions and action items from the meeting transcript below. Put the action items in a table: task, owner, due date, time in the transcript.'],
        ['Short summary', 'Summarize the meeting transcript below in at most 10 bullet points for someone who was not there.'],
        ['Requirements list', 'Extract the requirements from the meeting transcript below. For each: requirement, who asked for it, reason, time in the transcript. List unclear or conflicting points separately.'],
      ],
      promptRule: 'Use only what is said in the transcript. If an owner or date was not stated, write "not stated". Answer in the language of the transcript.',
    },
  };

  // Yorum isteği: yalnızca ilk başarılı indirmeden sonra, bir kez (tek bayrak: chrome.storage.local)
  const YORUM_URL = 'https://chromewebstore.google.com/detail/inbgpffmjeipkhmbiihfbgfkdniccoln/reviews';
  const YORUM_BAYRAK = 'yorumSoruldu';

  // ---------- Ayrıştırma ----------
  // Panel yapısı (her konuşmacı bloğu):
  //   [Baş harfler]            ör. "NB" (fotoğraf yoksa)
  //   Ad Soyad (Şirket)
  //   0 dakika 19 saniye
  //   0:19
  //   Ad Soyad (Şirket) 0 dakika 19 saniye    <- her konuşmanın başlığı
  //   Konuşma metni
  const BIRIM = {
    saat: 3600, hour: 3600, hours: 3600,
    dakika: 60, minute: 60, minutes: 60,
    saniye: 1, second: 1, seconds: 1,
  };
  const SURE_PARCA = '\\d+\\s+(?:saat|dakika|saniye|hours?|minutes?|seconds?)';
  const SURE_RE = new RegExp(`^(?:${SURE_PARCA}\\s*){1,3}$`, 'i');
  const KONUSMA_RE = new RegExp(`^(.+?)\\s+((?:${SURE_PARCA}\\s*){1,3})$`, 'i');
  const SAAT_RE = /^\d{1,2}:\d{2}(?::\d{2})?$/;
  const BAS_HARF_RE = /^[A-ZÇĞİÖŞÜ]{1,3}$/;
  const OLAY_RE = /(dökümü|transkripsiyonu|transkripti|kaydı)\s+(başlattı|durdurdu)|(started|stopped)\s+(transcription|recording)/i;

  const saniyeye = sure => {
    let s = 0;
    sure.replace(/(\d+)\s+(\S+)/g, (_, n, b) => { s += +n * (BIRIM[b.toLowerCase()] || 0); });
    return s;
  };

  // "NB" gibi satır gerçekten "Nazlı Merve Başar" gibi bir ismin baş harfleri mi?
  const basHarfMi = (s, isim) => {
    if (!BAS_HARF_RE.test(s) || !isim) return false;
    const h = isim.replace(/\(.*?\)/g, ' ').trim().split(/\s+/).filter(Boolean).map(w => w[0].toLocaleUpperCase('tr'));
    return h.length > 0 && s[0] === h[0] && (s.length === 1 || s[s.length - 1] === h[h.length - 1]);
  };
  const bilinenBasHarf = (s, d) => [...d.konusmacilar].some(n => basHarfMi(s, n));

  const yeniDurum = () => ({ kayitlar: new Map(), konusmacilar: new Set(), sira: 0, maxSn: -1, ham: [], hamGorulen: new Set() });

  // Panelin o anki görünen metnini işler; kayıtlar konuşmacı+zaman anahtarıyla birikir
  function ayristir(metin, d) {
    const L = metin.split('\n').map(s => s.trim()).filter(Boolean);

    // Ham yedek (ayrıştırma hiçbir şey bulamazsa kullanılır)
    for (const s of L) if (!d.hamGorulen.has(s)) { d.hamGorulen.add(s); d.ham.push(s); }

    // Başlık isimlerini öğren: ardından süre satırı gelen satır
    for (let i = 0; i < L.length - 1; i++) {
      if (SURE_RE.test(L[i + 1]) && !SURE_RE.test(L[i]) && !SAAT_RE.test(L[i])) d.konusmacilar.add(L[i]);
    }

    let aktif = null, tampon = [], sonSn = -1;
    const bosalt = tamamlandi => {
      if (aktif && tampon.length) {
        if (tamamlandi) { aktif.parcalar = tampon; aktif.kesin = true; }
        else if (!aktif.kesin && tampon.join(' ').length > aktif.parcalar.join(' ').length) aktif.parcalar = tampon;
      }
      aktif = null; tampon = [];
    };

    for (let i = 0; i < L.length; i++) {
      const s = L[i], sonraki = L[i + 1] || '', ikiSonraki = L[i + 2] || '';

      const k = KONUSMA_RE.exec(s);
      if (k && !SURE_RE.test(s) && (d.konusmacilar.size === 0 || d.konusmacilar.has(k[1]))) {
        bosalt(true);
        const sn = saniyeye(k[2]);
        sonSn = sn;
        if (sn > d.maxSn) d.maxSn = sn;
        const anahtar = k[1] + '|' + sn;
        aktif = d.kayitlar.get(anahtar);
        if (!aktif) {
          aktif = { tur: 'konusma', konusmaci: k[1], sn, parcalar: [], kesin: false, sira: d.sira++ };
          d.kayitlar.set(anahtar, aktif);
        }
        continue;
      }

      if (OLAY_RE.test(s)) {
        bosalt(true);
        if (i === 0) continue; // kimin yaptığı görünmüyor; bir önceki/sonraki görüntüde tam yakalanır
        const onceki = L[i - 1];
        const kim = !SURE_RE.test(onceki) && !SAAT_RE.test(onceki) && !KONUSMA_RE.test(onceki) ? onceki : '';
        const anahtar = 'olay|' + kim + '|' + s;
        if (!d.kayitlar.has(anahtar)) {
          d.kayitlar.set(anahtar, {
            tur: 'olay', metin: (kim ? kim + ' ' : '') + s,
            sn: sonSn !== -1 ? sonSn : d.maxSn, sira: d.sira++,
          });
        }
        continue;
      }

      const yapisal =
        SURE_RE.test(s) || SAAT_RE.test(s) ||
        (basHarfMi(s, sonraki) && (SURE_RE.test(ikiSonraki) || !ikiSonraki)) ||
        d.konusmacilar.has(s) ||
        SURE_RE.test(sonraki) || OLAY_RE.test(sonraki);
      if (yapisal) { bosalt(true); continue; }

      if (aktif) tampon.push(s);
    }
    bosalt(false); // görüntünün altında kesilmiş olabilir
  }

  // Görüntünün altında kesilmiş metinlerden sonradan öğrenilen başlık satırlarını (baş harf, isim) temizle
  function metinAl(k, d) {
    const p = [...k.parcalar];
    if (!k.kesin) {
      while (p.length && (d.konusmacilar.has(p[p.length - 1]) || bilinenBasHarf(p[p.length - 1], d))) p.pop();
    }
    return p.join(' ');
  }

  function siraliKayitlar(d) {
    return [...d.kayitlar.values()]
      .map(k => (k.tur === 'olay' ? k : { ...k, metin: metinAl(k, d) }))
      .filter(k => k.tur === 'olay' || k.metin)
      .sort((a, b) => a.sn - b.sn || a.sira - b.sira);
  }

  // Art arda aynı konuşmacının konuşmalarını tek blokta topla
  function gruplar(kayitlar) {
    const g = [];
    for (const k of kayitlar) {
      const son = g[g.length - 1];
      if (k.tur === 'olay') g.push({ tur: 'olay', metin: k.metin });
      else if (son && son.tur === 'konusma' && son.konusmaci === k.konusmaci) son.satirlar.push(k.metin);
      else g.push({ tur: 'konusma', konusmaci: k.konusmaci, sn: k.sn, satirlar: [k.metin] });
    }
    return g;
  }

  // ---------- Çıktılar ----------
  const p2 = n => String(n).padStart(2, '0');
  const zaman = sn => {
    const h = Math.floor(sn / 3600), m = Math.floor(sn % 3600 / 60), s = sn % 60;
    return h ? `${h}:${p2(m)}:${p2(s)}` : `${p2(m)}:${p2(s)}`;
  };
  const srtZaman = sn => `${p2(Math.floor(sn / 3600))}:${p2(Math.floor(sn % 3600 / 60))}:${p2(sn % 60)},000`;

  function txtYap(d, baslik) {
    const k = siraliKayitlar(d);
    if (!k.some(x => x.tur === 'konusma')) return { metin: d.ham.join('\n'), adet: d.ham.length };
    const govde = gruplar(k).map(g => g.tur === 'olay'
      ? `— ${g.metin} —`
      : `${g.konusmaci}  [${zaman(g.sn)}]\n${g.satirlar.join('\n')}`).join('\n\n');
    return { metin: `${baslik}\n\n${govde}\n`, adet: k.filter(x => x.tur === 'konusma').length };
  }

  function bitisSn(k, i) {
    const x = k[i], sonraki = k.slice(i + 1).find(y => y.sn > x.sn);
    return Math.max(Math.min(sonraki ? sonraki.sn : x.sn + 5, x.sn + 15), x.sn + 1);
  }

  function srtYap(d) {
    const k = siraliKayitlar(d).filter(x => x.tur === 'konusma');
    if (!k.length) return null;
    const bloklar = k.map((x, i) => {
      return `${i + 1}\n${srtZaman(x.sn)} --> ${srtZaman(bitisSn(k, i))}\n${x.konusmaci}: ${x.metin}`;
    });
    return { metin: bloklar.join('\n\n') + '\n', adet: k.length };
  }

  // ---------- Pro: seçim ve ek çıktılar ----------
  // "12:30", "1:05:00" ya da "12" (dakika) -> saniye; boş -> null; anlaşılmazsa NaN
  function zamanOku(s) {
    s = s.trim();
    if (!s) return null;
    if (!/^\d+(:\d{1,2}){0,2}$/.test(s)) return NaN;
    const p = s.split(':').map(Number);
    if (p.length === 1) return p[0] * 60;
    if (p.slice(1).some(x => x > 59)) return NaN;
    return p.reduce((t, x) => t * 60 + x, 0);
  }

  // Seçime uyan kayıtlarla aynı yapıda yeni bir durum döner; bütün çıktı fonksiyonları onunla da çalışır.
  // Konuşmacı seçiliyse olay satırları ("kaydı başlattı") çıkarılır, çünkü seçilen kişiye ait değiller.
  function suz(d, { kisiler = null, bas = null, son = null } = {}) {
    const kayitlar = new Map([...d.kayitlar].filter(([, k]) =>
      (bas === null || k.sn >= bas) && (son === null || k.sn <= son) &&
      (!kisiler || (k.tur === 'konusma' && kisiler.has(k.konusmaci)))));
    return { ...d, kayitlar, ham: [] };
  }

  // Konuşmacıların kelime payı (transkriptte konuşma bitişi olmadığı için süre değil)
  function paylar(d) {
    const say = new Map();
    let toplam = 0;
    for (const k of siraliKayitlar(d)) {
      if (k.tur !== 'konusma') continue;
      const n = k.metin.split(/\s+/).filter(Boolean).length;
      say.set(k.konusmaci, (say.get(k.konusmaci) || 0) + n);
      toplam += n;
    }
    return [...say].map(([ad, n]) => ({ ad, yuzde: toplam ? Math.round(n / toplam * 100) : 0, n })).sort((a, b) => b.n - a.n);
  }

  const mdKacis = s => s.replace(/[\\`*_[\]<>]/g, '\\$&').replace(/^(\s*)([#+-]|\d+(?=[.)]))/, (_, b, x) => /\d/.test(x) ? b + x + '\\' : b + '\\' + x);
  function mdYap(d, baslik) {
    return `# ${mdKacis(baslik)}\n\n` + gruplar(siraliKayitlar(d)).map(g => g.tur === 'olay'
      ? `*${mdKacis(g.metin)}*`
      : `**${mdKacis(g.konusmaci)}** (${zaman(g.sn)})\n\n${g.satirlar.map(mdKacis).join('  \n')}`).join('\n\n') + '\n';
  }

  function vttYap(d) {
    const k = siraliKayitlar(d).filter(x => x.tur === 'konusma');
    const e = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const t = sn => srtZaman(sn).replace(',', '.');
    return 'WEBVTT\n\n' + k.map((x, i) => `${t(x.sn)} --> ${t(bitisSn(k, i))}\n<v ${e(x.konusmaci)}>${e(x.metin)}`).join('\n\n') + '\n';
  }

  // Excel, ondalık ayracı virgül olan dillerde sütun ayracı olarak noktalı virgül bekler
  function csvYap(d, basliklar, ayrac = (1.1).toLocaleString().includes(',') ? ';' : ',') {
    const h = s => `"${(/^[=+\-@\t]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
    const satirlar = siraliKayitlar(d).filter(x => x.tur === 'konusma')
      .map(x => [`${p2(Math.floor(x.sn / 3600))}:${p2(Math.floor(x.sn % 3600 / 60))}:${p2(x.sn % 60)}`, x.konusmaci, x.metin]);
    return '\ufeff' + [basliklar, ...satirlar].map(r => r.map(h).join(ayrac)).join('\r\n') + '\r\n';
  }

  const aiYap = (d, baslik, komut, kural) => `${komut}\n${kural}\n\n--- ${baslik} ---\n\n${txtYap(d, baslik).metin}`;

  // --- Minimal .docx üretimi (kütüphanesiz, sıkıştırmasız zip) ---
  const CRC_TABLO = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();
  const crc32 = b => {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < b.length; i++) c = CRC_TABLO[(c ^ b[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  };

  function zipYap(dosyalar) {
    const enc = new TextEncoder();
    const parcalar = [], merkez = [];
    let ofset = 0;
    for (const f of dosyalar) {
      const ad = enc.encode(f.ad), veri = enc.encode(f.icerik), crc = crc32(veri), n = veri.length;
      const yerel = new Uint8Array(30 + ad.length), v = new DataView(yerel.buffer);
      v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x0800, true);
      v.setUint16(8, 0, true); v.setUint16(10, 0, true); v.setUint16(12, 0x21, true);
      v.setUint32(14, crc, true); v.setUint32(18, n, true); v.setUint32(22, n, true);
      v.setUint16(26, ad.length, true); v.setUint16(28, 0, true); yerel.set(ad, 30);

      const m = new Uint8Array(46 + ad.length), w = new DataView(m.buffer);
      w.setUint32(0, 0x02014b50, true); w.setUint16(4, 20, true); w.setUint16(6, 20, true);
      w.setUint16(8, 0x0800, true); w.setUint16(10, 0, true); w.setUint16(12, 0, true);
      w.setUint16(14, 0x21, true); w.setUint32(16, crc, true); w.setUint32(20, n, true);
      w.setUint32(24, n, true); w.setUint16(28, ad.length, true); w.setUint32(42, ofset, true);
      m.set(ad, 46);

      parcalar.push(yerel, veri);
      merkez.push(m);
      ofset += yerel.length + n;
    }
    const merkezBoyut = merkez.reduce((a, b) => a + b.length, 0);
    const son = new Uint8Array(22), e = new DataView(son.buffer);
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, dosyalar.length, true);
    e.setUint16(10, dosyalar.length, true); e.setUint32(12, merkezBoyut, true); e.setUint32(16, ofset, true);
    return [...parcalar, ...merkez, son];
  }

  const xe = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const FONT = '<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>';
  const run = (t, o = {}) =>
    `<w:r><w:rPr>${FONT}${o.b ? '<w:b/>' : ''}${o.i ? '<w:i/>' : ''}${o.renk ? `<w:color w:val="${o.renk}"/>` : ''}` +
    `<w:sz w:val="${o.boyut || 22}"/></w:rPr><w:t xml:space="preserve">${xe(t)}</w:t></w:r>`;
  const par = (icerik, once = 0, sonra = 60) =>
    `<w:p><w:pPr><w:spacing w:before="${once}" w:after="${sonra}"/></w:pPr>${icerik}</w:p>`;

  function docxYap(d, baslik) {
    const k = siraliKayitlar(d);
    let govde = par(run(baslik, { b: true, boyut: 32 }), 0, 240);
    let adet;
    if (!k.some(x => x.tur === 'konusma')) {
      govde += d.ham.map(s => par(run(s))).join('');
      adet = d.ham.length;
    } else {
      for (const g of gruplar(k)) {
        if (g.tur === 'olay') { govde += par(run(g.metin, { i: true, renk: '808080' }), 160); continue; }
        govde += par(run(g.konusmaci, { b: true }) + run('   ' + zaman(g.sn), { renk: '808080', boyut: 18 }), 200, 40);
        govde += g.satirlar.map(s => par(run(s))).join('');
      }
      adet = k.filter(x => x.tur === 'konusma').length;
    }
    const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    const dosyalar = [
      { ad: '[Content_Types].xml', icerik: `${xml}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>` },
      { ad: '_rels/.rels', icerik: `${xml}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>` },
      { ad: 'word/document.xml', icerik: `${xml}<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${govde}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr></w:body></w:document>` },
    ];
    return { parcalar: zipYap(dosyalar), adet };
  }

  // Test kancası (sayfada etkisiz)
  if (typeof globalThis !== 'undefined' && globalThis.__TS_TEST__) {
    Object.assign(globalThis.__TS_TEST__, { yeniDurum, ayristir, siraliKayitlar, txtYap, srtYap, docxYap, suz, paylar, zamanOku, mdYap, vttYap, csvYap, aiYap, S });
    return;
  }

  // ---------- Panel bulma ve toplama ----------
  const oynaticiSayfasiMi = () => /stream\.aspx/i.test(location.href);

  function paneliBul() {
    const adaylar = [...document.querySelectorAll('div, section, ul')]
      .filter(e => e.scrollHeight > e.clientHeight + 150 && e.clientHeight > 80);
    if (!adaylar.length) return null;
    const puan = e => (e.innerText.match(ZAMAN_RE) || []).length;
    adaylar.sort((a, b) => puan(b) - puan(a) || b.scrollHeight - a.scrollHeight);
    return puan(adaylar[0]) > 0 ? adaylar[0] : null;
  }

  async function topla(panel, ilerleme) {
    const eskiTop = panel.scrollTop;
    const d = yeniDurum();
    const yakala = () => { ayristir(panel.innerText, d); ilerleme(d.kayitlar.size || d.ham.length); };

    panel.scrollTop = 0;
    await sleep(600);
    yakala();

    let oncekiTop = -1, takilma = 0;
    while (panel.scrollTop + panel.clientHeight < panel.scrollHeight - 5) {
      panel.scrollTop += panel.clientHeight * 0.5;
      await sleep(400);
      yakala();
      if (panel.scrollTop === oncekiTop) { if (++takilma > 3) break; }
      else { takilma = 0; oncekiTop = panel.scrollTop; }
    }
    await sleep(400);
    yakala();

    panel.scrollTop = eskiTop;
    return d;
  }

  // ---------- Dosya / pano ----------
  function baslikAl() {
    return (document.title || S.fallbackTitle).replace(/\s+/g, ' ').trim();
  }
  function dosyaAdi(uzanti) {
    const b = baslikAl().replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
    return `${b} - ${S.fileSuffix}.${uzanti}`;
  }
  function indir(parcalar, tip, ad) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(parcalar, { type: tip }));
    a.download = ad;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  let calisiyor = false;
  let onbellek = { url: null, durum: null };
  let durumEl = null;
  let yorumEl = null;
  const durum = t => { if (durumEl) durumEl.textContent = t; };

  // İlk başarılı indirmeden sonra bir kez nazikçe puan ister; hata verirse indirmeyi asla bozmaz
  async function yorumIste() {
    try {
      if (!yorumEl || !globalThis.chrome?.storage?.local) return;
      const kayit = await chrome.storage.local.get(YORUM_BAYRAK);
      if (kayit[YORUM_BAYRAK]) return;
      await chrome.storage.local.set({ [YORUM_BAYRAK]: true });
      yorumEl.hidden = false;
    } catch { /* sessizce geç */ }
  }

  async function veriAl() {
    if (onbellek.url === location.href && onbellek.durum) return onbellek.durum;
    const panel = paneliBul();
    if (!panel) throw new Error(S.openPanel);
    const d = await topla(panel, n => durum(S.collecting(n)));
    onbellek = { url: location.href, durum: d };
    return d;
  }

  async function calistir(mod) {
    if (calisiyor) return;
    calisiyor = true;
    try {
      const hazirdi = onbellek.url === location.href && !!onbellek.durum;
      const d = await veriAl();
      const baslik = baslikAl();
      if (mod === 'txt') {
        const r = txtYap(d, baslik);
        indir([r.metin], 'text/plain;charset=utf-8', dosyaAdi('txt'));
        durum(S.downloaded(r.adet));
        yorumIste();
      } else if (mod === 'docx') {
        const r = docxYap(d, baslik);
        indir(r.parcalar, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', dosyaAdi('docx'));
        durum(S.downloaded(r.adet));
        yorumIste();
      } else if (mod === 'srt') {
        const r = srtYap(d);
        if (!r) durum(S.noSrt);
        else { indir([r.metin], 'application/x-subrip;charset=utf-8', dosyaAdi('srt')); durum(S.downloaded(r.adet)); yorumIste(); }
      } else {
        const r = txtYap(d, baslik);
        try {
          await navigator.clipboard.writeText(r.metin);
          durum(S.copied(r.adet));
        } catch {
          // Uzun toplama sırasında tıklama izni düşebiliyor; veri hazır, ikinci tık anında kopyalar
          durum(hazirdi ? S.copyFailed : S.copyRetry);
        }
      }
    } catch (e) {
      durum(e.message);
    }
    calisiyor = false;
  }

  // ---------- Pro paneli ----------
  // Pro, ödeme bilgileri config.js'e yazılana kadar kullanıcıya hiç görünmez
  const proAcik = AYAR.onizleme || !!(AYAR.polar.benefit && AYAR.polar.satinAl);
  const P = S.pro;
  let pro = null; // { el, url, d }

  async function sor(is, ek = {}) {
    try { return (await chrome.runtime.sendMessage({ is, ...ek })) || { hata: 'baglanti' }; }
    catch { return { hata: 'yenile' }; }
  }
  const hataMetni = h => (h === 'yenile' ? P.reload : P.errors[h] || P.errors.baglanti);

  function lisansCiz(l) {
    if (!pro) return;
    const q = id => pro.el.querySelector('#' + id);
    const acik = !!l.pro && !l.hata;
    q('lisans-form').hidden = acik || l.lisansli;
    q('kaldir').hidden = !l.lisansli;
    q('lisans-durum').textContent = l.hata ? hataMetni(l.hata)
      : l.dustu ? P.revoked
      : AYAR.onizleme ? P.preview
      : acik ? P.active
      : l.lisansli ? P.errors.baglanti
      : l.kalan ? P.left(l.kalan) : P.none;
  }

  function proKapat() {
    if (!pro) return;
    pro.el.hidden = true;
    pro.el.replaceChildren();
    pro = null;
  }

  async function proAc(el) {
    if (pro) return proKapat();
    if (calisiyor) return;
    calisiyor = true;
    let d;
    try { d = await veriAl(); durum(''); }
    catch (e) { durum(e.message); return; }
    finally { calisiyor = false; }

    const kisiler = paylar(d);
    if (!kisiler.length) { durum(P.noSpeakers); return; }

    el.innerHTML = `
      <div class="pb"><b>${xe(AYAR.ad)} Pro</b><button class="sade" id="pro-kapat" aria-label="${P.close}">✕</button></div>
      <fieldset><legend>${P.speakers}</legend>
        <div class="kl">${kisiler.map((k, i) => `<label><input type="checkbox" data-kisi="${i}" checked><span class="ad">${xe(k.ad)}</span><span class="cu"><i style="width:${k.yuzde}%"></i></span><span class="yz">${k.yuzde}%</span></label>`).join('')}</div>
        <small>${P.shareHint}</small>
      </fieldset>
      <fieldset><legend>${P.range}</legend>
        <div class="sr"><input id="bas" aria-label="${P.from}" placeholder="${P.rangePh[0]}" inputmode="numeric"> – <input id="son" aria-label="${P.to}" placeholder="${P.rangePh[1]}" inputmode="numeric"></div>
      </fieldset>
      <fieldset><legend>${P.ai}</legend>
        <div class="sr"><select id="komut" aria-label="${P.ai}">${P.prompts.map((k, i) => `<option value="${i}">${k[0]}</option>`).join('')}</select><button data-pro="ai">${P.aiCopy}</button></div>
      </fieldset>
      <fieldset><legend>${P.save}</legend>
        <div class="sr">${[['txt', 'TXT'], ['docx', 'Word'], ['srt', 'SRT'], ['vtt', 'VTT'], ['md', 'Markdown'], ['csv', 'CSV']].map(([m, a]) => `<button data-pro="${m}">${a}</button>`).join('')}</div>
      </fieldset>
      <p id="pro-mesaj" role="status"></p>
      <div class="ls">
        <div class="sr"><span id="lisans-durum"></span><button class="sade" id="kaldir" hidden>${P.remove}</button></div>
        <form id="lisans-form" hidden>
          <div class="sr"><a class="al" href="${xe(AYAR.polar.satinAl)}" target="_blank" rel="noopener">${P.buy}</a><a href="${xe(AYAR.polar.portal)}" target="_blank" rel="noopener">${P.findKey}</a></div>
          <div class="sr"><input id="anahtar" autocomplete="off" spellcheck="false" placeholder="${P.haveKey}" aria-label="${P.haveKey}"><button>${P.activate}</button></div>
        </form>
      </div>`;
    el.hidden = false;
    pro = { el, url: location.href, d, kisiler };

    const q = id => el.querySelector('#' + id);
    q('pro-kapat').addEventListener('click', proKapat);
    el.querySelectorAll('[data-pro]').forEach(b => b.addEventListener('click', () => proCalistir(b.dataset.pro)));
    q('lisans-form').addEventListener('submit', async e => {
      e.preventDefault();
      q('lisans-durum').textContent = P.working;
      lisansCiz(await sor('etkinlestir', { anahtar: q('anahtar').value }));
    });
    q('kaldir').addEventListener('click', async () => {
      const l = await sor('kaldir');
      if (l.hata) q('lisans-durum').textContent = hataMetni(l.hata);
      else lisansCiz(l);
    });
    lisansCiz(await sor('durum'));
  }

  async function proCalistir(mod) {
    if (!pro || pro.mesgul) return;
    const p = pro, q = id => p.el.querySelector('#' + id);
    const mesaj = t => { if (pro === p) q('pro-mesaj').textContent = t; };
    p.mesgul = true;
    try {
      const bas = zamanOku(q('bas').value), son = zamanOku(q('son').value);
      if (Number.isNaN(bas) || Number.isNaN(son)) return mesaj(P.badRange);
      const secili = [...p.el.querySelectorAll('[data-kisi]')].filter(k => k.checked).map(k => p.kisiler[k.dataset.kisi].ad);
      const d = suz(p.d, { bas, son, kisiler: secili.length === p.kisiler.length ? null : new Set(secili) });
      const adet = [...siraliKayitlar(d)].filter(k => k.tur === 'konusma').length;
      if (!adet) return mesaj(P.empty);

      const l = await sor('durum');
      if (l.hata) return mesaj(hataMetni(l.hata));
      if (!l.pro && (l.lisansli || !l.kalan)) { lisansCiz(l); return mesaj(P.needPro); }

      const baslik = baslikAl();
      if (mod === 'ai') {
        try { await navigator.clipboard.writeText(aiYap(d, baslik, P.prompts[q('komut').value][1], P.promptRule)); }
        catch { return mesaj(S.copyFailed); }
        mesaj(P.aiDone);
      } else {
        const [veri, tip] = {
          txt: () => [[txtYap(d, baslik).metin], 'text/plain;charset=utf-8'],
          docx: () => [docxYap(d, baslik).parcalar, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
          srt: () => [[srtYap(d).metin], 'application/x-subrip;charset=utf-8'],
          vtt: () => [[vttYap(d)], 'text/vtt;charset=utf-8'],
          md: () => [[mdYap(d, baslik)], 'text/markdown;charset=utf-8'],
          csv: () => [[csvYap(d, P.csv)], 'text/csv;charset=utf-8'],
        }[mod]();
        indir(veri, tip, dosyaAdi(mod));
        mesaj(S.downloaded(adet));
      }
      // Deneme hakkı ancak çıktı gerçekten verildikten sonra düşer
      if (!l.pro) lisansCiz(await sor('denemeKullan'));
    } finally { p.mesgul = false; }
  }

  // ---------- Arayüz ----------
  function arayuzEkle() {
    if (document.getElementById(KOK_ID)) return;
    const host = document.createElement('div');
    host.id = KOK_ID;
    host.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:2147483647;';
    const kok = host.attachShadow({ mode: 'open' });
    kok.innerHTML = `
      <style>
        :host { --v:${AYAR.renk.vurgu}; --vk:${AYAR.renk.vurguKoyu}; --z:${AYAR.renk.zemin}; --y:${AYAR.renk.yazi}; --vy:${AYAR.renk.vurguYazi}; }
        .k { display:flex; align-items:center; gap:6px; padding:8px 8px 8px 12px; border-radius:10px;
             background:var(--z); color:var(--y); font:13px/1.3 "Segoe UI",system-ui,sans-serif;
             box-shadow:0 4px 16px rgba(0,0,0,.3); }
        .t { font-weight:600; margin-right:4px; opacity:.9; }
        button { border:0; border-radius:6px; padding:7px 10px; cursor:pointer; font:inherit; font-weight:600;
                 background:var(--v); color:var(--vy); }
        button:hover { background:var(--vk); }
        #kopya { background:#3d2a23; color:var(--y); }
        #kopya:hover { background:#523a31; }
        #durum { padding:0 4px; opacity:.85; max-width:220px; }
        #durum:empty { display:none; }
        .y { display:flex; align-items:center; gap:10px; justify-content:flex-end; margin-bottom:6px; padding:8px 12px;
             border-radius:10px; background:var(--z); color:var(--y); font:13px/1.3 "Segoe UI",system-ui,sans-serif;
             box-shadow:0 4px 16px rgba(0,0,0,.3); }
        .y[hidden] { display:none; }
        .y a { color:var(--vy); background:var(--v); border-radius:6px; padding:6px 10px; font-weight:600; text-decoration:none; }
        .y a:hover { background:var(--vk); }
        #sonra { background:transparent; color:#bbb; padding:6px 8px; font-weight:400; }
        #sonra:hover { background:#3d2a23; }
        .p { box-sizing:border-box; width:412px; max-width:calc(100vw - 40px); max-height:calc(100vh - 110px); overflow:auto;
             margin:0 0 6px auto; padding:14px; border-radius:10px; background:var(--z); color:var(--y);
             font:13px/1.4 "Segoe UI",system-ui,sans-serif; box-shadow:0 4px 16px rgba(0,0,0,.3); }
        .p [hidden], .p[hidden] { display:none; }
        .pb, .sr { display:flex; align-items:center; gap:6px; }
        .sr { flex-wrap:wrap; }
        .pb { justify-content:space-between; font-size:14px; }
        .p fieldset { border:0; margin:12px 0 0; padding:0; min-width:0; }
        .p legend { padding:0 0 5px; font-weight:600; }
        .p small { opacity:.7; }
        .kl { max-height:150px; overflow:auto; }
        .kl label { display:flex; align-items:center; gap:8px; padding:3px 0; cursor:pointer; }
        .kl input { accent-color:var(--v); margin:0; }
        .ad { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .cu { width:70px; height:6px; border-radius:3px; background:#3d2a23; overflow:hidden; }
        .cu i { display:block; height:100%; background:var(--v); }
        .yz { width:34px; text-align:right; font-variant-numeric:tabular-nums; }
        .p input:not([type=checkbox]), .p select { font:inherit; color:var(--y); background:#2a1812; border:1px solid #666; border-radius:6px; padding:6px 8px; }
        #bas, #son { width:80px; }
        #komut, #anahtar { flex:1; min-width:0; }
        .sade { background:transparent; color:var(--y); font-weight:400; text-decoration:underline; padding:4px 6px; }
        #pro-kapat { text-decoration:none; }
        .sade:hover { background:#3d2a23; }
        #pro-mesaj { margin:10px 0 0; font-weight:600; }
        #pro-mesaj:empty { display:none; }
        .ls { margin-top:12px; padding-top:10px; border-top:1px solid #444; }
        .ls form .sr { margin-top:8px; }
        .ls a { color:var(--y); }
        .ls .al { background:var(--v); color:var(--vy); border-radius:6px; padding:7px 10px; font-weight:600; text-decoration:none; }
        #pro { background:transparent; color:var(--y); box-shadow:inset 0 0 0 1px #888; }
        #pro:hover { background:#3d2a23; }
        button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible { outline:2px solid var(--y); outline-offset:1px; }
      </style>
      <div class="y" id="yorum" hidden>
        <span>${S.askRate}</span>
        <a href="${YORUM_URL}" target="_blank" rel="noopener" id="puan">${S.rate}</a>
        <button id="sonra">${S.later}</button>
      </div>
      <div class="p" id="pro-panel" role="dialog" aria-label="${xe(AYAR.ad)} Pro" hidden></div>
      <div class="k">
        <span class="t" style="display:flex;align-items:center;gap:7px"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="${AYAR.renk.vurgu}" d="M1.5 3H8V21H1.5ZM9.5 12L15.5 3H23L17 12L23 21H15.5ZM19 10.4H23V13.6H19Z"/></svg>${S.title}</span>
        <button data-mod="txt">TXT</button>
        <button data-mod="docx">Word</button>
        <button data-mod="srt">SRT</button>
        <button data-mod="kopya" id="kopya">${S.copy}</button>
        ${proAcik ? `<button id="pro">${P.open}</button>` : ''}
        <span id="durum"></span>
      </div>`;
    document.body.appendChild(host);
    durumEl = kok.getElementById('durum');
    yorumEl = kok.getElementById('yorum');
    const yorumKapat = () => { yorumEl.hidden = true; };
    kok.getElementById('sonra').addEventListener('click', yorumKapat);
    kok.getElementById('puan').addEventListener('click', yorumKapat);
    kok.getElementById('pro')?.addEventListener('click', () => proAc(kok.getElementById('pro-panel')));
    // Alanlara yazarken oynatıcının klavye kısayolları (boşluk, m, k) çalışmasın
    for (const t of ['keydown', 'keyup', 'keypress']) kok.addEventListener(t, e => e.stopPropagation());
    kok.querySelectorAll('button[data-mod]').forEach(b => b.addEventListener('click', () => calistir(b.dataset.mod)));
  }

  function arayuzKaldir() {
    document.getElementById(KOK_ID)?.remove();
    pro = null;
    durumEl = null;
    yorumEl = null;
  }

  // SharePoint sayfa içi gezinmelerinde butonları göster/gizle
  const kontrol = () => {
    if (pro && pro.url !== location.href) proKapat(); // başka kayda geçildi, panel eski transkripti gösteriyor
    if (oynaticiSayfasiMi()) arayuzEkle(); else arayuzKaldir();
  };
  kontrol();
  setInterval(kontrol, 1500);
})();
