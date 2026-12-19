/**
 * physics.js - 2D Membrane Diffusion & Permeability Physics Engine (Dual-Solute & Crystallization)
 *
 * Solves coupled mass-conserving finite-volume Fickian PDEs in partition-scaled concentration
 * u = C / K (aqueous-equivalent activity, monotonically linked to chemical potential via
 * μ = μ°_wat + RT ln u):
 *
 *   K(x,y) * ∂u/∂t = ∇ · ( D_hat(x,y) ∇u ),    where  D_hat(x,y) = K(x,y) · D(x,y)
 *
 * Using an unconditionally stable, strictly mass-conserving implicit tridiagonal ADI solver
 * (Thomas algorithm with pre-allocated Float64Array buffers) driven by a fixed physical time step
 * `fixedDt` completely decoupled from animation playback speed (`speedMultiplier`).
 *
 * Physical spatial spacing Δx = d / N_mem maps grid units directly to physical centimeters,
 * ensuring quantitative agreement with Overton's steady-state permeability P = K·D_mem / d
 * and Crank's non-steady-state bilayer lag time τ_lag = d² / (6·D_mem) (for constant donor,
 * zero-concentration sink receiver, and initially solute-free homogeneous membrane).
 */

import { cloneDefaultParams, LAB_SCENARIOS } from './presets.js';

