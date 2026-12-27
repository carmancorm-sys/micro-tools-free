// 3B v1.0.1 — eBay & Jawa PC Flip Margin & Max-Buy Badge (100% client-side, zero tracking)
(() => {
  if (window.__mtsFlipBadgeLoaded) return;
  window.__mtsFlipBadgeLoaded = true;

  const DEFAULTS = {
    ebayFeePct: 13.25, ebayFeeFix: 0.30,
    jawaFeePct: 10.90, jawaFeeFix: 0.30,
    prepCost: 8.00, shipCost: 16.00, targetMarginPct: 20,
  };
  let cfg = { ...DEFAULTS };
  let lastUrl = '';
  let userEdited = false;

  const isJawa = () => /jawa\.gg$/i.test(location.hostname);
  const isListing = () => isJawa() ? /\/product\//i.test(location.pathname) : /\/itm\//i.test(location.pathname);

  function parsePrice() {
    try {
      const selectors = [
        '.x-price-primary span', '[itemprop="price"]', '[data-testid="x-price-primary"]',
        '[class*="price" i]', 'meta[property="product:price:amount"]',
      ];
      for (const sel of selectors) {
        const el = document.querySelector(sel);
        if (!el) continue;
        const raw = el.getAttribute?.('content') || el.textContent || '';
        const m = raw.replace(/,/g, '').match(/\$?\s*(\d{1,5}(?:\.\d{2})?)/);
        const val = m ? Number(m[1]) : 0;
        if (val >= 5 && val <= 15000) return val;
      }
      return 0;
    } catch {
      return 0;
    }
  }

  function calc(c, salePrice) {
    const fp = (isJawa() ? c.jawaFeePct : c.ebayFeePct) / 100;
    const ff = isJawa() ? c.jawaFeeFix : c.ebayFeeFix;
    const m = c.targetMarginPct / 100;
    const fees = salePrice * fp + ff;
    const netBeforeBuy = salePrice - fees - c.prepCost - c.shipCost;
    const maxBuy = Math.max(0, netBeforeBuy - salePrice * m);
    return { fees, netBeforeBuy, maxBuy, plat: isJawa() ? 'Jawa (10.9%)' : 'eBay (13.25%)' };
  }

  function ensureBadge() {
    let box = document.getElementById('mts-flip-badge');
    if (box) return box;
    box = document.createElement('div');
    box.id = 'mts-flip-badge';
    box.innerHTML = `
      <div class="mfb-head" id="mfb-toggle">
        <span>💻 PC Flip Margin Est.</span>
        <div><button class="mfb-x" id="mfb-rescan" title="Re-scan price">↻</button><button class="mfb-x" id="mfb-min" title="Collapse">–</button></div>
      </div>
      <div class="mfb-body">
        <div class="mfb-in">
          <label>Target Sell ($)<input id="mfb-p" type="number" step="1" value="349" /></label>
          <label>Target Margin %<input id="mfb-m" type="number" step="1" value="20" /></label>
        </div>
        <div class="mfb-row"><span>Platform Fees</span><strong id="mfb-f">$0.00</strong></div>
        <div class="mfb-row"><span>Prep + Shipping</span><strong id="mfb-s">$0.00</strong></div>
        <div class="mfb-row"><span>Net Payout</span><strong id="mfb-n">$0.00</strong></div>
        <div class="mfb-row mfb-max"><span>Max Safe Buy</span><span id="mfb-b">$0.00</span></div>
        <button id="mfb-copy" style="width:100%;margin-top:7px;padding:5px;border:none;border-radius:6px;background:#22d3ee;color:#082f49;font-weight:800;font-size:11px;cursor:pointer">Copy Margin Summary</button>
        <div class="mfb-note" id="mfb-note">Scanning listing price...</div>
      </div>`;
    document.body.appendChild(box);
    document.getElementById('mfb-p').addEventListener('input', () => { userEdited = true; update(); });
    document.getElementById('mfb-m').addEventListener('input', () => { userEdited = true; update(); });
    document.getElementById('mfb-copy').addEventListener('click', (e) => {
      e.stopPropagation();
      const summary = `PC Flip Margin Est. (Sell $${document.getElementById('mfb-p').value} @ ${document.getElementById('mfb-m').value}% margin)\nFees: ${document.getElementById('mfb-f').textContent} | Prep+Ship: ${document.getElementById('mfb-s').textContent}\nNet Payout: ${document.getElementById('mfb-n').textContent} | Max Safe Buy: ${document.getElementById('mfb-b').textContent}\n${location.href}`;
      navigator.clipboard?.writeText(summary).then(() => {
        const b = e.currentTarget; b.textContent = 'Copied ✓'; setTimeout(() => { b.textContent = 'Copy Margin Summary'; }, 1600);
      });
    });
    document.getElementById('mfb-rescan').addEventListener('click', (e) => { e.stopPropagation(); userEdited = false; scan(); });
    document.getElementById('mfb-toggle').addEventListener('click', () => {
      box.classList.toggle('collapsed');
      document.getElementById('mfb-min').textContent = box.classList.contains('collapsed') ? '+' : '–';
    });
    return box;
  }

  function update() {
    const pEl = document.getElementById('mfb-p'), mEl = document.getElementById('mfb-m');
    if (!pEl || !mEl) return;
    const tmp = { ...cfg, targetMarginPct: Number(mEl.value || 0) };
    const r = calc(tmp, Number(pEl.value || 0));
    const fmt = (v) => `$${v.toFixed(2)}`;
    document.getElementById('mfb-f').textContent = `${fmt(r.fees)} (${r.plat})`;
    document.getElementById('mfb-s').textContent = fmt(tmp.prepCost + tmp.shipCost);
    document.getElementById('mfb-n').textContent = fmt(r.netBeforeBuy);
    document.getElementById('mfb-b').textContent = fmt(r.maxBuy);
  }

  function scan() {
    if (userEdited) return;
    const p = parsePrice();
    const pEl = document.getElementById('mfb-p'), mEl = document.getElementById('mfb-m'), nEl = document.getElementById('mfb-note');
    if (!pEl || !mEl || !nEl) return;
    mEl.value = String(cfg.targetMarginPct);
    if (p > 0) { pEl.value = String(p); nEl.textContent = 'Auto-detected listing price — verify shipping.'; }
    else nEl.textContent = 'Price not found — click ↻ or enter manually.';
    update();
  }

  function sync() {
    const box = document.getElementById('mts-flip-badge');
    if (!isListing()) { if (box) box.style.display = 'none'; lastUrl = location.href; return; }
    ensureBadge().style.display = 'block';
    if (location.href !== lastUrl) { lastUrl = location.href; userEdited = false; setTimeout(scan, 300); }
  }

  function start() {
    sync();
    setInterval(sync, 1000);
    if (typeof chrome !== 'undefined' && chrome.storage?.onChanged) {
      chrome.storage.onChanged.addListener((ch, area) => {
        if (area !== 'sync') return;
        for (const [k, v] of Object.entries(ch)) cfg[k] = v.newValue;
        update();
      });
    }
  }

  if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
    chrome.storage.sync.get(DEFAULTS, (s) => { cfg = { ...DEFAULTS, ...s }; start(); });
  } else start();
})();
