// Marka, renk ve ödeme ayarları tek yerde. Hem content.js hem background.js okur.
globalThis.TS_CONFIG = {
  ad: 'FoxeyGPT',
  renk: { vurgu: '#5FE0D3', vurguKoyu: '#86EADF', vurguYazi: '#14182B', zemin: '#14182B', yazi: '#ffffff' },
  // İsteğe bağlı yerler: kullanıcı eklenti penceresinden açar, erişim o an istenir.
  // manifest.json'daki optional_host_permissions ile aynı kalmalı.
  yerler: {
    meet: { ad: 'Google Meet', adresler: ['https://meet.google.com/*'] },
    zoom: { ad: 'Zoom', adresler: ['https://*.zoom.us/*'] },
  },
  deneme: 3, // lisanssız Pro kullanım hakkı
  polar: {
    api: 'https://api.polar.sh',
    org: '7405b2ed-9bc7-4203-95f3-6bf17b9e11d2', // Polar > Settings > General
    benefit: 'e4867705-6b46-444e-9988-a38b1a4f2fd4',  // Pro ürününün License Keys benefit ID'si
    satinAl: 'https://buy.polar.sh/polar_cl_qmvTOCwFsfkKCyiyGGf2i1r3tafOuzkpWiBkJ2pxs8u',  // Pro ürününün checkout linki
    portal: 'https://polar.sh/stampcheck/portal', // alıcının anahtarını bulduğu sayfa
  },
  onizleme: false, // true: ödeme bağlanmadan Pro panelini dener. Mağaza paketinde false kalmalı.
};
