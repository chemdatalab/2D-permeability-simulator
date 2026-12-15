/**
 * physics.js - 2D Membrane Diffusion & Permeability Physics Engine (Dual-Solute & Crystallization)
 * Solves coupled Fickian PDEs with partition jump conditions, cross-solute interaction,
 * solute-water solvation effects, solute-membrane affinity, and concentration-dependent
 * solubility limits with precipitation/crystallization kinetics and surface fouling.
 * Strictly guarantees mass conservation across closed boundary domains via finite-volume flux updates.
 */

import { cloneDefaultParams, LAB_SCENARIOS } from './presets.js';

export class PhysicsEngine {
  constructor(nx = 160, ny = 50) {
    this.nx = nx;
    this.ny = ny;
    this.dx = 1.0;
    this.dy = 1.0;

    // Simulation state arrays for Solute A (Blue)
    this.C_A = new Float32Array(nx * ny);        // Free dissolved concentration C_free_A (mM)
    this.C_precip_A = new Float32Array(nx * ny); // Crystalline precipitate concentration C_precip_A (mM)
    this.u_A = new Float32Array(nx * ny);        // Chemical potential u_A = C_free_A / K_cell
    this.Dmap_A = new Float32Array(nx * ny);

    // Simulation state arrays for Solute B (Red)
    this.C_B = new Float32Array(nx * ny);        // Free dissolved concentration C_free_B (mM)
    this.C_precip_B = new Float32Array(nx * ny); // Crystalline precipitate concentration C_precip_B (mM)
    this.u_B = new Float32Array(nx * ny);        // Chemical potential u_B = C_free_B / K_cell
    this.Dmap_B = new Float32Array(nx * ny);

    // Persistent Source / Sink masks (-1: regular, 0: fixed source, 1: fixed sink)
    this.mask_A = new Int8Array(nx * ny).fill(-1);
    this.mask_B = new Int8Array(nx * ny).fill(-1);
    this.mask = this.mask_A; // Backward compatibility alias

    // Active visualization view filter: 'both' | 'A' | 'B'
    this.viewSolute = 'both';
    this.currentScenario = 'default';

    // Clean deterministic parameter state
    this.params = cloneDefaultParams();
    this.params.soluteA.radiusNm = this.computeHydrodynamicRadius(this.params.soluteA);
    this.params.soluteB.radiusNm = this.computeHydrodynamicRadius(this.params.soluteB);

    this.time = 0;
    this._sweepFlip = false;

    // Membrane spatial boundaries (in grid units)
    this.memStart = 0;
    this.memEnd = 0;

    // Particles simulation array
    this.particles = [];
    this.maxParticles = 2000;

    // Historical tracking metrics (decimated so t=0 is always preserved)
    this.timeHistory = [];
    this.fluxHistory = [];
    this.historySampleInterval = 0.15;

    this.initGrid();
    this.resetFields();
  }

  // Backward compatibility getters
  get C() { return this.viewSolute === 'B' ? this.C_B : this.C_A; }
  get u() { return this.viewSolute === 'B' ? this.u_B : this.u_A; }
  get Dmap() { return this.viewSolute === 'B' ? this.Dmap_B : this.Dmap_A; }

  initGrid() {
    this.updateMembraneGeometry();
    this.rebuildDiffusionMap();
  }

  getChannelBounds() {
    const yStart = Math.floor(this.ny * 0.42);
    const yEnd = Math.floor(this.ny * 0.58);
    const areaFraction = (yEnd - yStart + 1) / this.ny;
    return { yStart, yEnd, areaFraction };
  }

  getPoreCutoff(rh) {
    return rh > 1.8 ? 0.15 : (rh > 1.2 ? 0.50 : 0.85);
  }

  getTemperatureFactor(tempOverrideC) {
    const tempC = tempOverrideC !== undefined ? tempOverrideC : (this.params.tempC !== undefined ? this.params.tempC : 37.0);
    const T_kelvin = tempC + 273.15;
    return Math.exp(-2180 / T_kelvin + 2180 / 298.15);
  }

  /**
   * Perrin translational friction shape factor f_shape >= 1 for ellipsoids of revolution
   * with axial ratio p = a / b >= 1.
   * - Prolate (rod):  f = sqrt(p^2 - 1) / (p^(1/3) * ln(p + sqrt(p^2 - 1)))
   * - Oblate  (disc): f = sqrt(p^2 - 1) / (p^(2/3) * atan(sqrt(p^2 - 1)))
   */
  getPerrinShapeFactor(shape, aspectRatio) {
    const p = Math.max(1.0, aspectRatio || 1.0);
    if (shape === 'sphere' || Math.abs(p - 1.0) < 0.02) return 1.0;
    const num = Math.sqrt(p * p - 1.0);
    if (shape === 'rod') {
      const den = Math.pow(p, 1.0 / 3.0) * Math.log(p + num);
      return num / Math.max(0.001, den);
    } else if (shape === 'disc') {
      const den = Math.pow(p, 2.0 / 3.0) * Math.atan(num);
      return num / Math.max(0.001, den);
    }
    return 1.0;
  }

  computeHydrodynamicRadius(soluteSpec) {
    const { mwDa, soluteShape, aspectRatio, radiusNm, hydration } = soluteSpec;
    if (soluteSpec.manualRadiusOverride) return radiusNm;
    const Req = 0.066 * Math.pow(Math.max(1, mwDa || 18), 1 / 3);
    const fShape = this.getPerrinShapeFactor(soluteShape, aspectRatio);
    const hydrationScale = 1.0 + 0.18 * (hydration || 0.0);
    return Req * fShape * hydrationScale;
  }

