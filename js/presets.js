/**
 * presets.js - Single source of truth for default simulation state,
 * solute presets, lipid bilayer presets, minisimulator presets, and Classroom Lab Scenarios.
 *
 * Physical time scale:
 * - `speedMultiplier` is in physical simulated seconds per real second [s_phys / s_real],
 *   spanning 10 µs/s (1e-5) to 100 ms/s (1e-1) to directly resolve nanoscale bilayer
 *   lag times (τ_lag ~ 66 µs for fluid POPC, ~944 µs for rigid DPPC gel).
 * - Crystallization/dissolution rates (`crystRate`, `dissolRate`) are expressed in ms⁻¹
 *   so Damköhler ratios Da = k_cryst · τ_eq ~ O(1) on the bilayer transport timescale.
 */

export const SPEED_RANGE = Object.freeze({
  min: 1e-5, // 10 µs/s
  max: 1e-1  // 100 ms/s
});

export const SPEED_PRESETS = Object.freeze([
  { rate: 1e-5, label: '10 µs/s' },
  { rate: 1e-4, label: '100 µs/s' },
  { rate: 1e-3, label: '1 ms/s' },
  { rate: 1e-2, label: '10 ms/s' },
  { rate: 1e-1, label: '100 ms/s ⚡' }
]);

export const DEFAULT_PARAMS = Object.freeze({
  regime: 'crystallization', // 'infinite_dilution' | 'crystallization'
  lipidPreset: 'popc',       // 'popc', 'popc_chol', 'dppc_gel', 'ecoli', 'sphingomyelin'
  tempC: 37.0,               // 37°C physiological human body temperature
  order: 0.60,               // POPC lipid order parameter S
  fluidity: 0.55,            // POPC membrane fluidity eta
  thicknessNm: 3.9,          // Hydrophobic core thickness (nm)
  hasChannel: false,         // Transmembrane aqueous pore channel
  speedMultiplier: 1e-4,     // 100 µs/s physical bilayer time per real second

  // Cross-solute interaction (-1.0: Co-transport, 0.0: Independent, +1.0: Steric crowding)
  interactAB: 0.25,

  // Solute A (Default: Lipophilic Ibuprofen, Blue)
  soluteA: Object.freeze({
    id: 'A',
    presetKey: 'ibuprofen',
    name: 'Ibuprofen',
    partitionK: 3.05,
    initialConc: 1.5,
    dBase25C: 2.30,
    soluteShape: 'disc',
    aspectRatio: 2.4,
    mwDa: 206,
    radiusNm: 0.43,
    manualRadiusOverride: false,
    hydration: 0.20,
    membraneAffinity: 0.85,
    solubilityLimit: 1.20,
    crystRate: 2.50,    // ms⁻¹ (scaled Damköhler kinetics on bilayer timescale)
    dissolRate: 0.50,   // ms⁻¹
    foulingFactor: 0.60,
    color: '#0077ff'
  }),

  // Solute B (Default: Hydrophilic Caffeine, Red)
  soluteB: Object.freeze({
    id: 'B',
    presetKey: 'caffeine',
    name: 'Caffeine',
    partitionK: 0.15,
    initialConc: 1.0,
    dBase25C: 2.10,
    soluteShape: 'sphere',
    aspectRatio: 1.0,
    mwDa: 194,
    radiusNm: 0.43,
    manualRadiusOverride: false,
    hydration: 0.65,
    membraneAffinity: 0.15,
    solubilityLimit: 0.60,
    crystRate: 2.00,    // ms⁻¹
    dissolRate: 0.60,   // ms⁻¹
    foulingFactor: 0.40,
    color: '#ff3344'
  })
});

export function cloneDefaultParams() {
  return {
    ...DEFAULT_PARAMS,
    soluteA: { ...DEFAULT_PARAMS.soluteA },
    soluteB: { ...DEFAULT_PARAMS.soluteB }
  };
}

export const SOLUTE_PRESETS = {
  ibuprofen:     { presetKey: 'ibuprofen',     name: 'Ibuprofen',     mwDa: 206,  soluteShape: 'disc',   aspectRatio: 2.4, partitionK: 3.05, hydration: 0.20, membraneAffinity: 0.85, solubilityLimit: 1.20 },
  caffeine:      { presetKey: 'caffeine',      name: 'Caffeine',      mwDa: 194,  soluteShape: 'sphere', aspectRatio: 1.0, partitionK: 0.15, hydration: 0.65, membraneAffinity: 0.15, solubilityLimit: 0.60 },
  water:         { presetKey: 'water',         name: 'Water',         mwDa: 18,   soluteShape: 'sphere', aspectRatio: 1.0, partitionK: 0.20, hydration: 0.90, membraneAffinity: 0.05, solubilityLimit: 3.00 },
  ion:           { presetKey: 'ion',           name: 'Ion Na⁺/Cl⁻',   mwDa: 30,   soluteShape: 'sphere', aspectRatio: 1.0, partitionK: 0.05, hydration: 0.95, membraneAffinity: 0.01, solubilityLimit: 4.00 },
  small_organic: { presetKey: 'small_organic', name: 'Small Organic', mwDa: 100,  soluteShape: 'rod',    aspectRatio: 1.8, partitionK: 0.80, hydration: 0.40, membraneAffinity: 0.40, solubilityLimit: 1.50 },
  macrocycle:    { presetKey: 'macrocycle',    name: 'Macrocycle',    mwDa: 1000, soluteShape: 'disc',   aspectRatio: 3.0, partitionK: 2.20, hydration: 0.30, membraneAffinity: 0.70, solubilityLimit: 0.50 },
  biopolymer:    { presetKey: 'biopolymer',    name: 'Biopolymer',    mwDa: 3000, soluteShape: 'rod',    aspectRatio: 4.0, partitionK: 0.10, hydration: 0.80, membraneAffinity: 0.10, solubilityLimit: 0.20 }
};

