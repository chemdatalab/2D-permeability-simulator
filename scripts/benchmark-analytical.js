/**
 * scripts/benchmark-analytical.js
 * Reproducible numerical-vs-analytical validation benchmark for 2D-Permeability-Simulator.
 *
 * Benchmarks:
 *   1. Overton's steady-state permeability P = K * D_mem / d across K in [0.15, 15.0]
 *      (including direct verification that K = 0.5 -> 8.0 increases flux by 16.0x).
 *   2. Crank's non-steady-state bilayer lag time tau_lag = d^2 / (6 * D_mem) across
 *      fluid POPC, rigid DPPC gel, thin (2.5 nm) and thick (6.0 nm) bilayers, and across K.
 *   3. Exact Crank / Carslaw-Jaeger Sturm-Liouville closed-box equilibration curve C_rec(t).
 *   4. Playback speed-rate invariance across 10 us/s to 100 ms/s (10,000x span).
 *
 * Run with: node scripts/benchmark-analytical.js (or: npm run benchmark)
 */

import { PhysicsEngine } from '../js/physics.js';
import { LIPID_PRESETS, SPEED_PRESETS } from '../js/presets.js';

function runConstantBoundaryBenchmark({ K = 3.05, lipidPreset = 'popc', thicknessNm = null }) {
  const sim = new PhysicsEngine(160, 10);
  sim.params.regime = 'infinite_dilution';
  sim.params.interactAB = 0.0;
  sim.params.hasChannel = false;

  const lp = LIPID_PRESETS[lipidPreset] || LIPID_PRESETS.popc;
  sim.params.lipidPreset = lipidPreset;
  sim.params.order = lp.order;
  sim.params.fluidity = lp.fluidity;
  sim.params.tempC = lp.tempC;
  sim.params.thicknessNm = thicknessNm !== null ? thicknessNm : lp.thicknessNm;

  sim.params.soluteA.ionType = 'neutral';
  sim.params.soluteA.partitionK = K;
  sim.params.soluteA.initialConc = 1.0;
  sim.resetFields();

  // Hold donor compartment (x < memStart) at u = 1.0 and receiver (x >= memEnd) at u = 0.0
  for (let y = 0; y < sim.ny; y++) {
    for (let x = 0; x < sim.memStart; x++) {
      const idx = y * sim.nx + x;
      sim.mask_A[idx] = 0;
      sim.u_A[idx] = 1.0;
      sim.C_A[idx] = 1.0;
    }
    for (let x = sim.memEnd; x < sim.nx; x++) {
      const idx = y * sim.nx + x;
      sim.mask_A[idx] = 1;
      sim.u_A[idx] = 0.0;
      sim.C_A[idx] = 0.0;
    }
  }

  const metrics = sim.getCalculatedMetrics().soluteA;
  const P_ana = metrics.P_val;
  const tau_ana = metrics.lagTimeSec;

  const targetT = 8.0 * tau_ana;
  const dt = sim.fixedDt;
  let Q = 0.0;
  let prevJ = 0.0;

  while (sim.time < targetT) {
    sim.stepFixed(dt, true);
    const J = sim.getMembraneExitFluxPhys('A');
    Q += 0.5 * (prevJ + J) * dt;
    prevJ = J;
  }

  const P_num = prevJ / 1.0;
  const tau_num = sim.time - Q / Math.max(1e-24, prevJ);
  const errP = ((P_num - P_ana) / P_ana) * 100.0;
  const errTau = ((tau_num - tau_ana) / tau_ana) * 100.0;

  return { K, lipidPreset, dNm: sim.params.thicknessNm, P_ana, P_num, errP, tau_ana, tau_num, errTau };
}

console.log('===========================================================================================');
console.log(' 2D-Permeability-Simulator — Analytical Verification Benchmark (Overton P & Crank tau_lag) ');
console.log('===========================================================================================\n');

console.log('1. OVERTON PERMEABILITY & K-INDEPENDENCE OF LAG TIME (POPC 3.9 nm, 37°C, Constant Boundary)');
console.log('-------------------------------------------------------------------------------------------');
console.log('   K   |   P_Overton (cm/s) |     P_num (cm/s) |  Err P  | tau_Crank (us) | tau_num (us) | Err tau');
console.log('-------------------------------------------------------------------------------------------');

