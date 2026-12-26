'use strict';

// ============================================================
// Standalone Lattice ECP5 EBR / BRAM (DP16KD — 18 Kbit True Dual-Port) Viewer
// Exact ECP5 Architecture (TN1264):
//   - 18,432-bit (16K + 2K parity) True Dual-Port SRAM Array
//   - Port A: ADA[13:0], DIA[17:0], DOA[17:0], CLKA, CEA, OCEA, WEA, CSA[2:0], RSTA
//   - Port B: ADB[13:0], DIB[17:0], DOB[17:0], CLKB, CEB, OCEB, WEB, CSB[2:0], RSTB
//   - Optional Output Pipeline Registers (OREG_A, OREG_B) + 2:1 Bypass Muxes
//   - Dedicated CLKA / CLKB Muxes from Global Clock lines (GCLK0 / GCLK1)
//   - Surrounding 4-track routing channels + per-track 6-PIP crossbars (T0-T3)
// ============================================================

const नामस्थानम् = 'http://www.w3.org/2000/svg';

const स्तरविन्यासः = [
  { नाम: 'स्तर-फलक',      शीर्षकम्: 'EBR Tile Frame',             वर्णः: '#6c3483', दृश्यम्: true },
  { नाम: 'स्तर-स्मृति',    शीर्षकम्: '18 Kbit SRAM Core',          वर्णः: '#9B59B6', दृश्यम्: true },
  { नाम: 'स्तर-द्वारक',    शीर्षकम्: 'Port A (Decoders & OREG_A)', वर्णः: '#4A90D9', दृश्यम्: true },
  { नाम: 'स्तर-द्वारख',    शीर्षकम्: 'Port B (Decoders & OREG_B)', वर्णः: '#2ECC71', दृश्यम्: true },
  { नाम: 'स्तर-मुक्स',     शीर्षकम्: 'Output & Clock Muxes',       वर्णः: '#F5B041', दृश्यम्: true },
  { नाम: 'स्तर-स्विच',    शीर्षकम्: 'CIB / Switch Matrices',      वर्णः: '#00D4FF', दृश्यम्: true },
  { नाम: 'स्तर-तार',      शीर्षकम्: 'Routing & Global Clocks',    वर्णः: '#4A7090', दृश्यम्: true }
];

let वर्तमानSVG = null;

function नवतत्त्वम्(टैग, गुणाः = {}) {
  const तत्त्वम् = document.createElementNS(नामस्थानम्, टैग);
  for (const [क, म] of Object.entries(गुणाः)) तत्त्वम्.setAttribute(क, म);
  return तत्त्वम्;
}

function तारनिर्माणम्(समूह, टैग, गुणाः, जालनाम, चालकid) {
  const el = नवतत्त्वम्(टैग, {
    ...गुणाः,
    class: 'सक्रियतार',
    'data-net': जालनाम,
    'data-driver': चालकid || ''
  });
  const t = नवतत्त्वम्('title');
  t.textContent = चालकid ? `Net: ${जालनाम} | Driver: ${चालकid}` : `Net: ${जालनाम}`;
  el.appendChild(t);
  समूह.appendChild(el);
}

function स्विचबिन्दुनिर्माणम्(समूह, cx, cy, वर्णः) {
  const g = नवतत्त्वम्('g', { 'pointer-events': 'none' });
  g.appendChild(नवतत्त्वम्('rect', {
    x: cx - 3.5, y: cy - 3.5, width: 7, height: 7,
    fill: '#081424', stroke: वर्णः, 'stroke-width': '1.1', rx: '1'
  }));
  g.appendChild(नवतत्त्वम्('circle', { cx, cy, r: '1.6', fill: वर्णः }));
  समूह.appendChild(g);
}

function मुक्सनिर्माणम्(समूह, x, y, w, h, नाम, शीर्षक, वर्णः, id, उल्टा = false) {
  const g = नवतत्त्वम्('g', { id, class: 'द्वारखण्ड' });
  const t = नवतत्त्वम्('title'); t.textContent = शीर्षक; g.appendChild(t);
  const pts = उल्टा
    ? `${x},${y + h * 0.18} ${x + w},${y} ${x + w},${y + h} ${x},${y + h * 0.82}`
    : `${x},${y} ${x + w},${y + h * 0.18} ${x + w},${y + h * 0.82} ${x},${y + h}`;
  g.appendChild(नवतत्त्वम्('polygon', {
    points: pts, fill: '#141e33', stroke: वर्णः, 'stroke-width': '1.6'
  }));
  const lbl = नवतत्त्वम्('text', {
    x: x + w / 2, y: y + h / 2 + 3.5, fill: वर्णः,
    'font-size': '9.5', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none'
  });
  lbl.textContent = नाम; g.appendChild(lbl);
  समूह.appendChild(g);
}