  /**
   * Pure physical diffusivity calculator shared by the main 2D engine and mini-simulators.
   * Does not mutate soluteSpec.
   */
  computePhysicalDiffusivities(soluteSpec, tempOverrideC) {
    const { order, fluidity } = this.params;
    const baseD = soluteSpec.dBase25C || 2.30;
    const tempFactor = this.getTemperatureFactor(tempOverrideC);

    const rh = this.computeHydrodynamicRadius(soluteSpec);
    const radRatio = 0.17 / Math.max(0.08, rh);
    const fShape = this.getPerrinShapeFactor(soluteSpec.soluteShape, soluteSpec.aspectRatio);
    const hydrationPenalty = 1.0 / (1.0 + 0.25 * (soluteSpec.hydration || 0));

    const dWaterCm2s = baseD * radRatio * tempFactor * hydrationPenalty * 1e-5;

    const memAffinity = soluteSpec.membraneAffinity !== undefined ? soluteSpec.membraneAffinity : 0.5;
    const orderFactor = Math.max(0.02, 1.0 - 0.82 * order);
    const gammaMem = 0.00016 * (0.5 + memAffinity);

    const dMemCm2s = dWaterCm2s * gammaMem * fluidity * orderFactor * Math.pow(radRatio, 0.6) / Math.sqrt(fShape);
    return { rh, fShape, dWaterCm2s, dMemCm2s };
  }

  updateMembraneGeometry() {
    const thicknessGrid = Math.round((this.params.thicknessNm / 10.0) * 44) + 8;
    const center = Math.floor(this.nx / 2);
    this.memStart = center - Math.floor(thicknessGrid / 2);
    this.memEnd = center + Math.ceil(thicknessGrid / 2);
  }

  buildDiffusionMapForSolute(soluteSpec, targetDmap, otherConcentrationArray) {
    const { hasChannel, regime, interactAB, thicknessNm } = this.params;
    const chi = interactAB || 0.0;
    const { rh, dWaterCm2s, dMemCm2s } = this.computePhysicalDiffusivities(soluteSpec);

    const thicknessGrid = Math.max(1, this.memEnd - this.memStart);
    const Pbilayer = (soluteSpec.partitionK * dMemCm2s) / Math.max(1e-8, thicknessNm * 1e-7);

    // Physical scaling to grid units
    const dWaterGrid = Math.max(0.5, Math.min(20.0, (dWaterCm2s / 1e-5) * 8.0));
    const dMemGrid = Math.max(0.002, Math.min(dWaterGrid * 0.8, Pbilayer * 3200.0 * (thicknessGrid / 25.0) / Math.max(0.05, soluteSpec.partitionK)));

    const { yStart: channelYStart, yEnd: channelYEnd } = this.getChannelBounds();
    const poreCutoff = this.getPoreCutoff(rh);
    const fouling = soluteSpec.foulingFactor !== undefined ? soluteSpec.foulingFactor : 0.5;
    const wallX = Math.max(0, this.memStart - 1);

    for (let y = 0; y < this.ny; y++) {
      const rowOffset = y * this.nx;
      const surfaceCakeAtY = (regime === 'crystallization')
        ? (this.C_precip_A[rowOffset + wallX] + this.C_precip_A[rowOffset + this.memStart] +
           this.C_precip_B[rowOffset + wallX] + this.C_precip_B[rowOffset + this.memStart])
        : 0;

      for (let x = 0; x < this.nx; x++) {
        const idx = rowOffset + x;
        const isMembrane = (x >= this.memStart && x < this.memEnd);
        const isChannel = hasChannel && isMembrane && (y >= channelYStart && y <= channelYEnd);

        let localD = dWaterGrid;
        if (isChannel) {
          localD = dWaterGrid * poreCutoff;
        } else if (isMembrane) {
          localD = dMemGrid;
        }

        // Cross-solute interaction effect on local mobility:
        // chi > 0: Steric crowding reduces diffusivity: D / (1 + 0.45 * chi * C_other)
        // chi < 0: Co-transport / permeation enhancement: D * (1 + 0.45 * |chi| * min(3, C_other))
        if (otherConcentrationArray && Math.abs(chi) > 1e-4) {
          const cOther = otherConcentrationArray[idx] || 0;
          if (cOther > 0.005) {
            if (chi > 0) {
              localD = localD / (1.0 + 0.45 * chi * cOther);
            } else {
              localD = localD * (1.0 + 0.45 * Math.abs(chi) * Math.min(3.0, cOther));
            }
          }
        }

        // Membrane Surface Fouling (Cake Layer Resistance):
        // D_eff = D_base / (1 + r_cake * (C_precip_A + C_precip_B))
        if (regime === 'crystallization' && surfaceCakeAtY > 0.01 && (x >= this.memStart - 2 && x <= this.memStart + 2)) {
          localD = localD / (1.0 + fouling * surfaceCakeAtY);
        }

        targetDmap[idx] = localD;
      }
    }
  }

  rebuildDiffusionMap() {
    this.buildDiffusionMapForSolute(this.params.soluteA, this.Dmap_A, this.C_B);
    this.buildDiffusionMapForSolute(this.params.soluteB, this.Dmap_B, this.C_A);
  }

  recalculateDiffusivity() {
    this.rebuildDiffusionMap();
  }

  getCellK(x, y, K) {
    const isMembrane = (x >= this.memStart && x < this.memEnd);
    if (!isMembrane) return 1.0;
    const { yStart, yEnd } = this.getChannelBounds();
    const isChannel = this.params.hasChannel && (y >= yStart && y <= yEnd);
    return isChannel ? 1.0 : Math.max(0.01, K);
  }

