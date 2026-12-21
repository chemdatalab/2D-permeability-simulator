// ChemRxiv Preprint — 2D-Permeability-Simulator (v1.5.0)
// Neutral academic preprint layout (no publisher/journal logos)

#set document(
  title: "2D-Permeability-Simulator: An Open-Source Interactive Web Simulator for Teaching Membrane Permeability, Acid–Base Ion Trapping, and Crystallization Kinetics",
  author: ("Kateřina Storchmannová", "Yevgen Yurenko", "Václav Bazgier", "Jindřich Lněnička", "Karel Berka"),
  date: datetime(year: 2026, month: 12, day: 21),
)

#let navy = rgb("#0F2A47")
#let teal = rgb("#0E7C86")
#let slate = rgb("#475569")
#let border-gray = rgb("#CBD5E1")
#let tint-bg = rgb("#F8FAFC")
#let teal-bg = rgb("#F0FDFA")

#set page(
  paper: "a4",
  margin: (top: 2.0cm, bottom: 2.0cm, left: 2.0cm, right: 2.0cm),
  header: context {
    if counter(page).get().first() > 1 [
      #set text(size: 8pt, fill: slate, font: "Libertinus Serif")
      #grid(
        columns: (1fr, auto),
        align: (left, right),
        [Preprint · *2D-Permeability-Simulator* (Software v1.5.0)],
        [Storchmannová et al.],
      )
      #v(-4pt)
      #line(length: 100%, stroke: 0.4pt + border-gray)
    ]
  },
  footer: context {
    set text(size: 8pt, fill: slate, font: "Libertinus Serif")
    line(length: 100%, stroke: 0.4pt + border-gray)
    v(-4pt)
    grid(
      columns: (1fr, auto),
      align: (left, right),
      [Preprint v1.0 · December 21, 2026 · DOI: 10.5281/zenodo.25428857 (software)],
      [Page #counter(page).display("1 of 1", both: true)],
    )
  },
)

#set text(font: "Libertinus Serif", size: 9.8pt, fill: rgb("#1E293B"), lang: "en")
#set par(justify: true, leading: 0.62em, spacing: 0.72em)
#set heading(numbering: "1.1")
#show heading.where(level: 1): it => {
  v(0.85em)
  block(below: 0.42em)[
    #set text(size: 12pt, weight: "bold", fill: navy)
    #it
    #v(-5pt)
    #line(length: 100%, stroke: 0.7pt + teal)
  ]
}
#show heading.where(level: 2): it => {
  v(0.55em)
  block(below: 0.3em)[
    #set text(size: 10.3pt, weight: "bold", fill: navy)
    #it
  ]
}
#show figure.caption: it => {
  set text(size: 8.5pt, fill: rgb("#334155"))
  set par(justify: true, leading: 0.52em)
  it
}
#show link: it => text(fill: teal)[#it]
#show raw.where(block: false): it => text(font: "DejaVu Sans Mono", size: 8.3pt, fill: navy)[#it]

// ---------- TITLE BLOCK ----------
#block(
  width: 100%,
  inset: (x: 10pt, y: 6pt),
  fill: tint-bg,
  stroke: (left: 3pt + teal, rest: 0.5pt + border-gray),
  radius: (right: 3pt),
)[
  #set text(size: 8pt, fill: slate)
  #grid(
    columns: (1fr, auto),
    align: (left, right),
    [*PREPRINT · VERSION 1.0* · Not yet peer-reviewed · Submitted to ChemRxiv],
    [December 21, 2026],
  )
]

#v(0.7em)

#align(left)[
  #text(size: 17.5pt, weight: "bold", fill: navy, hyphenate: false)[
    2D-Permeability-Simulator: An Open-Source Interactive Web Simulator for Teaching Membrane Permeability, Acid–Base Ion Trapping, and Crystallization Kinetics
  ]
]

#v(0.55em)

#text(size: 10pt)[
  *Kateřina Storchmannová*#super[1] (#link("https://orcid.org/0000-0003-0285-6948")[0000-0003-0285-6948]),
  *Yevgen Yurenko*#super[1] (#link("https://orcid.org/0009-0003-9252-4791")[0009-0003-9252-4791]),
  *Václav Bazgier*#super[1] (#link("https://orcid.org/0000-0003-3393-3010")[0000-0003-3393-3010]),
  *Jindřich Lněnička*#super[1] (#link("https://orcid.org/0009-0002-1411-727X")[0009-0002-1411-727X]), and
  *Karel Berka*#super[1,\*] (#link("https://orcid.org/0000-0001-9472-2589")[0000-0001-9472-2589])
]

