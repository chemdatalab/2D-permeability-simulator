/**
 * i18n.js - Lightweight zero-build EN/CZ localization and contextual (i) help content.
 * Default language is English (for international OER); Czech can be toggled
 * with 1 click or preselected via URL query ?lang=cz (e.g. for UPOL classroom pilot).
 */

export const TRANSLATIONS = {
  en: {
    // Brand & Header
    app_title: '2D Membrane Permeability Simulator',
    app_badge: 'Dual-Solute',
    app_subtitle: 'Diffusion, Solubility Limits, Crystallization Kinetics & Bilayer Transport',
    ui_mode_label: 'Mode:',
    mode_basic: '🌱 Basic',
    mode_classroom: '🎓 Classroom',
    mode_expert: '🔬 Expert',
    regime_label: 'Regime:',
    regime_dilute: '💧 Infinite Dilution',
    regime_cryst: '💎 Crystallization',
    preset_label: 'Scenario:',
    optgroup_lab: '🎓 Classroom Lab Scenarios',
    optgroup_general: '🧪 General Presets',
    preset_lab_popc_dilute: 'Lab 2a: Overton & POPC Fluid (Infinite Dilution)',
    preset_lab_dppc_gel: 'Lab 2b: Rigid DPPC Gel & Lag Time (25°C, 4.8 nm)',
    preset_lab_bcs2_cryst: 'Lab 3: BCS II Supersaturation & Cake Layer (Carbamazepine)',
    preset_lab_crowding: 'Lab 4a: Excipient Steric Crowding (χ = +0.80)',
    preset_lab_cotransport: 'Lab 4b: Co-Transport Enhancer (χ = −0.60)',
    preset_lab_ph_partition: 'Lab 5a: pH-Partitioning & Zwitterion (Ibuprofen vs. Cetirizine)',
    preset_lab_ion_trapping: 'Lab 5b: GI Ion Trapping (Stomach pH 2.0 → Blood pH 7.4)',
    preset_lab_lysosome_trapping: 'Lab 5c: Lysosomal Trapping (Blood pH 7.4 → Lysosome pH 5.0)',
    preset_default: 'Dual-Solute Default (Ibuprofen + Caffeine, pH 7.4)',
    preset_lipophilic: 'Lipophilic Weak Base (Propranolol, pH 7.4)',
    preset_hydrophilic: 'Hydrophilic Barrier (Cetirizine Zwitterion + Ion)',
    preset_ordered_gel: 'Rigid Gel Phase (DPPC, S = 0.90)',
    preset_fluid_disordered: 'Fluid Disordered Phase (High Fluidity)',
    preset_channel: 'Transmembrane Aqueous Pore Channel',
    theme_dark: 'Dark',
    theme_light: 'Light',
    btn_export_csv: 'Export CSV',
    export_profile_csv: '1D Spatial Profile (.csv)',
    export_timeseries_csv: 'Time-Series C_rec & J(t) (.csv)',
    btn_reset: 'Reset',
    nav_minisims: '🔬 Start with K & D Minisimulators ↓',
    nav_theory: '📚 Theory & References ↓',

    // Scenario Hint Banner
    scenario_goal_prefix: 'Observe:',
    hint_default: 'Compare weak-acid Ibuprofen (pKa 4.45, logP +3.50 → D(7.4) = 3.54) and neutral Caffeine (logP −0.07 → D = 0.85) at physiological pH 7.4.',
    hint_lab_popc_dilute: 'Toggle 1D chart between C(x) and scaled concentration u(x) = C/K to see how continuity of u (and μ = μ° + RT ln u) resolves the interface concentration jump.',
    hint_lab_dppc_gel: 'Notice how ordered gel packing (S = 0.90, η = 0.15, d = 4.8 nm) drops D_mem and lengthens the permeation lag time τ_lag compared to fluid POPC.',
    hint_lab_bcs2_cryst: 'Watch supersaturated neutral BCS II Carbamazepine (C₀ = 3.0 mM > S₀ = 1.0 mM) crystallize, form a membrane cake layer, and flatten receiver accumulation ("spring & parachute").',
    hint_lab_crowding: 'Positive χ_AB = +0.80 simulates competitive steric crowding: high Solute B concentration slows Solute A mobility across the interface.',
    hint_lab_cotransport: 'Negative χ_AB = −0.60 simulates a permeation enhancer / co-solvent facilitating transport across the membrane barrier.',
    hint_lab_ph_partition: 'Slide pH from 2 to 10: weak-acid Ibuprofen (pKa 4.45) drops sharply above pKa, while zwitterionic Cetirizine (pKa 2.9 / 8.0) shows a low bell-shaped permeability peaking at pI = 5.45.',
    hint_lab_ion_trapping: 'Stomach (pH 2.0) → Blood (pH 7.4): neutral weak-acid Ibuprofen crosses rapidly and is ion-trapped 889× in blood, while basic Lidocaine (pKa 7.9) is protonated and blocked in the stomach!',
    hint_lab_lysosome_trapping: 'Blood (pH 7.4) → Lysosome (pH 5.0): weak-base Propranolol (pKa 9.45) permeates and accumulates 249× inside the acidic lysosome (lysosomotropism), while weak-acid Ibuprofen is excluded.',
    hint_lipophilic: 'Lipophilic weak base Propranolol (logP +3.48, pKa 9.45) maintains high distribution D(7.4) = 26.7 and rapid passive permeation at blood pH.',
    hint_hydrophilic: 'Zwitterionic Cetirizine (pKa 2.9 / 8.0, BCS Class III) and polar ions are strongly excluded from the hydrophobic bilayer core.',
    hint_fluid_disordered: 'Low lipid order (S = 0.20) and high fluidity (η = 0.85) accelerate intra-membrane diffusion D_mem.',
    hint_channel: 'An aqueous pore spans the bilayer, creating a parallel size-selective pathway that boosts permeability for small hydrophilic solutes.',

    // Viewport Toolbar & Status
    view_label: 'View:',
    view_heatmap: 'Heatmap',
    view_bilayer: 'Bilayer (Micro)',
    display_label: 'Solutes:',
    display_both: 'Both (A+B)',
    display_A: 'Solute A',
    display_B: 'Solute B',
    paint_label: 'Paint:',
    tool_source: 'Source',
    tool_sink: 'Sink',
    tool_erase: 'Erase',
    target_both: 'Target: Both',
    target_A: 'Target: A',
    target_B: 'Target: B',
    status_simulating: 'Simulating',
    status_paused: 'Paused',
    time_label: 'Time t:',
    legend_A: 'A (Blue)',
    legend_B: 'B (Red)',
    legend_low: '0',

    // Chamber Bar
    chamber_donor: '💧 DONOR',
    chamber_membrane: '🛡️ LIPID MEMBRANE',
    chamber_receiver: '💧 RECEIVER',
    badge_cake: '⚠️ Cake Layer',
    badge_pore: '⚡ Aqueous Pore',
    canvas_ph_donor: 'Donor pH {ph}',
    canvas_ph_rec: 'Receiver pH {ph}',

    // Canvas Controls
    rate_label: 'Rate:',
    toggle_isolines: 'Isolines',
    toggle_particles: 'Particles',
    btn_play_title: 'Play / Pause (Space)',
    btn_step_title: 'Single Step (.)',

    // Charts
    chart_profile_title: '1D Spatial Profile',
    chart_profile_sub_cryst: 'Solid/dashed: free monomer | Shaded: precipitate crystals',
    chart_profile_sub_dilute: 'Solid: Solute A | Dashed: Solute B (ideal infinite dilution)',
    chart_profile_sub_u: 'Continuous partition-scaled concentration u(x) = C(x) / K (linked to μ = μ° + RT ln u)',
    chart_btn_plot_c: 'Plot: C(x)',
    chart_btn_plot_u: 'Plot: u(x) = C/K',
    chart_btn_scale_auto: 'Linear Y',
    chart_btn_scale_log: 'Log₁₀ Y',
    chart_acc_title_conc: 'Receiver Accumulation C_rec(t)',
    chart_acc_title_flux: 'Instantaneous Flux J(t)',
    chart_acc_sub_conc: 'Cumulative receiver chamber concentration over time',
    chart_acc_sub_flux: 'Net permeation rate dC_rec / dt into receiver chamber',
    chart_btn_mode_conc: 'Show: Flux J(t)',
    chart_btn_mode_flux: 'Show: C_rec(t)',
    chart_btn_analytical: 'Analytical Ref',
    chart_analytical_legend: 'Analytical',
    chart_analytical_pore_note: '1D Analytical Ref: homogeneous bilayer only (2D pore active)',
    chart_donor_lbl: 'DONOR',
    chart_membrane_lbl: 'MEMBRANE',
    chart_receiver_lbl: 'RECEIVER',
    chart_xaxis_pos: 'Position along membrane axis (x)',
    chart_total_time: 'Elapsed: {t}',
    chart_solute_A: 'Solute A',
    chart_solute_B: 'Solute B',

    // Metrics Table
    metrics_title: 'Comparative Transport Metrics',
    th_metric: 'Metric',
    th_solA: 'Solute A',
    th_solB: 'Solute B',
    m_dwat: 'Water Diff. (D_wat)',
    m_dmem: 'Membrane Diff. (D_mem)',
    m_peff: 'Intrinsic Perm. (P_eff)',
    m_logk: 'Intrinsic (log₁₀ K₀ / log P)',
    m_logd: 'Dist. log₁₀ D(pH_D)',
    m_f0: 'Neutral % (Donor / Rec)',
    m_trap: 'Ion Trap Ratio (C_R / C_D)',
    m_logp: 'Permeability (log₁₀ P_eff)',
    m_csat: 'Eff. Solubility C_sat(pH_D)',
    m_precip: 'Precipitated Fraction',
    m_lag: 'Bilayer Lag Time (τ_lag)',
    metrics_timescale_note: 'Physical bilayer clock: τ_lag = d² / (6 D_mem) (constant donor, sink receiver, initially empty membrane) aligns with C_rec(t).',

    // Sidebar Controls
    sidebar_title: 'Simulation Parameters',
    sidebar_desc_classroom: 'Classroom view shows core parameters (incl. pH/pKa ionization). Switch to Expert for all controls.',
    sidebar_desc_expert: 'Expert view: configure solutes, pH/pKa ionization, crystallization, molecular geometry, and bilayer properties.',
    card_solutes: 'Solutes, Solubility & Kinetics',
    card_ph: 'Aqueous pH & Ionization',
    card_membrane: 'Membrane Properties',
    lbl_enable_ionization: 'Henderson–Hasselbalch Ionization',
    ph_btn_74: 'pH 7.4',
    ph_btn_stomach: 'Stomach 2→7.4',
    ph_btn_intestine: 'Gut 6.8→7.4',
    ph_btn_lysosome: 'Lysosome 7.4→5',
    lbl_ph_donor: 'Donor pH (pH_D)',
    lbl_ph_link: 'Symmetric pH (pH_D = pH_R)',
    lbl_ph_receiver: 'Receiver pH (pH_R)',
    warn_pore_asym: '⚠️ Open aqueous pore leaks ions down ∇C and collapses transmembrane pH ion trapping.',
    lbl_ion_type: 'Acid–Base Ionization',
    ion_neutral: '⚪ Neutral',
    ion_acid: '🔴 Weak Acid (HA)',
    ion_base: '🔵 Weak Base (BH⁺)',
    ion_zwitter: '🟣 Zwitterion (HA±)',
    lbl_pka2: 'Basic pKa₂:',
    tab_solA: 'Solute A',
    tab_solB: 'Solute B',
    tab_interact: 'Interactions',
    lbl_preset_A: 'Solute A Preset',
    lbl_preset_B: 'Solute B Preset',
    lbl_conc_A: 'Initial Donor Conc. (C_A0)',
    lbl_conc_B: 'Initial Donor Conc. (C_B0)',
    conc_reset_hint: 'Changing C₀ restarts t = 0',
    lbl_sat_A: 'Intrinsic Solubility (S₀,A)',
    lbl_sat_B: 'Intrinsic Solubility (S₀,B)',
    lbl_crystrate: 'Crystallization Rate (k_cryst)',
    lbl_fouling: 'Cake Fouling Factor (r_cake)',
    lbl_partition_A: 'Intrinsic log₁₀ K₀ (log P)',
    lbl_partition_B: 'Intrinsic log₁₀ K₀ (log P)',
    lbl_radius_A: 'Hydrodynamic Radius (r_hA)',
    lbl_radius_B: 'Hydrodynamic Radius (r_hB)',
    badge_manual_rh: 'Manual ↺',
    lbl_shape_A: 'Molecular Shape & Aspect (p_A)',
    lbl_shape_B: 'Molecular Shape & Aspect (p_B)',
    shape_sphere: '⚪ Sphere (Isometric)',
    shape_disc: '💿 Disc (Oblate Ring)',
    shape_rod: '🥖 Rod (Prolate Cylinder)',
    lbl_hydration: 'Water Hydration Shell',
    lbl_chi: 'Cross-Solute Interaction (χ_AB)',
    chi_attract: 'Co-Transport (χ < 0)',
    chi_crowd: 'Steric Crowding (χ > 0)',
    chi_help: 'Positive χ_AB models competitive steric crowding; negative χ_AB models permeation-enhancer co-transport.',
    chi_badge_attract: 'Attraction',
    chi_badge_crowd: 'Crowding',
    chi_badge_indep: 'Independent',
    lbl_lipid_preset: 'Lipid Composition',
    lbl_temp: 'Temperature (T)',
    lbl_order: 'Lipid Order Parameter (S)',
    lbl_fluidity: 'Membrane Fluidity (η)',
    lbl_thickness: 'Bilayer Thickness (d)',
    lbl_channel: 'Insert Aqueous Pore Channel',

    // Minisimulators
    minisims_banner_title: 'Educational Modules: Isolated Permeability Determinants',
    minisims_banner_sub: 'Explore thermodynamic partitioning (K) and kinetic diffusion (D) separately before combining them in Overton\'s rule P = K · D_mem / d.',
    minisim1_title: 'Membrane–Water Partition Coefficient (K / log₁₀ K)',
    minisim1_badge: 'Thermodynamic Equilibrium',
    minisim1_desc: 'Governs the equilibrium concentration ratio between the hydrophobic lipid core and aqueous phase: K = C_lipid / C_water.',
    minisim1_in_water: 'In Water:',
    minisim1_in_lipid: 'In Membrane:',
    minisim1_particles: 'particles',
    minisim1_preset: 'Solute Preset',
    minisim1_slider: 'Target Partition Coefficient (K)',
    minisim1_kobs: 'Measured K_obs:',
    minisim1_reset: '🔄 Reset Particles',
    minisim1_note: '💡 Connection to Permeability: High K draws solute into the hydrophobic bilayer, raising the local concentration driving gradient. In P = K · D_mem / d, K acts as a linear thermodynamic multiplier.',
    minisim1_canvas_water: '💧 AQUEOUS PHASE (Water)',
    minisim1_canvas_lipid: '🛡️ LIPID PHASE (Membrane)',

    minisim2_title: 'Diffusion Coefficient (D) & Molecular Mobility',
    minisim2_badge: 'Brownian Motion Kinetics',
    minisim2_desc: 'Measures thermal random-walk mobility. Higher solvent viscosity η, dense acyl-chain packing, and larger hydrodynamic radius r_h slow diffusion.',
    minisim2_medium: 'Medium & Transport Environment',
    minisim2_opt_water: '💧 Bulk Water (η ≈ 0.69 cP — rapid diffusion)',
    minisim2_opt_oil: '🫒 Olive Oil (η ≈ 40 cP — intermediate viscosity)',
    minisim2_opt_lipid: '🛡️ Hydrophobic Lipid Core (dense acyl-chain hindrance)',
    minisim2_hint_water: 'Bulk water (η ≈ 0.69 cP — low viscosity, rapid Brownian diffusion)',
    minisim2_hint_oil: 'Olive oil (η ≈ 40 cP — ~55× slower than water)',
    minisim2_hint_lipid: 'Hydrophobic lipid bilayer core (steric free-volume & lipid-order hindrance, unified with main engine D_mem)',
    minisim2_radius: 'Hydrodynamic Radius (r_h)',
    minisim2_temp: 'Temperature (T)',
    minisim2_dval: 'Calculated D:',
    minisim2_drop: '💧 Drop Pulse',
    minisim2_continuous: '🔄 Continuous',
    minisim2_note: '💡 Connection to Permeability: Even highly lipophilic molecules move orders of magnitude more slowly inside the packed hydrocarbon chains than in bulk water.',
    btn_pause: '⏸ Pause',
    btn_play: '▶ Play',

    synth_title: 'Synthesis: Overton\'s Rule of Membrane Permeability',
    synth_apply: '🚀 Apply K & D to Main 2D Simulation (Solute A)',
    synth_lag: 'Bilayer Lag Time (τ = d² / 6D_mem):',

    // References & Limitations
    refs_title: '📚 Theoretical Foundations & Scientific Literature (References)',
    refs_intro: 'This simulator builds upon foundational biophysical and pharmaceutical models of passive membrane transport:',
    limits_title: '⚠️ Model Scope, Assumptions & Limitations (v1.5.0)',
    limits_intro: 'While the finite-volume PDE solver is verified to high precision against Overton\'s permeability law, Henderson–Hasselbalch ion trapping, and Crank\'s lag-time solution, users should keep these physical scope boundaries in mind:',
    limits_item1_head: 'pH-Partition Hypothesis (No Electrostatics / Donnan Potential):',
    limits_item1_body: 'Models Henderson–Hasselbalch acid–base ionization (neutral, weak acid, weak base, zwitterion) assuming only neutral/isoelectric species cross the hydrophobic lipid core (K_ion = 0), without transmembrane electrical potential Δψ or Donnan effects.',
    limits_item2_head: 'Homogeneous 3-Layer Slab Geometry:',
    limits_item2_body: 'Approximates the bilayer as a uniform hydrophobic core rather than continuous atomistic free-energy ΔG(z) and diffusivity D(z) profiles from MD.',
    limits_item3_head: 'Damköhler-Scaled Crystallization Clock (ms⁻¹):',
    limits_item3_body: 'Precipitation kinetics are scaled to the nanoscale bilayer timescale (Da ~ 1) for real-time visualization; bulk pharmaceutical nucleation unfolds over seconds to minutes.',
    limits_item4_head: 'Educational Calibration Only:',
    limits_item4_body: 'Default preset constants (γ_mem, poreCutoff, χ_AB) are didactically calibrated and do not replace clinical QSAR/PBPK/MD dosing predictors. The 1D Analytical Ref overlay applies strictly to homogeneous bilayers in Infinite Dilution at χ_AB = 0.',
    limits_item5_head: 'No Unstirred Water Layer (UWL) — Intrinsic Permeability:',
    limits_item5_body: 'Omits aqueous boundary-layer diffusion resistance; reported P_eff is the intrinsic bilayer permeability P_m rather than an experimentally measured apparent permeability P_app (which is UWL-capped near ~10⁻³ cm/s for highly lipophilic drugs).',
    footer_upol: 'Department of Physical Chemistry, Palacký University Olomouc',
    footer_google_pre: 'This work was supported in part by Google through complimentary access to',
    footer_google_post: 'Ultra (Gemini) to accelerate scientific and educational software workflows; independently cross-checked with Claude Opus 5.0 and verified by the authors.',

    // Help Modal
    help_impact_label: 'Effect in Simulation',

    // Basic Mode & Dynamic Trend Highlighting
    sidebar_desc_basic: 'Guided starter view: only key numbers and essential controls are shown.',
    basic_key_idea: 'Key Idea',
    basic_watch_prefix: 'Watch:',
    badge_watch_metric: '★ Watch',
    basic_examples_title: 'Quick Guided Examples',
    basic_ex_popc: '1. Lipophilicity & K-Jump',
    basic_ex_gel: '2. Fluid vs. Gel Membrane',
    basic_ex_cryst: '3. Drug Crystallization',
    basic_ex_trap: '4. Stomach → Blood (pH Trap)',
    basic_ex_pore: '5. Aqueous Pore Bypass',
    basic_show_all_metrics: 'Show all metrics ▾',
    basic_hide_extra_metrics: 'Focus on key metrics only ▴',
    basic_to_classroom: 'Need all sliders? Switch to Classroom →',
    basic_speed_1x: '⚡ Speed: 1×',
    basic_speed_10x: '⚡ Speed: 10×',

    // Live Trend Chips & Pills
    trend_faster_ratio: '{faster} crosses {ratio}× faster than {slower}',
    trend_similar_speed: 'A and B cross at a similar rate',
    trend_cryst_active: '⚠️ {pct}% crystallized — plateauing flux',
    trend_pore_open: '⚡ Open aqueous pore bypasses bilayer core',
    trend_ion_trap_active: '🔒 {who} trapped {ratio}× in receiver',
    chip_profile_u: 'u(x) continuous across interface',
    chip_profile_jump: 'C(x) jump at membrane',
    chip_profile_cake: 'Cake layer forming',
    chip_flux_trap: 'Trap: {ratio}×',
    chip_flux_lag: 'Breakthrough ~{lag}',
    chip_flux_pore: 'Pore bypass ON',

    // Plain-Language Explanations & Watch Hints (Basic Mode)
    basic_explain_default: 'Lipophilic drugs (blue A) enter the oily membrane far more readily than polar molecules (red B), even at the same blood pH 7.4.',
    watch_trend_default: 'Compare the taller blue curve in the membrane and faster blue rise in the receiver chart.',
    basic_explain_lab_popc_dilute: 'High lipophilicity makes a drug pile up inside the membrane—so concentration jumps sharply. Yet diffusion still flows forward because chemical potential (u = C/K) falls smoothly.',
    watch_trend_lab_popc_dilute: 'Click "Plot: u(x) = C/K" under the left chart to watch the sharp jump flatten into a smooth line.',
    basic_explain_lab_dppc_gel: 'Cooling a membrane into a tightly packed gel slows molecular motion inside the core dramatically, delaying how fast any drug breaks through to the other side.',
    watch_trend_lab_dppc_gel: 'Focus on the long lag time (τ_lag) before the curve starts rising in the receiver chart.',
    basic_explain_lab_bcs2_cryst: 'When a poorly soluble drug is loaded above its solubility limit, excess drug crystallizes at the membrane surface, creating a "cake" crust that caps delivery.',
    watch_trend_lab_bcs2_cryst: 'Watch crystals appear on the left wall and the receiver curve flatten instead of climbing steeply.',
    basic_explain_lab_crowding: 'When two solutes compete for space in a crowded mixture, high levels of B physically slow down solute A crossing the barrier.',
    watch_trend_lab_crowding: 'Notice effective permeability (P_eff) drop compared with an uncrowded membrane.',
    basic_explain_lab_cotransport: 'A permeation enhancer (negative χ_AB) helps pull drug molecules across the lipid barrier faster than passive diffusion alone.',
    watch_trend_lab_cotransport: 'Compare the faster blue accumulation curve against the slower unassisted baseline.',
    basic_explain_lab_ph_partition: 'Only the uncharged fraction of a drug slips easily through an oily membrane. Zwitterions stay mostly polar across pH values, keeping their permeability very low.',
    watch_trend_lab_ph_partition: 'Compare Neutral % (f₀) and D(pH) between weak-acid Ibuprofen (blue) and zwitterionic Cetirizine (red).',
    basic_explain_lab_ion_trapping: 'In acidic stomach fluid (pH 2.0), weak-acid Ibuprofen is uncharged and crosses rapidly into blood (pH 7.4), where it ionizes and gets trapped. Basic Lidocaine is already charged in acid and stays blocked.',
    watch_trend_lab_ion_trapping: 'Watch the Ion Trap Ratio (C_R / C_D) climb dramatically for Ibuprofen while red Lidocaine stays near zero.',
    basic_explain_lab_lysosome_trapping: 'Weak bases like Propranolol slip out of neutral blood (pH 7.4) into acidic lysosomes (pH 5.0), where protonation locks them inside (lysosomotropism).',
    watch_trend_lab_lysosome_trapping: 'Watch blue Propranolol accumulate in the acidic receiver while red Ibuprofen is excluded.',
    basic_explain_lipophilic: 'Lipophilic weak bases maintain a high neutral fraction and strong lipid affinity, letting them cross fluid membranes quickly at physiological pH.',
    watch_trend_lipophilic: 'Notice high D(pH) and fast receiver rise for blue Propranolol.',
    basic_explain_hydrophilic: 'Strongly polar molecules and charged ions hate the oily lipid core, so the membrane acts as an effective barrier.',
    watch_trend_hydrophilic: 'Notice both curves stay very low in the receiver chamber despite high donor concentration.',
    basic_explain_ordered_gel: 'A rigid gel bilayer packs lipid tails tightly together, slowing diffusion inside the core and multiplying breakthrough lag time.',
    watch_trend_ordered_gel: 'Watch the much lower D_mem and longer τ_lag compared with fluid POPC.',
    basic_explain_fluid_disordered: 'Loose, fluid lipid packing lets drug molecules wiggle through the membrane core much more rapidly.',
    watch_trend_fluid_disordered: 'Observe higher D_mem, higher P_eff, and a shorter breakthrough lag time (τ_lag).',
    basic_explain_transmembrane_channel: 'A water-filled protein pore creates a direct hydrophilic shortcut across the membrane, letting small polar molecules bypass the oily barrier.',
    watch_trend_transmembrane_channel: 'Notice effective permeability (P_eff) jump upward while solute passes right through the central pore.'
  },

  cz: {
    // Brand & Header
    app_title: '2D Simulátor membránové permeability',
    app_badge: 'Dvousložkový',
    app_subtitle: 'Difuze, mez rozpustnosti, kinetika krystalizace a transport lipidovou dvojvrstvou',
    ui_mode_label: 'Režim UI:',
    mode_basic: '🌱 Základní',
    mode_classroom: '🎓 Výuka',
    mode_expert: '🔬 Expert',
    regime_label: 'Fyz. režim:',
    regime_dilute: '💧 Nekonečné zředění',
    regime_cryst: '💎 Krystalizace',
    preset_label: 'Scénář:',
    optgroup_lab: '🎓 Výukové úlohy (Lab / Pilot)',
    optgroup_general: '🧪 Obecné předvolby',
    preset_lab_popc_dilute: 'Úloha 2a: Overton & tekutá POPC (Nekonečné zředění)',
    preset_lab_dppc_gel: 'Úloha 2b: Tuhá gelová DPPC & lag time (25 °C, 4,8 nm)',
    preset_lab_bcs2_cryst: 'Úloha 3: BCS II přesycení a cake layer (Karbamazepin)',
    preset_lab_crowding: 'Úloha 4a: Sterické stěsnání excipientem (χ = +0,80)',
    preset_lab_cotransport: 'Úloha 4b: Urychlovač průniku / ko-transport (χ = −0,60)',
    preset_lab_ph_partition: 'Úloha 5a: pH-rozdělení a zwitterion (Ibuprofen vs. Cetirizin)',
    preset_lab_ion_trapping: 'Úloha 5b: GI ion trapping (Žaludek pH 2,0 → Krev pH 7,4)',
    preset_lab_lysosome_trapping: 'Úloha 5c: Lysozomální trapping (Krev pH 7,4 → Lysozom pH 5,0)',
    preset_default: 'Výchozí dvousložkový (Ibuprofen + Kofein, pH 7,4)',
    preset_lipophilic: 'Lipofilní slabá báze (Propranolol, pH 7,4)',
    preset_hydrophilic: 'Hydrofilní bariéra (Cetirizin zwitterion + ion)',
    preset_ordered_gel: 'Gelová fáze (DPPC, S = 0,90)',
    preset_fluid_disordered: 'Tekutá neuspořádaná fáze (Vysoká fluidita)',
    preset_channel: 'Transmembránový vodný pór',
    theme_dark: 'Tmavý',
    theme_light: 'Světlý',
    btn_export_csv: 'Export CSV',
    export_profile_csv: '1D prostorový profil (.csv)',
    export_timeseries_csv: 'Časová řada C_rec a J(t) (.csv)',
    btn_reset: 'Reset',
    nav_minisims: '🔬 Začít minisimulátory K a D ↓',
    nav_theory: '📚 Teorie a literatura ↓',

    // Scenario Hint Banner
    scenario_goal_prefix: 'Sledujte:',
    hint_default: 'Porovnejte slabou kyselinu Ibuprofen (pKa 4,45, logP +3,50 → D(7,4) = 3,54) a neutrální Kofein (logP −0,07 → D = 0,85) při fyziologickém pH 7,4.',
    hint_lab_popc_dilute: 'Přepněte 1D graf mezi C(x) a škálovanou koncentrací u(x) = C/K a ověřte, jak spojitost u (a chemického potenciálu μ = μ° + RT ln u) vysvětluje skok na rozhraní.',
    hint_lab_dppc_gel: 'Všimněte si, jak uspořádaná gelová fáze (S = 0,90, η = 0,15, d = 4,8 nm) sníží D_mem a výrazně prodlouží lag time τ_lag oproti tekuté POPC.',
    hint_lab_bcs2_cryst: 'Sledujte, jak přesycený neutrální BCS II Karbamazepin (C₀ = 3,0 mM > S₀ = 1,0 mM) krystalizuje, vytváří povrchový cake layer a zplošťuje akumulaci v cílové komoře.',
    hint_lab_crowding: 'Kladné χ_AB = +0,80 modeluje sterické stěsnání: vysoká koncentrace látky B zpomaluje difuzi látky A přes rozhraní.',
    hint_lab_cotransport: 'Záporné χ_AB = −0,60 modeluje urychlovač průniku / ko-rozpouštědlo, které usnadňuje transport přes membránu.',
    hint_lab_ph_partition: 'Měňte pH od 2 do 10: slabá kyselina Ibuprofen (pKa 4,45) prudce klesá nad pKa, zatímco zwitterion Cetirizin (pKa 2,9 / 8,0) má nízkou zvonovitou permeabilitu s maximem v pI = 5,45.',
    hint_lab_ion_trapping: 'Žaludek (pH 2,0) → Krev (pH 7,4): neionizovaný Ibuprofen proniká rychle a v krvi se iontově zachytí (889×), zatímco bazický Lidocain (pKa 7,9) zůstává protonovaný a zablokovaný v žaludku!',
    hint_lab_lysosome_trapping: 'Krev (pH 7,4) → Lysozom (pH 5,0): slabá báze Propranolol (pKa 9,45) prochází a hromadí se 249× v kyselém lysozomu (lysozomotropismus), zatímco kyselý Ibuprofen je vypuzován.',
    hint_lipophilic: 'Lipofilní slabá báze Propranolol (logP +3,48, pKa 9,45) má při pH krve vysoké D(7,4) = 26,7 a rychlý pasivní průnik.',
    hint_hydrophilic: 'Zwitterion Cetirizin (pKa 2,9 / 8,0, BCS třída III) i polární ionty jsou silně vylučovány z hydrofobního jádra dvojvrstvy.',
    hint_fluid_disordered: 'Nízký parametr uspořádání (S = 0,20) a vysoká fluidita (η = 0,85) zrychlují difuzi D_mem uvnitř membrány.',
    hint_channel: 'Vodný pór vytváří paralelní velikostně selektivní cestu, která výrazně zvyšuje propustnost pro malé hydrofilní látky.',

    // Viewport Toolbar & Status
    view_label: 'Pohled:',
    view_heatmap: 'Teplotní mapa',
    view_bilayer: 'Dvojvrstva (Mikro)',
    display_label: 'Látky:',
    display_both: 'Obě (A+B)',
    display_A: 'Látka A',
    display_B: 'Látka B',
    paint_label: 'Štětec:',
    tool_source: 'Zdroj',
    tool_sink: 'Jímka',
    tool_erase: 'Guma',
    target_both: 'Cíl: Obě',
    target_A: 'Cíl: A',
    target_B: 'Cíl: B',
    status_simulating: 'Běží simulace',
    status_paused: 'Pozastaveno',
    time_label: 'Čas t:',
    legend_A: 'A (modrá)',
    legend_B: 'B (červená)',
    legend_low: '0',

    // Chamber Bar
    chamber_donor: '💧 DONOR',
    chamber_membrane: '🛡️ LIPIDOVÁ MEMBRÁNA',
    chamber_receiver: '💧 CÍLOVÁ KOMORA',
    badge_cake: '⚠️ Cake vrstva',
    badge_pore: '⚡ Vodný pór',
    canvas_ph_donor: 'Donor pH {ph}',
    canvas_ph_rec: 'Cílová komora pH {ph}',

    // Canvas Controls
    rate_label: 'Rychlost:',
    toggle_isolines: 'Izolinie',
    toggle_particles: 'Částice',
    btn_play_title: 'Spustit / Pozastavit (Mezerník)',
    btn_step_title: 'Jeden krok (.)',

    // Charts
    chart_profile_title: '1D prostorový profil',
    chart_profile_sub_cryst: 'Čára: volný monomer | Vyplněno: krystalická sraženina',
    chart_profile_sub_dilute: 'Plná: Látka A | Čárkovaná: Látka B (ideální nekonečné zředění)',
    chart_profile_sub_u: 'Spojitá škálovaná koncentrace u(x) = C(x) / K (vazba na μ = μ° + RT ln u)',
    chart_btn_plot_c: 'Graf: C(x)',
    chart_btn_plot_u: 'Graf: u(x) = C/K',
    chart_btn_scale_auto: 'Lineární Y',
    chart_btn_scale_log: 'Log₁₀ Y',
    chart_acc_title_conc: 'Akumulace v cílové komoře C_rec(t)',
    chart_acc_title_flux: 'Okamžitý tok J(t)',
    chart_acc_sub_conc: 'Kumulativní koncentrace v cílové komoře v čase',
    chart_acc_sub_flux: 'Rychlost průniku dC_rec / dt do cílové komory',
    chart_btn_mode_conc: 'Zobrazit: Tok J(t)',
    chart_btn_mode_flux: 'Zobrazit: C_rec(t)',
    chart_btn_analytical: 'Analytika',
    chart_analytical_legend: 'Analytika',
    chart_analytical_pore_note: '1D Analytika: jen pro homogenní membránu (aktivní 2D pór)',
    chart_donor_lbl: 'DONOR',
    chart_membrane_lbl: 'MEMBRÁNA',
    chart_receiver_lbl: 'CÍLOVÁ KOMORA',
    chart_xaxis_pos: 'Poloha napříč membránou (x)',
    chart_total_time: 'Uplynulý čas: {t}',
    chart_solute_A: 'Látka A',
    chart_solute_B: 'Látka B',

    // Metrics Table
    metrics_title: 'Srovnávací transportní metriky',
    th_metric: 'Metrika',
    th_solA: 'Látka A',
    th_solB: 'Látka B',
    m_dwat: 'Difuze ve vodě (D_wat)',
    m_dmem: 'Difuze v membráně (D_mem)',
    m_peff: 'Vnitřní permeab. (P_eff)',
    m_logk: 'Vnitřní (log₁₀ K₀ / log P)',
    m_logd: 'Distribuce log₁₀ D(pH_D)',
    m_f0: 'Neutrální % (Donor / Rec)',
    m_trap: 'Iontové zachycení (C_R / C_D)',
    m_logp: 'Permeabilita (log₁₀ P_eff)',
    m_csat: 'Ef. rozpustnost C_sat(pH_D)',
    m_precip: 'Podíl sraženiny',
    m_lag: 'Lag time dvojvrstvy (τ_lag)',
    metrics_timescale_note: 'Fyzikální čas dvojvrstvy: τ_lag = d² / (6 D_mem) (konstantní donor, jímka v cílové komoře, prázdná membrána) odpovídá grafu C_rec(t).',

    // Sidebar Controls
    sidebar_title: 'Parametry simulace',
    sidebar_desc_classroom: 'Režim Výuka zobrazuje hlavní parametry (vč. pH/pKa ionizace). Přepněte na Expert pro všechny prvky.',
    sidebar_desc_expert: 'Režim Expert: podrobné nastavení látek, pH/pKa ionizace, krystalizace, tvaru molekul a struktury membrány.',
    card_solutes: 'Látky, rozpustnost a kinetika',
    card_ph: 'Vodné pH a ionizace',
    card_membrane: 'Vlastnosti membrány',
    lbl_enable_ionization: 'Henderson–Hasselbalchova ionizace',
    ph_btn_74: 'pH 7,4',
    ph_btn_stomach: 'Žaludek 2→7,4',
    ph_btn_intestine: 'Střevo 6,8→7,4',
    ph_btn_lysosome: 'Lysozom 7,4→5',
    lbl_ph_donor: 'pH donoru (pH_D)',
    lbl_ph_link: 'Symetrické pH (pH_D = pH_R)',
    lbl_ph_receiver: 'pH cílové komory (pH_R)',
    warn_pore_asym: '⚠️ Otevřený vodný pór propouští ionty po spádu ∇C a ruší transmembránový ion trapping.',
    lbl_ion_type: 'Acidobazická ionizace',
    ion_neutral: '⚪ Neutrální',
    ion_acid: '🔴 Slabá kyselina (HA)',
    ion_base: '🔵 Slabá báze (BH⁺)',
    ion_zwitter: '🟣 Zwitterion (HA±)',
    lbl_pka2: 'Bazické pKa₂:',
    tab_solA: 'Látka A',
    tab_solB: 'Látka B',
    tab_interact: 'Interakce',
    lbl_preset_A: 'Předvolba látky A',
    lbl_preset_B: 'Předvolba látky B',
    lbl_conc_A: 'Počáteční konc. v donoru (C_A0)',
    lbl_conc_B: 'Počáteční konc. v donoru (C_B0)',
    conc_reset_hint: 'Změna C₀ restartuje t = 0',
    lbl_sat_A: 'Vnitřní rozpustnost (S₀,A)',
    lbl_sat_B: 'Vnitřní rozpustnost (S₀,B)',
    lbl_crystrate: 'Rychlost krystalizace (k_cryst)',
    lbl_fouling: 'Odpor cake vrstvy (r_cake)',
    lbl_partition_A: 'Vnitřní log₁₀ K₀ (log P)',
    lbl_partition_B: 'Vnitřní log₁₀ K₀ (log P)',
    lbl_radius_A: 'Hydrodynamický poloměr (r_hA)',
    lbl_radius_B: 'Hydrodynamický poloměr (r_hB)',
    badge_manual_rh: 'Ručně ↺',
    lbl_shape_A: 'Tvar molekuly a poměr os (p_A)',
    lbl_shape_B: 'Tvar molekuly a poměr os (p_B)',
    shape_sphere: '⚪ Koule (izometrická)',
    shape_disc: '💿 Disk (zploštělý prstenec)',
    shape_rod: '🥖 Tyčinka (protáhlý válec)',
    lbl_hydration: 'Hydratační obal (solvatace)',
    lbl_chi: 'Vzájemná interakce látek (χ_AB)',
    chi_attract: 'Ko-transport (χ < 0)',
    chi_crowd: 'Sterické stěsnání (χ > 0)',
    chi_help: 'Kladné χ_AB simuluje konkurenční sterické stěsnání; záporné χ_AB usnadněný ko-transport excipientem.',
    chi_badge_attract: 'Přitahování',
    chi_badge_crowd: 'Stěsnání',
    chi_badge_indep: 'Nezávislé',
    lbl_lipid_preset: 'Složení lipidové membrány',
    lbl_temp: 'Teplota (T)',
    lbl_order: 'Parametr uspořádání lipidů (S)',
    lbl_fluidity: 'Fluidita membrány (η)',
    lbl_thickness: 'Tloušťka dvojvrstvy (d)',
    lbl_channel: 'Vložit vodný pór (kanál)',

    // Minisimulators
    minisims_banner_title: 'Výukové moduly: Izolované parametry permeability',
    minisims_banner_sub: 'Prozkoumejte termodynamické rozdělení (K) a kinetickou difuzi (D) zvlášť a sledujte jejich spojení v Overtonově rovnici P = K · D_mem / d.',
    minisim1_title: 'Rozdělovací koeficient membrána–voda (K / log₁₀ K)',
    minisim1_badge: 'Termodynamická rovnováha',
    minisim1_desc: 'Určuje rovnovážný poměr koncentrace rozpuštěné látky mezi hydrofobním jádrem membrány a vodnou fází: K = C_lipid / C_voda.',
    minisim1_in_water: 'Ve vodě:',
    minisim1_in_lipid: 'V membráně:',
    minisim1_particles: 'částic',
    minisim1_preset: 'Předvolba látky',
    minisim1_slider: 'Cílový rozdělovací koeficient (K)',
    minisim1_kobs: 'Naměřené K_obs:',
    minisim1_reset: '🔄 Reset částic',
    minisim1_note: '💡 Souvislost s permeabilitou: Vysoké K přitahuje molekuly do lipidové fáze a zvyšuje lokální koncentraci. V rovnici P = K · D_mem / d působí K jako přímý lineární násobitel.',
    minisim1_canvas_water: '💧 VODNÁ FÁZE (Voda)',
    minisim1_canvas_lipid: '🛡️ LIPIDOVÁ FÁZE (Membrána)',

    minisim2_title: 'Difuzní koeficient (D) a pohyblivost molekul',
    minisim2_badge: 'Kinetika Brownova pohybu',
    minisim2_desc: 'Řídí rychlost tepelného Brownova pohybu. Vyšší viskozita prostředí η, husté uspořádání řetězců a větší poloměr r_h difuzi brzdí.',
    minisim2_medium: 'Prostředí a transportní bariéra',
    minisim2_opt_water: '💧 Voda (η ≈ 0,69 cP — rychlá difuze)',
    minisim2_opt_oil: '🫒 Olivový olej (η ≈ 40 cP — střední viskozita)',
    minisim2_opt_lipid: '🛡️ Hydrofobní lipidové jádro (silná sterická bariéra)',
    minisim2_hint_water: 'Voda (η ≈ 0,69 cP — nízká viskozita, rychlá Brownova difuze)',
    minisim2_hint_oil: 'Olivový olej (η ≈ 40 cP — ~55× pomalejší než voda)',
    minisim2_hint_lipid: 'Hydrofobní jádro lipidové dvojvrstvy (sterické omezení a uspořádání řetězců, sjednoceno s D_mem hlavního enginu)',
    minisim2_radius: 'Hydrodynamický poloměr (r_h)',
    minisim2_temp: 'Teplota (T)',
    minisim2_dval: 'Vypočtené D:',
    minisim2_drop: '💧 Pustit puls',
    minisim2_continuous: '🔄 Rovnoměrně',
    minisim2_note: '💡 Souvislost s permeabilitou: I silně lipofilní molekuly se v hustém jádru lipidových řetězců pohybují o řády pomaleji než ve vodě.',
    btn_pause: '⏸ Pauza',
    btn_play: '▶ Spustit',

    synth_title: 'Syntéza: Overtonovo pravidlo membránové permeability',
    synth_apply: '🚀 Přenést K a D do hlavní 2D simulace (Látka A)',
    synth_lag: 'Lag time dvojvrstvy (τ = d² / 6D_mem):',

    // References & Limitations
    refs_title: '📚 Teoretické základy a vědecká literatura (Reference)',
    refs_intro: 'Simulátor vychází z klasických i moderních biofyzikálních a farmaceutických modelů pasivního transportu přes membrány:',
    limits_title: '⚠️ Rozsah modelu, předpoklady a omezení (v1.5.0)',
    limits_intro: 'Numerický řešič PDE je s vysokou přesností ověřen proti Overtonovu zákonu, Henderson–Hasselbalchovu ion trappingu a Crankovu zpoždění, při interpretaci je však třeba mít na paměti tyto hranice modelu:',
    limits_item1_head: 'Hypotéza pH-partitioning (bez elektrostatiky / Donnanova potenciálu):',
    limits_item1_body: 'Modeluje Henderson–Hasselbalchovu acidobazickou ionizaci (neutrální, slabá kyselina, slabá báze, zwitterion) za předpokladu, že hydrofobním jádrem prochází pouze neionizovaná/izoelektrická forma (K_ion = 0), bez transmembránového elektrického potenciálu Δψ a Donnanových efektů.',
    limits_item2_head: 'Homogenní 3vrstvá aproximace membrány:',
    limits_item2_body: 'Dvojvrstva je reprezentována homogenním hydrofobním jádrem, nikoli spojitým atomistickým profilem volné energie ΔG(z) a difuzivity D(z) z MD.',
    limits_item3_head: 'Damköhlerovo škálování krystalizace (ms⁻¹):',
    limits_item3_body: 'Kinetika srážení je časově škálována na nanometrovou škálu dvojvrstvy (Da ~ 1) pro vizualizaci v reálném čase; makroskopická nukleace trvá sekundy až minuty.',
    limits_item4_head: 'Pouze didaktická kalibrace:',
    limits_item4_body: 'Výchozí konstanty (γ_mem, poreCutoff, χ_AB) jsou didakticky kalibrovány a nenahrazují klinické QSAR/PBPK/MD predikce dávkování. 1D Analytical Ref platí jen pro homogenní membránu v nekonečném zředění při χ_AB = 0.',
    limits_item5_head: 'Bez nepromíchávané vodní vrstvy (UWL) — vnitřní permeabilita:',
    limits_item5_body: 'Model nezahrnuje difuzní odpor vodní mezní vrstvy; zobrazovaná hodnota P_eff je vnitřní (intrinsická) permeabilita dvojvrstvy P_m, nikoli experimentální zdánlivá permeabilita P_app (u silně lipofilních látek omezená UWL kolem ~10⁻³ cm/s).',
    footer_upol: 'Katedra fyzikální chemie, Univerzita Palackého v Olomouci',
    footer_google_pre: 'Tento nástroj vznikl mimo jiné díky podpoře společnosti Google prostřednictvím bezplatného přístupu ke',
    footer_google_post: 'Ultra (Gemini) pro urychlení vědeckých a výukových softwarových postupů; křížově ověřeno s Claude Opus 5.0 a autory.',

    // Help Modal
    help_impact_label: 'Vliv v simulaci',

    // Basic Mode & Dynamic Trend Highlighting
    sidebar_desc_basic: 'Zjednodušený pohled: zobrazuje jen klíčová čísla a nejdůležitější ovládací prvky.',
    basic_key_idea: 'Hlavní myšlenka',
    basic_watch_prefix: 'Sledujte:',
    badge_watch_metric: '★ Sleduj',
    basic_examples_title: 'Rychlé příklady do přednášky',
    basic_ex_popc: '1. Lipofilita a skok K',
    basic_ex_gel: '2. Tekutá vs. gelová membrána',
    basic_ex_cryst: '3. Krystalizace léčiva',
    basic_ex_trap: '4. Žaludek → Krev (pH past)',
    basic_ex_pore: '5. Průchod vodným pórem',
    basic_show_all_metrics: 'Zobrazit všechny metriky ▾',
    basic_hide_extra_metrics: 'Jen klíčové metriky ▴',
    basic_to_classroom: 'Potřebujete všechny posuvníky? Přepnout na Výuku →',
    basic_speed_1x: '⚡ Rychlost: 1×',
    basic_speed_10x: '⚡ Rychlost: 10×',

    // Live Trend Chips & Pills
    trend_faster_ratio: '{faster} prochází {ratio}× rychleji než {slower}',
    trend_similar_speed: 'Látky A a B procházejí podobnou rychlostí',
    trend_cryst_active: '⚠️ {pct} % vykrystalizovalo — tok se zplošťuje',
    trend_pore_open: '⚡ Vodný pór obchází hydrofobní jádro',
    trend_ion_trap_active: '🔒 {who} zachyceno {ratio}× v cílové komoře',
    chip_profile_u: 'u(x) spojité na rozhraní',
    chip_profile_jump: 'Skok C(x) v membráně',
    chip_profile_cake: 'Tvoří se cake vrstva',
    chip_flux_trap: 'Zachycení: {ratio}×',
    chip_flux_lag: 'Průnik ~{lag}',
    chip_flux_pore: 'Vodný pór ON',

    // Plain-Language Explanations & Watch Hints (Basic Mode)
    basic_explain_default: 'Lipofilní léčivo (modrá A) vstupuje do olejovité membrány mnohem snáz než polární molekula (červená B), i při stejném fyziologickém pH 7,4.',
    watch_trend_default: 'Porovnejte vyšší modrou křivku v membráně a rychlejší modrý nárůst v cílové komoře.',
    basic_explain_lab_popc_dilute: 'Vyšší lipofilita způsobí nahromadění látky uvnitř membrány, takže koncentrace skočí nahoru. Difuze přesto pokračuje vpřed, protože chemický potenciál (u = C/K) plynule klesá.',
    watch_trend_lab_popc_dilute: 'Klikněte na „Graf: u(x) = C/K“ pod levým grafem a sledujte, jak se skok vyrovná do spojité křivky.',
    basic_explain_lab_dppc_gel: 'Zchlazení membrány do husté gelové fáze výrazně zpomalí pohyb molekul v jejím jádru a oddálí okamžik, kdy látka projde do cílové komory.',
    watch_trend_lab_dppc_gel: 'Sledujte dlouhý čas zpoždění (τ_lag), než křivka v cílové komoře začne stoupat.',
    basic_explain_lab_bcs2_cryst: 'Pokud málo rozpustné léčivo překročí mez rozpustnosti, přebytek vykrystalizuje na povrchu membrány a vytvoří „cake“ krustu, která brzdí další průnik.',
    watch_trend_lab_bcs2_cryst: 'Sledujte krystalky u levé stěny a zploštění křivky v cílové komoře.',
    basic_explain_lab_crowding: 'Když si dvě látky v husté směsi konkurují o prostor, vysoká koncentrace B fyzicky zpomaluje průchod látky A přes membránu.',
    watch_trend_lab_crowding: 'Všimněte si poklesu efektivní permeability (P_eff) oproti prázdné směsi.',
    basic_explain_lab_cotransport: 'Urychlovač průniku (záporné χ_AB) pomáhá táhnout molekuly léčiva přes lipidovou bariéru rychleji než samotná pasivní difuze.',
    watch_trend_lab_cotransport: 'Porovnejte rychlejší modrý nárůst v cílové komoře oproti samotné difuzi.',
    basic_explain_lab_ph_partition: 'Olejovitou membránou snadno projde jen nenabitá forma látky. Zwitteriony zůstávají ve fyziologickém pH převážně polární, proto mají velmi nízkou permeabilitu.',
    watch_trend_lab_ph_partition: 'Porovnejte podíl neutrální formy (f₀) a D(pH) mezi slabou kyselinou Ibuprofenem (A) a zwitteriontem Cetirizinem (B).',
    basic_explain_lab_ion_trapping: 'V kyselém žaludku (pH 2,0) je kyselý Ibuprofen nenabitý a rychle přechází do krve (pH 7,4), kde se ionizuje a zůstane zachycen. Bazický Lidocain je v kyselém prostředí nabitý a zůstává v žaludku.',
    watch_trend_lab_ion_trapping: 'Sledujte vysoký poměr iontového zachycení (C_R / C_D) u modrého Ibuprofenu, zatímco červený Lidocain zůstává u nuly.',
    basic_explain_lab_lysosome_trapping: 'Slabé báze jako Propranolol projdou z neutrální krve (pH 7,4) do kyselého lysozomu (pH 5,0), kde se naprotonují a nahromadí uvnitř (lysozomotropismus).',
    watch_trend_lab_lysosome_trapping: 'Sledujte hromadění modrého Propranololu v kyselé cílové komoře, zatímco červený Ibuprofen je vyloučen.',
    basic_explain_lipophilic: 'Lipofilní slabé báze si při fyziologickém pH zachovávají vysokou afinitu k lipidům, takže tekutou membránou pronikají velmi rychle.',
    watch_trend_lipophilic: 'Všimněte si vysokého D(pH) a rychlého nárůstu modrého Propranololu v cílové komoře.',
    basic_explain_hydrophilic: 'Silně polární látky a nabité ionty se vyhýbají hydrofobnímu jádru, takže membrána funguje jako účinná bariéra.',
    watch_trend_hydrophilic: 'Sledujte, že obě křivky zůstávají v cílové komoře velmi nízko.',
    basic_explain_ordered_gel: 'Tuhá gelová dvojvrstva má těsně uspořádané lipidové řetězce, což silně zpomaluje difuzi a prodlužuje lag time.',
    watch_trend_ordered_gel: 'Porovnejte výrazně nižší D_mem a delší τ_lag oproti tekuté POPC membráně.',
    basic_explain_fluid_disordered: 'Volnější uspořádání tekuté membrány umožňuje molekulám pohybovat se jádrem mnohem rychleji.',
    watch_trend_fluid_disordered: 'Sledujte vyšší D_mem, vyšší P_eff a kratší čas průniku (τ_lag).',
    basic_explain_transmembrane_channel: 'Vodou naplněný proteinový pór tvoří přímou hydrofilní zkratku přes membránu a umožňuje malým polárním látkám obejít lipidové jádro.',
    watch_trend_transmembrane_channel: 'Všimněte si prudkého zvýšení efektivní permeability (P_eff) při průchodu látky středovým pórem.'
  }
};

