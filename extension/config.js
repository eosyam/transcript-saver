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
    org: '9762710d-1e4f-4dc6-94b2-e725361610d9', // Polar > Settings > General
    benefit: 'e01ae76c-01a3-4a85-8bac-cb9cd7308327',  // Pro ürününün License Keys benefit ID'si
    satinAl: 'https://buy.polar.sh/polar_cl_sv3TfgW5lwIzoIRjKZUzN27NfB7ffBv7D0NlH1EBPuu',  // Pro ürününün checkout linki
    portal: 'https://polar.sh/foxeygpt/portal', // alıcının anahtarını bulduğu sayfa
  },
  // Google Forms. Bağlantılara transkript, toplantı adı ya da kullanıcı bilgisi eklenmez.
  formlar: {
    gorus: 'https://docs.google.com/forms/d/e/1FAIpQLSfUpuyjC6eG2DFGBHelLCzc7I3PPmoeS1mGjqBXPZ59k-ASMA/viewform',
    kaldirma: 'https://docs.google.com/forms/d/e/1FAIpQLSe7UheT_tlOXFBu9uQ4xY_Ljp4id4UajxGKUbr26IStqnm4jA/viewform',
  },
  onizleme: false, // true: ödeme bağlanmadan Pro panelini dener. Mağaza paketinde false kalmalı.
};