#v(0.25em)

#text(size: 8.6pt, fill: slate)[
  #super[1]Department of Physical Chemistry, Faculty of Science, Palacký University Olomouc, 17. listopadu 1192/12, 779 00 Olomouc, Czech Republic (ROR: #link("https://ror.org/04qxnmv42")[04qxnmv42]) \
  #super[\*]Corresponding author: #link("mailto:karel.berka@upol.cz")[karel.berka\@upol.cz] · Software v1.5.0: #link("https://chemdatalab.github.io/2D-permeability-simulator/")[chemdatalab.github.io/2D-permeability-simulator] · Zenodo Concept DOI: #link("https://doi.org/10.5281/zenodo.25428857")[10.5281/zenodo.25428857]
]

#v(0.65em)

// ---------- ABSTRACT ----------
#block(
  width: 100%,
  inset: 11pt,
  fill: tint-bg,
  stroke: 0.6pt + border-gray,
  radius: 3pt,
)[
  #text(size: 9.2pt, weight: "bold", fill: navy)[Abstract] \
  #v(2pt)
  #set text(size: 9.1pt)
  #set par(leading: 0.56em)
  Passive transport across biological lipid bilayers is a cornerstone of physical chemistry, biophysics, and pharmaceutical sciences, yet textbook instruction often compresses non-equilibrium transport into Overton's static equation ($P = K D_("mem") / d$). This simplification obscures concentration discontinuities at phase boundaries, continuous chemical potential gradients, acid–base ionization, and drug precipitation. Here we present *2D-Permeability-Simulator* (v1.5.0), an open-source, zero-install web application and bilingual (EN/CZ) open educational resource (OER) written in modular ES6 JavaScript and HTML5 Canvas. Its computational core solves coupled two-dimensional Fickian diffusion using a partition-scaled concentration formulation ($u = C / K$) via a strictly mass-conserving alternating-direction implicit (ADI) finite-volume solver. Integrated submodels capture Henderson–Hasselbalch ionization for neutral solutes, weak acids, weak bases, and zwitterions; pH-dependent distribution $D("pH")$, solubility $S("pH")$, and transmembrane ion trapping; optional 2D aqueous pore leakage; Flory–Huggins-inspired cross-solute coupling ($chi_(A B)$); and Damköhler-scaled crystallization with membrane cake-layer fouling. Automated verification confirms Overton permeability agreement within `< 0.002%` across $K in [0.15, 15.0]$, Crank lag-time agreement within `< 1.0%` across lipid phases, exact analytical agreement for closed-box GI and lysosomal ion trapping, and bit-identical playback invariance across a $10^4 times$ speed span. Accompanying Predict–Observe–Explain worksheets, instructor guides, and an anonymous bilingual Pre/Post evaluation kit enable immediate classroom adoption.

  #v(4pt)
  #text(size: 8.5pt, fill: slate)[*Keywords:* membrane permeability; chemical potential; Overton rule; Henderson–Hasselbalch; ion trapping; crystallization kinetics; Fickian diffusion; open educational resources; physical chemistry education]
]

// ---------- SECTION 1 ----------
= Introduction and Pedagogical Motivation

Passive solute permeation across phospholipid bilayers governs fundamental biological processes ranging from cellular nutrient uptake to oral drug absorption and blood–brain barrier penetration @Overton1899 @Diamond1974 @Walter1986. In undergraduate physical chemistry, biophysics, and biopharmaceutics courses, this phenomenon is typically introduced through Overton's one-dimensional solubility–diffusion expression,
$ P = frac(K dot D_("mem"), d), $
where $P$ is the effective permeability coefficient, $K$ is the lipid–water partition coefficient, $D_("mem")$ is the intra-membrane diffusion coefficient, and $d$ is the hydrophobic core thickness @Crank1975. Although mathematically compact, teaching solely from steady-state algebra leaves students with persistent conceptual misconceptions. First, the _concentration discontinuity paradox_ leads learners to assume that a locally higher concentration inside a hydrophobic membrane than in the adjacent aqueous donor chamber must reverse diffusive flux—confusing concentration gradients with chemical potential gradients. Second, students routinely conflate thermodynamic partitioning ($K$) with kinetic mobility ($D_("mem")$), expecting lipophilic molecules to move faster through viscous hydrocarbon chains. Third, static formulas omit acid–base speciation, pH-partition ion trapping across asymmetric physiological compartments @Shore1957 @Avdeef2012, and solubility-limited crystallization fouling encountered in Biopharmaceutics Classification System (BCS) Class II formulations @Amidon1995.