const kResults = [];
for (const K of [0.15, 0.5, 1.0, 3.05, 8.0, 15.0]) {
  const r = runConstantBoundaryBenchmark({ K, lipidPreset: 'popc' });
  kResults.push(r);
  console.log(
    `${r.K.toFixed(2).padStart(6)} | ` +
    `${r.P_ana.toExponential(4).padStart(18)} | ` +
    `${r.P_num.toExponential(4).padStart(16)} | ` +
    `${(r.errP >= 0 ? '+' : '') + r.errP.toFixed(3)}%`.padStart(8) + ' | ' +
    `${(r.tau_ana * 1e6).toFixed(2).padStart(14)} | ` +
    `${(r.tau_num * 1e6).toFixed(2).padStart(12)} | ` +
    `${(r.errTau >= 0 ? '+' : '') + r.errTau.toFixed(2)}%`.padStart(7)
  );
}

const r05 = kResults.find(r => r.K === 0.5);
const r80 = kResults.find(r => r.K === 8.0);
console.log(`\n   Flux ratio J(K=8.0) / J(K=0.5) = ${(r80.P_num / r05.P_num).toFixed(4)}x  (Analytical Overton = 16.0000x)\n`);

console.log('2. CRANK LAG TIME ACROSS MEMBRANE PHASES & THICKNESSES (K = 3.05, Constant Boundary)');
console.log('-------------------------------------------------------------------------------------------');
console.log(' Membrane Case         | d (nm) |   P_Overton (cm/s) |  Err P  | tau_Crank (us) | tau_num (us) | Err tau');
console.log('-------------------------------------------------------------------------------------------');

const memCases = [
  { label: 'POPC Thin (2.5 nm)', lipidPreset: 'popc', thicknessNm: 2.5 },
  { label: 'POPC Fluid (3.9 nm)', lipidPreset: 'popc', thicknessNm: 3.9 },
  { label: 'POPC Thick (6.0 nm)', lipidPreset: 'popc', thicknessNm: 6.0 },
  { label: 'DPPC Gel (4.8 nm)', lipidPreset: 'dppc_gel', thicknessNm: 4.8 },
  { label: 'Sphingomyelin Raft', lipidPreset: 'sphingomyelin', thicknessNm: 6.0 }
];

for (const mc of memCases) {
  const r = runConstantBoundaryBenchmark({ K: 3.05, lipidPreset: mc.lipidPreset, thicknessNm: mc.thicknessNm });
  console.log(
    ` ${mc.label.padEnd(21)} | ` +
    `${r.dNm.toFixed(1).padStart(6)} | ` +
    `${r.P_ana.toExponential(4).padStart(18)} | ` +
    `${(r.errP >= 0 ? '+' : '') + r.errP.toFixed(3)}%`.padStart(8) + ' | ' +
    `${(r.tau_ana * 1e6).toFixed(2).padStart(14)} | ` +
    `${(r.tau_num * 1e6).toFixed(2).padStart(12)} | ` +
    `${(r.errTau >= 0 ? '+' : '') + r.errTau.toFixed(2)}%`.padStart(7)
  );
}

console.log('\n3. CLOSED-BOX NUMERICAL PDE VS. EXACT CRANK / CARSLAW-JAEGER SOLUTION (Lab 2a: POPC Dilute)');
console.log('-------------------------------------------------------------------------------------------');
console.log('  Time (us) | C_rec,A num | C_rec,A ana |  Err A  | C_rec,B num | C_rec,B ana |  Err B');
console.log('-------------------------------------------------------------------------------------------');

const closedSim = new PhysicsEngine(160, 20);
closedSim.applyScenario('lab_popc_dilute');
for (const tUs of [66, 100, 200, 500, 1000, 5000]) {
  closedSim.advanceTo(tUs * 1e-6);
  const fh = closedSim.fluxHistory[closedSim.fluxHistory.length - 1];
  const anaA = closedSim.getAnalyticalReceiverAt('A', closedSim.time);
  const anaB = closedSim.getAnalyticalReceiverAt('B', closedSim.time);
  const errA = ((fh.concA - anaA.conc) / Math.max(1e-9, anaA.conc)) * 100;
  const errB = ((fh.concB - anaB.conc) / Math.max(1e-9, anaB.conc)) * 100;
  console.log(
    `${(closedSim.time * 1e6).toFixed(1).padStart(11)} | ` +
    `${fh.concA.toFixed(5).padStart(11)} | ` +
    `${anaA.conc.toFixed(5).padStart(11)} | ` +
    `${(errA >= 0 ? '+' : '') + errA.toFixed(2)}%`.padStart(7) + ' | ' +
    `${fh.concB.toFixed(5).padStart(11)} | ` +
    `${anaB.conc.toFixed(5).padStart(11)} | ` +
    `${(errB >= 0 ? '+' : '') + errB.toFixed(2)}%`.padStart(7)
  );
}