export const LIPID_PRESETS = {
  popc:          { order: 0.60, fluidity: 0.55, thicknessNm: 3.9, tempC: 37.0 },
  popc_chol:     { order: 0.80, fluidity: 0.38, thicknessNm: 4.4, tempC: 37.0 },
  dppc_gel:      { order: 0.90, fluidity: 0.15, thicknessNm: 4.8, tempC: 25.0 },
  ecoli:         { order: 0.52, fluidity: 0.62, thicknessNm: 3.7, tempC: 37.0 },
  sphingomyelin: { order: 0.85, fluidity: 0.28, thicknessNm: 6.0, tempC: 37.0 }
};

export const MINISIM_K_PRESETS = {
  hydrophilic: 0.05,
  caffeine: 0.15,
  neutral: 1.00,
  ibuprofen: 3.05,
  steroid: 15.00
};

/**
 * Complete deterministic scenario definitions.
 * Every scenario starts from cloneDefaultParams() and applies only its overrides,
 * guaranteeing zero state leakage when switching back and forth.
 */
export const LAB_SCENARIOS = {
  // Classroom Lab Scenarios (1-click alignment with STUDENT_LAB_WORKSHEET & 30-min Pilot)
  lab_popc_dilute: {
    group: 'lab',
    hintKey: 'hint_lab_popc_dilute',
    overrides: {
      regime: 'infinite_dilution',
      lipidPreset: 'popc',
      ...LIPID_PRESETS.popc,
      interactAB: 0.0,
      speedMultiplier: 1e-4
    }
  },
  lab_dppc_gel: {
    group: 'lab',
    hintKey: 'hint_lab_dppc_gel',
    overrides: {
      regime: 'infinite_dilution',
      lipidPreset: 'dppc_gel',
      ...LIPID_PRESETS.dppc_gel,
      interactAB: 0.0,
      speedMultiplier: 1e-3
    }
  },
  lab_bcs2_cryst: {
    group: 'lab',
    hintKey: 'hint_lab_bcs2_cryst',
    overrides: {
      regime: 'crystallization',
      lipidPreset: 'popc',
      ...LIPID_PRESETS.popc,
      interactAB: 0.0,
      speedMultiplier: 1e-4,
      soluteA: {
        initialConc: 3.0,
        solubilityLimit: 1.00,
        crystRate: 4.00,
        foulingFactor: 0.80
      }
    }
  },
  lab_crowding: {
    group: 'lab',
    hintKey: 'hint_lab_crowding',
    overrides: {
      regime: 'infinite_dilution',
      lipidPreset: 'popc',
      ...LIPID_PRESETS.popc,
      interactAB: 0.80,
      speedMultiplier: 1e-4,
      soluteA: { initialConc: 2.0 },
      soluteB: { initialConc: 2.0 }
    }
  },
  lab_cotransport: {
    group: 'lab',
    hintKey: 'hint_lab_cotransport',
    overrides: {
      regime: 'infinite_dilution',
      lipidPreset: 'popc',
      ...LIPID_PRESETS.popc,
      interactAB: -0.60,
      speedMultiplier: 1e-4,
      soluteA: { initialConc: 2.0 },
      soluteB: { initialConc: 2.0 }
    }
  },

  // General & Legacy Presets (100% backward compatible with tests)
  default: {
    group: 'general',
    hintKey: 'hint_default',
    overrides: {}
  },
  lipophilic: {
    group: 'general',
    hintKey: 'hint_lipophilic',
    overrides: {
      soluteA: { partitionK: 3.5 },
      soluteB: { partitionK: 0.2 }
    }
  },
  hydrophilic: {
    group: 'general',
    hintKey: 'hint_hydrophilic',
    overrides: {
      soluteA: { partitionK: 0.15 },
      soluteB: { partitionK: 0.10 },
      speedMultiplier: 1e-3
    }
  },
  ordered_gel: {
    group: 'general',
    hintKey: 'hint_lab_dppc_gel',
    overrides: {
      lipidPreset: 'dppc_gel',
      ...LIPID_PRESETS.dppc_gel,
      speedMultiplier: 1e-3
    }
  },
  fluid_disordered: {
    group: 'general',
    hintKey: 'hint_fluid_disordered',
    overrides: {
      lipidPreset: 'popc',
      order: 0.20,
      fluidity: 0.85,
      thicknessNm: 3.9,
      tempC: 37.0,
      speedMultiplier: 1e-4
    }
  },
  transmembrane_channel: {
    group: 'general',
    hintKey: 'hint_channel',
    overrides: {
      hasChannel: true,
      speedMultiplier: 1e-5
    }
  }
};