  updateConcentrationFromPotential() {
    const KA = Math.max(0.01, this.params.soluteA.partitionK);
    const KB = Math.max(0.01, this.params.soluteB.partitionK);

    for (let y = 0; y < this.ny; y++) {
      for (let x = 0; x < this.nx; x++) {
        const idx = y * this.nx + x;
        const kCellA = this.getCellK(x, y, KA);
        const kCellB = this.getCellK(x, y, KB);
        this.C_A[idx] = kCellA * this.u_A[idx];
        this.C_B[idx] = kCellB * this.u_B[idx];
      }
    }
  }

  /**
   * Mass-conserving update: preserves local concentration C and recomputes u = C / K_cell.
   * Used when partitionK, thicknessNm, or hasChannel changes on the fly.
   */
  updatePotentialFromConcentration() {
    const KA = Math.max(0.01, this.params.soluteA.partitionK);
    const KB = Math.max(0.01, this.params.soluteB.partitionK);

    for (let y = 0; y < this.ny; y++) {
      for (let x = 0; x < this.nx; x++) {
        const idx = y * this.nx + x;
        const kCellA = this.getCellK(x, y, KA);
        const kCellB = this.getCellK(x, y, KB);
        this.u_A[idx] = this.C_A[idx] / kCellA;
        this.u_B[idx] = this.C_B[idx] / kCellB;
      }
    }
  }

  /**
   * Deterministically applies a named scenario from a clean default state
   * (zero state leakage across preset switches).
   */
  applyScenario(scenarioId = 'default') {
    const scenario = LAB_SCENARIOS[scenarioId] || LAB_SCENARIOS.default;
    const fresh = cloneDefaultParams();
    const ov = scenario.overrides || {};

    for (const [key, val] of Object.entries(ov)) {
      if (key === 'soluteA' && val && typeof val === 'object') {
        Object.assign(fresh.soluteA, val);
      } else if (key === 'soluteB' && val && typeof val === 'object') {
        Object.assign(fresh.soluteB, val);
      } else {
        fresh[key] = val;
      }
    }

    fresh.soluteA.radiusNm = this.computeHydrodynamicRadius(fresh.soluteA);
    fresh.soluteB.radiusNm = this.computeHydrodynamicRadius(fresh.soluteB);

    this.params = fresh;
    this.currentScenario = LAB_SCENARIOS[scenarioId] ? scenarioId : 'default';
    this.resetFields();
  }

  /**
   * Resets time, spatial concentration fields, precipitates, masks, and history
   * while preserving the user's current slider/parameter settings.
   */
  resetFields() {
    this.time = 0;
    this.timeHistory = [];
    this.fluxHistory = [];
    this.historySampleInterval = 0.15;

    this.C_A.fill(0);
    this.C_precip_A.fill(0);
    this.u_A.fill(0);

    this.C_B.fill(0);
    this.C_precip_B.fill(0);
    this.u_B.fill(0);

    this.mask_A.fill(-1);
    this.mask_B.fill(-1);

    const c0A = this.params.soluteA.initialConc !== undefined ? this.params.soluteA.initialConc : 1.5;
    const c0B = this.params.soluteB.initialConc !== undefined ? this.params.soluteB.initialConc : 1.0;

    this.updateMembraneGeometry();

    // Initialize donor compartment uniformly with Solute A and Solute B
    for (let y = 0; y < this.ny; y++) {
      for (let x = 0; x < this.memStart; x++) {
        const idx = y * this.nx + x;
        this.C_A[idx] = c0A;
        this.u_A[idx] = c0A;
        this.C_B[idx] = c0B;
        this.u_B[idx] = c0B;
      }
    }

    this.rebuildDiffusionMap();
    this.recordFluxMetrics(true);
    this.initParticles();
  }

  /**
   * Backward-compatible entry point:
   * - If called with a non-default preset name, applies that scenario cleanly (no state leakage).
   * - If called with 'default' or no argument, resets fields while preserving manually edited params.
   */
  resetScenario(preset) {
    if (preset && preset !== 'default' && LAB_SCENARIOS[preset]) {
      this.applyScenario(preset);
    } else {
      this.resetFields();
    }
  }

  initParticles() {
    this.particles = [];
    this.syncParticlePopulationWithConcentration();
  }