console.log('\n4. PLAYBACK SPEED INVARIANCE AT T = 300 us (Crystallization + chi_AB = 0.25)');
console.log('-------------------------------------------------------------------------------------------');
console.log('   Rate      | Calls |   Sim t (us) |   C_rec,A (mM) | Rel Diff A |   C_rec,B (mM) | Rel Diff B');
console.log('-------------------------------------------------------------------------------------------');

const Ttarget = 3e-4;
let refA = null, refB = null;
for (const sp of SPEED_PRESETS) {
  const sim = new PhysicsEngine(160, 20);
  sim.params.regime = 'crystallization';
  sim.params.interactAB = 0.25;
  sim.params.speedMultiplier = sp.rate;
  sim.resetFields();

  const totalReal = Ttarget / sp.rate;
  const dtCall = Math.min(1 / 30, totalReal);
  const nCalls = Math.round(totalReal / dtCall);
  for (let i = 0; i < nCalls; i++) sim.step(dtCall);

  const fh = sim.fluxHistory[sim.fluxHistory.length - 1];
  if (refA === null) { refA = fh.concA; refB = fh.concB; }
  const dA = Math.abs(fh.concA - refA) / Math.max(1e-12, refA) * 100;
  const dB = Math.abs(fh.concB - refB) / Math.max(1e-12, refB) * 100;

  console.log(
    ` ${sp.label.padEnd(11)} | ` +
    `${String(nCalls).padStart(5)} | ` +
    `${(sim.time * 1e6).toFixed(2).padStart(12)} | ` +
    `${fh.concA.toExponential(5).padStart(14)} | ` +
    `${dA.toFixed(4)}%`.padStart(10) + ' | ' +
    `${fh.concB.toExponential(5).padStart(14)} | ` +
    `${dB.toFixed(4)}%`.padStart(10)
  );
}
console.log('-------------------------------------------------------------------------------------------');

console.log('\n5. HENDERSON-HASSELBALCH ION TRAPPING VS. EXACT ANALYTICAL SOLUTION (v1.5.0)');
console.log('-------------------------------------------------------------------------------------------');
console.log(' Scenario                     | Time (ms) | C_don (mM) | C_rec num | C_rec ana |  Err  | Trap C_R/C_D');
console.log('-------------------------------------------------------------------------------------------');

for (const [label, scId, tMs] of [
  ['GI Ibuprofen (pH 2.0 -> 7.4)', 'lab_ion_trapping', 2.0],
  ['Lysosome Propran. (7.4 -> 5)', 'lab_lysosome_trapping', 3.0]
]) {
  const s = new PhysicsEngine(160, 10);
  s.applyScenario(scId);
  s.advanceTo(tMs * 1e-3);
  const fh = s.fluxHistory[s.fluxHistory.length - 1];
  const ana = s.getAnalyticalReceiverAt('A', s.time);
  const prof = s.getProfile1D('A');
  const cDon = prof[5];
  const cRec = prof[s.nx - 5];
  const err = ((fh.concA - ana.conc) / Math.max(1e-9, ana.conc)) * 100;
  console.log(
    ` ${label.padEnd(28)} | ` +
    `${(s.time * 1e3).toFixed(2).padStart(9)} | ` +
    `${cDon.toFixed(4).padStart(10)} | ` +
    `${fh.concA.toFixed(5).padStart(9)} | ` +
    `${ana.conc.toFixed(5).padStart(9)} | ` +
    `${(err >= 0 ? '+' : '') + err.toFixed(2)}%`.padStart(6) + ' | ' +
    `${(cRec / Math.max(1e-9, cDon)).toFixed(1)}x`
  );
}
console.log('-------------------------------------------------------------------------------------------');
