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
- **Q2.1 (The Concentration Jump Paradox):** In the 1D $C(x)$ chart, Solute A (Blue, solid line, Ibuprofen, $K = 3.05$) exhibits a steep concentration peak inside the membrane, whereas Solute B (Red, dashed line, Caffeine, $K = 0.15$) exhibits a deep concentration dip. When you toggle to **Plot: u(x) = C/K**, what happens to the jump? Does the jump in $C(x)$ violate Fick’s law?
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

1. In the header **Scenario** menu, select **Lab 3: BCS II Supersaturation & Cake Layer** (which switches to **💎 Crystallization** and sets Solute A to $C_{A0} = 3.0\text{ mM}$, $C_{\text{sat}, A} = 1.00\text{ mM}$, $k_{\text{cryst}} = 4.0\text{ ms}^{-1}$, $r_{\text{cake}} = 0.80$).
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

## 📝 Synthesis Question
Summarize how 2D-Permeability-Simulator demonstrates the trade-offs in formulating poorly water-soluble (BCS Class II) drugs: balancing lipophilic permeability ($K$), solubility limits ($C_{\text{sat}}$), and precipitation risks.
> *Your Synthesis:*