  /**
   * Strictly Mass-Conserving Finite-Volume Fickian Substep with Alternating Sweeps.
   * For each adjacent cell pair (i, j), pairwise implicit exchange computes antisymmetric mass flux dM
   * so sum(C_i) is conserved to floating-point precision.
   */
  solveFickSubstep(CGrid, uGrid, DmapGrid, K, srcU, maskGrid, otherUGrid, dtSub, reverseSweep = false) {
    const nx = this.nx;
    const ny = this.ny;
    const chi = this.params.interactAB || 0.0;
    const { yStart: channelYStart, yEnd: channelYEnd } = this.getChannelBounds();
    const hasChannel = this.params.hasChannel;
    const memStart = this.memStart;
    const memEnd = this.memEnd;
    const kVal = Math.max(0.01, K);
    const hasCross = (otherUGrid && Math.abs(chi) > 1e-4);

    const yStart = reverseSweep ? ny - 1 : 0;
    const yEnd = reverseSweep ? -1 : ny;
    const yStep = reverseSweep ? -1 : 1;

    const xStart = reverseSweep ? nx - 1 : 0;
    const xEnd = reverseSweep ? -1 : nx;
    const xStep = reverseSweep ? -1 : 1;

    // 1. Horizontal faces (x <-> x + 1)
    for (let y = yStart; y !== yEnd; y += yStep) {
      const inChannelY = hasChannel && (y >= channelYStart && y <= channelYEnd);
      for (let x = reverseSweep ? nx - 2 : 0; reverseSweep ? (x >= 0) : (x < nx - 1); x += xStep) {
        const idxL = y * nx + x;
        const idxR = idxL + 1;

        const DL = DmapGrid[idxL];
        const DR = DmapGrid[idxR];
        const Dface = (2.0 * DL * DR) / (DL + DR + 1e-8);
        if (Dface < 1e-8) continue;

        const kL = ((x >= memStart && x < memEnd) && !inChannelY) ? kVal : 1.0;
        const kR = (((x + 1) >= memStart && (x + 1) < memEnd) && !inChannelY) ? kVal : 1.0;

        const uL = uGrid[idxL];
        const uR = uGrid[idxR];

        let drivingForce = uR - uL;
        if (hasCross && (uL > 1e-5 || uR > 1e-5)) {
          const cAvg = 0.5 * (CGrid[idxL] + CGrid[idxR]);
          const satFactor = cAvg / (cAvg + 0.25);
          drivingForce += -0.08 * chi * satFactor * (otherUGrid[idxR] - otherUGrid[idxL]);
        }

        const denom = 1.0 + dtSub * Dface * (1.0 / kL + 1.0 / kR);
        let dM = (dtSub * Dface * drivingForce) / denom;

        if (dM > 0) {
          dM = Math.min(dM, 0.99 * CGrid[idxR]);
        } else if (dM < 0) {
          dM = Math.max(dM, -0.99 * CGrid[idxL]);
        }

        if (maskGrid[idxL] === -1) {
          CGrid[idxL] += dM;
          uGrid[idxL] = CGrid[idxL] / kL;
        }
        if (maskGrid[idxR] === -1) {
          CGrid[idxR] -= dM;
          uGrid[idxR] = CGrid[idxR] / kR;
        }
      }
    }

    // 2. Vertical faces (y <-> y + 1)
    for (let y = reverseSweep ? ny - 2 : 0; reverseSweep ? (y >= 0) : (y < ny - 1); y += yStep) {
      const inChanA = hasChannel && (y >= channelYStart && y <= channelYEnd);
      const inChanB = hasChannel && ((y + 1) >= channelYStart && (y + 1) <= channelYEnd);
      for (let x = xStart; x !== xEnd; x += xStep) {
        const idxA = y * nx + x;
        const idxB = idxA + nx;

        const DA = DmapGrid[idxA];
        const DB = DmapGrid[idxB];
        const Dface = (2.0 * DA * DB) / (DA + DB + 1e-8);
        if (Dface < 1e-8) continue;

        const isMem = (x >= memStart && x < memEnd);
        const kA = (isMem && !inChanA) ? kVal : 1.0;
        const kB = (isMem && !inChanB) ? kVal : 1.0;

        const uA = uGrid[idxA];
        const uB = uGrid[idxB];

        let drivingForce = uB - uA;
        if (hasCross && (uA > 1e-5 || uB > 1e-5)) {
          const cAvg = 0.5 * (CGrid[idxA] + CGrid[idxB]);
          const satFactor = cAvg / (cAvg + 0.25);
          drivingForce += -0.08 * chi * satFactor * (otherUGrid[idxB] - otherUGrid[idxA]);
        }

        const denom = 1.0 + dtSub * Dface * (1.0 / kA + 1.0 / kB);
        let dM = (dtSub * Dface * drivingForce) / denom;

        if (dM > 0) {
          dM = Math.min(dM, 0.99 * CGrid[idxB]);
        } else if (dM < 0) {
          dM = Math.max(dM, -0.99 * CGrid[idxA]);
        }

        if (maskGrid[idxA] === -1) {
          CGrid[idxA] += dM;
          uGrid[idxA] = CGrid[idxA] / kA;
        }
        if (maskGrid[idxB] === -1) {
          CGrid[idxB] -= dM;
          uGrid[idxB] = CGrid[idxB] / kB;
        }
      }
    }

    // 3. Enforce persistent sources/sinks if any exist
    for (let y = 0; y < ny; y++) {
      const inChannelY = hasChannel && (y >= channelYStart && y <= channelYEnd);
      for (let x = 0; x < nx; x++) {
        const idx = y * nx + x;
        const m = maskGrid[idx];
        if (m === -1) continue;
        const isMem = (x >= memStart && x < memEnd);
        const kCell = (isMem && !inChannelY) ? kVal : 1.0;
        if (m === 0) {
          uGrid[idx] = srcU;
          CGrid[idx] = kCell * srcU;
        } else if (m === 1) {
          uGrid[idx] = 0.0;
          CGrid[idx] = 0.0;
        }
      }
    }
  }

