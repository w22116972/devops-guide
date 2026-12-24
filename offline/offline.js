// Registers the offline service worker and shows the download state. Shared verbatim by the learning sites.
(() => {
  if (!('serviceWorker' in navigator)) return;
  const base = new URL('./', document.currentScript.src).href;
  let box;
  function show(text, closable) {
    if (!box) {
      box = document.createElement('button');
      box.type = 'button';
      box.id = 'offline-status';
      box.setAttribute('aria-live', 'polite');
      box.style.cssText =
        'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(88px + env(safe-area-inset-bottom,0px));' +
        'z-index:40;max-width:calc(100vw - 32px);padding:10px 18px;border:1px solid var(--outline);' +
        'border-radius:var(--radius-pill);background:var(--surface);color:var(--text);' +
        'box-shadow:var(--shadow-2);font:14px/1.5 var(--font);cursor:pointer';
      box.addEventListener('click', () => {
        box.remove();
        box = null;
      });
    }
    box.textContent = text + (closable ? '　✕' : '');
    if (!box.isConnected) document.body.append(box);
  }
  const ready = () => show('✓ 已可離線閱讀', true);

  addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register(base + 'sw.js', { scope: base, updateViaCache: 'none' });
      const first = !reg.active; // later updates download silently and apply on the next launch
      if (!first) return;
      navigator.storage?.persist?.().catch(() => {});
      navigator.serviceWorker.addEventListener('message', ({ data }) => {
        const m = data?.offline;
        if (m?.state === 'progress') show(`正在下載離線版… ${Math.floor((m.done / m.total) * 100)}%`);
        if (m?.state === 'error') show('離線版下載未完成，請連網後重新開啟', true);
      });
      const worker = reg.installing || reg.waiting;
      if (!worker) return;
      show('正在下載離線版…');
      worker.addEventListener('statechange', () => {
        if (worker.state === 'activated') ready();
      });
    } catch {
      // Unsupported or blocked (for example private browsing, or the dev server): the site still works online.
    }
  });
})();
