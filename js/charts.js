/**
 * charts.js - HiDPI Real-Time Canvas Charting Module
 * Renders 1D Spatial Profiles C(x) & Chemical Potential u(x), Precipitates C_precip(x),
 * Solubility Limits C_sat, and Full-History Receiver Accumulation C_rec(t) / Instantaneous Flux J(t).
 * Uses solid (Solute A) vs. dashed (Solute B) strokes for color-vision-deficiency (CVD) accessibility.
 */

export class ChartEngine {
  constructor(physics, i18n) {
    this.physics = physics;
    this.i18n = i18n;
    this.profileCanvas = document.getElementById('profile-chart');
    this.profileCtx = this.profileCanvas.getContext('2d');

    this.fluxCanvas = document.getElementById('flux-chart');
    this.fluxCtx = this.fluxCanvas.getContext('2d');

    this.profileScaleMode = 'auto'; // 'auto' | 'log'
    this.profileQuantity = 'C';     // 'C' | 'u'
    this.fluxPlotMode = 'conc';     // 'conc' | 'flux'

    this._lastSizes = new WeakMap();
    this.setupResizeObserver();
  }

  t(key, vars) {
    return this.i18n ? this.i18n.t(key, vars) : key;
  }

  setupResizeObserver() {
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      this.update();
    });
    if (this.profileCanvas && this.profileCanvas.parentElement) {
      ro.observe(this.profileCanvas.parentElement);
    }
    if (this.fluxCanvas && this.fluxCanvas.parentElement) {
      ro.observe(this.fluxCanvas.parentElement);
    }
  }

  /**
   * Synchronizes backing canvas resolution to CSS display size * devicePixelRatio
   * so text and curves stay razor-sharp without horizontal distortion.
   */
  prepareHiDPI(canvas, ctx) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(260, Math.round(rect.width || 500));
    const cssH = Math.max(180, Math.round(rect.height || 230));
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);

    const prev = this._lastSizes.get(canvas);
    if (!prev || prev.w !== targetW || prev.h !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      this._lastSizes.set(canvas, { w: targetW, h: targetH });
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: cssW, h: cssH };
  }

  syncChartHeadersDOM() {
    const profileSub = document.getElementById('profile-chart-sub');
    if (profileSub) {
      if (this.profileQuantity === 'u') {
        profileSub.textContent = this.t('chart_profile_sub_u');
      } else if (this.physics.params.regime === 'crystallization') {
        profileSub.textContent = this.t('chart_profile_sub_cryst');
      } else {
        profileSub.textContent = this.t('chart_profile_sub_dilute');
      }
    }

    const fluxTitle = document.getElementById('flux-chart-title');
    const fluxSub = document.getElementById('flux-chart-sub');
    if (fluxTitle) {
      fluxTitle.textContent = this.fluxPlotMode === 'flux'
        ? this.t('chart_acc_title_flux')
        : this.t('chart_acc_title_conc');
    }
    if (fluxSub) {
      fluxSub.textContent = this.fluxPlotMode === 'flux'
        ? this.t('chart_acc_sub_flux')
        : this.t('chart_acc_sub_conc');
    }

    const lblQty = document.getElementById('profile-quantity-label');
    if (lblQty) {
      lblQty.textContent = this.profileQuantity === 'u'
        ? this.t('chart_btn_plot_u')
        : this.t('chart_btn_plot_c');
    }
    const lblScale = document.getElementById('profile-scale-label');
    if (lblScale) {
      lblScale.textContent = this.profileScaleMode === 'log'
        ? this.t('chart_btn_scale_log')
        : this.t('chart_btn_scale_auto');
    }
    const lblFlux = document.getElementById('flux-mode-label');
    if (lblFlux) {
      lblFlux.textContent = this.fluxPlotMode === 'flux'
        ? this.t('chart_btn_mode_flux')
        : this.t('chart_btn_mode_conc');
    }
  }

  update() {
    this.syncChartHeadersDOM();
    this.drawProfileChart();
    this.drawFluxChart();
  }

  formatTimeScale(sec, totalSpan) {
    if (!Number.isFinite(sec) || sec < 0) sec = 0;
    if (totalSpan < 120) {
      return `${sec.toFixed(1)}s`;
    } else if (totalSpan < 7200) {
      return `${(sec / 60).toFixed(1)}m`;
    } else if (totalSpan < 172800) {
      return `${(sec / 3600).toFixed(1)}h`;
    } else {
      return `${(sec / 86400).toFixed(1)}d`;
    }
  }

  getThemeColors() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (isLight) {
      return {
        isLight: true,
        textAxis: '#334155',
        textLabel: '#0f172a',
        textMuted: '#475569',
        gridLine: 'rgba(15, 23, 42, 0.10)',
        memBg: 'rgba(2, 132, 199, 0.10)',
        memBorder: 'rgba(2, 132, 199, 0.50)',
        memText: '#0369a1',
        soluteA: '#0284c7',
        soluteAFill: 'rgba(2, 132, 199, 0.15)',
        soluteAPrecip: 'rgba(56, 189, 248, 0.34)',
        soluteB: '#dc2626',
        soluteBFill: 'rgba(220, 38, 38, 0.14)',
        soluteBPrecip: 'rgba(244, 63, 94, 0.32)',
        accent: '#0f766e'
      };
    } else {
      return {
        isLight: false,
        textAxis: '#cbd5e1',
        textLabel: '#f8fafc',
        textMuted: '#94a3b8',
        gridLine: 'rgba(255, 255, 255, 0.11)',
        memBg: 'rgba(0, 242, 254, 0.09)',
        memBorder: 'rgba(0, 242, 254, 0.42)',
        memText: '#00f5d4',
        soluteA: '#38bdf8',
        soluteAFill: 'rgba(56, 189, 248, 0.18)',
        soluteAPrecip: 'rgba(0, 200, 255, 0.34)',
        soluteB: '#fb7185',
        soluteBFill: 'rgba(251, 113, 133, 0.18)',
        soluteBPrecip: 'rgba(255, 100, 70, 0.34)',
        accent: '#2dd4bf'
      };
    }
  }

  drawLegendRow(ctx, tc, w, padR, y, viewSolute) {
    ctx.save();
    ctx.font = '600 10.5px Inter, sans-serif';
    ctx.textAlign = 'left';

    const items = [];
    if (viewSolute === 'A' || viewSolute === 'both') {
      items.push({ label: this.t('chart_solute_A'), color: tc.soluteA, dashed: false });
    }
    if (viewSolute === 'B' || viewSolute === 'both') {
      items.push({ label: this.t('chart_solute_B'), color: tc.soluteB, dashed: true });
    }

    let cursorX = w - padR;
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      const textW = ctx.measureText(it.label).width;
      const startX = cursorX - textW - 22;

      ctx.strokeStyle = it.color;
      ctx.lineWidth = 2.4;
      ctx.setLineDash(it.dashed ? [5, 3] : []);
      ctx.beginPath();
      ctx.moveTo(startX, y - 3.5);
      ctx.lineTo(startX + 16, y - 3.5);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = it.color;
      ctx.fillText(it.label, startX + 20, y);
      cursorX = startX - 12;
    }
    ctx.restore();
  }

  drawProfileChart() {
    const ctx = this.profileCtx;
    const { w, h } = this.prepareHiDPI(this.profileCanvas, ctx);
    ctx.clearRect(0, 0, w, h);

    const tc = this.getThemeColors();
    const isPotentialMode = (this.profileQuantity === 'u');

    const profileA = isPotentialMode ? this.physics.getPotentialProfile1D('A') : this.physics.getProfile1D('A');
    const profileB = isPotentialMode ? this.physics.getPotentialProfile1D('B') : this.physics.getProfile1D('B');
    const precipA = isPotentialMode ? null : this.physics.getPrecipProfile1D('A');
    const precipB = isPotentialMode ? null : this.physics.getPrecipProfile1D('B');

    const nx = this.physics.nx;
    const { memStart, memEnd, viewSolute, params } = this.physics;
    const isCryst = (params.regime === 'crystallization') && !isPotentialMode;

    const satA = params.soluteA.solubilityLimit || 1.2;
    const satB = params.soluteB.solubilityLimit || 0.6;

    const padL = 46;
    const padR = 14;
    const padT = 36;
    const padB = 26;

    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    // Smart Auto-Fit Y: scale primarily to free concentration + bulk precipitate
    // so a narrow 1-cell cake spike at the membrane wall does not crush the C(x) profile.
    let maxFreeA = 0.05, maxFreeB = 0.05;
    let maxTotBulkA = 0.05, maxTotBulkB = 0.05;
    for (let x = 0; x < nx; x++) {
      if (profileA[x] > maxFreeA) maxFreeA = profileA[x];
      if (profileB[x] > maxFreeB) maxFreeB = profileB[x];
      const isCakeWall = (x >= memStart - 2 && x <= memStart);
      if (!isCakeWall) {
        const totA = profileA[x] + (isCryst && precipA ? precipA[x] : 0);
        const totB = profileB[x] + (isCryst && precipB ? precipB[x] : 0);
        if (totA > maxTotBulkA) maxTotBulkA = totA;
        if (totB > maxTotBulkB) maxTotBulkB = totB;
      }
    }

    let maxValA = Math.max(maxFreeA, maxTotBulkA);
    let maxValB = Math.max(maxFreeB, maxTotBulkB);
    if (isCryst) {
      maxValA = Math.max(maxValA, satA);
      maxValB = Math.max(maxValB, satB);
    }

    let maxY = 1.0;
    if (this.profileScaleMode === 'auto') {
      const refMax = viewSolute === 'A' ? maxValA : (viewSolute === 'B' ? maxValB : Math.max(maxValA, maxValB));
      maxY = Math.max(0.2, Math.ceil(refMax * 1.15 * 20) / 20);
    }

    // Background grid & Y-axis labels
    ctx.strokeStyle = tc.gridLine;
    ctx.lineWidth = 1;

    for (let step = 0; step <= 4; step++) {
      const frac = step / 4;
      const yPos = padT + plotH * (1.0 - frac);

      ctx.beginPath();
      ctx.moveTo(padL, yPos);
      ctx.lineTo(w - padR, yPos);
      ctx.stroke();

      ctx.font = '500 10px JetBrains Mono, monospace';
      ctx.fillStyle = tc.textAxis;
      ctx.textAlign = 'right';

      if (this.profileScaleMode === 'log') {
        const logVal = -3.0 + frac * 3.8;
        ctx.fillText(logVal.toFixed(1), padL - 6, yPos + 3.5);
      } else {
        const v = frac * maxY;
        ctx.fillText(v >= 10 ? v.toFixed(0) : v.toFixed(2), padL - 6, yPos + 3.5);
      }
    }

    // Membrane Region Boundaries
    const memX1 = padL + (memStart / nx) * plotW;
    const memX2 = padL + (memEnd / nx) * plotW;

    ctx.fillStyle = tc.memBg;
    ctx.fillRect(memX1, padT, memX2 - memX1, plotH);
    ctx.strokeStyle = tc.memBorder;
    ctx.strokeRect(memX1, padT, memX2 - memX1, plotH);

    // Row 1: Chamber Region Labels
    ctx.font = '600 10.5px Inter, sans-serif';
    ctx.fillStyle = tc.textMuted;
    ctx.textAlign = 'center';
    ctx.fillText(this.t('chart_donor_lbl'), (padL + memX1) / 2, 13);
    ctx.fillStyle = tc.memText;
    ctx.fillText(this.t('chart_membrane_lbl'), (memX1 + memX2) / 2, 13);
    ctx.fillStyle = tc.textMuted;
    ctx.fillText(this.t('chart_receiver_lbl'), (memX2 + w - padR) / 2, 13);

    // Row 2: Y-axis title & CVD-friendly Legend
    ctx.font = '500 10px JetBrains Mono, monospace';
    ctx.fillStyle = tc.textMuted;
    ctx.textAlign = 'left';
    const unitLabel = isPotentialMode
      ? (this.profileScaleMode === 'log' ? 'u(x) (log₁₀)' : 'u(x)=C/K [mM]')
      : (this.profileScaleMode === 'log' ? 'C(x) (log₁₀)' : 'C(x) [mM]');
    ctx.fillText(unitLabel, padL, 29);

    this.drawLegendRow(ctx, tc, w, padR, 29, viewSolute);

    // Dashed horizontal Solubility Limit lines (placed in Receiver side to avoid overlapping donor curves)
    if (isCryst && this.profileScaleMode !== 'log') {
      const yA = padT + plotH * (1.0 - Math.min(1.0, satA / maxY));
      const yB = padT + plotH * (1.0 - Math.min(1.0, satB / maxY));
      const labelsClose = Math.abs(yA - yB) < 13;

      const drawSatLine = (satVal, color, label, yOffset) => {
        if (satVal <= maxY && satVal >= 0) {
          const yPos = padT + plotH * (1.0 - (satVal / maxY));
          ctx.save();
          ctx.strokeStyle = color;
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(padL, yPos);
          ctx.lineTo(w - padR, yPos);
          ctx.stroke();

          ctx.font = '600 9px JetBrains Mono, monospace';
          ctx.fillStyle = color;
          ctx.textAlign = 'right';
          ctx.fillText(label, w - padR - 4, yPos + yOffset);
          ctx.restore();
        }
      };

      if (viewSolute === 'A' || viewSolute === 'both') {
        drawSatLine(satA, tc.soluteA, `C_sat,A=${satA.toFixed(2)}`, labelsClose && satA >= satB ? -3 : -3);
      }
      if (viewSolute === 'B' || viewSolute === 'both') {
        drawSatLine(satB, tc.soluteB, `C_sat,B=${satB.toFixed(2)}`, labelsClose && satB < satA ? 10 : -3);
      }
    }

    const drawCurveAndPrecip = (freeProfile, precipProfile, color, fillColor, precipColor, dashed) => {
      if (isCryst && precipProfile && this.profileScaleMode !== 'log') {
        ctx.save();
        ctx.fillStyle = precipColor;
        ctx.beginPath();
        for (let x = 0; x < nx; x++) {
          const px = padL + (x / (nx - 1)) * plotW;
          const totVal = freeProfile[x] + precipProfile[x];
          const normVal = Math.min(1.0, totVal / maxY);
          const py = padT + plotH * (1.0 - normVal);
          if (x === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        for (let x = nx - 1; x >= 0; x--) {
          const px = padL + (x / (nx - 1)) * plotW;
          const normFree = Math.min(1.0, freeProfile[x] / maxY);
          const py = padT + plotH * (1.0 - normFree);
          ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.setLineDash(dashed ? [7, 4] : []);
      ctx.beginPath();

      for (let x = 0; x < nx; x++) {
        const px = padL + (x / (nx - 1)) * plotW;
        const val = Math.max(0, freeProfile[x]);

        let normVal = 0;
        if (this.profileScaleMode === 'log') {
          const logVal = Math.log10(Math.max(1e-3, val));
          normVal = Math.max(0, Math.min(1.0, (logVal - (-3.0)) / 3.8));
        } else {
          normVal = Math.min(1.0, val / maxY);
        }
        const py = padT + plotH * (1.0 - normVal);

        if (x === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.lineTo(padL + plotW, padT + plotH);
      ctx.lineTo(padL, padT + plotH);
      ctx.closePath();
      ctx.fillStyle = fillColor;
      ctx.fill();
      ctx.restore();
    };

    if (viewSolute === 'A' || viewSolute === 'both') {
      drawCurveAndPrecip(profileA, precipA, tc.soluteA, tc.soluteAFill, tc.soluteAPrecip, false);
    }
    if (viewSolute === 'B' || viewSolute === 'both') {
      drawCurveAndPrecip(profileB, precipB, tc.soluteB, tc.soluteBFill, tc.soluteBPrecip, true);
    }

    // X-axis label
    ctx.font = '500 10.5px Inter, sans-serif';
    ctx.fillStyle = tc.textAxis;
    ctx.textAlign = 'center';
    ctx.fillText(this.t('chart_xaxis_pos'), padL + plotW / 2, h - 6);
  }

  drawFluxChart() {
    const ctx = this.fluxCtx;
    const { w, h } = this.prepareHiDPI(this.fluxCanvas, ctx);
    ctx.clearRect(0, 0, w, h);

    const tc = this.getThemeColors();
    const { timeHistory, fluxHistory, viewSolute } = this.physics;
    const isFluxRateMode = (this.fluxPlotMode === 'flux');
    const keyA = isFluxRateMode ? 'fluxA' : 'concA';
    const keyB = isFluxRateMode ? 'fluxB' : 'concB';

    const padL = 52;
    const padR = 14;
    const padT = 36;
    const padB = 28;

    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    // Row 1: Header
    ctx.font = '600 10.5px Inter, sans-serif';
    ctx.fillStyle = tc.accent;
    ctx.textAlign = 'left';
    ctx.fillText(
      isFluxRateMode ? this.t('chart_acc_title_flux') : this.t('chart_acc_title_conc'),
      padL,
      13
    );

    // Row 2: Units & Legend
    ctx.font = '500 10px JetBrains Mono, monospace';
    ctx.fillStyle = tc.textMuted;
    ctx.textAlign = 'left';
    ctx.fillText(isFluxRateMode ? 'J(t) = dC/dt [mM/s]' : 'C_rec(t) [mM]', padL, 29);
    this.drawLegendRow(ctx, tc, w, padR, 29, viewSolute);

    if (fluxHistory.length < 2) {
      ctx.strokeStyle = tc.gridLine;
      ctx.lineWidth = 1;
      for (let v = 0; v <= 1.0; v += 0.25) {
        const yPos = padT + plotH * (1.0 - v);
        ctx.beginPath();
        ctx.moveTo(padL, yPos);
        ctx.lineTo(w - padR, yPos);
        ctx.stroke();
      }
      ctx.font = '500 10px JetBrains Mono, monospace';
      ctx.fillStyle = tc.textAxis;
      ctx.textAlign = 'right';
      ctx.fillText('0', padL - 6, padT + plotH + 3.5);
      ctx.textAlign = 'center';
      ctx.fillStyle = tc.accent;
      ctx.fillText(this.t('chart_total_time', { t: '0.0s' }), padL + plotW / 2, h - 4);
      return;
    }

    let maxValA = 1e-5, maxValB = 1e-5;
    for (let i = 0; i < fluxHistory.length; i++) {
      const vA = fluxHistory[i][keyA] || 0;
      const vB = fluxHistory[i][keyB] || 0;
      if (vA > maxValA) maxValA = vA;
      if (vB > maxValB) maxValB = vB;
    }

    let rawMax = maxValA;
    if (viewSolute === 'B') rawMax = maxValB;
    else if (viewSolute === 'both') rawMax = Math.max(maxValA, maxValB);

    const maxFluxY = Math.max(1e-5, rawMax * 1.2);

    ctx.strokeStyle = tc.gridLine;
    ctx.lineWidth = 1;

    for (let step = 0; step <= 4; step++) {
      const frac = step / 4;
      const v = frac * maxFluxY;
      const yPos = padT + plotH * (1.0 - frac);

      ctx.beginPath();
      ctx.moveTo(padL, yPos);
      ctx.lineTo(w - padR, yPos);
      ctx.stroke();

      ctx.font = '500 9.5px JetBrains Mono, monospace';
      ctx.fillStyle = tc.textAxis;
      ctx.textAlign = 'right';
      const labelStr = v === 0 ? '0' : (v < 0.01 ? v.toExponential(1) : (v < 0.1 ? v.toFixed(3) : v.toFixed(2)));
      ctx.fillText(labelStr, padL - 6, yPos + 3.5);
    }

    const latestTime = Math.max(1.0, timeHistory[timeHistory.length - 1] || 1.0);
    const timeSpan = Math.max(5.0, latestTime);
    const startTime = 0.0;

    const drawFluxSeries = (key, color, fillColor, dashed) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.3;
      ctx.setLineDash(dashed ? [7, 4] : []);
      ctx.beginPath();

      const n = fluxHistory.length;
      let startedPlot = false;
      let lastPx = padL;
      for (let i = 0; i < n; i++) {
        const tVal = timeHistory[i];
        const px = padL + ((tVal - startTime) / timeSpan) * plotW;
        const val = fluxHistory[i][key] || 0;
        const normVal = Math.min(1.0, val / maxFluxY);
        const py = padT + plotH * (1.0 - normVal);
        lastPx = px;

        if (!startedPlot) {
          ctx.moveTo(px, py);
          startedPlot = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      if (startedPlot) ctx.stroke();

      ctx.setLineDash([]);
      ctx.lineTo(lastPx, padT + plotH);
      ctx.lineTo(padL, padT + plotH);
      ctx.closePath();
      ctx.fillStyle = fillColor;
      ctx.fill();
      ctx.restore();
    };

    if (viewSolute === 'A' || viewSolute === 'both') {
      drawFluxSeries(keyA, tc.soluteA, tc.soluteAFill, false);
    }
    if (viewSolute === 'B' || viewSolute === 'both') {
      drawFluxSeries(keyB, tc.soluteB, tc.soluteBFill, true);
    }

    const numTicks = 5;
    ctx.font = '500 9.5px JetBrains Mono, monospace';
    ctx.fillStyle = tc.textAxis;

    for (let k = 0; k < numTicks; k++) {
      const frac = k / (numTicks - 1);
      const tickTime = frac * timeSpan;
      const tx = padL + frac * plotW;

      ctx.strokeStyle = tc.gridLine;
      ctx.beginPath();
      ctx.moveTo(tx, padT);
      ctx.lineTo(tx, padT + plotH);
      ctx.stroke();

      ctx.textAlign = k === 0 ? 'left' : (k === numTicks - 1 ? 'right' : 'center');
      ctx.fillText(this.formatTimeScale(tickTime, timeSpan), tx, padT + plotH + 13);
    }

    ctx.font = '600 10.5px Inter, sans-serif';
    ctx.fillStyle = tc.accent;
    ctx.textAlign = 'center';
    ctx.fillText(
      this.t('chart_total_time', { t: this.formatTimeScale(latestTime, latestTime) }),
      padL + plotW / 2,
      h - 3
    );
  }
}
