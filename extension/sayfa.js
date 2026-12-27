// popup.html ve kayit.html ortak: renkler
for (const [k, r] of Object.entries({ v: 'vurgu', vk: 'vurguKoyu', vy: 'vurguYazi', z: 'zemin', y: 'yazi' })) {
  document.documentElement.style.setProperty('--' + k, globalThis.TS_CONFIG.renk[r]);
}
