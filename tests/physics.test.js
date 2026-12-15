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
import { LAB_SCENARIOS } from '../js/presets.js';
import { TRANSLATIONS, HELP_TOPICS } from '../js/i18n.js';

function totalMass(freeArr, precipArr = null) {
  let sum = 0;
  for (let i = 0; i < freeArr.length; i++) {
    sum += freeArr[i] + (precipArr ? precipArr[i] : 0);
  }
  return sum;
}

test('1. Grid initialization and membrane slab geometry', () => {
  const engine = new PhysicsEngine(160, 50);
  assert.equal(engine.nx, 160);
  assert.equal(engine.ny, 50);
  assert.ok(engine.memStart > 0 && engine.memEnd > engine.memStart, 'Membrane boundaries must be ordered and interior');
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
  const sim = new PhysicsEngine(60, 20);
  sim.params.regime = 'infinite_dilution';
  sim.resetFields();

  const initialMassA = totalMass(sim.C_A);
  const initialMassB = totalMass(sim.C_B);

  for (let s = 0; s < 40; s++) {
    sim.step(1 / 30);
  }

  const finalMassA = totalMass(sim.C_A);
  const finalMassB = totalMass(sim.C_B);

  const deltaA = Math.abs(finalMassA - initialMassA) / initialMassA * 100;
  const deltaB = Math.abs(finalMassB - initialMassB) / initialMassB * 100;

  assert.ok(deltaA < 0.01, `Solute A mass diverged by ${deltaA.toFixed(6)}%`);
  assert.ok(deltaB < 0.01, `Solute B mass diverged by ${deltaB.toFixed(6)}%`);
});

test('5. Partition jump condition, chemical potential, and log10(K) vs log10(P_eff) separation', () => {
  const sim = new PhysicsEngine(60, 20);
  sim.params.regime = 'infinite_dilution';
  sim.resetFields();

  assert.equal(sim.params.soluteA.partitionK, 3.05);
  const donorIdx = 5 * sim.nx + 5;
  assert.equal(sim.u_A[donorIdx], sim.C_A[donorIdx]);

  // Step forward and check that inside the membrane C_A / u_A === K_A
  sim.step(0.1);
  const memIdx = 10 * sim.nx + sim.memStart;
  assert.ok(sim.C_A[memIdx] > 0, 'Solute A should enter the membrane');
  assert.ok(Math.abs(sim.C_A[memIdx] / sim.u_A[memIdx] - 3.05) < 1e-4, 'C_mem / u_mem must equal K');

  const metrics = sim.getCalculatedMetrics();
  assert.ok(Math.abs(metrics.soluteA.logK_val - Math.log10(3.05)) < 1e-4, 'logK must equal log10(K)');
  assert.ok(metrics.soluteA.logK_val > 0, 'Lipophilic Ibuprofen must have positive log10(K)');
  assert.ok(metrics.soluteA.logP_val < 0, 'Effective permeability P_eff in cm/s must have negative log10(P_eff)');
  assert.ok(metrics.soluteB.logK_val < 0, 'Hydrophilic Caffeine must have negative log10(K)');
});

test('6. Crystallization kinetics, cake fouling, and total mass conservation across regime switch', () => {
  const crystSim = new PhysicsEngine(80, 30);
  crystSim.params.regime = 'crystallization';
  crystSim.params.soluteA.initialConc = 3.0;
  crystSim.params.soluteA.solubilityLimit = 1.0;
  crystSim.params.soluteA.crystRate = 0.25;
  crystSim.params.soluteA.foulingFactor = 0.80;
  crystSim.resetFields();

  const massBefore = totalMass(crystSim.C_A, crystSim.C_precip_A);
  const P0 = crystSim.getCalculatedMetrics().soluteA.P_val;

  for (let s = 0; s < 60; s++) {
    crystSim.step(0.1);
  }

  const precipTotal = totalMass(crystSim.C_precip_A);
  const massAfter = totalMass(crystSim.C_A, crystSim.C_precip_A);
  const deltaPct = Math.abs(massAfter - massBefore) / massBefore * 100;

  assert.ok(precipTotal > 0, 'Supersaturated solute must precipitate');
  assert.ok(deltaPct < 0.01, `Total mass (free + precip) diverged by ${deltaPct.toFixed(6)}%`);

  const metricsAfter = crystSim.getCalculatedMetrics();
  assert.ok(metricsAfter.soluteA.P_val < P0, 'Surface cake layer must reduce effective permeability P_eff');
  assert.ok(typeof metricsAfter.soluteA.lagTimePhys === 'string' && metricsAfter.soluteA.lagTimePhys.length > 0);

  // Switch back to infinite dilution: solid crystals redissolve conserving total mass
  crystSim.params.regime = 'infinite_dilution';
  crystSim.applyCrystallizationKinetics(0.1);
  assert.equal(totalMass(crystSim.C_precip_A), 0, 'Precipitate must redissolve in infinite dilution');
  const massAfterRedissolve = totalMass(crystSim.C_A);
  assert.ok(Math.abs(massAfterRedissolve - massBefore) / massBefore * 100 < 0.01);
});

test('7. Deterministic scenario switching has zero state leakage', () => {
  const sim = new PhysicsEngine(80, 30);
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
  assert.equal(sim.params.soluteA.partitionK, 3.05);

  // Verify every declared Lab Scenario applies cleanly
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
  sim.step(1 / 30);

  const idx = 10 * sim.nx + 10;
  assert.ok(Math.abs(sim.u_A[idx] - 4.0) < 1e-5, `Solute A source should stay 4.0, got ${sim.u_A[idx]}`);
});

test('9. Aqueous pore channel increases effective permeability metrics for hydrophilic solute', () => {
  const sim = new PhysicsEngine(80, 30);
  sim.params.regime = 'infinite_dilution';
  sim.params.hasChannel = false;
  sim.resetFields();
  const pClosedB = sim.getCalculatedMetrics().soluteB.P_val;

  sim.params.hasChannel = true;
  sim.rebuildDiffusionMap();
  const pOpenB = sim.getCalculatedMetrics().soluteB.P_val;

  assert.ok(pOpenB > pClosedB * 10, `Expected aqueous pore to strongly boost hydrophilic P_eff (${pOpenB} vs ${pClosedB})`);
});

test('10. Frame-rate independent simulation clock (dtReal)', () => {
  const sim60 = new PhysicsEngine(60, 20);
  const sim120 = new PhysicsEngine(60, 20);
  sim60.params.speedMultiplier = 1.0;
  sim120.params.speedMultiplier = 1.0;

  for (let i = 0; i < 60; i++) sim60.step(1 / 60);
  for (let i = 0; i < 120; i++) sim120.step(1 / 120);

  assert.ok(Math.abs(sim60.time - 1.0) < 1e-5, `60Hz clock should advance 1.0s, got ${sim60.time}`);
  assert.ok(Math.abs(sim120.time - 1.0) < 1e-5, `120Hz clock should advance 1.0s, got ${sim120.time}`);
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
