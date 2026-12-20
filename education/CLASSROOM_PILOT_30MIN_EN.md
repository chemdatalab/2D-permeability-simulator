# 30-Minute Classroom Pilot Worksheet (EN): 2D-Permeability-Simulator

> **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — see [education/LICENSE](LICENSE)  
> **Student URL:** `https://chemdatalab.github.io/2D-permeability-simulator/` (zero-install, runs client-side in any modern browser)  
> **Target Courses:** Biophysics, Physical Chemistry, Biopharmaceutics, Pharmacokinetics

---

## 1. Time-Boxed Schedule (30 Minutes)

| Time | Segment | Activity |
| :---: | :--- | :--- |
| **0–3 min** | **Pre-check** | Anonymous 3-question conceptual check (paper slip or live poll) before opening the simulator. |
| **3–13 min** | **Phase 1: $K$ vs. $D$ & Concentration Jump** | Working in pairs, students open the app (default **Classroom** mode): (a) jump to **🔬 Start with K & D Minisimulators ↓** to compare *Minisimulator 1* ($K / \log_{10} K$) and *Minisimulator 2* ($D$ in water vs. olive oil vs. lipid core); (b) select **Lab 2a: Overton & POPC Fluid**, toggle the 1D profile between **`Plot: C(x)`** and **`Plot: u(x) = C/K`**, then switch to **Lab 2b: Rigid DPPC Gel** to compare $P_{\text{eff}}$ and bilayer lag time $\tau_{\text{lag}}$ (~14× longer). |
| **13–23 min** | **Phase 2: Crystallization & Ion Trapping** | Select 1-click **Lab 3: BCS II Supersaturation & Cake Layer (Carbamazepine)** ($C_{A0} = 3.0\text{ mM}$, $S_{0,A} = 1.0\text{ mM}$, $k_{\text{cryst}} = 4.0\text{ ms}^{-1}$, $r_{\text{cake}} = 0.80$) to observe micro-crystals, **`⚠️ Cake Layer`**, and flux flattening vs. **`Analytical Ref`**; then switch to **Lab 5b: GI Ion Trapping (Stomach pH 2.0 → Blood pH 7.4)** to watch weak-acid Ibuprofen accumulate in blood while basic Lidocaine stays blocked in the stomach. |
| **23–28 min** | **Post-check + Feedback** | Identical 3 conceptual questions plus a 3-item usability/clarity survey. |
| **28–30 min** | **Instructor Wrap-Up** | Concise debrief on continuity of chemical potential and partition-scaled concentration ($u = C/K$, $\mu = \mu^\circ_{\text{wat}} + RT \ln u$) and why ideal infinite-dilution models fail for poorly soluble drugs. |

---

## 2. Anonymous Pre-Check / Post-Check (Identical Questions Before & After)

1. **Concentration Discontinuity at the Water/Membrane Interface:**  
   In the 1D concentration profile $C(x)$, a lipophilic drug reaches a $3\times$ higher concentration inside the lipid membrane than in the donor aqueous chamber. Does this mean the drug flows backward into the donor water, or does it continue diffusing toward the receiver?
   - [ ] It flows backward into the donor water down its concentration gradient.
   - [ ] It continues diffusing toward the receiver because flux is driven by the gradient of **chemical potential** (represented continuously by the partition-scaled concentration $u = C/K$, $\mu = \mu^\circ_{\text{wat}} + RT \ln u$), which remains smooth across the interface.
   - [ ] It stops permanently at the interface.
   - [ ] I am not sure.

2. **Partitioning ($K$) vs. Intra-Membrane Diffusion ($D_{\text{mem}}$):**  
   Comparing a strongly lipophilic drug ($K = 15$) with a more hydrophilic solute of identical molecular weight ($K = 0.5$), does the more lipophilic molecule move faster inside the hydrophobic lipid core?
   - [ ] Yes, higher $K$ directly accelerates $D_{\text{mem}}$ inside the membrane.
   - [ ] No, $K$ governs thermodynamic partitioning into the lipid phase, whereas molecular speed $D_{\text{mem}}$ is slowed by the high microviscosity of the lipid acyl-chain core.
   - [ ] I am not sure.

3. **Supersaturation and Doubling the Dose Above $C_{\text{sat}}$:**  
   For a poorly soluble BCS Class II drug already above its solubility limit ($C_0 > C_{\text{sat}}$) in the donor chamber, doubling the initial dose will affect steady-state permeation flux how?
   - [ ] Steady-state flux doubles proportionally ($J \propto C_0$).
   - [ ] Flux does not double—excess solute precipitates into crystals, free monomer concentration remains bounded near $C_{\text{sat}}$, and surface cake deposition adds membrane resistance.
   - [ ] I am not sure.

---

## 3. Instructor Key (Quick Reference)

- **Q1:** Option 2. At local interfacial equilibrium, $\mu_{\text{water}} = \mu_{\text{membrane}}$ ($u_{\text{water}} = u_{\text{membrane}}$), giving $C_{\text{mem}} = K \cdot C_{\text{water}}$ while keeping $\mathbf{J} = -\hat{D}\nabla u$ smooth and mass-conserving.
- **Q2:** Option 2. *Minisimulator 1* isolates thermodynamic partitioning ($K$), while *Minisimulator 2* isolates kinetic Brownian slowdown in viscous and sterically hindered lipid environments ($D_{\text{mem}} \ll D_{\text{wat}}$).
- **Q3:** Option 2 ("spring-and-parachute" plateau + cake-layer resistance $P_{\text{eff}} = P_0 / [1 + r_{\text{cake}}\bar{C}_{\text{precip}}]$).

---

## 4. 3-Item Anonymous Student Feedback (End of Session)

1. The simulator helped me distinguish thermodynamic partitioning ($K$ / $`\log D(\text{pH})`$), diffusion ($D$), and crystallization effects:  
   `(1 – not at all)   [ ] 1   [ ] 2   [ ] 3   [ ] 4   [ ] 5   (5 – very much)`
2. *The interface and instructions were clear without needing extra technical help:*  
   `(1 – not at all)   [ ] 1   [ ] 2   [ ] 3   [ ] 4   [ ] 5   (5 – completely)`
3. *What was most helpful, and what would you improve in the app or worksheet?*  
   `__________________________________________________________________________`

---

## 5. Instructor Observation Log (Basis for Classroom Evaluation & Manuscript Reflection)

- **Date / Course / Student Level:** `____________________`
- **Number of Students ($N$):** `____` | **Devices & Browsers (any issues?):** `____________________`
- **Pre → Post Scores (% correct):** Q1: `___% → ___%` | Q2: `___% → ___%` | Q3: `___% → ___%` | Q4: `___% → ___%`
- **Mean Feedback Ratings (1–5):** Conceptual clarity: `____` | UI clarity: `____`
- **Observed Friction Points & Subsequent UI/Worksheet Refinements:**  
  `__________________________________________________________________________`