  /**
   * Kinetics of aqueous precipitation / crystallization, redissolution, and interfacial cake deposition.
   * Strictly conserves total mass (C_free + C_precip = const).
   */
  applyCrystallizationKinetics(dt) {
    const nx = this.nx;
    const ny = this.ny;

    if (this.params.regime !== 'crystallization') {
      for (let i = 0; i < nx * ny; i++) {
        if (this.C_precip_A[i] > 0) {
          this.C_A[i] += this.C_precip_A[i];
          this.C_precip_A[i] = 0;
        }
        if (this.C_precip_B[i] > 0) {
          this.C_B[i] += this.C_precip_B[i];
          this.C_precip_B[i] = 0;
        }
      }
      this.updatePotentialFromConcentration();
      return;
    }

    const sA = this.params.soluteA;
    const sB = this.params.soluteB;

    const satA = Math.max(0.05, sA.solubilityLimit !== undefined ? sA.solubilityLimit : 1.2);
    const kCrystA = sA.crystRate !== undefined ? sA.crystRate : 0.15;
    const kDissolA = sA.dissolRate !== undefined ? sA.dissolRate : 0.03;

    const satB = Math.max(0.05, sB.solubilityLimit !== undefined ? sB.solubilityLimit : 0.6);
    const kCrystB = sB.crystRate !== undefined ? sB.crystRate : 0.12;
    const kDissolB = sB.dissolRate !== undefined ? sB.dissolRate : 0.04;

    const KA = Math.max(0.01, sA.partitionK);
    const KB = Math.max(0.01, sB.partitionK);

    // 1. Local nucleation / crystallization and dissolution
    for (let y = 0; y < ny; y++) {
      for (let x = 0; x < nx; x++) {
        const idx = y * nx + x;
        const kCellA = this.getCellK(x, y, KA);
        const kCellB = this.getCellK(x, y, KB);

        const localSatA = satA * kCellA;
        const localSatB = satB * kCellB;

        const cFreeA = this.C_A[idx];
        const cPrecipA = this.C_precip_A[idx];
        if (cFreeA > localSatA && kCrystA > 0) {
          const delta = cFreeA - localSatA;
          const frac = 1.0 - Math.exp(-kCrystA * (1.0 + delta / localSatA) * dt);
          const toPrecip = delta * frac;
          this.C_A[idx] -= toPrecip;
          this.C_precip_A[idx] += toPrecip;
        } else if (cFreeA < localSatA && cPrecipA > 0) {
          const capacity = localSatA - cFreeA;
          const frac = 1.0 - Math.exp(-kDissolA * dt);
          const toDissolve = Math.min(cPrecipA, capacity * frac);
          this.C_A[idx] += toDissolve;
          this.C_precip_A[idx] -= toDissolve;
        }

        const cFreeB = this.C_B[idx];
        const cPrecipB = this.C_precip_B[idx];
        if (cFreeB > localSatB && kCrystB > 0) {
          const delta = cFreeB - localSatB;
          const frac = 1.0 - Math.exp(-kCrystB * (1.0 + delta / localSatB) * dt);
          const toPrecip = delta * frac;
          this.C_B[idx] -= toPrecip;
          this.C_precip_B[idx] += toPrecip;
        } else if (cFreeB < localSatB && cPrecipB > 0) {
          const capacity = localSatB - cFreeB;
          const frac = 1.0 - Math.exp(-kDissolB * dt);
          const toDissolve = Math.min(cPrecipB, capacity * frac);
          this.C_B[idx] += toDissolve;
          this.C_precip_B[idx] -= toDissolve;
        }
      }
    }

    // 2. Interfacial drift of suspended donor crystals toward the membrane wall (cake layer buildup)
    const driftRateA = Math.min(0.35, 0.06 * (sA.foulingFactor !== undefined ? sA.foulingFactor : 0.6) * dt);
    const driftRateB = Math.min(0.35, 0.06 * (sB.foulingFactor !== undefined ? sB.foulingFactor : 0.4) * dt);
    const wallX = Math.max(0, this.memStart - 1);

    if (driftRateA > 1e-6 || driftRateB > 1e-6) {
      for (let y = 0; y < ny; y++) {
        for (let x = wallX - 1; x >= 0; x--) {
          const idx = y * nx + x;
          const idxRight = idx + 1;

          if (driftRateA > 0 && this.C_precip_A[idx] > 1e-5) {
            const moveA = this.C_precip_A[idx] * driftRateA;
            this.C_precip_A[idx] -= moveA;
            this.C_precip_A[idxRight] += moveA;
          }
          if (driftRateB > 0 && this.C_precip_B[idx] > 1e-5) {
            const moveB = this.C_precip_B[idx] * driftRateB;
            this.C_precip_B[idx] -= moveB;
            this.C_precip_B[idxRight] += moveB;
          }
        }
      }
    }

    this.updatePotentialFromConcentration();
  }

  /**
   * Advances the simulation by real elapsed seconds `dtReal` scaled by `speedMultiplier`.
   * Frame-rate independent across 60 Hz / 120 Hz / 144 Hz displays.
   */
  step(dtReal = 1 / 30) {
    const safeDtReal = Math.max(1e-4, Math.min(0.1, dtReal));
    const speed = Math.max(0.1, this.params.speedMultiplier);
    const dtFrame = safeDtReal * speed;

    // Scale substeps proportionally so physical time and diffusion accuracy stay consistent across rates
    const numSubsteps = Math.min(160, Math.max(10, Math.ceil(12 * Math.sqrt(Math.max(0.25, dtFrame * 30)))));
    const dtSub = (dtFrame * 0.45) / numSubsteps;

    const KA = this.params.soluteA.partitionK;
    const KB = this.params.soluteB.partitionK;
    const srcUA = this.params.soluteA.initialConc || 1.5;
    const srcUB = this.params.soluteB.initialConc || 1.0;

    for (let s = 0; s < numSubsteps; s++) {
      const rev = ((s + (this._sweepFlip ? 1 : 0)) % 2 === 1);
      this.solveFickSubstep(this.C_A, this.u_A, this.Dmap_A, KA, srcUA, this.mask_A, this.u_B, dtSub, rev);
      this.solveFickSubstep(this.C_B, this.u_B, this.Dmap_B, KB, srcUB, this.mask_B, this.u_A, dtSub, rev);
    }
    this._sweepFlip = !this._sweepFlip;

    // Sub-step crystallization kinetics for stability at high speed multipliers
    const crystSteps = Math.min(20, Math.max(1, Math.ceil(dtFrame / 0.5)));
    const dtCryst = dtFrame / crystSteps;
    for (let c = 0; c < crystSteps; c++) {
      this.applyCrystallizationKinetics(dtCryst);
    }

    this.rebuildDiffusionMap();
    this.updateParticles(Math.min(0.25, dtFrame));
    this.time += dtFrame;
    this.recordFluxMetrics(false);
  }

