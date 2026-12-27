// v1.0.4 — Smarter MakerWorld & Printables spec extraction + full SPA routing + a11y/clipboard guards!
// Ignores relative timestamps ("3h ago", "2d ago"), prioritizes print-profile/summary containers,
// detects async-loaded grams/print time, and supports manual re-scan.
(() => {
  if (window.__mtsCostBadgeLoaded) return;
  window.__mtsCostBadgeLoaded = true;

  const DEFAULTS = {
    spoolPrice: 19.99, machHr: 0.36, failPct: 8, laborPack: 3.30,
    shipping: 4.75, feePct: 9.5, feeFix: 0.45, marginPct: 35,
  };

  let activeCfg = { ...DEFAULTS };
  let lastUrl = '';
  let userEdited = false;
  let retries = 0;

  function isModelPage() {
    return /\/models?\/[^/?#]+/i.test(location.pathname);
  }

  function cleanText(el) {
    return (el?.innerText || '')
      .replace(/\u00a0/g, ' ')
      // Strip relative timestamps so "14h ago" or "2d ago" never masquerade as print time
      .replace(/\b\d+\s*(?:s|sec|secs|m|min|mins|h|hr|hrs|d|day|days|w|mo|y)\s+ago\b/gi, ' ');
  }

  function extractFromText(txt) {
    let grams = 0;
    let hours = 0;

    // 1. Prefer explicitly labeled filament weight ("Weight: 124 g", "Filament 82.5g")
    const labeledGram = txt.match(/(?:weight|filament|material|total)[^\d\n]{0,20}(\d{1,4}(?:\.\d{1,2})?)\s*g\b/i);
    if (labeledGram && Number(labeledGram[1]) >= 1 && Number(labeledGram[1]) <= 5000) {
      grams = Number(labeledGram[1]);
    } else {
      const gramMatches = [...txt.matchAll(/\b(\d{1,4}(?:\.\d{1,2})?)\s*g\b/gi)]
        .map((m) => Number(m[1]))
        .filter((v) => v >= 1 && v <= 5000);
      if (gramMatches.length) grams = gramMatches[0];
    }

    // 2. Match durations ("1d 2h 10m", "3h 25m", "2.5 hrs", "45 min")
    const dhm = txt.match(/\b(\d{1,2})\s*d(?:ays?)?\s*(\d{1,2})\s*h(?:ours?|rs?)?(?:\s*(\d{1,2})\s*m(?:in)?)?/i);
    const hm = txt.match(/\b(\d{1,3})\s*h(?:ours?|rs?)?\s*(\d{1,2})\s*m(?:in)?\b/i);
    const hOnly = txt.match(/\b(\d{1,3}(?:\.\d{1,2})?)\s*(?:h|hrs?|hours?)\b/i);
    const mOnly = txt.match(/\b(\d{1,3})\s*(?:min|mins)\b/i);

    if (dhm) {
      hours = Number(dhm[1]) * 24 + Number(dhm[2]) + (dhm[3] ? Number(dhm[3]) / 60 : 0);
    } else if (hm) {
      hours = Number(hm[1]) + Number(hm[2]) / 60;
    } else if (hOnly && Number(hOnly[1]) >= 0.1 && Number(hOnly[1]) <= 200) {
      hours = Number(hOnly[1]);
    } else if (mOnly && Number(mOnly[1]) >= 5 && Number(mOnly[1]) <= 600) {
      hours = Number(mOnly[1]) / 60;
    }

    return { grams, hours };
  }

  function parsePageStats() {
    try {
      // Check structured spec / print-profile containers before falling back to full body text
    const selectors = [
      '[data-testid*="weight"]',
      '[data-testid*="print-time"]',
      '[data-testid*="summary"]',
      '[class*="print-info"]',
      '[class*="printInfo"]',
      '[class*="profile-info"]',
      '[class*="profileInfo"]',
      '[class*="model-detail"]',
      '[class*="spec"]',
      'main',
    ];
    let grams = 0;
    let hours = 0;
    for (const sel of selectors) {
      const nodes = document.querySelectorAll(sel);
      for (const node of nodes) {
        const res = extractFromText(cleanText(node));
        if (!grams && res.grams > 0) grams = res.grams;
        if (!hours && res.hours > 0) hours = res.hours;
        if (grams > 0 && hours > 0) break;
      }
      if (grams > 0 && hours > 0) break;
    }
    if (!grams || !hours) {
      const bodyRes = extractFromText(cleanText(document.body));
      if (!grams && bodyRes.grams > 0) grams = bodyRes.grams;
      if (!hours && bodyRes.hours > 0) hours = bodyRes.hours;
    }

    const detected = grams > 0 && hours > 0;
    return {
      grams: grams > 0 ? Number(grams.toFixed(1)) : 0,
      hours: hours > 0 ? Number(hours.toFixed(2)) : 0,
      detected,
      partial: grams > 0 || hours > 0,
    };
    } catch {
      return { grams: 0, hours: 0, detected: false, partial: false };
    }
  }

  function calc(cfg, grams, hours) {
    const filCost = grams * (cfg.spoolPrice / 1000);
    const machCost = hours * cfg.machHr;
    const trueCost = (filCost + machCost) * (1 + cfg.failPct / 100) + cfg.laborPack + cfg.shipping;
    const fp = cfg.feePct / 100, m = cfg.marginPct / 100;
    const breakEven = (trueCost + cfg.feeFix) / Math.max(0.01, 1 - fp);
    const denom = 1 - fp - m;
    const exact = denom > 0 ? (trueCost + cfg.feeFix) / denom : Infinity;
    const rec = Number.isFinite(exact) ? Math.ceil(exact) - 0.01 : Infinity;
    const profit = Number.isFinite(rec) ? rec - (rec * fp + cfg.feeFix) - trueCost : NaN;
    return { trueCost, breakEven, rec, profit };
  }

  function ensureBadge() {
    let box = document.getElementById('mts-cost-badge');
    if (box) return box;
    box = document.createElement('div');
    box.id = 'mts-cost-badge';
    box.innerHTML = `
      <div class="mts-head" id="mts-toggle">
        <span>⚡ 3D Print Cost Est.</span>
        <div>
          <button type="button" class="mts-x" id="mts-rescan" title="Re-scan page" aria-label="Re-scan model page">↻</button>
          <button type="button" class="mts-x" id="mts-min" title="Collapse" aria-label="Collapse or expand badge">–</button>
        </div>
      </div>
      <div class="mts-body">
        <div class="mts-in">
          <label>Filament (g)<input id="mts-g" type="number" step="1" min="0" value="100" /></label>
          <label>Time (hrs)<input id="mts-h" type="number" step="0.1" min="0" value="3.0" /></label>
        </div>
        <div class="mts-row"><span>True Cost</span><strong id="mts-c">$0.00</strong></div>
        <div class="mts-row"><span>Break-Even</span><strong id="mts-e">$0.00</strong></div>
        <div class="mts-row mts-rec"><span>Rec. Price (.99)</span><span id="mts-r">$0.00</span></div>
        <div class="mts-row"><span>Est. Net Profit</span><strong id="mts-p">$0.00</strong></div>
        <button type="button" id="mts-copy" aria-label="Copy quote summary" style="width:100%;margin-top:7px;padding:5px;border:none;border-radius:6px;background:#14b8a6;color:#05221f;font-weight:800;font-size:11px;cursor:pointer">Copy Quote Summary</button>
        <div class="mts-note" id="mts-note">Scanning model page... (estimates only)</div>
      </div>`;
    document.body.appendChild(box);

    document.getElementById('mts-g').addEventListener('input', () => { userEdited = true; updateNumbers(); });
    document.getElementById('mts-h').addEventListener('input', () => { userEdited = true; updateNumbers(); });
    document.getElementById('mts-copy').addEventListener('click', (e) => {
      e.stopPropagation();
      const b = e.currentTarget;
      const summary = `3D Print Cost Est. (${document.getElementById('mts-g').value}g / ${document.getElementById('mts-h').value}h)\nEst. Cost: ${document.getElementById('mts-c').textContent} | Break-Even: ${document.getElementById('mts-e').textContent}\nRec. Price (.99): ${document.getElementById('mts-r').textContent} | Est. Net: ${document.getElementById('mts-p').textContent}\n${location.href}`;
      const done = (msg) => { b.textContent = msg; setTimeout(() => { b.textContent = 'Copy Quote Summary'; }, 1600); };
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(summary).then(() => done('Copied ✓')).catch(() => done('Copy blocked'));
      } else done('Copy unavailable');
    });
    document.getElementById('mts-rescan').addEventListener('click', (e) => {
      e.stopPropagation();
      userEdited = false;
      applyScan(true);
    });
    document.getElementById('mts-toggle').addEventListener('click', () => {
      box.classList.toggle('collapsed');
      document.getElementById('mts-min').textContent = box.classList.contains('collapsed') ? '+' : '–';
    });
    return box;
  }

  function updateNumbers() {
    const gEl = document.getElementById('mts-g');
    const hEl = document.getElementById('mts-h');
    if (!gEl || !hEl) return;
    const fmt = (n) => Number.isFinite(n) ? `$${n.toFixed(2)}` : 'N/A';
    const r = calc(activeCfg, Number(gEl.value || 0), Number(hEl.value || 0));
    document.getElementById('mts-c').textContent = fmt(r.trueCost);
    document.getElementById('mts-e').textContent = fmt(r.breakEven);
    document.getElementById('mts-r').textContent = fmt(r.rec);
    document.getElementById('mts-p').textContent = fmt(r.profit);
  }

  function applyScan(force = false) {
    if (userEdited && !force) return false;
    const parsed = parsePageStats();
    const gEl = document.getElementById('mts-g');
    const hEl = document.getElementById('mts-h');
    const nEl = document.getElementById('mts-note');
    if (!gEl || !hEl || !nEl) return false;

    if (parsed.grams > 0) gEl.value = String(parsed.grams);
    if (parsed.hours > 0) hEl.value = String(parsed.hours);
    if (parsed.detected) {
      nEl.textContent = 'Auto-detected — verify vs slicer & live fees (est. only).';
    } else if (parsed.partial) {
      nEl.textContent = 'Partial scan — click ↻ or enter slicer value (est. only).';
    } else {
      nEl.textContent = 'No specs visible yet — click ↻ or enter manually.';
    }
    updateNumbers();
    return parsed.detected;
  }

  function syncRoute() {
    const cur = location.href;
    const box = document.getElementById('mts-cost-badge');
    if (!isModelPage()) {
      if (box) box.style.display = 'none';
      lastUrl = cur;
      return;
    }
    ensureBadge().style.display = 'block';
    if (cur !== lastUrl) {
      lastUrl = cur;
      userEdited = false;
      retries = 0;
      document.getElementById('mts-note').textContent = 'New model detected — scanning...';
      setTimeout(() => applyScan(true), 250);
    } else if (!userEdited && retries < 12) {
      retries++;
      if (applyScan(false)) retries = 12;
    }
  }

  function start() {
    syncRoute();
    setInterval(syncRoute, 900);
    window.addEventListener('popstate', () => setTimeout(syncRoute, 150));
    if (typeof chrome !== 'undefined' && chrome.storage?.onChanged) {
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== 'sync') return;
        for (const [k, v] of Object.entries(changes)) activeCfg[k] = v.newValue;
        updateNumbers();
      });
    }
  }

  if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
    chrome.storage.sync.get(DEFAULTS, (cfg) => { activeCfg = { ...DEFAULTS, ...cfg }; start(); });
  } else {
    start();
  }
})();
