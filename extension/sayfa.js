// popup.html ve kayit.html ortak: dil ve renkler
globalThis.TS_TR = (navigator.language || '').toLowerCase().startsWith('tr');
document.documentElement.lang = globalThis.TS_TR ? 'tr' : 'en';
for (const [k, r] of Object.entries({ v: 'vurgu', vk: 'vurguKoyu', vy: 'vurguYazi', z: 'zemin', y: 'yazi' })) {
  document.documentElement.style.setProperty('--' + k, globalThis.TS_CONFIG.renk[r]);
}