Existing computational tools leave an instructional gap between qualitative visualizations and research-grade calculations. Atomistic and coarse-grained molecular dynamics (MD) simulations @Marrink1994 @Paloncyova2015 resolve position-dependent free-energy profiles $Delta G(z)$ and local diffusivities $D(z)$ across lipid bilayers, but require specialized software, command-line expertise, and hours of compute time, making them impractical for live lectures or introductory laboratories. Specialized permeability web servers such as PerMM @Lomize2019 and MolMeDB @Juracka2019 excel as curated reference databases and physics-based prediction tools, yet operate as static lookup resources rather than interactive non-equilibrium simulators. Conversely, widely adopted open educational platforms such as PhET Interactive Simulations @Wieman2008 and the Concord Consortium's Molecular Workbench @Xie2006 build strong qualitative intuition for particle diffusion and pore transport, but do not expose quantitative lipid–water partitioning ($K$), continuous partition-scaled concentration profiles ($u(x) = C / K$), Henderson–Hasselbalch ion trapping, lipid-phase ordering, or cake-layer crystallization kinetics.

To bridge this gap, we developed *2D-Permeability-Simulator* (v1.5.0), a zero-install, client-side web application accompanied by CC BY 4.0 open educational resources (OER). By executing strictly mass-conserving 2D reaction–diffusion calculations directly in any modern desktop or mobile browser without login or installation, the simulator lets instructors demonstrate interfacial continuity of chemical potential, lag-time scaling, supersaturation plateaus, and physiological ion trapping in real time.

// ---------- SECTION 2 ----------
= Physical Model and Numerical Implementation

== Partition-Scaled Diffusion PDE and Acid–Base Ionization

To eliminate numerical instabilities caused by step-function discontinuities in $K$ across water–lipid boundaries, the engine (`js/physics.js`) solves Fick's second law @Fick1855 on a physical finite-volume grid ($Delta x = d / N_("mem")$) in terms of the continuous, partition-scaled concentration (aqueous-equivalent activity) $u(x, y, t)$, monotonically related to ideal-solution chemical potential by $mu = mu^degree_("wat") + R T ln u$:
$ kappa(x, y) frac(partial u(x, y, t), partial t) = nabla dot (hat(D)(x, y) nabla u(x, y, t)), quad hat(D)(x, y) = kappa(x, y) dot D(x, y), $
where $C_("free")(x, y, t) = kappa(x, y) u(x, y, t)$ is the free dissolved concentration. For neutral solutes in aqueous reservoirs, $kappa = 1$ and $u = C_("free")$; inside the hydrophobic core, $kappa = K_0$ and $u = C_("free") / K_0$. At local interfacial equilibrium ($mu_("water") = mu_("mem") arrow.l.r.double u_("water") = u_("mem")$), Overton's jump condition $C_("mem") = K_0 C_("wat")$ emerges automatically while keeping flux $bold(J) = -hat(D) nabla u$ continuous and mass-conserving.

