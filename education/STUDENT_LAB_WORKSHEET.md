# Student Laboratory Worksheet: Biopharmaceutics & Membrane Permeability

**Course:** Biopharmaceutics / Physical Pharmacy / Pharmacokinetics / Biophysical Chemistry  
**Student Name:** ___________________________ &nbsp;&nbsp;&nbsp;&nbsp; **Date:** ___________________  
**Simulation URL:** https://chemdatalab.github.io/2D-permeability-simulator/ (or local `http://localhost:8080`)  

---

## 🎯 Learning Objectives
By completing this virtual laboratory activity, you will be able to:
1. Distinguish between thermodynamic affinity ($K$) and kinetic mobility ($D$) in transcellular drug transport.
2. Explain how continuity of chemical potential ($\mu = \mu^\circ_{\text{wat}} + RT \ln u$) and partition-scaled concentration ($u = C/K$) reconciles phase-boundary concentration jumps without violating mass conservation.
3. Investigate how molecular size, geometry (Perrin shape factor), temperature, and membrane fluidity affect permeation lag time ($\tau_{\text{lag}}$).
4. Evaluate why supersaturated drug formulations (BCS Class II) deviate from ideal linear Fickian flux and suffer from membrane surface fouling (*cake layer resistance*).
5. Analyze multi-solute interactions ($\chi_{AB}$) modeling drug-excipient or drug-enhancer co-transport.
6. Apply the **Henderson–Hasselbalch equation** to predict pH-dependent distribution ($`D(\text{pH})`$), pH-dependent solubility ($`S(\text{pH})`$), zwitterionic bell-shaped profiles, and **transmembrane ion trapping** across asymmetric physiological pH gradients.

---

## 🧪 Part 1: Isolating the Fundamentals — Partitioning ($K$) vs. Diffusion ($D$)

Click the **🔬 Start with K & D Minisimulators ↓** quick-link at the top (or scroll down below the main simulation canvas) to the **Educational Modules: Isolated Permeability Determinants** section.

### 1.1 Minisimulator 1: Partition Coefficient ($K / \log_{10} K$)
1. Examine the two chambers: **💧 Aqueous Phase (Water)** on the left and **🛡️ Lipid Phase (Membrane)** on the right.
2. Under **Solute Preset**, select **Polar Ion ($K = 0.05$)**. Observe for ~15 seconds as equilibrium establishes.
3. Next, select **Lipophilic Steroid ($K = 15.00$)**. Observe the particle distribution.

**Questions:**
- **Q1.1:** How does the number of particles in the lipid phase change when switching from the Hydrophilic Ion to the Lipophilic Steroid? Record the measured partition ratio ($K_{\text{obs}} = N_{\text{lipid}} / N_{\text{water}}$):
  - *Hydrophilic Ion:* $K_{\text{obs}} =$ ________
  - *Lipophilic Steroid:* $K_{\text{obs}} =$ ________
- **Q1.2:** In your own words, explain how thermal motion and crossing probabilities produce a stable macroscopic partition equilibrium without any active "pumping" force.
  > *Your Explanation:*

---

### 1.2 Minisimulator 2: Diffusion Coefficient ($D$) & Molecular Mobility
1. In the second minisimulator, examine the Brownian motion of particles.
2. Click the **💧 Drop Pulse** button to place all particles at a single central point.
3. Observe how the pulse expands radially according to the 2D diffusion equation $\langle r^2 \rangle = 4Dt$.
4. Switch **Medium & Transport Environment** between **Bulk Water ($\eta \approx 0.69\text{ cP}$)**, **Olive Oil ($\eta \approx 40\text{ cP}$)**, and **Hydrophobic Lipid Core (dense acyl-chain hindrance)**.

**Questions:**
- **Q1.3:** Record the calculated diffusion coefficient $D$ for each medium:
  - *Water:* $D =$ ________________ $\text{cm}^2/\text{s}$
  - *Olive Oil:* $D =$ ________________ $\text{cm}^2/\text{s}$
  - *Lipid Core:* $D =$ ________________ $\text{cm}^2/\text{s}$
- **Q1.4:** Why is drug diffusion through the lipid bilayer core orders of magnitude slower than diffusion through the surrounding aqueous cytoplasm or intestinal lumen?
  > *Your Explanation:*

---

## 🧪 Part 2: Transcellular Permeation & Overton's Rule