export class PhysicsEngine {
  constructor(nx = 160, ny = 50) {
    this.nx = nx;
    this.ny = ny;
    this.dx = 1.0;
    this.dy = 1.0;
    this.dxCm = 1.56e-8; // Updated from thicknessNm / N_mem in updateMembraneGeometry()

    // Double-precision state arrays for machine-precision mass conservation across large D_wat/D_mem ratios
    const size = nx * ny;
    this.C_A = new Float64Array(size);        // Free dissolved concentration C_free_A (mM)
    this.C_precip_A = new Float64Array(size); // Crystalline precipitate concentration C_precip_A (mM)
    this.u_A = new Float64Array(size);        // Chemical potential u_A = C_free_A / K_cell
    this.Dmap_A = new Float64Array(size);     // Local mobility D_hat = K * D / dx^2 [cells^2 / s]

    this.C_B = new Float64Array(size);        // Free dissolved concentration C_free_B (mM)
    this.C_precip_B = new Float64Array(size); // Crystalline precipitate concentration C_precip_B (mM)
    this.u_B = new Float64Array(size);        // Chemical potential u_B = C_free_B / K_cell
    this.Dmap_B = new Float64Array(size);     // Local mobility D_hat = K * D / dx^2 [cells^2 / s]

    // Persistent Source / Sink masks (-1: regular, 0: fixed source, 1: fixed sink)
    this.mask_A = new Int8Array(size).fill(-1);
    this.mask_B = new Int8Array(size).fill(-1);
    this.mask = this.mask_A; // Backward compatibility alias

    // Pre-allocated Thomas tridiagonal solver scratch buffers (zero GC pressure in hot loop)
    this._rootCache = new Map();
    const maxLen = Math.max(nx, ny);
    this._triA = new Float64Array(maxLen);
    this._triB = new Float64Array(maxLen);
    this._triC = new Float64Array(maxLen);
    this._triD = new Float64Array(maxLen);
    this._triCPrime = new Float64Array(maxLen);
    this._triDPrime = new Float64Array(maxLen);
    this._triOut = new Float64Array(maxLen);
    this._lineD = new Float64Array(maxLen);
    this._lineK = new Float64Array(maxLen);
    this._lineMask = new Int8Array(maxLen);
    this._lineC = new Float64Array(maxLen);
    this._lineU = new Float64Array(maxLen);
    this._lineOtherU = new Float64Array(maxLen);
    this._lineOtherK = new Float64Array(maxLen);

    // Active visualization view filter: 'both' | 'A' | 'B'
    this.viewSolute = 'both';
    this.currentScenario = 'default';

    // Clean deterministic parameter state
    this.params = cloneDefaultParams();
    this.params.soluteA.radiusNm = this.computeHydrodynamicRadius(this.params.soluteA);
    this.params.soluteB.radiusNm = this.computeHydrodynamicRadius(this.params.soluteB);

    this.time = 0.0;             // True physical simulated time [s]
    this.visualTime = 0.0;       // Real visual time [s] for smooth lipid shimmer & particle animation
    this._timeAccumulator = 0.0; // Fixed-timestep accumulator [s]
    this.fixedDt = 1e-6;         // Physical integration step [s], independent of speedMultiplier
    this._is1DUniform = true;    // Exact 1D fast-path when no aqueous pore and no 2D painted variation
    this._adiFlip = false;       // Alternates X->Y and Y->X sweep order for 2D ADI symmetry
    this._soluteFlip = false;    // Alternates A->B and B->A update order for coupled symmetry

    // Membrane spatial boundaries (in grid units)
    this.memStart = 0;
    this.memEnd = 0;

    // Particles simulation array
    this.particles = [];
    this.maxParticles = 2000;

    // Historical tracking metrics (decimated so t=0 is always preserved)
    this.timeHistory = [];
    this.fluxHistory = [];
    this.historySampleInterval = 1e-6;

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

  /**
   * Fixed physical integration time step derived solely from physical transport timescales
   * (homogeneous bilayer lag time, or fast 2D aqueous pore equilibration when `hasChannel` is on),
   * never from animation playback speed (`speedMultiplier`).
   */
  computeFixedDt() {
    const dCm = Math.max(1e-8, (this.params.thicknessNm || 3.9) * 1e-7);
    const { rh: rhA, dWaterCm2s: dWatA, dMemCm2s: dMemA } = this.computePhysicalDiffusivities(this.params.soluteA);
    const { rh: rhB, dWaterCm2s: dWatB, dMemCm2s: dMemB } = this.computePhysicalDiffusivities(this.params.soluteB);
    const maxDmem = Math.max(dMemA, dMemB, 1e-13);
    const minTauLag = (dCm * dCm) / (6.0 * maxDmem);
    // ~60 fixed steps per minimum bilayer lag time -> ~1% Crank lag-time precision
    let dt = Math.max(2e-7, Math.min(2e-4, minTauLag / 60.0));

    // When a 2D transmembrane aqueous pore is active, use a finer physical step (~40 ns)
    // to resolve rapid pore-throat equilibration and keep 2D ADI operator splitting converged.
    if (this.params.hasChannel) {
      const H = Math.max(dCm, this.ny * this.dxCm);
      const maxDwat = Math.max(dWatA * this.getPoreCutoff(rhA), dWatB * this.getPoreCutoff(rhB), 1e-8);
      const tauLateral = (H * H) / (4.0 * maxDwat);
      const dtPore = Math.max(2e-8, Math.min(5e-8, tauLateral / 2.0));
      dt = Math.min(dt, dtPore);
    }

    return dt;
  }

  updateMembraneGeometry() {
    const thicknessGrid = Math.round((this.params.thicknessNm / 10.0) * 44) + 8;
    const center = Math.floor(this.nx / 2);
    this.memStart = center - Math.floor(thicknessGrid / 2);
    this.memEnd = center + Math.ceil(thicknessGrid / 2);
    const nMem = Math.max(1, this.memEnd - this.memStart);
    this.dxCm = Math.max(1e-10, (this.params.thicknessNm * 1e-7) / nMem);
  }

  /**
   * Broadcasts row 0 across all ny rows when operating on the exact 1D uniform fast-path.
   */
  syncUniformRows() {
    if (!this._is1DUniform || this.ny <= 1) return;
    const nx = this.nx;
    const arrays = [
      this.C_A, this.u_A, this.C_precip_A, this.Dmap_A,
      this.C_B, this.u_B, this.C_precip_B, this.Dmap_B
    ];
    for (let a = 0; a < arrays.length; a++) {
      const arr = arrays[a];
      const row0 = arr.subarray(0, nx);
      for (let y = 1; y < this.ny; y++) {
        arr.set(row0, y * nx);
      }
    }
  }

  /**
   * Builds exact finite-volume diffusion mobility field:
   *   D_hat(x,y) = K(x,y) * D(x,y) / dx^2   [cells^2 / s]
   *
   * Because transport is written in chemical potential u = C / K:
   *   J = -D * ∇C = -D * ∇(K u) = -(K * D) * ∇u
   * Multiplying membrane diffusivity by K guarantees that:
   *   1. Steady-state flux scales linearly with K (P = K * D_mem / d, Overton's rule).
   *   2. Transient intra-membrane PDE simplifies to ∂u/∂t = D_mem ∇²u, so Crank lag time
   *      τ_lag = d² / (6 D_mem) is independent of K.
   */
  buildDiffusionMapForSolute(soluteSpec, targetDmap, otherConcentrationArray, rowOnly = false) {
    const { hasChannel, regime, interactAB } = this.params;
    const chi = interactAB || 0.0;
    const { rh, dWaterCm2s, dMemCm2s } = this.computePhysicalDiffusivities(soluteSpec);

    const dx2 = this.dxCm * this.dxCm;
    const kVal = Math.max(0.01, soluteSpec.partitionK);

    const dWaterCell = dWaterCm2s / dx2;
    const dMemCell = (kVal * dMemCm2s) / dx2;
    const poreCutoff = this.getPoreCutoff(rh);
    const dPoreCell = dWaterCell * poreCutoff;

    const { yStart: channelYStart, yEnd: channelYEnd } = this.getChannelBounds();
    const fouling = soluteSpec.foulingFactor !== undefined ? soluteSpec.foulingFactor : 0.5;
    const wallX = Math.max(0, this.memStart - 1);
    const yLimit = rowOnly ? 1 : this.ny;

    for (let y = 0; y < yLimit; y++) {
      const rowOffset = y * this.nx;
      const surfaceCakeAtY = (regime === 'crystallization')
        ? (this.C_precip_A[rowOffset + wallX] + this.C_precip_A[rowOffset + this.memStart] +
           this.C_precip_B[rowOffset + wallX] + this.C_precip_B[rowOffset + this.memStart])
        : 0;
      const cakeFactor = (regime === 'crystallization' && surfaceCakeAtY > 1e-4)
        ? (1.0 + fouling * surfaceCakeAtY)
        : 1.0;

      for (let x = 0; x < this.nx; x++) {
        const idx = rowOffset + x;
        const isMembrane = (x >= this.memStart && x < this.memEnd);
        const isChannel = hasChannel && isMembrane && (y >= channelYStart && y <= channelYEnd);

        let localD = dWaterCell;
        if (isChannel) {
          localD = dPoreCell;
        } else if (isMembrane) {
          localD = dMemCell;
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
        // P_eff = P_0 / (1 + r_cake * (C_precip_A + C_precip_B)_surface)
        if (cakeFactor > 1.0 && (isMembrane || x === wallX)) {
          localD = localD / cakeFactor;
        }

        targetDmap[idx] = localD;
      }
    }
  }

  rebuildDiffusionMap(rowOnly = false) {
    if (this.params.hasChannel && this._is1DUniform) {
      this.syncUniformRows();
      this._is1DUniform = false;
    }
    const useRowOnly = rowOnly && this._is1DUniform;
    this.buildDiffusionMapForSolute(this.params.soluteA, this.Dmap_A, this.C_B, useRowOnly);
    this.buildDiffusionMapForSolute(this.params.soluteB, this.Dmap_B, this.C_A, useRowOnly);
    this.fixedDt = this.computeFixedDt();
  }

  recalculateDiffusivity() {
    this.rebuildDiffusionMap(false);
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
  updatePotentialFromConcentration(rowOnly = false) {
    const KA = Math.max(0.01, this.params.soluteA.partitionK);
    const KB = Math.max(0.01, this.params.soluteB.partitionK);
    const yLimit = (rowOnly && this._is1DUniform) ? 1 : this.ny;

    for (let y = 0; y < yLimit; y++) {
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
    this.time = 0.0;
    this.visualTime = 0.0;
    this._timeAccumulator = 0.0;
    this._adiFlip = false;
    this._soluteFlip = false;
    this.timeHistory = [];
    this.fluxHistory = [];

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
    this._is1DUniform = !this.params.hasChannel;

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

    this.rebuildDiffusionMap(false);
    this.historySampleInterval = this.fixedDt;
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
   * Solves a 1D implicit finite-volume tridiagonal system along `len` cells:
   *   k_i * (u_i^{n+1} - u_i^n) = dt * [ D_{i+1/2}(u_{i+1}^{n+1} - u_i^{n+1}) - D_{i-1/2}(u_i^{n+1} - u_{i-1}^{n+1}) ]
   *
   * Properties:
   * - Strictly diagonally dominant M-matrix for any dt > 0, K > 0 -> unconditionally stable,
   *   non-oscillatory, and strictly non-negative (u >= 0, C >= 0).
   * - Telescoping harmonic face fluxes conserve total mass sum(C_i) to IEEE-754 Float64 precision.
   * - Handles arbitrary Dirichlet source/sink masks seamlessly in the same linear solve.
   */
  solveTridiagonalLine(len, dt, srcU, chi, hasCross) {
    const a = this._triA;
    const b = this._triB;
    const c = this._triC;
    const d = this._triD;
    const cPrime = this._triCPrime;
    const dPrime = this._triDPrime;
    const uOut = this._triOut;
    const lineD = this._lineD;
    const lineK = this._lineK;
    const lineMask = this._lineMask;
    const lineC = this._lineC;
    const lineU = this._lineU;
    const lineOtherU = this._lineOtherU;
    const lineOtherK = this._lineOtherK;

    for (let i = 0; i < len; i++) {
      a[i] = 0.0;
      c[i] = 0.0;
      b[i] = lineK[i];
      d[i] = lineC[i];
    }

    for (let i = 0; i < len - 1; i++) {
      const dL = lineD[i];
      const dR = lineD[i + 1];
      const denomD = dL + dR;
      if (denomD <= 0.0) continue;
      const dFace = (2.0 * dL * dR) / denomD;
      if (dFace <= 0.0) continue;

      const alpha = dt * dFace;
      b[i] += alpha;
      c[i] = -alpha;
      a[i + 1] = -alpha;
      b[i + 1] += alpha;

      if (hasCross && (lineU[i] > 1e-9 || lineU[i + 1] > 1e-9)) {
        const cAvg = 0.5 * (lineC[i] + lineC[i + 1]);
        const satFactor = cAvg / (cAvg + 0.25);
        const kOtherAvg = 0.5 * (lineOtherK[i] + lineOtherK[i + 1]);
        // Positive fCross moves mass from cell (i+1) into cell (i):
        //   chi > 0 (steric repulsion): higher otherU at (i+1) pushes solute AWAY toward (i) -> fCross > 0
        //   chi < 0 (co-transport):     higher otherU at (i+1) attracts solute TOWARD (i+1) -> fCross < 0
        // Weighted by local kOtherAvg so excluded solutes (low K_other inside bilayer) exert proportionally small cross-drift.
        let fCross = alpha * (0.08 * chi * satFactor * kOtherAvg * (lineOtherU[i + 1] - lineOtherU[i]));
        if (fCross > 0.0) {
          fCross = Math.min(fCross, 0.25 * lineC[i + 1]);
        } else if (fCross < 0.0) {
          fCross = Math.max(fCross, -0.25 * lineC[i]);
        }
        d[i] += fCross;
        d[i + 1] -= fCross;
      }
    }

    for (let i = 0; i < len; i++) {
      const m = lineMask[i];
      if (m === 0) {
        a[i] = 0.0;
        b[i] = 1.0;
        c[i] = 0.0;
        d[i] = srcU;
      } else if (m === 1) {
        a[i] = 0.0;
        b[i] = 1.0;
        c[i] = 0.0;
        d[i] = 0.0;
      }
    }

    let invB = 1.0 / b[0];
    cPrime[0] = c[0] * invB;
    dPrime[0] = d[0] * invB;

    for (let i = 1; i < len; i++) {
      invB = 1.0 / (b[i] - a[i] * cPrime[i - 1]);
      cPrime[i] = c[i] * invB;
      dPrime[i] = (d[i] - a[i] * dPrime[i - 1]) * invB;
    }

    uOut[len - 1] = Math.max(0.0, dPrime[len - 1]);
    for (let i = len - 2; i >= 0; i--) {
      uOut[i] = Math.max(0.0, dPrime[i] - cPrime[i] * uOut[i + 1]);
    }
  }

  /**
   * Executes one X-sweep across rows `0 .. yLimit - 1`.
   */
  sweepX(CGrid, uGrid, DmapGrid, kVal, srcU, maskGrid, otherUGrid, otherKVal, dt, yLimit) {
    const nx = this.nx;
    const chi = this.params.interactAB || 0.0;
    const hasCross = Boolean(otherUGrid && Math.abs(chi) > 1e-4);
    const hasChannel = this.params.hasChannel;
    const { yStart: channelYStart, yEnd: channelYEnd } = this.getChannelBounds();
    const memStart = this.memStart;
    const memEnd = this.memEnd;

    const lineD = this._lineD;
    const lineK = this._lineK;
    const lineMask = this._lineMask;
    const lineC = this._lineC;
    const lineU = this._lineU;
    const lineOtherU = this._lineOtherU;
    const lineOtherK = this._lineOtherK;
    const uOut = this._triOut;

    for (let y = 0; y < yLimit; y++) {
      const rowOffset = y * nx;
      const inChannelY = hasChannel && (y >= channelYStart && y <= channelYEnd);

      for (let x = 0; x < nx; x++) {
        const idx = rowOffset + x;
        const inCore = (x >= memStart && x < memEnd) && !inChannelY;
        lineD[x] = DmapGrid[idx];
        lineK[x] = inCore ? kVal : 1.0;
        lineMask[x] = maskGrid[idx];
        lineC[x] = CGrid[idx];
        lineU[x] = uGrid[idx];
        if (hasCross) {
          lineOtherU[x] = otherUGrid[idx];
          lineOtherK[x] = inCore ? otherKVal : 1.0;
        }
      }

      this.solveTridiagonalLine(nx, dt, srcU, chi, hasCross);

      for (let x = 0; x < nx; x++) {
        const idx = rowOffset + x;
        const uVal = uOut[x];
        uGrid[idx] = uVal;
        CGrid[idx] = lineK[x] * uVal;
      }
    }
  }

  /**
   * Executes one Y-sweep across all `nx` columns (used in full 2D ADI mode).
   */
  sweepY(CGrid, uGrid, DmapGrid, kVal, srcU, maskGrid, otherUGrid, otherKVal, dt) {
    const nx = this.nx;
    const ny = this.ny;
    const chi = this.params.interactAB || 0.0;
    const hasCross = Boolean(otherUGrid && Math.abs(chi) > 1e-4);
    const hasChannel = this.params.hasChannel;
    const { yStart: channelYStart, yEnd: channelYEnd } = this.getChannelBounds();
    const memStart = this.memStart;
    const memEnd = this.memEnd;

    const lineD = this._lineD;
    const lineK = this._lineK;
    const lineMask = this._lineMask;
    const lineC = this._lineC;
    const lineU = this._lineU;
    const lineOtherU = this._lineOtherU;
    const lineOtherK = this._lineOtherK;
    const uOut = this._triOut;

    for (let x = 0; x < nx; x++) {
      const isMem = (x >= memStart && x < memEnd);

      for (let y = 0; y < ny; y++) {
        const idx = y * nx + x;
        const inChannelY = hasChannel && (y >= channelYStart && y <= channelYEnd);
        const inCore = isMem && !inChannelY;
        lineD[y] = DmapGrid[idx];
        lineK[y] = inCore ? kVal : 1.0;
        lineMask[y] = maskGrid[idx];
        lineC[y] = CGrid[idx];
        lineU[y] = uGrid[idx];
        if (hasCross) {
          lineOtherU[y] = otherUGrid[idx];
          lineOtherK[y] = inCore ? otherKVal : 1.0;
        }
      }

      this.solveTridiagonalLine(ny, dt, srcU, chi, hasCross);

      for (let y = 0; y < ny; y++) {
        const idx = y * nx + x;
        const uVal = uOut[y];
        uGrid[idx] = uVal;
        CGrid[idx] = lineK[y] * uVal;
      }
    }
  }

  /**
   * Solves one implicit diffusion step of duration `dt` for a single solute.
   * Automatically uses the exact 1D fast-path when y is uniform, and full 2D ADI
   * (alternating X->Y / Y->X sweeps) when an aqueous pore or 2D painted mask is present.
   */
  solveSoluteDiffusionStep(CGrid, uGrid, DmapGrid, K, srcU, maskGrid, otherUGrid, otherK, dt, use1D, flipXY) {
    const kVal = Math.max(0.01, K);
    const kOtherVal = Math.max(0.01, otherK || 1.0);
    if (use1D) {
      this.sweepX(CGrid, uGrid, DmapGrid, kVal, srcU, maskGrid, otherUGrid, kOtherVal, dt, 1);
    } else if (flipXY) {
      this.sweepY(CGrid, uGrid, DmapGrid, kVal, srcU, maskGrid, otherUGrid, kOtherVal, dt);
      this.sweepX(CGrid, uGrid, DmapGrid, kVal, srcU, maskGrid, otherUGrid, kOtherVal, dt, this.ny);
    } else {
      this.sweepX(CGrid, uGrid, DmapGrid, kVal, srcU, maskGrid, otherUGrid, kOtherVal, dt, this.ny);
      this.sweepY(CGrid, uGrid, DmapGrid, kVal, srcU, maskGrid, otherUGrid, kOtherVal, dt);
    }
  }

  /**
   * Kinetics of aqueous precipitation / crystallization, redissolution, and interfacial cake deposition.
   * Rates `crystRate` and `dissolRate` are in ms⁻¹ (converted to s⁻¹ via * 1000).
   * Strictly conserves total mass (C_free + C_precip = const).
   */
  applyCrystallizationKinetics(dt, rowOnly = false) {
    const nx = this.nx;
    const ny = this.ny;

    if (this.params.regime !== 'crystallization') {
      let hadPrecip = false;
      for (let i = 0; i < nx * ny; i++) {
        if (this.C_precip_A[i] > 0) {
          this.C_A[i] += this.C_precip_A[i];
          this.C_precip_A[i] = 0;
          hadPrecip = true;
        }
        if (this.C_precip_B[i] > 0) {
          this.C_B[i] += this.C_precip_B[i];
          this.C_precip_B[i] = 0;
          hadPrecip = true;
        }
      }
      if (hadPrecip) this.updatePotentialFromConcentration(false);
      return;
    }

    if (dt <= 0) return;

    const sA = this.params.soluteA;
    const sB = this.params.soluteB;

    const satA = Math.max(0.05, sA.solubilityLimit !== undefined ? sA.solubilityLimit : 1.2);
    const kCrystA = (sA.crystRate !== undefined ? sA.crystRate : 2.5) * 1000.0; // ms^-1 -> s^-1
    const kDissolA = (sA.dissolRate !== undefined ? sA.dissolRate : 0.5) * 1000.0;

    const satB = Math.max(0.05, sB.solubilityLimit !== undefined ? sB.solubilityLimit : 0.6);
    const kCrystB = (sB.crystRate !== undefined ? sB.crystRate : 2.0) * 1000.0;
    const kDissolB = (sB.dissolRate !== undefined ? sB.dissolRate : 0.6) * 1000.0;

    const KA = Math.max(0.01, sA.partitionK);
    const KB = Math.max(0.01, sB.partitionK);
    const yLimit = (rowOnly && this._is1DUniform) ? 1 : ny;

    // 1. Local nucleation / crystallization and dissolution
    for (let y = 0; y < yLimit; y++) {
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
    const driftRateA = Math.min(0.45, 15000.0 * (sA.foulingFactor !== undefined ? sA.foulingFactor : 0.6) * dt);
    const driftRateB = Math.min(0.45, 15000.0 * (sB.foulingFactor !== undefined ? sB.foulingFactor : 0.4) * dt);
    const wallX = Math.max(0, this.memStart - 1);

    if (driftRateA > 1e-9 || driftRateB > 1e-9) {
      for (let y = 0; y < yLimit; y++) {
        for (let x = wallX - 1; x >= 0; x--) {
          const idx = y * nx + x;
          const idxRight = idx + 1;

          if (driftRateA > 0 && this.C_precip_A[idx] > 1e-9) {
            const moveA = this.C_precip_A[idx] * driftRateA;
            this.C_precip_A[idx] -= moveA;
            this.C_precip_A[idxRight] += moveA;
          }
          if (driftRateB > 0 && this.C_precip_B[idx] > 1e-9) {
            const moveB = this.C_precip_B[idx] * driftRateB;
            this.C_precip_B[idx] -= moveB;
            this.C_precip_B[idxRight] += moveB;
          }
        }
      }
    }

    this.updatePotentialFromConcentration(rowOnly);
  }

  /**
   * Advances the coupled PDE + crystallization + history by ONE fixed physical integration step `dt`.
   * Completely independent of `speedMultiplier` and animation frame rate.
   */
  stepFixed(dt = this.fixedDt, deferRowSync = false) {
    if (this.params.hasChannel && this._is1DUniform) {
      this.syncUniformRows();
      this._is1DUniform = false;
    }

    const use1D = this._is1DUniform && !this.params.hasChannel;
    const KA = this.params.soluteA.partitionK;
    const KB = this.params.soluteB.partitionK;
    const srcUA = this.params.soluteA.initialConc || 1.5;
    const srcUB = this.params.soluteB.initialConc || 1.0;

    if (this._soluteFlip) {
      this.solveSoluteDiffusionStep(this.C_B, this.u_B, this.Dmap_B, KB, srcUB, this.mask_B, this.u_A, KA, dt, use1D, this._adiFlip);
      this.solveSoluteDiffusionStep(this.C_A, this.u_A, this.Dmap_A, KA, srcUA, this.mask_A, this.u_B, KB, dt, use1D, this._adiFlip);
    } else {
      this.solveSoluteDiffusionStep(this.C_A, this.u_A, this.Dmap_A, KA, srcUA, this.mask_A, this.u_B, KB, dt, use1D, this._adiFlip);
      this.solveSoluteDiffusionStep(this.C_B, this.u_B, this.Dmap_B, KB, srcUB, this.mask_B, this.u_A, KA, dt, use1D, this._adiFlip);
    }

    this._adiFlip = !this._adiFlip;
    this._soluteFlip = !this._soluteFlip;

    if (this.params.regime === 'crystallization') {
      this.applyCrystallizationKinetics(dt, use1D);
    }

    // Recompute concentration-dependent mobility inside the fixed step so crystallization & chi_AB
    // remain 100% invariant to playback speedMultiplier.
    if (this.params.regime === 'crystallization' || Math.abs(this.params.interactAB || 0) > 1e-4) {
      this.buildDiffusionMapForSolute(this.params.soluteA, this.Dmap_A, this.C_B, use1D);
      this.buildDiffusionMapForSolute(this.params.soluteB, this.Dmap_B, this.C_A, use1D);
    }

    this.time += dt;
    this.recordFluxMetrics(false, use1D);

    if (use1D && !deferRowSync) {
      this.syncUniformRows();
    }
  }

  /**
   * Advances the simulation by real elapsed seconds `dtReal` scaled by `speedMultiplier`,
   * strictly executing fixed physical steps `this.fixedDt` via a time accumulator.
   *
   * Because `fixedDt` depends only on physical parameters (never on `speedMultiplier`),
   * the numerical PDE solution at any simulated time t = T is invariant to playback speed.
   *
   * Optional `{ maxWallMs }` bounds per-frame CPU time in interactive browser sessions
   * without altering `fixedDt` or losing accuracy.
   */
  step(dtReal = 1 / 30, options = null) {
    const safeDtReal = Math.max(1e-5, Math.min(0.1, dtReal));
    const speed = Math.max(1e-6, this.params.speedMultiplier);
    const dt = this.fixedDt;

    this._timeAccumulator += safeDtReal * speed;

    const maxWallMs = options && options.maxWallMs ? options.maxWallMs : 0;
    const tStart = (maxWallMs > 0 && typeof performance !== 'undefined') ? performance.now() : 0;
    let stepsDone = 0;
    let hitBudget = false;

    while (this._timeAccumulator + 1e-9 * dt >= dt) {
      this.stepFixed(dt, true);
      this._timeAccumulator = Math.max(0.0, this._timeAccumulator - dt);
      stepsDone++;

      if (maxWallMs > 0 && (stepsDone & 7) === 0 && (performance.now() - tStart) >= maxWallMs) {
        hitBudget = true;
        break;
      }
    }

    if (hitBudget) {
      // Prevent accumulator debt spiral while keeping clock strictly equal to simulated steps
      this._timeAccumulator = Math.min(this._timeAccumulator, dt * 0.5);
    }

    if (stepsDone > 0 && this._is1DUniform) {
      this.syncUniformRows();
    }

    this.visualTime += safeDtReal;
    const visualParticleDt = Math.min(0.15, safeDtReal * Math.max(0.35, Math.sqrt(speed / 1e-4)));
    this.updateParticles(visualParticleDt);
  }

  /**
   * Single manual step button helper: always advances by at least one physical fixedDt step.
   */
  stepSingle() {
    const speed = Math.max(1e-6, this.params.speedMultiplier);
    const targetDt = (1 / 30) * speed;
    const nSteps = Math.max(1, Math.min(200, Math.round(targetDt / this.fixedDt)));
    for (let i = 0; i < nSteps; i++) {
      this.stepFixed(this.fixedDt, true);
    }
    if (this._is1DUniform) this.syncUniformRows();
    this.visualTime += 1 / 30;
    this.updateParticles(0.04);
  }

  /**
   * Exact deterministic advancement to physical time `targetTimeSec` in fixed integration steps.
   */
  advanceTo(targetTimeSec) {
    const dt = this.fixedDt;
    while (this.time + 0.5 * dt < targetTimeSec) {
      this.stepFixed(dt, true);
    }
    if (this._is1DUniform) this.syncUniformRows();
  }

  /**
   * Exact physical flux crossing the right membrane interface (memEnd - 1 | memEnd)
   * in units of [mM · cm / s], averaged across y.
   */
  getMembraneExitFluxPhys(solute = 'A') {
    const uGrid = (solute === 'B') ? this.u_B : this.u_A;
    const DmapGrid = (solute === 'B') ? this.Dmap_B : this.Dmap_A;
    const xL = this.memEnd - 1;
    const xR = this.memEnd;
    if (xL < 0 || xR >= this.nx) return 0;

    const yLimit = this._is1DUniform ? 1 : this.ny;
    let fluxSum = 0;
    for (let y = 0; y < yLimit; y++) {
      const idxL = y * this.nx + xL;
      const idxR = idxL + 1;
      const dL = DmapGrid[idxL];
      const dR = DmapGrid[idxR];
      const dFace = (dL + dR > 0) ? (2.0 * dL * dR) / (dL + dR) : 0;
      fluxSum += dFace * (uGrid[idxL] - uGrid[idxR]) * this.dxCm;
    }
    return fluxSum / yLimit;
  }

  /**
   * Computes and caches the positive roots μ_n of the exact Crank / Carslaw–Jaeger
   * closed-box finite-slab eigenvalue equation:
   *   (α_D α_R μ² - 1) sin(μ) - (α_D + α_R) μ cos(μ) = 0
   * where α_D = L_D / (K d) and α_R = L_R / (K d).
   */
  _getClosedBoxRoots(aD, aR, nRoots = 14) {
    const key = `${aD.toFixed(5)}_${aR.toFixed(5)}_${nRoots}`;
    const cached = this._rootCache.get(key);
    if (cached) return cached;

    const f = (m) => (aD * aR * m * m - 1.0) * Math.sin(m) - (aD + aR) * m * Math.cos(m);
    const roots = [];
    const muEst1 = Math.sqrt(1.0 / Math.max(1e-6, aD) + 1.0 / Math.max(1e-6, aR));
    const fineStep = Math.max(1e-4, Math.min(0.04, 0.2 * muEst1));

    let prevM = 1e-6;
    let prevF = f(prevM);
    let m = fineStep;
    const maxM = (nRoots + 4) * Math.PI;

    while (roots.length < nRoots && m < maxM) {
      const curF = f(m);
      if (prevF * curF <= 0) {
        let lo = prevM, hi = m, fLo = prevF;
        for (let it = 0; it < 52; it++) {
          const mid = 0.5 * (lo + hi);
          const fMid = f(mid);
          if (fLo * fMid <= 0) {
            hi = mid;
          } else {
            lo = mid;
            fLo = fMid;
          }
        }
        roots.push(0.5 * (lo + hi));
      }
      prevM = m;
      prevF = curF;
      m += (roots.length === 0 ? fineStep : 0.08);
    }

    if (this._rootCache.size > 64) this._rootCache.clear();
    this._rootCache.set(key, roots);
    return roots;
  }

  /**
   * Exact analytical Crank / Carslaw–Jaeger Sturm–Liouville closed-box solution for a membrane
   * of thickness d, partition K, and diffusivity D_mem connecting finite donor (L_D) and receiver (L_R)
   * chambers in ideal Infinite Dilution (chi_AB = 0, no painted masks).
   * Matches the 2D numerical PDE solver to ~0.1–0.3% from lag-time breakthrough to equilibrium.
   */
  getAnalyticalReceiverAt(solute = 'A', tSec = this.time) {
    if (!Number.isFinite(tSec) || tSec <= 0) return { conc: 0, flux: 0, cEq: 0, tauLag: 0 };

    const spec = (solute === 'B') ? this.params.soluteB : this.params.soluteA;
    const c0 = spec.initialConc !== undefined ? spec.initialConc : (solute === 'B' ? 1.0 : 1.5);
    const { rh, dWaterCm2s, dMemCm2s } = this.computePhysicalDiffusivities(spec);

    const nMem = Math.max(1, this.memEnd - this.memStart);
    const L_D = this.memStart * this.dxCm;
    const d = nMem * this.dxCm;
    const L_R = (this.nx - this.memEnd) * this.dxCm;

    const K = Math.max(0.01, spec.partitionK);
    let dEffMem = dMemCm2s;
    let kEff = K;

    if (this.params.hasChannel) {
      const { areaFraction } = this.getChannelBounds();
      const dPore = dWaterCm2s * this.getPoreCutoff(rh);
      const P0 = (1.0 - areaFraction) * (K * dMemCm2s / d) + areaFraction * (dPore / d);
      kEff = (1.0 - areaFraction) * K + areaFraction * 1.0;
      dEffMem = (P0 * d) / Math.max(0.01, kEff);
    }

    const aD = L_D / Math.max(1e-24, kEff * d);
    const aR = L_R / Math.max(1e-24, kEff * d);
    const cEq = c0 * (aD / (aD + 1.0 + aR));
    const tauLag = (d * d) / Math.max(1e-24, 6.0 * dEffMem);
    const rateScale = dEffMem / (d * d);

    const roots = this._getClosedBoxRoots(aD, aR, 14);
    let sumConc = 0.0;
    let sumFlux = 0.0;

    for (let i = 0; i < roots.length; i++) {
      const mu = roots[i];
      const mu2 = mu * mu;
      const exponent = -mu2 * rateScale * tSec;
      if (exponent < -60) break;

      const phi1 = Math.cos(mu) - aD * mu * Math.sin(mu);
      const aD2mu2 = aD * aD * mu2;
      const aR2mu2 = aR * aR * mu2;
      const norm = 0.5 * (1.0 + aD2mu2 + aD + aR * (1.0 + aD2mu2) / (1.0 + aR2mu2));
      const coeff = (aD * phi1) / norm;
      const eTerm = Math.exp(exponent);

      sumConc += coeff * eTerm;
      sumFlux += -coeff * (mu2 * rateScale) * eTerm;
    }

    return {
      conc: Math.max(0.0, cEq + c0 * sumConc),
      flux: Math.max(0.0, c0 * sumFlux),
      cEq,
      tauLag
    };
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

  recordFluxMetrics(force = false, rowOnly = false) {
    const n = this.timeHistory.length;
    const lastTime = n > 0 ? this.timeHistory[n - 1] : -1;
    const actualDt = n > 0 ? (this.time - lastTime) : 0;

    if (!force && n > 0 && actualDt + 1e-12 < this.historySampleInterval) {
      return;
    }

    const yLimit = (rowOnly && this._is1DUniform) ? 1 : this.ny;
    let rightMassA = 0, rightMassB = 0;
    let count = 0;
    for (let y = 0; y < yLimit; y++) {
      const rowOffset = y * this.nx;
      for (let x = this.memEnd; x < this.nx; x++) {
        rightMassA += this.C_A[rowOffset + x];
        rightMassB += this.C_B[rowOffset + x];
        count++;
      }
    }
    const avgRightConcA = count > 0 ? rightMassA / count : 0;
    const avgRightConcB = count > 0 ? rightMassB / count : 0;

    let instantFluxA = 0, instantFluxB = 0;
    if (n > 0 && actualDt > 1e-12) {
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
    if (!Number.isFinite(lagSec) || lagSec <= 0) return '0.0 µs';
    if (lagSec < 1e-6) {
      const ns = lagSec * 1e9;
      return ns < 1 ? '< 1 ns' : `${Math.round(ns)} ns`;
    }
    if (lagSec < 1e-5) return `${(lagSec * 1e6).toFixed(1)} µs`;
    if (lagSec < 0.001) return `${(lagSec * 1e6).toFixed(0)} µs`;
    if (lagSec < 1) return `${(lagSec * 1000).toFixed(2)} ms`;
    if (lagSec < 60) return `${lagSec.toFixed(2)} s`;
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
    if (this._is1DUniform) {
      this.syncUniformRows();
      this._is1DUniform = false;
    }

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