Acid–base speciation follows the Henderson–Hasselbalch pH-partition hypothesis @Shore1957 @Avdeef2012. In aqueous compartments at donor $upright("pH")_D$ and receiver $upright("pH")_R$, rapid protonation equilibrium defines the neutral (or net-neutral isoelectric zwitterion) fraction $f_0(upright("pH"))$:
$ f_0(upright("pH")) = cases(
  1 & quad "neutral solute",
  [1 + 10^(upright("pH") - upright("p")K_a)]^(-1) & quad "weak acid (HA " arrow.r.l " H"^+ + "A"^-")",
  [1 + 10^(upright("p")K_a - upright("pH"))]^(-1) & quad "weak base (BH"^+ arrow.r.l " B + H"^+")",
  [1 + 10^(upright("p")K_(a 1) - upright("pH")) + 10^(upright("pH") - upright("p")K_(a 2))]^(-1) & quad "zwitterion (H"_2"A"^+ arrow.r.l " HA"^(plus.minus) arrow.r.l " A"^-")".
) $
Assuming only uncharged or isoelectric species enter the hydrophobic bilayer ($K_("ion") = 0$), the PDE employs normalized capacities $tilde(kappa)_D = kappa_D / kappa_("ref")$, $tilde(kappa)_("mem") = K_0 / kappa_("ref")$, and $tilde(kappa)_R = kappa_R / kappa_("ref")$, where $kappa_("aq") = 1 / f_0(upright("pH"))$ and $kappa_("ref") = max(kappa_D, kappa_R, 1)$ maintains double-precision stability up to $|upright("pH") - upright("p")K_a| = 12$. This unified form simultaneously yields:
+ Effective distribution and Overton permeability: $D(upright("pH")_D) = f_0(upright("pH")_D) K_0$ and $P_("eff")(upright("pH")_D) = D(upright("pH")_D) D_("mem") / d$.
+ Exact $K$- and pH-independent Crank lag time: $tau_("lag") = d^2 / (6 D_("mem"))$ for a homogeneous, initially empty membrane held between a constant donor and a zero-sink receiver @Crank1975.
+ Exact Shore–Brodie–Hogben transmembrane ion trapping at equilibrium: $C_("rec,eq") / C_("donor,eq") = frac(f_0(upright("pH")_D), f_0(upright("pH")_R))$ (e.g., $889.1 times$ into blood pH 7.4 for weak-acid ibuprofen from stomach pH 2.0).

When the optional transmembrane aqueous pore (`hasChannel`) is enabled under asymmetric pH, total dissolved solute $C_("free")$ diffuses directly through the non-selective pore lumen ($K_("pore") = 1$), realistically collapsing ion trapping toward $C_R / C_D arrow 1$.

The PDE is integrated by an unconditionally stable alternating-direction implicit (ADI) finite-volume solver using harmonic face averaging and the double-precision Thomas algorithm (with an exact 1D fast-path when no 2D pore or painted heterogeneity is active). Every interfacial flux telescopes identically across adjacent cell faces, enforcing strict mass conservation. A fixed physical time step (`fixedDt`, automatically refined for fast aqueous pores or high $D(upright("pH")_D)$ uptake) is completely decoupled from the animation playback rate (`10 µs/s` to `100 ms/s`).

== Hydrodynamics, Thermal Scaling, Coupling, and Crystallization Fouling

Solute and membrane descriptors follow classical physical chemistry relations and experimental benchmarks @Avdeef2012. Equivalent spherical radius scales with molecular weight ($"MW"$ in Da) as $R_("eq") = 0.066 dot ("MW")^(1/3)$ nm, giving hydrodynamic radius $r_h = R_("eq") f_("shape") (1 + 0.18 dot "Hydration")$, where $f_("shape")$ is the Perrin friction factor for spheres, prolate rods, or oblate discs @Perrin1936. Aqueous self-diffusivity follows Arrhenius scaling from $T_0 = 298.15$ K ($E_a / R approx 2180$ K), shifting $D_("wat")$ from $2.30 times 10^(-5)$ cm#super[2]/s at $25 degree$C to $3.00 times 10^(-5)$ cm#super[2]/s at $37 degree$C. Intra-membrane diffusivity incorporates free-volume hindrance ($gamma_("mem") = 1.6 times 10^(-4)$), affinity, membrane fluidity $eta$, and lipid acyl-chain order parameter $S$:
$ D_("mem") = D_("wat")(T) dot gamma_("mem") dot (0.5 + "Affinity") dot eta dot (1 - 0.82 S) dot (frac(0.17, r_h))^(0.6) dot frac(1, sqrt(f_("shape"))). $

Dual-solute mixtures (Solute A and Solute B) interact through a Flory–Huggins-inspired parameter $chi_(A B) in [-1, +1]$ representing competitive steric crowding ($chi_(A B) > 0$, reducing $D_(A,"eff") = D_A / [1 + 0.45 chi_(A B) C_B]$) or cooperative co-transport ($chi_(A B) < 0$), paired with a bounded cross-gradient drift flux that strictly preserves mass for each species.

