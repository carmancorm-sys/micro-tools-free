// 3D Print Cost, Bambu AMS Waste & Reverse-Fee Calculator (exact Session 1A formula core)
// Swap these URLs with your published Gumroad / Etsy links once live:
const STORE_LINKS = {
  gumroad: 'https://carmancorm.gumroad.com/l/kpyvlr',
};

const PRINTERS = [
  { name: 'Bambu Lab A1 Mini', price: 199, life: 3000, maint: 0.08, watts: 95, kwh: 0.16 },
  { name: 'Bambu Lab A1', price: 339, life: 3500, maint: 0.10, watts: 120, kwh: 0.16 },
  { name: 'Bambu Lab P1S (Combo)', price: 749, life: 4000, maint: 0.15, watts: 165, kwh: 0.16 },
  { name: 'Bambu Lab X1C (Combo)', price: 1199, life: 4500, maint: 0.18, watts: 175, kwh: 0.16 },
  { name: 'Bambu Lab H2D', price: 1899, life: 5000, maint: 0.25, watts: 240, kwh: 0.16 },
  { name: 'Prusa MK4S', price: 799, life: 5000, maint: 0.12, watts: 130, kwh: 0.16 },
  { name: 'Prusa Core One', price: 1199, life: 5000, maint: 0.15, watts: 160, kwh: 0.16 },
  { name: 'Creality K1C', price: 499, life: 3000, maint: 0.15, watts: 170, kwh: 0.16 },
];

const FILAMENTS = [
  { name: 'Bambu PLA Basic (Refill)', price: 19.99, ship: 0, weight: 1000 },
  { name: 'Bambu PLA Matte', price: 22.99, ship: 0, weight: 1000 },
  { name: 'Bambu PETG HF', price: 19.99, ship: 0, weight: 1000 },
  { name: 'Bambu ABS', price: 22.99, ship: 0, weight: 1000 },
  { name: 'Bambu ASA', price: 29.99, ship: 0, weight: 1000 },
  { name: 'Bambu TPU 95A HF', price: 41.99, ship: 0, weight: 1000 },
  { name: 'Bambu PA6-CF (500g)', price: 64.99, ship: 0, weight: 500 },
  { name: 'Generic PLA Bulk', price: 13.50, ship: 0, weight: 1000 },
  { name: 'Generic PETG Bulk', price: 14.99, ship: 0, weight: 1000 },
  { name: 'Silk PLA Specialty', price: 24.99, ship: 1.50, weight: 1000 },
];

const PLATFORMS = [
  { name: 'Etsy Standard US est. (9.5% + $0.45)*', pct: 0.095, fixed: 0.45 },
  { name: 'Etsy + Offsite Ads 12% US est. (21.5% + $0.45)*', pct: 0.215, fixed: 0.45 },
  { name: 'Etsy + Offsite Ads 15% US est. (24.5% + $0.45)*', pct: 0.245, fixed: 0.45 },
  { name: 'Gumroad Direct est. (12.9% + $0.80 incl. card)', pct: 0.129, fixed: 0.80 },
  { name: 'Lemon Squeezy US card base est. (5% + $0.50)*', pct: 0.05, fixed: 0.50 },
  { name: 'Local / Craft Fair Card est. (2.6% + $0.10)', pct: 0.026, fixed: 0.10 },
  { name: 'Wholesale / Cash (0%)', pct: 0.00, fixed: 0.00 },
];

const DEFAULTS = {
  partName: 'Multi-Color Gridfinity Organizer (4-Color AMS)',
  printer: 2, filament: 0, partG: 92, purgeG: 48, towerG: 18, supportG: 0,
  hours: 3.8, failPct: 6, laborMin: 6, laborRate: 20, hardware: 0.45,
  packaging: 0.85, shipActual: 4.75, targetMargin: 35, platform: 0, batchQty: 1,
};

const STORE_KEY = 'mts_3dprint_calc_v1';
const $ = (id) => document.getElementById(id);
const money = (n) => Number.isFinite(n) ? `$${n.toFixed(2)}` : 'N/A';

function fillSelect(el, items, idx) {
  el.innerHTML = items.map((it, i) => `<option value="${i}">${it.name}</option>`).join('');
  el.value = String(idx);
}

function readState() {
  const s = {};
  for (const k of Object.keys(DEFAULTS)) {
    const el = $(k);
    s[k] = el.type === 'text' ? el.value : Number(el.value || 0);
  }
  return s;
}

function applyState(s) {
  for (const k of Object.keys(DEFAULTS)) {
    $(k).value = s[k] !== undefined ? s[k] : DEFAULTS[k];
  }
}

