# 2D-Permeability-Simulator: An Open-Source Interactive Web Simulator for Teaching Membrane Permeability, Acid–Base Ion Trapping, and Crystallization Kinetics

> **PREPRINT · VERSION 1.0** · Not yet peer-reviewed · Prepared for ChemRxiv · December 21, 2026

**Kateřina Storchmannová**¹ ([0000-0003-0285-6948](https://orcid.org/0000-0003-0285-6948)), **Yevgen Yurenko**¹ ([0009-0003-9252-4791](https://orcid.org/0009-0003-9252-4791)), **Václav Bazgier**¹ ([0000-0003-3393-3010](https://orcid.org/0000-0003-3393-3010)), **Jindřich Lněnička**¹ ([0009-0002-1411-727X](https://orcid.org/0009-0002-1411-727X)), and **Karel Berka**¹\* ([0000-0001-9472-2589](https://orcid.org/0000-0001-9472-2589))

¹ Department of Physical Chemistry, Faculty of Science, Palacký University Olomouc, 17. listopadu 1192/12, 779 00 Olomouc, Czech Republic (ROR: [04qxnmv42](https://ror.org/04qxnmv42))
\* Corresponding author: [karel.berka@upol.cz](mailto:karel.berka@upol.cz) · Software v1.5.0: [chemdatalab.github.io/2D-permeability-simulator](https://chemdatalab.github.io/2D-permeability-simulator/) · Zenodo Concept DOI: [10.5281/zenodo.25428857](https://doi.org/10.5281/zenodo.25428857)

---

## Abstract

Passive transport across biological lipid bilayers is a cornerstone of physical chemistry, biophysics, and pharmaceutical sciences, yet textbook instruction often compresses non-equilibrium transport into Overton's static equation (*P* = *K* · *D*_mem / *d*). This simplification obscures concentration discontinuities at phase boundaries, continuous chemical potential gradients, acid–base ionization, and drug precipitation. Here we present **2D-Permeability-Simulator** (v1.5.0), an open-source, zero-install web application and bilingual (EN/CZ) open educational resource (OER) written in modular ES6 JavaScript and HTML5 Canvas. Its computational core solves coupled two-dimensional Fickian diffusion using a partition-scaled concentration formulation (*u* = *C* / *K*) via a strictly mass-conserving alternating-direction implicit (ADI) finite-volume solver. Integrated submodels capture Henderson–Hasselbalch ionization for neutral solutes, weak acids, weak bases, and zwitterions; pH-dependent distribution *D*(pH), solubility *S*(pH), and transmembrane ion trapping; optional 2D aqueous pore leakage; Flory–Huggins-inspired cross-solute coupling (χ_AB); and Damköhler-scaled crystallization with membrane cake-layer fouling. Automated verification confirms Overton permeability agreement within `< 0.002%` across *K* ∈ [0.15, 15.0], Crank lag-time agreement within `< 1.0%` across lipid phases, exact analytical agreement for closed-box GI and lysosomal ion trapping, and bit-identical playback invariance across a 10⁴× speed span. Accompanying Predict–Observe–Explain worksheets, instructor guides, and an anonymous bilingual Pre/Post evaluation kit enable immediate classroom adoption.

**Keywords:** membrane permeability; chemical potential; Overton rule; Henderson–Hasselbalch; ion trapping; crystallization kinetics; Fickian diffusion; open educational resources; physical chemistry education

![Graphical Abstract: 2D-Permeability-Simulator](toc_graphical_abstract.png)

*Graphical Abstract: Zero-install interactive web simulator uniting Overton partition-scaled concentration profiles u(x) = C/K, BCS Class II crystallization and cake fouling, and pH-driven transmembrane ion trapping.*

---

## 1. Introduction and Pedagogical Motivation

Passive solute permeation across phospholipid bilayers governs fundamental biological processes ranging from cellular nutrient uptake to oral drug absorption and blood–brain barrier penetration.¹⁻³ In undergraduate physical chemistry, biophysics, and biopharmaceutics courses, this phenomenon is typically introduced through Overton's one-dimensional solubility–diffusion expression,

> *P* = (*K* · *D*_mem) / *d*,

where *P* is the effective permeability coefficient, *K* is the lipid–water partition coefficient, *D*_mem is the intra-membrane diffusion coefficient, and *d* is the hydrophobic core thickness.⁴ Although mathematically compact, teaching solely from steady-state algebra leaves students with persistent conceptual misconceptions. First, the *concentration discontinuity paradox* leads learners to assume that a locally higher concentration inside a hydrophobic membrane than in the adjacent aqueous donor chamber must reverse diffusive flux—confusing concentration gradients with chemical potential gradients. Second, students routinely conflate thermodynamic partitioning (*K*) with kinetic mobility (*D*_mem), expecting lipophilic molecules to move faster through viscous hydrocarbon chains. Third, static formulas omit acid–base speciation, pH-partition ion trapping across asymmetric physiological compartments,⁵˒⁶ and solubility-limited crystallization fouling encountered in Biopharmaceutics Classification System (BCS) Class II formulations.⁷

Existing computational tools leave an instructional gap between qualitative visualizations and research-grade calculations. Atomistic and coarse-grained molecular dynamics (MD) simulations⁸˒⁹ resolve position-dependent free-energy profiles Δ*G*(*z*) and local diffusivities *D*(*z*) across lipid bilayers, but require specialized software, command-line expertise, and hours of compute time, making them impractical for live lectures or introductory laboratories. Specialized permeability web servers such as PerMM¹⁰ and MolMeDB¹¹ excel as curated reference databases and physics-based prediction tools, yet operate as static lookup resources rather than interactive non-equilibrium simulators. Conversely, widely adopted open educational platforms such as PhET Interactive Simulations¹² and the Concord Consortium's Molecular Workbench¹³ build strong qualitative intuition for particle diffusion and pore transport, but do not expose quantitative lipid–water partitioning (*K*), continuous partition-scaled concentration profiles (*u*(*x*) = *C* / *K*), Henderson–Hasselbalch ion trapping, lipid-phase ordering, or cake-layer crystallization kinetics.

To bridge this gap, we developed **2D-Permeability-Simulator** (v1.5.0), a zero-install, client-side web application accompanied by CC BY 4.0 open educational resources (OER). By executing strictly mass-conserving 2D reaction–diffusion calculations directly in any modern desktop or mobile browser without login or installation, the simulator lets instructors demonstrate interfacial continuity of chemical potential, lag-time scaling, supersaturation plateaus, and physiological ion trapping in real time.

---

## 2. Physical Model and Numerical Implementation

### 2.1 Partition-Scaled Diffusion PDE and Acid–Base Ionization

To eliminate numerical instabilities caused by step-function discontinuities in *K* across water–lipid boundaries, the engine (`js/physics.js`) solves Fick's second law¹⁴ on a physical finite-volume grid (Δ*x* = *d* / *N*_mem) in terms of the continuous, partition-scaled concentration (aqueous-equivalent activity) *u*(*x*, *y*, *t*), monotonically related to ideal-solution chemical potential by μ = μ°_wat + *RT* ln *u*:

> κ(*x*, *y*) ∂*u*(*x*, *y*, *t*) / ∂*t* = ∇ · (D̂(*x*, *y*) ∇*u*(*x*, *y*, *t*)),   where   D̂(*x*, *y*) = κ(*x*, *y*) · *D*(*x*, *y*),

and *C*_free(*x*, *y*, *t*) = κ(*x*, *y*) *u*(*x*, *y*, *t*) is the free dissolved concentration. For neutral solutes in aqueous reservoirs, κ = 1 and *u* = *C*_free; inside the hydrophobic core, κ = *K*₀ and *u* = *C*_free / *K*₀. At local interfacial equilibrium (μ_water = μ_mem ⇔ *u*_water = *u*_mem), Overton's jump condition *C*_mem = *K*₀ *C*_wat emerges automatically while keeping flux **J** = −D̂ ∇*u* continuous and mass-conserving.

Acid–base speciation follows the Henderson–Hasselbalch pH-partition hypothesis.⁵˒⁶ In aqueous compartments at donor pH_D and receiver pH_R, rapid protonation equilibrium defines the neutral (or net-neutral isoelectric zwitterion) fraction *f*₀(pH):

- **Neutral solute:** *f*₀(pH) = 1
- **Weak acid (HA ⇌ H⁺ + A⁻):** *f*₀(pH) = [1 + 10^(pH − p*K*_a)]⁻¹
- **Weak base (BH⁺ ⇌ B + H⁺):** *f*₀(pH) = [1 + 10^(p*K*_a − pH)]⁻¹
- **Zwitterion (H₂A⁺ ⇌ HA± ⇌ A⁻):** *f*₀(pH) = [1 + 10^(p*K*_a1 − pH) + 10^(pH − p*K*_a2)]⁻¹

Assuming only uncharged or isoelectric species enter the hydrophobic bilayer (*K*_ion = 0), the PDE employs normalized capacities κ̃_D = κ_D / κ_ref, κ̃_mem = *K*₀ / κ_ref, and κ̃_R = κ_R / κ_ref, where κ_aq = 1 / *f*₀(pH) and κ_ref = max(κ_D, κ_R, 1) maintains double-precision stability up to |pH − p*K*_a| = 12. This unified form simultaneously yields:

1. **Effective distribution and Overton permeability:** *D*(pH_D) = *f*₀(pH_D) · *K*₀ and *P*_eff(pH_D) = *D*(pH_D) · *D*_mem / *d*.
2. **Exact *K*- and pH-independent Crank lag time:** τ_lag = *d*² / (6 *D*_mem) for a homogeneous, initially empty membrane held between a constant donor and a zero-sink receiver.⁴
3. **Exact Shore–Brodie–Hogben transmembrane ion trapping at equilibrium:** *C*_rec,eq / *C*_donor,eq = *f*₀(pH_D) / *f*₀(pH_R) (e.g., 889.1× into blood pH 7.4 for weak-acid ibuprofen from stomach pH 2.0).

When the optional transmembrane aqueous pore (`hasChannel`) is enabled under asymmetric pH, total dissolved solute *C*_free diffuses directly through the non-selective pore lumen (*K*_pore = 1), realistically collapsing ion trapping toward *C*_R / *C*_D → 1.

The PDE is integrated by an unconditionally stable alternating-direction implicit (ADI) finite-volume solver using harmonic face averaging and the double-precision Thomas algorithm (with an exact 1D fast-path when no 2D pore or painted heterogeneity is active). Every interfacial flux telescopes identically across adjacent cell faces, enforcing strict mass conservation. A fixed physical time step (`fixedDt`, automatically refined for fast aqueous pores or high *D*(pH_D) uptake) is completely decoupled from the animation playback rate (`10 µs/s` to `100 ms/s`).

### 2.2 Hydrodynamics, Thermal Scaling, Coupling, and Crystallization Fouling

Solute and membrane descriptors follow classical physical chemistry relations and experimental benchmarks.⁶ Equivalent spherical radius scales with molecular weight (MW in Da) as *R*_eq = 0.066 · (MW)^(1/3) nm, giving hydrodynamic radius *r*_h = *R*_eq · *f*_shape · (1 + 0.18 · Hydration), where *f*_shape is the Perrin friction factor for spheres, prolate rods, or oblate discs.¹⁵ Aqueous self-diffusivity follows Arrhenius scaling from *T*₀ = 298.15 K (*E*_a / *R* ≈ 2180 K), shifting *D*_wat from 2.30 × 10⁻⁵ cm²/s at 25 °C to 3.00 × 10⁻⁵ cm²/s at 37 °C. Intra-membrane diffusivity incorporates free-volume hindrance (γ_mem = 1.6 × 10⁻⁴), affinity, membrane fluidity η, and lipid acyl-chain order parameter *S*:

> *D*_mem = *D*_wat(*T*) · γ_mem · (0.5 + Affinity) · η · (1 − 0.82 *S*) · (0.17 / *r*_h)^0.6 · (1 / √*f*_shape).

Dual-solute mixtures (Solute A and Solute B) interact through a Flory–Huggins-inspired parameter χ_AB ∈ [−1, +1] representing competitive steric crowding (χ_AB > 0, reducing *D*_A,eff = *D*_A / [1 + 0.45 χ_AB *C*_B]) or cooperative co-transport (χ_AB < 0), paired with a bounded cross-gradient drift flux that strictly preserves mass for each species.

In *Crystallization* mode, excess dissolved solute above pH-dependent solubility *S*(pH) = min(*S*₀ / *f*₀(pH), 100 *S*₀) nucleates into solid precipitate *C*_precip according to reversible kinetics:

> ∂*C*_precip / ∂*t* = *k*_cryst · max(0, [*C*_free − *S*(pH)] / *S*(pH)) − *k*_dissol · *C*_precip.

Only dissolved monomers (*C*_free ≤ *S*(pH)) partition into the bilayer, producing a saturation plateau. Solid crystals accumulating at the donor–membrane interface create a physical cake layer that elevates barrier resistance:

> *P*_eff = *P*₀ / (1 + *r*_cake · C̄_precip,surface),   *D*_eff(*x*, *y*) = *D*_base(*x*, *y*) / [1 + *r*_cake · (*C*_precip,A + *C*_precip,B)].

### 2.3 Model Fidelity and Explicit Scope Boundaries

To prevent over-interpretation in teaching and research, both the UI and documentation separate exact transport physics from didactically calibrated phenomenological submodels (Table 1).

| Model Component | Category | Basis & Role in Simulator |
| :--- | :--- | :--- |
| 1D/2D Fickian PDE (κ ∂*u*/∂*t* = ∇ · (D̂ ∇*u*)) | Exact numerical PDE | Mass-conserving implicit ADI finite-volume solver with harmonic face averaging. |
| Overton *P*, Crank τ_lag, Sturm–Liouville | Exact analytical | Benchmarked against PDE and plotted live as `Analytical Ref` overlay. |
| Perrin friction & Arrhenius *D*_wat(*T*) | Classical physics | Standard ellipsoid hydrodynamics¹⁵ and thermal activation scaling. |
| Henderson–Hasselbalch *f*₀, *D*(pH), *S*(pH) | Equilibrium theory | Neutral, weak acid/base, zwitterion speciation; *K*_ion = 0 assumption. |
| Crystallization (*k*_cryst in ms⁻¹) & cake fouling | Phenomenological | Damköhler-scaled (Da ~ 1) for real-time visualization alongside permeation. |
| Cross-solute χ_AB, γ_mem, `poreCutoff` | Phenomenological | Empirical core mobility, steric pore exclusion, and mixture coupling. |

*Table 1: Separation of exact physical transport equations from didactically calibrated phenomenological submodels in 2D-Permeability-Simulator v1.5.0.*

Five explicit scope boundaries govern appropriate classroom use: (1) **no transmembrane electrostatics or Donnan potentials**—ion partitioning assumes *K*_ion = 0; (2) **homogeneous three-layer slab** rather than continuous atomistic Δ*G*(*z*) and *D*(*z*) profiles; (3) **Damköhler-scaled crystallization clock** in ms⁻¹ so bulk nucleation (normally seconds to minutes) evolves visibly on the nanoscale bilayer timescale; (4) **`Analytical Ref` overlay scope** restricted to homogeneous bilayers without pores in Infinite Dilution mode at χ_AB = 0; and (5) **didactic calibration only**—preset values (`gammaMem`, `poreCutoff`) illustrate physical trends and must not replace validated PBPK, QSAR, or MD workflows for clinical dosing predictions.

---

## 3. Software Architecture and Automated Verification

**2D-Permeability-Simulator** is engineered with zero runtime npm or backend dependencies as static ES6 modules deployed continuously via GitHub Pages. Modular separation isolates numerical physics (`js/physics.js`), deterministic presets and lab scenarios (`js/presets.js`), Canvas heatmap/bilayer/crystal rendering (`js/render.js`), HiDPI spatial and time-series charting (`js/charts.js`), standalone *K* and *D* minisimulators (`js/minisims.js`), progressive-disclosure controls and CSV export (`js/controls.js`), and zero-build EN/CZ localization (`js/i18n.js`). An optional Google Fonts stylesheet degrades cleanly to local system fonts when offline, and a cloned repository runs locally with `python -m http.server 8080`. Color-vision-deficiency (CVD) accessibility is built in via distinct solid-blue (Solute A) and dashed-red (Solute B) curves, paired with Light and Dark themes.

![Figure 1: Live interface of 2D-Permeability-Simulator (v1.5.0) in Classroom mode](figures/fig1_ui_overview.png)

*Figure 1: Live interface of 2D-Permeability-Simulator (v1.5.0) in Classroom mode showing the dual-solute default scenario (weak-acid ibuprofen and neutral caffeine at pH 7.4 across a 3.9 nm POPC bilayer). Top bar switches between Classroom / Expert modes, Infinite Dilution / Crystallization regimes, 1-click scenarios, and EN/CZ language. Below the 2D heatmap sit the live 1D C(x) / u(x) profile, receiver accumulation C_rec(t) chart with Analytical Ref overlay, and comparative metrics table.*

Figure 1 illustrates the live browser workspace, while Figure 2 presents quantitative outputs exported directly from the simulator engine across three canonical instructional scenarios. Panel (a) contrasts the sharp interfacial jump in local concentration *C*(*x*) against the smooth, continuous scaled concentration *u*(*x*) = *C* / *K*_eff in **Lab 2a** (POPC fluid bilayer, *t* = 150 µs), directly resolving the concentration discontinuity paradox. Panel (b) demonstrates **Lab 3** (BCS II carbamazepine supersaturation, *C*₀ = 3.0 mM, *S*₀ = 1.0 mM, *r*_cake = 0.80), where up to 34.5% solid precipitation and surface cake fouling flatten receiver accumulation sharply below the infinite-dilution curve and exact analytical reference. Panel (c) illustrates **Lab 5b** (GI ion trapping, stomach pH 2.0 → blood pH 7.4), contrasting weak-acid ibuprofen (reaching *C*_R / *C*_D = 889.1× at *t* = 2.0 ms, closely tracking the exact analytical curve) against basic lidocaine (trapped in acidic donor fluid) and showing how enabling an aqueous pore collapses ibuprofen accumulation.

![Figure 2: Representative quantitative outputs exported directly from js/physics.js](figures/fig2_transport_regimes.png)

*Figure 2: Representative quantitative outputs exported directly from js/physics.js: (a) Lab 2a 1D profile at t = 150 µs contrasting local concentration discontinuity C(x) with continuous scaled activity u(x) = C / K_eff; (b) Lab 3 BCS II carbamazepine crystallization and cake-layer fouling (C₀ = 3.0 mM, S₀ = 1.0 mM, r_cake = 0.80) versus infinite dilution and exact analytical reference; (c) Lab 5b GI ion trapping (pH 2.0 → 7.4) for weak-acid ibuprofen and weak-base lidocaine, plus trapping collapse when a non-selective aqueous pore is opened.*

Software correctness and numerical verification are enforced automatically on every commit through GitHub Actions CI running on both **Ubuntu Linux and Windows** across **Node.js 22 and 24**. The headless test suite (`tests/physics.test.js`) passes **23/23 tests** covering grid initialization, Perrin friction factors, Arrhenius scaling, strict mass conservation across infinite-dilution and crystallization regimes, deterministic scenario resets, aqueous pore 2D ADI convergence, frame-rate independence, translation key parity, cross-solute interaction sign consistency, extreme parameter bounds (|pH − p*K*_a| ≤ 11), Henderson–Hasselbalch speciation identities, and analytical trapping agreement. Reproducible verification benchmarks (`scripts/benchmark-analytical.js`) are summarized in Table 2 and visualized in Figure 3.

| Verification Benchmark | Analytical Target | Numerical ADI Result | Rel. Err. |
| :--- | :---: | :---: | :---: |
| Overton *K*-scaling (*K*: 0.5 → 8.0) | 16.0000× | 15.9998× | −0.001% |
| Steady-state *P*_num (*K* ∈ [0.15, 15.0]) | *K* · *D*_mem / *d* | Matches 100× span | < 0.002% |
| Crank τ_lag (POPC 3.9 nm, all *K*) | 66.06 µs | 66.66–66.67 µs | +0.91% |
| Crank τ_lag (DPPC gel 4.8 nm, 25 °C) | 944.09 µs | 952.48 µs | +0.89% |
| Closed-box Lab 2a (*t* = 200–5000 µs) | Exact series | Ibuprofen & caffeine | < 0.30% |
| GI ibuprofen trapping (pH 2.0 → 7.4) | 0.65519 mM | 0.65519 mM (889.1×) | −0.00% |
| Lysosome propranolol (pH 7.4 → 5.0) | 0.97210 mM | 0.97210 mM (249.0×) | −0.00% |
| Playback invariance (`10 µs/s`–`100 ms/s`) | Invariant @ 300 µs | Bit-identical | 0.0000% |

*Table 2: Automated analytical verification benchmarks produced by npm run benchmark (scripts/benchmark-analytical.js) on 2D-Permeability-Simulator v1.5.0.*

![Figure 3: Quantitative numerical-versus-analytical verification](figures/fig3_analytical_verification.png)

*Figure 3: Quantitative numerical-versus-analytical verification (scripts/benchmark-analytical.js): (a) Overton permeability scaling across a 100× span of K; (b) Crank lag time τ_lag = d² / (6 D_mem) across five bilayer thicknesses and lipid phases; (c) closed-box equilibration in Lab 2a versus exact Crank/Carslaw–Jaeger series; (d) asymmetric GI and lysosomal ion trapping versus analytical Sturm–Liouville solutions, annotated with playback-speed invariance across 10⁴× rates.*

---

## 4. Instructional Design, Open Educational Resources, and Classroom Deployment

The interface applies progressive disclosure to keep cognitive load manageable during introductory instruction. A single header toggle switches between a streamlined **Classroom** view (surfacing core physicochemical parameters, ionization controls, contextual `(i)` parameter popovers, and 1-click lab scenarios) and **Expert** mode (unlocking molecular geometry, bilayer order/fluidity sliders, and interactive source/sink painting). Before tackling coupled 2D transport, students can launch two isolated didactic minisimulators (`js/minisims.js`): (1) a stochastic partitioning explorer (*K* and log₁₀ *K*) obeying detailed balance across a water–lipid interface, and (2) a 2D Brownian random-walk sandbox (⟨*r*²⟩ = 4 *Dt*) contrasting mobility in water, olive oil, and the hindered lipid core. An **Overton Synthesis Panel** links measured *K* and *D* values straight into the main simulator.

All teaching materials reside in `education/` under a Creative Commons Attribution 4.0 (CC BY 4.0) license:

- **Student Lab Worksheet (`STUDENT_LAB_WORKSHEET.md`):** Five structured Predict–Observe–Explain (POE) modules for 60–90 minute virtual labs covering (i) *K* vs. *D*, (ii) Overton's rule and lag-time shifts from fluid POPC to gel DPPC, (iii) BCS II supersaturation and cake resistance, (iv) excipient cross-interactions (χ_AB), and (v) pH-partitioning, zwitterions, and ion trapping.
- **Instructor Teaching Guide (`INSTRUCTOR_TEACHING_GUIDE.md`):** Common misconception notes, full worked solutions, and a 100-point grading rubric.
- **30-Minute Classroom Pilot Kit (`CLASSROOM_PILOT_30MIN_EN.md` / `CLASSROOM_PILOT_30MIN_CZ.md`):** A concise lecture or seminar module with a 4-question conceptual Pre/Post check, 3-item usability survey, and instructor observation log.

**Initial Classroom Demonstration (Qualitative):** In December 2026, **2D-Permeability-Simulator** was demonstrated live during an MSc lecture on *Thermodynamics and Transport Phenomena* (*Petroleum and Geoenergy Engineering*, Palacký University Olomouc). Membrane–water partitioning served as an intuitive cross-disciplinary example of equal chemical potential across phase boundaries despite unequal concentrations—connecting biophysical transport directly to diffusion in heterogeneous geological media. Feedback from this initial session was qualitative and confirmed classroom clarity, zero-install usability, and interdisciplinary utility.

**Planned Quantitative Evaluation (Preprint v2):** Because formal quantitative learning-gain data are essential for peer-reviewed chemistry education reporting, we have prepared a completely anonymous, zero-email bilingual (EN/CZ) Pre/Post evaluation protocol (5–10 min self-paced flow: 4 app-independent conceptual items → browser simulator → identical 4 Post-check items plus 3 usability ratings). Recruitment uses printable A4 hallway QR posters (`HALLWAY_QR_POSTER_CZ.png`, `HALLWAY_QR_POSTER_EN.png`) bearing official university and department branding alongside shortened links (`forms.gle/KgRAkXmxYxoD12cNA` / `ZPU25TyhBSdU7t6e9` in CZ; `mEbyR1YASjJBVSSn8` / `NWT2rNVoDP5qNkYL9` in EN). No names, email addresses, student IDs, or IP addresses are collected; participation is voluntary with mandatory electronic informed consent, zero effect on course grades, and analysis strictly after final grades are recorded. A formal opinion/exemption request has been prepared for the Ethics Committee of the Faculty of Science, Palacký University Olomouc. Quantitative cohort outcomes will be collected during the spring 2027 semester and incorporated into an updated preprint version and subsequent journal submission.

---

## 5. Conclusions

**2D-Permeability-Simulator** (v1.5.0) demonstrates how zero-install, browser-native scientific computing can reconcile mathematical rigor with accessible chemical education. By uniting a strictly mass-conserving partition-scaled 2D ADI solver, Henderson–Hasselbalch acid–base ion trapping, crystallization cake fouling, automated cross-OS analytical verification, and CC BY 4.0 Predict–Observe–Explain curriculum materials, the platform offers educators a ready-to-adopt tool for teaching passive membrane transport across physical chemistry, biophysics, and pharmaceutical sciences.

---

## 6. Declarations

**Code, Data, and OER Availability.** All source code (MIT License) is publicly hosted at [github.com/chemdatalab/2D-permeability-simulator](https://github.com/chemdatalab/2D-permeability-simulator) and archived permanently on Zenodo (Concept DOI: [10.5281/zenodo.25428857](https://doi.org/10.5281/zenodo.25428857); release v1.5.0 snapshot: [10.5281/zenodo.25428859](https://doi.org/10.5281/zenodo.25428859)). Educational materials in `education/` are released under CC BY 4.0. The live web application runs without installation at [chemdatalab.github.io/2D-permeability-simulator](https://chemdatalab.github.io/2D-permeability-simulator/).

**Author Contributions (CRediT).** **K.S.:** Investigation, Software, Validation, Writing – review & editing. **Y.Y.:** Validation, Classroom testing, Writing – review & editing. **V.B.:** Software, Visualization, Writing – review & editing. **J.L.:** Methodology, Educational materials, Writing – review & editing. **K.B.:** Conceptualization, Methodology, Software, Supervision, Funding acquisition, Writing – original draft & editing.

**Declaration of Generative AI Use.** Generative AI coding and writing assistants in Google Antigravity Ultra (Gemini) were used during software engineering, UI refactoring, EN/CZ localization, unit-test scaffolding, figure scripting, and preprint drafting. The codebase, physical equations, and educational materials were independently cross-checked with Claude Opus 5.0. No AI tool is listed as an author; all human co-authors reviewed, edited, and take full responsibility for the accuracy of the mathematical formulations, automated verification tests, figures, citations, and text in this preprint.

**Funding and Acknowledgements.** This work was supported by the Czech Science Foundation (GAČR, grant no. 24-11986S), the Ministry of Education, Youth and Sports of the Czech Republic through the ELIXIR-CZ research infrastructure (LM2023055), Palacký University Olomouc project IGA_PrF_2026_002, the Department of Physical Chemistry, Faculty of Science, Palacký University Olomouc, and in part by Google through complimentary access to Google Antigravity Ultra to accelerate scientific and educational software workflows.

**Competing Interests.** The authors declare no competing financial or non-financial interests.

---

## References

1. Overton, C. E. Ueber die allgemeinen osmotischen Eigenschaften der Zelle, ihre vermuthlichen Ursachen und ihre Bedeutung für die Physiologie. *Vierteljahrsschrift der Naturforschenden Gesellschaft in Zürich* **1899**, *44*, 88–135.
2. Diamond, J. M.; Katz, Y. Interpretation of Nonelectrolyte Partition Coefficients between Dimyristoyl Lecithin and Water. *The Journal of Membrane Biology* **1974**, *17* (1), 121–154. https://doi.org/10.1007/bf01870176.
3. Walter, A.; Gutknecht, J. Permeability of Small Nonelectrolytes through Lipid Bilayer Membranes. *The Journal of Membrane Biology* **1986**, *90* (3), 207–217. https://doi.org/10.1007/bf01870127.
4. Crank, J. *The Mathematics of Diffusion*, 2nd ed.; Oxford University Press: Oxford, 1975.
5. Shore, P. A.; Brodie, B. B.; Hogben, C. A. M. The Gastric Secretion of Drugs: A pH Partition Hypothesis. *The Journal of Pharmacology and Experimental Therapeutics* **1957**, *119* (3), 361–369. https://doi.org/10.1016/s0022-3565(25)11878-8.
6. Avdeef, A. *Absorption and Drug Development: Solubility, Permeability, and Charge State*, 2nd ed.; John Wiley & Sons: Hoboken, NJ, 2012. https://doi.org/10.1002/9781118286067.
7. Amidon, G. L.; Lennernäs, H.; Shah, V. P.; Crison, J. R. A Theoretical Basis for a Biopharmaceutic Drug Classification: The Correlation of in Vitro Drug Product Dissolution and in Vivo Bioavailability. *Pharmaceutical Research* **1995**, *12* (3), 413–420. https://doi.org/10.1023/a:1016212804288.
8. Marrink, S. J.; Berendsen, H. J. C. Simulation of Water Transport through a Lipid Membrane. *The Journal of Physical Chemistry* **1994**, *98* (15), 4155–4168. https://doi.org/10.1021/j100066a040.
9. Paloncýová, M.; Vávrová, K.; Sovová, Ž.; DeVane, R.; Otyepka, M.; Berka, K. Structural Changes in Ceramide Bilayers Rationalize Increased Permeation through Stratum Corneum Models with Shorter Acyl Tails. *The Journal of Physical Chemistry B* **2015**, *119* (30), 9811–9819. https://doi.org/10.1021/acs.jpcb.5b05522.
10. Lomize, A. L.; Hage, J. M.; Schnitzer, K.; Golobokov, K.; LaFaive, M. B.; Forsyth, A. C.; Pogozheva, I. D. PerMM: A Web Tool and Database for Analysis of Passive Membrane Permeability and Translocation Pathways of Bioactive Molecules. *Journal of Chemical Information and Modeling* **2019**, *59* (7), 3094–3099. https://doi.org/10.1021/acs.jcim.9b00225.
11. Juračka, J.; Šrejber, M.; Melíková, M.; Bazgier, V.; Berka, K. MolMeDB: Molecules on Membranes Database. *Database* **2019**, *2019*, baz078. https://doi.org/10.1093/database/baz078.
12. Wieman, C. E.; Adams, W. K.; Perkins, K. K. PhET: Simulations That Enhance Learning. *Science* **2008**, *322* (5902), 682–683. https://doi.org/10.1126/science.1161948.
13. Xie, Q.; Tinker, R. Molecular Dynamics Simulations of Chemical Reactions for Use in Education. *Journal of Chemical Education* **2006**, *83* (1), 77–83. https://doi.org/10.1021/ed083p77.
14. Fick, A. Ueber Diffusion. *Poggendorff's Annalen der Physik und Chemie* **1855**, *94* (1), 59–86. https://doi.org/10.1002/andp.18551700105.
15. Perrin, F. Mouvement brownien d'un ellipsoïde (II). Rotation libre et dépolarisation des fluorescences. Translation et diffusion de molécules ellipsoïdales. *Journal de Physique et le Radium* **1936**, *7* (1), 1–11. https://doi.org/10.1051/jphysrad:01936007010100.
