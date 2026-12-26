const DEFAULTS = { ebayFeePct: 13.25, ebayFeeFix: 0.30, jawaFeePct: 10.90, jawaFeeFix: 0.30, prepCost: 8.00, shipCost: 16.00, targetMarginPct: 20 };
const KEYS = Object.keys(DEFAULTS);
const $ = (id) => document.getElementById(id);
if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
  chrome.storage.sync.get(DEFAULTS, (cfg) => { KEYS.forEach((k) => { $(k).value = cfg[k]; }); });
}
$('save').addEventListener('click', () => {
  const out = {}; KEYS.forEach((k) => { out[k] = Number($(k).value || 0); });
  if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
    chrome.storage.sync.set(out, () => { $('msg').textContent = 'Saved! Open any eBay/Jawa listing.'; setTimeout(() => { $('msg').textContent = ''; }, 2400); });
  }
});