export const HELP_TOPICS = {
  partitionK: {
    en: {
      title: 'Partition Coefficient (K & log₁₀ K)',
      body: 'Thermodynamic ratio of equilibrium concentration in the hydrophobic membrane core vs. water: K = C_mem / C_water. Lipophilic compounds have K > 1 (log₁₀ K > 0); hydrophilic compounds have K < 1 (log₁₀ K < 0).',
      impact: 'Higher K increases concentration inside the membrane (concentration jump in C(x)) and linearly increases permeability P = K·D_mem/d, while scaled concentration u = C/K stays continuous.'
    },
    cz: {
      title: 'Rozdělovací koeficient (K a log₁₀ K)',
      body: 'Termodynamický poměr rovnovážné koncentrace v hydrofobním jádru membrány a ve vodě: K = C_mem / C_voda. Lipofilní látky mají K > 1 (log₁₀ K > 0), hydrofilní K < 1 (log₁₀ K < 0).',
      impact: 'Vyšší K zvyšuje koncentraci uvnitř membrány (skok v grafu C(x)) a lineárně zvyšuje permeabilitu P = K·D_mem/d, přičemž škálovaná koncentrace u = C/K zůstává spojitá.'
    }
  },
  conc: {
    en: {
      title: 'Initial Donor Concentration (C₀)',
      body: 'Starting solute concentration loaded uniformly into the left aqueous donor chamber at t = 0.',
      impact: 'In Infinite Dilution, flux scales linearly with C₀. In Crystallization mode, exceeding C_sat triggers precipitation and membrane fouling. Changing C₀ restarts t = 0 while preserving other settings.'
    },
    cz: {
      title: 'Počáteční koncentrace v donoru (C₀)',
      body: 'Výchozí koncentrace látky rovnoměrně naplněné v levé vodné donorové komoře v čase t = 0.',
      impact: 'V režimu nekonečného zředění roste tok lineárně s C₀. V režimu krystalizace vyvolá překročení C_sat srážení a tvorbu cake vrstvy. Změna C₀ restartuje čas t = 0 bez resetu ostatních parametrů.'
    }
  },
  sat: {
    en: {
      title: 'Aqueous Solubility Limit (C_sat)',
      body: 'Maximum dissolved monomer concentration stable in water. Above C_sat, the solution is supersaturated and excess solute crystallizes into solid precipitate.',
      impact: 'Only dissolved free monomers (C_free ≤ C_sat) drive diffusion across the bilayer, causing the permeation curve to plateau ("spring-and-parachute" effect).'
    },
    cz: {
      title: 'Mez rozpustnosti ve vodě (C_sat)',
      body: 'Maximální stabilní koncentrace volně rozpuštěných monomerů ve vodě. Nad C_sat je roztok přesycený a přebytek krystalizuje do pevné fáze.',
      impact: 'Difuzi přes membránu pohání jen volné monomery (C_free ≤ C_sat), což způsobuje nasycení a zploštění akumulační křivky („spring-and-parachute“ efekt).'
    }
  },
  crystRate: {
    en: {
      title: 'Crystallization Rate Constant (k_cryst, ms⁻¹)',
      body: 'Kinetic rate at which supersaturated solute nucleates and precipitates into solid micro-crystals when C_free > C_sat. Expressed in ms⁻¹ to preserve the Damköhler number (Da = k_cryst · τ_eq ~ 1) on the physical bilayer transport timescale.',
      impact: 'Low k_cryst sustains high supersaturation longer ("parachute" effect), while high k_cryst rapidly drops free concentration toward C_sat.'
    },
    cz: {
      title: 'Rychlostní konstanta krystalizace (k_cryst, ms⁻¹)',
      body: 'Kinetická rychlost, jakou přesycená látka nukleuje a sráží se na pevné mikrokrystaly při C_free > C_sat. Uvedena v ms⁻¹ tak, aby zachovávala Damköhlerovo číslo (Da = k_cryst · τ_eq ~ 1) na fyzikální časové škále dvojvrstvy.',
      impact: 'Nízké k_cryst udrží přesycení déle (efekt „padáku“ / inhibitoru srážení), zatímco vysoké k_cryst rychle sníží volnou koncentraci k C_sat.'
    }
  },
  fouling: {
    en: {
      title: 'Membrane Cake / Fouling Factor (r_cake)',
      body: 'Additional hydraulic and diffusive resistance produced by solid crystals depositing on the donor-membrane interface: P_eff = P₀ / (1 + r_cake · C_precip,surface).',
      impact: 'Higher r_cake creates a denser surface crust that lowers P_eff and increases effective lag time.'
    },
    cz: {
      title: 'Odpor povrchové cake vrstvy (r_cake)',
      body: 'Přídavný difuzní odpor pevných krystalů usazených na rozhraní donor–membrána: P_eff = P₀ / (1 + r_cake · C_precip,povrch).',
      impact: 'Vyšší r_cake vytváří méně prostupnou krystalickou krustu, která snižuje P_eff a prodlužuje efektivní zpoždění průniku.'
    }
  },
  radius: {
    en: {
      title: 'Hydrodynamic Radius (r_h)',
      body: 'Effective Stokes-Einstein radius derived from molecular weight (MW), Perrin shape factor, and water hydration shell, or overridden manually.',
      impact: 'Larger r_h slows both bulk water diffusion (∝ 1/r_h) and sterically hindered lipid-core diffusion (∝ r_h⁻¹·⁶).'
    },
    cz: {
      title: 'Hydrodynamický poloměr (r_h)',
      body: 'Efektivní Stokes-Einsteinův poloměr vypočtený z molární hmotnosti (MW), Perrinova tvarového faktoru a hydratačního obalu (nebo zadaný ručně).',
      impact: 'Větší r_h zpomaluje difuzi ve vodě (∝ 1/r_h) a ještě výrazněji stericky brzděnou difuzi v lipidovém jádru (∝ r_h⁻¹·⁶).'
    }
  },
  shape: {
    en: {
      title: 'Molecular Geometry & Perrin Factor (p)',
      body: 'Non-spherical molecules (oblate discs or prolate rods with aspect ratio p = a/b > 1) experience higher hydrodynamic friction (f_shape > 1) than a sphere of the same volume.',
      impact: 'Increasing aspect ratio p increases r_h and reduces both D_wat and D_mem.'
    },
    cz: {
      title: 'Tvar molekuly a Perrinův faktor (p)',
      body: 'Nesférické molekuly (disky či tyčinky s poměrem os p = a/b > 1) mají vyšší hydrodynamické tření (f_shape > 1) než koule téhož objemu.',
      impact: 'Zvýšení poměru os p zvětšuje r_h a zpomaluje difuzi D_wat i D_mem.'
    }
  },
  hydration: {
    en: {
      title: 'Water Hydration Shell (Solvation)',
      body: 'Strength of tightly bound water molecules traveling with a polar solute.',
      impact: 'Stronger hydration enlarges effective hydrodynamic radius and adds drag in water.'
    },
    cz: {
      title: 'Hydratační obal (solvatace)',
      body: 'Míra pevně vázaných molekul vody, které se pohybují společně s polární látkou.',
      impact: 'Silnější hydratace zvětšuje efektivní hydrodynamický poloměr a zvyšuje tření ve vodné fázi.'
    }
  },
  chiAB: {
    en: {
      title: 'Cross-Solute Interaction (χ_AB)',
      body: 'Flory-Huggins-inspired coupling between Solute A and Solute B when co-administered in concentrated mixtures.',
      impact: 'χ_AB > 0 reduces diffusivity via steric crowding (D / (1 + 0.45·χ·C_other)); χ_AB < 0 models permeation enhancers / co-transport accelerating diffusion.'
    },
    cz: {
      title: 'Vzájemná interakce látek (χ_AB)',
      body: 'Flory-Hugginsův parametr vazby mezi látkou A a látkou B v koncentrovaných směsích (např. léčivo + excipient).',
      impact: 'χ_AB > 0 snižuje difuzivitu sterickým stěsnáním (D / (1 + 0,45·χ·C_druhé)); χ_AB < 0 modeluje urychlovače průniku (ko-transport).'
    }
  },
  lipid: {
    en: {
      title: 'Lipid Composition, Order (S), Fluidity (η) & Thickness (d)',
      body: 'Fluid bilayers (POPC, L_α phase) have lower acyl-chain order S and higher fluidity η than rigid gel phases (DPPC, L_β′) or thick sphingomyelin rafts.',
      impact: 'Higher S and lower η sharply reduce D_mem and lengthen bilayer lag time τ_lag = d² / (6 D_mem). Thicker d also lowers P_eff ∝ 1/d and increases τ_lag ∝ d².'
    },
    cz: {
      title: 'Složení lipidů, uspořádání (S), fluidita (η) a tloušťka (d)',
      body: 'Tekuté dvojvrstvy (POPC, fáze L_α) mají nižší uspořádání řetězců S a vyšší fluiditu η než tuhé gelové fáze (DPPC, L_β′) nebo tlusté sfingomyelinové rafty.',
      impact: 'Vyšší S a nižší η prudce snižují D_mem a prodlužují lag time τ_lag = d² / (6 D_mem). Větší tloušťka d snižuje P_eff ∝ 1/d a prodlužuje τ_lag ∝ d².'
    }
  },
  temp: {
    en: {
      title: 'Temperature (T — Arrhenius Scaling)',
      body: 'Thermal activation of diffusion relative to 25°C (298.15 K) with E_a/R = 2180 K.',
      impact: 'Warming from 25°C to physiological 37°C accelerates both D_wat and D_mem by ~33%.'
    },
    cz: {
      title: 'Teplota (T — Arrheniova závislost)',
      body: 'Tepelná aktivace difuze vztažená k referenční teplotě 25 °C (298,15 K) s E_a/R = 2180 K.',
      impact: 'Zahřátí z 25 °C na fyziologických 37 °C zrychlí D_wat i D_mem přibližně o 33 %.'
    }
  },
  channel: {
    en: {
      title: 'Transmembrane Aqueous Pore Channel',
      body: 'Inserts a hydrophilic water-filled pore spanning the lipid bilayer (18% of cross-section) with K_pore = 1 and size-selective steric cutoff.',
      impact: 'Small hydrophilic solutes bypass the hydrophobic barrier through the pore, sharply increasing P_eff; large macromolecules (r_h > 1.8 nm) remain sterically restricted.'
    },
    cz: {
      title: 'Transmembránový vodný pór (kanál)',
      body: 'Vkládá do dvojvrstvy vodou naplněný hydrofilní pór (18 % průřezu) s K_pór = 1 a velikostní selektivitou.',
      impact: 'Malé hydrofilní molekuly obcházejí hydrofobní bariéru pórem, což prudce zvýší P_eff; velké makromolekuly (r_h > 1,8 nm) jsou stericky omezeny.'
    }
  },
  chemPotential: {
    en: {
      title: 'Concentration C(x) vs. Scaled Concentration u(x) = C / K',
      body: 'At a lipid-water boundary, concentration C(x) jumps by factor D(pH) (or traps asymmetrically across pH gradients), which can look like a paradox. Because ideal-solution chemical potential is μ = μ°_donor + RT ln(u), phase equilibrium requires continuity of the scaled concentration u(x) rather than total concentration C(x).',
      impact: 'Toggle "Plot: u(x)" during GI Ion Trapping (Lab 5b) to see u(x) stay smooth and monotonically decreasing even while receiver blood concentration rises hundreds of times above stomach donor concentration!'
    },
    cz: {
      title: 'Koncentrace C(x) vs. škálovaná koncentrace u(x) = C / K',
      body: 'Na rozhraní voda–lipid skáče koncentrace C(x) o faktor D(pH) (případně se látka asymetricky hromadí při gradientu pH), což může vypadat jako paradox. Protože chemický potenciál je μ = μ°_donor + RT ln(u), vyžaduje fázová rovnováha spojitost škálované koncentrace u(x), nikoli celkové koncentrace C(x).',
      impact: 'Přepněte graf na „u(x)“ v Úloze 5b (GI Ion Trapping) a ověřte, že u(x) zůstává zcela spojité a monotónně klesá, i když celková koncentrace v krvi stoupá stokrát nad koncentraci v žaludku!'
    }
  },
  ionization: {
    en: {
      title: 'Henderson–Hasselbalch Ionization & Distribution Coefficient log D(pH)',
      body: 'Weak acids (HA ⇌ H⁺ + A⁻) have neutral fraction f₀ = 1 / (1 + 10^(pH − pKa)); weak bases (BH⁺ ⇌ B + H⁺) have f₀ = 1 / (1 + 10^(pKa − pH)); diprotic zwitterions (H₂A⁺ ⇌ HA± ⇌ A⁻) have bell-shaped isoelectric fraction f_iso = 1 / (1 + 10^(pKa₁ − pH) + 10^(pH − pKa₂)) peaking at pI = (pKa₁ + pKa₂)/2. Under the pH-partition hypothesis, effective membrane distribution is D(pH) = f₀(pH) · K₀ and effective solubility scales as S(pH) = min(S₀ / f₀(pH), 100 · S₀).',
      impact: 'Ionizing a drug lowers D(pH) and passive bilayer permeability P_eff = D(pH)·D_mem/d while increasing aqueous solubility S(pH). Zwitterions like Cetirizine remain polar across physiological pH, explaining their low passive BBB permeability.'
    },
    cz: {
      title: 'Henderson–Hasselbalchova ionizace a distribuční koeficient log D(pH)',
      body: 'Slabé kyseliny (HA ⇌ H⁺ + A⁻) mají neutrální podíl f₀ = 1 / (1 + 10^(pH − pKa)); slabé báze (BH⁺ ⇌ B + H⁺) mají f₀ = 1 / (1 + 10^(pKa − pH)); zwitteriony (H₂A⁺ ⇌ HA± ⇌ A⁻) mají zvonovitý izoelektrický podíl f_iso = 1 / (1 + 10^(pKa₁ − pH) + 10^(pH − pKa₂)) s maximem v pI = (pKa₁ + pKa₂)/2. Efektivní rozdělení je D(pH) = f₀(pH) · K₀ a rozpustnost roste podle S(pH) = min(S₀ / f₀(pH), 100 · S₀).',
      impact: 'Ionizace snižuje D(pH) a pasivní permeabilitu P_eff = D(pH)·D_mem/d, ale prudce zvyšuje rozpustnost ve vodě S(pH). Zwitteriony jako Cetirizin zůstávají polární v celém fyziologickém rozmezí pH.'
    }
  },
  ionTrapping: {
    en: {
      title: 'Asymmetric pH Gradients & Transmembrane Ion Trapping',
      body: 'When Donor and Receiver chambers have different pH (pH_D ≠ pH_R), only the uncharged species crosses the hydrophobic lipid core to equilibrate (u_neutral,D = u_neutral,R). Because ionized fractions differ on each side, total aqueous concentration accumulates on the side where the drug is more ionized: C_R / C_D = f₀(pH_D) / f₀(pH_R) (Shore–Brodie–Hogben pH-partition law).',
      impact: 'Try Stomach pH 2.0 → Blood pH 7.4: weak-acid Ibuprofen is trapped 889× in blood while weak-base Lidocaine is blocked in the stomach. Flip to Blood 7.4 → Lysosome 5.0 to see weak-base Propranolol trapped 249× inside acidic lysosomes! Opening an unselective aqueous pore lets ions leak down ∇C and collapses ion trapping.'
    },
    cz: {
      title: 'Asymetrický pH gradient a transmembránový ion trapping',
      body: 'Pokud se pH donorové a cílové komory liší (pH_D ≠ pH_R), hydrofobním jádrem přechází pouze neionizovaná forma až do rovnováhy u_neutral,D = u_neutral,R. Celková koncentrace se proto hromadí na té straně, kde je látka více ionizovaná: C_R / C_D = f₀(pH_D) / f₀(pH_R) (zákon Shore–Brodie–Hogben).',
      impact: 'Zkuste Žaludek pH 2,0 → Krev pH 7,4: kyselý Ibuprofen se v krvi zachytí 889×, zatímco bazický Lidocain zůstává v žaludku. Při Krev 7,4 → Lysozom 5,0 se slabá báze Propranolol hromadí 249× v kyselém lysozomu! Otevření vodného póru umožní únik iontů po spádu ∇C a ion trapping zruší.'
    }
  }
};

