// MechE & Robotics Web Calculator (exact Session 1B zero-macro formula core)
const STORE_LINKS = {
  gumroad: 'https://carmancorm.gumroad.com/l/jhegqr',
};
const G = 9.80665;
const MATERIALS = [
  { name: '6061-T6 Aluminum', E: 68900, sy: 276, rho: 2700 },
  { name: '7075-T6 Aluminum', E: 71700, sy: 503, rho: 2810 },
  { name: '1018 Mild Steel', E: 205000, sy: 370, rho: 7870 },
  { name: '304 Stainless Steel', E: 193000, sy: 215, rho: 8000 },
  { name: 'PLA (3D Print ~approx)', E: 2800, sy: 35, rho: 1240 },
  { name: 'PETG (3D Print ~approx)', E: 2100, sy: 32, rho: 1270 },
  { name: 'ABS (3D Print ~approx)', E: 2000, sy: 30, rho: 1040 },
  { name: 'PA6-CF (3D Print ~approx)', E: 5500, sy: 65, rho: 1180 },
  { name: 'Carbon Fiber Tube (quasi)', E: 70000, sy: 400, rho: 1600 },
];
const BOLTS = [
  ['M2', 2.0, 0.40, 2.07, 1.60, '2.2 / 2.4'],
  ['M2.5', 2.5, 0.45, 3.39, 2.05, '2.7 / 2.9'],
  ['M3', 3.0, 0.50, 5.03, 2.50, '3.2 / 3.4'],
  ['M4', 4.0, 0.70, 8.78, 3.30, '4.3 / 4.5'],
  ['M5', 5.0, 0.80, 14.20, 4.20, '5.3 / 5.5'],
  ['M6', 6.0, 1.00, 20.10, 5.00, '6.4 / 6.6'],
  ['M8', 8.0, 1.25, 36.60, 6.80, '8.4 / 9.0'],
  ['M10', 10.0, 1.50, 58.00, 8.50, '10.5 / 11.0'],
  ['M12', 12.0, 1.75, 84.30, 10.20, '13.0 / 13.5'],
];
let stack = [
  { name: 'Housing Pocket Internal Length', dir: 1, nom: 45.0, pt: 0.15, mt: 0.05 },
  { name: 'Left Bearing Outer Width (608)', dir: -1, nom: 7.0, pt: 0.0, mt: 0.12 },
  { name: 'Shaft Spacer Sleeve Length', dir: -1, nom: 29.8, pt: 0.08, mt: 0.08 },
  { name: 'Right Bearing Outer Width (608)', dir: -1, nom: 7.0, pt: 0.0, mt: 0.12 },
  { name: 'Wave Washer Preload Ring (Nom)', dir: -1, nom: 0.5, pt: 0.05, mt: 0.05 },
  { name: 'Retaining Ring Thickness (DIN 471)', dir: -1, nom: 0.4, pt: 0.03, mt: 0.03 },
];

const $ = (id) => document.getElementById(id);
const num = (id) => Number($(id).value || 0);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function normCdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804014327 * Math.exp(-0.5 * z * z);
  const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - p : p;
}
function matchBadge(jr) {
  if (jr <= 5) return ['OPTIMAL', 'b-ok'];
  if (jr <= 10) return ['OK', 'b-warn'];
  return ['HIGH', 'b-bad'];
}

