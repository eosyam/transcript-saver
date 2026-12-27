// Marka, renk ve ödeme ayarları tek yerde. Hem content.js hem background.js okur.
globalThis.TS_CONFIG = {
  ad: 'Transcript Saver',
  renk: { vurgu: '#5b5fc7', vurguKoyu: '#4f52b2', zemin: '#1f1f1f', yazi: '#ffffff' },
  deneme: 3, // lisanssız Pro kullanım hakkı
  polar: {
    api: 'https://api.polar.sh',
    org: '7405b2ed-9bc7-4203-95f3-6bf17b9e11d2', // Polar > Settings > General
    benefit: '',  // Pro ürününün License Keys benefit ID'si
    satinAl: '',  // Pro ürününün checkout linki
    portal: 'https://polar.sh/stampcheck/portal', // alıcının anahtarını bulduğu sayfa
  },
  onizleme: false, // true: ödeme bağlanmadan Pro panelini dener. Mağaza paketinde false kalmalı.
};
