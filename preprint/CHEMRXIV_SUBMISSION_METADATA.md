# ChemRxiv Submission Metadata — 2D-Permeability-Simulator (Preprint v1.0)

Ready-to-copy fields for uploading **`2D-Permeability-Simulator_ChemRxiv_Preprint.pdf`** to [https://chemrxiv.org](https://chemrxiv.org) (requires submitting author login via ORCID).

---

## 1. Core Metadata

- **Title:**
  `2D-Permeability-Simulator: An Open-Source Interactive Web Simulator for Teaching Membrane Permeability, Acid–Base Ion Trapping, and Crystallization Kinetics`
- **Manuscript Type:** Preprint (Software & Open Educational Resource / Chemical Education Technology Report)
- **Language:** English
- **Recommended Primary Category:** `Chemical Education`
- **Recommended Secondary Categories:** `Theoretical and Computational Chemistry`, `Biological and Medicinal Chemistry`
- **License (recommended):** `CC BY 4.0` (matches `education/` OER license; software code itself is `MIT`)
- **Keywords:**
  `membrane permeability; chemical potential; Overton rule; Henderson-Hasselbalch; ion trapping; crystallization kinetics; Fickian diffusion; open educational resources; physical chemistry education`

---

## 2. Abstract (201 words)

> Passive transport across biological lipid bilayers is a cornerstone of physical chemistry, biophysics, and pharmaceutical sciences, yet textbook instruction often compresses non-equilibrium transport into Overton's static equation (P = K D_mem / d). This simplification obscures concentration discontinuities at phase boundaries, continuous chemical potential gradients, acid–base ionization, and drug precipitation. Here we present 2D-Permeability-Simulator (v1.5.0), an open-source, zero-install web application and bilingual (EN/CZ) open educational resource (OER) written in modular ES6 JavaScript and HTML5 Canvas. Its computational core solves coupled two-dimensional Fickian diffusion using a partition-scaled concentration formulation (u = C / K) via a strictly mass-conserving alternating-direction implicit (ADI) finite-volume solver. Integrated submodels capture Henderson–Hasselbalch ionization for neutral solutes, weak acids, weak bases, and zwitterions; pH-dependent distribution D(pH), solubility S(pH), and transmembrane ion trapping; optional 2D aqueous pore leakage; Flory–Huggins-inspired cross-solute coupling (χ_AB); and Damköhler-scaled crystallization with membrane cake-layer fouling. Automated verification confirms Overton permeability agreement within < 0.002% across K ∈ [0.15, 15.0], Crank lag-time agreement within < 1.0% across lipid phases, exact analytical agreement for closed-box GI and lysosomal ion trapping, and bit-identical playback invariance across a 10⁴× speed span. Accompanying Predict–Observe–Explain worksheets, instructor guides, and an anonymous bilingual Pre/Post evaluation kit enable immediate classroom adoption.

---

## 3. Authors & Affiliation

**Shared Affiliation (ROR: `04qxnmv42`):**
`Department of Physical Chemistry, Faculty of Science, Palacký University Olomouc, 17. listopadu 1192/12, 779 00 Olomouc, Czech Republic`

| # | Name | Email | ORCID iD | Role |
| :-: | :--- | :--- | :--- | :--- |
| 1 | Kateřina Storchmannová | `katerina.storchmannova01@upol.cz` | `0000-0003-0285-6948` | Co-author |
| 2 | Yevgen Yurenko | `yevgen.yurenko@upol.cz` | `0009-0003-9252-4791` | Co-author |
| 3 | Václav Bazgier | `vaclav.bazgier@upol.cz` | `0000-0003-3393-3010` | Co-author |
| 4 | Jindřich Lněnička | `jindrich.lnenicka@upol.cz` | `0009-0002-1411-727X` | Co-author |
| 5 | **Karel Berka** | `karel.berka@upol.cz` | `0000-0001-9472-2589` | **Corresponding / Submitting author** |

---

## 4. Funding & Grant Identifiers

- **Czech Science Foundation (GAČR):** `24-11986S`
- **Ministry of Education, Youth and Sports of the Czech Republic (ELIXIR-CZ):** `LM2023055`
- **Palacký University Olomouc (IGA):** `IGA_PrF_2026_002`
- **In-kind compute / AI tooling:** Google (complimentary access to Google Antigravity Ultra)

---

## 5. Software, Data & OER Links

- **Live Web Application:** `https://chemdatalab.github.io/2D-permeability-simulator/` (CZ: `?lang=cz`)
- **Source Repository (MIT License):** `https://github.com/chemdatalab/2D-permeability-simulator`
- **Zenodo Concept DOI (all versions):** `https://doi.org/10.5281/zenodo.25428857`
- **Zenodo Snapshot DOI (`v1.5.0`):** `https://doi.org/10.5281/zenodo.25428859`
- **Anonymous Pre/Post Evaluation Forms (planned spring 2027 quantitative study):**
  - CZ Pre-check: `https://forms.gle/KgRAkXmxYxoD12cNA` | CZ Post-check: `https://forms.gle/ZPU25TyhBSdU7t6e9`
  - EN Pre-check: `https://forms.gle/mEbyR1YASjJBVSSn8` | EN Post-check: `https://forms.gle/NWT2rNVoDP5qNkYL9`

---

## 6. Generative AI Disclosure (ChemRxiv / ACS Policy)

> Generative AI coding and writing assistants in Google Antigravity Ultra (Gemini) were used during software engineering, UI refactoring, EN/CZ localization, unit-test scaffolding, figure scripting, and preprint drafting. The codebase, physical equations, and educational materials were independently cross-checked with Claude Opus 5.0. No AI tool is listed as an author; all human co-authors reviewed, edited, and take full responsibility for the accuracy of the mathematical formulations, automated verification tests, figures, citations, and text in this preprint.

---

## 7. Upload Checklist (ChemRxiv Portal)

- [ ] Sign in to [chemrxiv.org](https://chemrxiv.org) using ORCID `0000-0001-9472-2589`.
- [ ] Upload **`2D-Permeability-Simulator_ChemRxiv_Preprint.pdf`** as the main manuscript file (7 pages, A4, neutral preprint layout, zero journal logos).
- [ ] Upload **`toc_graphical_abstract.png`** (1950×1050 px, 3.25×1.75 in @ 600 DPI) as Graphical Abstract / TOC Graphic if prompted (also reusable directly for ACS JCE).
- [ ] *(Optional)* Zip and attach `education/` (`STUDENT_LAB_WORKSHEET.md`, `INSTRUCTOR_TEACHING_GUIDE.md`, `CLASSROOM_PILOT_30MIN_EN.md`, `CLASSROOM_PILOT_30MIN_CZ.md`, `HALLWAY_QR_POSTER_CZ.png`, `HALLWAY_QR_POSTER_EN.png`, `LICENSE`) as Supporting Information.
- [ ] Review auto-extracted metadata (title, abstract, all 5 authors + ORCIDs, funding, CC BY 4.0 license).
- [ ] Confirm no competing interests and confirm all co-authors approved v1.0 posting.
- [ ] Note: ChemRxiv assigns a citable DOI immediately after moderation (typically 1–3 business days).

---

## 8. Roadmap: Preprint v2 → ACS *Journal of Chemical Education* (*Technology Report*)

1. **Ethics Committee review (PřF UP):** Send Gmail draft `r80164227285285101` with `education/Ethics_Committee_Request_2D_Permeability_Simulator.docx` to `iveta.turovska@upol.cz`.
2. **Spring 2027 quantitative classroom pilot:** Deploy the anonymous QR posters (`HALLWAY_QR_POSTER_CZ.png` / `EN.png`) and collect Pre/Post concept-inventory + 3-item usability data (analyzed only after final grades are recorded).
3. **Update manuscript → ChemRxiv Preprint v2:** Add empirical learning-gain results, normalized gain ⟨g⟩, student feedback summary, and ethics opinion reference; keep body under JCE's 3,000-word *Technology Report* target.
4. **Submit via ChemRxiv Direct Journal Transfer** directly to *Journal of Chemical Education* (ACS) together with `toc_graphical_abstract.png` and `education/` as Supporting Information.
