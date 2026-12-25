# 2D Membrane Permeability & Diffusion Simulator (Dual-Solute & Crystallization)

An interactive, zero-install web application for visualizing and simulating 2D non-steady-state dual-solute diffusion, cross-solute interactions, concentration-dependent solubility limits, crystallization kinetics, and passive permeation across lipid bilayer membranes.

> **Minimum Testable Scientific Claim:** Solves 2D finite-volume Fickian diffusion across lipid bilayers while conserving total solute mass to `< 0.001%`, matching Overton's steady-state permeability $P = K D_{\text{mem}}/d$ within `< 0.01%` across $K \in [0.15, 15.0]$, reproducing Crank's classical lag time $\tau_{\text{lag}} = d^2/(6 D_{\text{mem}})$ within `< 1.0%`, and exhibiting `< 0.01%` playback-speed variance across a $10^4\times$ rate span — verified automatically via `npm test` and `npm run benchmark`.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-00F2FE?style=for-the-badge&logo=github)](https://chemdatalab.github.io/2D-permeability-simulator/)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25428857.svg)](https://doi.org/10.5281/zenodo.25428857)
[![CI Tests](https://github.com/chemdatalab/2D-permeability-simulator/actions/workflows/ci.yml/badge.svg)](https://github.com/chemdatalab/2D-permeability-simulator/actions/workflows/ci.yml)
[![Code License: MIT](https://img.shields.io/badge/Code%20License-MIT-00F5D4?style=for-the-badge)](LICENSE)
[![OER License: CC BY 4.0](https://img.shields.io/badge/OER%20License-CC%20BY%204.0-lightgrey?style=for-the-badge)](education/LICENSE)

---

## 🔬 Overview & Theoretical Principles

The **2D Membrane Permeability & Diffusion Simulator** provides a quantitative visual environment to simulate solute transport across biological lipid bilayer membranes based on:
- **Coupled Dual-Solute Fickian Diffusion** using normalized partition-scaled concentration $u$ (linked to chemical potential $\mu = \mu^\circ_{\text{donor}} + RT \ln u$).
- **Henderson–Hasselbalch Acid–Base Ionization ($\text{pH}/\text{p}K_a$):** Models neutral species, weak acids, weak bases, and diprotic zwitterions ($\text{p}K_{a1}, \text{p}K_{a2}$), pH-dependent distribution $D(\text{pH}) = f_0(\text{pH}) K_0$, pH-dependent solubility $S(\text{pH})$, and **transmembrane ion trapping** across asymmetric donor/receiver pH gradients.
- **Flory-Huggins Cross-Solute Interactions ($\chi_{AB}$)** modeling competitive steric crowding or co-transport.
- **Concentration Dependence & Solubility Limits ($C_{\text{sat}}$)** with nucleation, precipitation kinetics, and dissolution.
- **Membrane Surface Fouling & Cake Resistance** caused by solid crystal deposition.
- **Overton's Solubility-Diffusion Rule**, **Perrin Hydrodynamic Friction Theory**, and **Arrhenius Thermal Activation**.

---

## 📐 Mathematical & Physical Formulation

### 1. Fick's 2nd Law & Partition-Scaled Concentration Formulation
Mass transport across phase boundaries with step-function partition coefficients $K$ is modeled on a physical finite-volume grid ($\Delta x = d / N_{\text{mem}}$) using the continuous partition-scaled concentration (aqueous-equivalent activity) $u(x,y,t)$, monotonically related to chemical potential by $\mu = \mu^\circ_{\text{wat}} + RT \ln u$:

```math
K(x,y) \frac{\partial u(x,y,t)}{\partial t} = \frac{\partial C_{\text{free}}(x,y,t)}{\partial t} = \nabla \cdot \left( \hat{D}(x,y) \, \nabla u(x,y,t) \right), \qquad \hat{D}(x,y) = K(x,y) \cdot D(x,y)
```

where $u(x,y,t)$ relates to free dissolved solute concentration $C_{\text{free}}(x,y,t)$ by:

```math
u(x,y,t) = \begin{cases}
C_{\text{free}}(x,y,t) & \text{in aqueous reservoirs } (K = 1,\; \hat{D} = D_{\text{wat}}) \\
\frac{C_{\text{free}}(x,y,t)}{K} & \text{inside hydrophobic lipid core } (\hat{D} = K \cdot D_{\text{mem}})
\end{cases}
```

Writing the diffusive mobility explicitly as $`\hat{D}_{\text{mem}} = K \cdot D_{\text{mem}}`$ guarantees both Overton's steady-state flux scaling ($`J = -\hat{D}_{\text{mem}} \nabla u = -\frac{K D_{\text{mem}}}{d} \Delta C`$) and Crank's $K$-independent transient dynamics inside the membrane ($`\partial u / \partial t = D_{\text{mem}} \nabla^2 u \implies \tau_{\text{lag}} = d^2 / (6 D_{\text{mem}})`$ for constant donor, zero-concentration sink receiver, and initially empty homogeneous membrane). The PDE is integrated via an unconditionally stable, strictly mass-conserving implicit tridiagonal alternating-direction (ADI) finite-volume solver with a fixed physical time step (automatically refined when a fast 2D aqueous pore is active) completely decoupled from the animation playback rate (`10 µs/s` – `100 ms/s`). At thermodynamic equilibrium across the lipid-water interface ($`\mu_{\text{water}} = \mu_{\text{membrane}} \iff u_{\text{water}} = u_{\text{membrane}}`$), Overton's partition jump condition holds:

```math
C_{\text{membrane}} = K \cdot C_{\text{water}}
```

---

### 2. Henderson–Hasselbalch Acid–Base Ionization, $\log D(\text{pH})$, $S(\text{pH})$ & Ion Trapping
In aqueous compartments at local pH (donor $\text{pH}_D$, receiver $\text{pH}_R$), rapid acid–base equilibrium determines the neutral (or net-neutral isoelectric zwitterion) fraction $f_0(\text{pH})$:

```math
f_0(\text{pH}) = \begin{cases}
1 & \text{neutral} \\
\left(1 + 10^{\text{pH} - \text{p}K_a}\right)^{-1} & \text{weak acid } (\text{HA} \rightleftharpoons \text{H}^+ + \text{A}^-) \\
\left(1 + 10^{\text{p}K_a - \text{pH}}\right)^{-1} & \text{weak base } (\text{BH}^+ \rightleftharpoons \text{B} + \text{H}^+) \\
\left(1 + 10^{\text{p}K_{a1} - \text{pH}} + 10^{\text{pH} - \text{p}K_{a2}}\right)^{-1} & \text{zwitterion } (\text{H}_2\text{A}^+ \rightleftharpoons \text{HA}^\pm \rightleftharpoons \text{A}^-)
\end{cases}
```

Under the pH-partition hypothesis (only uncharged/isoelectric species partition into the hydrophobic core with intrinsic $K_0 = 10^{\log P}$), writing the PDE with normalized regional capacities $`\tilde{\kappa}_D = \kappa_D / \kappa_{\text{ref}}`$, $`\tilde{\kappa}_{\text{mem}} = K_0 / \kappa_{\text{ref}}`$, $`\tilde{\kappa}_R = \kappa_R / \kappa_{\text{ref}}`$ (where $`\kappa_{\text{aq}} = 1 / f_0(\text{pH})`$ and $`\kappa_{\text{ref}} = \max(\kappa_D, \kappa_R, 1)`$) automatically guarantees:
- **Effective distribution & permeability:** $`D(\text{pH}_D) = f_0(\text{pH}_D) \cdot K_0`$ and $`P_{\text{eff}}(\text{pH}_D) = D(\text{pH}_D) D_{\text{mem}} / d`$.
- **Exact Jacobs / Shore–Brodie–Hogben ion trapping at equilibrium:** $`C_{\text{rec,eq}} / C_{\text{donor,eq}} = f_0(\text{pH}_D) / f_0(\text{pH}_R)`$ (e.g., $889\times$ into blood pH 7.4 for weak-acid Ibuprofen from stomach pH 2.0; $249\times$ into acidic lysosome pH 5.0 for weak-base Propranolol from blood pH 7.4).
- **pH-dependent solubility:** $`S(\text{pH}) = \min\!\left(S_0 / f_0(\text{pH}),\; 100\,S_0\right)`$ (capped at salt solubility product $K_{sp}$ ceiling).
- **Non-selective aqueous pore leakage:** When `hasChannel` is enabled under asymmetric pH, total solute $C_{\text{free}}$ diffuses directly through the aqueous pore lumen, realistically dissipating ion trapping ($`C_R / C_D \to 1`$) while strictly conserving mass.

---

### 3. Cross-Solute Coupling & Interactions ($\chi_{AB}$)
Mutual interactions between Solute A and Solute B in concentrated mixtures are captured via interaction parameter $\chi_{AB}$:
- **Steric Crowding / Repulsion ($\chi_{AB} > 0$):** High local concentration of Solute B reduces local diffusivity of Solute A:
  $$D_{A,\text{eff}} = \frac{D_A}{1 + 0.45 \chi_{AB} C_B}$$
- **Co-Transport / Attraction ($\chi_{AB} < 0$):** Facilitated mobility via permeation enhancers or co-solvents:
  $$D_{A,\text{eff}} = D_A \left(1 + 0.45 |\chi_{AB}| \min(3, C_B)\right)$$
- **Cross-Interaction Drift:** Coupled finite-volume flux additionally includes a saturated Flory–Huggins-inspired cross-gradient contribution so repulsive $\chi_{AB} > 0$ drives Solute A away from high-concentration regions of Solute B while attractive $\chi_{AB} < 0$ draws them together, strictly conserving total mass for each solute:

```math
\mathbf{J}_A^{\text{cross}} = -\hat{D}_A \left(+0.08 \, \chi_{AB} \frac{\bar{C}_A}{\bar{C}_A + 0.25} K_B \nabla u_B\right)
```

---

### 4. Concentration Dependence, Solubility Limits & Crystallization Kinetics
Transport occurs across two regimes toggleable by the user:

#### 💧 Infinite Dilution Mode
Assumes ideal dilute solutions ($C_{\text{sat}} \to \infty$) where all solute exists as free monomers with linear flux response $J \propto \Delta C$.

#### 💎 Crystallization & Solubility Mode
When total local concentration exceeds aqueous solubility limit ($C_{\text{free}} > C_{\text{sat}}$), supersaturation occurs ($\Delta C = C_{\text{free}} - C_{\text{sat}} > 0$). Excess solute nucleates and precipitates into solid crystalline fraction $C_{\text{precip}}$:

```math
\frac{\partial C_{\text{precip}}}{\partial t} = \begin{cases}
k_{\text{cryst}}\,\dfrac{C_{\text{free}}}{S(\text{pH})}\,(C_{\text{free}} - S(\text{pH})) & C_{\text{free}} > S(\text{pH}) \\[6pt]
0 & C_{\text{free}} = S(\text{pH}) \text{ or } (C_{\text{free}} < S(\text{pH}),\, C_{\text{precip}} = 0) \\[6pt]
-k_{\text{dissol}}\,(S(\text{pH}) - C_{\text{free}}) & C_{\text{free}} < S(\text{pH}),\, C_{\text{precip}} > 0
\end{cases}
```

*(Implemented in `js/physics.js` via exact local exponential relaxation capped by available solid $C_{\text{precip}}$, so solid crystals stay stable at saturation $C_{\text{free}} = S(\text{pH})$ and units balance in $\text{mM}\cdot\text{ms}^{-1}$.)*

- **Free Monomer Activity:** Only dissolved $`C_{\text{free}} \le C_{\text{sat}}`$ drives scaled concentration $u$ and partitions into the lipid bilayer.
- **Saturation Flux Plateau:** Flux plateaus at high concentration rather than increasing indefinitely.
- **Membrane Surface Fouling / Cake Layer:** Precipitated crystals depositing at the donor-membrane boundary ($x = x_{\text{memStart}}$) form a physical cake layer that increases barrier diffusion resistance:

```math
D_{\text{eff}}(x, y) = \frac{D_{\text{base}}(x, y)}{1 + r_{\text{cake}} \cdot (C_{\text{precip}, A} + C_{\text{precip}, B})}, \qquad P_{\text{eff}} = \frac{P_0}{1 + r_{\text{cake}} \cdot \bar{C}_{\text{precip, surface}}}
```

---

### 5. Molecular Weight, Hydrodynamic Radius & Perrin Shape Factors
Solute size is determined by equivalent spherical radius $R_{\text{eq}}$ derived from molecular weight ($MW$ in Da):

$$R_{\text{eq}} = 0.066 \cdot (MW)^{1/3} \quad [\text{nm}]$$

Hydrodynamic radius $r_h$ incorporates molecular geometry through Perrin friction factor $f_{\text{shape}}$ and water hydration shell factor:

$$r_h = R_{\text{eq}} \cdot f_{\text{shape}} \cdot (1 + 0.18 \cdot \text{Hydration})$$

- **Sphere / Isometric**:
  $$f_{\text{shape}} = 1.0$$
- **Prolate Ellipsoid (Rod / Cylinder)** with aspect ratio $p = a/b$:
  $$f_{\text{shape}} = \frac{\sqrt{p^2 - 1}}{p^{1/3} \ln\left(p + \sqrt{p^2 - 1}\right)}$$
- **Oblate Ellipsoid (Disc / Planar Ring)** with aspect ratio $p = a/b$:
  $$f_{\text{shape}} = \frac{\sqrt{p^2 - 1}}{p^{2/3} \arctan\left(\sqrt{p^2 - 1}\right)}$$

---

### 6. Temperature Scaling (Arrhenius Equation)
Aqueous self-diffusion $D_{\text{water}}(T)$ scales with temperature $T$ relative to reference temperature $T_0 = 298.15\text{ K}$ ($25^\circ\text{C}$):

$$D_{\text{water}}(T) = D_0 \cdot \exp\left(-\frac{E_a}{R T} + \frac{E_a}{R T_0}\right)$$

where $E_a / R \approx 2180\text{ K}$, scaling $D_{\text{water}}$ from $2.30 \times 10^{-5}\text{ cm}^2/\text{s}$ at $25^\circ\text{C}$ to $3.00 \times 10^{-5}\text{ cm}^2/\text{s}$ at $37^\circ\text{C}$ (human body temperature).

---

### 7. Hydrophobic Membrane Core Diffusion & Intrinsic Bilayer Permeability
Diffusion within hydrocarbon acyl chains $D_{\text{mem}}$ incorporates steric free-volume hindrance ($\gamma_{\text{mem}} = 2.16 \times 10^{-4}$, strictly decoupled from $K_0$), fluidity $\eta$, lipid order parameter $S$, and solute shape:

```math
D_{\text{mem}} = D_{\text{water}}(T) \cdot \gamma_{\text{mem}} \cdot \eta \cdot (1 - 0.82 \, S) \cdot \left(\frac{0.17}{r_h}\right)^{0.6} \cdot \frac{1}{\sqrt{f_{\text{shape}}}}
```

- **Intrinsic Bilayer Permeability ($P_{\text{eff}} = P_m$, no UWL):**
  $$P_{\text{eff}} = \frac{K \cdot D_{\text{mem}}}{d \cdot (1 + r_{\text{cake}} \cdot C_{\text{precip}})} \quad [\text{cm/s}]$$
  where $d$ is the **overall bilayer thickness** (e.g., $d \approx 3.9\text{ nm}$ for fluid POPC vs. hydrophobic core $2D_C \approx 2.9\text{ nm}$, Kučerka et al. 2011).
- **Theoretical Physical Lag Time ($\tau_{\text{lag}}$, constant donor / zero-sink receiver / initially solute-free homogeneous membrane):**
  $$\tau_{\text{lag}} = \frac{d^2}{6 D_{\text{mem}}} \cdot (1 + r_{\text{cake}} \cdot C_{\text{precip}})$$

---

### 8. Model Fidelity: Exact Physics vs. Phenomenological Models
To keep scientific boundaries transparent for both instructors and researchers, the simulator separates exact transport equations from didactically calibrated phenomenological submodels:

| Component | Category | Basis & Role in Simulator |
| :--- | :--- | :--- |
| **1D/2D Fickian PDE** ($K \partial_t u = \nabla \cdot (\hat{D} \nabla u)$, $\hat{D} = K D$) | **Exact numerical PDE** | Strictly mass-conserving implicit tridiagonal ADI finite-volume solver with harmonic face averaging. |
| **Overton $P$, Crank $\tau_{\text{lag}}$, Closed-Box Sturm–Liouville** | **Exact analytical solutions** | Directly compared against numerical solver in `scripts/benchmark-analytical.js` and the UI `Analytical Ref` overlay. |
| **Perrin ellipsoid friction & Arrhenius $D_{\text{water}}(T)$** | **Classical physical relations** | Standard hydrodynamic shape factors (`Perrin1936`) and thermal activation scaling. |
| **Crystallization kinetics ($k_{\text{cryst}}$ in $\text{ms}^{-1}$) & cake fouling ($r_{\text{cake}}$)** | **Phenomenological / didactic** | Damköhler-scaled ($\text{Da} \sim 1$) so precipitation and surface fouling evolve visibly alongside nanoscale bilayer permeation. |
| **Cross-solute coupling ($\chi_{AB}$), $\gamma_{\text{mem}} = 2.16 \times 10^{-4}$, `poreCutoff`** | **Phenomenological / didactic** | Saturated Flory–Huggins-inspired coupling and empirical free-volume / steric-pore scaling for conceptual exploration. |

**Calibration Rationale & Parameter Sensitivity (Tip 8):**
- $`\gamma_{\text{mem}} = 2.16 \times 10^{-4}`$ (decoupled from $K_0$) calibrates fluid POPC intra-membrane diffusivity for Ibuprofen ($`r_h = 0.43\,\text{nm}`$, $37^\circ\text{C}$) to $`D_{\text{mem}} \approx 3.84 \times 10^{-10}\,\text{cm}^2/\text{s}`$, yielding $`P_{\text{eff}}(7.4) = 3.49 \times 10^{-3}\,\text{cm/s}`$ and $`\tau_{\text{lag}} \approx 66\,\mu\text{s}`$ (Caffeine: $`D_{\text{mem}} = 3.63 \times 10^{-10}\,\text{cm}^2/\text{s}`$, $`\tau_{\text{lag}} \approx 70\,\mu\text{s}`$, $`P_{\text{eff}} = 7.93 \times 10^{-4}\,\text{cm/s}`$).
- The order-parameter term $(1 - 0.82 S)$ ensures non-negative mobility up to the slider ceiling ($S = 0.95$) while producing a realistic ~12–14× permeability drop / lag-time increase between fluid POPC ($S = 0.60$) and gel DPPC ($S = 0.90$).
- Cross-solute coupling weights ($`0.45\,\chi_{AB}`$ diffusivity modulation and $`0.08\,\chi_{AB}`$ saturated drift) are bounded so diffusivities stay strictly positive and total mass remains conserved across the full slider span ($`\chi_{AB} \in [-1, +1]`$).
- `poreCutoff` models smooth steric hindrance inside an aqueous transmembrane pore ($`K_{\text{pore}} = 1`$), permitting small hydrophilic solutes to bypass the hydrophobic core while excluding large macromolecules ($`r_h > 1.8\,\text{nm}`$).

---

### 9. Numerical Verification vs. Educational Validation (`npm run benchmark`)
- **Software & Numerical Verification (Automated, Quantitative):** The finite-volume tridiagonal ADI solver is verified on every commit against exact analytical solutions and physical invariants via `node scripts/benchmark-analytical.js` and the automated CI test suite (`tests/physics.test.js`):

| Verification Check | Analytical Target | Numerical Result | Relative Error |
| :--- | :---: | :---: | :---: |
| **Overton linear $K$-scaling** ($K: 0.5 \to 8.0$, POPC) | $J(8.0) / J(0.5) = 16.000\times$ | $15.9998\times$ | **$-0.001\%$** |
| **Steady-state permeability $P_{\text{num}}$** ($K \in [0.15, 15.0]$) | $P_{\text{Overton}} = K D_{\text{mem}} / d$ | Matches across $100\times$ span of $K$ | **$< 0.002\%$** |
| **Crank lag time $\tau_{\text{lag}}$** (POPC $3.9\text{ nm}$, all $K$) | $66.06\;\mu\text{s}$ ($K$-independent) | $66.66\text{–}66.67\;\mu\text{s}$ | **$+0.91\%$** |
| **Crank lag time $\tau_{\text{lag}}$** (DPPC Gel $4.8\text{ nm}$, $25^\circ\text{C}$) | $944.09\;\mu\text{s}$ | $952.48\;\mu\text{s}$ | **$+0.89\%$** |
| **Closed-box Sturm–Liouville curve** ($t = 100\text{–}5000\;\mu\text{s}$) | Exact Crank / Carslaw–Jaeger | Matches Ibuprofen & Caffeine (pH 7.4) | **$< 0.3\%$** |
| **GI & Lysosomal Ion Trapping** (pH 2→7.4; 7.4→5) | Exact asymmetric Sturm–Liouville | $889.1\times$ (Ibuprofen) & $249.0\times$ (Propranolol) | **$0.00\%$** |
| **Playback speed invariance** (`10 µs/s` – `100 ms/s`) | Invariant at $T = 300\;\mu\text{s}$ | Bit-identical across $10^4\times$ rates | **$0.0000\%$** |

- **Pedagogical & Empirical Validation (In Progress):** An initial qualitative classroom deployment was conducted in December 2026 during an MSc lecture on *Thermodynamics and Transport Phenomena* (*Petroleum and Geoenergy Engineering*, Palacký University Olomouc). A formal quantitative Pre/Post concept-inventory study is prepared in [education/CLASSROOM_PILOT_30MIN_EN.md](education/CLASSROOM_PILOT_30MIN_EN.md) / [CZ](education/CLASSROOM_PILOT_30MIN_CZ.md) and has not yet been evaluated on a controlled student cohort.

---

## ⚠️ Limitations & Scope Boundaries

To prevent misapplication outside its intended educational domain, users and instructors should note the following explicit boundaries:

1. **pH-Partition Hypothesis (No Electrostatics / Donnan Potential):** Models Henderson–Hasselbalch acid–base ionization (neutral, weak acid, weak base, and diprotic zwitterion), $\log D(\text{pH})$, $S(\text{pH})$, and transmembrane ion trapping assuming only neutral/isoelectric species cross the hydrophobic lipid core ($K_{\text{ion}} = 0$), without transmembrane electrostatic potential $\Delta\psi$ or Donnan effects.
2. **Homogeneous 3-Layer Slab Approximation:** The lipid bilayer is represented as a homogeneous hydrophobic slab between two aqueous reservoirs rather than continuous atomistic free-energy $\Delta G(z)$ and position-dependent diffusivity $D(z)$ profiles from molecular dynamics.
3. **Damköhler-Scaled Crystallization Clock:** Crystallization rates ($k_{\text{cryst}}$ in $\text{ms}^{-1}$) are scaled to match the nanoscale bilayer transport timescale ($\text{Da} \sim 1$) so precipitation and cake resistance can be observed in real time alongside permeation; bulk pharmaceutical nucleation typically occurs over seconds to minutes.
4. **Scope of the 1D `Analytical Ref` Overlay:** The exact 1D Crank–Overton closed-box overlay is valid strictly for homogeneous bilayers (without a 2D aqueous pore) in *Infinite Dilution* mode at $\chi_{AB} = 0$, and is automatically hidden when a transmembrane pore is active.
5. **Didactic Calibration Only:** Default preset parameters (`gammaMem`, `poreCutoff`, and Lab 3 Carbamazepine's scaled $K_0 = 3.50$ vs. experimental $\log P \approx 2.45$) are calibrated for transparent physical-chemistry instruction and must not be used as clinical pharmacokinetic or dosing predictors in place of validated QSAR/PBPK/MD workflows.
6. **No Unstirred Water Layer (UWL) — Intrinsic Bilayer Permeability:** The solver omits aqueous boundary-layer diffusion resistance; reported $P_{\text{eff}}$ is the **intrinsic bilayer permeability** ($P_m$), which can reach $\sim 3\text{ cm/s}$ for neutral low-pH ibuprofen, whereas experimental apparent permeability ($P_{\text{app}}$) is capped near $\sim 10^{-3}\text{ cm/s}$ by the UWL.

---

## 🚀 Key Features & Highlights

- **3-Tier Progressive Disclosure (`Basic` / `Classroom` / `Expert`) & 1-Click Lab Scenarios**: First-time visitors open in a clutter-free **🌱 Basic** mode (default; direct URLs `?mode=basic|classroom|expert`) with 5 curated lecture demos, plain-language explanations, dynamic live trend pills, and automatic highlighting of the 2–3 most relevant metrics while keeping both the 1D Profile and $C_{\text{rec}}(t)$ charts side-by-side. Switch to **🎓 Classroom** mode for full inquiry lab controls (aligned directly to the 5 lab modules, including pH-partitioning and GI/lysosomal ion trapping) or **🔬 Expert** mode for all physicochemical, ionization, geometry, and bilayer parameters plus persistent source/sink paint tools.
- **Bilingual UI (EN / CZ)**: Zero-build client-side language toggle (`EN` default for international OER; one-click `CZ` or `?lang=cz` URL parameter for Czech classrooms).
- **Dual-Solute Simulation**: Simultaneous tracking and visualization of **Solute A (Blue, solid curve)** and **Solute B (Red, dashed curve for CVD accessibility)** with individual partition coefficients, hydrodynamic radii, and initial concentrations.
- **Physical Regime Switch**: One-click toggle between **💧 Infinite Dilution Mode** (hiding inactive crystallization sliders) and **💎 Crystallization Mode**.
- **Visual Crystallization & Cake Layer**: Shimmering micro-crystals on the 2D canvas and visible membrane surface crust.
- **Orthogonal Visualizers**:
  - *Heatmap / Bilayer (Micro) View*: Independently switchable from solute display (`Both A+B`, `Solute A`, `Solute B`), with dynamic numeric color-bar legend and animated lipid bilayers.
- **Dynamic HiDPI 1D & Time-Series Charts**:
  - **1D Spatial Profile:** Real-time toggle between concentration $C(x)$ (showing free monomers, shaded precipitates, and $C_{\text{sat}}$ lines) and continuous partition-scaled concentration $u(x) = C/K$, with Linear and $\log_{10}$ Y-axis scaling.
  - **Receiver Accumulation $C_{\text{rec}}(t)$ / Instantaneous Flux $J(t)$:** Full-history receiver accumulation and derivative flux curves on the true physical bilayer clock (`µs / ms / s`), with a 1-click **`Analytical Ref`** toggle overlaying the exact 1D Crank–Overton closed-box solution and $\tau_{\text{lag}}$ marker for homogeneous bilayers, plus clean single-schema CSV exports.
- **Comparative Metrics Table**: Side-by-side comparison of $D_{\text{wat}}$, $D_{\text{mem}}$, $P_{\text{eff}}$, $\log_{10} K$, $\log_{10} P_{\text{eff}}$, $C_{\text{sat}}$, % Precipitated, and microscopic bilayer lag time $\tau_{\text{lag}}$, with contextual `(i)` parameter help popovers.

---

## 🎓 Teaching & Classroom Adoption (OER)

The simulator is designed for immediate classroom adoption (60–90 minute lectures, flipped classrooms, or virtual laboratory sessions) in **Biophysics**, **Physical Chemistry**, **Biopharmaceutics**, and **Pharmacokinetics**:

- **Student Lab Worksheet ([education/STUDENT_LAB_WORKSHEET.md](education/STUDENT_LAB_WORKSHEET.md)):** Five guided **Predict–Observe–Explain (POE)** modules covering (1) $K$ vs. $D$ minisimulators, (2) Overton's rule, chemical potential continuity, and lag time $\tau_{\text{lag}}$ across POPC vs. DPPC membranes, (3) BCS Class II supersaturation ("spring-and-parachute" effect) and membrane caking, (4) dual-solute excipient interactions ($\chi_{AB}$), and (5) Henderson–Hasselbalch pH-partitioning, zwitterions, $S(\text{pH})$, and GI/lysosomal ion trapping.
- **Instructor Teaching Guide ([education/INSTRUCTOR_TEACHING_GUIDE.md](education/INSTRUCTOR_TEACHING_GUIDE.md)):** Misconception notes, complete solution key, and a 100-point grading rubric.
- **30-Minute Classroom Pilot Kit ([EN](education/CLASSROOM_PILOT_30MIN_EN.md) / [CZ](education/CLASSROOM_PILOT_30MIN_CZ.md)):** Ready-to-run lecture/seminar activity with an anonymous 4-question Pre/Post concept check, instructor key, 3-item usability survey, and observation log.
- **Zero-Install Access:** Students can open the [Live Demo](https://chemdatalab.github.io/2D-permeability-simulator/) directly in any modern browser or run it offline via `python -m http.server 8080`.

---

## 📁 Repository Structure

```
2D-permeability-simulator/
├── .github/
│   └── workflows/
│       └── ci.yml                  # Automated Node.js syntax & physics test CI (Ubuntu & Windows)
├── index.html                      # HTML5 layout, toolbar, regime toggle & side-by-side metrics
├── css/
│   └── styles.css                  # Scientific UI styling (Light/Dark themes), responsive grid
├── js/
│   ├── presets.js                  # Deterministic defaults, solute/lipid presets & Lab Scenarios
│   ├── i18n.js                     # Zero-build EN/CZ translations & contextual (i) help topics
│   ├── physics.js                  # 2D mass-conserving finite-volume Fickian PDE solver & crystallization
│   ├── render.js                   # Sprite-cached particles, composite heatmap, bilayer & crystal renderer
│   ├── charts.js                   # HiDPI 1D C(x)/u(x) profiles & C_rec(t)/J(t) CVD-accessible charts
│   ├── minisims.js                 # Educational minisimulators for partition (K) and diffusion (D)
│   ├── controls.js                 # Classroom/Expert UI, PointerEvent painting, help modal & CSV export
│   └── app.js                      # Frame-rate-independent ES module animation loop & keyboard shortcuts
├── scripts/
│   ├── check-syntax.js             # Cross-platform Node.js ES module syntax verifier
│   └── benchmark-analytical.js     # Overton P, Crank lag time & speed-invariance benchmark
├── education/                      # Open Educational Resources (OER) Package (CC-BY-4.0)
│   ├── LICENSE                     # Creative Commons Attribution 4.0 (CC BY 4.0) license
│   ├── CLASSROOM_PILOT_30MIN_EN.md # 30-minute lecture/seminar pilot & Pre/Post check (EN)
│   ├── CLASSROOM_PILOT_30MIN_CZ.md # 30-minute lecture/seminar pilot & Pre/Post check (CZ)
│   ├── STUDENT_LAB_WORKSHEET.md    # Guided student inquiry worksheet (BCS case studies)
│   └── INSTRUCTOR_TEACHING_GUIDE.md# Solution key, pedagogy guide & grading rubric
├── tests/
│   └── physics.test.js             # Automated Node.js test suite (node:test, 25/25 suites passing)
├── package.json                    # Node.js metadata, npm test & syntax check scripts
├── CITATION.cff                    # Citation metadata for academic tracking
├── .zenodo.json                    # Zenodo archival metadata (authors, ORCIDs, license, grants)
├── CONTRIBUTING.md                 # Contribution guidelines
├── CODE_OF_CONDUCT.md             # Contributor Covenant code of conduct
├── LICENSE                         # MIT License (software source code)
└── README.md                       # Application documentation & scientific formulation
```

---

## 💻 Local Development & Testing

1. **Clone Repository**:
   ```bash
   git clone https://github.com/chemdatalab/2D-permeability-simulator.git
   cd 2D-permeability-simulator
   ```

2. **Run Local Server**:
   ```bash
   # Python 3
   python -m http.server 8080
   ```
   Open `http://localhost:8080` in your web browser.

3. **Run Automated Test Suite & Analytical Benchmark**:
   ```bash
   npm test
   # or directly:
   node --test tests/physics.test.js

   # Analytical verification benchmark (Overton P, Crank lag time, speed invariance):
   npm run benchmark

   # Syntax check across all JS modules:
   npm run lint:syntax
   ```

---

## 📚 Scientific References & Further Reading

This simulator and its mathematical-physical model are grounded in the theoretical and experimental foundations of membrane biophysics:

1. **Overton, C. E. (1899).** *Ueber die allgemeinen osmotischen Eigenschaften der Zelle, ihre vermuthlichen Ursachen und ihre Bedeutung für die Physiologie.* Vierteljahrsschrift der Naturforschenden Gesellschaft in Zürich, 44, 88–135.
   > *Foundational work on membrane permeability establishing the solubility-diffusion hypothesis (permeability correlates directly with oil/water partition coefficient).*

2. **Fick, A. (1855).** *Ueber Diffusion.* Poggendorff's Annalen der Physik und Chemie, 94(1), 59–86. [DOI: 10.1002/andp.18551700105](https://doi.org/10.1002/andp.18551700105)
   > *Formulation of Fick's 1st and 2nd laws of diffusion describing diffusive flux and time-dependent concentration dynamics.*

3. **Diamond, J. M., & Katz, Y. (1974).** *Interpretation of nonelectrolyte partition coefficients between dimyristoyl lecithin and water.* The Journal of Membrane Biology, 17(1), 121–154. [DOI: 10.1007/BF01870176](https://doi.org/10.1007/BF01870176)
   > Detailed thermodynamic analysis of partition coefficient $K$ and solvation contributions of nonelectrolytes across lipid bilayers.

4. **Marrink, S. J., & Berendsen, H. J. (1994).** *Simulation of water transport through a lipid membrane.* The Journal of Physical Chemistry, 98(15), 4155–4168. [DOI: 10.1021/j100066a040](https://doi.org/10.1021/j100066a040)
   > Pioneering molecular dynamics simulation determining local diffusion coefficient profiles $D(z)$ and free energy barriers $\Delta G(z)$ across phospholipid bilayers.

5. **Crank, J. (1975).** *The Mathematics of Diffusion.* 2nd Edition, Oxford University Press, Oxford. ISBN: 978-0198534112.
   > Classic mathematical reference for analytical solutions of membrane diffusion and derivation of the permeation lag time $\tau = d^2 / (6D)$.

6. **Walter, A., & Gutknecht, J. (1986).** *Permeability of small nonelectrolytes through lipid bilayer membranes.* The Journal of Membrane Biology, 90(3), 207–217. [DOI: 10.1007/BF01870127](https://doi.org/10.1007/BF01870127)
   > *Experimental determination of small molecule permeability across planar lipid bilayer membranes and testing the limits of Overton's rule.*

7. **Paloncýová, M., Vávrová, K., Sovová, Ž., DeVane, R., Otyepka, M., & Berka, K. (2015).** *Structural Changes in Ceramide Bilayers Rationalize Increased Permeation through Stratum Corneum Models with Shorter Acyl Tails.* The Journal of Physical Chemistry B, 119(30), 9811–9819. [DOI: 10.1021/acs.jpcb.5b05522](https://doi.org/10.1021/acs.jpcb.5b05522)
   > *Molecular dynamics study linking lipid bilayer packing, acyl-chain structure, and free-energy barriers to molecular permeation across stratum corneum skin barrier models.*

8. **Shore, P. A., Brodie, B. B., & Hogben, C. A. M. (1957).** *The gastric secretion of drugs: a pH partition hypothesis.* Journal of Pharmacology and Experimental Therapeutics, 119(3), 361–369. [DOI: 10.1016/s0022-3565(25)11878-8](https://doi.org/10.1016/s0022-3565%2825%2911878-8)
   > Foundational pH-partition hypothesis describing acid–base ionization and transmembrane ion trapping across biological barriers.

9. **Avdeef, A. (2012).** *Absorption and Drug Development: Solubility, Permeability, and Charge State.* 2nd Edition, John Wiley & Sons, Hoboken. [DOI: 10.1002/9781118286067](https://doi.org/10.1002/9781118286067)
   > Experimental benchmark compilation for pH-dependent lipophilicity $\log D(\text{pH})$, intrinsic solubility $S_0$, zwitterions, and PAMPA/BLM membrane permeability.

---

## 🔬 Acknowledgments

> This work was supported by the Czech Science Foundation (GAČR, grant no. 24-11986S), the Ministry of Education, Youth and Sports of the Czech Republic through the ELIXIR-CZ research infrastructure (LM2023055), Palacký University Olomouc Project IGA_PrF_2026_002, the Department of Physical Chemistry, Faculty of Science, Palacký University Olomouc, and in part by Google through complimentary access to [Google Antigravity](https://antigravity.google/) Ultra (Gemini) to accelerate scientific and educational software workflows. The codebase, physical equations, and educational materials were independently cross-checked with Claude Opus 5.0 and verified by the authors.

---

## 📜 License

- **Software source code:** Distributed under the **MIT License**. See [LICENSE](LICENSE) for details.
- **Educational materials (`education/`):** Distributed under the **Creative Commons Attribution 4.0 International (CC BY 4.0)** license. See [education/LICENSE](education/LICENSE) for details.

---

## 🛠️ Project Status, Tested Environments & Life-Cycle Plan

- **Maintenance Status:** **Actively Maintained** — zero external runtime JavaScript/npm dependencies (an optional Google Fonts stylesheet in `index.html` degrades cleanly to local system fonts when offline); static client-side ES6 modules deployed continuously via GitHub Pages.
- **Maintainers & Governance:** Lead maintainer **Karel Berka** (`karel.berka@upol.cz`, `chemdatalab` organization) together with co-maintainers **Kateřina Storchmannová**, **Yevgen Yurenko**, **Václav Bazgier**, and **Jindřich Lněnička** (Department of Physical Chemistry, Faculty of Science, Palacký University Olomouc). Bug reports, scientific feedback, and feature requests are tracked via [GitHub Issues](https://github.com/chemdatalab/2D-permeability-simulator/issues); pull requests require passing automated CI checks and transparent AI disclosure where applicable (see [CONTRIBUTING.md](CONTRIBUTING.md)).
- **Tested Environments:**
  - *Browsers:* Verified in modern desktop Chromium/Chrome, Edge, and Firefox (`≥ 1280×720` viewport, Light & Dark themes, EN & CZ localization, offline-safe fallback fonts).
  - *Automated Verification:* GitHub Actions CI runs syntax checks, all 25 physics unit tests, and the 5-part analytical verification benchmark across **Ubuntu Linux and Windows** on **Node.js 22 & 24**.
- **Versioning, Archival & Deprecation Policy:** Major and minor releases are archived via tagged GitHub Releases and permanent Zenodo DOI snapshots (Concept DOI: [10.5281/zenodo.25428857](https://doi.org/10.5281/zenodo.25428857); `v1.5.0`: [10.5281/zenodo.25428859](https://doi.org/10.5281/zenodo.25428859)). If active feature development concludes, the repository will be explicitly marked as *Archived (read-only)* while remaining runnable indefinitely in any browser or offline checkout with zero external backend services.

---

## ✉ Contact & Contributions

Created & maintained by **Kateřina Storchmannová**, **Yevgen Yurenko**, **Václav Bazgier**, **Jindřich Lněnička**, and **Karel Berka** (Department of Physical Chemistry, Faculty of Science, Palacký University Olomouc). Contributions, suggestions, and scientific feedback are welcome!
- Repository: [https://github.com/chemdatalab/2D-permeability-simulator](https://github.com/chemdatalab/2D-permeability-simulator)
