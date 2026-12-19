/**
 * app.js - Main Application Orchestrator & Frame-Rate-Independent Animation Loop (ES Module)
 */

import { PhysicsEngine } from './physics.js';
import { RenderEngine } from './render.js';
import { ChartEngine } from './charts.js';
import { ControlsManager } from './controls.js';
import { MiniSimulators } from './minisims.js';
import { I18nManager } from './i18n.js';

document.addEventListener('DOMContentLoaded', () => {
  const i18n = new I18nManager();
  const physics = new PhysicsEngine(160, 50);
  const render = new RenderEngine('sim-canvas', physics, i18n);
  const charts = new ChartEngine(physics, i18n);

  let isRunning = true;
  let lastTime = performance.now();
  let minisims = null;

  // DOM Elements
  const btnPlay = document.getElementById('btn-play');
  const btnStep = document.getElementById('btn-step');
  const iconPause = document.getElementById('icon-pause');
  const iconPlay = document.getElementById('icon-play');
  const statusDot = document.getElementById('sim-status-dot');
  const statusText = document.getElementById('sim-status-text');
  const timeVal = document.getElementById('time-val');

  const btnThemeToggle = document.getElementById('btn-theme-toggle');
  const themeIconSun = document.getElementById('theme-icon-sun');
  const themeIconMoon = document.getElementById('theme-icon-moon');
  const themeLabel = document.getElementById('theme-label');

  const chamberIndicatorBar = document.getElementById('chamber-indicator-bar');
  const badgeThickness = document.getElementById('badge-membrane-thickness');
  const badgePore = document.getElementById('badge-pore-status');
  const badgeCake = document.getElementById('badge-cake-status');
  const membranePhaseDesc = document.getElementById('membrane-phase-desc');

  function formatSimTime(sec) {
    if (!Number.isFinite(sec) || sec <= 0) return '0.0 µs';
    if (sec < 1e-3) return `${(sec * 1e6).toFixed(1)} µs`;
    if (sec < 1.0) return `${(sec * 1e3).toFixed(2)} ms`;
    if (sec < 120) return `${sec.toFixed(2)} s`;
    if (sec < 7200) return `${(sec / 60).toFixed(2)} min`;
    return `${(sec / 3600).toFixed(2)} h`;
  }

  function updateChamberIndicator() {
    if (!chamberIndicatorBar) return;
    const { memStart, memEnd, nx, params } = physics;

    // Keep membrane column wide enough for compact text without vertical stacking
    const rawMemPct = ((memEnd - memStart) / nx) * 100;
    const memPct = Math.max(24, Math.min(46, rawMemPct));
    const sidePct = (100 - memPct) / 2;

    chamberIndicatorBar.style.gridTemplateColumns = `${sidePct.toFixed(1)}% ${memPct.toFixed(1)}% ${sidePct.toFixed(1)}%`;

    if (badgeThickness) {
      badgeThickness.textContent = `${params.thicknessNm.toFixed(1)} nm`;
    }
    if (badgePore) {
      badgePore.classList.toggle('hidden', !params.hasChannel);
    }
    if (badgeCake) {
      const showCake = params.regime === 'crystallization' && physics.getSurfaceCakeConcentration('both') > 0.04;
      badgeCake.classList.toggle('hidden', !showCake);
    }
    if (membranePhaseDesc) {
      membranePhaseDesc.textContent = `${params.lipidPreset.toUpperCase()} · S=${params.order.toFixed(2)} · η=${params.fluidity.toFixed(2)}`;
    }
  }

  function updateTimeDisplay() {
    if (timeVal) {
      timeVal.textContent = formatSimTime(physics.time);
    }
  }

  function syncAllUI() {
    updateChamberIndicator();
    updateTimeDisplay();
    charts.update();
    if (minisims) {
      minisims.updateSynthesisUI();
    }
    render.markDirty();
  }

  const controls = new ControlsManager(physics, render, charts, i18n, syncAllUI);
  minisims = new MiniSimulators(physics, controls, i18n, syncAllUI);

  function setTheme(theme) {
    const normalized = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', normalized);
    localStorage.setItem('permeability_theme', normalized);

    if (themeIconSun) themeIconSun.classList.toggle('hidden', normalized !== 'light');
    if (themeIconMoon) themeIconMoon.classList.toggle('hidden', normalized === 'light');
    if (themeLabel) themeLabel.textContent = normalized === 'light' ? i18n.t('theme_light') : i18n.t('theme_dark');

    charts.update();
    if (minisims) {
      minisims.drawPartitionSim(true);
      minisims.drawDiffusionSim();
    }
  }

  function updatePlayState(play) {
    isRunning = play;
    if (iconPause) iconPause.classList.toggle('hidden', !isRunning);
    if (iconPlay) iconPlay.classList.toggle('hidden', isRunning);
    if (statusDot) statusDot.className = isRunning ? 'status-dot running' : 'status-dot paused';
    if (statusText) statusText.textContent = isRunning ? i18n.t('status_simulating') : i18n.t('status_paused');
    if (btnPlay) btnPlay.setAttribute('aria-pressed', String(isRunning));
    if (isRunning) lastTime = performance.now();
  }

  // Apply initial language & theme
  i18n.applyToDOM();
  const savedTheme = localStorage.getItem('permeability_theme') || 'dark';
  setTheme(savedTheme);
  updatePlayState(true);

  i18n.onChange(() => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    if (themeLabel) themeLabel.textContent = currentTheme === 'light' ? i18n.t('theme_light') : i18n.t('theme_dark');
    if (statusText) statusText.textContent = isRunning ? i18n.t('status_simulating') : i18n.t('status_paused');
    controls.refreshLanguage();
    charts.update();
    minisims.refreshLanguage();
    updateChamberIndicator();
    render.markDirty();
  });

  if (btnThemeToggle) {
    btnThemeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      setTheme(current === 'light' ? 'dark' : 'light');
    });
  }

  if (btnPlay) {
    btnPlay.addEventListener('click', () => updatePlayState(!isRunning));
  }

  if (btnStep) {
    btnStep.addEventListener('click', () => {
      updatePlayState(false);
      physics.stepSingle();
      controls.updateMetricsUI();
      syncAllUI();
    });
  }

  // Accessible Keyboard Shortcuts (Space = Play/Pause, . = Step, R = Reset, Esc = close modals)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (controls.closeHelpModal) controls.closeHelpModal();
      const exportMenu = document.getElementById('export-menu');
      if (exportMenu) exportMenu.classList.add('hidden');
      return;
    }

    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'select' || tag === 'textarea' || e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }

    if (e.code === 'Space' && tag !== 'button') {
      e.preventDefault();
      updatePlayState(!isRunning);
    } else if (e.key === '.') {
      e.preventDefault();
      updatePlayState(false);
      physics.stepSingle();
      controls.updateMetricsUI();
      syncAllUI();
    } else if ((e.key === 'r' || e.key === 'R') && tag !== 'button') {
      e.preventDefault();
      physics.resetFields();
      controls.updateMetricsUI();
      syncAllUI();
    }
  });

  // Main frame-rate-independent animation loop
  let frameCounter = 0;
  function loop(currentTime) {
    try {
      const dtReal = Math.min(0.05, Math.max(0.001, (currentTime - lastTime) / 1000));
      lastTime = currentTime;

      if (isRunning) {
        physics.step(dtReal, { maxWallMs: 14 });
        charts.update();
        render.markDirty();
        frameCounter++;
        if (frameCounter % 6 === 0) {
          controls.updateMetricsUI();
          updateChamberIndicator();
          minisims.updateSynthesisUI();
        }
        updateTimeDisplay();
      }

      if (render.dirty) {
        render.render();
      }

      minisims.step();
    } catch (err) {
      console.error('Simulation loop frame error:', err);
    }

    requestAnimationFrame(loop);
  }

  // Initial render & UI synchronization
  render.updateLegend();
  controls.syncSpeedUI(physics.params.speedMultiplier);
  syncAllUI();
  requestAnimationFrame(loop);
});
