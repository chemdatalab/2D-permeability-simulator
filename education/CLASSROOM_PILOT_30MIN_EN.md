# 30-Minute Classroom Pilot Worksheet (EN): 2D-Permeability-Simulator

> **License:** Creative Commons Attribution 4.0 International (CC BY 4.0) — see [education/LICENSE](LICENSE)  
> **Student URL:** `https://chemdatalab.github.io/2D-permeability-simulator/` (zero-install, runs client-side in any modern browser)  
> **Target Courses:** Biophysics, Physical Chemistry, Biopharmaceutics, Pharmacokinetics

---

## 1. Time-Boxed Schedule (30 Minutes)

| Time | Segment | Activity |
| :---: | :--- | :--- |
| **0–3 min** | **Pre-check** | Anonymous 4-question conceptual check (QR code / paper slip / online form) before opening the simulator. |
| **3–13 min** | **Phase 1: $K$ vs. $D$ & Concentration Jump** | Working in pairs, students open the app (default **Classroom** mode): (a) jump to **🔬 Start with K & D Minisimulators ↓** to compare *Minisimulator 1* ($K / \log_{10} K$) and *Minisimulator 2* ($D$ in water vs. olive oil vs. lipid core); (b) select **Lab 2a: Overton & POPC Fluid**, toggle the 1D profile between **`Plot: C(x)`** and **`Plot: u(x) = C/K`**, then switch to **Lab 2b: Rigid DPPC Gel** to compare $P_{\text{eff}}$ and bilayer lag time $\tau_{\text{lag}}$ (~14× longer). |
| **13–23 min** | **Phase 2: Crystallization & Ion Trapping** | Select 1-click **Lab 3: BCS II Supersaturation & Cake Layer (Carbamazepine)** ($C_{A0} = 3.0\text{ mM}$, $S_{0,A} = 1.0\text{ mM}$, $k_{\text{cryst}} = 4.0\text{ ms}^{-1}$, $r_{\text{cake}} = 0.80$) to observe micro-crystals, **`⚠️ Cake Layer`**, and flux flattening vs. **`Analytical Ref`**; then switch to **Lab 5b: GI Ion Trapping (Stomach pH 2.0 → Blood pH 7.4)** to watch weak-acid Ibuprofen accumulate in blood while basic Lidocaine stays blocked in the stomach. |
| **23–28 min** | **Post-check + Feedback** | Identical 4 conceptual questions plus a 3-item usability/clarity survey. |
| **28–30 min** | **Instructor Wrap-Up** | Concise debrief on continuity of chemical potential and partition-scaled concentration ($u = C/K$, $\mu = \mu^\circ_{\text{wat}} + RT \ln u$) and why ideal infinite-dilution models fail for poorly soluble drugs. |

---

## 1b. Informed Consent (Online / QR Form Header)

*Place as a mandatory opening screen before the first question (e.g., when collecting responses via a QR code posted in the hallway or during a regular seminar):*

> **Participant Information & Voluntary Consent**  
> This brief conceptual check and usability survey evaluates the open-source teaching simulator **2D-Permeability-Simulator** (`https://chemdatalab.github.io/2D-permeability-simulator/`).
> - Participation is **completely voluntary and 100% anonymous**—no name, email, student ID, or IP address is collected.
> - Participating or opting out has **zero effect on any exam or course grade**; the instructor/examiner cannot see who participates, and responses are analyzed **only after final course grades are recorded**.
> - You may exit the form at any time without giving a reason.
> - Aggregated, fully anonymized results may be used to improve teaching and reported in a peer-reviewed scholarly publication (e.g., *Journal of Chemical Education*, ACS).
> - Study contact: **prof. RNDr. Karel Berka, Ph.D.** (`karel.berka@upol.cz`), Department of Physical Chemistry, Faculty of Science, Palacký University Olomouc.

- [ ] **I agree** to participate voluntarily and consent to the anonymous, aggregated use of my responses for teaching evaluation and scholarly publication. *(Required before proceeding to questions)*

---

## 2. Anonymous Pre-Check / Post-Check (Identical Questions Before & After)

*(Tip: When deploying via a hallway QR code or online form, use only an optional student-chosen anonymous matching code—no personal identifiers—or compare overall cohort percentages before and after.)*

1. **If a lipophilic solute reaches a locally higher concentration inside a lipid membrane than in the original donor aqueous chamber, this means that:**
   - [ ] It starts flowing backward into the donor chamber, because net transport always follows local concentration.
   - [ ] It continues diffusing toward the receiver chamber, because transport follows the continuous chemical potential.
   - [ ] Net transport stops completely at the interface until the concentrations on both sides become equal.
   - [ ] I am not sure.

2. **Compare two molecules of identical size but different lipophilicity ($K = 15$ vs. $K = 0.5$). How does their motion inside the hydrophobic lipid-bilayer core differ?**
   - [ ] The more lipophilic molecule moves noticeably faster inside the core, because higher $K$ increases $D_{\text{mem}}$.
   - [ ] The more lipophilic molecule partitions in more readily, while core viscosity slows its diffusion speed.
   - [ ] The more hydrophilic molecule diffuses much faster through the core, because lipid chains push it forward.
   - [ ] I am not sure.

3. **For a poorly soluble drug already above its solubility limit in the donor chamber ($C_0 > C_{\text{sat}}$), we double the initial dose. How does the steady-state transmembrane flux change?**
   - [ ] Steady-state flux roughly doubles, because passive diffusion always scales linearly with the total added dose.
   - [ ] Flux does not double: excess drug precipitates at the interface, free concentration stays near $C_{\text{sat}}$, resistance rises.
   - [ ] Flux drops immediately to zero, because passive membrane permeation halts completely once saturation is reached.
   - [ ] I am not sure.

4. **A weak acid drug ($\text{p}K_a \approx 4.5$) sits in the acidic stomach ($\text{pH} = 2.0$) separated by a lipid membrane from blood ($\text{pH} = 7.4$). How does it distribute at equilibrium via passive diffusion of the neutral species?**
   - [ ] It becomes fully charged in acidic stomach fluid and remains trapped mostly on the stomach side without crossing.
   - [ ] The neutral form crosses into blood, where it ionizes at $\text{pH} = 7.4$ and accumulates on the higher-pH side.
   - [ ] Total concentration in stomach fluid and blood equalizes to the exact same value regardless of the pH difference.
   - [ ] I am not sure.

---

## 3. Instructor Key (Quick Reference)

- **Q1:** Option 2. At local interfacial equilibrium, $\mu_{\text{water}} = \mu_{\text{membrane}}$ ($u_{\text{water}} = u_{\text{membrane}}$), giving $C_{\text{mem}} = K \cdot C_{\text{water}}$ while keeping $\mathbf{J} = -\hat{D}\nabla u$ smooth and mass-conserving.
- **Q2:** Option 2. *Minisimulator 1* isolates thermodynamic partitioning ($K$), while *Minisimulator 2* isolates kinetic Brownian slowdown in viscous and sterically hindered lipid environments ($D_{\text{mem}} \ll D_{\text{wat}}$).
- **Q3:** Option 2 ("spring-and-parachute" plateau + cake-layer resistance $P_{\text{eff}} = P_0 / [1 + r_{\text{cake}}\bar{C}_{\text{precip}}]$).
- **Q4:** Option 2 (Shore–Brodie–Hogben law / *ion trapping*: only the neutral species permeates the lipid core, so total concentration accumulates on the side where the molecule is more ionized).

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
