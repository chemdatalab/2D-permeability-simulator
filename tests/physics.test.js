/**
 * tests/physics.test.js
 * Automated headless test suite for 2D Membrane Permeability Simulator.
 * Uses Node.js built-in test runner (node:test) with zero external dependencies.
 *
 * Run with: node --test tests/physics.test.js (or: npm test)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { PhysicsEngine } from '../js/physics.js';
import { LAB_SCENARIOS, LIPID_PRESETS, SPEED_PRESETS, VALID_METRIC_KEYS } from '../js/presets.js';
import { TRANSLATIONS, HELP_TOPICS } from '../js/i18n.js';

function totalMass(freeArr, precipArr = null) {
  let sum = 0;
  for (let i = 0; i < freeArr.length; i++) {
    sum += freeArr[i] + (precipArr ? precipArr[i] : 0);
  }
  return sum;
}

function measureConstantBoundary(K, lipidPreset = 'popc', thicknessNm = null) {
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

  const m = sim.getCalculatedMetrics().soluteA;
  const P_ana = m.P_val;
  const tau_ana = m.lagTimeSec;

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

  return {
    P_ana,
    P_num: prevJ,
    tau_ana,
    tau_num: sim.time - Q / Math.max(1e-24, prevJ)
  };
}

test('1. Grid initialization and membrane slab geometry', () => {
  const engine = new PhysicsEngine(160, 50);
  assert.equal(engine.nx, 160);
  assert.equal(engine.ny, 50);
  assert.ok(engine.memStart > 0 && engine.memEnd > engine.memStart, 'Membrane boundaries must be ordered and interior');
  const nMem = engine.memEnd - engine.memStart;
  assert.ok(Math.abs(engine.dxCm * nMem - engine.params.thicknessNm * 1e-7) < 1e-15, 'dxCm * N_mem must equal physical thickness');
});

test('2. Molecular hydrodynamics & Perrin ellipsoid shape factors (sphere, disc, rod)', () => {
  const engine = new PhysicsEngine(160, 50);
  const sphereSpec = { mwDa: 206, soluteShape: 'sphere', aspectRatio: 1.0, hydration: 0.0 };
  const discSpec = { mwDa: 206, soluteShape: 'disc', aspectRatio: 2.4, hydration: 0.0 };
  const rodSpec = { mwDa: 206, soluteShape: 'rod', aspectRatio: 3.0, hydration: 0.0 };

  const fSphere = engine.getPerrinShapeFactor('sphere', 1.0);
  const fDisc = engine.getPerrinShapeFactor('disc', 2.4);
  const fRod = engine.getPerrinShapeFactor('rod', 3.0);

  assert.equal(fSphere, 1.0);
  assert.ok(fDisc > 1.05 && fDisc < 1.10, `Expected oblate disc f_shape ~1.067, got ${fDisc}`);
  assert.ok(fRod > 1.10 && fRod < 1.13, `Expected prolate rod f_shape ~1.113, got ${fRod}`);

  const rSphere = engine.computeHydrodynamicRadius(sphereSpec);
  const rDisc = engine.computeHydrodynamicRadius(discSpec);
  const rRod = engine.computeHydrodynamicRadius(rodSpec);

  assert.ok(rSphere > 0.35 && rSphere < 0.45, `Unexpected spherical radius: ${rSphere}`);
  assert.ok(rDisc > rSphere, `Disc radius (${rDisc}) must exceed sphere radius (${rSphere})`);
  assert.ok(rRod > rSphere, `Rod radius (${rRod}) must exceed sphere radius (${rSphere})`);
});

test('3. Arrhenius temperature scaling is 1.0 at 25°C and strictly increasing with T', () => {
  const engine = new PhysicsEngine(160, 50);
  engine.params.tempC = 25.0;
  const f25 = engine.getTemperatureFactor();
  engine.params.tempC = 37.0;
  const f37 = engine.getTemperatureFactor();
  engine.params.tempC = 45.0;
  const f45 = engine.getTemperatureFactor();

  assert.ok(Math.abs(f25 - 1.0) < 1e-6);
  assert.ok(f37 > f25 && f37 > 1.30 && f37 < 1.36, `Unexpected 37°C factor: ${f37}`);
  assert.ok(f45 > f37);
});

test('4. Strict mass conservation in closed domain (Infinite Dilution)', () => {
  const sim = new PhysicsEngine(80, 20);
  sim.params.regime = 'infinite_dilution';
  sim.params.speedMultiplier = 1e-3;
  sim.resetFields();

  const initialMassA = totalMass(sim.C_A);
  const initialMassB = totalMass(sim.C_B);

  for (let s = 0; s < 30; s++) {
    sim.step(1 / 30);
  }

  const finalMassA = totalMass(sim.C_A);
  const finalMassB = totalMass(sim.C_B);

  const deltaA = Math.abs(finalMassA - initialMassA) / initialMassA * 100;
  const deltaB = Math.abs(finalMassB - initialMassB) / initialMassB * 100;

  assert.ok(deltaA < 0.001, `Solute A mass diverged by ${deltaA.toFixed(6)}%`);
  assert.ok(deltaB < 0.001, `Solute B mass diverged by ${deltaB.toFixed(6)}%`);
});

test('5. Partition jump condition, chemical potential, and log10(K0) / log10(D) vs log10(P_eff) separation', () => {
  const sim = new PhysicsEngine(80, 20);
  sim.params.regime = 'infinite_dilution';
  sim.resetFields();

  // Default Ibuprofen (acid, pKa 4.45, logP +3.50 -> K0 = 3162.28) at physiological pH 7.4 -> D(7.4) ≈ 3.54
  assert.ok(Math.abs(sim.params.soluteA.partitionK - 3162.28) < 1e-2);
  const ionA = sim.getSoluteIonizationState(sim.params.soluteA);
  const donorIdx = 5 * sim.nx + 5;
  assert.equal(sim.u_A[donorIdx], sim.C_A[donorIdx]);

  // Advance 50 us and check C_mem / u_mem === D(7.4) (symmetric pH -> kMem = f0 * K0 = D_donor)
  sim.advanceTo(5e-5);
  const memIdx = 10 * sim.nx + sim.memStart;
  assert.ok(sim.C_A[memIdx] > 0, 'Solute A should enter the membrane');
  assert.ok(Math.abs(sim.C_A[memIdx] / sim.u_A[memIdx] - ionA.D_donor) < 1e-9, 'C_mem / u_mem must equal D(pH)');

  const metrics = sim.getCalculatedMetrics();
  assert.ok(Math.abs(metrics.soluteA.logK_val - 3.50) < 1e-2, 'logK must equal intrinsic logP (+3.50)');
  assert.ok(Math.abs(metrics.soluteA.logD_val - Math.log10(ionA.D_donor)) < 1e-4, 'logD must equal log10(D(7.4))');
  assert.ok(metrics.soluteA.logD_val > 0 && metrics.soluteA.logD_val < 1.0, 'Ibuprofen logD(7.4) must be ~+0.55');
  assert.ok(metrics.soluteA.logP_val < 0, 'Effective permeability P_eff in cm/s must have negative log10(P_eff)');
  assert.ok(metrics.soluteB.logK_val < 0, 'Neutral Caffeine must have negative log10(K0) = -0.07');
});

test('6. Crystallization kinetics, cake fouling, and total mass conservation across regime switch', () => {
  const crystSim = new PhysicsEngine(80, 20);
  crystSim.applyScenario('lab_bcs2_cryst');

  const massBefore = totalMass(crystSim.C_A, crystSim.C_precip_A);
  const P0 = crystSim.getCalculatedMetrics().soluteA.P_val;

  crystSim.advanceTo(5e-4); // 500 us physical bilayer time

  const precipTotal = totalMass(crystSim.C_precip_A);
  const massAfter = totalMass(crystSim.C_A, crystSim.C_precip_A);
  const deltaPct = Math.abs(massAfter - massBefore) / massBefore * 100;

  assert.ok(precipTotal > 0, 'Supersaturated solute must precipitate');
  assert.ok(deltaPct < 0.001, `Total mass (free + precip) diverged by ${deltaPct.toFixed(6)}%`);

  const metricsAfter = crystSim.getCalculatedMetrics();
  assert.ok(metricsAfter.soluteA.P_val < P0 * 0.85, `Surface cake layer must significantly reduce P_eff (${metricsAfter.soluteA.P_val} vs ${P0})`);
  assert.ok(typeof metricsAfter.soluteA.lagTimePhys === 'string' && metricsAfter.soluteA.lagTimePhys.length > 0);

  // Switch back to infinite dilution: solid crystals redissolve conserving total mass
  crystSim.params.regime = 'infinite_dilution';
  crystSim.applyCrystallizationKinetics(0);
  assert.equal(totalMass(crystSim.C_precip_A), 0, 'Precipitate must redissolve in infinite dilution');
  const massAfterRedissolve = totalMass(crystSim.C_A);
  assert.ok(Math.abs(massAfterRedissolve - massBefore) / massBefore * 100 < 0.001);
});

test('7. Deterministic scenario switching has zero state leakage', () => {
  const sim = new PhysicsEngine(80, 20);
  sim.applyScenario('ordered_gel');
  assert.equal(sim.params.lipidPreset, 'dppc_gel');
  assert.equal(sim.params.order, 0.90);
  assert.equal(sim.params.tempC, 25.0);
  assert.equal(sim.params.thicknessNm, 4.8);

  sim.applyScenario('transmembrane_channel');
  assert.equal(sim.params.hasChannel, true);
  assert.equal(sim.params.lipidPreset, 'popc');
  assert.equal(sim.params.order, 0.60);

  sim.applyScenario('default');
  assert.equal(sim.params.hasChannel, false);
  assert.equal(sim.params.lipidPreset, 'popc');
  assert.equal(sim.params.order, 0.60);
  assert.equal(sim.params.fluidity, 0.55);
  assert.equal(sim.params.pHDonor, 7.4);
  assert.equal(sim.params.pHReceiver, 7.4);
  assert.equal(sim.params.soluteA.ionType, 'acid');
  assert.ok(Math.abs(sim.params.soluteA.partitionK - 3162.28) < 1e-2);

  for (const id of Object.keys(LAB_SCENARIOS)) {
    sim.applyScenario(id);
    assert.equal(sim.currentScenario, id);
    assert.equal(sim.time, 0);
  }
});

test('8. Persistent source uses own initialConc even when K_A === K_B', () => {
  const sim = new PhysicsEngine(60, 20);
  sim.params.regime = 'infinite_dilution';
  sim.params.soluteA.partitionK = 1.0;
  sim.params.soluteB.partitionK = 1.0;
  sim.params.soluteA.initialConc = 4.0;
  sim.params.soluteB.initialConc = 0.5;
  sim.resetFields();

  sim.paintSolute(10, 10, 1, 'source', 'A');
  sim.stepFixed(sim.fixedDt);

  const idx = 10 * sim.nx + 10;
  assert.ok(Math.abs(sim.u_A[idx] - 4.0) < 1e-9, `Solute A source should stay 4.0, got ${sim.u_A[idx]}`);
});

test('9. Aqueous pore channel increases effective permeability metrics & preserves 2D ADI mass conservation', () => {
  const sim = new PhysicsEngine(80, 20);
  sim.params.regime = 'infinite_dilution';
  sim.params.hasChannel = false;
  sim.resetFields();
  const pClosedB = sim.getCalculatedMetrics().soluteB.P_val;

  sim.params.hasChannel = true;
  sim.rebuildDiffusionMap();
  const pOpenB = sim.getCalculatedMetrics().soluteB.P_val;
  assert.ok(pOpenB > pClosedB * 10, `Expected aqueous pore to strongly boost hydrophilic P_eff (${pOpenB} vs ${pClosedB})`);

  const massBeforeA = totalMass(sim.C_A);
  const massBeforeB = totalMass(sim.C_B);
  for (let s = 0; s < 25; s++) sim.stepFixed(sim.fixedDt);
  const massAfterA = totalMass(sim.C_A);
  const massAfterB = totalMass(sim.C_B);

  const errA = Math.abs(massAfterA - massBeforeA) / massBeforeA * 100;
  const errB = Math.abs(massAfterB - massBeforeB) / massBeforeB * 100;
  assert.ok(errA < 0.001, `2D ADI pore mass A diverged by ${errA.toFixed(6)}%`);
  assert.ok(errB < 0.001, `2D ADI pore mass B diverged by ${errB.toFixed(6)}%`);
});

test('10. Frame-rate independent simulation clock and field state (60 Hz vs 120 Hz)', () => {
  const sim60 = new PhysicsEngine(80, 20);
  const sim120 = new PhysicsEngine(80, 20);
  sim60.params.speedMultiplier = 1e-4;
  sim120.params.speedMultiplier = 1e-4;

  for (let i = 0; i < 60; i++) sim60.step(1 / 60);
  for (let i = 0; i < 120; i++) sim120.step(1 / 120);

  assert.ok(Math.abs(sim60.time - sim120.time) < 1e-12, `60Hz (${sim60.time}) and 120Hz (${sim120.time}) clocks must match`);
  assert.ok(Math.abs(sim60.time - 1e-4) <= sim60.fixedDt, `Clock should advance ~100 us, got ${sim60.time}`);

  const cRec60 = sim60.fluxHistory[sim60.fluxHistory.length - 1].concA;
  const cRec120 = sim120.fluxHistory[sim120.fluxHistory.length - 1].concA;
  assert.ok(Math.abs(cRec60 - cRec120) < 1e-12, `60Hz (${cRec60}) and 120Hz (${cRec120}) states must be identical`);
});

test('11. Pure computePhysicalDiffusivities does not mutate soluteSpec', () => {
  const sim = new PhysicsEngine(60, 20);
  const spec = { ...sim.params.soluteA, radiusNm: 0.99, manualRadiusOverride: false };
  const result = sim.computePhysicalDiffusivities(spec);
  assert.equal(spec.radiusNm, 0.99, 'computePhysicalDiffusivities must not mutate input soluteSpec');
  assert.ok(result.rh > 0.40 && result.rh < 0.46);
});

test('12. EN and CZ translation dictionaries & help topics have full key parity', () => {
  const enKeys = Object.keys(TRANSLATIONS.en).sort();
  const czKeys = Object.keys(TRANSLATIONS.cz).sort();
  assert.deepEqual(czKeys, enKeys, 'EN and CZ translation dictionaries must have identical keys');

  for (const [topicId, topic] of Object.entries(HELP_TOPICS)) {
    assert.ok(topic.en && topic.en.title && topic.en.body && topic.en.impact, `Missing EN help for ${topicId}`);
    assert.ok(topic.cz && topic.cz.title && topic.cz.body && topic.cz.impact, `Missing CZ help for ${topicId}`);
  }
});

test('13. Overton permeability scaling: K=0.5 -> 8.0 increases steady-state flux by 16x (< 2% error)', () => {
  const results = {};
  for (const K of [0.15, 0.5, 1.0, 3.05, 8.0, 15.0]) {
    const r = measureConstantBoundary(K, 'popc');
    results[K] = r;
    const relErrP = Math.abs(r.P_num - r.P_ana) / r.P_ana * 100;
    assert.ok(relErrP < 2.0, `K=${K}: P_num=${r.P_num} diverged from Overton P=${r.P_ana} by ${relErrP.toFixed(3)}%`);
  }

  const ratio = results[8.0].P_num / results[0.5].P_num;
  assert.ok(Math.abs(ratio - 16.0) / 16.0 < 0.02, `Expected J(K=8)/J(K=0.5) = 16.0 +/- 2%, got ${ratio.toFixed(4)}`);
});

test('14. Crank bilayer lag time matches d^2/(6*D_mem) (< 3% error) across phases, thicknesses, and K', () => {
  const cases = [
    { K: 0.15, lipid: 'popc', d: 3.9 },
    { K: 3.05, lipid: 'popc', d: 3.9 },
    { K: 8.00, lipid: 'popc', d: 3.9 },
    { K: 3.05, lipid: 'popc', d: 2.5 },
    { K: 3.05, lipid: 'popc', d: 6.0 },
    { K: 3.05, lipid: 'dppc_gel', d: 4.8 }
  ];

  const popcLags = [];
  for (const c of cases) {
    const r = measureConstantBoundary(c.K, c.lipid, c.d);
    const relErrTau = Math.abs(r.tau_num - r.tau_ana) / r.tau_ana * 100;
    assert.ok(relErrTau < 3.0, `${c.lipid} d=${c.d}nm K=${c.K}: tau_num=${(r.tau_num * 1e6).toFixed(2)}us vs Crank ${(r.tau_ana * 1e6).toFixed(2)}us (${relErrTau.toFixed(2)}%)`);
    if (c.lipid === 'popc' && c.d === 3.9) popcLags.push(r.tau_num);
  }

  // Lag time must be independent of K (< 0.5% spread across K = 0.15, 3.05, 8.0)
  const spreadPct = (Math.max(...popcLags) - Math.min(...popcLags)) / popcLags[0] * 100;
  assert.ok(spreadPct < 0.5, `Crank lag time should be independent of K, got ${spreadPct.toFixed(3)}% spread`);
});

test('15. Closed-box PDE agrees with exact Crank/Carslaw-Jaeger analytical solution & lipophilic beats hydrophilic', () => {
  const sim = new PhysicsEngine(160, 20);
  sim.applyScenario('lab_popc_dilute');

  for (const tUs of [100, 200, 500, 1000]) {
    sim.advanceTo(tUs * 1e-6);
    const fh = sim.fluxHistory[sim.fluxHistory.length - 1];
    const anaA = sim.getAnalyticalReceiverAt('A', sim.time);
    const anaB = sim.getAnalyticalReceiverAt('B', sim.time);

    const errA = Math.abs(fh.concA - anaA.conc) / anaA.conc * 100;
    assert.ok(errA < 1.0, `At t=${tUs}us, Solute A num=${fh.concA} vs ana=${anaA.conc} (${errA.toFixed(2)}%)`);
    if (tUs >= 200) {
      const errB = Math.abs(fh.concB - anaB.conc) / anaB.conc * 100;
      assert.ok(errB < 1.0, `At t=${tUs}us, Solute B num=${fh.concB} vs ana=${anaB.conc} (${errB.toFixed(2)}%)`);
    }
    const minRatio = tUs <= 200 ? 3.0 : 1.4;
    assert.ok(fh.concA > fh.concB * minRatio, `Lipophilic Ibuprofen (${fh.concA}) must permeate faster than Caffeine (${fh.concB}) at t=${tUs}us (ratio >= ${minRatio}x)`);
  }
});

test('16. Playback speed invariance across all 5 rates (10 us/s to 100 ms/s) with crystallization & chi_AB', () => {
  const Ttarget = 3e-4;
  let refA = null;
  let refB = null;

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
    if (refA === null) {
      refA = fh.concA;
      refB = fh.concB;
    } else {
      const diffA = Math.abs(fh.concA - refA) / refA * 100;
      const diffB = Math.abs(fh.concB - refB) / refB * 100;
      assert.ok(diffA < 0.01, `Rate ${sp.label}: C_rec_A deviated by ${diffA.toFixed(6)}%`);
      assert.ok(diffB < 0.01, `Rate ${sp.label}: C_rec_B deviated by ${diffB.toFixed(6)}%`);
    }
  }
});

test('17. 2D aqueous channel mode resolves pore equilibration (< 1% dt convergence) and captures 2D overshoot', () => {
  const simAuto = new PhysicsEngine(120, 40);
  simAuto.applyScenario('transmembrane_channel');
  simAuto.params.regime = 'infinite_dilution';
  simAuto.params.interactAB = 0.0;
  simAuto.resetFields();

  assert.ok(simAuto.fixedDt <= 5e-8, `Expected fine pore fixedDt <= 50 ns, got ${simAuto.fixedDt}`);

  const simFine = new PhysicsEngine(120, 40);
  simFine.applyScenario('transmembrane_channel');
  simFine.params.regime = 'infinite_dilution';
  simFine.params.interactAB = 0.0;
  simFine.resetFields();

  const dtAuto = simAuto.fixedDt;
  const dtFine = dtAuto / 4.0;
  const targetT = 6e-6; // 6 us: past rapid 2D pore equilibration, capturing lipophilic overshoot

  while (simAuto.time + 0.5 * dtAuto < targetT) simAuto.stepFixed(dtAuto, true);
  while (simFine.time + 0.5 * dtFine < targetT) simFine.stepFixed(dtFine, true);

  const fhAuto = simAuto.fluxHistory[simAuto.fluxHistory.length - 1];
  const fhFine = simFine.fluxHistory[simFine.fluxHistory.length - 1];

  const errA = Math.abs(fhAuto.concA - fhFine.concA) / fhFine.concA * 100;
  const errB = Math.abs(fhAuto.concB - fhFine.concB) / fhFine.concB * 100;

  assert.ok(errA < 1.0, `Channel mode Solute A dt-convergence error ${errA.toFixed(2)}% exceeds 1%`);
  assert.ok(errB < 1.0, `Channel mode Solute B dt-convergence error ${errB.toFixed(2)}% exceeds 1%`);

  // Verify authentic two-timescale 2D overshoot: rapid aqueous equilibration exceeds final membrane-loaded C_eq
  const anaEq = simAuto.getAnalyticalReceiverAt('A', 1.0).cEq;
  assert.ok(fhAuto.concA > anaEq * 1.05, `Expected 2D pore overshoot (${fhAuto.concA}) above equilibrium C_eq (${anaEq})`);
});

test('18. Cross-solute interaction sign: chi > 0 repels A from high B, chi < 0 attracts A toward high B, conserving mass', () => {
  const runLocalizedB = (chi) => {
    const s = new PhysicsEngine(60, 10);
    s.params.regime = 'infinite_dilution';
    s.params.interactAB = chi;
    s.params.soluteA.partitionK = 1.0;
    s.params.soluteB.partitionK = 1.0;
    s.resetFields();

    for (let y = 0; y < s.ny; y++) {
      for (let x = 0; x < s.nx; x++) {
        const idx = y * s.nx + x;
        s.C_A[idx] = 1.0;
        s.u_A[idx] = 1.0;
        s.C_B[idx] = x >= s.nx / 2 ? 3.0 : 0.0;
        s.u_B[idx] = s.C_B[idx];
      }
    }
    s.rebuildDiffusionMap();
    const massBefore = totalMass(s.C_A);
    for (let k = 0; k < 5; k++) s.stepFixed(s.fixedDt);
    const massAfter = totalMass(s.C_A);
    const massErr = Math.abs(massAfter - massBefore) / massBefore * 100;

    let leftSum = 0, rightSum = 0;
    for (let x = 0; x < s.nx / 2; x++) leftSum += s.C_A[5 * s.nx + x];
    for (let x = s.nx / 2; x < s.nx; x++) rightSum += s.C_A[5 * s.nx + x];
    return { leftAvg: leftSum / (s.nx / 2), rightAvg: rightSum / (s.nx / 2), massErr };
  };

  const rep = runLocalizedB(1.0);
  assert.ok(rep.leftAvg > rep.rightAvg, `Positive chi must drive A away from high B (left=${rep.leftAvg}, right=${rep.rightAvg})`);
  assert.ok(rep.massErr < 0.001, `Mass diverged by ${rep.massErr}% for chi=+1`);

  const att = runLocalizedB(-1.0);
  assert.ok(att.rightAvg > att.leftAvg, `Negative chi must drive A toward high B (left=${att.leftAvg}, right=${att.rightAvg})`);
  assert.ok(att.massErr < 0.001, `Mass diverged by ${att.massErr}% for chi=-1`);

  // Also verify classroom Lab 4a (crowding) < Independent < Lab 4b (co-transport) ordering
  const measureLab = (scenarioId) => {
    const s = new PhysicsEngine(160, 10);
    s.applyScenario(scenarioId);
    if (scenarioId === 'lab_popc_dilute') {
      s.params.soluteA.initialConc = 2.0;
      s.params.soluteB.initialConc = 2.0;
      s.resetFields();
    }
    s.advanceTo(2e-4);
    return s.fluxHistory[s.fluxHistory.length - 1].concA;
  };

  const cCrowd = measureLab('lab_crowding');
  const cIndep = measureLab('lab_popc_dilute');
  const cCotrans = measureLab('lab_cotransport');
  assert.ok(cCrowd < cIndep && cIndep < cCotrans, `Expected Lab4a (${cCrowd}) < Indep (${cIndep}) < Lab4b (${cCotrans})`);
});

test('19. Extreme slider bounds stability, mass conservation, and sub-microsecond formatLagTime (ns)', () => {
  // 1. Unit checks for formatLagTime across ns, µs, ms, s, min
  const fmtSim = new PhysicsEngine(60, 10);
  assert.equal(fmtSim.formatLagTime(3.8e-7), '380 ns');
  assert.equal(fmtSim.formatLagTime(5e-10), '< 1 ns');
  assert.equal(fmtSim.formatLagTime(4.2e-6), '4.2 µs');
  assert.equal(fmtSim.formatLagTime(6.6e-5), '66 µs');
  assert.equal(fmtSim.formatLagTime(2.5e-3), '2.50 ms');
  assert.equal(fmtSim.formatLagTime(3.5), '3.50 s');
  assert.equal(fmtSim.formatLagTime(120), '2.0 min');

  const checkCorner = (label, configure, steps = 25) => {
    const s = new PhysicsEngine(80, 16);
    configure(s);
    s.resetFields();
    const massA0 = totalMass(s.C_A, s.C_precip_A);
    const massB0 = totalMass(s.C_B, s.C_precip_B);

    for (let k = 0; k < steps; k++) {
      s.stepFixed(s.fixedDt);
    }

    const arrays = [s.C_A, s.C_B, s.u_A, s.u_B, s.C_precip_A, s.C_precip_B];
    for (const arr of arrays) {
      for (let i = 0; i < arr.length; i++) {
        assert.ok(Number.isFinite(arr[i]), `${label}: non-finite value at index ${i}`);
        assert.ok(arr[i] >= -1e-12, `${label}: negative value ${arr[i]} at index ${i}`);
      }
    }

    const massA1 = totalMass(s.C_A, s.C_precip_A);
    const massB1 = totalMass(s.C_B, s.C_precip_B);
    const errA = Math.abs(massA1 - massA0) / Math.max(1e-12, massA0) * 100;
    const errB = Math.abs(massB1 - massB0) / Math.max(1e-12, massB0) * 100;
    assert.ok(errA < 0.01, `${label}: Solute A mass drift ${errA.toFixed(4)}%`);
    assert.ok(errB < 0.01, `${label}: Solute B mass drift ${errB.toFixed(4)}%`);

    const metrics = s.getCalculatedMetrics();
    assert.ok(Number.isFinite(metrics.soluteA.P_val) && metrics.soluteA.P_val > 0, `${label}: invalid P_val A`);
    assert.ok(Number.isFinite(metrics.soluteB.P_val) && metrics.soluteB.P_val > 0, `${label}: invalid P_val B`);
    assert.notEqual(metrics.soluteA.lagTimePhys, '0 µs', `${label}: sub-µs lag time should not round to 0 µs`);
    assert.notEqual(metrics.soluteB.lagTimePhys, '0 µs', `${label}: sub-µs lag time B should not round to 0 µs`);
    return metrics;
  };

  // Corner A: Cold, thick, rigid gel + low K + extreme crystallization & fouling + repulsion
  checkCorner('Cold-Thick-ExtremeCryst', (s) => {
    s.params.regime = 'crystallization';
    s.params.temperatureC = 4.0;
    s.params.thicknessNm = 10.0;
    s.params.orderParam = 0.95;
    s.params.fluidity = 0.05;
    s.params.interactAB = 1.0;
    s.params.hasChannel = false;
    Object.assign(s.params.soluteA, {
      initialConc: 5.0, cSat: 0.10, crystRate: 10.0, foulingFactor: 5.0,
      partitionK: 0.01, radiusNm: 2.50, shape: 'rod', aspectRatio: 5.0, hydration: 1.0
    });
    Object.assign(s.params.soluteB, {
      initialConc: 5.0, cSat: 0.10, crystRate: 10.0, foulingFactor: 5.0,
      partitionK: 0.01, radiusNm: 2.50, shape: 'disc', aspectRatio: 5.0, hydration: 1.0
    });
  });

  // Corner B: Hot, thin, fluid bilayer + high K + tiny fast solutes + strong attraction
  checkCorner('Hot-Thin-HighK', (s) => {
    s.params.regime = 'infinite_dilution';
    s.params.temperatureC = 50.0;
    s.params.thicknessNm = 2.0;
    s.params.orderParam = 0.10;
    s.params.fluidity = 1.00;
    s.params.interactAB = -1.0;
    s.params.hasChannel = false;
    Object.assign(s.params.soluteA, {
      initialConc: 5.0, partitionK: 5.0, radiusNm: 0.15, shape: 'sphere', aspectRatio: 1.0, hydration: 0.0
    });
    Object.assign(s.params.soluteB, {
      initialConc: 5.0, partitionK: 5.0, radiusNm: 0.15, shape: 'sphere', aspectRatio: 1.0, hydration: 0.0
    });
  });

  // Corner C: Hot, thin bilayer WITH 2D aqueous pore + extreme crystallization & fouling (produces sub-µs lag time)
  const poreMetrics = checkCorner('Hot-Thin-Pore-ExtremeCryst', (s) => {
    s.params.regime = 'crystallization';
    s.params.temperatureC = 50.0;
    s.params.thicknessNm = 2.0;
    s.params.orderParam = 0.10;
    s.params.fluidity = 1.00;
    s.params.interactAB = 1.0;
    s.params.hasChannel = true;
    Object.assign(s.params.soluteA, {
      initialConc: 5.0, cSat: 0.10, crystRate: 10.0, foulingFactor: 5.0,
      partitionK: 5.0, radiusNm: 0.15, shape: 'sphere', aspectRatio: 1.0, hydration: 0.0
    });
    Object.assign(s.params.soluteB, {
      initialConc: 5.0, cSat: 0.10, crystRate: 10.0, foulingFactor: 5.0,
      partitionK: 0.01, radiusNm: 0.15, shape: 'sphere', aspectRatio: 1.0, hydration: 0.0
    });
  });
  assert.ok(poreMetrics.soluteA.lagTimePhys.endsWith('ns'), `Expected ns lag time in thin hot pore, got ${poreMetrics.soluteA.lagTimePhys}`);
});

test('20. Henderson–Hasselbalch ionization identities (neutral, weak acid, weak base, zwitterion) and logD(pH)', () => {
  const sim = new PhysicsEngine(60, 10);

  // Neutral: always 1
  assert.equal(sim.computeNeutralFraction('neutral', 4.5, 2.0), 1.0);
  assert.equal(sim.computeNeutralFraction('neutral', 4.5, 11.0), 1.0);

  // Weak acid: f0 = 0.5 at pH = pKa; ~1 below; ~1/(1+10^(pH-pKa)) above
  assert.ok(Math.abs(sim.computeNeutralFraction('acid', 4.45, 4.45) - 0.5) < 1e-12);
  assert.ok(sim.computeNeutralFraction('acid', 4.45, 2.0) > 0.995);
  const fIbu74 = sim.computeNeutralFraction('acid', 4.45, 7.4);
  assert.ok(Math.abs(fIbu74 - 1 / (1 + Math.pow(10, 2.95))) < 1e-12);

  // Weak base: f0 = 0.5 at pH = pKa; ~1 above; ionized below
  assert.ok(Math.abs(sim.computeNeutralFraction('base', 7.9, 7.9) - 0.5) < 1e-12);
  assert.ok(sim.computeNeutralFraction('base', 7.9, 10.5) > 0.995);
  assert.ok(sim.computeNeutralFraction('base', 7.9, 2.0) < 1e-5);

  // Zwitterion (Cetirizine pKa1 = 2.9, pKa2 = 8.0, pI = 5.45): bell-shaped curve
  const fZwitLow = sim.computeNeutralFraction('zwitterion', 2.9, 1.5, 8.0);
  const fZwitPK1 = sim.computeNeutralFraction('zwitterion', 2.9, 2.9, 8.0);
  const fZwitPI  = sim.computeNeutralFraction('zwitterion', 2.9, 5.45, 8.0);
  const fZwitPK2 = sim.computeNeutralFraction('zwitterion', 2.9, 8.0, 8.0);
  const fZwitHi  = sim.computeNeutralFraction('zwitterion', 2.9, 10.5, 8.0);
  assert.ok(Math.abs(fZwitPK1 - 0.5) < 1e-4, `Expected f_iso ~0.5 at pKa1, got ${fZwitPK1}`);
  assert.ok(Math.abs(fZwitPK2 - 0.5) < 1e-4, `Expected f_iso ~0.5 at pKa2, got ${fZwitPK2}`);
  assert.ok(fZwitPI > 0.99 && fZwitPI > fZwitPK1 && fZwitPI > fZwitPK2, 'Zwitterion must peak at pI');
  assert.ok(fZwitLow < 0.05 && fZwitHi < 0.01, 'Zwitterion drops at acidic & basic extremes');
  assert.equal(sim.getDominantCharge('zwitterion', 2.9, 1.5, 8.0), '+');
  assert.equal(sim.getDominantCharge('zwitterion', 2.9, 5.45, 8.0), '±');
  assert.equal(sim.getDominantCharge('zwitterion', 2.9, 10.5, 8.0), '-');
});

test('21. Symmetric pH-dependent Overton permeability matches P_eff = f0(pH)*K0*D_mem/d (< 0.1% error) & pH-independent lag time', () => {
  const measureAtPH = (ionType, pKa, K0, pH) => {
    const sim = new PhysicsEngine(160, 10);
    sim.params.regime = 'infinite_dilution';
    sim.params.ionizationEnabled = true;
    sim.params.pHDonor = pH;
    sim.params.pHReceiver = pH;
    sim.params.interactAB = 0.0;
    sim.params.hasChannel = false;
    sim.params.soluteA.ionType = ionType;
    sim.params.soluteA.pKa = pKa;
    sim.params.soluteA.partitionK = K0;
    sim.params.soluteA.initialConc = 1.0;
    sim.resetFields();

    for (let y = 0; y < sim.ny; y++) {
      for (let x = 0; x < sim.memStart; x++) {
        const idx = y * sim.nx + x;
        sim.mask_A[idx] = 0; sim.u_A[idx] = 1.0; sim.C_A[idx] = 1.0;
      }
      for (let x = sim.memEnd; x < sim.nx; x++) {
        const idx = y * sim.nx + x;
        sim.mask_A[idx] = 1; sim.u_A[idx] = 0.0; sim.C_A[idx] = 0.0;
      }
    }
    const m = sim.getCalculatedMetrics().soluteA;
    const targetT = 8.0 * m.lagTimeSec;
    const dt = sim.fixedDt;
    let Q = 0, prevJ = 0;
    while (sim.time < targetT) {
      sim.stepFixed(dt, true);
      const J = sim.getMembraneExitFluxPhys('A');
      Q += 0.5 * (prevJ + J) * dt;
      prevJ = J;
    }
    return { P_ana: m.P_val, P_num: prevJ, tau_ana: m.lagTimeSec, tau_num: sim.time - Q / Math.max(1e-24, prevJ) };
  };

  // Weak acid Ibuprofen at pH 7.4 vs pH 6.4 (10x higher f0 -> ~10x higher P_eff, identical tau_lag)
  const r74 = measureAtPH('acid', 4.45, 3162.28, 7.4);
  const r64 = measureAtPH('acid', 4.45, 3162.28, 6.4);
  const err74 = Math.abs(r74.P_num - r74.P_ana) / r74.P_ana * 100;
  const err64 = Math.abs(r64.P_num - r64.P_ana) / r64.P_ana * 100;
  assert.ok(err74 < 0.1, `Acid pH 7.4 P err ${err74.toFixed(3)}%`);
  assert.ok(err64 < 0.1, `Acid pH 6.4 P err ${err64.toFixed(3)}%`);
  assert.ok(Math.abs((r64.P_num / r74.P_num) - (r64.P_ana / r74.P_ana)) / (r64.P_ana / r74.P_ana) < 0.002);
  assert.ok(Math.abs(r64.tau_num - r74.tau_num) / r74.tau_num < 0.01, 'Bilayer lag time must remain independent of pH');
});

test('22. Asymmetric GI & lysosomal ion trapping matches exact analytical Sturm-Liouville (< 0.5%) & 2D pore collapses trapping', () => {
  // A. GI Ion Trapping: Ibuprofen (acid, pKa 4.45) Stomach pH 2.0 -> Blood pH 7.4
  const gi = new PhysicsEngine(160, 10);
  gi.applyScenario('lab_ion_trapping');
  const m0A = totalMass(gi.C_A);
  const m0B = totalMass(gi.C_B);
  gi.advanceTo(2e-3);
  const m1A = totalMass(gi.C_A);
  const m1B = totalMass(gi.C_B);
  const anaGI = gi.getAnalyticalReceiverAt('A', gi.time);
  const fhGI = gi.fluxHistory[gi.fluxHistory.length - 1];
  const profA = gi.getProfile1D('A');
  const uProfA = gi.getPotentialProfile1D('A');
  const ratioGI = profA[gi.nx - 5] / Math.max(1e-12, profA[5]);

  assert.ok(Math.abs(m1A - m0A) / m0A * 100 < 0.001, 'GI Ibuprofen mass conservation failed');
  assert.ok(Math.abs(m1B - m0B) / m0B * 100 < 0.001, 'GI Lidocaine mass conservation failed');
  assert.ok(Math.abs(fhGI.concA - anaGI.conc) / anaGI.conc * 100 < 0.5, `GI analytical mismatch: num=${fhGI.concA} vs ana=${anaGI.conc}`);
  assert.ok(ratioGI > 800 && ratioGI < 950, `Expected GI trap ratio ~889x, got ${ratioGI.toFixed(1)}x`);
  assert.ok(Math.abs(uProfA[5] - uProfA[gi.nx - 5]) / Math.max(1e-9, uProfA[5]) < 0.02, 'u_display must equilibrate flat across asymmetric pH');
  assert.ok(fhGI.concB < 1e-4, `Basic Lidocaine should be blocked in stomach pH 2.0, got ${fhGI.concB}`);

  // B. Lysosomal Trapping: Propranolol (base, pKa 9.45) Blood pH 7.4 -> Lysosome pH 5.0
  const lyso = new PhysicsEngine(160, 10);
  lyso.applyScenario('lab_lysosome_trapping');
  const lm0 = totalMass(lyso.C_A);
  lyso.advanceTo(3e-3);
  const lm1 = totalMass(lyso.C_A);
  const anaLyso = lyso.getAnalyticalReceiverAt('A', lyso.time);
  const fhLyso = lyso.fluxHistory[lyso.fluxHistory.length - 1];
  const lProf = lyso.getProfile1D('A');
  const ratioLyso = lProf[lyso.nx - 5] / Math.max(1e-12, lProf[5]);
  assert.ok(Math.abs(lm1 - lm0) / lm0 * 100 < 0.001, 'Lysosome mass conservation failed');
  assert.ok(Math.abs(fhLyso.concA - anaLyso.conc) / anaLyso.conc * 100 < 0.5, 'Lysosome analytical mismatch');
  assert.ok(ratioLyso > 230 && ratioLyso < 265, `Expected lysosomal trap ratio ~249x, got ${ratioLyso.toFixed(1)}x`);

  // C. Opening an aqueous 2D pore under asymmetric pH collapses ion trapping while conserving mass
  const pore = new PhysicsEngine(80, 20);
  pore.applyScenario('lab_lysosome_trapping');
  pore.params.hasChannel = true;
  pore.resetFields();
  const pm0 = totalMass(pore.C_A);
  pore.advanceTo(1e-4);
  const pm1 = totalMass(pore.C_A);
  const pProf = pore.getProfile1D('A');
  const ratioPore = pProf[pore.nx - 5] / Math.max(1e-12, pProf[5]);
  assert.ok(Math.abs(pm1 - pm0) / pm0 * 100 < 0.001, 'Asymmetric pH + 2D pore mass conservation failed');
  assert.ok(ratioPore > 0.85 && ratioPore < 1.25, `2D pore must collapse ion trapping toward ~1x, got ${ratioPore.toFixed(2)}x`);
});

test('23. Henderson–Hasselbalch solubility S(pH) precipitation/redissolution & extreme |pH - pKa| = 11 stability', () => {
  // A. Weak acid precipitation at acidic pH and live redissolution when raising pH to 7.4
  const sim = new PhysicsEngine(60, 10);
  sim.params.regime = 'crystallization';
  sim.params.ionizationEnabled = true;
  sim.params.pHDonor = 4.0;
  sim.params.pHReceiver = 4.0;
  sim.params.soluteA.ionType = 'acid';
  sim.params.soluteA.pKa = 4.5;
  sim.params.soluteA.partitionK = 3.0;
  sim.params.soluteA.initialConc = 3.0;
  sim.params.soluteA.solubilityLimit = 0.50; // S(4.0) = 0.66 mM << 3.0 mM -> precipitates!
  sim.params.soluteA.crystRate = 6.0;
  sim.params.soluteA.dissolRate = 8.0;
  sim.resetFields();

  const mass0 = totalMass(sim.C_A, sim.C_precip_A);
  sim.advanceTo(3e-4);
  const precipAcidic = totalMass(sim.C_precip_A);
  assert.ok(precipAcidic > 0, 'Weak acid must precipitate when C0 > S(pH=4.0)');

  // Raise pH to 7.4 -> S(7.4) = min(0.5 / 0.00126, 50) = 50 mM -> crystals redissolve!
  sim.params.pHDonor = 7.4;
  sim.params.pHReceiver = 7.4;
  sim.rebuildDiffusionMap();
  sim.updatePotentialFromConcentration();
  sim.advanceTo(1.5e-3);
  const precipBasic = totalMass(sim.C_precip_A);
  const mass1 = totalMass(sim.C_A, sim.C_precip_A);
  assert.ok(precipBasic < precipAcidic * 0.05, `Crystals must redissolve at pH 7.4 (${precipBasic} vs ${precipAcidic})`);
  assert.ok(Math.abs(mass1 - mass0) / mass0 * 100 < 0.001, 'Total mass must be conserved during pH-triggered redissolution');

  // B. Extreme |pH - pKa| = 11 stability check (no Float64 overflow / NaN)
  const ext = new PhysicsEngine(60, 10);
  ext.params.ionizationEnabled = true;
  ext.params.pHDonor = 1.0;
  ext.params.pHReceiver = 12.0;
  ext.params.soluteA.ionType = 'acid';
  ext.params.soluteA.pKa = 1.0;
  ext.params.soluteA.partitionK = 10000;
  ext.params.soluteB.ionType = 'zwitterion';
  ext.params.soluteB.pKa = 2.0;
  ext.params.soluteB.pKa2 = 11.0;
  ext.params.soluteB.partitionK = 0.01;
  ext.resetFields();
  const em0 = totalMass(ext.C_A);
  for (let i = 0; i < 30; i++) ext.stepFixed(ext.fixedDt);
  const em1 = totalMass(ext.C_A);
  assert.ok(Number.isFinite(em1) && Math.abs(em1 - em0) / em0 * 100 < 0.001, 'Extreme |pH - pKa| = 11 mass stability failed');
  for (let i = 0; i < ext.C_A.length; i++) {
    assert.ok(Number.isFinite(ext.C_A[i]) && ext.C_A[i] >= -1e-12);
    assert.ok(Number.isFinite(ext.C_B[i]) && ext.C_B[i] >= -1e-12);
  }
});

test('24. Every scenario defines valid focusMetrics, plain-language basicExplainKey, and watchTrendKey in EN & CZ', () => {
  const validKeys = new Set(VALID_METRIC_KEYS);
  for (const [id, sc] of Object.entries(LAB_SCENARIOS)) {
    assert.ok(Array.isArray(sc.focusMetrics) && sc.focusMetrics.length >= 2 && sc.focusMetrics.length <= 3,
      `Scenario ${id} must define 2-3 focusMetrics`);
    for (const mk of sc.focusMetrics) {
      assert.ok(validKeys.has(mk), `Scenario ${id} has invalid focusMetric key: ${mk}`);
    }
    assert.ok(sc.basicExplainKey && TRANSLATIONS.en[sc.basicExplainKey] && TRANSLATIONS.cz[sc.basicExplainKey],
      `Scenario ${id} missing EN/CZ basicExplainKey: ${sc.basicExplainKey}`);
    assert.ok(sc.watchTrendKey && TRANSLATIONS.en[sc.watchTrendKey] && TRANSLATIONS.cz[sc.watchTrendKey],
      `Scenario ${id} missing EN/CZ watchTrendKey: ${sc.watchTrendKey}`);
  }
});

test('25. K and D_mem are strictly decoupled, Caffeine (S0 = 110 mM) does not precipitate at 1 mM, and saturated crystals stay stable', () => {
  // (a) Changing partitionK across 5 orders of magnitude leaves D_mem and tau_lag strictly invariant
  const sim = new PhysicsEngine(160, 10);
  sim.params.soluteA.ionType = 'neutral';
  sim.params.soluteA.partitionK = 0.05;
  sim.rebuildDiffusionMap();
  const mLow = sim.getCalculatedMetrics().soluteA;
  sim.params.soluteA.partitionK = 5000;
  sim.rebuildDiffusionMap();
  const mHigh = sim.getCalculatedMetrics().soluteA;
  assert.equal(mHigh.dMemCm2s, mLow.dMemCm2s, 'D_mem must be independent of partitionK');
  assert.equal(mHigh.lagTimeSec, mLow.lagTimeSec, 'Crank tau_lag must be independent of partitionK');

  // (b) Default Ibuprofen vs Caffeine: D_mem values are within 10% (hydration/size only, no Affinity bias) and Caffeine never precipitates at 1 mM
  const def = new PhysicsEngine(160, 10);
  def.advanceTo(5e-4);
  const dm = def.getCalculatedMetrics();
  const dA = parseFloat(dm.soluteA.dMemCm2s);
  const dB = parseFloat(dm.soluteB.dMemCm2s);
  assert.ok(dA / dB < 1.10 && dB / dA < 1.10,
    `Caffeine D_mem (${dm.soluteB.dMemCm2s}) and Ibuprofen D_mem (${dm.soluteA.dMemCm2s}) should be within 10% without Affinity scaling`);
  assert.equal(dm.soluteB.precipPct, '0.0', 'Caffeine (S0=110 mM) must not precipitate at 1.0 mM');
  assert.equal(dm.soluteB.solubilityLimit, '110', 'Caffeine S_sat must display as 110 mM');

  // (c) Solid crystals in exact equilibrium with a saturated solution (C_free === S) must not dissolve
  const eq = new PhysicsEngine(40, 6);
  eq.params.regime = 'crystallization';
  eq.params.ionizationEnabled = false;
  eq.params.soluteA.partitionK = 1.0; // So satMem = S0 * K0 = 1.0 matches aqueous saturation across all regions
  eq.params.soluteA.solubilityLimit = 1.0;
  eq.params.soluteA.dissolRate = 10.0;
  eq.params.soluteA.foulingFactor = 0.0;
  eq.C_A.fill(1.0);
  eq.C_precip_A.fill(1.0);
  const precipBefore = totalMass(eq.C_precip_A);
  eq.applyCrystallizationKinetics(1e-4);
  const precipAfter = totalMass(eq.C_precip_A);
  assert.equal(precipAfter, precipBefore, 'Solid precipitate must remain stable when C_free === S(pH)');
});

