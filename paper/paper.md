---
title: '2D-Permeability-Simulator: An Interactive Web-Based Simulator for Teaching Membrane Permeability, Dual-Solute Diffusion, and Crystallization Kinetics'
tags:
  - JavaScript
  - open educational resources
  - biophysics
  - biopharmaceutics
  - membrane permeability
  - Fickian diffusion
  - crystallization kinetics
  - physical chemistry education
authors:
  - name: Kateřina Storchmannová
    orcid: 0000-0003-0285-6948
    affiliation: 1
  - name: Yevgen Yurenko
    orcid: 0009-0003-9252-4791
    affiliation: 1
  - name: Václav Bazgier
    orcid: 0000-0003-3393-3010
    affiliation: 1
  - name: Jindřich Lněnička
    orcid: 0009-0002-1411-727X
    affiliation: 1
  - name: Karel Berka
    orcid: 0000-0001-9472-2589
    corresponding: true
    affiliation: 1
affiliations:
  - name: Department of Physical Chemistry, Faculty of Science, Palacký University Olomouc, 17. listopadu 1192/12, 779 00 Olomouc, Czech Republic
    index: 1
    ror: 04qxnmv42
date: 19 December 2026
bibliography: paper.bib
---

# Summary

Passive solute transport across biological lipid bilayers is a core topic across biophysics, physical chemistry, and pharmaceutical sciences [@Overton1899; @Diamond1974; @Walter1986]. Introductory courses usually present passive permeation through Overton's one-dimensional solubility-diffusion equation, $P = K \cdot D_{\text{mem}} / d$, where $P$ is the membrane permeability coefficient, $K$ is the lipid-water partition coefficient, $D_{\text{mem}}$ is the intra-membrane diffusion coefficient, and $d$ is membrane thickness [@Crank1975]. Although compact, this static formulation obscures the physical mechanisms that govern real biological and pharmaceutical transport, including sharp phase-boundary concentration discontinuities, continuous chemical potential gradients, cross-solute steric crowding or co-transport, aqueous solubility ceilings ($C_{\text{sat}}$), and membrane surface fouling caused by crystal precipitation.

`2D-Permeability-Simulator` is an open-source, zero-install, browser-based educational software application and accompanying open educational resource (OER) package written in modular ES6 JavaScript and HTML5 Canvas. Designed as educational technology for interactive instruction and virtual laboratory exercises, it pairs a real-time 2D dual-solute reaction-diffusion simulator with two isolated didactic minisimulators, a guided Predict–Observe–Explain (POE) student laboratory worksheet, and a complete instructor teaching guide with solution keys and grading rubrics. Because it runs client-side in any modern web browser without installation or accounts, both instructors and students can explore non-equilibrium membrane transport immediately in lectures, flipped classrooms, or self-paced study.

# Statement of Need

Instructors teaching biophysics, physical chemistry, and biopharmaceutics face a pedagogical gap between overly abstract research tools and oversimplified textbook calculators:

