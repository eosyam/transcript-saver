// Sayfanın kendi dünyasında çalışır (world: MAIN). Transkript listeleri yeni satırları ekran karesinde çizer, Chrome ise
// gizli sekmede kare üretmez. Yalnızca toplama sürerken, kare gelmezse geri çağırmayı zamanlayıcıyla çalıştırır.
// Hiçbir şey okumaz; toplama bitince sayfanın asıl fonksiyonları geri konur.
(() => {
  if (window.__foxeyKare) return;
  window.__foxeyKare = true;
  let asil = null;
  addEventListener('foxey-kare-ac', () => {
    if (asil) return;
    const raf = window.requestAnimationFrame, caf = window.cancelAnimationFrame;
    const bekleyen = new Map();
    const yeniRaf = f => {
      const no = raf.call(window, t => { clearTimeout(bekleyen.get(no)); bekleyen.delete(no); f(t); });
      bekleyen.set(no, setTimeout(() => { caf.call(window, no); bekleyen.delete(no); f(performance.now()); }, 250));
      return no;
    };
    const yeniCaf = no => { clearTimeout(bekleyen.get(no)); bekleyen.delete(no); caf.call(window, no); };
    window.requestAnimationFrame = yeniRaf;
    window.cancelAnimationFrame = yeniCaf;
    asil = { raf, caf, yeniRaf, yeniCaf };
  });
  addEventListener('foxey-kare-kapat', () => {
    if (!asil) return;
    // Arada sayfa bu fonksiyonları kendisi değiştirdiyse onunkine dokunma
    if (window.requestAnimationFrame === asil.yeniRaf) window.requestAnimationFrame = asil.raf;
    if (window.cancelAnimationFrame === asil.yeniCaf) window.cancelAnimationFrame = asil.caf;
    asil = null;
  });
})();
