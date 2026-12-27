// Toplanmış bir canlı toplantıyı gösterir; indirme, Pro ve takip araçları content.js'ten gelir.
(async () => {
  const id = new URLSearchParams(location.search).get('id') || '';
  const t = (await chrome.storage.local.get(id))[id];
  const baslik = t ? t.baslik : globalThis.TS_TR ? 'Bu toplantı artık kayıtlı değil' : 'This meeting is no longer saved';
  document.title = baslik;
  document.getElementById('baslik').textContent = baslik;
  if (!t) return;
  const p2 = n => String(n).padStart(2, '0');
  const zaman = s => (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + p2(Math.floor(s % 3600 / 60)) + ':' + p2(s % 60);
  const kap = document.getElementById('metin');
  let onceki = null, bolum = null;
  for (const [kisi, sn, metin] of t.kayitlar) {
    if (kisi !== onceki) {
      bolum = document.createElement('section');
      const b = document.createElement('b'), z = document.createElement('small');
      b.textContent = kisi + ' ';
      z.textContent = zaman(sn);
      bolum.append(b, z);
      kap.append(bolum);
      onceki = kisi;
    }
    const p = document.createElement('p');
    p.textContent = metin;
    bolum.append(p);
  }
})();