function compute(s) {
  const pr = PRINTERS[s.printer] || PRINTERS[2];
  const fl = FILAMENTS[s.filament] || FILAMENTS[0];
  const pl = PLATFORMS[s.platform] || PLATFORMS[0];
  const machRate = (pr.price / pr.life) + ((pr.watts / 1000) * pr.kwh) + pr.maint;
  const filRate = (fl.price + fl.ship) / fl.weight;
  const totalG = s.partG + s.purgeG + s.towerG + s.supportG;
  const amsWasteG = s.purgeG + s.towerG;
  const amsPct = totalG > 0 ? (amsWasteG / totalG) : 0;
  const filCost = totalG * filRate;
  const machCost = s.hours * machRate;
  const failCost = (filCost + machCost) * (s.failPct / 100);
  const laborCost = (s.laborMin / 60) * s.laborRate;
  const hwPack = s.hardware + s.packaging;
  const trueCost = filCost + machCost + failCost + laborCost + hwPack + s.shipActual;

  const breakEven = (trueCost + pl.fixed) / (1 - pl.pct);
  const m = s.targetMargin / 100;
  const denom = 1 - pl.pct - m;
  const exactPrice = denom > 0 ? (trueCost + pl.fixed) / denom : Infinity;
  const recPrice = Number.isFinite(exactPrice) ? Math.ceil(exactPrice) - 0.01 : Infinity;
  const fees = Number.isFinite(recPrice) ? recPrice * pl.pct + pl.fixed : NaN;
  const netProfit = Number.isFinite(recPrice) ? recPrice - fees - trueCost : NaN;
  const netMargin = Number.isFinite(recPrice) && recPrice > 0 ? netProfit / recPrice : NaN;
  const profHr = s.hours > 0 ? netProfit / s.hours : NaN;

  const wDen = 1 - pl.pct - 0.15;
  const rDen = 1 - pl.pct - Math.min(0.65, m + 0.15);
  return {
    totalG, amsWasteG, amsPct, filCost, machRate, machCost, failCost, laborCost, hwPack,
    trueCost, pl, breakEven, exactPrice, recPrice, fees, netProfit, netMargin, profHr,
    wholesale: wDen > 0 ? (trueCost + pl.fixed) / wDen : Infinity,
    rush: rDen > 0 ? (trueCost + pl.fixed) / rDen : Infinity,
    batchRev: recPrice * Math.max(1, s.batchQty),
    batchProfit: netProfit * Math.max(1, s.batchQty),
    amsCost: amsWasteG * filRate,
  };
}

function render() {
  const s = readState();
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch {}
  const r = compute(s);

  $('kCost').textContent = money(r.trueCost);
  $('kEven').textContent = money(r.breakEven);
  $('kRec').textContent = money(r.recPrice);
  $('kProfit').textContent = money(r.netProfit);
  $('kMargin').textContent = Number.isFinite(r.netMargin) ? `${(r.netMargin * 100).toFixed(1)}% net margin` : 'Margin too high for fees';

  $('breakdownBody').innerHTML = [
    ['Total Filament (incl. AMS)', `${r.totalG.toFixed(1)} g (${(r.amsPct * 100).toFixed(1)}% AMS waste)`, r.amsPct >= 0.3 ? 'warn' : ''],
    ['Filament Material Cost', money(r.filCost), ''],
    ['AMS Waste Cost (purge + tower)', money(r.amsCost), r.amsCost > 0.5 ? 'warn' : ''],
    [`Machine Wear + Power ($${r.machRate.toFixed(2)}/hr)`, money(r.machCost), ''],
    ['Failure / Scrap Buffer', money(r.failCost), ''],
    ['Labor & Post-Processing', money(r.laborCost), ''],
    ['Hardware & Packaging', money(r.hwPack), ''],
    ['Shipping Included', money(s.shipActual), ''],
    ['TRUE LANDED COST', money(r.trueCost), 'hl'],
    [`Platform Fees (${(r.pl.pct * 100).toFixed(1)}% + ${money(r.pl.fixed)})`, money(r.fees), ''],
    ['Target-Margin Price (Est.)', money(r.exactPrice), ''],
  ].map(([k, v, cls]) => `<tr class="${cls}"><td>${k}</td><td>${v}</td></tr>`).join('');

  $('tWhole').textContent = money(r.wholesale);
  $('tRetail').textContent = money(r.recPrice);
  $('tRush').textContent = money(r.rush);
  $('bQtyLbl').textContent = String(Math.max(1, s.batchQty));
  $('bRev').textContent = money(r.batchRev);
  $('bProf').textContent = money(r.batchProfit);
  $('bProfHr').textContent = Number.isFinite(r.profHr) ? `${money(r.profHr)}/hr` : 'N/A';
}

fillSelect($('printer'), PRINTERS, DEFAULTS.printer);
fillSelect($('filament'), FILAMENTS, DEFAULTS.filament);
fillSelect($('platform'), PLATFORMS, DEFAULTS.platform);

try {
  const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
  if (saved) applyState(saved);
} catch {}

$('gumroadLink').href = STORE_LINKS.gumroad;
document.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', render));
$('btnReset').addEventListener('click', () => { applyState(DEFAULTS); render(); });
$('btnPrint').addEventListener('click', () => window.print());
render();