function calcMotor() {
  const type = $('mType').value;
  const m = num('mMass'), mu = num('mMu'), r = num('mRad'), lead = num('mLead') / 1000;
  const v = num('mSpeed'), ta = Math.max(0.01, num('mAccel')), ang = num('mAngle') * Math.PI / 180;
  const eta = Math.max(0.05, num('mEff') / 100), N = Math.max(0.1, num('mN'));
  const Jm = Math.max(1e-9, num('mJm')), SF = num('mSF'), duty = num('mDuty') / 100;

  let tStat, wL, jL;
  if (type === 'Arm / Rotary') {
    tStat = m * G * r * Math.cos(ang); wL = v; jL = m * r * r;
  } else if (type === 'Lead Screw') {
    tStat = m * G * (Math.sin(ang) + mu * Math.cos(ang)) * (lead / (2 * Math.PI));
    wL = v * 2 * Math.PI / Math.max(1e-6, lead);
    jL = m * Math.pow(lead / (2 * Math.PI), 2);
  } else {
    tStat = m * G * (Math.sin(ang) + mu * Math.cos(ang)) * r; wL = v / Math.max(1e-6, r); jL = m * r * r;
  }
  const tAcc = jL * (wL / ta);
  const wM = wL * N;
  const rpm = wM * 60 / (2 * Math.PI);
  const jr = (jL / (N * N)) / Jm;
  const tPeak = SF * (((tStat + tAcc) / (N * eta)) + Jm * (wM / ta));
  const tCont = SF * ((tStat / (N * eta)) * Math.sqrt(duty));
  const pPeak = tPeak * wM;
  const [lbl, cls] = matchBadge(jr);

  $('mPeak').textContent = `${tPeak.toFixed(3)} N·m`;
  $('mPeakOz').textContent = `${(tPeak * 141.611932).toFixed(1)} oz·in`;
  $('mRpm').textContent = `${Math.round(rpm).toLocaleString()} RPM`;
  $('mCont').textContent = `${tCont.toFixed(3)} N·m RMS`;
  $('mPow').textContent = `${pPeak.toFixed(1)} W`;
  $('mHp').textContent = `${(pPeak / 745.69987).toFixed(3)} hp`;
  $('mJrat').textContent = `${jr.toFixed(1)}×`;
  $('mBadge').innerHTML = `<span class="badge ${cls}">${lbl}</span>`;

  const ratios = [1, 3, 5, 10, 15, 20, 30, 50, 100];
  $('mSweep').innerHTML = ratios.map((nr) => {
    const wm = wL * nr, rn = wm * 60 / (2 * Math.PI);
    const jn = (jL / (nr * nr)) / Jm;
    const tp = SF * (((tStat + tAcc) / (nr * eta)) + Jm * (wm / ta));
    const [bl, bc] = matchBadge(jn);
    return `<tr><td>${nr}:1</td><td>${Math.round(rn).toLocaleString()}</td><td>${tp.toFixed(3)}</td><td>${(tp * 141.612).toFixed(1)}</td><td>${jn.toFixed(1)}</td><td>${(tp * wm).toFixed(1)}W</td><td><span class="badge ${bc}">${bl}</span></td></tr>`;
  }).join('');
}

function renderStackInputs() {
  $('tRows').innerHTML = stack.map((row, i) => `
    <tr>
      <td><input aria-label="Feature name" data-i="${i}" data-k="name" value="${esc(row.name)}"/></td>
      <td><select aria-label="Direction" data-i="${i}" data-k="dir"><option value="1" ${row.dir === 1 ? 'selected' : ''}>+1</option><option value="-1" ${row.dir === -1 ? 'selected' : ''}>-1</option></select></td>
      <td><input aria-label="Nominal mm" data-i="${i}" data-k="nom" type="number" step="0.01" value="${Number(row.nom)}"/></td>
      <td><input aria-label="Plus tolerance mm" data-i="${i}" data-k="pt" type="number" step="0.01" value="${Number(row.pt)}"/></td>
      <td><input aria-label="Minus tolerance magnitude mm" data-i="${i}" data-k="mt" type="number" step="0.01" value="${Number(row.mt)}"/></td>
      <td id="tm${i}">0</td><td id="tt${i}">0</td>
      <td><button type="button" class="del-btn" aria-label="Remove dimension row" data-del="${i}">×</button></td>
    </tr>`).join('');
  $('tRows').querySelectorAll('input,select').forEach((el) => el.addEventListener('input', (e) => {
    const i = Number(e.target.dataset.i), k = e.target.dataset.k;
    stack[i][k] = k === 'name' ? e.target.value : Number(e.target.value || 0);
    calcTol();
  }));
  $('tRows').querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', (e) => {
    stack.splice(Number(e.target.dataset.del), 1); renderStackInputs(); calcTol();
  }));
}

function calcTol() {
  let nomG = 0, meanG = 0, wc = 0, vSum = 0;
  stack.forEach((r, i) => {
    const mean = r.nom + (r.pt - r.mt) / 2;
    const t = (r.pt + r.mt) / 2;
    nomG += r.dir * r.nom;
    meanG += r.dir * mean;
    wc += t; vSum += t * t;
    if ($('tm' + i)) $('tm' + i).textContent = mean.toFixed(3);
    if ($('tt' + i)) $('tt' + i).textContent = `±${t.toFixed(3)}`;
  });
  const rss = Math.sqrt(vSum), sig = rss / 3;
  const lsl = num('tLSL'), usl = num('tUSL');
  const yld = usl < lsl ? 0 : (sig > 0 ? Math.max(0, Math.min(100, (normCdf((usl - meanG) / sig) - normCdf((lsl - meanG) / sig)) * 100)) : ((meanG >= lsl && meanG <= usl) ? 100 : 0));
  const wcMin = meanG - wc, wcMax = meanG + wc, rssMin = meanG - rss, rssMax = meanG + rss;
  const status = usl < lsl ? ['LSL > USL', 'b-bad'] : ((wcMin >= lsl && wcMax <= usl) ? ['PASS WC', 'b-ok'] : ((rssMin >= lsl && rssMax <= usl) ? ['PASS RSS', 'b-warn'] : ['OUT OF SPEC', 'b-bad']));
  $('tMean').textContent = `${meanG.toFixed(3)} mm`;
  $('tNom').textContent = `Nom ${nomG.toFixed(3)} mm`;
  $('tWC').textContent = `${wcMin.toFixed(3)} to ${wcMax.toFixed(3)}`;
  $('tWCTol').textContent = `±${wc.toFixed(3)} mm`;
  $('tRSS').textContent = `${rssMin.toFixed(3)} to ${rssMax.toFixed(3)}`;
  $('tRSSTol').textContent = `±${rss.toFixed(3)} mm`;
  $('tYield').textContent = `${yld.toFixed(2)}%`;
  $('tStatus').innerHTML = `<span class="badge ${status[1]}">${status[0]}</span>`;
}

