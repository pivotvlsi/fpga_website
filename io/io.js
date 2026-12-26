'use strict';

// ============================================================
// Standalone Lattice ECP5 PIC / IOLOGIC (2x TRELLIS_IO: PIOA & PIOB) Viewer
// Exact ECP5 Architecture (TN1265):
//   - 2x PIO per PIC tile (PIOA + PIOB, or 1 LVDS differential pair)
//   - External Pad (B) with Tri-State Output Buffer (OBUF) & Input Buffer (IBUF)
//   - Output Path (I -> B): OREG + 2:1 Output Bypass Mux (OMUX) -> OBUF
//   - Tri-State Path (T -> OBUF EN): TREG + 2:1 Tri-State Bypass Mux (TMUX) -> OBUF EN
//   - Input Path (B -> O): IBUF -> DELAY + IREG + 2:1 Input Bypass Mux (IMUX) -> O
//   - Dedicated Clock Mux (GCLK0 / GCLK1) driving OREG, TREG, IREG
//   - Right-side 4-track routing channel + per-track 6-PIP crossbars (T0-T3)
// ============================================================

const नामस्थानम् = 'http://www.w3.org/2000/svg';

const स्तरविन्यासः = [
  { नाम: 'स्तर-फलक',      शीर्षकम्: 'PIC Tile Frame',              वर्णः: '#8a4f16', दृश्यम्: true },
  { नाम: 'स्तर-बाह्यपाद',  शीर्षकम्: 'External Pads (B)',           वर्णः: '#FFD27F', दृश्यम्: true },
  { नाम: 'स्तर-बफर',      शीर्षकम्: 'Buffers (IBUF / OBUF)',       वर्णः: '#E67E22', दृश्यम्: true },
  { नाम: 'स्तर-पञ्जिका',  शीर्षकम्: 'IOLOGIC Regs (OREG/TREG/IREG)', वर्णः: '#2ECC71', दृश्यम्: true },
  { नाम: 'स्तर-मुक्स',     शीर्षकम्: 'Bypass & Clock Muxes',        वर्णः: '#F5B041', दृश्यम्: true },
  { नाम: 'स्तर-स्विच',    शीर्षकम्: 'CIB / Switch Matrices',       वर्णः: '#00D4FF', दृश्यम्: true },
  { नाम: 'स्तर-तार',      शीर्षकम्: 'Routing & Global Clocks',     वर्णः: '#4A7090', दृश्यम्: true }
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
// पादचित्रणम् — Render Detailed ECP5 PIC Tile (PIOA + PIOB)
// ============================================================
function पादचित्रणम्() {
  const तन्त्रपट = document.getElementById('तन्त्रपट');
  तन्त्रपट.innerHTML = '';

  const W = 1320, H = 840;
  const tileX = 110, tileY = 60, tileW = 1040, tileH = 720;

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
  const बाह्यपादस्तर = स्तराः['स्तर-बाह्यपाद'];
  const बफरस्तर = स्तराः['स्तर-बफर'];
  const पञ्जिकास्तर = स्तराः['स्तर-पञ्जिका'];
  const मुक्सस्तर = स्तराः['स्तर-मुक्स'];
  const स्विचस्तर = स्तराः['स्तर-स्विच'];
  const तारस्तर = स्तराः['स्तर-तार'];

  // Right-side 4-track routing channel (each track t runs cleanly from T{t} top to T{t} bottom!) + GCLK0/1
  const rightChX = W - 70;
  const topChY = 44, botChY = H - 44;
  const trackOffsets = [-21, -7, 7, 21];
  const trackColors = ['#00d4ff', '#5dade2', '#48c9b0', '#f5b041'];

  trackOffsets.forEach((off, t) => {
    तारस्तर.appendChild(नवतत्त्वम्('line', {
      x1: rightChX + off, y1: topChY + off,
      x2: rightChX + off, y2: botChY + off,
      stroke: '#244b6b', 'stroke-width': '2'
    }));
  });
  [{ dx: 34, वर्णः: '#ff6b6b', नाम: 'GCLK0' }, { dx: 40, वर्णः: '#e74c3c', नाम: 'GCLK1' }].forEach((clk) => {
    तारनिर्माणम्(तारस्तर, 'line', {
      x1: rightChX + clk.dx, y1: topChY, x2: rightChX + clk.dx, y2: botChY,
      stroke: clk.वर्णः, 'stroke-width': '1.5', 'stroke-dasharray': '5,3', opacity: '0.75'
    }, clk.नाम, 'SW_TR');
  });

  // Dedicated ECP5 CIB_PIC Switchbox bridging PIC (PIOA/PIOB) <-> General Routing Channel
  const cibX = tileX + tileW + 14, cibW = 54, cibY = tileY + 20, cibH = tileH - 40;
  const cibG = नवतत्त्वम्('g', { id: 'CIB_PIC', class: 'द्वारखण्ड' });
  const cibTitle = नवतत्त्वम्('title');
  cibTitle.textContent = 'CIB_PIC — Common Interconnect Block bridging PIOA/PIOB (I, T, O) to general routing';
  cibG.appendChild(cibTitle);
  cibG.appendChild(नवतत्त्वम्('rect', {
    x: cibX, y: cibY, width: cibW, height: cibH,
    fill: '#0d2233', stroke: '#00d4ff', 'stroke-width': '1.8', rx: '6'
  }));
  const cibLbl = नवतत्त्वम्('text', {
    x: cibX + cibW / 2, y: cibY + 18, fill: '#00d4ff',
    'font-size': '10', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none'
  });
  cibLbl.textContent = 'CIB_PIC';
  cibG.appendChild(cibLbl);
  स्विचस्तर.appendChild(cibG);

  // Helper: route a PIC signal through a 4:1 CIB_PIC mux connected to ALL 4 routing tracks (T0-T3)
  const सीआईबीमार्ग = (picX, y, trackIdx, नाम, वर्णः, netName, dirIn) => {
    const mW = 30, mH = 28;
    const mX = cibX + (cibW - mW) / 2, mY = y - mH / 2;
    const mId = `CIB_${netName}`;
    // Single port wire between PIC and left side of 4:1 CIB mux
    तारनिर्माणम्(तारस्तर, 'line', { x1: picX, y1: y, x2: mX, y2: y, stroke: वर्णः, 'stroke-width': '1.8' }, netName, dirIn ? mId : netName);
    // Internal 4:1 CIB mux/switch inside CIB_PIC
    मुक्सनिर्माणम्(स्विचस्तर, mX, mY, mW, mH, नाम, `CIB_PIC 4:1 Switchbox Mux: ${netName} ↔ T0..T3`, वर्णः, mId, dirIn);
    // Fan out all 4 routing tracks (T0, T1, T2, T3) into the right side of the 4:1 CIB mux with boxed CB switches
    trackOffsets.forEach((off, t) => {
      const tapX = rightChX + off;
      const pinY = mY + 4 + (mH - 8) * (t / 3);
      तारनिर्माणम्(तारस्तर, 'line', {
        x1: mX + mW, y1: pinY, x2: tapX, y2: pinY,
        stroke: वर्णः, 'stroke-width': t === trackIdx ? '1.6' : '1.0',
        opacity: t === trackIdx ? '0.95' : '0.45'
      }, `${netName}_T${t}`, dirIn ? 'SW_TR' : mId);
      स्विचबिन्दुनिर्माणम्(तारस्तर, tapX, pinY, t === trackIdx ? वर्णः : '#4a7090');
    });
  };

  // Outer PIC Tile Frame
  फलकस्तर.appendChild(नवतत्त्वम्('rect', {
    x: tileX, y: tileY, width: tileW, height: tileH,
    fill: '#1b1306', stroke: '#E67E22', 'stroke-width': '2.5', rx: '12'
  }));
  const शीर्षक = नवतत्त्वम्('text', {
    x: tileX + 18, y: tileY + 26, fill: '#f5b041', 'font-size': '14', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none'
  });
  शीर्षक.textContent = 'ECP5 PIC Tile — 2× TRELLIS_IO + IOLOGIC (PIOA & PIOB / Differential LVDS Pair)';
  फलकस्तर.appendChild(शीर्षक);

  // 2x PIO Units stacked vertically: PIOA (top) & PIOB (bottom)
  const pioNames = ['PIOA (True / P)', 'PIOB (Comp / N)'];
  const pioYs = [tileY + 46, tileY + 382];
  const pioH = 315;

  pioYs.forEach((py, pIdx) => {
    const pName = pIdx === 0 ? 'PIOA' : 'PIOB';
    फलकस्तर.appendChild(नवतत्त्वम्('rect', {
      x: tileX + 20, y: py, width: tileW - 40, height: pioH,
      fill: '#231808', stroke: '#8a4f16', 'stroke-width': '1.5', 'stroke-dasharray': '5,3', rx: '8'
    }));
    const pLbl = नवतत्त्वम्('text', { x: tileX + 34, y: py + 20, fill: '#f5b041', 'font-size': '12', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none' });
    pLbl.textContent = pioNames[pIdx]; फलकस्तर.appendChild(pLbl);

    // 1. External Pad (B) on the left edge
    const padX = tileX - 42, padY = py + pioH / 2 - 26, padW = 54, padH = 52;
    const padId = `${pName}_PAD_B`;
    const padG = नवतत्त्वम्('g', { id: padId, class: 'द्वारखण्ड' });
    padG.appendChild(नवतत्त्वम्('rect', { x: padX, y: padY, width: padW, height: padH, fill: '#3b260a', stroke: '#ffd27f', 'stroke-width': '2.4', rx: '6' }));
    const padT = नवतत्त्वम्('text', { x: padX + padW / 2, y: padY + padH / 2 + 5, fill: '#ffd27f', 'font-size': '15', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
    padT.textContent = 'B'; padG.appendChild(padT);
    बाह्यपादस्तर.appendChild(padG);

    // 2. Tri-State Output Buffer (OBUF, top) & Input Buffer (IBUF, bottom)
    const bufX = tileX + 120;
    const obufY = py + 82, ibufY = py + 225;
    const obufId = `${pName}_OBUF`, ibufId = `${pName}_IBUF`;

    // OBUF (pointing left toward Pad B)
    const obG = नवतत्त्वम्('g', { id: obufId, class: 'द्वारखण्ड' });
    obG.appendChild(नवतत्त्वम्('polygon', {
      points: `${bufX + 52},${obufY - 26} ${bufX},${obufY} ${bufX + 52},${obufY + 26}`,
      fill: '#3b260a', stroke: '#5dade2', 'stroke-width': '2'
    }));
    const obT = नवतत्त्वम्('text', { x: bufX + 34, y: obufY + 4, fill: '#7fb3e8', 'font-size': '10', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
    obT.textContent = 'OBUF'; obG.appendChild(obT);
    बफरस्तर.appendChild(obG);

    // IBUF (pointing right into fabric)
    const ibG = नवतत्त्वम्('g', { id: ibufId, class: 'द्वारखण्ड' });
    ibG.appendChild(नवतत्त्वम्('polygon', {
      points: `${bufX},${ibufY - 26} ${bufX + 52},${ibufY} ${bufX},${ibufY + 26}`,
      fill: '#103524', stroke: '#2ECC71', 'stroke-width': '2'
    }));
    const ibT = नवतत्त्वम्('text', { x: bufX + 18, y: ibufY + 4, fill: '#6ee09e', 'font-size': '10', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
    ibT.textContent = 'IBUF'; ibG.appendChild(ibT);
    बफरस्तर.appendChild(ibG);

    // Pad B <-> OBUF & IBUF connections
    const padMidY = padY + padH / 2;
    const busX = tileX + 66;
    तारनिर्माणम्(तारस्तर, 'path', { d: `M${bufX},${obufY} L${busX},${obufY} L${busX},${padMidY} L${padX + padW},${padMidY}`, fill: 'none', stroke: '#ffd27f', 'stroke-width': '2' }, `${pName}_PAD_NET`, obufId);
    तारनिर्माणम्(तारस्तर, 'path', { d: `M${padX + padW},${padMidY} L${busX},${padMidY} L${busX},${ibufY} L${bufX},${ibufY}`, fill: 'none', stroke: '#ffd27f', 'stroke-width': '2' }, `${pName}_PAD_NET`, padId);
    तारस्तर.appendChild(नवतत्त्वम्('circle', { cx: busX, cy: padMidY, r: '3', fill: '#ffd27f', 'pointer-events': 'none' }));

    // 3. Output Path (I -> OREG + OMUX -> OBUF)
    const oregX = tileX + 560, oregY = py + 44, oregW = 96, oregH = 54;
    const oregId = `${pName}_OREG`, omuxId = `${pName}_OMUX`;
    const omuxX = tileX + 350, omuxY = obufY - 20, omuxW = 42, omuxH = 40;

    const orG = नवतत्त्वम्('g', { id: oregId, class: 'द्वारखण्ड' });
    orG.appendChild(नवतत्त्वम्('rect', { x: oregX, y: oregY, width: oregW, height: oregH, fill: '#103524', stroke: '#2ECC71', 'stroke-width': '1.8', rx: '5' }));
    orG.appendChild(नवतत्त्वम्('text', { x: oregX + oregW / 2, y: oregY + oregH / 2 + 4, fill: '#6ee09e', 'font-size': '11', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = 'OREG';
    पञ्जिकास्तर.appendChild(orG);

    मुक्सनिर्माणम्(मुक्सस्तर, omuxX, omuxY, omuxW, omuxH, 'OMUX', `${pName} Output Bypass Mux (Direct I or OREG)`, '#5dade2', omuxId, true);

    const iY = oregY + oregH / 2;
    सीआईबीमार्ग(oregX + oregW, iY, 0, 'I', '#5dade2', `${pName}_I`, true);
    तारस्तर.appendChild(नवतत्त्वम्('text', { x: tileX + tileW - 26, y: iY - 6, fill: '#5dade2', 'font-size': '11', 'font-weight': '700', 'text-anchor': 'end', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = `${pName}.I`;
    // OREG -> OMUX + Bypass -> OMUX -> OBUF
    तारनिर्माणम्(तारस्तर, 'line', { x1: oregX, y1: omuxY + 11, x2: omuxX + omuxW, y2: omuxY + 11, stroke: '#2ECC71', 'stroke-width': '1.6' }, `${pName}_OREG_Q`, oregId);
    तारनिर्माणम्(मुक्सस्तर, 'path', { d: `M${oregX + oregW + 24},${iY} L${oregX + oregW + 24},${oregY + oregH + 12} L${omuxX + omuxW + 14},${oregY + oregH + 12} L${omuxX + omuxW + 14},${omuxY + omuxH - 9} L${omuxX + omuxW},${omuxY + omuxH - 9}`, fill: 'none', stroke: '#5dade2', 'stroke-width': '1.4', 'stroke-dasharray': '4,3' }, `${pName}_I`, 'SW_TR');
    तारनिर्माणम्(तारस्तर, 'line', { x1: omuxX, y1: obufY, x2: bufX + 52, y2: obufY, stroke: '#5dade2', 'stroke-width': '1.8' }, `${pName}_OMUX_OUT`, omuxId);

    // 4. Tri-State Control Path (T -> TREG + TMUX -> OBUF EN)
    const tregX = tileX + 560, tregY = py + 126, tregW = 96, tregH = 48;
    const tregId = `${pName}_TREG`, tmuxId = `${pName}_TMUX`;
    const tmuxX = tileX + 350, tmuxY = tregY + 4, tmuxW = 42, tmuxH = 40;

    const trG = नवतत्त्वम्('g', { id: tregId, class: 'द्वारखण्ड' });
    trG.appendChild(नवतत्त्वम्('rect', { x: tregX, y: tregY, width: tregW, height: tregH, fill: '#1e1030', stroke: '#bb8fce', 'stroke-width': '1.8', rx: '5' }));
    trG.appendChild(नवतत्त्वम्('text', { x: tregX + tregW / 2, y: tregY + tregH / 2 + 4, fill: '#d2b4de', 'font-size': '11', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = 'TREG';
    पञ्जिकास्तर.appendChild(trG);

    मुक्सनिर्माणम्(मुक्सस्तर, tmuxX, tmuxY, tmuxW, tmuxH, 'TMUX', `${pName} Tri-State Bypass Mux (Direct T or TREG)`, '#bb8fce', tmuxId, true);

    const tY = tregY + tregH / 2;
    सीआईबीमार्ग(tregX + tregW, tY, 1, 'T', '#bb8fce', `${pName}_T`, true);
    तारस्तर.appendChild(नवतत्त्वम्('text', { x: tileX + tileW - 26, y: tY - 6, fill: '#bb8fce', 'font-size': '11', 'font-weight': '700', 'text-anchor': 'end', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = `${pName}.T`;
    तारनिर्माणम्(तारस्तर, 'line', { x1: tregX, y1: tmuxY + 11, x2: tmuxX + tmuxW, y2: tmuxY + 11, stroke: '#bb8fce', 'stroke-width': '1.6' }, `${pName}_TREG_Q`, tregId);
    तारनिर्माणम्(मुक्सस्तर, 'path', { d: `M${tregX + tregW + 24},${tY} L${tregX + tregW + 24},${tregY + tregH + 10} L${tmuxX + tmuxW + 14},${tregY + tregH + 10} L${tmuxX + tmuxW + 14},${tmuxY + tmuxH - 9} L${tmuxX + tmuxW},${tmuxY + tmuxH - 9}`, fill: 'none', stroke: '#bb8fce', 'stroke-width': '1.4', 'stroke-dasharray': '4,3' }, `${pName}_T`, 'SW_TR');
    // TMUX -> OBUF Tri-State Enable (bottom of OBUF triangle)
    तारनिर्माणम्(तारस्तर, 'path', { d: `M${tmuxX},${tmuxY + tmuxH / 2} L${bufX + 26},${tmuxY + tmuxH / 2} L${bufX + 26},${obufY + 14}`, fill: 'none', stroke: '#bb8fce', 'stroke-width': '1.6' }, `${pName}_TMUX_OUT`, tmuxId);

    // 5. Input Path (IBUF -> IREG + IMUX -> O)
    const iregX = tileX + 350, iregY = py + 200, iregW = 96, iregH = 54;
    const iregId = `${pName}_IREG`, imuxId = `${pName}_IMUX`;
    const imuxX = tileX + 560, imuxY = ibufY - 20, imuxW = 42, imuxH = 40;

    const irG = नवतत्त्वम्('g', { id: iregId, class: 'द्वारखण्ड' });
    irG.appendChild(नवतत्त्वम्('rect', { x: iregX, y: iregY, width: iregW, height: iregH, fill: '#103524', stroke: '#2ECC71', 'stroke-width': '1.8', rx: '5' }));
    irG.appendChild(नवतत्त्वम्('text', { x: iregX + iregW / 2, y: iregY + iregH / 2 + 4, fill: '#6ee09e', 'font-size': '11', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = 'IREG';
    पञ्जिकास्तर.appendChild(irG);

    मुक्सनिर्माणम्(मुक्सस्तर, imuxX, imuxY, imuxW, imuxH, 'IMUX', `${pName} Input Bypass Mux (Direct IBUF or IREG)`, '#2ECC71', imuxId, false);

    तारनिर्माणम्(तारस्तर, 'line', { x1: bufX + 52, y1: ibufY, x2: iregX, y2: ibufY, stroke: '#2ECC71', 'stroke-width': '1.8' }, `${pName}_IBUF_OUT`, ibufId);
    तारनिर्माणम्(तारस्तर, 'line', { x1: iregX + iregW, y1: imuxY + 11, x2: imuxX, y2: imuxY + 11, stroke: '#2ECC71', 'stroke-width': '1.6' }, `${pName}_IREG_Q`, iregId);
    तारनिर्माणम्(मुक्सस्तर, 'path', { d: `M${bufX + 120},${ibufY} L${bufX + 120},${iregY + iregH + 14} L${imuxX - 16},${iregY + iregH + 14} L${imuxX - 16},${imuxY + imuxH - 9} L${imuxX},${imuxY + imuxH - 9}`, fill: 'none', stroke: '#f5b041', 'stroke-width': '1.4', 'stroke-dasharray': '4,3' }, `${pName}_IBUF_OUT`, ibufId);

    सीआईबीमार्ग(imuxX + imuxW, ibufY, 2, 'O', '#2ECC71', `${pName}_O`, false);
    तारस्तर.appendChild(नवतत्त्वम्('text', { x: tileX + tileW - 26, y: ibufY - 6, fill: '#2ECC71', 'font-size': '11', 'font-weight': '700', 'text-anchor': 'end', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = `${pName}.O`;

    // 6. Dedicated IOLOGIC Clock Mux (GCLK0 / GCLK1 -> OREG, TREG, IREG)
    const clkMuxX = tileX + 770, clkMuxY = py + pioH - 42, clkMuxW = 46, clkMuxH = 26, clkMuxId = `${pName}_CLKMUX`;
    तारनिर्माणम्(मुक्सस्तर, 'line', { x1: rightChX + 34, y1: clkMuxY + 7, x2: clkMuxX + clkMuxW, y2: clkMuxY + 7, stroke: '#ff6b6b', 'stroke-width': '1.3' }, `${pName}_GCLK0`, 'SW_BR');
    स्विचबिन्दुनिर्माणम्(मुक्सस्तर, rightChX + 34, clkMuxY + 7, '#ff6b6b');
    तारनिर्माणम्(मुक्सस्तर, 'line', { x1: rightChX + 40, y1: clkMuxY + clkMuxH - 7, x2: clkMuxX + clkMuxW, y2: clkMuxY + clkMuxH - 7, stroke: '#e74c3c', 'stroke-width': '1.3' }, `${pName}_GCLK1`, 'SW_BR');
    स्विचबिन्दुनिर्माणम्(मुक्सस्तर, rightChX + 40, clkMuxY + clkMuxH - 7, '#e74c3c');
    मुक्सनिर्माणम्(मुक्सस्तर, clkMuxX, clkMuxY, clkMuxW, clkMuxH, 'CLK', `${pName} IOLOGIC Clock Mux (GCLK0 / GCLK1)`, '#ff6b6b', clkMuxId, true);
    तारनिर्माणम्(मुक्सस्तर, 'path', { d: `M${clkMuxX},${clkMuxY + clkMuxH / 2} L${iregX + iregW / 2},${clkMuxY + clkMuxH / 2} L${iregX + iregW / 2},${iregY + iregH}`, fill: 'none', stroke: '#ff6b6b', 'stroke-width': '1.4' }, `${pName}_CLK_NET`, clkMuxId);
  });

  // 2 Right-Side Switch Matrices (4 separate per-track crossbars T0-T3)
  [{ id: 'SW_TR', x: rightChX, y: topChY }, { id: 'SW_BR', x: rightChX, y: botChY }].forEach((c) => {
    const swSz = 66, cbSz = 13, halfCb = cbSz / 2;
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
  फलक.innerHTML = `<div class="panel-header"><span>IO Layers</span></div><div class="panel-body"></div>`;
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
  पादचित्रणम्();
});
