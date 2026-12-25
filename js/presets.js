/**
 * presets.js - Single source of truth for default simulation state,
 * solute presets (with experimental logP, pKa, and intrinsic solubility S_0),
 * lipid bilayer presets, minisimulator presets, and Classroom Lab Scenarios.
 *
 * Physical time scale:
 * - `speedMultiplier` is in physical simulated seconds per real second [s_phys / s_real],
 *   spanning 10 µs/s (1e-5) to 100 ms/s (1e-1) to directly resolve nanoscale bilayer
 *   lag times (τ_lag ~ 66 µs for fluid POPC, ~944 µs for rigid DPPC gel).
 * - Crystallization/dissolution rates (`crystRate`, `dissolRate`) are expressed in ms⁻¹
 *   so Damköhler ratios Da = k_cryst · τ_eq ~ O(1) on the bilayer transport timescale.
 *
 * Literature-Guided Presets & Ionization (v1.5.0):
 * - `partitionK` is the intrinsic neutral/isoelectric lipid-water partition coefficient K_0 = 10^(log P).
 * - `solubilityLimit` is the intrinsic aqueous solubility S_0 [mM] of the uncharged/isoelectric form;
 *   effective pH-dependent solubility follows Henderson–Hasselbalch: S(pH) = min(S_0 / f_0(pH), 100 * S_0).
 * - D_mem is decoupled from K_0 (gammaMem = 2.16e-4) so lipophilicity K affects partitioning, not core mobility.
 * - Literature-guided reference values (Avdeef 2012, PubChem, Kučerka et al. 2011, Pagliara et al. 1998):
 *   * Ibuprofen     (acid,       pKa 4.45):      logP = +3.50 (K_0 = 3162), S_0 = 0.22 mM  -> D(7.4) = 3.54, P_m(7.4) = 3.49e-3 cm/s
 *   * Caffeine      (neutral):                   logP = -0.07 (K_0 = 0.85), S_0 = 110 mM   -> D(7.4) = 0.85, P_m(7.4) = 7.93e-4 cm/s
 *   * Carbamazepine (neutral, BCS II):           K_0 = 3.50 (didactic†),    S_0 = 1.00 mM  -> P_m = 3.28e-3 cm/s (†exp. logP ≈ 2.45)
 *   * Lidocaine     (base,       pKa 7.90):      logP = +2.44 (K_0 = 275),  S_0 = 14.0 mM  -> D(7.4) = 66.2, P_m(7.4) = 6.20e-2 cm/s
 *   * Propranolol   (base,       pKa 9.45):      logP = +3.48 (K_0 = 3020), S_0 = 0.25 mM  -> D(7.4) = 26.7, P_m(7.4) = 2.32e-2 cm/s
 *   * Cetirizine    (zwitterion, pKa 2.90/8.00): logK_iso = -1.30 (didactic‡), S_0 = 0.40 mM -> P_m(7.4) = 2.07e-5 cm/s (‡Pagliara 1998)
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

export const PH_PRESETS = Object.freeze({
  phys_74:     { pHDonor: 7.4, pHReceiver: 7.4, pHLinked: true },
  stomach_blood: { pHDonor: 2.0, pHReceiver: 7.4, pHLinked: false },
  duodenum_blood: { pHDonor: 5.0, pHReceiver: 7.4, pHLinked: false },
  intestine_blood: { pHDonor: 6.8, pHReceiver: 7.4, pHLinked: false },
  blood_lysosome: { pHDonor: 7.4, pHReceiver: 5.0, pHLinked: false }
});

export const DEFAULT_PARAMS = Object.freeze({
  regime: 'crystallization', // 'infinite_dilution' | 'crystallization'
  ionizationEnabled: true,   // Henderson–Hasselbalch pH / pKa ionization active by default (v1.5.0)
  pHDonor: 7.4,              // Donor compartment aqueous pH (physiological plasma / buffer)
  pHReceiver: 7.4,           // Receiver compartment aqueous pH
  pHLinked: true,            // Keep donor & receiver pH synchronized unless asymmetric gradient selected
  lipidPreset: 'popc',       // 'popc', 'popc_chol', 'dppc_gel', 'ecoli', 'sphingomyelin'
  tempC: 37.0,               // 37°C physiological human body temperature
  order: 0.60,               // POPC lipid order parameter S
  fluidity: 0.55,            // POPC membrane fluidity eta
  thicknessNm: 3.9,          // Overall bilayer thickness (nm) (POPC: D_HH ≈ 3.9 nm, Kučerka et al. 2011)
  hasChannel: false,         // Transmembrane aqueous pore channel
  speedMultiplier: 1e-4,     // 100 µs/s physical bilayer time per real second

  // Cross-solute interaction (-1.0: Co-transport, 0.0: Independent, +1.0: Steric crowding)
  interactAB: 0.25,

  // Solute A (Default: Ibuprofen — Weak Acid, pKa = 4.45, logP = +3.50, Blue)
  soluteA: Object.freeze({
    id: 'A',
    presetKey: 'ibuprofen',
    name: 'Ibuprofen',
    ionType: 'acid',          // 'neutral' | 'acid' | 'base' | 'zwitterion'
    pKa: 4.45,                // Acidic pKa (or pKa1 for zwitterion)
    pKa2: 9.00,               // Basic pKa2 (used only when ionType === 'zwitterion')
    partitionK: 3162.28,      // Intrinsic neutral K_0 = 10^(3.50); D(7.4) = 3.54
    initialConc: 1.5,
    dBase25C: 2.30,
    soluteShape: 'disc',
    aspectRatio: 2.4,
    mwDa: 206,
    radiusNm: 0.43,
    manualRadiusOverride: false,
    hydration: 0.20,
    solubilityLimit: 0.22,    // Intrinsic neutral solubility S_0 [mM] -> S(5.0) = 1.00 mM, S(7.4) = 22.0 mM
    crystRate: 2.50,          // ms⁻¹ (scaled Damköhler kinetics on bilayer timescale)
    dissolRate: 0.50,         // ms⁻¹
    foulingFactor: 0.60,
    color: '#0077ff'
  }),

  // Solute B (Default: Caffeine — Neutral, logP = -0.07, Red)
  soluteB: Object.freeze({
    id: 'B',
    presetKey: 'caffeine',
    name: 'Caffeine',
    ionType: 'neutral',
    pKa: 7.00,
    pKa2: 9.00,
    partitionK: 0.8511,       // Intrinsic K_0 = 10^(-0.07)
    initialConc: 1.0,
    dBase25C: 2.30,
    soluteShape: 'sphere',
    aspectRatio: 1.0,
    mwDa: 194,
    radiusNm: 0.43,
    manualRadiusOverride: false,
    hydration: 0.65,
    solubilityLimit: 110.0,   // Experimental aqueous solubility ~110 mM (~21.6 g/L, PubChem)
    crystRate: 2.00,          // ms⁻¹
    dissolRate: 0.60,         // ms⁻¹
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
  ibuprofen:     { presetKey: 'ibuprofen',     name: 'Ibuprofen',     ionType: 'acid',       pKa: 4.45, pKa2: 9.00, mwDa: 206,  soluteShape: 'disc',   aspectRatio: 2.4, partitionK: 3162.28, hydration: 0.20, solubilityLimit: 0.22 },
  caffeine:      { presetKey: 'caffeine',      name: 'Caffeine',      ionType: 'neutral',    pKa: 7.00, pKa2: 9.00, mwDa: 194,  soluteShape: 'sphere', aspectRatio: 1.0, partitionK: 0.8511,  hydration: 0.65, solubilityLimit: 110.0 },
  carbamazepine: { presetKey: 'carbamazepine', name: 'Carbamazepine', ionType: 'neutral',    pKa: 7.00, pKa2: 9.00, mwDa: 236,  soluteShape: 'disc',   aspectRatio: 2.0, partitionK: 3.50,    hydration: 0.25, solubilityLimit: 1.00 },
  lidocaine:     { presetKey: 'lidocaine',     name: 'Lidocaine',     ionType: 'base',       pKa: 7.90, pKa2: 9.00, mwDa: 234,  soluteShape: 'rod',    aspectRatio: 2.0, partitionK: 275.42,  hydration: 0.25, solubilityLimit: 14.0 },
  propranolol:   { presetKey: 'propranolol',   name: 'Propranolol',   ionType: 'base',       pKa: 9.45, pKa2: 10.5, mwDa: 259,  soluteShape: 'disc',   aspectRatio: 2.2, partitionK: 3019.95, hydration: 0.25, solubilityLimit: 0.25 },
  cetirizine:    { presetKey: 'cetirizine',    name: 'Cetirizine',    ionType: 'zwitterion', pKa: 2.90, pKa2: 8.00, mwDa: 389,  soluteShape: 'disc',   aspectRatio: 2.3, partitionK: 0.0501,  hydration: 0.85, solubilityLimit: 0.40 },
  water:         { presetKey: 'water',         name: 'Water',         ionType: 'neutral',    pKa: 7.00, pKa2: 9.00, mwDa: 18,   soluteShape: 'sphere', aspectRatio: 1.0, partitionK: 0.20,    hydration: 0.90, solubilityLimit: 3.00 },
  ion:           { presetKey: 'ion',           name: 'Ion Na⁺/Cl⁻',   ionType: 'neutral',    pKa: 7.00, pKa2: 9.00, mwDa: 30,   soluteShape: 'sphere', aspectRatio: 1.0, partitionK: 0.01,    hydration: 0.95, solubilityLimit: 4.00 },
  small_organic: { presetKey: 'small_organic', name: 'Small Organic', ionType: 'neutral',    pKa: 7.00, pKa2: 9.00, mwDa: 100,  soluteShape: 'rod',    aspectRatio: 1.8, partitionK: 1.00,    hydration: 0.40, solubilityLimit: 1.50 },
  macrocycle:    { presetKey: 'macrocycle',    name: 'Macrocycle',    ionType: 'neutral',    pKa: 7.00, pKa2: 9.00, mwDa: 1000, soluteShape: 'disc',   aspectRatio: 3.0, partitionK: 15.85,   hydration: 0.30, solubilityLimit: 0.50 },
  biopolymer:    { presetKey: 'biopolymer',    name: 'Biopolymer',    ionType: 'neutral',    pKa: 7.00, pKa2: 9.00, mwDa: 3000, soluteShape: 'rod',    aspectRatio: 4.0, partitionK: 0.10,    hydration: 0.80, solubilityLimit: 0.20 }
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
  caffeine: 0.85,
  neutral: 1.00,
  ibuprofen: 3.54,
  steroid: 15.00
};

/**
 * Complete deterministic scenario definitions.
 * Every scenario starts from cloneDefaultParams() and applies only its overrides,
 * guaranteeing zero state leakage when switching back and forth.
 */
