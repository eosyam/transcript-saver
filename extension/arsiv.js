// Toplantı arşivi: saklamayı açıp kapatma, bütün toplantılarda arama, silme. Her şey bu tarayıcıda kalır.
(async () => {
  const { polar } = globalThis.TS_CONFIG;
  const { CANLI_ON, ARSIV, DUZ_ON, onekliOku, duzeltmeleriOku, duzeltici } = globalThis.TS_KAYNAK;
  const S = globalThis.TS_TR ? {
    baslik: 'Toplantıların',
    acik: 'Toplantılar saklanıyor', kapali: 'Toplantılar saklanmıyor',
    ac: 'Saklamayı aç', kapat: 'Saklamayı kapat',
    acikNot: 'Canlı toplantılar ve transkriptini aldığın kayıtlar sen silene kadar burada kalır. Yalnızca bu tarayıcıda dururlar.',
    kapaliNot: 'Canlı toplantılar 7 gün sonra silinir, kayıtların transkripti hiç saklanmaz. Açarsan hepsi yalnızca bu tarayıcıda, sen silene kadar kalır.',
    kapandi: 'Yeni toplantılar artık saklanmayacak. Saklanmış olanlar sen silene kadar kalır.',
    pro: 'Toplantıları saklamak Pro özelliği. Arama herkese açık.', al: 'Pro\'yu satın al', hata: 'Lisans kontrol edilemedi. Biraz sonra yeniden dene.',
    ara: 'Bütün toplantılarda ara', bos: 'Henüz kayıtlı toplantı yok.', yok: 'Hiçbir toplantıda geçmiyor.',
    adet: n => `${n} toplantı`, bulundu: (n, t) => `${t} toplantıda ${n} yerde geçiyor`, daha: n => `${n} yer daha`,
    sil: 'Sil', hepsi: 'Hepsini sil', emin: 'Emin misin? Geri alınamaz',
  } : {
    baslik: 'Your meetings',
    acik: 'Meetings are being kept', kapali: 'Meetings are not being kept',
    ac: 'Keep my meetings', kapat: 'Stop keeping',
    acikNot: 'Live meetings and the recordings whose transcript you save stay here until you delete them. They are only in this browser.',
    kapaliNot: 'Live meetings are deleted after 7 days and transcripts of recordings are never kept. If you turn this on, all of them stay until you delete them, only in this browser.',
    kapandi: 'New meetings will no longer be kept. The ones already here stay until you delete them.',
    pro: 'Keeping meetings is a Pro feature. Search is free.', al: 'Get Pro', hata: 'Could not check the license. Try again in a moment.',
    ara: 'Search all meetings', bos: 'No saved meetings yet.', yok: 'Not found in any meeting.',
    adet: n => `${n} ${n === 1 ? 'meeting' : 'meetings'}`,
    bulundu: (n, t) => `Found in ${n} ${n === 1 ? 'place' : 'places'} in ${t} ${t === 1 ? 'meeting' : 'meetings'}`, daha: n => `${n} more`,
    sil: 'Delete', hepsi: 'Delete all', emin: 'Are you sure? This cannot be undone',
  };
  const q = id => document.getElementById(id);
  const yap = (etiket, ozellik = {}, ...cocuk) => {
    const e = Object.assign(document.createElement(etiket), ozellik);
    e.append(...cocuk);
    return e;
  };
  const p2 = n => String(n).padStart(2, '0');
  const zaman = s => (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + p2(Math.floor(s % 3600 / 60)) + ':' + p2(s % 60);

  // Büyük harf, aksan ve ı/i farkı aramayı bozmasın. yer[i]: sade metindeki i. harfin asıl metindeki yeri
  function sade(s) {
    let metin = '';
    const yer = [];
    let i = 0;
    for (const h of s) {
      const k = h.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i');
      for (let n = 0; n < k.length; n++) yer.push(i);
      metin += k;
      i += h.length;
    }
    yer.push(s.length);
    return { metin, yer };
  }

  // Cümlede bulunan yeri ortalayıp işaretler
  function parca(metin, bas, son) {
    const a = bas > 80 ? metin.indexOf(' ', bas - 80) + 1 || bas : 0, b = Math.min(metin.length, son + 140);
    return [(a ? '… ' : '') + metin.slice(Math.min(a, bas), bas), yap('mark', { textContent: metin.slice(bas, son) }), metin.slice(son, b) + (b < metin.length ? ' …' : '')];
  }

  document.title = S.baslik;
  q('baslik').textContent = S.baslik;
  q('ara').placeholder = S.ara;
  q('ara').setAttribute('aria-label', S.ara);

  let toplantilar = [];
  async function yukle() {
    const duzelt = duzeltici(await duzeltmeleriOku());
    toplantilar = (await onekliOku(CANLI_ON)).filter(([, t]) => t.kayitlar.length).sort((a, b) => b[1].son - a[1].son)
      .map(([id, t]) => ({ id, baslik: t.baslik, bas: t.bas, satirlar: t.kayitlar.map(([kisi, sn, metin]) => {
        const s = { kisi: duzelt.ad(kisi), sn, metin: duzelt.metin(metin) };
        return { ...s, ad: sade(s.kisi).metin, sade: sade(s.metin) };
      }), kisiler: [...new Set(t.kayitlar.map(k => duzelt.ad(k[0])))] }));
    ciz();
  }

  function ciz() {
    const aranan = sade(q('ara').value.replace(/\s+/g, ' ').trim()).metin;
    let toplam = 0;
    const satirlar = [];
    for (const t of toplantilar) {
      const adres = 'kayit.html?id=' + encodeURIComponent(t.id);
      const bulgular = [];
      if (aranan) {
        t.satirlar.forEach((s, i) => {
          const y = s.sade.metin.indexOf(aranan);
          if (y >= 0) bulgular.push({ s, i, bas: s.sade.yer[y], son: s.sade.yer[y + aranan.length] });
          else if (s.ad.includes(aranan)) bulgular.push({ s, i, bas: 0, son: 0 });
        });
        if (!bulgular.length && !sade(t.baslik).metin.includes(aranan)) continue;
        toplam += bulgular.length;
      }
      const sil = yap('button', { className: 'sade', textContent: S.sil });
      sil.setAttribute('aria-label', `${S.sil}: ${t.baslik}`);
      onayla(sil, S.sil, () => chrome.storage.local.remove(t.id));
      satirlar.push(yap('li', {},
        yap('div', { className: 'ust' }, yap('a', { href: adres, target: '_blank', textContent: t.baslik }), sil),
        yap('small', { textContent: `${new Date(t.bas).toLocaleDateString(navigator.language, { day: 'numeric', month: 'short', year: 'numeric' })} · ${t.kisiler.slice(0, 5).join(', ')}${t.kisiler.length > 5 ? ' +' + (t.kisiler.length - 5) : ''}` }),
        ...bulgular.slice(0, 3).map(b => yap('a', { className: 'bulgu', href: `${adres}#s${b.i}`, target: '_blank' },
          yap('small', { textContent: `${zaman(b.s.sn)} ${b.s.kisi}: ` }), ...(b.son ? parca(b.s.metin, b.bas, b.son) : [b.s.metin.slice(0, 220)]))),
        ...(bulgular.length > 3 ? [yap('small', { textContent: S.daha(bulgular.length - 3) })] : [])));
    }
    q('liste').replaceChildren(...satirlar);
    q('hepsi').hidden = !toplantilar.length || !!aranan;
    q('sonuc').textContent = !toplantilar.length ? S.bos : !aranan ? S.adet(toplantilar.length)
      : !satirlar.length ? S.yok : toplam ? S.bulundu(toplam, satirlar.length) : S.adet(satirlar.length);
  }

  // Silme ikinci basışta olur
  function onayla(dugme, yazi, is) {
    let emin = false;
    dugme.addEventListener('click', () => { if (emin) return is(); emin = true; dugme.textContent = S.emin; });
    dugme.addEventListener('blur', () => { emin = false; dugme.textContent = yazi; });
  }

  async function anahtarCiz() {
    const acik = !!(await chrome.storage.local.get(ARSIV))[ARSIV];
    q('durum').textContent = acik ? S.acik : S.kapali;
    q('anahtar').textContent = acik ? S.kapat : S.ac;
    q('anahtar').className = acik ? 'sade' : '';
    q('aciklama').textContent = acik ? S.acikNot : S.kapaliNot;
    return acik;
  }
  const mesaj = (...icerik) => { q('mesaj').replaceChildren(...icerik); q('mesaj').hidden = !icerik.length; };

  q('anahtar').addEventListener('click', async () => {
    mesaj();
    if ((await chrome.storage.local.get(ARSIV))[ARSIV]) {
      await chrome.storage.local.remove(ARSIV);
      mesaj(S.kapandi);
    } else {
      const l = await chrome.runtime.sendMessage({ is: 'durum' }).catch(() => null);
      if (!l || l.hata) return mesaj(S.hata);
      if (!l.pro) return l.lisansli ? mesaj(S.hata) : mesaj(S.pro + ' ', yap('a', { href: polar.satinAl, target: '_blank', rel: 'noopener', textContent: S.al }));
      // Şu an duran toplantılar da 7 gün sonra silinmesin
      const eski = (await onekliOku(CANLI_ON)).map(([id, t]) => [id, { ...t, kalici: true }]);
      await chrome.storage.local.set({ ...Object.fromEntries(eski), [ARSIV]: true });
    }
    anahtarCiz();
  });
  q('hepsi').textContent = S.hepsi;
  onayla(q('hepsi'), S.hepsi, () => chrome.storage.local.remove(toplantilar.map(t => t.id)));
  q('ara').addEventListener('input', ciz);
  let bekleyen = null;
  chrome.storage.onChanged.addListener(d => {
    if (!Object.keys(d).some(k => k.startsWith(CANLI_ON) || k.startsWith(DUZ_ON))) return;
    clearTimeout(bekleyen);
    bekleyen = setTimeout(yukle, 200);
  });
  anahtarCiz();
  await yukle();
})();
