(() => {
  const root = document.querySelector('[data-oc-display]');
  if (!root || !document.querySelector('script[src*="adsbygoogle.js?client=ca-pub-6538893349343636"]') ||
      !('IntersectionObserver' in window) || navigator.connection?.saveData) return;
  const controller = new AbortController();
  const { signal } = controller;
  let observer;
  const timer = setTimeout(() => controller.abort(), 3500);
  fetch('https://orangecloud.vn/api/ads/config?site=' + location.hostname, {
    signal, credentials: 'omit', referrerPolicy: 'no-referrer'
  }).then(res => res.ok ? res.json() : null).then(config => {
    clearTimeout(timer);
    if (!/^\d{10}$/.test(config?.slot) || signal.aborted || !root.isConnected ||
        root.getBoundingClientRect().top <= innerHeight || root.clientWidth < 250) return;
    // Reserve space below the fold before requesting any ad. Never overlay the article.
    root.style.cssText = 'min-height:290px;margin:40px auto;max-width:970px;clear:both';
    observer = new IntersectionObserver(entries => {
      if (signal.aborted || !entries.some(entry => entry.isIntersecting) || !root.isConnected) return;
      observer.disconnect();
      const unit = document.createElement('ins');
      unit.className = 'adsbygoogle';
      unit.style.display = 'block';
      unit.dataset.adClient = 'ca-pub-6538893349343636';
      unit.dataset.adSlot = config.slot;
      unit.dataset.adFormat = 'horizontal';
      unit.dataset.fullWidthResponsive = 'true';
      root.replaceChildren(unit);
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* Ad unavailable */ }
    }, { rootMargin: '300px 0px' });
    observer.observe(root);
  }).catch(() => {}).finally(() => clearTimeout(timer));
})();
