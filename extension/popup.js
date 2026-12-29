(() => {
  const { ad, yerler, formlar } = globalThis.TS_CONFIG;
  const { CANLI_ON, ARSIV, onekliOku } = globalThis.TS_KAYNAK;
  const S = {
    stream: ['Microsoft Teams / Stream', 'Works on recording pages and in Recap in Teams on the web'],
    meet: 'Takes notes from the captions during a meeting',
    zoom: 'Works in browser meetings and on cloud recordings',
    ac: 'Turn on', acik: 'On', kapat: 'Turn off',
    actim: y => `${y} is on. The toolbar will show on the meeting page.`,
    red: y => `Access was not given, so ${y} stays off.`,
    gecmis: 'Recent meetings',
    not: 'Live meetings are kept only in this browser and deleted after 7 days.',
    notArsiv: 'Meetings are kept only in this browser until you delete them.',
    arsiv: 'Search your meetings',
    sil: 'Delete',
    gorus: 'Send feedback',
  };
  const q = id => document.getElementById(id);
  const yap = (etiket, ozellik = {}, ...cocuk) => {
    const e = Object.assign(document.createElement(etiket), ozellik);
    e.append(...cocuk);
    return e;
  };
  const mesaj = t => { q('mesaj').textContent = t; q('mesaj').hidden = !t; };

  document.title = ad;
  q('ad').textContent = ad;
  q('gecmis-baslik').textContent = S.gecmis;
  q('arsiv').textContent = S.arsiv;
  q('gorus').textContent = S.gorus;
  q('gorus').href = formlar.gorus;
  // Kurulumdan hemen sonra açılan sekme: ilk transkripte giden yol
  if (location.search === '?sekme') {
    document.querySelector('main').classList.add('sekme');
    q('basla').hidden = false;
  }

  const satir = (baslik, aciklama, ...sag) =>
    yap('div', { className: 'yer' }, yap('div', {}, yap('b', { textContent: baslik }), yap('small', { textContent: aciklama })), ...sag);
  const acikYazi = () => yap('span', { className: 'acik', textContent: S.acik });

  async function yerleriCiz() {
    const satirlar = [satir(...S.stream, acikYazi())];
    for (const [id, y] of Object.entries(yerler)) {
      const izin = { origins: y.adresler };
      const acik = await chrome.permissions.contains(izin);
      const d = yap('button', { textContent: acik ? S.kapat : S.ac, className: acik ? 'sade' : '' });
      d.dataset.yer = id;
      d.setAttribute('aria-label', `${y.ad}: ${d.textContent}`);
      // Chrome izin penceresi açılınca bu pencere kapanabilir; asıl iş background.js'te onAdded ile yapılır
      d.addEventListener('click', async () => {
        if (acik) { await chrome.permissions.remove(izin); mesaj(''); }
        else mesaj(await chrome.permissions.request(izin) ? S.actim(y.ad) : S.red(y.ad));
        yerleriCiz();
      });
      satirlar.push(satir(y.ad, S[id], ...(acik ? [acikYazi(), d] : [d])));
    }
    q('yerler').replaceChildren(...satirlar);
  }

  async function gecmisCiz() {
    q('gecmis-not').textContent = (await chrome.storage.local.get(ARSIV))[ARSIV] ? S.notArsiv : S.not;
    const l = (await onekliOku(CANLI_ON)).filter(([, v]) => v.kayitlar.length).sort((a, b) => b[1].son - a[1].son).slice(0, 10);
    q('gecmis').hidden = !l.length;
    q('toplantilar').replaceChildren(...l.map(([id, t]) => {
      const sil = yap('button', { className: 'sade', textContent: '✕' });
      sil.setAttribute('aria-label', `${S.sil}: ${t.baslik}`);
      sil.addEventListener('click', async () => { await chrome.storage.local.remove(id); gecmisCiz(); });
      return yap('li', {}, yap('a', { href: 'kayit.html?id=' + encodeURIComponent(id), target: '_blank', textContent: t.baslik, title: t.baslik }), sil);
    }));
  }

  yerleriCiz();
  gecmisCiz();
})();