// ============================================================
// ब्रामचित्रणम् — Render Detailed ECP5 DP16KD (18 Kbit EBR) Schematic
// ============================================================
function ब्रामचित्रणम्() {
  const तन्त्रपट = document.getElementById('तन्त्रपट');
  तन्त्रपट.innerHTML = '';

  const W = 1360, H = 820;
  const padX = 110, padY = 80;
  const tileX = padX, tileY = padY;
  const tileW = W - padX * 2, tileH = H - padY * 2;

  const svg = नवतत्त्वम्('svg', {
    viewBox: `0 0 ${W} ${H}`,
    preserveAspectRatio: 'xMidYMid meet'
  });
  svg._मूलदृश्य = { x: 0, y: 0, w: W, h: H };

  const स्तराः = {};
  for (const स्तर of स्तरविन्यासः) {
    const g = नवतत्त्वम्('g', { id: स्तर.नाम });
    if (!स्तर.दृश्यम्) g.style.display = 'none';
    svg.appendChild(g);
    स्तराः[स्तर.नाम] = g;
  }

  const फलकस्तर = स्तराः['स्तर-फलक'];
  const स्मृतिस्तर = स्तराः['स्तर-स्मृति'];
  const द्वारकस्तर = स्तराः['स्तर-द्वारक'];
  const द्वारखस्तर = स्तराः['स्तर-द्वारख'];
  const मुक्सस्तर = स्तराः['स्तर-मुक्स'];
  const स्विचस्तर = स्तराः['स्तर-स्विच'];
  const तारस्तर = स्तराः['स्तर-तार'];

  // Surrounding 4-track routing channels + Dedicated Global Clock lines (GCLK0, GCLK1)
  const leftChX = 52, rightChX = W - 52;
  const topChY = 40, botChY = H - 40;
  const trackOffsets = [-21, -7, 7, 21];
  const trackColors = ['#00d4ff', '#5dade2', '#48c9b0', '#f5b041'];

  trackOffsets.forEach((off) => {
    [leftChX, rightChX].forEach((cx) => {
      तारस्तर.appendChild(नवतत्त्वम्('line', { x1: cx + off, y1: topChY, x2: cx + off, y2: botChY, stroke: '#244b6b', 'stroke-width': '2' }));
    });
    [topChY, botChY].forEach((cy) => {
      तारस्तर.appendChild(नवतत्त्वम्('line', { x1: leftChX, y1: cy + off, x2: rightChX, y2: cy + off, stroke: '#244b6b', 'stroke-width': '2' }));
    });
  });

  // Dedicated Global Clock lines (GCLK0, GCLK1) on both left & right channels
  [leftChX, rightChX].forEach((cx) => {
    const sign = cx === leftChX ? -1 : 1;
    [{ dx: sign * 34, वर्णः: '#ff6b6b', नाम: 'GCLK0' }, { dx: sign * 28, वर्णः: '#e74c3c', नाम: 'GCLK1' }].forEach((clk) => {
      तारनिर्माणम्(तारस्तर, 'line', {
        x1: cx + clk.dx, y1: topChY, x2: cx + clk.dx, y2: botChY,
        stroke: clk.वर्णः, 'stroke-width': '1.5', 'stroke-dasharray': '5,3', opacity: '0.75'
      }, `${clk.नाम}_${Math.round(cx)}`, 'SW_TL');
    });
  });

  // Outer EBR (DP16KD) Tile Frame
  फलकस्तर.appendChild(नवतत्त्वम्('rect', {
    x: tileX, y: tileY, width: tileW, height: tileH,
    fill: '#120a1f', stroke: '#9B59B6', 'stroke-width': '2.5', rx: '12'
  }));
  const शीर्षक = नवतत्त्वम्('text', {
    x: tileX + 18, y: tileY + 26, fill: '#d2b4de', 'font-size': '14', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none'
  });
  शीर्षक.textContent = 'ECP5 EBR (DP16KD) — 18,432-bit True Dual-Port SRAM · 16Kx1 / 8Kx2 / 4Kx4 / 2Kx9 / 1Kx18 / 512x36';
  फलकस्तर.appendChild(शीर्षक);

  // Center 18 Kbit SRAM Core Array
  const coreW = 320, coreH = 440;
  const coreX = W / 2 - coreW / 2, coreY = tileY + 75;
  const coreG = नवतत्त्वम्('g', { id: 'SRAM_CORE', class: 'द्वारखण्ड' });
  coreG.appendChild(नवतत्त्वम्('rect', {
    x: coreX, y: coreY, width: coreW, height: coreH,
    fill: '#1f1135', stroke: '#bb8fce', 'stroke-width': '2.2', rx: '8'
  }));
  // Subtle internal memory bank grid lines
  for (let r = 1; r < 8; r++) {
    coreG.appendChild(नवतत्त्वम्('line', {
      x1: coreX + 12, y1: coreY + (coreH / 8) * r, x2: coreX + coreW - 12, y2: coreY + (coreH / 8) * r,
      stroke: '#4a235a', 'stroke-width': '1', 'stroke-dasharray': '4,4'
    }));
  }
  const cT1 = नवतत्त्वम्('text', { x: W / 2, y: coreY + coreH / 2 - 26, fill: '#e8daef', 'font-size': '20', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
  cT1.textContent = '18 Kbit SRAM'; coreG.appendChild(cT1);
  const cT2 = नवतत्त्वम्('text', { x: W / 2, y: coreY + coreH / 2 + 2, fill: '#bb8fce', 'font-size': '13', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
  cT2.textContent = '16,384 Data + 2,048 Parity'; coreG.appendChild(cT2);
  const cT3 = नवतत्त्वम्('text', { x: W / 2, y: coreY + coreH / 2 + 28, fill: '#8e44ad', 'font-size': '11', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
  cT3.textContent = 'True Dual-Port (Port A ↔ Port B)'; coreG.appendChild(cT3);
  स्मृतिस्तर.appendChild(coreG);

  // Helper to draw Port A (left) and Port B (right) symmetrically
  const द्वारनिर्माणम् = (side) => {
    const isA = side === 'A';
    const स्तर = isA ? द्वारकस्तर : द्वारखस्तर;
    const वर्ण = isA ? '#4A90D9' : '#2ECC71';
    const भराव = isA ? '#112640' : '#0d2e1f';
    const chX = isA ? leftChX : rightChX;
    const gclk0X = isA ? leftChX - 34 : rightChX + 34;
    const gclk1X = isA ? leftChX - 28 : rightChX + 28;

    // Input/Address Decoder & Input Register block
    const inW = 155, inH = 220;
    const inX = isA ? (coreX - inW - 55) : (coreX + coreW + 55);
    const inY = coreY + 10;
    const inId = `PORT_${side}_INREG`;
    const inG = नवतत्त्वम्('g', { id: inId, class: 'द्वारखण्ड' });
    inG.appendChild(नवतत्त्वम्('rect', { x: inX, y: inY, width: inW, height: inH, fill: भराव, stroke: वर्ण, 'stroke-width': '1.8', rx: '6' }));
    const inLbl = नवतत्त्वम्('text', { x: inX + inW / 2, y: inY + 22, fill: वर्ण, 'font-size': '12', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
    inLbl.textContent = `Port ${side} Addr/In`; inG.appendChild(inLbl);
    स्तर.appendChild(inG);

    // Connect Input block to SRAM Core
    const cEdgeX = isA ? coreX : coreX + coreW;
    const inCoreX = isA ? inX + inW : inX;
    [inY + 60, inY + 115, inY + 170].forEach((py, k) => {
      तारनिर्माणम्(तारस्तर, 'line', { x1: inCoreX, y1: py, x2: cEdgeX, y2: py, stroke: वर्ण, 'stroke-width': '1.8' }, `PORT_${side}_TO_CORE_${k}`, inId);
    });

    // Port A / B input signals wired from 4-track routing channel via boxed CB switches
    const inSigs = [
      { नाम: `AD${side}[13:0]`, t: 0, y: inY + 55,  c: वर्ण },
      { नाम: `DI${side}[17:0]`, t: 1, y: inY + 95,  c: वर्ण },
      { नाम: `WE${side}`,       t: 2, y: inY + 135, c: '#f5b041' },
      { नाम: `CS${side}[2:0]`,  t: 3, y: inY + 170, c: '#bb8fce' },
      { नाम: `CE${side}`,       t: 0, y: inY + 200, c: '#a9dfbf' }
    ];
    const inOuterX = isA ? inX : inX + inW;
    inSigs.forEach((sig) => {
      const tapX = chX + trackOffsets[sig.t];
      तारनिर्माणम्(तारस्तर, 'line', { x1: tapX, y1: sig.y, x2: inOuterX, y2: sig.y, stroke: sig.c, 'stroke-width': '1.5' }, `SIG_${sig.नाम}`, isA ? 'SW_TL' : 'SW_TR');
      स्विचबिन्दुनिर्माणम्(तारस्तर, tapX, sig.y, sig.c);
      const tx = isA ? inX + 8 : inX + inW - 8;
      const anchor = isA ? 'start' : 'end';
      const lbl = नवतत्त्वम्('text', { x: tx, y: sig.y + 3.5, fill: sig.c, 'font-size': '10', 'font-weight': '700', 'text-anchor': anchor, 'font-family': 'monospace', 'pointer-events': 'none' });
      lbl.textContent = sig.नाम; inG.appendChild(lbl);
    });

    // Output Pipeline Register (OREG_A / OREG_B) + 2:1 Output Bypass Mux
    const regW = 115, regH = 95;
    const regX = isA ? (coreX - regW - 55) : (coreX + coreW + 55);
    const regY = coreY + 275;
    const regId = `OREG_${side}`;
    const regG = नवतत्त्वम्('g', { id: regId, class: 'द्वारखण्ड' });
    regG.appendChild(नवतत्त्वम्('rect', { x: regX, y: regY, width: regW, height: regH, fill: भराव, stroke: वर्ण, 'stroke-width': '1.8', rx: '6' }));
    const rLbl = नवतत्त्वम्('text', { x: regX + regW / 2, y: regY + 34, fill: वर्ण, 'font-size': '13', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
    rLbl.textContent = `OREG_${side}`; regG.appendChild(rLbl);
    const rSub = नवतत्त्वम्('text', { x: regX + regW / 2, y: regY + 56, fill: '#94a3b8', 'font-size': '9', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
    rSub.textContent = `OCE${side} · RST${side}`; regG.appendChild(rSub);
    स्तर.appendChild(regG);

    // Core -> OREG + Bypass wire -> 2:1 Output Mux
    const regCoreX = isA ? regX + regW : regX;
    const outMuxW = 42, outMuxH = 44;
    const outMuxX = isA ? (regX - outMuxW - 36) : (regX + regW + 36);
    const outMuxY = regY + regH / 2 - outMuxH / 2;
    const outMuxId = `OUTMUX_${side}`;
    const bypassY = regY + regH + 22;
    const coreOutY = regY + regH / 2;

    तारनिर्माणम्(तारस्तर, 'line', { x1: cEdgeX, y1: coreOutY, x2: regCoreX, y2: coreOutY, stroke: वर्ण, 'stroke-width': '1.8' }, `CORE_DOUT_${side}`, 'SRAM_CORE');
    const brX = isA ? (cEdgeX - 24) : (cEdgeX + 24);
    तारनिर्माणम्(मुक्सस्तर, 'path', {
      d: `M${brX},${coreOutY} L${brX},${bypassY} L${isA ? outMuxX + outMuxW + 14 : outMuxX - 14},${bypassY} L${isA ? outMuxX + outMuxW + 14 : outMuxX - 14},${outMuxY + outMuxH - 10} L${isA ? outMuxX + outMuxW : outMuxX},${outMuxY + outMuxH - 10}`,
      fill: 'none', stroke: '#f5b041', 'stroke-width': '1.4', 'stroke-dasharray': '4,3'
    }, `CORE_DOUT_${side}`, 'SRAM_CORE');
    तारनिर्माणम्(मुक्सस्तर, 'line', {
      x1: isA ? regX : regX + regW, y1: outMuxY + 12, x2: isA ? outMuxX + outMuxW : outMuxX, y2: outMuxY + 12,
      stroke: वर्ण, 'stroke-width': '1.6'
    }, `OREG_${side}_OUT`, regId);

    मुक्सनिर्माणम्(मुक्सस्तर, outMuxX, outMuxY, outMuxW, outMuxH, 'REG', `Port ${side} Output Mux (NOREG / OUTREG)`, '#f5b041', outMuxId, isA);

    // DOA / DOB output wired to routing channel via boxed CB switch
    const doTapX = chX + trackOffsets[isA ? 1 : 2];
    const muxOutX = isA ? outMuxX : outMuxX + outMuxW;
    const muxOutY = outMuxY + outMuxH / 2;
    तारनिर्माणम्(तारस्तर, 'line', { x1: muxOutX, y1: muxOutY, x2: doTapX, y2: muxOutY, stroke: वर्ण, 'stroke-width': '1.8' }, `DO${side}[17:0]`, outMuxId);
    स्विचबिन्दुनिर्माणम्(तारस्तर, doTapX, muxOutY, वर्ण);
    const doLbl = नवतत्त्वम्('text', { x: isA ? outMuxX - 10 : outMuxX + outMuxW + 10, y: muxOutY - 6, fill: वर्ण, 'font-size': '10', 'font-weight': '700', 'text-anchor': isA ? 'end' : 'start', 'font-family': 'monospace', 'pointer-events': 'none' });
    doLbl.textContent = `DO${side}[17:0]`; स्तर.appendChild(doLbl);

    // Dedicated CLKA / CLKB Mux fed from GCLK0 / GCLK1 -> feeds Port Input Reg & OREG
    const clkMuxW = 44, clkMuxH = 28;
    const clkMuxX = isA ? (tileX + 60) : (tileX + tileW - 60 - clkMuxW);
    const clkMuxY = tileY + tileH - 65;
    const clkMuxId = `CLKMUX_${side}`;
    const clkInX = isA ? clkMuxX : clkMuxX + clkMuxW;
    const clkOutX = isA ? clkMuxX + clkMuxW : clkMuxX;

    तारनिर्माणम्(मुक्सस्तर, 'line', { x1: gclk0X, y1: clkMuxY + 8, x2: clkInX, y2: clkMuxY + 8, stroke: '#ff6b6b', 'stroke-width': '1.4' }, `GCLK0_${side}`, isA ? 'SW_BL' : 'SW_BR');
    स्विचबिन्दुनिर्माणम्(मुक्सस्तर, gclk0X, clkMuxY + 8, '#ff6b6b');
    तारनिर्माणम्(मुक्सस्तर, 'line', { x1: gclk1X, y1: clkMuxY + clkMuxH - 8, x2: clkInX, y2: clkMuxY + clkMuxH - 8, stroke: '#e74c3c', 'stroke-width': '1.4' }, `GCLK1_${side}`, isA ? 'SW_BL' : 'SW_BR');
    स्विचबिन्दुनिर्माणम्(मुक्सस्तर, gclk1X, clkMuxY + clkMuxH - 8, '#e74c3c');

    मुक्सनिर्माणम्(मुक्सस्तर, clkMuxX, clkMuxY, clkMuxW, clkMuxH, `CLK${side}`, `Port ${side} Clock Mux (GCLK0 / GCLK1)`, '#ff6b6b', clkMuxId, !isA);

    // Clock output -> OREG & Input Reg
    const clkRiseX = regX + regW / 2;
    तारनिर्माणम्(मुक्सस्तर, 'path', {
      d: `M${clkOutX},${clkMuxY + clkMuxH / 2} L${clkRiseX},${clkMuxY + clkMuxH / 2} L${clkRiseX},${regY + regH}`,
      fill: 'none', stroke: '#ff6b6b', 'stroke-width': '1.5'
    }, `CLK${side}_NET`, clkMuxId);
  };

  द्वारनिर्माणम्('A');
  द्वारनिर्माणम्('B');

  // 4 Corner Switch Matrices (4 separate per-track 6-PIP crossbars T0-T3)
  const corners = [
    { id: 'SW_TL', x: leftChX,  y: topChY },
    { id: 'SW_TR', x: rightChX, y: topChY },
    { id: 'SW_BL', x: leftChX,  y: botChY },
    { id: 'SW_BR', x: rightChX, y: botChY }
  ];
  const swSz = 66, cbSz = 13, halfCb = cbSz / 2;
  corners.forEach((c) => {
    const swG = नवतत्त्वम्('g', { id: c.id, class: 'द्वारखण्ड' });
    swG.appendChild(नवतत्त्वम्('rect', { x: c.x - swSz / 2, y: c.y - swSz / 2, width: swSz, height: swSz, fill: '#081424', stroke: '#1e3a5f', 'stroke-width': '1.2', 'stroke-dasharray': '4,3', rx: '6' }));
    trackOffsets.forEach((off, t) => {
      const cx = c.x + off, cy = c.y + off, col = trackColors[t];
      swG.appendChild(नवतत्त्वम्('rect', { x: cx - halfCb, y: cy - halfCb, width: cbSz, height: cbSz, fill: '#0d2233', stroke: col, 'stroke-width': '1.3', rx: '2' }));
      swG.appendChild(नवतत्त्वम्('line', { x1: cx - halfCb, y1: cy, x2: cx + halfCb, y2: cy, stroke: col, 'stroke-width': '0.9', opacity: '0.75', 'pointer-events': 'none' }));
      swG.appendChild(नवतत्त्वम्('line', { x1: cx, y1: cy - halfCb, x2: cx, y2: cy + halfCb, stroke: col, 'stroke-width': '0.9', opacity: '0.75', 'pointer-events': 'none' }));
      const tLbl = नवतत्त्वम्('text', { x: cx, y: cy + 2.2, fill: '#ffffff', 'font-size': '5.5', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
      tLbl.textContent = `T${t}`; swG.appendChild(tLbl);
    });
    स्विचस्तर.appendChild(swG);
  });

  तन्त्रपट.appendChild(svg);
  वर्तमानSVG = svg;
  दृश्यनियन्त्रणम्(svg);
  तारचयननियन्त्रणम्(svg);
  उपकरणपट्टस्थापनम्(svg);
}

// ============================================================
// Click wire -> highlight net + previous (driving) gate
// ============================================================
function तारचयननियन्त्रणम्(svg) {
  svg.addEventListener('click', (e) => {
    svg.querySelectorAll('.प्रकाशित-तार').forEach((el) => el.classList.remove('प्रकाशित-तार'));
    svg.querySelectorAll('.प्रकाशित-द्वार').forEach((el) => el.classList.remove('प्रकाशित-द्वार'));
    const तार = e.target.closest('.सक्रियतार');
    if (!तार) return;
    const जालनाम = तार.getAttribute('data-net');
    const चालकid = तार.getAttribute('data-driver');
    if (जालनाम) {
      svg.querySelectorAll(`.सक्रियतार[data-net="${जालनाम}"]`).forEach((el) => el.classList.add('प्रकाशित-तार'));
    } else {
      तार.classList.add('प्रकाशित-तार');
    }
    if (चालकid) {
      const चालकद्वार = svg.getElementById(चालकid);
      if (चालकद्वार) चालकद्वार.classList.add('प्रकाशित-द्वार');
    }
  });
}

// ============================================================
// Zoom, Pan, Toolbar, Sidebar Layers, Keyboard Shortcuts
// ============================================================
function आकारपरिवर्तनम्(svg, गुणक, केन्द्रक्ष, केन्द्रय) {
  const vb = svg.viewBox.baseVal;
  const मूल = svg._मूलदृश्य;
  const नूतनचौ = vb.width * गुणक, नूतनऊँ = vb.height * गुणक;
  if (नूतनचौ < मूल.w * 0.1 || नूतनचौ > मूल.w * 4) return;
  vb.x = केन्द्रक्ष - (केन्द्रक्ष - vb.x) * गुणक;
  vb.y = केन्द्रय - (केन्द्रय - vb.y) * गुणक;
  vb.width = नूतनचौ;
  vb.height = नूतनऊँ;
}

function दृश्यसमायोजनम्(svg) {
  const vb = svg.viewBox.baseVal;
  const मूल = svg._मूलदृश्य;
  vb.x = मूल.x; vb.y = मूल.y; vb.width = मूल.w; vb.height = मूल.h;
}

function दृश्यनियन्त्रणम्(svg) {
  svg.addEventListener('wheel', (e) => {
    e.preventDefault();
    const vb = svg.viewBox.baseVal;
    const rect = svg.getBoundingClientRect();
    if (e.ctrlKey) {
      const गुणक = e.deltaY > 0 ? 1.15 : 0.87;
      const cx = vb.x + ((e.clientX - rect.left) / rect.width) * vb.width;
      const cy = vb.y + ((e.clientY - rect.top) / rect.height) * vb.height;
      आकारपरिवर्तनम्(svg, गुणक, cx, cy);
    } else {
      vb.x += (e.deltaX / rect.width) * vb.width;
      vb.y += (e.deltaY / rect.height) * vb.height;
    }
  }, { passive: false });

  let खींच = false, आरम्भक्ष = 0, आरम्भय = 0;
  svg.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    खींच = true; आरम्भक्ष = e.clientX; आरम्भय = e.clientY;
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener('pointermove', (e) => {
    if (!खींच) return;
    const vb = svg.viewBox.baseVal;
    const rect = svg.getBoundingClientRect();
    vb.x -= ((e.clientX - आरम्भक्ष) / rect.width) * vb.width;
    vb.y -= ((e.clientY - आरम्भय) / rect.height) * vb.height;
    आरम्भक्ष = e.clientX; आरम्भय = e.clientY;
  });
  svg.addEventListener('pointerup', () => { खींच = false; });
}

function उपकरणपट्टस्थापनम्(svg) {
  document.getElementById('विस्तारबटन').onclick = () => {
    const vb = svg.viewBox.baseVal;
    आकारपरिवर्तनम्(svg, 0.8, vb.x + vb.width / 2, vb.y + vb.height / 2);
  };
  document.getElementById('सङ्कोचबटन').onclick = () => {
    const vb = svg.viewBox.baseVal;
    आकारपरिवर्तनम्(svg, 1.25, vb.x + vb.width / 2, vb.y + vb.height / 2);
  };
  document.getElementById('दृश्यसमायोजन').onclick = () => दृश्यसमायोजनम्(svg);
}

function स्तरफलकनिर्माणम्() {
  const फलक = document.getElementById('स्तरफलक');
  फलक.innerHTML = `<div class="panel-header"><span>BRAM Layers</span></div><div class="panel-body"></div>`;
  const शरीर = फलक.querySelector('.panel-body');

  for (const स्तर of स्तरविन्यासः) {
    const पंक्ति = document.createElement('label');
    पंक्ति.className = 'layer-row';
    पंक्ति.innerHTML = `
      <div class="layer-swatch" style="background:${स्तर.वर्णः}"></div>
      <span>${स्तर.शीर्षकम्}</span>
      <input type="checkbox" ${स्तर.दृश्यम् ? 'checked' : ''}>
      <span class="chk"></span>
    `;
    पंक्ति.querySelector('input').addEventListener('change', (e) => {
      स्तर.दृश्यम् = e.target.checked;
      const g = document.getElementById(स्तर.नाम);
      if (g) g.style.display = स्तर.दृश्यम् ? 'inline' : 'none';
    });
    शरीर.appendChild(पंक्ति);
  }
}

document.addEventListener('keydown', (e) => {
  if (!वर्तमानSVG) return;
  const vb = वर्तमानSVG.viewBox.baseVal;
  const stepX = vb.width * 0.08, stepY = vb.height * 0.08;
  if (e.key === '+' || e.key === '=') आकारपरिवर्तनम्(वर्तमानSVG, 0.8, vb.x + vb.width / 2, vb.y + vb.height / 2);
  else if (e.key === '-') आकारपरिवर्तनम्(वर्तमानSVG, 1.25, vb.x + vb.width / 2, vb.y + vb.height / 2);
  else if (e.key === 'f' || e.key === 'F') दृश्यसमायोजनम्(वर्तमानSVG);
  else if (e.key === 'ArrowLeft') { e.preventDefault(); vb.x -= stepX; }
  else if (e.key === 'ArrowRight') { e.preventDefault(); vb.x += stepX; }
  else if (e.key === 'ArrowUp') { e.preventDefault(); vb.y -= stepY; }
  else if (e.key === 'ArrowDown') { e.preventDefault(); vb.y += stepY; }
});

document.addEventListener('DOMContentLoaded', () => {
  स्तरफलकनिर्माणम्();
  ब्रामचित्रणम्();
});
