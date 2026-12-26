// Shared defaults & reverse-fee formula core (identical to Session 1A & 2A)
const DEFAULTS = {
  spoolPrice: 19.99,
  machHr: 0.36,
  failPct: 8,
  laborPack: 3.30,
  shipping: 4.75,
  feePct: 9.5,
  feeFix: 0.45,
  marginPct: 35,
};
const KEYS = Object.keys(DEFAULTS);
const $ = (id) => document.getElementById(id);

function calc(cfg, grams, hours) {
  const filCost = grams * (cfg.spoolPrice / 1000);
  const machCost = hours * cfg.machHr;
  const trueCost = (filCost + machCost) * (1 + cfg.failPct / 100) + cfg.laborPack + cfg.shipping;
  const fp = cfg.feePct / 100, m = cfg.marginPct / 100;
  const breakEven = (trueCost + cfg.feeFix) / Math.max(0.01, 1 - fp);
  const denom = 1 - fp - m;
  const exact = denom > 0 ? (trueCost + cfg.feeFix) / denom : Infinity;
  const rec = Number.isFinite(exact) ? Math.ceil(exact) - 0.01 : Infinity;
  const fees = Number.isFinite(rec) ? rec * fp + cfg.feeFix : NaN;
  const profit = Number.isFinite(rec) ? rec - fees - trueCost : NaN;
  return { trueCost, breakEven, rec, profit };
}

function readCfg() {
  const cfg = {};
  KEYS.forEach((k) => { cfg[k] = Number($(k).value || 0); });
  return cfg;
}

function renderQuick() {
  const r = calc(readCfg(), Number($('qGrams').value || 0), Number($('qHours').value || 0));
  const fmt = (n) => Number.isFinite(n) ? `$${n.toFixed(2)}` : 'N/A';
  $('qCost').textContent = fmt(r.trueCost);
  $('qEven').textContent = fmt(r.breakEven);
  $('qRec').textContent = fmt(r.rec);
  $('qProf').textContent = fmt(r.profit);
}

if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
  chrome.storage.sync.get(DEFAULTS, (cfg) => {
    KEYS.forEach((k) => { $(k).value = cfg[k]; });
    renderQuick();
  });
} else {
  renderQuick();
}

document.querySelectorAll('input').forEach((el) => el.addEventListener('input', renderQuick));
$('saveBtn').addEventListener('click', () => {
  const cfg = readCfg();
  if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
    chrome.storage.sync.set(cfg, () => {
      $('savedMsg').textContent = 'Saved! Open any MakerWorld/Printables model.';
      setTimeout(() => { $('savedMsg').textContent = ''; }, 2400);
    });
  }
});