  updateParticles(dt) {
    const { order, fluidity, hasChannel, interactAB } = this.params;
    const nx = this.nx;
    const ny = this.ny;
    const { yStart: channelYStart, yEnd: channelYEnd } = this.getChannelBounds();

    for (const p of this.particles) {
      if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;

      const spec = (p.type === 'B') ? this.params.soluteB : this.params.soluteA;
      p.angle = (p.angle || 0) + (p.rotSpeed || 0.1) * dt * 5.0 + (Math.random() - 0.5) * 0.08;

      const gx = Math.max(0, Math.min(nx - 1, Math.floor(p.x)));
      const gy = Math.max(0, Math.min(ny - 1, Math.floor(p.y)));
      const isMembrane = (gx >= this.memStart && gx < this.memEnd);
      const isChannel = hasChannel && isMembrane && (gy >= channelYStart && gy <= channelYEnd);

      const rh = this.computeHydrodynamicRadius(spec);
      const radRatio = 0.70 / Math.max(0.10, rh);
      const dWaterEff = (spec.dBase25C || 1.0) * radRatio;

      let dLocal = dWaterEff;
      if (isChannel) {
        dLocal = dWaterEff * this.getPoreCutoff(rh);
      } else if (isMembrane) {
        const orderFactor = Math.max(0.03, 1.0 - 0.82 * order);
        dLocal = dWaterEff * 0.05 * fluidity * orderFactor * (0.5 + (spec.membraneAffinity || 0.5));
      }

      const stepSize = Math.sqrt(2.0 * Math.max(0.01, dLocal) * dt) * 1.2;
      const randAngle = Math.random() * Math.PI * 2;

      let dx = Math.cos(randAngle) * stepSize;
      let dy = Math.sin(randAngle) * stepSize;

      if (isMembrane && !isChannel) {
        dx *= (1.0 - 0.7 * order);
      }

      if (Math.abs(interactAB) > 1e-3) {
        const otherC = (p.type === 'B') ? this.C_A[gy * nx + gx] : this.C_B[gy * nx + gx];
        if (otherC > 0.1) {
          dx += (Math.random() - 0.5) * interactAB * 0.4;
          dy += (Math.random() - 0.5) * interactAB * 0.4;
        }
      }

      let nextX = p.x + dx;
      let nextY = p.y + dy;

      const nextGx = Math.max(0, Math.min(nx - 1, Math.floor(nextX)));
      const nextIsMembrane = (nextGx >= this.memStart && nextGx < this.memEnd);

      const K = spec.partitionK;
      if (!isMembrane && nextIsMembrane && !isChannel) {
        if (Math.random() > Math.min(1.0, K)) nextX = p.x - dx * 0.6;
      } else if (isMembrane && !nextIsMembrane && !isChannel) {
        if (Math.random() > Math.min(1.0, 1.0 / Math.max(0.01, K))) nextX = p.x - dx * 0.6;
      }

      if (nextX < 1.5) nextX = 1.5 + (1.5 - nextX);
      if (nextX > nx - 2.5) nextX = (nx - 2.5) - (nextX - (nx - 2.5));
      if (nextY < 1.5) nextY = 1.5 + (1.5 - nextY);
      if (nextY > ny - 2.5) nextY = (ny - 2.5) - (nextY - (ny - 2.5));

      p.x = Math.max(1.5, Math.min(nx - 2.5, nextX));
      p.y = Math.max(1.5, Math.min(ny - 2.5, nextY));
    }

    this.syncParticlePopulationWithConcentration();
  }

  syncParticlePopulationWithConcentration() {
    const c1D_A = this.getProfile1D('A');
    const c1D_B = this.getProfile1D('B');

    const particlesA = this.particles.filter(p => p.type === 'A');
    const particlesB = this.particles.filter(p => p.type === 'B');
    const halfMax = Math.floor((this.maxParticles || 2000) / 2);

    this.syncSingleSoluteParticles(c1D_A, particlesA, 'A', '#0077ff', halfMax);
    this.syncSingleSoluteParticles(c1D_B, particlesB, 'B', '#ff3344', halfMax);
  }

  syncSingleSoluteParticles(c1D, currentParticles, type, color, maxAllowed) {
    const nx = this.nx;
    const ny = this.ny;

    const colParticles = Array.from({ length: nx }, () => []);
    for (const p of currentParticles) {
      const gx = Math.max(0, Math.min(nx - 1, Math.floor(p.x)));
      colParticles[gx].push(p);
    }

    const scaleFactor = 8.0;

    for (let x = 2; x < nx - 2; x++) {
      const targetInCol = Math.round(c1D[x] * scaleFactor);
      const currentInCol = colParticles[x].length;

      if (currentInCol < targetInCol && currentParticles.length < maxAllowed) {
        const needed = Math.min(targetInCol - currentInCol, maxAllowed - currentParticles.length);
        for (let k = 0; k < needed; k++) {
          const ry = Math.floor(Math.random() * ny);
          const pNew = {
            type,
            x: x + 0.1 + Math.random() * 0.8,
            y: ry + 0.1 + Math.random() * 0.8,
            angle: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.2,
            radius: type === 'A' ? 3.5 : 3.0,
            color
          };
          this.particles.push(pNew);
          currentParticles.push(pNew);
        }
      } else if (currentInCol > targetInCol + 1) {
        const toRemove = currentInCol - targetInCol;
        const list = colParticles[x];
        for (let k = 0; k < toRemove && k < list.length; k++) {
          list[k]._markedForRemoval = true;
        }
      }
    }

    if (this.particles.some(p => p._markedForRemoval)) {
      this.particles = this.particles.filter(p => !p._markedForRemoval);
    }
  }