export class I18nManager {
  constructor() {
    this.lang = this.detectInitialLanguage();
    this.listeners = [];
  }

  detectInitialLanguage() {
    if (typeof window !== 'undefined' && window.location) {
      const params = new URLSearchParams(window.location.search);
      const urlLang = (params.get('lang') || '').toLowerCase();
      if (urlLang === 'cz' || urlLang === 'cs') return 'cz';
      if (urlLang === 'en') return 'en';
    }
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('permeability_lang');
      if (saved === 'cz' || saved === 'en') return saved;
    }
    return 'en';
  }

  t(key, vars = null) {
    const dict = TRANSLATIONS[this.lang] || TRANSLATIONS.en;
    let str = dict[key] !== undefined ? dict[key] : (TRANSLATIONS.en[key] !== undefined ? TRANSLATIONS.en[key] : key);
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        str = str.replace(`{${k}}`, String(v));
      }
    }
    return str;
  }

  getHelpTopic(topicId) {
    const topic = HELP_TOPICS[topicId];
    if (!topic) return null;
    return topic[this.lang] || topic.en;
  }

  setLanguage(lang) {
    const normalized = (lang === 'cz' || lang === 'cs') ? 'cz' : 'en';
    this.lang = normalized;
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('permeability_lang', normalized);
    }
    this.applyToDOM();
    for (const cb of this.listeners) cb(normalized);
  }

  onChange(cb) {
    this.listeners.push(cb);
  }

  applyToDOM() {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = this.lang === 'cz' ? 'cs' : 'en';

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = this.t(key);
    });

    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (key) el.setAttribute('title', this.t(key));
    });

    document.querySelectorAll('[data-i18n-label]').forEach((el) => {
      const key = el.getAttribute('data-i18n-label');
      if (key) el.setAttribute('label', this.t(key));
    });
  }
}