Return to the top **2D Simulation Canvas**.
1. In the header **Scenario** menu, select **Lab 2a: Overton & POPC Fluid (Infinite Dilution)** (or manually toggle **💧 Infinite Dilution** and click **Reset**).
2. Observe the **Donor**, **Lipid Membrane**, and **Receiver** chambers.
3. Examine the **1D Spatial Profile** chart (bottom-left), then click **Plot: C(x)** to switch it to **Plot: u(x) = C/K** and back.

**Questions:**
- **Q2.1 (The Concentration Jump Paradox):** In the 1D $C(x)$ chart at physiological $\text{pH } 7.4$, Solute A (Blue, solid line, Ibuprofen, weak acid $\text{p}K_a = 4.45$, $\log P = +3.50 \implies D(7.4) = 3.54$) exhibits a steep concentration peak inside the membrane, whereas Solute B (Red, dashed line, Caffeine, neutral, $\log P = -0.07 \implies D = 0.85$) exhibits a slight concentration dip. When you toggle to **Plot: u(x) = C/K**, what happens to the jump? Does the jump in $C(x)$ violate Fick’s law?
  > *Your Explanation:*

- **Q2.2 (Membrane Fluidity & Lag Time):** Switch **Scenario** to **Lab 2b: Rigid DPPC Gel & Lag Time** (or change **Lipid Composition** from **POPC** to **DPPC Bilayer**). Record the values from the metrics table (note: Crank's $\tau_{\text{lag}} = d^2 / [6 D_{\text{mem}}]$ is the microscopic transit time across a single initially empty 4–5 nm homogeneous bilayer between constant donor and zero-sink receiver):

| Lipid Phase | Lipid Order $S$ | Membrane Fluidity $\eta$ | Permeability $P_{\text{eff}}$ ($\text{cm/s}$) | Bilayer Lag Time $\tau_{\text{lag}}$ |
| :--- | :--- | :--- | :--- | :--- |
| **POPC (Fluid $L_\alpha$, $37^\circ\text{C}$, $3.9\text{ nm}$)** | 0.60 | 0.55 | | |
| **DPPC (Rigid Gel $L_{\beta'}$, $25^\circ\text{C}$, $4.8\text{ nm}$)** | 0.90 | 0.15 | | |

- **Q2.3:** Why do rigid, ordered lipid membranes (such as the *stratum corneum* of the skin) exhibit significantly longer lag times ($\tau_{\text{lag}}$) before steady drug delivery is achieved?
  > *Your Explanation:*

---

## 🧪 Part 3: Formulation Science — Supersaturation, Precipitation, and Membrane Caking

1. In the header **Scenario** menu, select **Lab 3: BCS II Supersaturation & Cake Layer (Carbamazepine)** (which switches to **💎 Crystallization** and loads neutral BCS Class II Carbamazepine at $C_{A0} = 3.0\text{ mM}$, $S_{0,A} = 1.00\text{ mM}$, $k_{\text{cryst}} = 4.0\text{ ms}^{-1}$, $r_{\text{cake}} = 0.80$).
2. Observe the **2D Simulation Canvas**, the **Receiver Accumulation $C_{\text{rec}}(t)$** chart (try toggling **Analytical Ref** to compare against ideal infinite dilution, and **Show: Flux $J(t)$**).

**Questions:**
- **Q3.1 (Spring-and-Parachute Effect):** Look at the receiver accumulation curve $C_{\text{rec}}(t)$ and instantaneous flux $J(t)$. Why does permeation rise rapidly at early times before slowing down into a plateau?
  > *Your Explanation:*

- **Q3.2 (Membrane Cake Layer Resistance):** Observe the sparkling micro-crystals on the 2D canvas and the indicator badge **`⚠️ Cake Layer`** on the membrane bar. How does crystal precipitation at the donor-membrane interface create an additional diffusion barrier ($P_{\text{eff}} = P_0 / [1 + r_{\text{cake}} \bar{C}_{\text{precip}}]$)?
  > *Your Explanation:*

- **Q3.3 (Clinical / Formulation Relevance):** Why can assuming "Infinite Dilution" in pharmacokinetic modeling lead to dangerous overestimates of drug absorption for poorly water-soluble oral drugs?
  > *Your Explanation:*

---

## 🧪 Part 4: Dual-Solute Interactions & Excipient Co-Transport ($\chi_{AB}$)

1. Ensure **Solutes: Both (A+B)** is selected in the canvas toolbar.
2. In the header **Scenario** menu, select **Lab 4a: Excipient Steric Crowding ($\chi = +0.80$)** (sets $C_{A0} = 2.0\text{ mM}$, $C_{B0} = 2.0\text{ mM}$, $\chi_{AB} = +0.80$). Observe for ~15 seconds.
3. Next, select **Lab 4b: Co-Transport Enhancer ($\chi = -0.60$)** (or adjust $\chi_{AB}$ in the **Interactions** tab).

**Questions:**
- **Q4.1:** How does the presence of high Solute B concentration with positive crowding ($\chi_{AB} > 0$) influence the effective diffusion and permeation of Solute A?
  > *Your Explanation:*

- **Q4.2:** In pharmaceutical formulation, why are permeation enhancers or co-solvents often added to topical or transdermal patches? Relate your answer to negative interaction parameter ($\chi_{AB} < 0$).
  > *Your Explanation:*

---

## 🧪 Part 5: Acid–Base Ionization, Zwitterions & Transmembrane Ion Trapping (Henderson–Hasselbalch)

1. In the header **Scenario** menu, select **Lab 5a: pH-Partitioning & Zwitterion (Ibuprofen vs. Cetirizine)** (symmetric $\text{pH}_D = \text{pH}_R = 7.4$).
2. Keep **Symmetric pH ($\text{pH}_D = \text{pH}_R$)** checked and slide **Donor pH** across `2.0`, `5.5`, `7.4`, and `10.0`. Observe $`\log_{10} D(\text{pH}_D)`$, Neutral %, and $`P_{\text{eff}}`$ for weak-acid **Ibuprofen** ($\text{p}K_a = 4.45$) vs. zwitterionic **Cetirizine** ($\text{p}K_{a1} = 2.90$, $\text{p}K_{a2} = 8.00$, $\text{pI} = 5.45$).
3. Next, select **Lab 5b: GI Ion Trapping (Stomach pH 2.0 → Blood pH 7.4)** (Ibuprofen + weak-base Lidocaine, $\text{p}K_a = 7.90$). Watch **1D Profile $C(x)$**, toggle to **Plot: u(x)**, and toggle **Analytical Ref** on $C_{\text{rec}}(t)$.
4. Finally, select **Lab 5c: Lysosomal Trapping (Blood pH 7.4 → Lysosome pH 5.0)** (weak-base Propranolol, $\text{p}K_a = 9.45$, vs. Ibuprofen), and test what happens if you check **Insert Aqueous Pore Channel** while asymmetric pH is active.

**Questions:**
- **Q5.1 (Acid vs. Zwitterion pH Profiles):** Record $P_{\text{eff}}$ and Neutral / Isoelectric % across pH:

| Aqueous pH | Ibuprofen ($\text{p}K_a = 4.45$) $P_{\text{eff}}$ | Cetirizine ($\text{p}K_{a1} = 2.9$, $\text{p}K_{a2} = 8.0$) $P_{\text{eff}}$ | Dominant Cetirizine Charge (`+`, `±`, `−`) |
| :--- | :--- | :--- | :---: |
| **pH 2.0 (Stomach)** | | | |
| **pH 5.5 (near $\text{pI}$)** | | | |
| **pH 7.4 (Blood)** | | | |
| **pH 10.0 (Alkaline)** | | | |

- **Q5.2 (GI & Lysosomal Ion Trapping vs. Chemical Potential):** In **Lab 5b (Stomach pH 2.0 → Blood pH 7.4)**, Ibuprofen's total concentration in the blood receiver rises hundreds of times above its equilibrium concentration in the stomach donor ($`C_R / C_D = f_0(\text{pH}_D) / f_0(\text{pH}_R) \approx 889\times`$). Does this represent active transport? How does toggling **Plot: u(x)** resolve the apparent "uphill" transport? Why does weak-base **Propranolol** instead accumulate in the acidic lysosome (**Lab 5c**)?
  > *Your Explanation:*

- **Q5.3 (Pore Leakage & pH-Dependent Solubility):** What happens to lysosomal ion trapping when you open a non-selective **Aqueous Pore Channel**? Separately, explain why weak-acid Ibuprofen ($S_0 = 0.22\text{ mM}$) precipitates easily at acidic stomach pH but dissolves completely at blood pH $7.4$ according to $`S(\text{pH}) = S_0 / f_0(\text{pH})`$.
  > *Your Explanation:*

---

## 📝 Synthesis Question
Summarize how 2D-Permeability-Simulator demonstrates the trade-offs in formulating ionizable and poorly water-soluble drugs: balancing intrinsic lipophilicity ($\log P$), acid–base ionization ($`\log D(\text{pH})`$, ion trapping), pH-dependent solubility ($`S(\text{pH})`$), and precipitation / cake-layer risks.
> *Your Synthesis:*
