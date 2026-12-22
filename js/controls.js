/**
 * controls.js - Dynamic UI Control Manager for Dual-Solute 2D Permeability Simulator
 * Handles Classroom/Expert UI modes, EN/CZ i18n toggle, deterministic Lab Scenarios,
 * orthogonal View & Solute switches, Regime-aware parameter visibility, contextual (i) help,
 * PointerEvent canvas painting, and clean single-schema CSV exports.
 */

import { SOLUTE_PRESETS, LIPID_PRESETS, LAB_SCENARIOS, SPEED_RANGE, PH_PRESETS } from './presets.js';

export class ControlsManager {
  constructor(physics, render, charts, i18n, onStateChange) {
    this.physics = physics;
    this.render = render;
    this.charts = charts;
    this.i18n = i18n;
    this.onStateChange = onStateChange || (() => {});

    this.isPointerDown = false;
    this.activePaintTool = 'source'; // 'source' | 'sink' | 'erase'
    this.paintTarget = 'both';       // 'both' | 'A' | 'B'
    this.uiMode = this.detectInitialUiMode();
    this.basicSpeedFast = false;
    this.basicBaseRate = this.physics.params.speedMultiplier || 1e-4;

    this.initEventListeners();
    this.setUiMode(this.uiMode, false);
    this.syncRegimeUI();
    this.syncSlidersFromPhysics();
    this.updateScenarioHint();
    this.updateMetricsUI();
  }

  t(key, vars) {
    return this.i18n ? this.i18n.t(key, vars) : key;
  }