In *Crystallization* mode, excess dissolved solute above pH-dependent solubility $S(upright("pH")) = min(frac(S_0, f_0(upright("pH"))), 100 S_0)$ nucleates into solid precipitate $C_("precip")$ according to reversible kinetics:
$ frac(partial C_("precip"), partial t) = k_("cryst") max(0, frac(C_("free") - S(upright("pH")), S(upright("pH")))) - k_("dissol") C_("precip"). $
Only dissolved monomers ($C_("free") lt.eq S(upright("pH"))$) partition into the bilayer, producing a saturation plateau. Solid crystals accumulating at the donor–membrane interface create a physical cake layer that elevates barrier resistance:
$ P_("eff") = frac(P_0, 1 + r_("cake") macron(C)_("precip,surface")), quad D_("eff")(x, y) = frac(D_("base")(x, y), 1 + r_("cake")(C_("precip", A) + C_("precip", B))). $

== Model Fidelity and Explicit Scope Boundaries

To prevent over-interpretation in teaching and research, both the UI and documentation separate exact transport physics from didactically calibrated phenomenological submodels (@tab-fidelity).

#figure(
  {
    set text(size: 8.6pt)
    table(
      columns: (1.85fr, 1.0fr, 2.25fr),
      inset: (x: 6pt, y: 4.5pt),
      stroke: (x: none, y: 0.4pt + border-gray),
      fill: (_, row) => if row == 0 { navy } else if calc.odd(row) { tint-bg } else { white },
      align: (left, left, left),
      table.header(
        [#text(fill: white, weight: "bold")[Model Component]],
        [#text(fill: white, weight: "bold")[Category]],
        [#text(fill: white, weight: "bold")[Basis & Role in Simulator]],
      ),
      [1D/2D Fickian PDE ($kappa partial_t u = nabla dot (hat(D) nabla u)$)], [Exact numerical PDE], [Mass-conserving implicit ADI finite-volume solver with harmonic face averaging.],
      [Overton $P$, Crank $tau_("lag")$, Sturm–Liouville], [Exact analytical], [Benchmarked against PDE and plotted live as `Analytical Ref` overlay.],
      [Perrin friction & Arrhenius $D_("wat")(T)$], [Classical physics], [Standard ellipsoid hydrodynamics @Perrin1936 and thermal activation scaling.],
      [Henderson–Hasselbalch $f_0, D(upright("pH")), S(upright("pH"))$], [Equilibrium theory], [Neutral, weak acid/base, zwitterion speciation; $K_("ion") = 0$ assumption.],
      [Crystallization ($k_("cryst")$ in ms#super[−1]) & cake fouling], [Phenomenological], [Damköhler-scaled ($"Da" ~ 1$) for real-time visualization alongside permeation.],
      [Cross-solute $chi_(A B)$, $gamma_("mem")$, `poreCutoff`], [Phenomenological], [Empirical core mobility, steric pore exclusion, and mixture coupling.],
    )
  },
  caption: [Separation of exact physical transport equations from didactically calibrated phenomenological submodels in *2D-Permeability-Simulator* v1.5.0.],
) <tab-fidelity>

Five explicit scope boundaries govern appropriate classroom use: (1) *no transmembrane electrostatics or Donnan potentials*—ion partitioning assumes $K_("ion") = 0$; (2) *homogeneous three-layer slab* rather than continuous atomistic $Delta G(z)$ and $D(z)$ profiles; (3) *Damköhler-scaled crystallization clock* in ms#super[−1] so bulk nucleation (normally seconds to minutes) evolves visibly on the nanoscale bilayer timescale; (4) *`Analytical Ref` overlay scope* restricted to homogeneous bilayers without pores in Infinite Dilution mode at $chi_(A B) = 0$; and (5) *didactic calibration only*—preset values (`gammaMem`, `poreCutoff`) illustrate physical trends and must not replace validated PBPK, QSAR, or MD workflows for clinical dosing predictions.

// ---------- SECTION 3 ----------
= Software Architecture and Automated Verification

*2D-Permeability-Simulator* is engineered with zero runtime npm or backend dependencies as static ES6 modules deployed continuously via GitHub Pages. Modular separation isolates numerical physics (`js/physics.js`), deterministic presets and lab scenarios (`js/presets.js`), Canvas heatmap/bilayer/crystal rendering (`js/render.js`), HiDPI spatial and time-series charting (`js/charts.js`), standalone $K$ and $D$ minisimulators (`js/minisims.js`), progressive-disclosure controls and CSV export (`js/controls.js`), and zero-build EN/CZ localization (`js/i18n.js`). An optional Google Fonts stylesheet degrades cleanly to local system fonts when offline, and a cloned repository runs locally with `python -m http.server 8080`. Color-vision-deficiency (CVD) accessibility is built in via distinct solid-blue (Solute A) and dashed-red (Solute B) curves, paired with Light and Dark themes.

#figure(
  image("figures/fig1_ui_overview.png", width: 97%),
  caption: [Live interface of *2D-Permeability-Simulator* (v1.5.0) in Classroom mode showing the dual-solute default scenario (weak-acid ibuprofen and neutral caffeine at pH 7.4 across a 3.9 nm POPC bilayer). Top bar switches between *Classroom* / *Expert* modes, *Infinite Dilution* / *Crystallization* regimes, 1-click scenarios, and EN/CZ language. Below the 2D heatmap sit the live 1D $C(x)$ / $u(x)$ profile, receiver accumulation $C_("rec")(t)$ chart with `Analytical Ref` overlay, and comparative metrics table.],
) <fig-ui>

@fig-ui illustrates the live browser workspace, while @fig-regimes presents quantitative outputs exported directly from the simulator engine across three canonical instructional scenarios. Panel (a) contrasts the sharp interfacial jump in local concentration $C(x)$ against the smooth, continuous scaled concentration $u(x) = C / K_("eff")$ in *Lab 2a* (POPC fluid bilayer, $t = 150 thin "µs"$), directly resolving the concentration discontinuity paradox. Panel (b) demonstrates *Lab 3* (BCS II carbamazepine supersaturation, $C_0 = 3.0$ mM, $S_0 = 1.0$ mM, $r_("cake") = 0.80$), where up to 34.5% solid precipitation and surface cake fouling flatten receiver accumulation sharply below the infinite-dilution curve and exact analytical reference. Panel (c) illustrates *Lab 5b* (GI ion trapping, stomach pH 2.0 $arrow$ blood pH 7.4), contrasting weak-acid ibuprofen (reaching $C_R / C_D = 889.1 times$ at $t = 2.0$ ms, closely tracking the exact analytical curve) against basic lidocaine (trapped in acidic donor fluid) and showing how enabling an aqueous pore collapses ibuprofen accumulation.

#figure(
  image("figures/fig2_transport_regimes.png", width: 100%),
  caption: [Representative quantitative outputs exported directly from `js/physics.js`: (a) Lab 2a 1D profile at $t = 150 thin "µs"$ contrasting local concentration discontinuity $C(x)$ with continuous scaled activity $u(x) = C / K_("eff")$; (b) Lab 3 BCS II carbamazepine crystallization and cake-layer fouling ($C_0 = 3.0$ mM, $S_0 = 1.0$ mM, $r_("cake") = 0.80$) versus infinite dilution and exact analytical reference; (c) Lab 5b GI ion trapping (pH 2.0 $arrow$ 7.4) for weak-acid ibuprofen and weak-base lidocaine, plus trapping collapse when a non-selective aqueous pore is opened.],
) <fig-regimes>

Software correctness and numerical verification are enforced automatically on every commit through GitHub Actions CI running on both *Ubuntu Linux and Windows* across *Node.js 22 and 24*. The headless test suite (`tests/physics.test.js`) passes *23/23 tests* covering grid initialization, Perrin friction factors, Arrhenius scaling, strict mass conservation across infinite-dilution and crystallization regimes, deterministic scenario resets, aqueous pore 2D ADI convergence, frame-rate independence, translation key parity, cross-solute interaction sign consistency, extreme parameter bounds ($|upright("pH") - upright("p")K_a| lt.eq 11$), Henderson–Hasselbalch speciation identities, and analytical trapping agreement. Reproducible verification benchmarks (`scripts/benchmark-analytical.js`) are summarized in @tab-bench and visualized in @fig-verify.

#figure(
  {
    set text(size: 8.6pt)
    table(
      columns: (2.05fr, 1.2fr, 1.2fr, 0.65fr),
      inset: (x: 6pt, y: 4.5pt),
      stroke: (x: none, y: 0.4pt + border-gray),
      fill: (_, row) => if row == 0 { navy } else if calc.odd(row) { tint-bg } else { white },
      align: (left, center, center, right),
      table.header(
        [#text(fill: white, weight: "bold")[Verification Benchmark]],
        [#text(fill: white, weight: "bold")[Analytical Target]],
        [#text(fill: white, weight: "bold")[Numerical ADI Result]],
        [#text(fill: white, weight: "bold")[Rel. Err.]],
      ),
      [Overton $K$-scaling ($K: 0.5 arrow 8.0$)], [$16.0000 times$], [$15.9998 times$], [−0.001%],
      [Steady-state $P_("num")$ ($K in [0.15, 15.0]$)], [$K D_("mem") / d$], [Matches $100 times$ span], [< 0.002%],
      [Crank $tau_("lag")$ (POPC 3.9 nm, all $K$)], [66.06 µs], [66.66–66.67 µs], [+0.91%],
      [Crank $tau_("lag")$ (DPPC gel 4.8 nm, $25 degree$C)], [944.09 µs], [952.48 µs], [+0.89%],
      [Closed-box Lab 2a ($t = 200$–$5000$ µs)], [Exact series], [Ibuprofen & caffeine], [< 0.30%],
      [GI ibuprofen trapping (pH 2.0 $arrow$ 7.4)], [0.65519 mM], [0.65519 mM ($889.1 times$)], [−0.00%],
      [Lysosome propranolol (pH 7.4 $arrow$ 5.0)], [0.97210 mM], [0.97210 mM ($249.0 times$)], [−0.00%],
      [Playback invariance (`10 µs/s`–`100 ms/s`)], [Invariant @ 300 µs], [Bit-identical], [0.0000%],
    )
  },
  caption: [Automated analytical verification benchmarks produced by `npm run benchmark` (`scripts/benchmark-analytical.js`) on *2D-Permeability-Simulator* v1.5.0.],
) <tab-bench>

#figure(
  image("figures/fig3_analytical_verification.png", width: 98%),
  caption: [Quantitative numerical-versus-analytical verification (`scripts/benchmark-analytical.js`): (a) Overton permeability scaling across a $100 times$ span of $K$; (b) Crank lag time $tau_("lag") = d^2 / (6 D_("mem"))$ across five bilayer thicknesses and lipid phases; (c) closed-box equilibration in Lab 2a versus exact Crank/Carslaw–Jaeger series; (d) asymmetric GI and lysosomal ion trapping versus analytical Sturm–Liouville solutions, annotated with playback-speed invariance across $10^4 times$ rates.],
) <fig-verify>

// ---------- SECTION 4 ----------
= Instructional Design, Open Educational Resources, and Classroom Deployment

The interface applies progressive disclosure to keep cognitive load manageable during introductory instruction. A single header toggle switches between a streamlined *Classroom* view (surfacing core physicochemical parameters, ionization controls, contextual `(i)` parameter popovers, and 1-click lab scenarios) and *Expert* mode (unlocking molecular geometry, bilayer order/fluidity sliders, and interactive source/sink painting). Before tackling coupled 2D transport, students can launch two isolated didactic minisimulators (`js/minisims.js`): (1) a stochastic partitioning explorer ($K$ and $log_(10) K$) obeying detailed balance across a water–lipid interface, and (2) a 2D Brownian random-walk sandbox ($chevron.l r^2 chevron.r = 4 D t$) contrasting mobility in water, olive oil, and the hindered lipid core. An *Overton Synthesis Panel* links measured $K$ and $D$ values straight into the main simulator.

All teaching materials reside in `education/` under a Creative Commons Attribution 4.0 (CC BY 4.0) license:
- *Student Lab Worksheet* (`STUDENT_LAB_WORKSHEET.md`): Five structured Predict–Observe–Explain (POE) modules for 60–90 minute virtual labs covering (i) $K$ vs. $D$, (ii) Overton's rule and lag-time shifts from fluid POPC to gel DPPC, (iii) BCS II supersaturation and cake resistance, (iv) excipient cross-interactions ($chi_(A B)$), and (v) pH-partitioning, zwitterions, and ion trapping.
- *Instructor Teaching Guide* (`INSTRUCTOR_TEACHING_GUIDE.md`): Common misconception notes, full worked solutions, and a 100-point grading rubric.
- *30-Minute Classroom Pilot Kit* (`CLASSROOM_PILOT_30MIN_EN.md` / `CLASSROOM_PILOT_30MIN_CZ.md`): A concise lecture or seminar module with a 4-question conceptual Pre/Post check, 3-item usability survey, and instructor observation log.

*Initial Classroom Demonstration (Qualitative):* In December 2026, *2D-Permeability-Simulator* was demonstrated live during an MSc lecture on *Thermodynamics and Transport Phenomena* (*Petroleum and Geoenergy Engineering*, Palacký University Olomouc). Membrane–water partitioning served as an intuitive cross-disciplinary example of equal chemical potential across phase boundaries despite unequal concentrations—connecting biophysical transport directly to diffusion in heterogeneous geological media. Feedback from this initial session was qualitative and confirmed classroom clarity, zero-install usability, and interdisciplinary utility.

*Planned Quantitative Evaluation (Preprint v2):* Because formal quantitative learning-gain data are essential for peer-reviewed chemistry education reporting, we have prepared a completely anonymous, zero-email bilingual (EN/CZ) Pre/Post evaluation protocol (5–10 min self-paced flow: 4 app-independent conceptual items $arrow$ browser simulator $arrow$ identical 4 Post-check items plus 3 usability ratings). Recruitment uses printable A4 hallway QR posters (`HALLWAY_QR_POSTER_CZ.png`, `HALLWAY_QR_POSTER_EN.png`) bearing official university and department branding alongside shortened links (`forms.gle/KgRAkXmxYxoD12cNA` / `ZPU25TyhBSdU7t6e9` in CZ; `mEbyR1YASjJBVSSn8` / `NWT2rNVoDP5qNkYL9` in EN). No names, email addresses, student IDs, or IP addresses are collected; participation is voluntary with mandatory electronic informed consent, zero effect on course grades, and analysis strictly after final grades are recorded. A formal opinion/exemption request has been prepared for the Ethics Committee of the Faculty of Science, Palacký University Olomouc. Quantitative cohort outcomes will be collected during the spring 2027 semester and incorporated into an updated preprint version and subsequent journal submission.

// ---------- SECTION 5 ----------
= Conclusions

*2D-Permeability-Simulator* (v1.5.0) demonstrates how zero-install, browser-native scientific computing can reconcile mathematical rigor with accessible chemical education. By uniting a strictly mass-conserving partition-scaled 2D ADI solver, Henderson–Hasselbalch acid–base ion trapping, crystallization cake fouling, automated cross-OS analytical verification, and CC BY 4.0 Predict–Observe–Explain curriculum materials, the platform offers educators a ready-to-adopt tool for teaching passive membrane transport across physical chemistry, biophysics, and pharmaceutical sciences.

// ---------- DECLARATIONS ----------
= Declarations

*Code, Data, and OER Availability.* All source code (MIT License) is publicly hosted at #link("https://github.com/chemdatalab/2D-permeability-simulator")[github.com/chemdatalab/2D-permeability-simulator] and archived permanently on Zenodo (Concept DOI: #link("https://doi.org/10.5281/zenodo.25428857")[10.5281/zenodo.25428857]#text[;] release v1.5.0 snapshot: #link("https://doi.org/10.5281/zenodo.25428859")[10.5281/zenodo.25428859]). Educational materials in `education/` are released under CC BY 4.0. The live web application runs without installation at #link("https://chemdatalab.github.io/2D-permeability-simulator/")[chemdatalab.github.io/2D-permeability-simulator].

*Author Contributions (CRediT).* *K.S.:* Investigation, Software, Validation, Writing – review & editing. *Y.Y.:* Validation, Classroom testing, Writing – review & editing. *V.B.:* Software, Visualization, Writing – review & editing. *J.L.:* Methodology, Educational materials, Writing – review & editing. *K.B.:* Conceptualization, Methodology, Software, Supervision, Funding acquisition, Writing – original draft & editing.

*Declaration of Generative AI Use.* Generative AI coding and writing assistants in Google Antigravity Ultra (Gemini) were used during software engineering, UI refactoring, EN/CZ localization, unit-test scaffolding, figure scripting, and preprint drafting. The codebase, physical equations, and educational materials were independently cross-checked with Claude Opus 5.0. No AI tool is listed as an author; all human co-authors reviewed, edited, and take full responsibility for the accuracy of the mathematical formulations, automated verification tests, figures, citations, and text in this preprint.

*Funding and Acknowledgements.* This work was supported by the Czech Science Foundation (GAČR, grant no. 24-11986S), the Ministry of Education, Youth and Sports of the Czech Republic through the ELIXIR-CZ research infrastructure (LM2023055), Palacký University Olomouc project IGA_PrF_2026_002, the Department of Physical Chemistry, Faculty of Science, Palacký University Olomouc, and in part by Google through complimentary access to Google Antigravity Ultra to accelerate scientific and educational software workflows.

*Competing Interests.* The authors declare no competing financial or non-financial interests.

// ---------- REFERENCES ----------
#set text(size: 8.6pt)
#bibliography("references.bib", style: "american-chemical-society", title: [References])