  recordFluxMetrics(force = false) {
    let rightMassA = 0, rightMassB = 0;
    let count = 0;
    for (let y = 0; y < this.ny; y++) {
      for (let x = this.memEnd; x < this.nx; x++) {
        rightMassA += this.C_A[y * this.nx + x];
        rightMassB += this.C_B[y * this.nx + x];
        count++;
      }
    }
    const avgRightConcA = count > 0 ? rightMassA / count : 0;
    const avgRightConcB = count > 0 ? rightMassB / count : 0;

    const n = this.timeHistory.length;
    const lastTime = n > 0 ? this.timeHistory[n - 1] : -1;
    const actualDt = n > 0 ? (this.time - lastTime) : 0;

    if (!force && n > 0 && actualDt < this.historySampleInterval) {
      return;
    }

    let instantFluxA = 0, instantFluxB = 0;
    if (n > 0 && actualDt > 1e-6) {
      const prev = this.fluxHistory[n - 1];
      const rawFluxA = Math.max(0, (avgRightConcA - prev.concA) / actualDt);
      const rawFluxB = Math.max(0, (avgRightConcB - prev.concB) / actualDt);
      instantFluxA = prev.fluxA > 0 ? (0.65 * prev.fluxA + 0.35 * rawFluxA) : rawFluxA;
      instantFluxB = prev.fluxB > 0 ? (0.65 * prev.fluxB + 0.35 * rawFluxB) : rawFluxB;
    }

    this.timeHistory.push(this.time);
    this.fluxHistory.push({
      concA: avgRightConcA,
      fluxA: instantFluxA,
      concB: avgRightConcB,
      fluxB: instantFluxB
    });

    // Adaptive decimation: preserve t=0 and full history while keeping array <= 400 points
    if (this.timeHistory.length > 400) {
      const newTimes = [this.timeHistory[0]];
      const newFluxes = [this.fluxHistory[0]];
      for (let i = 2; i < this.timeHistory.length; i += 2) {
        newTimes.push(this.timeHistory[i]);
        newFluxes.push(this.fluxHistory[i]);
      }
      this.timeHistory = newTimes;
      this.fluxHistory = newFluxes;
      this.historySampleInterval *= 2.0;
    }
  }

  getProfile1D(solute = 'A') {
    const profile = new Float32Array(this.nx);
    const grid = (solute === 'B') ? this.C_B : this.C_A;
    for (let x = 0; x < this.nx; x++) {
      let sum = 0;
      for (let y = 0; y < this.ny; y++) {
        sum += grid[y * this.nx + x];
      }
      profile[x] = sum / this.ny;
    }
    return profile;
  }

  getPotentialProfile1D(solute = 'A') {
    const profile = new Float32Array(this.nx);
    const grid = (solute === 'B') ? this.u_B : this.u_A;
    for (let x = 0; x < this.nx; x++) {
      let sum = 0;
      for (let y = 0; y < this.ny; y++) {
        sum += grid[y * this.nx + x];
      }
      profile[x] = sum / this.ny;
    }
    return profile;
  }

  getPrecipProfile1D(solute = 'A') {
    const profile = new Float32Array(this.nx);
    const grid = (solute === 'B') ? this.C_precip_B : this.C_precip_A;
    for (let x = 0; x < this.nx; x++) {
      let sum = 0;
      for (let y = 0; y < this.ny; y++) {
        sum += grid[y * this.nx + x];
      }
      profile[x] = sum / this.ny;
    }
    return profile;
  }

  getSurfaceCakeConcentration(solute = 'both') {
    if (this.params.regime !== 'crystallization') return 0;
    const wallX = Math.max(0, this.memStart - 1);
    let sumA = 0, sumB = 0;
    for (let y = 0; y < this.ny; y++) {
      sumA += this.C_precip_A[y * this.nx + wallX] + this.C_precip_A[y * this.nx + this.memStart];
      sumB += this.C_precip_B[y * this.nx + wallX] + this.C_precip_B[y * this.nx + this.memStart];
    }
    sumA /= this.ny;
    sumB /= this.ny;
    if (solute === 'A') return sumA;
    if (solute === 'B') return sumB;
    return sumA + sumB;
  }

  formatLagTime(lagSec) {
    if (!Number.isFinite(lagSec) || lagSec <= 0) return '0.0 ms';
    if (lagSec < 0.001) return `${(lagSec * 1e6).toFixed(0)} µs`;
    if (lagSec < 1) return `${(lagSec * 1000).toFixed(2)} ms`;
    if (lagSec < 60) return `${lagSec.toFixed(1)} s`;
    return `${(lagSec / 60).toFixed(1)} min`;
  }