  detectInitialUiMode() {
    if (typeof window !== 'undefined' && window.location) {
      const params = new URLSearchParams(window.location.search);
      const urlMode = (params.get('mode') || '').toLowerCase();
      if (urlMode === 'basic' || urlMode === 'classroom' || urlMode === 'expert') return urlMode;
    }
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('permeability_ui_mode');
      if (saved === 'basic' || saved === 'classroom' || saved === 'expert') return saved;
    }
    return 'basic';
  }

  notifyChange() {
    this.render.markDirty();
    this.updateMetricsUI();
    this.onStateChange();
  }

  setUiMode(mode, notify = true) {
    const normalized = (mode === 'expert' || mode === 'classroom' || mode === 'basic') ? mode : 'basic';
    this.uiMode = normalized;
    document.documentElement.setAttribute('data-ui-mode', this.uiMode);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('permeability_ui_mode', this.uiMode);
    }

    const btnBasic = document.getElementById('btn-mode-basic');
    const btnClass = document.getElementById('btn-mode-classroom');
    const btnExpert = document.getElementById('btn-mode-expert');
    if (btnBasic) {
      btnBasic.classList.toggle('active', this.uiMode === 'basic');
      btnBasic.setAttribute('aria-pressed', String(this.uiMode === 'basic'));
    }
    if (btnClass) {
      btnClass.classList.toggle('active', this.uiMode === 'classroom');
      btnClass.setAttribute('aria-pressed', String(this.uiMode === 'classroom'));
    }
    if (btnExpert) {
      btnExpert.classList.toggle('active', this.uiMode === 'expert');
      btnExpert.setAttribute('aria-pressed', String(this.uiMode === 'expert'));
    }

    const desc = document.getElementById('sidebar-desc');
    if (desc) {
      const descKey = this.uiMode === 'basic'
        ? 'sidebar_desc_basic'
        : (this.uiMode === 'classroom' ? 'sidebar_desc_classroom' : 'sidebar_desc_expert');
      desc.textContent = this.t(descKey);
    }

    if (this.uiMode === 'basic') {
      // Ensure hidden Interactions tab is never left active
      const tabInteract = document.getElementById('tab-interact');
      const tabSolA = document.getElementById('tab-soluteA');
      if (tabInteract && tabInteract.classList.contains('active') && tabSolA) {
        tabSolA.click();
      }
      if (this.charts) {
        this.charts.profileScaleMode = 'auto';
        this.charts.fluxPlotMode = 'conc';
      }
      const metricsCard = document.querySelector('.metrics-card');
      const btnExpand = document.getElementById('btn-toggle-all-metrics');
      if (metricsCard) metricsCard.classList.remove('show-all-metrics');
      if (btnExpand) {
        btnExpand.setAttribute('aria-expanded', 'false');
        btnExpand.textContent = this.t('basic_show_all_metrics');
      }
    }

    this.updateScenarioHint();
    this.updateMetricsUI();
    if (notify) this.notifyChange();
  }

  syncRegimeUI() {
    const regimeMode = this.physics.params.regime;
    document.documentElement.setAttribute('data-regime', regimeMode);
    document.documentElement.setAttribute('data-ionization', this.physics.params.ionizationEnabled ? 'on' : 'off');

    const btnDilute = document.getElementById('btn-regime-dilute');
    const btnCryst = document.getElementById('btn-regime-cryst');
    if (btnDilute) {
      const isDil = regimeMode === 'infinite_dilution';
      btnDilute.classList.toggle('active', isDil);
      btnDilute.setAttribute('aria-pressed', String(isDil));
    }
    if (btnCryst) {
      const isCr = regimeMode === 'crystallization';
      btnCryst.classList.toggle('active', isCr);
      btnCryst.setAttribute('aria-pressed', String(isCr));
    }
  }

  updateScenarioHint() {
    const scenario = LAB_SCENARIOS[this.physics.currentScenario] || LAB_SCENARIOS.default;
    const el = document.getElementById('scenario-hint-text');
    if (el) el.textContent = this.t(scenario.hintKey || 'hint_default');

    const basicExplain = document.getElementById('basic-explain-text');
    if (basicExplain) basicExplain.textContent = this.t(scenario.basicExplainKey || 'basic_explain_default');

    const basicWatch = document.getElementById('basic-watch-text');
    if (basicWatch) basicWatch.textContent = this.t(scenario.watchTrendKey || 'watch_trend_default');

    document.querySelectorAll('.btn-basic-scenario').forEach((btn) => {
      const isActive = btn.dataset.basicScenario === this.physics.currentScenario;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
  }

  refreshLanguage() {
    this.setUiMode(this.uiMode, false);
    this.syncSlidersFromPhysics();
    this.updateScenarioHint();
    this.updateMetricsUI();
    this.syncBasicSpeedButton();
    const metricsCard = document.querySelector('.metrics-card');
    const btnExpand = document.getElementById('btn-toggle-all-metrics');
    if (btnExpand && metricsCard) {
      const expanded = metricsCard.classList.contains('show-all-metrics');
      btnExpand.textContent = this.t(expanded ? 'basic_hide_extra_metrics' : 'basic_show_all_metrics');
    }
    this.render.updateLegend();
  }

  syncBasicSpeedButton() {
    const btn = document.getElementById('btn-basic-speed');
    if (!btn) return;
    btn.classList.toggle('active', this.basicSpeedFast);
    btn.setAttribute('aria-pressed', String(this.basicSpeedFast));
    btn.textContent = this.t(this.basicSpeedFast ? 'basic_speed_10x' : 'basic_speed_1x');
  }

  applyScenarioAndSync(scenarioId) {
    this.physics.applyScenario(scenarioId);
    const presetSelect = document.getElementById('preset-select');
    if (presetSelect) presetSelect.value = scenarioId;
    this.basicBaseRate = this.physics.params.speedMultiplier || 1e-4;
    this.basicSpeedFast = false;
    this.syncBasicSpeedButton();
    this.syncRegimeUI();
    this.syncSlidersFromPhysics();
    this.syncSpeedUI(this.physics.params.speedMultiplier);
    this.updateScenarioHint();
    this.render.updateLegend();
    this.notifyChange();
  }

  initEventListeners() {
    // 0. Basic vs Classroom vs Expert Mode Toggle
    const btnModeBasic = document.getElementById('btn-mode-basic');
    const btnModeClassroom = document.getElementById('btn-mode-classroom');
    const btnModeExpert = document.getElementById('btn-mode-expert');
    const btnBasicToClassroom = document.getElementById('btn-basic-to-classroom');
    if (btnModeBasic) btnModeBasic.addEventListener('click', () => this.setUiMode('basic'));
    if (btnModeClassroom) btnModeClassroom.addEventListener('click', () => this.setUiMode('classroom'));
    if (btnModeExpert) btnModeExpert.addEventListener('click', () => this.setUiMode('expert'));
    if (btnBasicToClassroom) btnBasicToClassroom.addEventListener('click', () => this.setUiMode('classroom'));

    // 0a. Basic Mode Quick Examples, Speed Toggle & Expandable Metrics
    document.querySelectorAll('.btn-basic-scenario').forEach((btn) => {
      btn.addEventListener('click', () => {
        const scId = btn.dataset.basicScenario;
        if (scId) this.applyScenarioAndSync(scId);
      });
    });

    const btnBasicSpeed = document.getElementById('btn-basic-speed');
    if (btnBasicSpeed) {
      btnBasicSpeed.addEventListener('click', () => {
        this.basicSpeedFast = !this.basicSpeedFast;
        const target = this.basicSpeedFast
          ? Math.min(SPEED_RANGE.max, this.basicBaseRate * 10)
          : this.basicBaseRate;
        this.syncSpeedUI(target);
        this.syncBasicSpeedButton();
      });
    }

    const btnExpandMetrics = document.getElementById('btn-toggle-all-metrics');
    if (btnExpandMetrics) {
      btnExpandMetrics.addEventListener('click', () => {
        const card = document.querySelector('.metrics-card');
        if (!card) return;
        const expanded = card.classList.toggle('show-all-metrics');
        btnExpandMetrics.setAttribute('aria-expanded', String(expanded));
        btnExpandMetrics.textContent = this.t(expanded ? 'basic_hide_extra_metrics' : 'basic_show_all_metrics');
      });
    }

    // 0b. Language Toggle (EN / CZ)
    const btnLangEn = document.getElementById('btn-lang-en');
    const btnLangCz = document.getElementById('btn-lang-cz');
    const syncLangButtons = (lang) => {
      if (btnLangEn) {
        btnLangEn.classList.toggle('active', lang === 'en');
        btnLangEn.setAttribute('aria-pressed', String(lang === 'en'));
      }
      if (btnLangCz) {
        btnLangCz.classList.toggle('active', lang === 'cz');
        btnLangCz.setAttribute('aria-pressed', String(lang === 'cz'));
      }
    };
    syncLangButtons(this.i18n.lang);
    if (btnLangEn) btnLangEn.addEventListener('click', () => { this.i18n.setLanguage('en'); syncLangButtons('en'); });
    if (btnLangCz) btnLangCz.addEventListener('click', () => { this.i18n.setLanguage('cz'); syncLangButtons('cz'); });

    // 1. Physical Regime Switch (Infinite Dilution vs Crystallization)
    const btnRegimeDilute = document.getElementById('btn-regime-dilute');
    const btnRegimeCryst = document.getElementById('btn-regime-cryst');

    const setRegime = (regimeMode) => {
      this.physics.params.regime = regimeMode;
      this.syncRegimeUI();
      this.physics.applyCrystallizationKinetics(0);
      this.physics.rebuildDiffusionMap();
      this.render.updateLegend();
      this.notifyChange();
    };

    if (btnRegimeDilute) btnRegimeDilute.addEventListener('click', () => setRegime('infinite_dilution'));
    if (btnRegimeCryst) btnRegimeCryst.addEventListener('click', () => setRegime('crystallization'));

    // 2. Deterministic Lab Scenario / Preset Selector
    const presetSelect = document.getElementById('preset-select');
    if (presetSelect) {
      presetSelect.addEventListener('change', (e) => {
        this.applyScenarioAndSync(e.target.value);
      });
    }

    // Reset button (restarts t=0 and fields while keeping current user slider parameters)
    const btnReset = document.getElementById('btn-reset');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.physics.resetFields();
        this.notifyChange();
      });
    }

    // Export CSV Popover Menu (Two clean, valid single-schema CSV exports)
    const btnExportCsv = document.getElementById('btn-export-csv');
    const exportMenu = document.getElementById('export-menu');
    const btnExportProfile = document.getElementById('btn-export-profile');
    const btnExportSeries = document.getElementById('btn-export-timeseries');

    if (btnExportCsv && exportMenu) {
      btnExportCsv.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = !exportMenu.classList.contains('hidden');
        exportMenu.classList.toggle('hidden', isOpen);
        btnExportCsv.setAttribute('aria-expanded', String(!isOpen));
      });
      document.addEventListener('click', (e) => {
        if (!exportMenu.contains(e.target) && e.target !== btnExportCsv) {
          exportMenu.classList.add('hidden');
          btnExportCsv.setAttribute('aria-expanded', 'false');
        }
      });
    }
    if (btnExportProfile) {
      btnExportProfile.addEventListener('click', () => {
        this.exportProfileCSV();
        if (exportMenu) exportMenu.classList.add('hidden');
      });
    }
    if (btnExportSeries) {
      btnExportSeries.addEventListener('click', () => {
        this.exportTimeSeriesCSV();
        if (exportMenu) exportMenu.classList.add('hidden');
      });
    }

    // 3. Orthogonal View Mode Toggle (Heatmap vs Bilayer Micro)
    const btnMacro = document.getElementById('mode-macro');
    const btnMicro = document.getElementById('mode-micro');
    const chkParticles = document.getElementById('chk-particles');

    const setViewMode = (mode) => {
      this.render.viewMode = mode;
      if (btnMacro) {
        btnMacro.classList.toggle('active', mode === 'macro');
        btnMacro.setAttribute('aria-pressed', String(mode === 'macro'));
      }
      if (btnMicro) {
        btnMicro.classList.toggle('active', mode === 'micro');
        btnMicro.setAttribute('aria-pressed', String(mode === 'micro'));
      }
      if (mode === 'micro' && !this.render.showParticles) {
        this.render.showParticles = true;
        if (chkParticles) chkParticles.checked = true;
      }
      this.notifyChange();
    };

    if (btnMacro) btnMacro.addEventListener('click', () => setViewMode('macro'));
    if (btnMicro) btnMicro.addEventListener('click', () => setViewMode('micro'));

    // 4. Orthogonal Solute Display Toggle (Both, Solute A, Solute B)
    const btnViewBoth = document.getElementById('btn-view-both');
    const btnViewA = document.getElementById('btn-view-soluteA');
    const btnViewB = document.getElementById('btn-view-soluteB');

    const setSoluteView = (viewMode) => {
      this.physics.viewSolute = viewMode;
      [
        [btnViewBoth, 'both'],
        [btnViewA, 'A'],
        [btnViewB, 'B']
      ].forEach(([btn, key]) => {
        if (!btn) return;
        const active = viewMode === key;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      this.render.updateLegend();
      this.notifyChange();
    };

    if (btnViewBoth) btnViewBoth.addEventListener('click', () => setSoluteView('both'));
    if (btnViewA) btnViewA.addEventListener('click', () => setSoluteView('A'));
    if (btnViewB) btnViewB.addEventListener('click', () => setSoluteView('B'));

    // 5. Solute Parameter Tabs (ARIA tablist)
    const tabA = document.getElementById('tab-soluteA');
    const tabB = document.getElementById('tab-soluteB');
    const tabInteract = document.getElementById('tab-interact');

    const panelA = document.getElementById('panel-soluteA');
    const panelB = document.getElementById('panel-soluteB');
    const panelInteract = document.getElementById('panel-interact');

    const switchSoluteTab = (targetTab) => {
      const pairs = [
        [tabA, panelA, 'soluteA'],
        [tabB, panelB, 'soluteB'],
        [tabInteract, panelInteract, 'interact']
      ];
      for (const [tab, panel, key] of pairs) {
        const isTarget = key === targetTab;
        if (tab) {
          tab.classList.toggle('active', isTarget);
          tab.setAttribute('aria-selected', String(isTarget));
        }
        if (panel) panel.classList.toggle('hidden', !isTarget);
      }
    };

    if (tabA) tabA.addEventListener('click', () => switchSoluteTab('soluteA'));
    if (tabB) tabB.addEventListener('click', () => switchSoluteTab('soluteB'));
    if (tabInteract) tabInteract.addEventListener('click', () => switchSoluteTab('interact'));

    // 6. Solute Preset Selectors
    const applySolutePreset = (soluteKey, presetKey) => {
      const presetObj = SOLUTE_PRESETS[presetKey] || (soluteKey === 'A' ? SOLUTE_PRESETS.ibuprofen : SOLUTE_PRESETS.caffeine);
      const spec = (soluteKey === 'A') ? this.physics.params.soluteA : this.physics.params.soluteB;
      Object.assign(spec, presetObj, { manualRadiusOverride: false });
      spec.radiusNm = this.physics.computeHydrodynamicRadius(spec);

      this.physics.rebuildDiffusionMap();
      this.physics.updatePotentialFromConcentration();
      this.syncSlidersFromPhysics();
      this.render.updateLegend();
      this.notifyChange();
    };

    const selA = document.getElementById('select-soluteA-type');
    if (selA) selA.addEventListener('change', (e) => applySolutePreset('A', e.target.value));

    const selB = document.getElementById('select-soluteB-type');
    if (selB) selB.addEventListener('change', (e) => applySolutePreset('B', e.target.value));

    // Helper for binding a solute's controls (avoids A/B duplication)
    const bindSoluteControls = (key) => {
      const spec = () => (key === 'A' ? this.physics.params.soluteA : this.physics.params.soluteB);
      const pfx = `solute${key}`;

      this.bindSlider(`slider-${pfx}-conc`, `val-${pfx}-conc`, (v) => {
        spec().initialConc = parseFloat(v);
        this.physics.resetFields();
        this.render.updateLegend();
      }, (v) => `${parseFloat(v).toFixed(1)} mM`);

      this.bindSlider(`slider-${pfx}-sat`, `val-${pfx}-sat`, (v) => {
        spec().solubilityLimit = parseFloat(v);
        this.syncSlidersFromPhysics();
        this.render.updateLegend();
      }, (v) => `${parseFloat(v).toFixed(2)} mM`);

      this.bindSlider(`slider-${pfx}-crystrate`, `val-${pfx}-crystrate`, (v) => {
        spec().crystRate = parseFloat(v);
      }, (v) => `${parseFloat(v).toFixed(1)} ms⁻¹`);

      this.bindSlider(`slider-${pfx}-fouling`, `val-${pfx}-fouling`, (v) => {
        spec().foulingFactor = parseFloat(v);
        this.physics.rebuildDiffusionMap();
      });

      this.bindSlider(`slider-${pfx}-partition`, `val-${pfx}-partition`, (v) => {
        const logK = parseFloat(v);
        spec().partitionK = Math.pow(10, logK);
        this.physics.rebuildDiffusionMap();
        this.physics.updatePotentialFromConcentration();
        this.syncSlidersFromPhysics();
        this.render.updateLegend();
      }, (v) => `${parseFloat(v) >= 0 ? '+' : ''}${parseFloat(v).toFixed(2)}`);

      // Ionization type & pKa / pKa2 controls
      const selIon = document.getElementById(`select-${pfx}-iontype`);
      if (selIon) {
        selIon.addEventListener('change', (e) => {
          const s = spec();
          s.ionType = e.target.value;
          if (s.ionType === 'zwitterion' && (s.pKa2 === undefined || s.pKa2 <= s.pKa + 0.5)) {
            s.pKa = Math.min(s.pKa, 4.0);
            s.pKa2 = Math.max(s.pKa + 3.0, 8.0);
          }
          this.physics.rebuildDiffusionMap();
          this.physics.updatePotentialFromConcentration();
          this.syncSlidersFromPhysics();
          this.render.updateLegend();
          this.notifyChange();
        });
      }

      this.bindSlider(`slider-${pfx}-pka`, `val-${pfx}-pka`, (v) => {
        const s = spec();
        s.pKa = parseFloat(v);
        if (s.ionType === 'zwitterion' && s.pKa2 < s.pKa + 0.5) {
          s.pKa2 = Math.min(13.0, s.pKa + 0.5);
        }
        this.physics.rebuildDiffusionMap();
        this.physics.updatePotentialFromConcentration();
        this.syncSlidersFromPhysics();
        this.render.updateLegend();
      }, (v) => `pKa ${parseFloat(v).toFixed(2)}`);

      this.bindSlider(`slider-${pfx}-pka2`, `val-${pfx}-pka2`, (v) => {
        const s = spec();
        s.pKa2 = parseFloat(v);
        if (s.pKa2 < s.pKa + 0.5) {
          s.pKa = Math.max(1.0, s.pKa2 - 0.5);
        }
        this.physics.rebuildDiffusionMap();
        this.physics.updatePotentialFromConcentration();
        this.syncSlidersFromPhysics();
        this.render.updateLegend();
      }, (v) => `${parseFloat(v).toFixed(2)}`);

      this.bindSlider(`slider-${pfx}-radius`, `val-${pfx}-radius`, (v) => {
        spec().radiusNm = parseFloat(v);
        spec().manualRadiusOverride = true;
        this.physics.rebuildDiffusionMap();
        this.syncManualRadiusBadges();
      }, (v) => `${parseFloat(v).toFixed(2)} nm`);

      const manualBadge = document.getElementById(`badge-manual-${key}`);
      if (manualBadge) {
        manualBadge.addEventListener('click', () => {
          spec().manualRadiusOverride = false;
          spec().radiusNm = this.physics.computeHydrodynamicRadius(spec());
          this.physics.rebuildDiffusionMap();
          this.syncSlidersFromPhysics();
          this.notifyChange();
        });
      }

      const selShape = document.getElementById(`select-${pfx}-shape`);
      if (selShape) {
        selShape.addEventListener('change', (e) => {
          const s = spec();
          s.soluteShape = e.target.value;
          if (s.soluteShape === 'sphere') s.aspectRatio = 1.0;
          else if (s.aspectRatio < 1.2) s.aspectRatio = 2.0;
          s.manualRadiusOverride = false;
          s.radiusNm = this.physics.computeHydrodynamicRadius(s);
          this.physics.rebuildDiffusionMap();
          this.syncSlidersFromPhysics();
          this.notifyChange();
        });
      }

      this.bindSlider(`slider-${pfx}-aspect`, `val-${pfx}-aspect`, (v) => {
        const s = spec();
        s.aspectRatio = parseFloat(v);
        if (s.aspectRatio > 1.05 && s.soluteShape === 'sphere') {
          s.soluteShape = 'disc';
          if (selShape) selShape.value = 'disc';
        }
        s.manualRadiusOverride = false;
        s.radiusNm = this.physics.computeHydrodynamicRadius(s);
        this.physics.rebuildDiffusionMap();
        this.syncSlidersFromPhysics();
      }, (v) => `${this.formatShapeLabel(spec().soluteShape)} (p=${parseFloat(v).toFixed(1)})`);

      this.bindSlider(`slider-${pfx}-hydration`, `val-${pfx}-hydration`, (v) => {
        const s = spec();
        s.hydration = parseFloat(v);
        s.manualRadiusOverride = false;
        s.radiusNm = this.physics.computeHydrodynamicRadius(s);
        this.physics.rebuildDiffusionMap();
        this.syncSlidersFromPhysics();
      });

      this.bindSlider(`slider-${pfx}-affinity`, `val-${pfx}-affinity`, (v) => {
        spec().membraneAffinity = parseFloat(v);
        this.physics.rebuildDiffusionMap();
      });
    };

    bindSoluteControls('A');
    bindSoluteControls('B');

    // Cross-Solute Interaction Slider
    this.bindSlider('slider-interact-AB', 'val-interact-AB', (v) => {
      this.physics.params.interactAB = parseFloat(v);
      this.physics.rebuildDiffusionMap();
    }, (v) => this.formatChiLabel(parseFloat(v)));

    // 6b. Aqueous pH & Henderson–Hasselbalch Ionization Controls
    const onPHChange = () => {
      this.physics.rebuildDiffusionMap();
      this.physics.updatePotentialFromConcentration();
      this.syncSlidersFromPhysics();
      this.render.updateLegend();
      this.notifyChange();
    };

    const chkIon = document.getElementById('chk-ionization');
    if (chkIon) {
      chkIon.addEventListener('change', (e) => {
        this.physics.params.ionizationEnabled = e.target.checked;
        this.syncRegimeUI();
        onPHChange();
      });
    }

    const chkPhLink = document.getElementById('chk-ph-link');
    if (chkPhLink) {
      chkPhLink.addEventListener('change', (e) => {
        this.physics.params.pHLinked = e.target.checked;
        if (e.target.checked) {
          this.physics.params.pHReceiver = this.physics.params.pHDonor;
        }
        onPHChange();
      });
    }

    this.bindSlider('slider-ph-donor', 'val-ph-donor', (v) => {
      const ph = parseFloat(v);
      this.physics.params.pHDonor = ph;
      if (this.physics.params.pHLinked) {
        this.physics.params.pHReceiver = ph;
      }
      this.physics.rebuildDiffusionMap();
      this.physics.updatePotentialFromConcentration();
      this.syncSlidersFromPhysics();
      this.render.updateLegend();
    }, (v) => parseFloat(v).toFixed(1));

    this.bindSlider('slider-ph-receiver', 'val-ph-receiver', (v) => {
      const ph = parseFloat(v);
      this.physics.params.pHReceiver = ph;
      if (Math.abs(ph - this.physics.params.pHDonor) > 0.05) {
        this.physics.params.pHLinked = false;
      }
      this.physics.rebuildDiffusionMap();
      this.physics.updatePotentialFromConcentration();
      this.syncSlidersFromPhysics();
      this.render.updateLegend();
    }, (v) => parseFloat(v).toFixed(1));

    document.querySelectorAll('.btn-ph-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = PH_PRESETS[btn.dataset.phPreset];
        if (!preset) return;
        this.physics.params.ionizationEnabled = true;
        this.physics.params.pHDonor = preset.pHDonor;
        this.physics.params.pHReceiver = preset.pHReceiver;
        this.physics.params.pHLinked = preset.pHLinked;
        this.syncRegimeUI();
        onPHChange();
      });
    });

    // 7. Lipid Membrane Composition Presets
    const selLipid = document.getElementById('select-lipid-preset');
    if (selLipid) {
      selLipid.addEventListener('change', (e) => {
        const key = e.target.value;
        const lp = LIPID_PRESETS[key] || LIPID_PRESETS.popc;
        this.physics.params.lipidPreset = key;
        this.physics.params.order = lp.order;
        this.physics.params.fluidity = lp.fluidity;
        this.physics.params.thicknessNm = lp.thicknessNm;
        this.physics.params.tempC = lp.tempC;

        this.physics.updateMembraneGeometry();
        this.physics.rebuildDiffusionMap();
        this.physics.updatePotentialFromConcentration();
        this.syncSlidersFromPhysics();
        this.notifyChange();
      });
    }

    this.bindSlider('slider-temp', 'val-temp', (val) => {
      this.physics.params.tempC = parseFloat(val);
      this.physics.rebuildDiffusionMap();
    }, (val) => `${parseFloat(val).toFixed(1)} °C`);

    this.bindSlider('slider-order', 'val-order', (val) => {
      this.physics.params.order = parseFloat(val);
      this.physics.rebuildDiffusionMap();
    });

    this.bindSlider('slider-fluidity', 'val-fluidity', (val) => {
      this.physics.params.fluidity = parseFloat(val);
      this.physics.rebuildDiffusionMap();
    });

    this.bindSlider('slider-thickness', 'val-thickness', (val) => {
      this.physics.params.thicknessNm = parseFloat(val);
      this.physics.updateMembraneGeometry();
      this.physics.rebuildDiffusionMap();
      this.physics.updatePotentialFromConcentration();
    }, (val) => `${parseFloat(val).toFixed(1)} nm`);

    const chkChannel = document.getElementById('chk-channel');
    if (chkChannel) {
      chkChannel.addEventListener('change', (e) => {
        this.physics.params.hasChannel = e.target.checked;
        this.physics.rebuildDiffusionMap();
        this.physics.updatePotentialFromConcentration();
        this.notifyChange();
      });
    }

    // 8. Paint Tool Selection & PointerEvent Canvas Painting (Mouse + Touch + Stylus)
    const toolButtons = document.querySelectorAll('.btn-tool');
    toolButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        toolButtons.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        this.activePaintTool = btn.dataset.tool;
      });
    });

    const selectPaintTarget = document.getElementById('select-paint-target');
    if (selectPaintTarget) {
      selectPaintTarget.addEventListener('change', (e) => {
        this.paintTarget = e.target.value;
      });
    }

    const canvas = this.render.canvas;
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      this.isPointerDown = true;
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      }
      this.handleCanvasPaint(e);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (this.isPointerDown) {
        this.handleCanvasPaint(e);
      }
    });

    const stopPaint = () => { this.isPointerDown = false; };
    canvas.addEventListener('pointerup', stopPaint);
    canvas.addEventListener('pointercancel', stopPaint);
    window.addEventListener('pointerup', stopPaint);

    // 9. Simulation Rate Controls (logarithmic 10 µs/s .. 100 ms/s physical bilayer clock)
    const speedSlider = document.getElementById('sim-speed');
    if (speedSlider) {
      speedSlider.addEventListener('input', (e) => {
        const sliderVal = parseFloat(e.target.value);
        const ratio = SPEED_RANGE.max / SPEED_RANGE.min;
        const rate = SPEED_RANGE.min * Math.pow(ratio, (sliderVal - 1) / 99.0);
        this.syncSpeedUI(rate);
      });
    }

    document.querySelectorAll('.btn-speed-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetRate = parseFloat(btn.dataset.rate);
        this.syncSpeedUI(targetRate);
      });
    });

    // 10. Visual Layer Toggles
    const chkIsolines = document.getElementById('chk-isolines');
    if (chkIsolines) {
      chkIsolines.checked = this.render.showIsolines;
      chkIsolines.addEventListener('change', (e) => {
        this.render.showIsolines = e.target.checked;
        this.notifyChange();
      });
    }

    if (chkParticles) {
      chkParticles.checked = this.render.showParticles;
      chkParticles.addEventListener('change', (e) => {
        this.render.showParticles = e.target.checked;
        this.notifyChange();
      });
    }

    // 11. Chart Toggles
    const btnToggleQuantity = document.getElementById('btn-toggle-profile-quantity');
    if (btnToggleQuantity) {
      btnToggleQuantity.addEventListener('click', () => {
        this.charts.profileQuantity = this.charts.profileQuantity === 'C' ? 'u' : 'C';
        const isU = this.charts.profileQuantity === 'u';
        btnToggleQuantity.classList.toggle('active', isU);
        btnToggleQuantity.setAttribute('aria-pressed', String(isU));
        this.charts.update();
        this.updateFocusHighlighting(this.physics.getCalculatedMetrics());
      });
    }

    const btnToggleScale = document.getElementById('btn-toggle-profile-scale');
    if (btnToggleScale) {
      btnToggleScale.addEventListener('click', () => {
        this.charts.profileScaleMode = this.charts.profileScaleMode === 'auto' ? 'log' : 'auto';
        const isLog = this.charts.profileScaleMode === 'log';
        btnToggleScale.classList.toggle('active', isLog);
        btnToggleScale.setAttribute('aria-pressed', String(isLog));
        this.charts.update();
      });
    }

    const btnToggleAnalytical = document.getElementById('btn-toggle-analytical');
    if (btnToggleAnalytical) {
      btnToggleAnalytical.addEventListener('click', () => {
        this.charts.showAnalyticalRef = !this.charts.showAnalyticalRef;
        const active = this.charts.showAnalyticalRef;
        btnToggleAnalytical.classList.toggle('active', active);
        btnToggleAnalytical.setAttribute('aria-pressed', String(active));
        this.charts.update();
      });
    }

    const btnToggleFluxMode = document.getElementById('btn-toggle-flux-mode');
    if (btnToggleFluxMode) {
      btnToggleFluxMode.addEventListener('click', () => {
        this.charts.fluxPlotMode = this.charts.fluxPlotMode === 'conc' ? 'flux' : 'conc';
        const isFlux = this.charts.fluxPlotMode === 'flux';
        btnToggleFluxMode.classList.toggle('active', isFlux);
        btnToggleFluxMode.setAttribute('aria-pressed', String(isFlux));
        this.charts.update();
      });
    }

    // 12. Contextual (i) Help Modal
    this.initHelpModal();
  }

  initHelpModal() {
    const backdrop = document.getElementById('info-modal-backdrop');
    const btnClose = document.getElementById('info-modal-close');
    const titleEl = document.getElementById('info-modal-title-text');
    const bodyEl = document.getElementById('info-modal-body-text');
    const impactEl = document.getElementById('info-modal-impact-text');

    if (!backdrop) return;

    const closeModal = () => {
      backdrop.classList.add('hidden');
    };

    const openModal = (topicId) => {
      const topic = this.i18n.getHelpTopic(topicId);
      if (!topic) return;
      if (titleEl) titleEl.textContent = topic.title;
      if (bodyEl) bodyEl.textContent = topic.body;
      if (impactEl) impactEl.textContent = topic.impact;
      backdrop.classList.remove('hidden');
      if (btnClose) btnClose.focus();
    };

    document.querySelectorAll('.info-btn[data-help]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openModal(btn.getAttribute('data-help'));
      });
    });

    if (btnClose) btnClose.addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    this.closeHelpModal = closeModal;
  }

  syncSpeedUI(rateSecPerSec) {
    const clampedRate = Math.max(SPEED_RANGE.min, Math.min(SPEED_RANGE.max, rateSecPerSec));
    this.physics.params.speedMultiplier = clampedRate;
    const speedSlider = document.getElementById('sim-speed');
    const speedValDisplay = document.getElementById('speed-val');

    if (speedSlider) {
      const ratio = SPEED_RANGE.max / SPEED_RANGE.min;
      const sliderVal = 1.0 + 99.0 * (Math.log(clampedRate / SPEED_RANGE.min) / Math.log(ratio));
      speedSlider.value = sliderVal;
    }

    let displayStr;
    if (clampedRate < 1e-3) {
      const us = clampedRate * 1e6;
      displayStr = `${us >= 100 ? us.toFixed(0) : us.toFixed(0)} µs/s`;
    } else if (clampedRate < 1.0) {
      const ms = clampedRate * 1e3;
      const nearInt = Math.abs(ms - Math.round(ms)) < 0.05;
      displayStr = `${nearInt ? Math.round(ms) : ms.toFixed(1)} ms/s`;
    } else {
      displayStr = `${clampedRate.toFixed(2)} s/s`;
    }
    if (speedValDisplay) speedValDisplay.textContent = displayStr;

    document.querySelectorAll('.btn-speed-preset').forEach((btn) => {
      const btnRate = parseFloat(btn.dataset.rate);
      const active = btnRate > 0 && Math.abs(Math.log10(btnRate / clampedRate)) < 0.04;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  formatShapeLabel(shape) {
    if (shape === 'disc') return this.i18n.lang === 'cz' ? 'Disk' : 'Disc';
    if (shape === 'rod') return this.i18n.lang === 'cz' ? 'Tyčinka' : 'Rod';
    return this.i18n.lang === 'cz' ? 'Koule' : 'Sphere';
  }

  formatChiLabel(val) {
    if (val < -0.05) return `${val.toFixed(2)} (${this.t('chi_badge_attract')})`;
    if (val > 0.05) return `${val.toFixed(2)} (${this.t('chi_badge_crowd')})`;
    return `0.00 (${this.t('chi_badge_indep')})`;
  }

  bindSlider(sliderId, badgeId, onChange, formatFn = (val) => parseFloat(val).toFixed(2)) {
    const slider = document.getElementById(sliderId);
    const badge = document.getElementById(badgeId);

    if (slider) {
      slider.addEventListener('input', (e) => {
        const val = e.target.value;
        if (badge) badge.textContent = formatFn(val);
        onChange(val);
        this.notifyChange();
      });
    }
  }

  handleCanvasPaint(e) {
    const rect = this.render.canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const scaleX = this.physics.nx / rect.width;
    const scaleY = this.physics.ny / rect.height;

    const gridX = Math.floor(clickX * scaleX);
    const gridY = Math.floor(clickY * scaleY);

    let soluteTarget = this.paintTarget || 'both';
    if (this.physics.viewSolute === 'A' && soluteTarget === 'both') soluteTarget = 'A';
    if (this.physics.viewSolute === 'B' && soluteTarget === 'both') soluteTarget = 'B';

    this.physics.paintSolute(gridX, gridY, 4, this.activePaintTool, soluteTarget);
    this.notifyChange();
  }

  downloadCSV(filename, content) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  exportProfileCSV() {
    const p = this.physics;
    const nx = p.nx;
    const cA = p.getProfile1D('A');
    const uA = p.getPotentialProfile1D('A');
    const pA = p.getPrecipProfile1D('A');
    const cB = p.getProfile1D('B');
    const uB = p.getPotentialProfile1D('B');
    const pB = p.getPrecipProfile1D('B');

    const rows = [
      'Grid_X,Position_nm,Region,C_free_A_mM,u_A_mM,C_precip_A_mM,C_free_B_mM,u_B_mM,C_precip_B_mM'
    ];
    const dxNm = p.dxCm * 1e7;
    for (let x = 0; x < nx; x++) {
      const region = (x < p.memStart) ? 'Donor' : (x < p.memEnd ? 'Membrane' : 'Receiver');
      const posNm = ((x + 0.5) * dxNm).toFixed(3);
      rows.push(`${x},${posNm},${region},${cA[x].toFixed(6)},${uA[x].toFixed(6)},${pA[x].toFixed(6)},${cB[x].toFixed(6)},${uB[x].toFixed(6)},${pB[x].toFixed(6)}`);
    }
    const tTag = p.time < 1e-3 ? `${Math.round(p.time * 1e6)}us` : `${(p.time * 1e3).toFixed(2)}ms`;
    this.downloadCSV(`permeability_profile_${p.params.regime}_t${tTag}.csv`, rows.join('\n') + '\n');
  }

  exportTimeSeriesCSV() {
    const p = this.physics;
    const rows = [
      'Time_s,Time_us,C_receiver_A_mM,Flux_J_A_mM_per_s,C_receiver_B_mM,Flux_J_B_mM_per_s'
    ];
    for (let i = 0; i < p.timeHistory.length; i++) {
      const t = p.timeHistory[i];
      const fh = p.fluxHistory[i];
      rows.push(`${t.toExponential(6)},${(t * 1e6).toFixed(3)},${(fh.concA || 0).toFixed(6)},${(fh.fluxA || 0).toExponential(5)},${(fh.concB || 0).toFixed(6)},${(fh.fluxB || 0).toExponential(5)}`);
    }
    const tTag = p.time < 1e-3 ? `${Math.round(p.time * 1e6)}us` : `${(p.time * 1e3).toFixed(2)}ms`;
    this.downloadCSV(`permeability_timeseries_${p.params.regime}_t${tTag}.csv`, rows.join('\n') + '\n');
  }

  syncManualRadiusBadges() {
    const bA = document.getElementById('badge-manual-A');
    const bB = document.getElementById('badge-manual-B');
    if (bA) bA.classList.toggle('hidden', !this.physics.params.soluteA.manualRadiusOverride);
    if (bB) bB.classList.toggle('hidden', !this.physics.params.soluteB.manualRadiusOverride);
  }

  syncSlidersFromPhysics() {
    const p = this.physics.params;
    const sA = p.soluteA;
    const sB = p.soluteB;

    const setVal = (id, badgeId, val, formatted) => {
      const slider = document.getElementById(id);
      const badge = document.getElementById(badgeId);
      if (slider) slider.value = val;
      if (badge) badge.textContent = formatted;
    };

    const syncOne = (key, s) => {
      const pfx = `solute${key}`;
      const rh = this.physics.computeHydrodynamicRadius(s);
      const mwBadge = document.getElementById(`val-${pfx}-mw`);
      if (mwBadge) mwBadge.textContent = `${s.mwDa || 200} Da`;

      const selType = document.getElementById(`select-${pfx}-type`);
      if (selType && s.presetKey) selType.value = s.presetKey;

      const ion = this.physics.getSoluteIonizationState(s);
      const selIon = document.getElementById(`select-${pfx}-iontype`);
      if (selIon) selIon.value = s.ionType || 'neutral';

      const pkaSlider = document.getElementById(`slider-${pfx}-pka`);
      const pkaBadge = document.getElementById(`val-${pfx}-pka`);
      const rowPka2 = document.getElementById(`row-${pfx}-pka2`);
      const isNeut = (s.ionType || 'neutral') === 'neutral';
      const isZwit = s.ionType === 'zwitterion';
      if (pkaSlider) {
        pkaSlider.value = s.pKa !== undefined ? s.pKa : 7.0;
        pkaSlider.disabled = isNeut;
        pkaSlider.style.opacity = isNeut ? '0.4' : '1';
      }
      if (pkaBadge) {
        if (isNeut) pkaBadge.textContent = this.i18n.lang === 'cz' ? 'Neutrální' : 'Neutral';
        else if (isZwit) pkaBadge.textContent = `pKa₁ ${(s.pKa ?? 2.9).toFixed(2)}`;
        else pkaBadge.textContent = `pKa ${(s.pKa ?? 7.0).toFixed(2)}`;
      }
      if (rowPka2) rowPka2.classList.toggle('hidden', !isZwit);
      setVal(`slider-${pfx}-pka2`, `val-${pfx}-pka2`, s.pKa2 !== undefined ? s.pKa2 : 9.0, (s.pKa2 !== undefined ? s.pKa2 : 9.0).toFixed(2));

      setVal(`slider-${pfx}-conc`, `val-${pfx}-conc`, s.initialConc, `${s.initialConc.toFixed(1)} mM`);
      const s0Val = s.solubilityLimit !== undefined ? s.solubilityLimit : 1.0;
      const satBadgeTxt = (ion.enabled && ion.ionType !== 'neutral' && ion.satDonor > s0Val * 1.05)
        ? `S₀=${s0Val.toFixed(2)} → ${ion.satDonor >= 10 ? ion.satDonor.toFixed(1) : ion.satDonor.toFixed(2)} mM`
        : `${s0Val.toFixed(2)} mM`;
      setVal(`slider-${pfx}-sat`, `val-${pfx}-sat`, s0Val, satBadgeTxt);
      setVal(`slider-${pfx}-crystrate`, `val-${pfx}-crystrate`, s.crystRate !== undefined ? s.crystRate : 2.5, `${(s.crystRate !== undefined ? s.crystRate : 2.5).toFixed(1)} ms⁻¹`);
      setVal(`slider-${pfx}-fouling`, `val-${pfx}-fouling`, s.foulingFactor !== undefined ? s.foulingFactor : 0.6, (s.foulingFactor !== undefined ? s.foulingFactor : 0.6).toFixed(2));

      const logK = Math.max(-2.0, Math.min(4.0, Math.log10(Math.max(0.01, s.partitionK))));
      const dEffStr = ion.D_donor >= 100 ? ion.D_donor.toFixed(0) : (ion.D_donor >= 10 ? ion.D_donor.toFixed(1) : ion.D_donor.toFixed(2));
      const logKFormatted = `${logK >= 0 ? '+' : ''}${logK.toFixed(2)} (D=${dEffStr})`;
      setVal(`slider-${pfx}-partition`, `val-${pfx}-partition`, logK.toFixed(2), logKFormatted);
      setVal(`slider-${pfx}-radius`, `val-${pfx}-radius`, rh, `${rh.toFixed(2)} nm`);
      setVal(`slider-${pfx}-aspect`, `val-${pfx}-aspect`, s.aspectRatio || 1.0, `${this.formatShapeLabel(s.soluteShape)} (p=${(s.aspectRatio || 1.0).toFixed(1)})`);
      setVal(`slider-${pfx}-hydration`, `val-${pfx}-hydration`, s.hydration || 0, (s.hydration || 0).toFixed(2));
      setVal(`slider-${pfx}-affinity`, `val-${pfx}-affinity`, s.membraneAffinity || 0.5, (s.membraneAffinity || 0.5).toFixed(2));

      const selShape = document.getElementById(`select-${pfx}-shape`);
      if (selShape) selShape.value = s.soluteShape || 'sphere';
    };

    syncOne('A', sA);
    syncOne('B', sB);
    this.syncManualRadiusBadges();

    const chi = p.interactAB || 0;
    setVal('slider-interact-AB', 'val-interact-AB', chi, this.formatChiLabel(chi));

    const selLipid = document.getElementById('select-lipid-preset');
    if (selLipid && p.lipidPreset) selLipid.value = p.lipidPreset;

    setVal('slider-temp', 'val-temp', p.tempC || 37.0, `${(p.tempC || 37.0).toFixed(1)} °C`);
    setVal('slider-order', 'val-order', p.order, p.order.toFixed(2));
    setVal('slider-fluidity', 'val-fluidity', p.fluidity, p.fluidity.toFixed(2));
    setVal('slider-thickness', 'val-thickness', p.thicknessNm, `${p.thicknessNm.toFixed(1)} nm`);

    const chkIon = document.getElementById('chk-ionization');
    if (chkIon) chkIon.checked = Boolean(p.ionizationEnabled);
    const chkPhLink = document.getElementById('chk-ph-link');
    if (chkPhLink) chkPhLink.checked = Boolean(p.pHLinked);
    const phD = p.pHDonor !== undefined ? p.pHDonor : 7.4;
    const phR = p.pHReceiver !== undefined ? p.pHReceiver : 7.4;
    setVal('slider-ph-donor', 'val-ph-donor', phD, phD.toFixed(1));
    setVal('slider-ph-receiver', 'val-ph-receiver', phR, phR.toFixed(1));

    document.querySelectorAll('.btn-ph-preset').forEach((btn) => {
      const pr = PH_PRESETS[btn.dataset.phPreset];
      const match = pr && Math.abs(pr.pHDonor - phD) < 0.05 && Math.abs(pr.pHReceiver - phR) < 0.05;
      btn.classList.toggle('active', Boolean(match));
    });

    const chkChannel = document.getElementById('chk-channel');
    if (chkChannel) chkChannel.checked = p.hasChannel;
  }

  updateMetricsUI() {
    const metrics = this.physics.getCalculatedMetrics();
    const p = this.physics.params;

    const setElemText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setElemText('val-metrics-temp', metrics.tempC);
    setElemText('val-metrics-chi', metrics.interactAB);
    const phD = (p.pHDonor ?? 7.4).toFixed(1);
    const phR = (p.pHReceiver ?? 7.4).toFixed(1);
    const phHeader = !p.ionizationEnabled
      ? (this.i18n.lang === 'cz' ? 'bez ionizace' : 'no pH')
      : (phD === phR ? `pH ${phD}` : `pH ${phD}→${phR}`);
    setElemText('val-metrics-ph', phHeader);

    const anyAsym = metrics.soluteA.isAsymmetric || metrics.soluteB.isAsymmetric;
    const trapRow = document.getElementById('row-trap-ratio');
    if (trapRow) trapRow.classList.toggle('hidden', !anyAsym);

    const poreWarn = document.getElementById('pore-asym-warning');
    if (poreWarn) poreWarn.classList.toggle('hidden', !(p.hasChannel && anyAsym));

    // Solute A metrics
    setElemText('m-dwat-A', `${metrics.soluteA.dWaterCm2s} cm²/s`);
    setElemText('m-dmem-A', `${metrics.soluteA.dMemCm2s} cm²/s`);
    setElemText('m-P-A', `${metrics.soluteA.P_str} cm/s`);
    setElemText('m-logK-A', metrics.soluteA.logK_str);
    setElemText('m-logD-A', metrics.soluteA.logD_str);
    setElemText('m-f0-A', metrics.soluteA.isAsymmetric ? `${metrics.soluteA.f0DonorPct} → ${metrics.soluteA.f0RecPct}` : metrics.soluteA.f0DonorPct);
    setElemText('m-trap-A', metrics.soluteA.trapRatioStr);
    setElemText('m-logP-A', metrics.soluteA.logP_str);
    setElemText('m-sat-A', `${metrics.soluteA.solubilityLimit} mM`);
    setElemText('m-precip-A', `${metrics.soluteA.precipPct} %`);
    setElemText('m-lag-A', metrics.soluteA.lagTimePhys);

    // Solute B metrics
    setElemText('m-dwat-B', `${metrics.soluteB.dWaterCm2s} cm²/s`);
    setElemText('m-dmem-B', `${metrics.soluteB.dMemCm2s} cm²/s`);
    setElemText('m-P-B', `${metrics.soluteB.P_str} cm/s`);
    setElemText('m-logK-B', metrics.soluteB.logK_str);
    setElemText('m-logD-B', metrics.soluteB.logD_str);
    setElemText('m-f0-B', metrics.soluteB.isAsymmetric ? `${metrics.soluteB.f0DonorPct} → ${metrics.soluteB.f0RecPct}` : metrics.soluteB.f0DonorPct);
    setElemText('m-trap-B', metrics.soluteB.trapRatioStr);
    setElemText('m-logP-B', metrics.soluteB.logP_str);
    setElemText('m-sat-B', `${metrics.soluteB.solubilityLimit} mM`);
    setElemText('m-precip-B', `${metrics.soluteB.precipPct} %`);
    setElemText('m-lag-B', metrics.soluteB.lagTimePhys);

    this.updateFocusHighlighting(metrics);
  }

  updateFocusHighlighting(metrics) {
    const scenario = LAB_SCENARIOS[this.physics.currentScenario] || LAB_SCENARIOS.default;
    const p = this.physics.params;
    const focusSet = new Set(scenario.focusMetrics || ['peff', 'logd', 'lag']);

    const precipA = parseFloat(metrics.soluteA.precipPct) || 0;
    const precipB = parseFloat(metrics.soluteB.precipPct) || 0;
    const maxPrecip = Math.max(precipA, precipB);
    const anyAsym = metrics.soluteA.isAsymmetric || metrics.soluteB.isAsymmetric;

    if (p.regime === 'crystallization' && maxPrecip >= 2.0) focusSet.add('precip');
    if (anyAsym) focusSet.add('trap');

    document.querySelectorAll('.metrics-table tbody tr[data-metric-key]').forEach((row) => {
      const key = row.getAttribute('data-metric-key');
      row.classList.toggle('row-focus', focusSet.has(key));
    });

    // Live trend pill for Basic explainer card
    const trendPill = document.getElementById('basic-live-trend-pill');
    if (trendPill) {
      let trendText = '';
      if (p.hasChannel) {
        trendText = this.t('trend_pore_open');
      } else if (anyAsym) {
        const trapA = parseFloat(metrics.soluteA.trapRatioVal ?? metrics.soluteA.trapRatioStr) || 1;
        const trapB = parseFloat(metrics.soluteB.trapRatioVal ?? metrics.soluteB.trapRatioStr) || 1;
        if (trapA >= trapB && trapA > 1.5) {
          trendText = this.t('trend_ion_trap_active', { who: 'A', ratio: trapA >= 10 ? trapA.toFixed(0) : trapA.toFixed(1) });
        } else if (trapB > 1.5) {
          trendText = this.t('trend_ion_trap_active', { who: 'B', ratio: trapB >= 10 ? trapB.toFixed(0) : trapB.toFixed(1) });
        }
      } else if (p.regime === 'crystallization' && maxPrecip >= 5.0) {
        trendText = this.t('trend_cryst_active', { pct: maxPrecip.toFixed(0) });
      }
      if (!trendText) {
        const pA = Math.max(1e-18, metrics.soluteA.P_val || 0);
        const pB = Math.max(1e-18, metrics.soluteB.P_val || 0);
        const ratio = pA >= pB ? pA / pB : pB / pA;
        if (ratio >= 1.35) {
          const faster = pA >= pB ? 'A' : 'B';
          const slower = pA >= pB ? 'B' : 'A';
          const ratioStr = ratio >= 100 ? ratio.toFixed(0) : (ratio >= 10 ? ratio.toFixed(0) : ratio.toFixed(1));
          trendText = this.t('trend_faster_ratio', { faster, slower, ratio: ratioStr });
        } else {
          trendText = this.t('trend_similar_speed');
        }
      }
      trendPill.textContent = trendText;
    }

    // Concise chart header trend chips
    const profileChip = document.getElementById('profile-trend-chip');
    if (profileChip && this.charts) {
      if (this.charts.profileQuantity === 'u') {
        profileChip.textContent = this.t('chip_profile_u');
      } else if (p.regime === 'crystallization' && maxPrecip >= 5.0) {
        profileChip.textContent = this.t('chip_profile_cake');
      } else {
        profileChip.textContent = this.t('chip_profile_jump');
      }
    }

    const fluxChip = document.getElementById('flux-trend-chip');
    if (fluxChip) {
      if (p.hasChannel) {
        fluxChip.textContent = this.t('chip_flux_pore');
      } else if (anyAsym) {
        const trapA = parseFloat(metrics.soluteA.trapRatioVal ?? metrics.soluteA.trapRatioStr) || 1;
        const trapB = parseFloat(metrics.soluteB.trapRatioVal ?? metrics.soluteB.trapRatioStr) || 1;
        const maxTrap = Math.max(trapA, trapB);
        fluxChip.textContent = maxTrap > 1.5
          ? this.t('chip_flux_trap', { ratio: maxTrap >= 10 ? maxTrap.toFixed(0) : maxTrap.toFixed(1) })
          : this.t('chip_flux_lag', { lag: metrics.soluteA.lagTimePhys });
      } else {
        fluxChip.textContent = this.t('chip_flux_lag', { lag: metrics.soluteA.lagTimePhys });
      }
    }
  }
}
