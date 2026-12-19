/**
 * render.js - 2D Membrane Permeability Visualizer & Canvas Render Engine (Dual-Solute & Crystallization)
 * Implements dynamically normalized Blue/Red composite heatmaps, marching isolines, sprite-cached
 * discrete solute particles, lipid bilayer animation, and crystalline precipitates & membrane cake layers.
 */

export class RenderEngine {
  constructor(canvasId, physics, i18n) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.physics = physics;
    this.i18n = i18n;

    this.viewMode = 'macro'; // 'macro' | 'micro'
    this.showIsolines = true;
    this.showParticles = false; // Clean default in Heatmap view; toggled on automatically or by user
    this.dirty = true;

    this.width = this.canvas.width;
    this.height = this.canvas.height;

    this.imgData = this.ctx.createImageData(this.width, this.height);

    this.colormaps = {};
    this.initColormaps();
    this.initParticleSprites();
  }

  markDirty() {
    this.dirty = true;
  }

  initColormaps() {
    // Solute A (Blue Spectrum)
    this.colormaps.soluteA = this.generateColormap([
      { r: 4, g: 8, b: 24 },
      { r: 0, g: 85, b: 255 },
      { r: 0, g: 200, b: 255 },
      { r: 180, g: 245, b: 255 },
      { r: 255, g: 255, b: 255 }
    ]);

    // Solute B (Red Spectrum)
    this.colormaps.soluteB = this.generateColormap([
      { r: 24, g: 4, b: 12 },
      { r: 230, g: 0, b: 50 },
      { r: 255, g: 90, b: 0 },
      { r: 255, g: 210, b: 120 },
      { r: 255, g: 255, b: 255 }
    ]);
  }

  generateColormap(stops) {
    const cmap = new Uint8ClampedArray(256 * 4);
    const numStops = stops.length;

    for (let i = 0; i < 256; i++) {
      const t = i / 255;
      const scaled = t * (numStops - 1);
      const idx = Math.floor(scaled);
      const rem = scaled - idx;

      const c1 = stops[idx];
      const c2 = stops[Math.min(idx + 1, numStops - 1)];

      cmap[i * 4 + 0] = Math.round(c1.r + rem * (c2.r - c1.r));
      cmap[i * 4 + 1] = Math.round(c1.g + rem * (c2.g - c1.g));
      cmap[i * 4 + 2] = Math.round(c1.b + rem * (c2.b - c1.b));
      cmap[i * 4 + 3] = 255;
    }
    return cmap;
  }

  /**
   * Pre-render offscreen radial glow sprites for Solute A and Solute B particles
   * to avoid allocating thousands of CanvasGradient objects every frame.
   */
  initParticleSprites() {
    const makeSprite = (midColor, edgeColor, ringColor) => {
      const size = 24;
      const half = size / 2;
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const octx = off.getContext('2d');

      const grad = octx.createRadialGradient(half, half, 0, half, half, half - 1);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.45, midColor);
      grad.addColorStop(1, edgeColor);

      octx.fillStyle = grad;
      octx.beginPath();
      octx.arc(half, half, half - 1, 0, Math.PI * 2);
      octx.fill();

      octx.strokeStyle = ringColor;
      octx.lineWidth = 1.4;
      octx.beginPath();
      octx.arc(half, half, (half - 1) * 0.42, 0, Math.PI * 2);
      octx.stroke();

      return off;
    };

    this.spriteA = makeSprite('#0077ff', 'rgba(0, 119, 255, 0)', 'rgba(0, 200, 255, 0.85)');
    this.spriteB = makeSprite('#ff3344', 'rgba(255, 51, 68, 0)', 'rgba(255, 160, 170, 0.85)');
  }

  getSoluteReferenceMax(soluteKey = 'A') {
    const { params } = this.physics;
    const spec = soluteKey === 'B' ? params.soluteB : params.soluteA;
    const ion = this.physics.getSoluteIonizationState(spec);
    const c0 = spec.initialConc || 1.0;
    const effSat = params.regime === 'crystallization' ? Math.min(ion.satDonor, c0 * 2.0) : c0;
    const effAqueousMax = Math.max(c0, effSat);
    const effPart = Math.max(1.0, Math.min(3.5, Math.max(ion.D_donor, ion.D_receiver)));
    const maxPartitioned = effAqueousMax * effPart;
    return Math.max(0.5, maxPartitioned);
  }

  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    if (this.viewMode === 'macro') {
      this.renderMacroHeatmap();
      this.renderMembraneOverlay();
      if (this.showIsolines) this.renderIsolines();
      if (this.showParticles) this.renderParticles(0.75);
      this.renderCrystalsAndCaking();
    } else {
      this.renderMicroView();
      if (this.showParticles) this.renderParticles(0.95);
      this.renderCrystalsAndCaking();
    }

    this.renderChannelOverlay();
    this.renderPHBadges();
    this.renderPersistentSourcesSinks();
    this.dirty = false;
  }

  renderMacroHeatmap() {
    const { C_A, C_B, nx, ny, viewSolute } = this.physics;
    const data = this.imgData.data;

    const scaleX = nx / this.width;
    const scaleY = ny / this.height;

    const cmapA = this.colormaps.soluteA;
    const cmapB = this.colormaps.soluteB;

    const maxRefA = this.getSoluteReferenceMax('A');
    const maxRefB = this.getSoluteReferenceMax('B');

    for (let py = 0; py < this.height; py++) {
      const gy = py * scaleY;
      const y0 = Math.floor(gy);
      const y1 = Math.min(ny - 1, y0 + 1);
      const wy = gy - y0;
      const row0 = y0 * nx;
      const row1 = y1 * nx;

      for (let px = 0; px < this.width; px++) {
        const gx = px * scaleX;
        const x0 = Math.floor(gx);
        const x1 = Math.min(nx - 1, x0 + 1);
        const wx = gx - x0;

        const pIdx = (py * this.width + px) * 4;

        if (viewSolute === 'A') {
          const c00 = C_A[row0 + x0], c10 = C_A[row0 + x1];
          const c01 = C_A[row1 + x0], c11 = C_A[row1 + x1];
          const top = c00 + wx * (c10 - c00);
          const bot = c01 + wx * (c11 - c01);
          const valA = Math.max(0, Math.min(1.0, (top + wy * (bot - top)) / maxRefA));
          const lutIdx = Math.floor(valA * 255) * 4;
          data[pIdx + 0] = cmapA[lutIdx + 0];
          data[pIdx + 1] = cmapA[lutIdx + 1];
          data[pIdx + 2] = cmapA[lutIdx + 2];
        } else if (viewSolute === 'B') {
          const c00 = C_B[row0 + x0], c10 = C_B[row0 + x1];
          const c01 = C_B[row1 + x0], c11 = C_B[row1 + x1];
          const top = c00 + wx * (c10 - c00);
          const bot = c01 + wx * (c11 - c01);
          const valB = Math.max(0, Math.min(1.0, (top + wy * (bot - top)) / maxRefB));
          const lutIdx = Math.floor(valB * 255) * 4;
          data[pIdx + 0] = cmapB[lutIdx + 0];
          data[pIdx + 1] = cmapB[lutIdx + 1];
          data[pIdx + 2] = cmapB[lutIdx + 2];
        } else {
          const cA00 = C_A[row0 + x0], cA10 = C_A[row0 + x1];
          const cA01 = C_A[row1 + x0], cA11 = C_A[row1 + x1];
          const topA = cA00 + wx * (cA10 - cA00);
          const botA = cA01 + wx * (cA11 - cA01);
          const valA = Math.max(0, Math.min(1.0, (topA + wy * (botA - topA)) / maxRefA));

          const cB00 = C_B[row0 + x0], cB10 = C_B[row0 + x1];
          const cB01 = C_B[row1 + x0], cB11 = C_B[row1 + x1];
          const topB = cB00 + wx * (cB10 - cB00);
          const botB = cB01 + wx * (cB11 - cB01);
          const valB = Math.max(0, Math.min(1.0, (topB + wy * (botB - topB)) / maxRefB));

          const lutA = Math.floor(valA * 255) * 4;
          const lutB = Math.floor(valB * 255) * 4;

          data[pIdx + 0] = Math.min(255, Math.round(cmapB[lutB + 0] * 0.95 + cmapA[lutA + 0] * 0.15));
          data[pIdx + 1] = Math.min(255, Math.round(cmapA[lutA + 1] * 0.48 + cmapB[lutB + 1] * 0.35));
          data[pIdx + 2] = Math.min(255, Math.round(cmapA[lutA + 2] * 0.95 + cmapB[lutB + 2] * 0.15));
        }
        data[pIdx + 3] = 255;
      }
    }

    this.ctx.putImageData(this.imgData, 0, 0);
  }

  renderMembraneOverlay() {
    const { memStart, memEnd, nx } = this.physics;
    const x1 = (memStart / nx) * this.width;
    const x2 = (memEnd / nx) * this.width;
    const memWidth = x2 - x1;

    this.ctx.save();
    this.ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
    this.ctx.fillRect(x1, 0, memWidth, this.height);

    this.ctx.strokeStyle = 'rgba(0, 242, 254, 0.65)';
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([6, 4]);

    this.ctx.beginPath();
    this.ctx.moveTo(x1, 0);
    this.ctx.lineTo(x1, this.height);
    this.ctx.moveTo(x2, 0);
    this.ctx.lineTo(x2, this.height);
    this.ctx.stroke();

    this.ctx.setLineDash([]);
    this.ctx.restore();
  }

  renderCrystalsAndCaking() {
    if (this.physics.params.regime !== 'crystallization') return;

    const { C_precip_A, C_precip_B, nx, ny, memStart, viewSolute, visualTime } = this.physics;
    const time = visualTime || 0;
    const cellW = this.width / nx;
    const cellH = this.height / ny;

    this.ctx.save();

    // 1. Shimmering micro-crystals where precipitate exists (sampled cleanly on step-3 grid to avoid clutter)
    for (let y = 1; y < ny - 1; y += 3) {
      for (let x = 1; x < nx - 1; x += 3) {
        const idx = y * nx + x;
        const pA = C_precip_A[idx];
        const pB = C_precip_B[idx];

        const cx = (x + 0.5) * cellW;
        const cy = (y + 0.5) * cellH;

        if ((viewSolute === 'A' || viewSolute === 'both') && pA > 0.04) {
          const sz = Math.min(6.5, 2.4 + pA * 3.0);
          const shimmer = Math.sin(time * 4.5 + x * 0.7 + y * 0.9) * 0.22 + 0.78;

          this.ctx.save();
          this.ctx.translate(cx, cy);
          this.ctx.rotate(x * 0.5 + y * 0.8 + time * 0.15);

          this.ctx.fillStyle = `rgba(225, 248, 255, ${0.88 * shimmer})`;
          this.ctx.strokeStyle = `rgba(0, 180, 255, ${0.92 * shimmer})`;
          this.ctx.lineWidth = 1.1;

          this.ctx.beginPath();
          this.ctx.moveTo(0, -sz);
          this.ctx.lineTo(sz * 0.65, 0);
          this.ctx.lineTo(0, sz);
          this.ctx.lineTo(-sz * 0.65, 0);
          this.ctx.closePath();
          this.ctx.fill();
          this.ctx.stroke();
          this.ctx.restore();
        }

        if ((viewSolute === 'B' || viewSolute === 'both') && pB > 0.04) {
          const sz = Math.min(6.0, 2.1 + pB * 2.8);
          const shimmer = Math.cos(time * 5.2 + x * 1.1 + y * 0.6) * 0.22 + 0.78;

          this.ctx.save();
          this.ctx.translate(cx + 2, cy - 2);
          this.ctx.rotate(-x * 0.4 + y * 0.7 - time * 0.2);

          this.ctx.fillStyle = `rgba(255, 225, 225, ${0.88 * shimmer})`;
          this.ctx.strokeStyle = `rgba(255, 70, 90, ${0.92 * shimmer})`;
          this.ctx.lineWidth = 1.1;

          this.ctx.beginPath();
          this.ctx.moveTo(0, -sz * 0.9);
          this.ctx.lineTo(sz * 0.8, -sz * 0.2);
          this.ctx.lineTo(sz * 0.5, sz * 0.8);
          this.ctx.lineTo(-sz * 0.5, sz * 0.8);
          this.ctx.lineTo(-sz * 0.8, -sz * 0.2);
          this.ctx.closePath();
          this.ctx.fill();
          this.ctx.stroke();
          this.ctx.restore();
        }
      }
    }

    // 2. Membrane Cake Layer (Surface Fouling Crust) on donor-membrane wall
    const memX1 = (memStart / nx) * this.width;
    const totalCake = this.physics.getSurfaceCakeConcentration(viewSolute);

    if (totalCake > 0.03) {
      const crustThickness = Math.min(18, 4 + totalCake * 6);

      const grad = this.ctx.createLinearGradient(memX1 - crustThickness, 0, memX1, 0);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      grad.addColorStop(0.5, 'rgba(200, 240, 255, 0.55)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0.92)');

      this.ctx.fillStyle = grad;
      this.ctx.fillRect(memX1 - crustThickness, 0, crustThickness, this.height);

      this.ctx.fillStyle = '#ffffff';
      for (let y = 6; y < this.height; y += 10) {
        const dotX = memX1 - ((y * 7) % Math.max(2, Math.floor(crustThickness)));
        this.ctx.fillRect(dotX - 2, y, 2.5, 2.5);
      }
    }

    this.ctx.restore();
  }

  renderIsolines() {
    const { C_A, C_B, nx, ny, viewSolute } = this.physics;
    const cellW = this.width / nx;
    const cellH = this.height / ny;
    const normLevels = [0.15, 0.35, 0.60, 0.82];

    const maxRefA = this.getSoluteReferenceMax('A');
    const maxRefB = this.getSoluteReferenceMax('B');

    this.ctx.save();
    this.ctx.lineWidth = 1.2;

    const renderGridIsolines = (grid, maxRef, strokeColor) => {
      this.ctx.strokeStyle = strokeColor;
      for (const f of normLevels) {
        const level = f * maxRef;
        this.ctx.beginPath();
        for (let y = 0; y < ny - 1; y += 2) {
          for (let x = 0; x < nx - 1; x += 2) {
            const v0 = grid[y * nx + x];
            const v1 = grid[y * nx + x + 1];

            if ((v0 - level) * (v1 - level) < 0) {
              const frac = (level - v0) / (v1 - v0 + 1e-6);
              const px = (x + frac) * cellW;
              const py = (y + 0.5) * cellH;
              this.ctx.moveTo(px, py - 2);
              this.ctx.lineTo(px, py + 2);
            }
          }
        }
        this.ctx.stroke();
      }
    };

    if (viewSolute === 'A' || viewSolute === 'both') {
      renderGridIsolines(C_A, maxRefA, 'rgba(0, 200, 255, 0.55)');
    }
    if (viewSolute === 'B' || viewSolute === 'both') {
      renderGridIsolines(C_B, maxRefB, 'rgba(255, 80, 100, 0.55)');
    }

    this.ctx.restore();
  }

  renderPersistentSourcesSinks() {
    const { mask_A, mask_B, nx, ny, viewSolute } = this.physics;
    const cellW = this.width / nx;
    const cellH = this.height / ny;

    this.ctx.save();
    for (let y = 0; y < ny; y += 2) {
      for (let x = 0; x < nx; x += 2) {
        const idx = y * nx + x;
        const mA = mask_A ? mask_A[idx] : -1;
        const mB = mask_B ? mask_B[idx] : -1;

        const cx = (x + 0.5) * cellW;
        const cy = (y + 0.5) * cellH;

        if ((viewSolute !== 'B' && mA === 0) || (viewSolute !== 'A' && mB === 0)) {
          this.ctx.strokeStyle = 'rgba(0, 245, 212, 0.7)';
          this.ctx.lineWidth = 1;
          this.ctx.strokeRect(cx - cellW, cy - cellH, cellW * 2, cellH * 2);
        } else if ((viewSolute !== 'B' && mA === 1) || (viewSolute !== 'A' && mB === 1)) {
          this.ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
          this.ctx.fillRect(cx - cellW, cy - cellH, cellW * 2, cellH * 2);
        }
      }
    }
    this.ctx.restore();
  }

  renderParticles(alpha = 0.85) {
    const { particles, nx, ny, viewSolute, params } = this.physics;
    const scaleX = this.width / nx;
    const scaleY = this.height / ny;

    const shapeA = params.soluteA.soluteShape || 'sphere';
    const aspectA = Math.max(1.0, Math.min(3.5, params.soluteA.aspectRatio || 1.0));
    const shapeB = params.soluteB.soluteShape || 'sphere';
    const aspectB = Math.max(1.0, Math.min(3.5, params.soluteB.aspectRatio || 1.0));

    this.ctx.save();
    this.ctx.globalAlpha = alpha;

    for (const p of particles) {
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
      if (viewSolute === 'A' && p.type !== 'A') continue;
      if (viewSolute === 'B' && p.type !== 'B') continue;

      const isA = (p.type === 'A');
      const sprite = isA ? this.spriteA : this.spriteB;
      const shape = isA ? shapeA : shapeB;
      const aspect = isA ? aspectA : aspectB;

      const cx = p.x * scaleX;
      const cy = p.y * scaleY;
      const baseR = p.radius || (isA ? 3.5 : 3.0);
      const drawSize = baseR * 2.2;

      if (shape !== 'sphere' && aspect > 1.05) {
        this.ctx.save();
        this.ctx.translate(cx, cy);
        this.ctx.rotate(p.angle || 0);
        const sx = Math.pow(aspect, 0.42);
        const sy = 1.0 / Math.pow(aspect, 0.32);
        this.ctx.scale(sx, sy);
        this.ctx.drawImage(sprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
        this.ctx.restore();
      } else {
        this.ctx.drawImage(sprite, cx - drawSize / 2, cy - drawSize / 2, drawSize, drawSize);
      }

      // Subtle charge halo for ionized aqueous particles (- anion, + cation, ± zwitterion)
      if (p.chargeState && p.chargeState !== '0') {
        this.ctx.save();
        this.ctx.strokeStyle = p.chargeState === '-' ? 'rgba(56, 189, 248, 0.85)'
          : (p.chargeState === '+' ? 'rgba(251, 191, 36, 0.85)' : 'rgba(192, 132, 252, 0.85)');
        this.ctx.lineWidth = 1.1;
        this.ctx.beginPath();
        this.ctx.arc(cx, cy, baseR + 1.5, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.restore();
      }
    }

    this.ctx.restore();
  }

  renderPHBadges() {
    const p = this.physics.params;
    if (!p.ionizationEnabled) return;
    const phD = (p.pHDonor ?? 7.4).toFixed(1);
    const phR = (p.pHReceiver ?? 7.4).toFixed(1);

    const drawPill = (x, y, text, phNum, alignRight = false) => {
      const ctx = this.ctx;
      ctx.save();
      ctx.font = '600 10.5px JetBrains Mono, monospace';
      const padX = 7;
      const w = ctx.measureText(text).width + padX * 2;
      const h = 19;
      const rx = alignRight ? x - w : x;
      const tint = phNum < 5.8 ? 'rgba(245, 158, 11, 0.28)'
        : (phNum > 8.2 ? 'rgba(139, 92, 246, 0.28)' : 'rgba(14, 165, 233, 0.22)');
      const border = phNum < 5.8 ? 'rgba(251, 191, 36, 0.65)'
        : (phNum > 8.2 ? 'rgba(167, 139, 250, 0.65)' : 'rgba(56, 189, 248, 0.55)');

      ctx.fillStyle = 'rgba(6, 10, 22, 0.72)';
      ctx.beginPath();
      ctx.roundRect(rx, y, w, h, 4);
      ctx.fill();
      ctx.fillStyle = tint;
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#f1f5f9';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, rx + padX, y + h / 2 + 0.5);
      ctx.restore();
    };

    const donorLbl = this.i18n ? this.i18n.t('canvas_ph_donor', { ph: phD }) : `Donor pH ${phD}`;
    const recLbl = this.i18n ? this.i18n.t('canvas_ph_rec', { ph: phR }) : `Receiver pH ${phR}`;
    drawPill(10, 10, donorLbl, parseFloat(phD), false);
    drawPill(this.width - 10, 10, recLbl, parseFloat(phR), true);
  }

  renderMicroView() {
    this.ctx.fillStyle = '#060912';
    this.ctx.fillRect(0, 0, this.width, this.height);

    this.renderMacroHeatmap();

    const { memStart, memEnd, nx, params, visualTime } = this.physics;
    const time = visualTime || 0;
    const { order, fluidity } = params;

    const x1 = (memStart / nx) * this.width;
    const x2 = (memEnd / nx) * this.width;
    const memWidth = x2 - x1;

    this.ctx.save();
    this.ctx.fillStyle = 'rgba(10, 16, 30, 0.85)';
    this.ctx.fillRect(x1, 0, memWidth, this.height);

    const numLipids = Math.floor(this.height / 18);
    const tailLength = memWidth * 0.42;

    for (let i = 0; i < numLipids; i++) {
      const yPos = i * 18 + 9;
      const phase = i * 0.5 + time * 4.0 * fluidity;

      const h1x = x1 + 8;
      this.drawLipidHead(h1x, yPos);
      const wiggle1 = Math.sin(phase) * (12.0 * (1.0 - 0.7 * order));
      this.drawLipidTail(h1x, yPos, h1x + tailLength, yPos + wiggle1, order);

      const h2x = x2 - 8;
      this.drawLipidHead(h2x, yPos);
      const wiggle2 = Math.cos(phase + 1.2) * (12.0 * (1.0 - 0.7 * order));
      this.drawLipidTail(h2x, yPos, h2x - tailLength, yPos + wiggle2, order);
    }

    this.ctx.restore();
  }

  drawLipidHead(x, y) {
    const grad = this.ctx.createRadialGradient(x, y, 0, x, y, 7);
    grad.addColorStop(0, '#00f5d4');
    grad.addColorStop(0.7, '#00b4d8');
    grad.addColorStop(1, '#0077b6');

    this.ctx.fillStyle = grad;
    this.ctx.beginPath();
    this.ctx.arc(x, y, 6.5, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    this.ctx.lineWidth = 1;
    this.ctx.stroke();
  }

  drawLipidTail(xStart, yStart, xEnd, yEnd, order) {
    this.ctx.save();
    this.ctx.strokeStyle = order > 0.7 ? '#3a86ff' : '#ff006e';
    this.ctx.lineWidth = 1.6;
    this.ctx.globalAlpha = 0.75;

    const midX = (xStart + xEnd) / 2;

    this.ctx.beginPath();
    this.ctx.moveTo(xStart, yStart - 2);
    this.ctx.quadraticCurveTo(midX, yStart - 6 + (yEnd - yStart), xEnd, yEnd - 2);
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.moveTo(xStart, yStart + 2);
    this.ctx.quadraticCurveTo(midX, yStart + 6 + (yEnd - yStart), xEnd, yEnd + 2);
    this.ctx.stroke();

    this.ctx.restore();
  }

  renderChannelOverlay() {
    if (!this.physics.params.hasChannel) return;

    const { memStart, memEnd, nx, ny } = this.physics;
    const x1 = (memStart / nx) * this.width;
    const x2 = (memEnd / nx) * this.width;
    const { yStart, yEnd } = this.physics.getChannelBounds();

    const channelYStart = (yStart / ny) * this.height;
    const channelYEnd = ((yEnd + 1) / ny) * this.height;
    const channelH = channelYEnd - channelYStart;

    this.ctx.save();
    this.ctx.fillStyle = 'rgba(0, 242, 254, 0.16)';
    this.ctx.fillRect(x1, channelYStart, x2 - x1, channelH);

    this.ctx.fillStyle = '#ffb703';
    this.ctx.strokeStyle = '#fb8500';
    this.ctx.lineWidth = 2;

    this.ctx.fillRect(x1 - 4, channelYStart - 7, x2 - x1 + 8, 7);
    this.ctx.strokeRect(x1 - 4, channelYStart - 7, x2 - x1 + 8, 7);

    this.ctx.fillRect(x1 - 4, channelYEnd, x2 - x1 + 8, 7);
    this.ctx.strokeRect(x1 - 4, channelYEnd, x2 - x1 + 8, 7);

    this.ctx.restore();
  }

  /**
   * Updates legend bar gradient and numeric concentration scale dynamically
   * based on active solute display ('both' | 'A' | 'B').
   */
  updateLegend() {
    const gradEl = document.getElementById('legend-gradient');
    const lblLeft = document.getElementById('legend-label-left');
    const lblRight = document.getElementById('legend-label-right');
    if (!gradEl) return;

    const view = this.physics.viewSolute;
    const maxA = this.getSoluteReferenceMax('A');
    const maxB = this.getSoluteReferenceMax('B');
    const t = (k) => (this.i18n ? this.i18n.t(k) : k);

    if (view === 'A') {
      gradEl.style.background = 'linear-gradient(to right, #040818, #0055ff, #00c8ff, #ffffff)';
      if (lblLeft) {
        lblLeft.textContent = '0 mM';
        lblLeft.className = 'legend-scale-lbl';
      }
      if (lblRight) {
        lblRight.textContent = `${t('legend_A')} (${maxA.toFixed(1)} mM)`;
        lblRight.className = 'legend-soluteA-lbl';
      }
    } else if (view === 'B') {
      gradEl.style.background = 'linear-gradient(to right, #18040c, #e60032, #ff5a00, #ffffff)';
      if (lblLeft) {
        lblLeft.textContent = '0 mM';
        lblLeft.className = 'legend-scale-lbl';
      }
      if (lblRight) {
        lblRight.textContent = `${t('legend_B')} (${maxB.toFixed(1)} mM)`;
        lblRight.className = 'legend-soluteB-lbl';
      }
    } else {
      gradEl.style.background = 'linear-gradient(to right, #0077ff, #7b2cbf, #ff3344)';
      if (lblLeft) {
        lblLeft.textContent = `${t('legend_A')} ≤${maxA.toFixed(1)} mM`;
        lblLeft.className = 'legend-soluteA-lbl';
      }
      if (lblRight) {
        lblRight.textContent = `${t('legend_B')} ≤${maxB.toFixed(1)} mM`;
        lblRight.className = 'legend-soluteB-lbl';
      }
    }
  }
}