1. **Barriers to Research-Grade Simulations:** Atomistic and coarse-grained molecular dynamics (MD) simulations [@Marrink1994; @Paloncyova2015] accurately resolve free-energy profiles $\Delta G(z)$ and position-dependent diffusivities $D(z)$, but require high-performance computing clusters, command-line workflows, and hours of runtime. They are impractical for live lecture demonstrations or introductory laboratory courses.
2. **Limitations of Static 1D Calculators:** Spreadsheet exercises and closed-source compartmental pharmacokinetic calculators [@Amidon1995] treat transport as steady-state 1D algebra. Students frequently develop persistent misconceptions—most notably the "concentration discontinuity paradox" (assuming a sharp concentration jump at the membrane interface violates Fick's law) and conflating thermodynamic partitioning ($K$) with kinetic mobility ($D$). Moreover, 1D tools rarely visualize supersaturated drug precipitation or membrane caking.
3. **Comparison with Existing Educational Simulations and Permeability Servers:** Widely adopted open educational platforms such as PhET Interactive Simulations (*Membrane Transport* and *Diffusion*) [@Wieman2008] and the Concord Consortium's Molecular Workbench [@Xie2006] effectively introduce qualitative particle diffusion, pore size exclusion, and channel-mediated transport, but do not model quantitative lipid–water partitioning ($K$), continuous partition-scaled concentration profiles ($u = C/K$), lipid-phase ordering ($S, \eta$), dual-solute cross-interactions ($\chi_{AB}$), or drug crystallization and cake-layer resistance. Commercial virtual labs (e.g., SimBio, Labster) similarly focus on introductory biology and osmosis, while specialized academic web resources such as PerMM [@Lomize2019] and MolMeDB [@Juracka2019] serve as static lookup databases and physics-based permeability predictors rather than real-time non-equilibrium 2D teaching simulators.

`2D-Permeability-Simulator` fills this instructional gap by bridging qualitative particle explorers and research-grade predictors, making spatial concentration profiles, equilibrium continuity of chemical potential and scaled concentration ($u = C/K$), Brownian motion, and crystallization kinetics directly observable and manipulable in real time. Other educators can adopt the hosted GitHub Pages deployment immediately or host the repository locally with a single HTTP server command, and adapt the CC-BY-4.0 worksheets for courses in biopharmaceutics, pharmacokinetics, or biophysical chemistry.

# Software Functionality and Instructional Design

## Computational Core and Interactive Visualization

The simulation engine (`js/physics.js`) solves coupled non-steady-state 2D Fickian diffusion equations [@Fick1855] on a physical finite-volume grid ($\Delta x = d / N_{\text{mem}}$) using the continuous partition-scaled concentration (aqueous-equivalent activity) $u(x, y, t)$ ($u = C_{\text{free}}$ in water; $u = C_{\text{free}} / K$ inside the lipid core), which is monotonically linked to the ideal-solution chemical potential via $\mu = \mu^\circ_{\text{wat}} + RT \ln u$: $K \partial u / \partial t = \nabla \cdot (\hat{D} \nabla u)$, where the local transport mobility is explicitly $\hat{D}(x, y) = K(x, y) D(x, y)$ with harmonic face averaging. This formulation ensures that steady-state flux obeys Overton's linear scaling ($P = K D_{\text{mem}} / d$) while intra-membrane transients reduce to $\partial u / \partial t = D_{\text{mem}} \nabla^2 u$, so that Crank's classical lag time $\tau_{\text{lag}} = d^2 / (6 D_{\text{mem}})$—derived for a homogeneous, initially solute-free membrane ($u(x,0) = 0$) held between a constant donor concentration ($u(0,t) = C_0$) and a zero-concentration sink receiver ($u(d,t) = 0$)—is strictly independent of $K$. The PDE is integrated via an unconditionally stable, strictly mass-conserving implicit tridiagonal alternating-direction (ADI) finite-volume solver (double-precision Thomas algorithm, with an exact 1D fast-path when no 2D pore or painted heterogeneity is present) driven by a fixed physical time step (`fixedDt`, refined automatically when a fast 2D aqueous pore is active) decoupled from the animation playback rate (`10 µs/s` to `100 ms/s`). Because every interfacial flux telescopes identically across cell faces, total solute mass is conserved to floating-point precision while naturally reproducing Overton's equilibrium jump $C_{\text{membrane}} = K \cdot C_{\text{water}}$ and rendering simulation results invariant to playback speed.

Solute transport parameters are grounded in physical chemistry: aqueous diffusivity incorporates molecular weight, hydration shells, Perrin ellipsoid shape factors for spheres, prolate rods, and oblate discs [@Perrin1936], and Arrhenius temperature scaling; intra-membrane diffusivity scales with lipid order parameter $S$ and membrane fluidity $\eta$, with optional parallel transport through a size-selective transmembrane aqueous pore. Users can track two solutes simultaneously (Solute A and Solute B) coupled via a cross-solute interaction parameter ($\chi_{AB}$) to explore competitive steric crowding ($\chi_{AB} > 0$) or cooperative co-transport ($\chi_{AB} < 0$). Switching from *Infinite Dilution* to *Crystallization* activates reversible nucleation when $C_{\text{free}} > C_{\text{sat}}$ (with Damköhler-scaled kinetics in $\text{ms}^{-1}$ matched to the bilayer transport timescale), rendering micro-crystals and modeling surface cake-layer resistance ($P_{\text{eff}} = P_0 / [1 + r_{\text{cake}} \bar{C}_{\text{precip}}]$). Live HiDPI 1D profiles toggle between concentration $C(x)$ (with dashed $C_{\text{sat}}$ thresholds and shaded precipitates) and continuous scaled concentration $u(x) = C/K$, paired with receiver accumulation $C_{\text{rec}}(t)$ / instantaneous flux $J(t)$ plots, an optional `Analytical Ref` overlay plotting the exact 1D closed-box Crank–Overton eigenfunction solution and $\tau_{\text{lag}}$ marker for homogeneous bilayers, and clean CSV exports. Numerical verification (distinct from empirical classroom validation) is enforced by an automated headless Node.js test suite (`tests/physics.test.js`, 19 test suites) and a reproducible analytical benchmark (`scripts/benchmark-analytical.js`, executed in GitHub Actions CI), confirming steady-state permeability agreement within $0.01\%$ of Overton's law across $K \in [0.15, 15]$, Crank lag-time agreement within $1.0\%$ across lipid phases and thicknesses, $< 0.01\%$ playback-speed variance across a $10^4\times$ speed range, 2D pore time-step convergence, cross-solute interaction sign consistency, strict mass conservation across regimes and extreme parameter bounds, Perrin friction factors, Arrhenius scaling, deterministic preset isolation, and translation key parity. To keep model boundaries transparent, the documentation explicitly separates this exact PDE solver from phenomenological educational submodels (Damköhler-scaled crystallization, cake fouling, $\chi_{AB}$ coupling, and empirical core mobility scaling) and notes current scope limitations—most notably the homogeneous three-layer slab geometry and restriction to neutral/effective solutes without explicit pH/pKa Henderson–Hasselbalch ionization.

## Intentional Instructional Design

To manage cognitive load and dismantle common transport misconceptions, the interface incorporates progressive disclosure and focused didactic components:

- **Classroom vs. Expert Modes & Bilingual Support:** A header switch lets instructors run a streamlined **Classroom** view (exposing core parameters, contextual `(i)` parameter explanations, and 1-click lab scenarios aligned directly to the inquiry worksheets) or switch to **Expert** mode for all 27 parameters and interactive source/sink painting. A lightweight zero-build `EN / CZ` toggle (with `?lang=cz` deep-linking) supports both international adoption and Czech classroom pilots.
- **Isolated Minisimulators before Synthesis:** Accessible via a quick-jump link below the main simulator (`js/minisims.js`), two focused micro-experiments isolate (1) stochastic partitioning ($K / \log_{10} K$) across a water/lipid boundary via exact detailed balance and (2) 2D Brownian random walks ($\langle r^2 \rangle = 4Dt$) across water, olive oil, and the sterically hindered lipid core. An *Overton Synthesis Panel* unified with the main physics engine then lets students push their experimental $K$ and $D$ values directly into the 2D simulation.
- **Four-Part Inquiry Curriculum (`education/`):** Ready-to-use OER materials—licensed under CC-BY-4.0 alongside the MIT-licensed codebase—structure a 60–90 minute Predict–Observe–Explain (POE) session (`education/STUDENT_LAB_WORKSHEET.md`) covering (i) $K$ vs. $D$, (ii) chemical potential continuity and lag time $\tau_{\text{lag}} = d^2 / (6 D_{\text{mem}})$ in POPC vs. DPPC bilayers, (iii) the "spring-and-parachute" supersaturation effect in BCS Class II formulations, and (iv) excipient co-transport. An instructor guide (`education/INSTRUCTOR_TEACHING_GUIDE.md`) provides pedagogical notes, worked solutions, and a 100-point grading rubric.

# Story of the Project, Teaching Use, and Adoption

`2D-Permeability-Simulator` grew out of computational membrane biophysics research and university teaching at Palacký University Olomouc [@Paloncyova2015]. Explaining why lipophilic drugs accumulate inside membranes while diffusing slowly—and why supersaturated formulations plateau once drug precipitates on the membrane surface—proved difficult using static chalkboard equations or batch MD trajectories. Building an interactive browser simulator allowed students to test physical hypotheses immediately without programming prerequisites.

The package is structured for low-friction adoption across institutions: instructors can assign the live web application directly, run it offline from a cloned repository (`python -m http.server 8080`), or customize presets and worksheets for 60–90 minute lectures, flipped classrooms, or virtual biopharmaceutics labs.

In December 2026, the simulator was demonstrated in a lecture on thermodynamics and transport phenomena for MSc students in *Petroleum and Geoenergy Engineering* at Palacký University Olomouc. Membrane–water partitioning served as an example of a general thermodynamic principle: at equilibrium, the chemical potential of a given solute is the same in both phases, even when its concentrations differ. This is relevant to diffusion in heterogeneous media, where concentration gradients alone do not fully describe the driving force for transport. The same example offers a way to relate equilibrium partitioning and diffusivity to membrane permeability, extending the scope of the teaching material beyond pharmaceutical sciences. While this initial deployment provided qualitative classroom feedback on conceptual clarity and interdisciplinary utility, formal quantitative pedagogical validation using the included Pre/Post concept-inventory pilot (`education/CLASSROOM_PILOT_30MIN_EN.md`) remains future work.

# Acknowledgements

This work was supported by the Czech Science Foundation (GAČR, grant no. 24-11986S), the Ministry of Education, Youth and Sports of the Czech Republic through the ELIXIR-CZ research infrastructure (project no. LM2023055), Palacký University Olomouc Project IGA_PrF_2026_002, the Department of Physical Chemistry, Faculty of Science, Palacký University Olomouc, and in part by Google through complimentary access to [Google Antigravity](https://antigravity.google/) Ultra to accelerate scientific and educational software workflows.

**AI usage disclosure:** Generative AI coding assistants in Google Antigravity Ultra assisted with software engineering, user interface refactoring, localization, documentation drafts, and unit test scaffolding. Code, physical formulations, and educational materials were independently cross-checked with Claude Opus 5.0, and all mathematical equations, conservation invariants, instructional materials, and software behavior were reviewed and verified by the authors via automated regression tests (`tests/physics.test.js`) and manual inspection.

# References