function calcBeam() {
  const mat = MATERIALS[Number($('bMat').value)] || MATERIALS[0];
  const prof = $('bProf').value, lc = $('bCase').value;
  const L = num('bL'), F = num('bF'), req = num('bReq'), b = num('bW'), h = num('bH'), t = num('bT'), D = num('bD');
  let I, A, c;
  if (prof === 'Solid Rect') { I = b * h ** 3 / 12; A = b * h; c = h / 2; }
  else if (prof === 'Hollow Rect') { const bi = Math.max(0, b - 2 * t), hi = Math.max(0, h - 2 * t); I = (b * h ** 3 - bi * hi ** 3) / 12; A = b * h - bi * hi; c = h / 2; }
  else if (prof === 'Solid Rod') { I = Math.PI * D ** 4 / 64; A = Math.PI * D ** 2 / 4; c = D / 2; }
  else { const di = Math.max(0, D - 2 * t); I = Math.PI * (D ** 4 - di ** 4) / 64; A = Math.PI * (D ** 2 - di ** 2) / 4; c = D / 2; }
  const M = lc.startsWith('Cantilever') ? F * L : F * L / 4;
  const sig = I > 0 ? M * c / I : 0;
  const sf = sig > 0 ? mat.sy / sig : 0;
  const def = I > 0 ? (lc.startsWith('Cantilever') ? F * L ** 3 / (3 * mat.E * I) : F * L ** 3 / (48 * mat.E * I)) : 0;
  const massG = A * L * 1e-9 * mat.rho * 1000;
  $('bSig').textContent = `${sig.toFixed(2)} MPa`;
  $('bYield').textContent = `σy ${mat.sy} MPa`;
  $('bSF').textContent = `${sf.toFixed(2)}×`;
  $('bStatus').innerHTML = `<span class="badge ${sf >= req ? 'b-ok' : 'b-bad'}">${sf >= req ? 'PASS' : 'FAIL'}</span>`;
  $('bDef').textContent = `${def.toFixed(3)} mm`;
  $('bDefIn').textContent = `${(def / 25.4).toFixed(4)} in`;
  $('bMass').textContent = `${massG.toFixed(1)} g`;
  $('bStiff').textContent = def > 0 ? `L/δ = ${Math.round(L / def)}` : '—';
}

function calcBolts() {
  const sp = num('fProof'), pre = num('fPre') / 100, K = num('fK');
  $('fRows').innerHTML = BOLTS.map(([sz, d, p, as, tap, clr]) => {
    const fc = pre * sp * as;
    const tNm = K * fc * (d / 1000);
    return `<tr><td><strong>${sz}</strong></td><td>${p.toFixed(2)}</td><td>${as.toFixed(2)}</td><td>${tap.toFixed(2)}</td><td>${clr}</td><td>${Math.round(fc).toLocaleString()}</td><td><strong>${tNm.toFixed(2)}</strong></td><td>${(tNm * 8.8507458).toFixed(2)}</td></tr>`;
  }).join('');
}

$('bMat').innerHTML = MATERIALS.map((m, i) => `<option value="${i}">${m.name}</option>`).join('');
$('gumroadLink').href = STORE_LINKS.gumroad;
document.querySelectorAll('.tab').forEach((btn) => btn.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach((el) => { el.classList.remove('active'); el.setAttribute('aria-selected', 'false'); });
  document.querySelectorAll('.tab-pane').forEach((el) => el.classList.remove('active'));
  btn.classList.add('active');
  btn.setAttribute('aria-selected', 'true');
  $('tab-' + btn.dataset.tab).classList.add('active');
}));
$('tAdd').addEventListener('click', () => { stack.push({ name: 'New Feature', dir: -1, nom: 1.0, pt: 0.05, mt: 0.05 }); renderStackInputs(); calcTol(); });
document.querySelectorAll('#tab-motor input,#tab-motor select').forEach((el) => el.addEventListener('input', calcMotor));
document.querySelectorAll('#tLSL,#tUSL').forEach((el) => el.addEventListener('input', calcTol));
document.querySelectorAll('#tab-beam input,#tab-beam select').forEach((el) => el.addEventListener('input', calcBeam));
document.querySelectorAll('#tab-bolt input').forEach((el) => el.addEventListener('input', calcBolts));
$('btnPrint').addEventListener('click', () => window.print());

renderStackInputs(); calcMotor(); calcTol(); calcBeam(); calcBolts();