export const VALID_METRIC_KEYS = [
  'dwat', 'dmem', 'peff', 'logk', 'logd', 'f0', 'trap', 'logp', 'csat', 'precip', 'lag'
];

export const LAB_SCENARIOS = {
  // Classroom Lab Scenarios (1-click alignment with STUDENT_LAB_WORKSHEET & 30-min Pilot)
  lab_popc_dilute: {
    group: 'lab',
    hintKey: 'hint_lab_popc_dilute',
    focusMetrics: ['peff', 'logd', 'lag'],
    basicExplainKey: 'basic_explain_lab_popc_dilute',
    watchTrendKey: 'watch_trend_lab_popc_dilute',
    overrides: {
      regime: 'infinite_dilution',
      ionizationEnabled: true,
      pHDonor: 7.4,
      pHReceiver: 7.4,
      pHLinked: true,
      lipidPreset: 'popc',
      ...LIPID_PRESETS.popc,
      interactAB: 0.0,
      speedMultiplier: 1e-4
    }
  },
  lab_dppc_gel: {
    group: 'lab',
    hintKey: 'hint_lab_dppc_gel',
    focusMetrics: ['lag', 'dmem', 'peff'],
    basicExplainKey: 'basic_explain_lab_dppc_gel',
    watchTrendKey: 'watch_trend_lab_dppc_gel',
    overrides: {
      regime: 'infinite_dilution',
      ionizationEnabled: true,
      pHDonor: 7.4,
      pHReceiver: 7.4,
      pHLinked: true,
      lipidPreset: 'dppc_gel',
      ...LIPID_PRESETS.dppc_gel,
      interactAB: 0.0,
      speedMultiplier: 1e-3
    }
  },
  lab_bcs2_cryst: {
    group: 'lab',
    hintKey: 'hint_lab_bcs2_cryst',
    focusMetrics: ['precip', 'csat', 'peff'],
    basicExplainKey: 'basic_explain_lab_bcs2_cryst',
    watchTrendKey: 'watch_trend_lab_bcs2_cryst',
    overrides: {
      regime: 'crystallization',
      ionizationEnabled: true,
      pHDonor: 7.4,
      pHReceiver: 7.4,
      pHLinked: true,
      lipidPreset: 'popc',
      ...LIPID_PRESETS.popc,
      interactAB: 0.0,
      speedMultiplier: 1e-4,
      soluteA: {
        ...SOLUTE_PRESETS.carbamazepine,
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
    focusMetrics: ['peff', 'dmem', 'lag'],
    basicExplainKey: 'basic_explain_lab_crowding',
    watchTrendKey: 'watch_trend_lab_crowding',
    overrides: {
      regime: 'infinite_dilution',
      ionizationEnabled: true,
      pHDonor: 7.4,
      pHReceiver: 7.4,
      pHLinked: true,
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
    focusMetrics: ['peff', 'dmem', 'lag'],
    basicExplainKey: 'basic_explain_lab_cotransport',
    watchTrendKey: 'watch_trend_lab_cotransport',
    overrides: {
      regime: 'infinite_dilution',
      ionizationEnabled: true,
      pHDonor: 7.4,
      pHReceiver: 7.4,
      pHLinked: true,
      lipidPreset: 'popc',
      ...LIPID_PRESETS.popc,
      interactAB: -0.60,
      speedMultiplier: 1e-4,
      soluteA: { initialConc: 2.0 },
      soluteB: { initialConc: 2.0 }
    }
  },
  lab_ph_partition: {
    group: 'lab',
    hintKey: 'hint_lab_ph_partition',
    focusMetrics: ['logd', 'f0', 'peff'],
    basicExplainKey: 'basic_explain_lab_ph_partition',
    watchTrendKey: 'watch_trend_lab_ph_partition',
    overrides: {
      regime: 'infinite_dilution',
      ionizationEnabled: true,
      pHDonor: 7.4,
      pHReceiver: 7.4,
      pHLinked: true,
      lipidPreset: 'popc',
      ...LIPID_PRESETS.popc,
      interactAB: 0.0,
      speedMultiplier: 1e-4,
      soluteA: { ...SOLUTE_PRESETS.ibuprofen, initialConc: 1.5 },
      soluteB: { ...SOLUTE_PRESETS.cetirizine, initialConc: 1.5 }
    }
  },
  lab_ion_trapping: {
    group: 'lab',
    hintKey: 'hint_lab_ion_trapping',
    focusMetrics: ['trap', 'f0', 'peff'],
    basicExplainKey: 'basic_explain_lab_ion_trapping',
    watchTrendKey: 'watch_trend_lab_ion_trapping',
    overrides: {
      regime: 'infinite_dilution',
      ionizationEnabled: true,
      pHDonor: 2.0,
      pHReceiver: 7.4,
      pHLinked: false,
      lipidPreset: 'popc',
      ...LIPID_PRESETS.popc,
      interactAB: 0.0,
      speedMultiplier: 1e-4,
      soluteA: { ...SOLUTE_PRESETS.ibuprofen, initialConc: 1.5 },
      soluteB: { ...SOLUTE_PRESETS.lidocaine, initialConc: 1.5 }
    }
  },
  lab_lysosome_trapping: {
    group: 'lab',
    hintKey: 'hint_lab_lysosome_trapping',
    focusMetrics: ['trap', 'f0', 'peff'],
    basicExplainKey: 'basic_explain_lab_lysosome_trapping',
    watchTrendKey: 'watch_trend_lab_lysosome_trapping',
    overrides: {
      regime: 'infinite_dilution',
      ionizationEnabled: true,
      pHDonor: 7.4,
      pHReceiver: 5.0,
      pHLinked: false,
      lipidPreset: 'popc',
      ...LIPID_PRESETS.popc,
      interactAB: 0.0,
      speedMultiplier: 1e-4,
      soluteA: { ...SOLUTE_PRESETS.propranolol, initialConc: 1.0 },
      soluteB: { ...SOLUTE_PRESETS.ibuprofen, initialConc: 1.0 }
    }
  },

  // General & Legacy Presets
  default: {
    group: 'general',
    hintKey: 'hint_default',
    focusMetrics: ['peff', 'logd', 'lag'],
    basicExplainKey: 'basic_explain_default',
    watchTrendKey: 'watch_trend_default',
    overrides: {}
  },
  lipophilic: {
    group: 'general',
    hintKey: 'hint_lipophilic',
    focusMetrics: ['logd', 'f0', 'peff'],
    basicExplainKey: 'basic_explain_lipophilic',
    watchTrendKey: 'watch_trend_lipophilic',
    overrides: {
      soluteA: { ...SOLUTE_PRESETS.propranolol, initialConc: 1.5 },
      soluteB: { ...SOLUTE_PRESETS.caffeine, initialConc: 1.0 }
    }
  },
  hydrophilic: {
    group: 'general',
    hintKey: 'hint_hydrophilic',
    focusMetrics: ['logd', 'f0', 'peff'],
    basicExplainKey: 'basic_explain_hydrophilic',
    watchTrendKey: 'watch_trend_hydrophilic',
    overrides: {
      soluteA: { ...SOLUTE_PRESETS.cetirizine, initialConc: 1.5 },
      soluteB: { ...SOLUTE_PRESETS.ion, initialConc: 1.0 },
      speedMultiplier: 1e-3
    }
  },
  ordered_gel: {
    group: 'general',
    hintKey: 'hint_lab_dppc_gel',
    focusMetrics: ['lag', 'dmem', 'peff'],
    basicExplainKey: 'basic_explain_ordered_gel',
    watchTrendKey: 'watch_trend_ordered_gel',
    overrides: {
      lipidPreset: 'dppc_gel',
      ...LIPID_PRESETS.dppc_gel,
      speedMultiplier: 1e-3
    }
  },
  fluid_disordered: {
    group: 'general',
    hintKey: 'hint_fluid_disordered',
    focusMetrics: ['lag', 'dmem', 'peff'],
    basicExplainKey: 'basic_explain_fluid_disordered',
    watchTrendKey: 'watch_trend_fluid_disordered',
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
    focusMetrics: ['peff', 'dmem', 'lag'],
    basicExplainKey: 'basic_explain_transmembrane_channel',
    watchTrendKey: 'watch_trend_transmembrane_channel',
    overrides: {
      hasChannel: true,
      speedMultiplier: 1e-5
    }
  }
};
