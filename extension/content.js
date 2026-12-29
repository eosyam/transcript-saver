(() => {
  if (globalThis.__TS_YUKLU__) return; // izin yeni verildiğinde aynı sayfaya iki kez eklenebilir
  globalThis.__TS_YUKLU__ = true;
  const AYAR = globalThis.TS_CONFIG;
  const K = globalThis.TS_KAYNAK;
  const KOK_ID = 'transcript-saver-root';
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const ZAMAN_RE = /\b\d{1,2}:\d{2}(?::\d{2})?\b/g;

  // ---------- Metinler: ürün yalnızca İngilizce, transkript her dilde olabilir ----------
  const S = {
    title: 'Transcript',
    copy: 'Copy',
    openPanel: 'Open the transcript panel first',
    ac: {
      meet: 'Turn on captions to start (press c)',
      zoom: 'Turn on captions to start (More > Captions)',
      zoomKayit: 'No transcript found on this page. Open the recording\'s transcript tab',
      kayit: 'This meeting is no longer saved',
    },
    ham: 'Names and times could not be read, saved as plain text',
    eksik: 'It may be incomplete. Click again to continue from here',
    kisa: (son, sure) => `The transcript ends at ${son}, the video at ${sure}. If a part is missing, scroll the panel to its end and try again`,
    uyari: {
      kapandi: n => `Captions are no longer showing. ${n} ${n === 1 ? 'entry is' : 'entries are'} safe. If the meeting is still on, turn captions on again.`,
      sessiz: n => `No new captions for 5 minutes. ${n} ${n === 1 ? 'entry is' : 'entries are'} safe. If someone is talking, turn captions off and on.`,
      okunmuyor: () => 'Captions cannot be read, so no notes are being taken. The meeting page may have changed.',
      depo: () => 'Notes cannot be stored in the browser. Download your file before you close this tab.',
      tamam: 'OK', bildir: 'Tell us',
    },
    canli: n => `Listening: ${n} ${n === 1 ? 'entry' : 'entries'}`,
    durdu: n => `Captions are off: ${n} ${n === 1 ? 'entry' : 'entries'}`,
    adsiz: 'Open the Participants panel to get names',
    kisi: n => `Speaker ${n}`,
    kucult: 'Minimize', buyut: 'Open the toolbar',
    collecting: n => `Collecting… ${n}`,
    duraklatildi: n => `Paused at ${n}. Continues when you come back to this tab`,
    baskaKayit: 'You opened another recording. Click again to save this one',
    downloaded: (n, aralik) => `Downloaded: ${n} entries${aralik}`,
    copied: (n, aralik) => `Copied: ${n} entries${aralik}`,
    copyRetry: 'Ready, click Copy again',
    copyFailed: 'Could not copy',
    noSrt: 'No timing info found in this transcript',
    fileSuffix: 'transcript',
    fallbackTitle: 'meeting',
    recapBaslik: 'Teams meeting',
    askRate: 'Did it save you time?',
    rate: 'Rate it on the Chrome Web Store ★',
    feedback: 'Send feedback',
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
      zamanli: 'Include times (TXT, Word, Markdown, AI)',
      duz: {
        baslik: 'Fix words and names',
        not: 'Applies to everything you save or copy, in every meeting. Stored only in this browser.',
        yanlis: 'Written wrong', dogru: 'Correct', ekle: 'Add',
        eksik: 'Fill in both fields',
        eklendi: n => (n ? `Added. Fixed in ${n} ${n === 1 ? 'entry' : 'entries'} of this transcript` : 'Added. It does not appear in this transcript'),
        numarali: 'A numbered speaker can be a different person in each meeting, so it cannot be fixed for all of them',
        sil: 'Delete correction',
      },
      ozet: {
        baslik: 'Summary', yap: 'Summarize on this computer', iptal: 'Stop', kopyala: 'Copy summary', kopyalandi: 'Summary copied',
        not: 'Chrome\'s own AI runs on this computer and your text is not sent anywhere. A summary can be wrong, so check what matters.',
        indir: 'The first time, Chrome downloads a large model. It needs an unmetered connection and can take a while.',
        yok: 'This browser or computer cannot summarize on its own. Use "Copy for AI" below.',
        ceviri: 'Chrome cannot summarize this language directly, so the text is translated to English and the summary back, also on this computer.',
        iniyor: y => `Downloading the model: ${y}%`, hazirlik: 'Getting ready…', parca: (i, n) => `Summarizing: ${i} of ${n}`,
        hata: 'Could not summarize. Try again or use "Copy for AI"', durdu: 'Stopped',
      },
      ai: 'Copy for AI',
      aiCopy: 'Copy with prompt',
      aiDone: 'Copied. Paste it into your AI assistant',
      left: n => `${n} free ${n === 1 ? 'try' : 'tries'} left`,
      none: 'No free tries left',
      active: 'Pro is active',
      preview: 'Preview build',
      buy: 'Get Pro',
      buyHint: 'One-time payment, no subscription. Pro turns on by itself after you pay.',
      hasKey: 'I already have a key',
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
      isler: {
        ac: 'Follow-up',
        ac2: n => `Follow-up, ${n} due or overdue`,
        baslik: 'Follow-up',
        is: 'Task', kim: 'Owner', tarih: 'Due date', ekle: 'Add',
        bul: 'Find tasks in transcript',
        bulundu: n => `${n} ${n === 1 ? 'sentence sounds' : 'sentences sound'} like a task. Click one to use it`,
        bulunamadi: 'No sentence sounds like a task. You can type one yourself',
        bosIs: 'Write the task first',
        eklendi: 'Added',
        bos: 'No tasks yet. Type one or look in the transcript.',
        kopyala: 'Copy open tasks', kopyalandi: 'Open tasks copied', acikYok: 'No open tasks',
        sil: 'Delete', gecti: 'Overdue', bugun: 'Today',
        not: 'This list is stored only in this browser.',
        needPro: 'Adding tasks needs Pro. Click Pro to get it',
      },
      promptRule: 'Use only what is said in the transcript. If an owner or date was not stated, write "not stated". Answer in the language of the transcript.',
    },
  };

  // Yorum isteği: YORUM_ESIK başarılı indirmeden sonra, herkese aynı biçimde ve yalnızca bir kez
  const YORUM_URL = 'https://chromewebstore.google.com/detail/inbgpffmjeipkhmbiihfbgfkdniccoln/reviews';
  const YORUM_BAYRAK = 'yorumSoruldu';
  const YORUM_SAYAC = 'indirmeSayisi';
  const YORUM_ESIK = 3;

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
  const BAS_HARF_RE = /^[\p{Lu}\p{Lo}]{1,3}$/u;
  const OLAY_RE = /(dökümü|transkripsiyonu|transkripti|kaydı)\s+(başlattı|durdurdu)|(started|stopped)\s+(transcription|recording)/i;
  const ADLI_OLAY_RE = /\S\s+(started|stopped)\s+(transcription|recording)/i; // ad aynı satırda, bir önceki satır konuşma

  const saniyeye = sure => {
    let s = 0;
    sure.replace(/(\d+)\s+(\S+)/g, (_, n, b) => { s += +n * (BIRIM[b.toLowerCase()] || 0); });
    return s;
  };

  // Stream'in arayüzü hangi dildeyse süre de o dilde yazılır ("0 minute 19 secondes", "0 分 19 秒"). Birim adları
  // listelenmez, sayfadan öğrenilir: süre satırının hemen altındaki saat (0:19) aynı sayıları taşır.
  const SURE_GENEL_RE = /^(?:\d+\s*[^\d:]{1,24}){1,3}$/;
  const sureParcalari = s => [...s.matchAll(/(\d+)\s*([^\d\s,.]+)/g)].map(m => [+m[1], m[2].toLowerCase()]);
  function birimOgren(sure, saat, d) {
    if (!SURE_GENEL_RE.test(sure)) return false;
    const p = sureParcalari(sure), z = saat.split(':').map(Number);
    if (p.length !== z.length && p.some(([n]) => n === 0)) return false; // hangi birimin yazılmadığı belli değil
    const yeni = [];
    let i = 0;
    z.forEach((n, k) => { if (i < p.length && p[i][0] === n) yeni.push([p[i++][1], 60 ** (z.length - 1 - k)]); else if (n) i = NaN; });
    if (!p.length || i !== p.length) return false;
    for (const [b, kat] of yeni) d.birimler.set(b, kat);
    return true;
  }
  // Tekil ve çoğul farklı olabilir (seconde / secondes); ilk üç harf yeter
  const birimKati = (b, d) => d.birimler.get(b) ?? [...d.birimler].find(([x]) => x.slice(0, 3) === b.slice(0, 3))?.[1];
  // Süre satırıysa saniye, değilse null
  function sureOku(s, d) {
    if (SURE_RE.test(s)) return saniyeye(s);
    if (!d.birimler.size || !SURE_GENEL_RE.test(s)) return null;
    const p = sureParcalari(s).map(([n, b]) => n * birimKati(b, d));
    return p.length && !p.some(Number.isNaN) ? p.reduce((a, b) => a + b, 0) : null;
  }
  // Konuşma başlığı "Ad Soyad 0 dakika 19 saniye" ise { ad, sn }, değilse null
  function baslikOku(s, d) {
    const k = KONUSMA_RE.exec(s);
    if (k && !SURE_RE.test(s) && (d.konusmacilar.size === 0 || d.konusmacilar.has(k[1]))) return { ad: k[1], sn: saniyeye(k[2]) };
    if (!d.birimler.size || !/\d/.test(s)) return null;
    for (const ad of [...d.konusmacilar].sort((a, b) => b.length - a.length)) {
      if (!s.startsWith(ad)) continue;
      const sn = sureOku(s.slice(ad.length).replace(/^[\s,，、:]+/, ''), d);
      if (sn !== null) return { ad, sn };
    }
    return null;
  }

  // "NB" gibi satır gerçekten "Nazlı Merve Başar" gibi bir ismin baş harfleri mi?
  const basHarfMi = (s, isim) => {
    if (!BAS_HARF_RE.test(s) || !isim) return false;
    const h = isim.replace(/\(.*?\)/g, ' ').trim().split(/\s+/).filter(Boolean).map(w => w[0].toLocaleUpperCase('tr'));
    return h.length > 0 && s[0] === h[0] && (s.length === 1 || s[s.length - 1] === h[h.length - 1]);
  };
  const bilinenBasHarf = (s, d) => [...d.konusmacilar].some(n => basHarfMi(s, n));

  const yeniDurum = () => ({ kayitlar: new Map(), konusmacilar: new Set(), birimler: new Map(), sira: 0, maxSn: -1, ham: [], hamGorulen: new Set() });

  // Panelin o anki görünen metnini işler; kayıtlar konuşmacı+zaman anahtarıyla birikir
  // olaylar: "kaydı başlattı" gibi olay satırları. Her dilde tanınsın diye sayfanın kendi işaretinden alınır.
  function ayristir(metin, d, olaylar = new Set()) {
    const L = metin.split('\n').map(s => s.trim()).filter(Boolean);

    // Ham yedek (ayrıştırma hiçbir şey bulamazsa kullanılır)
    for (const s of L) if (!d.hamGorulen.has(s)) { d.hamGorulen.add(s); d.ham.push(s); }

    const sureMi = s => sureOku(s, d) !== null;
    const olayMi = s => olaylar.has(s) && !SAAT_RE.test(s) && !sureMi(s);

    // Başlık isimlerini öğren: ardından süre satırı gelen satır
    for (let i = 0; i < L.length - 1; i++) {
      if (SAAT_RE.test(L[i + 2] || '') && !SURE_RE.test(L[i + 1])) birimOgren(L[i + 1], L[i + 2], d);
      if (sureMi(L[i + 1]) && !sureMi(L[i]) && !SAAT_RE.test(L[i])) d.konusmacilar.add(L[i]);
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

      const k = baslikOku(s, d);
      if (k) {
        bosalt(true);
        const { sn } = k;
        sonSn = sn;
        if (sn > d.maxSn) d.maxSn = sn;
        const anahtar = k.ad + '|' + sn;
        aktif = d.kayitlar.get(anahtar);
        if (!aktif) {
          aktif = { tur: 'konusma', konusmaci: k.ad, sn, parcalar: [], kesin: false, sira: d.sira++ };
          d.kayitlar.set(anahtar, aktif);
        }
        continue;
      }

      const bilinenOlay = OLAY_RE.test(s);
      if (bilinenOlay || olayMi(s)) {
        bosalt(true);
        if (!bilinenOlay && olayMi(sonraki)) continue; // olayın ad satırı; sonraki satırla birlikte yazılır
        if (bilinenOlay && i === 0 && !ADLI_OLAY_RE.test(s)) continue; // kimin yaptığı görünmüyor; bir önceki/sonraki görüntüde tam yakalanır
        const onceki = L[i - 1] || '';
        const kim = ADLI_OLAY_RE.test(s) || (!bilinenOlay && !olayMi(onceki)) ? ''
          : !sureMi(onceki) && !SAAT_RE.test(onceki) && !KONUSMA_RE.test(onceki) ? onceki : '';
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
        sureMi(s) || SAAT_RE.test(s) ||
        (basHarfMi(s, sonraki) && (sureMi(ikiSonraki) || !ikiSonraki)) ||
        d.konusmacilar.has(s) ||
        sureMi(sonraki) || (OLAY_RE.test(sonraki) && !ADLI_OLAY_RE.test(sonraki));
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

  // Kullanıcının kelime ve ad düzeltmeleri; ham kayıtlar değişmez, yalnızca çıktılar düzeltilir
  let duzelt = K.duzeltici([]);
  const duzeltmeleriAyarla = l => { duzelt = K.duzeltici(l); };

  function siraliKayitlar(d) {
    return [...d.kayitlar.values()]
      .map(k => (k.tur === 'olay' ? { ...k, metin: duzelt.metin(k.metin) } : { ...k, konusmaci: duzelt.ad(k.konusmaci), metin: duzelt.metin(metinAl(k, d)) }))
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

  // Kaydedilen bölüm, " (00:19 - 58:40)" gibi; kullanıcı eksik bir transkripti hemen fark etsin
  function aralik(d) {
    const k = siraliKayitlar(d).filter(x => x.tur === 'konusma');
    return k.length > 1 ? ` (${zaman(k[0].sn)} - ${zaman(k[k.length - 1].sn)})` : '';
  }

  // İndirme iletisinin sonu: kapsanan aralık ve transkript eksik görünüyorsa nedeni
  function kapsam(d, sureSn = 0) {
    const k = siraliKayitlar(d).filter(x => x.tur === 'konusma'), son = k.length ? k[k.length - 1].sn : 0;
    const not = !k.length ? S.ham : d.eksik ? S.eksik
      : sureSn > 600 && son < sureSn * 0.7 ? S.kisa(zaman(son), zaman(Math.round(sureSn))) : '';
    return aralik(d) + (not && `. ${not}`);
  }

  function txtYap(d, baslik, zamanli = true) {
    const k = siraliKayitlar(d);
    if (!k.some(x => x.tur === 'konusma')) return { metin: d.ham.map(duzelt.metin).join('\n'), adet: d.ham.length };
    const govde = gruplar(k).map(g => g.tur === 'olay'
      ? `— ${g.metin} —`
      : `${g.konusmaci}${zamanli ? `  [${zaman(g.sn)}]` : ''}\n${g.satirlar.join('\n')}`).join('\n\n');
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
      (!kisiler || (k.tur === 'konusma' && kisiler.has(duzelt.ad(k.konusmaci))))));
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
  function mdYap(d, baslik, zamanli = true) {
    return `# ${mdKacis(baslik)}\n\n` + gruplar(siraliKayitlar(d)).map(g => g.tur === 'olay'
      ? `*${mdKacis(g.metin)}*`
      : `**${mdKacis(g.konusmaci)}**${zamanli ? ` (${zaman(g.sn)})` : ''}\n\n${g.satirlar.map(mdKacis).join('  \n')}`).join('\n\n') + '\n';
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

  const aiYap = (d, baslik, komut, kural, zamanli) => `${komut}\n${kural}\n\n--- ${baslik} ---\n\n${txtYap(d, baslik, zamanli).metin}`;

  // ---------- Özet: Chrome'un cihazdaki Summarizer API'si ----------
  // Diller: developer.chrome.com/docs/ai/summarizer-api. Türkçe gibi desteklenmeyen dillerde metin yine cihazda,
  // Translator API ile İngilizceye çevrilir, özet geri çevrilir.
  const OZET_DIL = ['en', 'de', 'fr', 'es', 'ja'];
  const ozetAyar = dil => ({ type: 'key-points', format: 'plain-text', length: 'medium', expectedInputLanguages: [dil], outputLanguage: dil });

  const cevirAyar = dil => [{ sourceLanguage: dil, targetLanguage: 'en' }, { sourceLanguage: 'en', targetLanguage: dil }];

  // Bu dilde özet için gereken modellerin durumu: 'unavailable', indirme gerekiyorsa 'downloadable', yoksa 'available'
  async function ozetUygun(dil) {
    if (typeof Summarizer === 'undefined' || !dil) return 'unavailable';
    const dogrudan = OZET_DIL.includes(dil);
    if (!dogrudan && typeof Translator === 'undefined') return 'unavailable';
    const h = await Promise.all([Summarizer.availability(ozetAyar(dogrudan ? dil : 'en')),
      ...(dogrudan ? [] : cevirAyar(dil).map(a => Translator.availability(a)))]);
    return h.includes('unavailable') ? 'unavailable' : h.every(x => x === 'available') ? 'available' : 'downloadable';
  }

  // Konuşmaları, sigar(metin) doğru kaldıkça büyüyen bölümlere ayırır. Tek başına sığmayan konuşma ikiye bölünür.
  async function ozetBolumleri(kayitlar, sigar) {
    const satir = k => `${k.konusmaci}: ${k.metin}`;
    const bol = async l => {
      if (!l.length) return [];
      const metin = l.map(satir).join('\n');
      if (await sigar(metin)) return [{ bas: l[0].sn, son: l[l.length - 1].sn, metin }];
      if (l.length > 1) {
        const o = Math.ceil(l.length / 2);
        return [...await bol(l.slice(0, o)), ...await bol(l.slice(o))];
      }
      const [k] = l, o = Math.ceil(k.metin.length / 2);
      if (o < 50) throw new Error('kota');
      const y = k.metin.indexOf(' ', o) + 1 || o;
      return [...await bol([{ ...k, metin: k.metin.slice(0, y) }]), ...await bol([{ ...k, metin: k.metin.slice(y) }])];
    };
    return bol(kayitlar);
  }

  // Uzun toplantıda bölüm özetleri yeniden özetlenmez, zamanlarıyla yan yana verilir: ayrıntı kaybolmaz
  async function ozetle(d, dil, { sinyal, indirme, parca }) {
    let kayitlar = siraliKayitlar(d).filter(k => k.tur === 'konusma');
    const dogrudan = OZET_DIL.includes(dil);
    const monitor = m => m.addEventListener('downloadprogress', e => indirme(Math.round(e.loaded / (e.total || 1) * 100)));
    // İndirme gerekiyorsa create() tıklama izni ister; izin süresi dolmasın diye hepsi birden başlatılır
    const hazir = await Promise.allSettled([Summarizer.create({ ...ozetAyar(dogrudan ? dil : 'en'), signal: sinyal, monitor }),
      ...(dogrudan ? [] : cevirAyar(dil).map(a => Translator.create({ ...a, signal: sinyal, monitor })))]);
    try {
      for (const h of hazir) if (h.status === 'rejected') throw h.reason;
      const [o, girdi, cikis] = hazir.map(h => h.value);
      if (girdi) {
        const c = [];
        for (const k of kayitlar) c.push({ ...k, metin: await girdi.translate(k.metin, { signal: sinyal }) });
        kayitlar = c;
      }
      const sigar = async s => await o.measureInputUsage(s, { signal: sinyal }) <= o.inputQuota * 0.9;
      const b = await ozetBolumleri(kayitlar, sigar), cikti = [];
      for (const [i, x] of b.entries()) {
        parca(i + 1, b.length);
        let s = (await o.summarize(x.metin, { signal: sinyal })).trim();
        if (cikis) s = (await Promise.all(s.split('\n').map(y => (y.trim() ? cikis.translate(y, { signal: sinyal }) : y)))).join('\n');
        cikti.push(b.length > 1 ? `${zaman(x.bas)} - ${zaman(x.son)}\n${s}` : s);
      }
      return cikti.join('\n\n');
    } finally { for (const h of hazir) h.value?.destroy(); }
  }

  // ---------- İş takibi: saf işlevler ----------
  // Model yok: yalnızca iş gibi duran cümle kalıpları aranır, kararı kullanıcı verir.
  const kalip = (...p) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${p.join('|')})(?![\\p{L}\\p{N}])`, 'iu');
  const BEN_RE = kalip("I['’]ll", 'I will', "I['’]m going to", 'let me', '\\p{L}{2,}(?:acağım|eceğim|ayım|eyim)');
  const IS_RE = kalip("we['’]ll", 'we will', 'needs? to', '(?:can|could|will) you', 'action items?', 'follow[ -]up', 'to-?do',
    '\\p{L}{2,}(?:acağız|eceğiz|acaksın|eceksin|ılacak|ilecek|ulacak|ülecek)', '\\p{L}+[ae]r m[ıi]s[ıi]n(?:[ıi]z)?', 'aksiyon', 'lazım', 'gerekiyor');

  function isAdaylari(d, enFazla = 30) {
    const a = [];
    for (const k of siraliKayitlar(d)) {
      if (k.tur !== 'konusma') continue;
      for (const c of k.metin.split(/(?<=[.!?…])\s+/)) {
        const ben = BEN_RE.test(c);
        // "Ben yaparım" diyen kişi sorumludur; diğer kalıplarda sorumlu cümleden belli olmaz
        if (ben || IS_RE.test(c)) a.push({ metin: c.trim().slice(0, 300), kim: ben ? k.konusmaci : '', sn: k.sn });
        if (a.length === enFazla) return a;
      }
    }
    return a;
  }

  const gunYaz = t => `${t.getFullYear()}-${p2(t.getMonth() + 1)}-${p2(t.getDate())}`; // yerel gün, date alanıyla aynı biçim
  // Açık işler önce, yakın tarihli olan üstte, tarihsizler sonda
  const isSirala = l => [...l].sort((a, b) => a.bitti - b.bitti || (a.tarih || '9999').localeCompare(b.tarih || '9999') || a.eklendi - b.eklendi);
  const isMetni = l => l.map(i => `- ${i.metin}${i.kim ? ` | ${i.kim}` : ''}${i.tarih ? ` | ${i.tarih}` : ''} (${i.toplanti})`).join('\n');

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

  function docxYap(d, baslik, zamanli = true) {
    const k = siraliKayitlar(d);
    let govde = par(run(baslik, { b: true, boyut: 32 }), 0, 240);
    let adet;
    if (!k.some(x => x.tur === 'konusma')) {
      govde += d.ham.map(s => par(run(duzelt.metin(s)))).join('');
      adet = d.ham.length;
    } else {
      for (const g of gruplar(k)) {
        if (g.tur === 'olay') { govde += par(run(g.metin, { i: true, renk: '808080' }), 160); continue; }
        govde += par(run(g.konusmaci, { b: true }) + (zamanli ? run('   ' + zaman(g.sn), { renk: '808080', boyut: 18 }) : ''), 200, 40);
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
    Object.assign(globalThis.__TS_TEST__, { yeniDurum, ayristir, siraliKayitlar, txtYap, srtYap, docxYap, suz, paylar, zamanOku, mdYap, vttYap, csvYap, aiYap, isAdaylari, isSirala, isMetni, gunYaz, aralik, kapsam, ozetBolumleri, ozetle, ozetUygun, duzeltmeleriAyarla, S });
    return;
  }

  // ---------- Panel bulma ve toplama ----------
  let kaynak = null;  // açık sayfanın türü (kaynaklar.js), tanınmayan sayfada null
  let canli = null;   // Meet ya da Zoom toplantısında altyazı dinleyicisi
  let kayitli = null; // kayit.html'de açılan toplantı

  function paneliBul() {
    const adaylar = [...document.querySelectorAll('div, section, ul')]
      .filter(e => e.scrollHeight > e.clientHeight + 150 && e.clientHeight > 80);
    if (!adaylar.length) return null;
    const puan = e => (e.innerText.match(ZAMAN_RE) || []).length;
    adaylar.sort((a, b) => puan(b) - puan(a) || b.scrollHeight - a.scrollHeight);
    return puan(adaylar[0]) > 0 ? adaylar[0] : null;
  }

  async function topla(is, ilerleme, durakladi) {
    const d = is.durum ||= yeniDurum();
    const olaylar = p => new Set([...p.querySelectorAll('[class*="meetingEvent"]')].flatMap(e => e.innerText.split('\n').map(s => s.trim()).filter(Boolean)));
    const yedek = is.yedek ||= new Map();
    is.tamam = await K.kaydir(is, paneliBul, p => {
      ayristir(p.innerText, d, olaylar(p));
      K.streamSatirlar(p, yedek);
      ilerleme(d.kayitlar.size || yedek.size || d.ham.length);
    }, { adim: 0.5, ms: 400, durakladi });
    // Yazıdan konuşmacı çıkarılamadıysa sayfanın kendi satır işaretleri kullanılır
    const okundu = [...d.kayitlar.values()].some(k => k.tur === 'konusma');
    if (!okundu && yedek.size) return { ...K.durumYap([...yedek].sort((a, b) => a[0] - b[0]).map(([, k]) => k)), eksik: !is.tamam };
    return { ...d, eksik: !is.tamam };
  }

  // ---------- Dosya / pano ----------
  function baslikAl() {
    if (canli) return canli.baslik();
    if (kayitli) return kayitli.baslik;
    if (kaynak?.yer === 'recap') return `${S.recapBaslik} ${gunYaz(new Date())}`; // toplantı adı Teams'in kendi sayfasında, oraya erişim yok
    if (kaynak?.yer === 'zoomKayit') return K.toplantiAdi('zoom', document.title);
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

  async function duzeltmeleriYukle() {
    const l = await K.duzeltmeleriOku();
    duzeltmeleriAyarla(l);
    return l;
  }

  let calisiyor = false;
  let onbellek = { url: null, durum: null };
  let yarim = null; // { url, is }: yarıda kalan toplama; yeniden basınca kaldığı yerden sürer
  // Recap'te her toplantının adresi aynıdır; toplantıyı sayfadaki liste öğesi ayırır, önbellek de kısa sürede eskir
  const recapSatir = () => document.querySelector('[id^="sub-entry-"]');
  let recapListe = null, recapNo = 0;
  const sayfa = () => {
    const k = K.bul(location.href);
    if (k?.yer !== 'recap') return k?.anahtar ?? location.href;
    const l = recapSatir()?.closest('.ms-List, #OneTranscript');
    if (l && l !== recapListe) { recapListe = l; recapNo++; }
    return `${k.anahtar}#${recapNo}`;
  };
  const RECAP_SURE = 60 * 1000;
  const hazirDurum = () => (onbellek.url === sayfa() && (kaynak?.yer !== 'recap' || Date.now() - onbellek.an < RECAP_SURE) ? onbellek.durum : null);

  // Teams'in iframe'i panoya yazma izni vermeyebilir; eski yöntem tıklama anında orada da çalışır
  async function panoyaYaz(metin) {
    try { await navigator.clipboard.writeText(metin); return; } catch { /* aşağıdaki yol denenir */ }
    const t = Object.assign(document.createElement('textarea'), { value: metin });
    t.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(t);
    t.select();
    const oldu = document.execCommand('copy');
    t.remove();
    if (!oldu) throw new Error('pano');
  }
  let durumEl = null;
  let yorumEl = null;
  const durum = t => { if (durumEl) durumEl.textContent = t; };

  // Birkaç başarılı indirmeden sonra bir kez nazikçe puan ister; hata verirse indirmeyi asla bozmaz
  async function yorumIste() {
    try {
      if (!yorumEl || !globalThis.chrome?.storage?.local) return;
      const kayit = await chrome.storage.local.get([YORUM_BAYRAK, YORUM_SAYAC]);
      if (kayit[YORUM_BAYRAK]) return;
      const sayi = (kayit[YORUM_SAYAC] || 0) + 1;
      if (sayi < YORUM_ESIK) { await chrome.storage.local.set({ [YORUM_SAYAC]: sayi }); return; }
      await chrome.storage.local.set({ [YORUM_BAYRAK]: true });
      await chrome.storage.local.remove(YORUM_SAYAC);
      yorumEl.hidden = false;
    } catch { /* sessizce geç */ }
  }

  // Kayıt sayfalarında videonun uzunluğu; transkriptin yarıda kaldığını anlamak için
  const videoSn = () => (kaynak?.yer === 'stream' && Number.isFinite(document.querySelector('video')?.duration) ? document.querySelector('video').duration : 0);

  async function veriAl() {
    await duzeltmeleriYukle().catch(() => {}); // eklenti güncellendiyse depo kapalıdır, elde olanla devam
    if (kaynak?.canli) {
      const k = canli ? canli.kayitlar() : [];
      if (!k.length) throw new Error(S.ac[kaynak.yer]);
      return K.durumYap(k); // toplantı sürüyor, önbelleğe alınmaz
    }
    if (kaynak?.yer === 'kayit') {
      kayitli = (await chrome.storage.local.get(kaynak.anahtar))[kaynak.anahtar] || null;
      if (!kayitli) throw new Error(S.ac.kayit);
      return K.durumYap(kayitli.kayitlar);
    }
    const url = sayfa();
    if (hazirDurum()) return hazirDurum();
    if (yarim?.url !== url) yarim = { url, is: { yer: 0 } };
    const { is } = yarim;
    let sayi = 0;
    const ilerleme = n => { sayi = n; durum(S.collecting(n)); };
    const durakladi = v => durum(v ? S.duraklatildi(sayi) : S.collecting(sayi));
    let d;
    if (kaynak?.yer === 'zoomKayit') {
      const k = await K.zoomKayitTopla(document, ilerleme, is, durakladi);
      if (!k?.length) throw new Error(S.ac.zoomKayit);
      d = { ...K.durumYap(k), eksik: !is.tamam };
    } else {
      if (!paneliBul()) throw new Error(S.openPanel);
      d = await topla(is, ilerleme, durakladi);
      if (!d.kayitlar.size && !d.ham.length) throw new Error(S.openPanel);
    }
    if (sayfa() !== url) throw new Error(S.baskaKayit); // toplarken başka kayda geçildi, iki kayıt karışmış olabilir
    if (d.eksik) return d; // önbelleğe alınmaz, bir sonraki basışta kaldığı yerden sürer
    yarim = null;
    onbellek = { url, durum: d, an: Date.now() };
    // Arşiv açık değilse hiçbir şey yazmaz; arşiv hatası indirmeyi engellemez
    const satirlar = [...d.kayitlar.values()].filter(k => k.tur === 'konusma')
      .map(k => [k.konusmaci, k.sn, metinAl(k, d)]).filter(k => k[2]).sort((a, b) => a[1] - b[1]);
    // Recap'in adresi toplantıyı ayırmadığı için kimlik ilk satırlardan çıkarılır; yoksa her toplantı bir öncekini silerdi
    K.arsivle(kaynak.yer, kayitAdresi(), baslikAl(), satirlar,
      kaynak.yer === 'recap' ? 'recap:' + JSON.stringify(satirlar.slice(0, 5)) : undefined).catch(() => {});
    return d;
  }

  async function calistir(mod) {
    if (calisiyor) return;
    calisiyor = true;
    try {
      const hazirdi = !!hazirDurum();
      const d = await veriAl();
      const baslik = baslikAl();
      if (mod === 'txt') {
        const r = txtYap(d, baslik);
        indir([r.metin], 'text/plain;charset=utf-8', dosyaAdi('txt'));
        durum(S.downloaded(r.adet, kapsam(d, videoSn())));
        yorumIste();
      } else if (mod === 'docx') {
        const r = docxYap(d, baslik);
        indir(r.parcalar, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', dosyaAdi('docx'));
        durum(S.downloaded(r.adet, kapsam(d, videoSn())));
        yorumIste();
      } else if (mod === 'srt') {
        const r = srtYap(d);
        if (!r) durum(S.noSrt);
        else { indir([r.metin], 'application/x-subrip;charset=utf-8', dosyaAdi('srt')); durum(S.downloaded(r.adet, kapsam(d, videoSn()))); yorumIste(); }
      } else {
        const r = txtYap(d, baslik);
        try {
          await panoyaYaz(r.metin);
          durum(S.copied(r.adet, kapsam(d, videoSn())));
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
    // Hak bittiğinde teklif panelin altında kalıp gözden kaçmasın
    if (!acik && !l.hata && !l.lisansli && !l.kalan) q('lisans-form').scrollIntoView({ block: 'nearest' });
    q('lisans-durum').textContent = l.hata ? hataMetni(l.hata)
      : l.dustu ? P.revoked
      : AYAR.onizleme ? P.preview
      : acik ? P.active
      : l.lisansli ? P.errors.baglanti
      : l.kalan ? P.left(l.kalan) : P.none;
  }

  function proKapat() {
    if (!pro) return;
    pro.ozetDur?.abort();
    pro.el.hidden = true;
    pro.el.replaceChildren();
    pro = null;
  }

  async function proAc(el) {
    if (pro) return proKapat();
    isKapat();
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
        <div class="kl" id="kisiler"></div>
        <small>${P.shareHint}</small>
      </fieldset>
      <fieldset><legend>${P.range}</legend>
        <div class="sr"><input id="bas" aria-label="${P.from}" placeholder="${P.rangePh[0]}" inputmode="numeric"> – <input id="son" aria-label="${P.to}" placeholder="${P.rangePh[1]}" inputmode="numeric"></div>
      </fieldset>
      <fieldset><legend>${P.duz.baslik}</legend>
        <form class="sr" id="duz-form"><input id="duz-yanlis" list="duz-adlar" maxlength="100" aria-label="${P.duz.yanlis}" placeholder="${P.duz.yanlis}" autocomplete="off"><input id="duz-dogru" maxlength="100" aria-label="${P.duz.dogru}" placeholder="${P.duz.dogru}" autocomplete="off"><button>${P.duz.ekle}</button></form>
        <datalist id="duz-adlar"></datalist>
        <p id="duz-mesaj" role="status"></p>
        <ul id="duz-liste"></ul>
        <small>${P.duz.not}</small>
      </fieldset>
      <fieldset id="ozet"><legend>${P.ozet.baslik}</legend>
        <div class="sr"><button id="ozet-yap" hidden>${P.ozet.yap}</button><button class="sade" id="ozet-iptal" hidden>${P.ozet.iptal}</button></div>
        <p id="ozet-mesaj" role="status"></p>
        <div id="ozet-metin" tabindex="0" hidden></div>
        <button class="sade" id="ozet-kopya" hidden>${P.ozet.kopyala}</button>
        <small id="ozet-not"></small>
      </fieldset>
      <fieldset><legend>${P.ai}</legend>
        <div class="sr"><select id="komut" aria-label="${P.ai}">${P.prompts.map((k, i) => `<option value="${i}">${k[0]}</option>`).join('')}</select><button data-pro="ai">${P.aiCopy}</button></div>
      </fieldset>
      <fieldset><legend>${P.save}</legend>
        <label class="zm"><input type="checkbox" id="zamanli" checked>${P.zamanli}</label>
        <div class="sr">${[['txt', 'TXT'], ['docx', 'Word'], ['srt', 'SRT'], ['vtt', 'VTT'], ['md', 'Markdown'], ['csv', 'CSV']].map(([m, a]) => `<button data-pro="${m}">${a}</button>`).join('')}</div>
      </fieldset>
      <p id="pro-mesaj" role="status"></p>
      <div class="ls">
        <div class="sr"><span id="lisans-durum"></span><button class="sade" id="kaldir" hidden>${P.remove}</button></div>
        <form id="lisans-form" hidden>
          <div class="sr"><a class="al" href="${xe(AYAR.polar.satinAl)}" target="_blank" rel="noopener">${P.buy}</a><small>${P.buyHint}</small></div>
          <details><summary>${P.hasKey}</summary>
          <div class="sr"><input id="anahtar" autocomplete="off" spellcheck="false" placeholder="${P.haveKey}" aria-label="${P.haveKey}"><button>${P.activate}</button><a href="${xe(AYAR.polar.portal)}" target="_blank" rel="noopener">${P.findKey}</a></div>
          </details>
        </form>
      </div>`;
    el.hidden = false;
    const p = pro = { el, url: sayfa(), d, kisiler: [] };
    kisileriCiz(p);
    duzCiz(p).catch(() => {});

    const q = id => el.querySelector('#' + id);
    q('pro-kapat').addEventListener('click', proKapat);
    el.querySelectorAll('[data-pro]').forEach(b => b.addEventListener('click', () => proCalistir(b.dataset.pro)));
    q('lisans-form').addEventListener('submit', async e => {
      e.preventDefault();
      q('lisans-durum').textContent = P.working;
      lisansCiz(await sor('etkinlestir', { anahtar: q('anahtar').value }));
    });
    ozetHazirla(p);
    q('duz-form').addEventListener('submit', e => {
      e.preventDefault();
      duzEkle(p).catch(() => { q('duz-mesaj').textContent = P.reload; });
    });
    q('duz-liste').addEventListener('click', async e => {
      const id = e.target.dataset.duzSil;
      if (!id) return;
      try { await chrome.storage.local.remove(id); await duzYenile(p); q('duz-mesaj').textContent = ''; }
      catch { q('duz-mesaj').textContent = P.reload; }
    });
    q('kaldir').addEventListener('click', async () => {
      const l = await sor('kaldir');
      if (l.hata) q('lisans-durum').textContent = hataMetni(l.hata);
      else lisansCiz(l);
    });
    lisansCiz(await sor('durum'));
  }

  // Düzeltme değişince adlar da değişebilir; kapatılmış kişiler yeni adlarıyla kapalı kalır
  function kisileriCiz(p) {
    const kapali = [...p.el.querySelectorAll('[data-kisi]')].filter(k => !k.checked).map(k => p.kisiler[k.dataset.kisi].ad);
    const kapaliMi = ad => kapali.some(k => k === ad || duzelt.ad(k) === ad);
    p.kisiler = paylar(p.d);
    p.el.querySelector('#kisiler').innerHTML = p.kisiler.map((k, i) => `<label><input type="checkbox" data-kisi="${i}"${kapaliMi(k.ad) ? '' : ' checked'}><span class="ad">${xe(k.ad)}</span><span class="cu"><i style="width:${k.yuzde}%"></i></span><span class="yz">${k.yuzde}%</span></label>`).join('');
    p.el.querySelector('#duz-adlar').innerHTML = p.kisiler.map(k => `<option value="${xe(k.ad)}"></option>`).join('');
  }

  async function duzCiz(p) {
    const l = await K.duzeltmeleriOku();
    if (pro !== p) return;
    p.el.querySelector('#duz-liste').innerHTML = l.map(x => `<li><span>${xe(x.yanlis)} → <b>${xe(x.dogru)}</b></span><button class="sade" data-duz-sil="${xe(x.id)}" aria-label="${P.duz.sil}: ${xe(x.yanlis)}">✕</button></li>`).join('');
  }

  async function duzYenile(p) {
    await duzeltmeleriYukle();
    if (pro !== p) return;
    kisileriCiz(p);
    await duzCiz(p);
  }

  // Yalnızca ekleme Pro ister; eklenmiş düzeltmeler lisans bitse de uygulanır ve silinebilir
  async function duzEkle(p) {
    const q = id => p.el.querySelector('#' + id);
    const mesaj = t => { if (pro === p) q('duz-mesaj').textContent = t; };
    const yanlis = q('duz-yanlis').value.replace(/\s+/g, ' ').trim(), dogru = q('duz-dogru').value.replace(/\s+/g, ' ').trim();
    if (!yanlis || !dogru) return mesaj(P.duz.eksik);
    // "Konuşmacı 1" her toplantıda başka biridir; kalıcı düzeltme sonraki toplantıda yanlış kişiye yazardı
    if (/^\S+ \d+$/.test(yanlis) && yanlis.toLowerCase() === S.kisi(+yanlis.split(' ')[1]).toLowerCase()) return mesaj(P.duz.numarali);
    if (p.mesgul) return;
    p.mesgul = true;
    try {
      const l = await sor('durum');
      if (l.hata) return mesaj(hataMetni(l.hata));
      if (!l.pro && (l.lisansli || !l.kalan)) { lisansCiz(l); return mesaj(P.needPro); }
      const goster = () => siraliKayitlar(p.d).map(k => (k.konusmaci || '') + '\n' + k.metin);
      const once = goster(), ayni = s => s.toLowerCase() === yanlis.toLowerCase();
      const eski = await K.duzeltmeleriOku();
      const yeni = { [K.DUZ_ON + crypto.randomUUID()]: { yanlis, dogru, eklendi: Date.now() } };
      // Kullanıcı düzeltilmiş adı görüyor; onu yeniden düzeltirse eski düzeltme de yeni ada gider
      for (const { id, ...x } of eski) if (ayni(x.dogru) && !ayni(x.yanlis)) yeni[id] = { ...x, dogru };
      await chrome.storage.local.set(yeni);
      await chrome.storage.local.remove(eski.filter(x => ayni(x.yanlis)).map(x => x.id));
      if (!l.pro) lisansCiz(await sor('denemeKullan'));
      await duzYenile(p);
      const yer = goster().filter((s, i) => s !== once[i]).length;
      if (pro !== p) return;
      q('duz-yanlis').value = q('duz-dogru').value = '';
      mesaj(P.duz.eklendi(yer));
    } finally { p.mesgul = false; }
  }

  // Seçili kişiler ve zaman aralığı; geçersizse iletiyi yazar ve null döner
  async function secim(p, mesaj) {
    const bas = zamanOku(p.el.querySelector('#bas').value), son = zamanOku(p.el.querySelector('#son').value);
    if (Number.isNaN(bas) || Number.isNaN(son)) { mesaj(P.badRange); return null; }
    const secili = [...p.el.querySelectorAll('[data-kisi]')].filter(k => k.checked).map(k => p.kisiler[k.dataset.kisi].ad);
    const d = suz(kaynak?.canli ? await veriAl() : p.d, { // toplantı sürerken panel açıldıktan sonraki konuşmalar da girer
      bas, son, kisiler: secili.length === p.kisiler.length ? null : new Set(secili) });
    if (siraliKayitlar(d).some(k => k.tur === 'konusma')) return d;
    mesaj(P.empty);
    return null;
  }

  async function transkriptDili(d) {
    const metin = siraliKayitlar(d).filter(k => k.tur === 'konusma').map(k => k.metin).join(' ').slice(0, 5000);
    const r = await chrome.i18n.detectLanguage(metin);
    return (r.languages[0]?.language || '').split('-')[0];
  }

  async function ozetHazirla(p) {
    const q = id => p.el.querySelector('#' + id);
    let dil = '', uygun = 'unavailable';
    try {
      dil = await transkriptDili(p.d);
      uygun = await ozetUygun(dil);
    } catch { /* API yok ya da politika kapatmış: yedek yol gösterilir */ }
    if (pro !== p) return;
    const olur = uygun !== 'unavailable';
    q('ozet-yap').hidden = !olur;
    q('ozet-not').textContent = !olur ? P.ozet.yok
      : [P.ozet.not, !OZET_DIL.includes(dil) && P.ozet.ceviri, uygun !== 'available' && P.ozet.indir].filter(Boolean).join(' ');
    q('ozet-yap').addEventListener('click', () => ozetCalistir(p, dil));
    q('ozet-iptal').addEventListener('click', () => p.ozetDur?.abort());
    q('ozet-kopya').addEventListener('click', async () => {
      try { await panoyaYaz(q('ozet-metin').textContent); q('ozet-mesaj').textContent = P.ozet.kopyalandi; }
      catch { q('ozet-mesaj').textContent = S.copyFailed; }
    });
  }

  async function ozetCalistir(p, dil) {
    if (p.mesgul) return;
    const q = id => p.el.querySelector('#' + id);
    const mesaj = t => { if (pro === p) q('ozet-mesaj').textContent = t; };
    p.mesgul = true;
    const dur = p.ozetDur = new AbortController();
    try {
      const d = await secim(p, mesaj);
      if (!d) return;
      const l = await sor('durum');
      if (l.hata) return mesaj(hataMetni(l.hata));
      if (!l.pro && (l.lisansli || !l.kalan)) { lisansCiz(l); return mesaj(P.needPro); }
      if (pro !== p) return;
      q('ozet-yap').hidden = true; q('ozet-iptal').hidden = false;
      mesaj(P.ozet.hazirlik);
      const metin = await ozetle(d, dil, { sinyal: dur.signal, indirme: y => mesaj(P.ozet.iniyor(y)), parca: (i, n) => mesaj(P.ozet.parca(i, n)) });
      if (!metin) return mesaj(P.ozet.hata);
      if (pro !== p) return;
      q('ozet-metin').textContent = metin;
      q('ozet-metin').lang = dil;
      q('ozet-metin').hidden = q('ozet-kopya').hidden = false;
      mesaj('');
      if (!l.pro) lisansCiz(await sor('denemeKullan'));
    } catch { mesaj(dur.signal.aborted ? P.ozet.durdu : P.ozet.hata); }
    finally {
      p.mesgul = false;
      if (pro === p) { q('ozet-yap').hidden = false; q('ozet-iptal').hidden = true; }
    }
  }

  async function proCalistir(mod) {
    if (!pro || pro.mesgul) return;
    const p = pro, q = id => p.el.querySelector('#' + id);
    const mesaj = t => { if (pro === p) q('pro-mesaj').textContent = t; };
    p.mesgul = true;
    try {
      const d = await secim(p, mesaj);
      if (!d) return;
      const adet = siraliKayitlar(d).filter(k => k.tur === 'konusma').length;

      const l = await sor('durum');
      if (l.hata) return mesaj(hataMetni(l.hata));
      if (!l.pro && (l.lisansli || !l.kalan)) { lisansCiz(l); return mesaj(P.needPro); }

      const baslik = baslikAl(), zamanli = q('zamanli').checked;
      if (mod === 'ai') {
        try { await panoyaYaz(aiYap(d, baslik, P.prompts[q('komut').value][1], P.promptRule, zamanli)); }
        catch { return mesaj(S.copyFailed); }
        mesaj(P.aiDone);
      } else {
        const [veri, tip] = {
          txt: () => [[txtYap(d, baslik, zamanli).metin], 'text/plain;charset=utf-8'],
          docx: () => [docxYap(d, baslik, zamanli).parcalar, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
          srt: () => [[srtYap(d).metin], 'application/x-subrip;charset=utf-8'],
          vtt: () => [[vttYap(d)], 'text/vtt;charset=utf-8'],
          md: () => [[mdYap(d, baslik, zamanli)], 'text/markdown;charset=utf-8'],
          csv: () => [[csvYap(d, P.csv)], 'text/csv;charset=utf-8'],
        }[mod]();
        indir(veri, tip, dosyaAdi(mod));
        mesaj(S.downloaded(adet, aralik(d)));
      }
      // Deneme hakkı ancak çıktı gerçekten verildikten sonra düşer
      if (!l.pro) lisansCiz(await sor('denemeKullan'));
    } finally { p.mesgul = false; }
  }

  // ---------- İş takibi paneli ----------
  // Her iş ayrı bir depo kaydıdır; iki sekme aynı anda yazarsa birbirinin işini silmez.
  const IS_ON = 'is:';
  const T = P.isler;
  let isPanel = null; // { el, url, adaylar }

  const isleriOku = async () => (await K.onekliOku(IS_ON)).map(([id, i]) => ({ ...i, id }));
  const acikIsler = l => isSirala(l).filter(i => !i.bitti);

  // Kayda dönüş linki: adresteki diğer parametreler saklanmaz
  function kayitAdresi() {
    if (kayitli) return kayitli.adres;
    if (kaynak?.yer === 'recap') return 'https://teams.microsoft.com/';
    const u = new URL(location.href), id = u.searchParams.get('id');
    return u.origin + u.pathname + (id ? '?id=' + encodeURIComponent(id) : '');
  }

  function isKapat() {
    if (!isPanel) return;
    isPanel.el.hidden = true;
    isPanel.el.replaceChildren();
    isPanel = null;
  }

  async function isCiz() {
    const dugme = document.getElementById(KOK_ID)?.shadowRoot.getElementById('takip');
    if (!dugme) return;
    let l;
    try { l = await isleriOku(); }
    catch { if (isPanel) isPanel.el.querySelector('#is-mesaj').textContent = P.reload; return; }
    const bugun = gunYaz(new Date());
    const gelen = l.filter(i => !i.bitti && i.tarih && i.tarih <= bugun).length;
    dugme.textContent = gelen ? `${T.ac} (${gelen})` : T.ac;
    dugme.setAttribute('aria-label', gelen ? T.ac2(gelen) : T.ac);
    if (!isPanel) return;
    isPanel.el.querySelector('#is-kopya').hidden = !l.length;
    isPanel.el.querySelector('#is-liste').innerHTML = l.length ? isSirala(l).map(i => {
      const gec = !i.bitti && i.tarih && i.tarih < bugun, bu = !i.bitti && i.tarih === bugun;
      const tarih = i.tarih ? new Date(i.tarih + 'T00:00').toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
      return `<li class="${i.bitti ? 'bitti' : ''}"><label><input type="checkbox" data-bitti="${xe(i.id)}"${i.bitti ? ' checked' : ''}><span class="im">${xe(i.metin)}</span></label>
        <button class="sade" data-sil="${xe(i.id)}" aria-label="${T.sil}: ${xe(i.metin)}">✕</button>
        <small>${[i.kim && xe(i.kim), tarih && (gec ? `<b class="gec">${T.gecti}: ${tarih}</b>` : bu ? `<b>${T.bugun}</b>` : tarih), `<a href="${xe(i.adres)}" target="_blank" rel="noopener">${xe(i.toplanti)}</a>`].filter(Boolean).join(' · ')}</small></li>`;
    }).join('') : `<li><small>${T.bos}</small></li>`;
  }

  function isAc(el) {
    if (isPanel) return isKapat();
    proKapat();
    const kisiler = canli ? paylar(K.durumYap(canli.kayitlar()))
      : hazirDurum() ? paylar(hazirDurum()) : [];
    const secenek = l => l.map(k => `<option value="${xe(k.ad)}"></option>`).join('');
    el.innerHTML = `
      <div class="pb"><b>${T.baslik}</b><button class="sade kapat" aria-label="${P.close}">✕</button></div>
      <form id="is-form"><input id="is-metin" maxlength="300" aria-label="${T.is}" placeholder="${T.is}" autocomplete="off">
        <div class="sr"><input id="is-kim" maxlength="100" list="is-kisiler" aria-label="${T.kim}" placeholder="${T.kim}" autocomplete="off"><input id="is-tarih" type="date" aria-label="${T.tarih}" title="${T.tarih}"><button>${T.ekle}</button></div>
        <datalist id="is-kisiler">${secenek(kisiler)}</datalist></form>
      <button class="sade" id="is-bul">${T.bul}</button>
      <p id="is-mesaj" role="status"></p>
      <div id="is-aday"></div>
      <ul id="is-liste"></ul>
      <button class="sade" id="is-kopya" hidden>${T.kopyala}</button>
      <small>${T.not}</small>`;
    el.hidden = false;
    const p = isPanel = { el, url: sayfa(), adaylar: [] };
    const q = id => el.querySelector('#' + id);
    const mesaj = t => { if (isPanel === p) q('is-mesaj').textContent = t; };
    const dene = f => async e => { try { await f(e); } catch { mesaj(P.reload); } };

    el.querySelector('.kapat').addEventListener('click', isKapat);
    q('is-form').addEventListener('submit', e => { e.preventDefault(); isEkle(p, q, mesaj).catch(() => mesaj(P.reload)); });

    q('is-bul').addEventListener('click', async () => {
      if (calisiyor) return;
      calisiyor = true;
      try {
        const d = await veriAl();
        if (isPanel !== p) return;
        q('is-kisiler').innerHTML = secenek(paylar(d));
        p.adaylar = isAdaylari(d);
        q('is-aday').innerHTML = p.adaylar.map((a, i) => `<button data-aday="${i}"><small>${zaman(a.sn)}${a.kim ? ' · ' + xe(a.kim) : ''}</small>${xe(a.metin)}</button>`).join('');
        mesaj(p.adaylar.length ? T.bulundu(p.adaylar.length) : T.bulunamadi);
      } catch (e) { mesaj(e.message); }
      finally { calisiyor = false; durum(''); }
    });
    q('is-aday').addEventListener('click', e => {
      const a = p.adaylar[e.target.closest('[data-aday]')?.dataset.aday];
      if (!a) return;
      q('is-metin').value = a.metin;
      q('is-kim').value = a.kim;
      q('is-metin').focus();
    });
    q('is-liste').addEventListener('change', dene(async e => {
      const id = e.target.dataset.bitti, bitti = e.target.checked;
      if (!id) return;
      const i = (await chrome.storage.local.get(id))[id];
      if (i) await chrome.storage.local.set({ [id]: { ...i, bitti } });
      await isCiz();
    }));
    q('is-liste').addEventListener('click', dene(async e => {
      const id = e.target.dataset.sil;
      if (!id) return;
      await chrome.storage.local.remove(id);
      await isCiz();
    }));
    q('is-kopya').addEventListener('click', dene(async () => {
      const l = acikIsler(await isleriOku());
      if (!l.length) return mesaj(T.acikYok);
      try { await panoyaYaz(isMetni(l)); mesaj(T.kopyalandi); }
      catch { mesaj(S.copyFailed); }
    }));
    isCiz();
  }

  // Yalnızca ekleme Pro ister; kullanıcının kendi listesi lisans bitse de açık kalır
  async function isEkle(p, q, mesaj) {
    const metin = q('is-metin').value.trim();
    if (!metin) return mesaj(T.bosIs);
    if (p.mesgul) return;
    p.mesgul = true;
    try {
      const l = await sor('durum');
      if (l.hata) return mesaj(hataMetni(l.hata));
      if (!l.pro && (l.lisansli || !l.kalan)) return mesaj(T.needPro);
      await chrome.storage.local.set({ [IS_ON + crypto.randomUUID()]: {
        metin, kim: q('is-kim').value.trim(), tarih: q('is-tarih').value, bitti: false, eklendi: Date.now(),
        toplanti: baslikAl().slice(0, 200), adres: kayitAdresi(),
      } });
      const kalan = l.pro ? null : (await sor('denemeKullan')).kalan;
      if (isPanel !== p) return;
      for (const id of ['is-metin', 'is-kim', 'is-tarih']) q(id).value = '';
      mesaj(T.eklendi + (kalan === null || kalan === undefined ? '' : `. ${kalan ? P.left(kalan) : P.none}`));
      await isCiz();
    } finally { p.mesgul = false; }
  }

  // ---------- Arayüz ----------
  function arayuzEkle() {
    if (document.getElementById(KOK_ID)) return;
    const canliMi = !!kaynak.canli;
    const host = document.createElement('div');
    host.id = KOK_ID;
    // Meet ve Zoom'da alt çubuk ve sağ panel dolu olduğu için araç çubuğu sol üstte, küçük başlar
    host.style.cssText = 'position:fixed;z-index:2147483647;' + (canliMi ? 'left:16px;top:72px;' : 'right:20px;bottom:20px;');
    if (canliMi) host.className = 'canli dar';
    const kok = host.attachShadow({ mode: 'open' });
    kok.innerHTML = `
      <style>
        :host { --v:${AYAR.renk.vurgu}; --vk:${AYAR.renk.vurguKoyu}; --z:${AYAR.renk.zemin}; --y:${AYAR.renk.yazi}; --vy:${AYAR.renk.vurguYazi}; }
        :host(.canli) { display:flex; flex-direction:column-reverse; justify-content:flex-end; align-items:flex-start; }
        :host(.canli) .p { margin:6px auto 0 0; max-height:calc(100vh - 220px); }
        :host(.canli) .y { margin:6px 0 0; }
        :host(.dar) .k > button:not(#boyut) { display:none; }
        #boyut { background:transparent; color:var(--y); padding:5px 7px; }
        .k { display:flex; flex-wrap:wrap; max-width:calc(100vw - 24px); box-sizing:border-box; align-items:center; gap:6px; padding:8px 8px 8px 12px; border-radius:10px;
             background:var(--z); color:var(--y); font:13px/1.3 "Segoe UI",system-ui,sans-serif;
             box-shadow:0 4px 16px rgba(0,0,0,.3); }
        .t { font-weight:600; margin-right:4px; opacity:.9; }
        button { border:0; border-radius:6px; padding:7px 10px; cursor:pointer; font:inherit; font-weight:600;
                 background:var(--v); color:var(--vy); }
        button:hover { background:var(--vk); }
        #kopya { background:#262C49; color:var(--y); }
        #kopya:hover { background:#343B60; }
        #durum { padding:0 4px; opacity:.85; max-width:220px; }
        #durum:empty { display:none; }
        .y { display:flex; align-items:center; gap:10px; justify-content:flex-end; margin-bottom:6px; padding:8px 12px;
             border-radius:10px; background:var(--z); color:var(--y); font:13px/1.3 "Segoe UI",system-ui,sans-serif;
             box-shadow:0 4px 16px rgba(0,0,0,.3); }
        .y[hidden] { display:none; }
        .y a { color:var(--vy); background:var(--v); border-radius:6px; padding:6px 10px; font-weight:600; text-decoration:none; }
        .y a:hover { background:var(--vk); }
        #uyari { max-width:360px; box-shadow:0 4px 16px rgba(0,0,0,.3), inset 0 0 0 2px #FFB4A8; }
        #uyari a { flex:none; }
        #uyari a[hidden] { display:none; }
        #sonra { background:transparent; color:#bbb; padding:6px 8px; font-weight:400; }
        #sonra:hover { background:#262C49; }
        .p { box-sizing:border-box; width:412px; max-width:calc(100vw - 40px); max-height:calc(100vh - 110px); overflow:auto;
             margin:0 0 6px auto; padding:14px; border-radius:10px; background:var(--z); color:var(--y);
             font:13px/1.4 "Segoe UI",system-ui,sans-serif; box-shadow:0 4px 16px rgba(0,0,0,.3); }
        .p [hidden], .p[hidden] { display:none !important; }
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
        .cu { width:70px; height:6px; border-radius:3px; background:#262C49; overflow:hidden; }
        .cu i { display:block; height:100%; background:var(--v); }
        .yz { width:34px; text-align:right; font-variant-numeric:tabular-nums; }
        .p input:not([type=checkbox]), .p select { font:inherit; color:var(--y); background:#1D2239; border:1px solid #666; border-radius:6px; padding:6px 8px; }
        #bas, #son { width:80px; }
        #komut, #anahtar { flex:1; min-width:0; }
        #lisans-form summary { cursor:pointer; margin-top:8px; }
        .sade { background:transparent; color:var(--y); font-weight:400; text-decoration:underline; padding:4px 6px; }
        #pro-kapat { text-decoration:none; }
        .sade:hover { background:#262C49; }
        #pro-mesaj { margin:10px 0 0; font-weight:600; }
        #pro-mesaj:empty { display:none; }
        #ozet-mesaj { margin:6px 0 0; font-weight:600; }
        #ozet-mesaj:empty { display:none; }
        #ozet-metin { white-space:pre-wrap; max-height:220px; overflow:auto; margin:8px 0 4px; padding:10px; border-radius:6px; background:#1D2239; overflow-wrap:anywhere; }
        #ozet small, #ozet-kopya { display:block; }
        #ozet small { margin-top:4px; }
        #ozet-kopya { padding-left:0; }
        .zm { display:flex; align-items:center; gap:8px; margin-bottom:8px; cursor:pointer; }
        .zm input { accent-color:var(--v); margin:0; }
        #duz-form input { flex:1; min-width:0; }
        #duz-mesaj { margin:6px 0 0; font-weight:600; }
        #duz-mesaj:empty { display:none; }
        #duz-liste { list-style:none; margin:6px 0; padding:0; max-height:110px; overflow:auto; }
        #duz-liste:empty { display:none; }
        #duz-liste li { display:flex; align-items:center; justify-content:space-between; gap:8px; }
        #duz-liste span { min-width:0; overflow-wrap:anywhere; }
        #duz-liste button { text-decoration:none; }
        .ls { margin-top:12px; padding-top:10px; border-top:1px solid #444; }
        .ls form .sr { margin-top:8px; }
        .ls a { color:var(--y); }
        .ls .al { background:var(--v); color:var(--vy); border-radius:6px; padding:7px 10px; font-weight:600; text-decoration:none; }
        #pro { background:transparent; color:var(--y); box-shadow:inset 0 0 0 1px #888; }
        #pro:hover { background:#262C49; }
        #takip { background:transparent; color:var(--y); box-shadow:inset 0 0 0 1px #888; }
        #takip:hover, #is-aday button:hover { background:#262C49; }
        .kapat { text-decoration:none; }
        #is-form { margin:10px 0 4px; }
        .p #is-metin { box-sizing:border-box; width:100%; margin-bottom:6px; }
        #is-kim { flex:1; min-width:0; }
        #is-tarih { color-scheme:dark; }
        #is-bul, #is-kopya { padding-left:0; }
        #is-mesaj { margin:6px 0; font-weight:600; }
        #is-mesaj:empty { display:none; }
        #is-aday { max-height:170px; overflow:auto; }
        #is-aday button { display:block; width:100%; margin:0 0 4px; text-align:left; font-weight:400; background:#1D2239; color:var(--y); }
        #is-aday small { display:block; }
        #is-liste { list-style:none; margin:8px 0; padding:8px 0 0; border-top:1px solid #444; }
        #is-liste li { display:grid; grid-template-columns:1fr auto; align-items:start; padding:4px 0; }
        #is-liste label { display:flex; gap:8px; cursor:pointer; min-width:0; }
        #is-liste input { accent-color:var(--v); margin:2px 0 0; flex:none; }
        #is-liste small { grid-column:1; padding-left:21px; opacity:.85; overflow-wrap:anywhere; }
        #is-liste a { color:inherit; }
        #is-liste [data-sil] { text-decoration:none; padding:0 6px; }
        .im { overflow-wrap:anywhere; }
        .bitti .im { text-decoration:line-through; opacity:.6; }
        .gec { color:#FFB4A8; }
        button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible { outline:2px solid var(--y); outline-offset:1px; }
      </style>
      <div class="y" id="yorum" hidden>
        <span>${S.askRate}</span>
        <a href="${YORUM_URL}" target="_blank" rel="noopener" id="puan">${S.rate}</a>
        <a href="${AYAR.formlar.gorus}" target="_blank" rel="noopener" id="gorus">${S.feedback}</a>
        <button id="sonra">${S.later}</button>
      </div>
      <div class="y" id="uyari" role="alert" hidden><span></span><a href="${AYAR.formlar.gorus}" target="_blank" rel="noopener">${S.uyari.bildir}</a><button>${S.uyari.tamam}</button></div>
      <div class="p" id="pro-panel" role="dialog" aria-label="${xe(AYAR.ad)} Pro" hidden></div>
      <div class="p" id="is-panel" role="dialog" aria-label="${T.baslik}" hidden></div>
      <div class="k">
        <span class="t" style="display:flex;align-items:center;gap:7px"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="${AYAR.renk.yazi}" d="M3 2L9 7.2H15L21 2V12L16.6 16.4L12 11.8L7.4 16.4L3 12Z"/><path fill="${AYAR.renk.vurgu}" d="M12 14L15.4 17.4L12 22L8.6 17.4Z"/></svg>${S.title}</span>
        <button data-mod="txt">TXT</button>
        <button data-mod="docx">Word</button>
        <button data-mod="srt">SRT</button>
        <button data-mod="kopya" id="kopya">${S.copy}</button>
        ${proAcik ? `<button id="takip">${T.ac}</button><button id="pro">${P.open}</button>` : ''}
        <span id="durum"></span>
        ${canliMi ? `<button id="boyut" aria-expanded="false" aria-label="${S.buyut}" title="${S.buyut}">+</button>` : ''}
      </div>`;
    document.body.appendChild(host);
    if (kaynak.yer === 'recap') recapTikla(host, kok);
    durumEl = kok.getElementById('durum');
    yorumEl = kok.getElementById('yorum');
    const yorumKapat = () => { yorumEl.hidden = true; };
    kok.getElementById('sonra').addEventListener('click', yorumKapat);
    kok.getElementById('puan').addEventListener('click', yorumKapat);
    kok.getElementById('gorus').addEventListener('click', yorumKapat);
    kok.querySelector('#uyari button').addEventListener('click', () => { kok.getElementById('uyari').hidden = true; });
    kok.getElementById('pro')?.addEventListener('click', () => proAc(kok.getElementById('pro-panel')));
    kok.getElementById('takip')?.addEventListener('click', () => isAc(kok.getElementById('is-panel')));
    kok.getElementById('boyut')?.addEventListener('click', e => {
      const dar = host.classList.toggle('dar'), ad = dar ? S.buyut : S.kucult;
      if (dar) { proKapat(); isKapat(); }
      e.currentTarget.textContent = dar ? '+' : '–';
      e.currentTarget.setAttribute('aria-expanded', String(!dar));
      e.currentTarget.setAttribute('aria-label', ad);
      e.currentTarget.title = ad;
    });
    if (proAcik) isCiz();
    // Alanlara yazarken oynatıcının klavye kısayolları (boşluk, m, k) çalışmasın
    for (const t of ['keydown', 'keyup', 'keypress']) kok.addEventListener(t, e => e.stopPropagation());
    kok.querySelectorAll('button[data-mod]').forEach(b => b.addEventListener('click', () => calistir(b.dataset.mod)));
  }

  // Teams, Recap'in üstüne saydam bir katman koyabiliyor. Tıklama katmana giderse çubuktaki düğmeye iletilir.
  let recapDinle = null;
  function recapTikla(host, kok) {
    host.style.pointerEvents = 'auto';
    if (recapDinle) removeEventListener('click', recapDinle, true);
    recapDinle = e => {
      if (!e.isTrusted || !host.isConnected || e.composedPath().includes(host)) return;
      const d = [...kok.querySelectorAll('.k button')].find(b => {
        const r = b.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      });
      if (!d) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      d.click();
    };
    addEventListener('click', recapDinle, true);
  }

  function arayuzKaldir() {
    document.getElementById(KOK_ID)?.remove();
    pro = null;
    isPanel = null;
    durumEl = null;
    yorumEl = null;
    sonSorun = null;
  }

  // Toplantı sürerken durum satırı; indirme gibi bir iletiden sonra o ileti bir süre kalır
  let canliYazi = '', iletiAn = 0;
  let sonSorun = null;
  // Sorun değişince bir kez gösterilir; kullanıcı kapatırsa aynı sorun için yeniden açılmaz
  function uyariCiz() {
    const el = document.getElementById(KOK_ID)?.shadowRoot.getElementById('uyari');
    const s = canli?.sorun() || null;
    if (!el || s === sonSorun) return;
    sonSorun = s;
    el.hidden = !s;
    if (!s) return;
    el.querySelector('span').textContent = S.uyari[s](canli.kayitlar().length);
    el.querySelector('a').hidden = s !== 'okunmuyor';
  }

  function canliDurum() {
    uyariCiz();
    if (!canli || !durumEl || calisiyor) return;
    if (durumEl.textContent !== canliYazi) {
      if (!iletiAn) iletiAn = Date.now();
      if (durumEl.textContent && Date.now() - iletiAn < 5000) return;
    }
    iletiAn = 0;
    const n = canli.kayitlar().length;
    canliYazi = !n ? S.ac[kaynak.yer] : !canli.acikMi() ? S.durdu(n) : S.canli(n) + (canli.adsizMi() ? `. ${S.adsiz}` : '');
    if (n === 0 && canli.acikMi()) canliYazi = S.canli(0);
    if (durumEl.textContent !== canliYazi) durum(canliYazi);
  }

  // SharePoint sayfa içi gezinmelerinde butonları göster/gizle
  const kontrol = () => {
    if (pro && pro.url !== sayfa()) proKapat(); // başka kayda geçildi, panel eski transkripti gösteriyor
    if (isPanel && isPanel.url !== sayfa()) isKapat();
    const yeni = K.bul(location.href);
    if (yeni?.anahtar !== kaynak?.anahtar) {
      canli?.kapat();
      canli = null;
      if (yeni?.canli !== kaynak?.canli) arayuzKaldir(); // yeri ve biçimi farklı
      kaynak = yeni;
      if (kaynak?.canli) canli = K.dinle(kaynak, S.kisi, canliDurum);
      if (kaynak?.yer === 'kayit') veriAl().catch(() => {}); // başlık ve toplantı adresi baştan bilinsin
    }
    // Teams aynı sayfayı başka parçalar için de kullanır; çubuk yalnızca transkript görünürken durur
    if (kaynak && (kaynak.yer !== 'recap' || calisiyor || recapSatir())) arayuzEkle(); else arayuzKaldir();
  };
  // Başka sekmede eklenen ya da kapatılan işler burada da görünsün
  if (proAcik) chrome.storage.onChanged.addListener(d => {
    if (Object.keys(d).some(k => k.startsWith(IS_ON))) isCiz();
    if (d.lisans && pro) sor('durum').then(lisansCiz); // ödeme başka sekmede bitti
  });
  kontrol();
  setInterval(kontrol, 1500);
})();
