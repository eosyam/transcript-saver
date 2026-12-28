// Lisans işlemleri ile Meet ve Zoom'un açılıp kapanması. Polar'a yalnızca lisans anahtarı ve genel bir cihaz etiketi gider;
// transkript, sayfa adresi ya da başlığı hiçbir zaman bu dosyaya ulaşmaz.
importScripts('config.js', 'kaynaklar.js');

const { ad, yerler: YERLER, deneme: DENEME, polar: POLAR, onizleme: ONIZLEME, formlar } = globalThis.TS_CONFIG;
const GUN = 24 * 60 * 60 * 1000;
const KONTROL_ARALIGI = 7 * GUN;   // lisans bu kadar sürede bir yeniden doğrulanır
const CEVRIMDISI_SURE = 30 * GUN;  // Polar'a ulaşılamazsa Pro bu kadar süre açık kalır

const oku = async () => ({ lisans: null, deneme: 0, ...await chrome.storage.local.get(['lisans', 'deneme']) });

// Yanıt gerçekten Polar'dan mı geldi? Şirket proxy'leri de 403/404 dönebilir;
// ödeme yapmış kullanıcının lisansı böyle bir yanıtla düşmemeli.
async function istek(yol, govde) {
  let r;
  try {
    r = await fetch(`${POLAR.api}/v1/customer-portal/license-keys/${yol}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ organization_id: POLAR.org, ...govde }),
      signal: AbortSignal.timeout(10000),
    });
  } catch { return { sonuc: 'baglanti' }; }
  if (r.status === 204) return { sonuc: 'tamam' };
  const veri = await r.json().catch(() => null);
  if (r.ok && veri) return { sonuc: 'tamam', veri };
  if (r.status === 404 && veri?.error === 'ResourceNotFound') return { sonuc: 'gecersiz' };
  if (r.status === 403 && veri?.error === 'NotPermitted') return { sonuc: 'limit' };
  if (r.status === 422) return { sonuc: 'gecersiz' };
  return { sonuc: 'baglanti' };
}

async function durum() {
  const k = await oku();
  const kalan = Math.max(0, DENEME - k.deneme);
  if (ONIZLEME) return { pro: true, kalan, lisansli: false };
  if (!k.lisans) return { pro: false, kalan, lisansli: false };

  let { lisans } = k;
  if (Date.now() - lisans.sonKontrol > KONTROL_ARALIGI) {
    const r = await istek('validate', { key: lisans.anahtar, activation_id: lisans.aktivasyon, benefit_id: POLAR.benefit });
    if (r.sonuc === 'gecersiz') {
      await chrome.storage.local.remove('lisans');
      return { pro: false, kalan, lisansli: false, dustu: true };
    }
    if (r.sonuc === 'tamam') {
      lisans = { ...lisans, sonKontrol: Date.now() };
      await chrome.storage.local.set({ lisans });
    }
  }
  return { pro: Date.now() - lisans.sonKontrol < CEVRIMDISI_SURE, kalan, lisansli: true };
}

async function etkinlestir(anahtar) {
  const key = String(anahtar || '').trim();
  if (!key) return { hata: 'gecersiz' };
  // benefit_id, aynı Polar hesabına ileride eklenecek başka ürünlerin anahtarlarını dışarıda bırakır.
  const v = await istek('validate', { key, benefit_id: POLAR.benefit });
  if (v.sonuc !== 'tamam') return { hata: v.sonuc };
  const a = await istek('activate', { key, label: `${ad} (${navigator.userAgent.includes('Edg/') ? 'Edge' : 'Chrome'})` });
  if (a.sonuc !== 'tamam' || !a.veri?.id) return { hata: a.sonuc === 'tamam' ? 'baglanti' : a.sonuc };
  await chrome.storage.local.set({ lisans: { anahtar: key, aktivasyon: a.veri.id, sonKontrol: Date.now() } });
  return durum();
}

// Ödeme bitince Polar alıcıyı teşekkür sayfasına kısa ömürlü bir oturumla yollar; sayfa oturumu buraya iletir.
// Anahtar, bu oturumla alıcının kendi satın alımlarından okunur ve her zamanki gibi Polar'da etkinleştirilir.
async function satinAlindi(oturum) {
  const simdi = await durum();
  if (simdi.pro) return simdi;
  if (typeof oturum !== 'string' || !oturum) return { hata: 'oturum' };
  let r;
  try {
    r = await fetch(`${POLAR.api}/v1/customer-portal/license-keys/?benefit_id=${POLAR.benefit}&limit=100`, {
      headers: { Authorization: `Bearer ${oturum}` },
      signal: AbortSignal.timeout(10000),
    });
  } catch { return { hata: 'baglanti' }; }
  if (r.status === 401) return { hata: 'oturum' };
  const veri = r.ok ? await r.json().catch(() => null) : null;
  if (!veri) return { hata: 'baglanti' };
  const lisans = veri.items?.findLast(k => k.status === 'granted');
  return lisans ? etkinlestir(lisans.key) : { bekliyor: true }; // Polar anahtarı ödemeden biraz sonra üretebiliyor
}

async function kaldir() {
  const { lisans } = await oku();
  if (lisans) {
    const r = await istek('deactivate', { key: lisans.anahtar, activation_id: lisans.aktivasyon });
    if (r.sonuc === 'baglanti') return { hata: 'baglanti' };
    await chrome.storage.local.remove('lisans');
  }
  return durum();
}

async function denemeKullan() {
  const { deneme } = await oku();
  await chrome.storage.local.set({ deneme: deneme + 1 });
  return durum();
}

// Gizli sekmedeki content script'in saatini tutar; oradaki zamanlayıcılar dakikada bire kadar yavaşlar
const bekle = ({ ms }) => new Promise(r => setTimeout(() => r(true), Math.min(+ms || 0, 1000)));

const ISLER = { bekle, durum, etkinlestir: m => etkinlestir(m.anahtar), kaldir, denemeKullan };
chrome.runtime.onMessage.addListener((m, _gonderen, yanitla) => {
  if (!Object.hasOwn(ISLER, m?.is)) return false;
  ISLER[m.is](m).then(yanitla, () => yanitla({ hata: 'baglanti' }));
  return true;
});

// Yalnızca manifest.json'daki externally_connectable adresi, yani teşekkür sayfası ulaşabilir.
// Yanıtta anahtar ya da başka kullanıcı bilgisi yoktur.
let satinAlma = null; // sayfa yeniden denerken aynı anahtar iki kez etkinleşmesin
const DIS_ISLER = {
  selam: async () => ({ tamam: true }),
  satinAlindi: m => (satinAlma ??= satinAlindi(m.token).finally(() => { satinAlma = null; })),
  etkinlestir: async m => { const d = await durum(); return d.pro ? d : etkinlestir(m.anahtar); },
};
chrome.runtime.onMessageExternal.addListener((m, _gonderen, yanitla) => {
  if (!Object.hasOwn(DIS_ISLER, m?.is)) return false;
  DIS_ISLER[m.is](m).then(({ tamam, pro, bekliyor, hata }) => yanitla({ tamam, pro, bekliyor, hata }), () => yanitla({ hata: 'baglanti' }));
  return true;
});

// ---------- Meet ve Zoom ----------
// Yeni bir zorunlu site erişimi, eklentiyi var olan kullanıcılarda onay verene kadar kapatır.
// Bu yüzden erişim isteğe bağlıdır ve content script izin verildikten sonra kaydedilir.
const DOSYALAR = ['config.js', 'kaynaklar.js', 'content.js'];

async function yerleriEsitle() {
  const kayitli = new Set((await chrome.scripting.getRegisteredContentScripts()).map(k => k.id));
  // Kaydırarak toplama yalnızca Zoom kayıtlarında var; kare.js Meet'e eklenmez
  const istenen = [...Object.entries(YERLER).map(([id, { adresler }]) => ({ id, matches: adresler, js: DOSYALAR, runAt: 'document_idle' })),
    { id: 'zoom-kare', matches: ['https://*.zoom.us/rec/*'], js: ['kare.js'], runAt: 'document_start', world: 'MAIN' }];
  for (const { id, ...betik } of istenen) {
    const izin = await chrome.permissions.contains({ origins: YERLER[id.split('-')[0]].adresler });
    if (izin && !kayitli.has(id)) {
      await chrome.scripting.registerContentScripts([{ id, ...betik }]);
    } else if (!izin && kayitli.has(id)) {
      await chrome.scripting.unregisterContentScripts({ ids: [id] });
    }
  }
}

// Süresi dolan canlı toplantı kayıtlarını siler; arşive alınanlara dokunmaz
async function eskileriSil() {
  const { CANLI_ON, SAKLAMA, onekliOku } = globalThis.TS_KAYNAK;
  const eski = (await onekliOku(CANLI_ON))
    .filter(([, v]) => !v.kalici && Date.now() - v.son > SAKLAMA).map(([k]) => k);
  if (eski.length) await chrome.storage.local.remove(eski);
}

// Aynı anda gelen olaylar aynı kaydı iki kez eklemesin diye sırayla çalışır
let esitleme = Promise.resolve();
const esitle = () => (esitleme = esitleme.then(yerleriEsitle).catch(e => console.error(e)));

chrome.permissions.onAdded.addListener(async ({ origins = [] }) => {
  await esitle();
  // İzin verildiğinde açık duran toplantı sekmesi yenilenmeden çalışsın
  for (const { adresler } of Object.values(YERLER)) {
    if (!adresler.some(a => origins.includes(a))) continue;
    for (const { id } of await chrome.tabs.query({ url: adresler })) {
      chrome.scripting.executeScript({ target: { tabId: id }, files: DOSYALAR }).catch(() => {});
    }
  }
});
chrome.permissions.onRemoved.addListener(esitle);
chrome.runtime.onStartup.addListener(esitle);
chrome.runtime.onInstalled.addListener(({ reason }) => {
  esitle(); // güncelleme, kayıtlı content script'leri siler
  chrome.runtime.setUninstallURL(formlar.kaldirma).catch(() => {});
  if (reason === 'install') chrome.tabs.create({ url: 'popup.html?sekme' });
});
eskileriSil().catch(() => {});