  calculateSingleSoluteMetrics(soluteSpec, precipGrid, freeGrid) {
    const { thicknessNm, regime, hasChannel } = this.params;
    const { rh, fShape, dWaterCm2s, dMemCm2s } = this.computePhysicalDiffusivities(soluteSpec);

    const thicknessCm = thicknessNm * 1e-7;
    const Pbilayer = (soluteSpec.partitionK * dMemCm2s) / thicknessCm;

    // Account for parallel aqueous pore pathway when transmembrane channel is active
    let P0 = Pbilayer;
    let dEffectiveMem = dMemCm2s;
    if (hasChannel) {
      const { areaFraction } = this.getChannelBounds();
      const dPore = dWaterCm2s * this.getPoreCutoff(rh);
      const Ppore = (1.0 * dPore) / thicknessCm;
      P0 = (1.0 - areaFraction) * Pbilayer + areaFraction * Ppore;
      dEffectiveMem = (1.0 - areaFraction) * dMemCm2s + areaFraction * dPore;
    }

    // Calculate total precipitated percentage
    let totalFree = 0, totalPrecip = 0;
    for (let i = 0; i < this.nx * this.ny; i++) {
      totalFree += freeGrid[i];
      totalPrecip += precipGrid[i];
    }
    const totalMass = totalFree + totalPrecip;
    const precipPct = totalMass > 0 ? (totalPrecip / totalMass) * 100 : 0;

    // Cake fouling resistance: P_eff = P0 / (1 + r_cake * (C_precip_A + C_precip_B)_surface)
    let cakeFactor = 1.0;
    if (regime === 'crystallization') {
      const surfacePrecipTotal = this.getSurfaceCakeConcentration('both');
      const fouling = soluteSpec.foulingFactor !== undefined ? soluteSpec.foulingFactor : 0.5;
      cakeFactor = 1.0 + fouling * surfacePrecipTotal;
    }
    const P = P0 / cakeFactor;
    const logK = Math.log10(Math.max(1e-6, soluteSpec.partitionK));
    const logP = Math.log10(Math.max(1e-12, P));

    const lagTimeSec = (thicknessCm * thicknessCm) / Math.max(1e-18, 6 * dEffectiveMem) * cakeFactor;

    const sat = soluteSpec.solubilityLimit || 1.0;
    const supersat = (soluteSpec.initialConc || 1.0) / sat;

    return {
      name: soluteSpec.name,
      rhNm: rh.toFixed(2),
      fShape: fShape.toFixed(2),
      dWaterCm2s: dWaterCm2s.toExponential(2),
      dMemCm2s: dMemCm2s.toExponential(2),
      P_val: P,
      P_str: P.toExponential(2),
      logK_val: logK,
      logK_str: `${logK >= 0 ? '+' : ''}${logK.toFixed(2)}`,
      logP_val: logP,
      logP_str: logP.toFixed(2),
      lagTimeSec,
      lagTimePhys: this.formatLagTime(lagTimeSec),
      solubilityLimit: sat.toFixed(2),
      supersatRatio: supersat.toFixed(2),
      precipPct: precipPct.toFixed(1)
    };
  }

  getCalculatedMetrics() {
    const metricsA = this.calculateSingleSoluteMetrics(this.params.soluteA, this.C_precip_A, this.C_A);
    const metricsB = this.calculateSingleSoluteMetrics(this.params.soluteB, this.C_precip_B, this.C_B);

    return {
      regime: this.params.regime,
      tempC: (this.params.tempC || 37.0).toFixed(1),
      interactAB: (this.params.interactAB || 0).toFixed(2),
      soluteA: metricsA,
      soluteB: metricsB,
      dWater_str: `${metricsA.dWaterCm2s} cm²/s`,
      dMem_str: `${metricsA.dMemCm2s} cm²/s`,
      P_val: metricsA.P_val,
      P_str: metricsA.P_str,
      logK_val: metricsA.logK_val,
      logK_str: metricsA.logK_str,
      logP_val: metricsA.logP_val,
      logP_str: metricsA.logP_str,
      lagTime: metricsA.lagTimePhys
    };
  }

  paintSolute(gridX, gridY, radius, tool = 'source', solute = 'both') {
    const applyToSolute = (sKey) => {
      const targetC = (sKey === 'B') ? this.C_B : this.C_A;
      const targetU = (sKey === 'B') ? this.u_B : this.u_A;
      const targetP = (sKey === 'B') ? this.C_precip_B : this.C_precip_A;
      const targetMask = (sKey === 'B') ? this.mask_B : this.mask_A;
      const spec = (sKey === 'B') ? this.params.soluteB : this.params.soluteA;
      const K = Math.max(0.01, spec.partitionK);
      const srcVal = spec.initialConc || 1.5;

      for (let y = Math.max(0, gridY - radius); y <= Math.min(this.ny - 1, gridY + radius); y++) {
        for (let x = Math.max(0, gridX - radius); x <= Math.min(this.nx - 1, gridX + radius); x++) {
          const dist = Math.hypot(x - gridX, y - gridY);
          if (dist <= radius) {
            const idx = y * this.nx + x;
            const kCell = this.getCellK(x, y, K);
            if (tool === 'source') {
              targetMask[idx] = 0;
              targetU[idx] = srcVal;
              targetC[idx] = kCell * srcVal;
            } else if (tool === 'sink') {
              targetMask[idx] = 1;
              targetU[idx] = 0.0;
              targetC[idx] = 0.0;
              targetP[idx] = 0.0;
            } else if (tool === 'erase') {
              targetMask[idx] = -1;
              targetU[idx] = 0.0;
              targetC[idx] = 0.0;
              targetP[idx] = 0.0;
            }
          }
        }
      }
    };

    if (solute === 'A' || solute === 'both') applyToSolute('A');
    if (solute === 'B' || solute === 'both') applyToSolute('B');
  }
}

export default PhysicsEngine;
