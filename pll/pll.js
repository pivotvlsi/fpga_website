'use strict';

// ============================================================
// Standalone Lattice ECP5 sysCLOCK PLL (EHXPLLL) Viewer
// Exact ECP5 Architecture (TN1263):
//   - Reference Clock Input (CLKI) -> CLKI_DIV (M-Divider, 1..128) -> PFD
//   - Feedback Path (CLKFB / internal CLKOP..CLKOS3) -> FB_MUX -> CLKFB_DIV (N-Divider) -> PFD
//   - Core Analog Loop: PFD -> Charge Pump (CP) -> Loop Filter (LF) -> VCO (400-800 MHz)
//   - Lock Detector (LOCK) + Dynamic Phase Shift Control (RST, STDBY, PHASE*)
//   - 4 Output Dividers: CLKOP_DIV, CLKOS_DIV, CLKOS2_DIV, CLKOS3_DIV (with phase/enable)
//   - Dedicated CIB_PLL Switchboxes (4:1 muxes -> T0..T3) + Primary Clock Tree (GCLK0/GCLK1)
// ============================================================

const नामस्थानम् = 'http://www.w3.org/2000/svg';

const स्तरविन्यासः = [
  { नाम: 'स्तर-फलक',      शीर्षकम्: 'EHXPLLL Tile Frame',          वर्णः: '#e74c3c', दृश्यम्: true },
  { नाम: 'स्तर-विभाजक',   शीर्षकम्: 'Input & Output Dividers',     वर्णः: '#5dade2', दृश्यम्: true },
  { नाम: 'स्तर-लूप',      शीर्षकम्: 'Analog Loop (PFD/CP/LF/VCO)', वर्णः: '#ff6b6b', दृश्यम्: true },
  { नाम: 'स्तर-मुक्स',     शीर्षकम्: 'Feedback & Control Muxes',    वर्णः: '#f5b041', दृश्यम्: true },
  { नाम: 'स्तर-स्विच',    शीर्षकम्: 'CIB_PLL & Crossbars (T0-T3)', वर्णः: '#00d4ff', दृश्यम्: true },
  { नाम: 'स्तर-तार',      शीर्षकम्: 'Routing & Global Clocks',     वर्णः: '#4a7090', दृश्यम्: true }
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
    'font-size': '9', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none'
  });
  lbl.textContent = नाम; g.appendChild(lbl);
  समूह.appendChild(g);
}

function खण्डनिर्माणम्(समूह, x, y, w, h, नाम, उपनाम, भरण, सीमा, पाठवर्ण, id) {
  const g = नवतत्त्वम्('g', { id, class: 'द्वारखण्ड' });
  const t = नवतत्त्वम्('title'); t.textContent = उपनाम ? `${नाम} — ${उपनाम}` : नाम; g.appendChild(t);
  g.appendChild(नवतत्त्वम्('rect', { x, y, width: w, height: h, fill: भरण, stroke: सीमा, 'stroke-width': '1.8', rx: '6' }));
  g.appendChild(नवतत्त्वम्('text', {
    x: x + w / 2, y: y + (उपनाम ? h / 2 - 2 : h / 2 + 4), fill: पाठवर्ण,
    'font-size': '11.5', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none'
  })).textContent = नाम;
  if (उपनाम) {
    g.appendChild(नवतत्त्वम्('text', {
      x: x + w / 2, y: y + h / 2 + 12, fill: '#94a3b8',
      'font-size': '9', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none'
    })).textContent = उपनाम;
  }
  समूह.appendChild(g);
}

// ============================================================
// घटिजनित्रचित्रणम् — Render Detailed ECP5 EHXPLLL + CIB_PLL
// ============================================================
function घटिजनित्रचित्रणम्() {
  const तन्त्रपट = document.getElementById('तन्त्रपट');
  तन्त्रपट.innerHTML = '';

  const W = 1480, H = 820;
  const tileX = 165, tileY = 65, tileW = 1150, tileH = 690;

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
  const विभाजकस्तर = स्तराः['स्तर-विभाजक'];
  const लूपस्तर = स्तराः['स्तर-लूप'];
  const मुक्सस्तर = स्तराः['स्तर-मुक्स'];
  const स्विचस्तर = स्तराः['स्तर-स्विच'];
  const तारस्तर = स्तराः['स्तर-तार'];

  const leftChX = 58, rightChX = W - 64;
  const topChY = 44, botChY = H - 44;
  const trackOffsets = [-21, -7, 7, 21];
  const trackColors = ['#00d4ff', '#5dade2', '#48c9b0', '#f5b041'];

  // Left & Right 4-track routing channels (exact T0..T3 alignment)
  [leftChX, rightChX].forEach((cx) => {
    trackOffsets.forEach((off) => {
      तारस्तर.appendChild(नवतत्त्वम्('line', {
        x1: cx + off, y1: topChY + off, x2: cx + off, y2: botChY + off,
        stroke: '#244b6b', 'stroke-width': '2'
      }));
    });
  });

  // Right-side Primary Global Clock Spine (GCLK0, GCLK1) driven by CLKOP / CLKOS
  [{ dx: 34, वर्णः: '#ff6b6b', नाम: 'GCLK0' }, { dx: 42, वर्णः: '#e74c3c', नाम: 'GCLK1' }].forEach((clk) => {
    तारनिर्माणम्(तारस्तर, 'line', {
      x1: rightChX + clk.dx, y1: topChY, x2: rightChX + clk.dx, y2: botChY,
      stroke: clk.वर्णः, 'stroke-width': '1.8', 'stroke-dasharray': '5,3', opacity: '0.85'
    }, clk.नाम, clk.नाम === 'GCLK0' ? 'CLKOP_DIV' : 'CLKOS_DIV');
  });

  // Left & Right CIB_PLL Switchboxes
  const cibLW = 52, cibLX = tileX - cibLW - 12;
  const cibRW = 52, cibRX = tileX + tileW + 12;
  [
    { id: 'CIB_PLL_L', x: cibLX, w: cibLW, lbl: 'CIB_L' },
    { id: 'CIB_PLL_R', x: cibRX, w: cibRW, lbl: 'CIB_R' }
  ].forEach((c) => {
    const cg = नवतत्त्वम्('g', { id: c.id, class: 'द्वारखण्ड' });
    cg.appendChild(नवतत्त्वम्('rect', { x: c.x, y: tileY + 18, width: c.w, height: tileH - 36, fill: '#0d2233', stroke: '#00d4ff', 'stroke-width': '1.6', rx: '6' }));
    cg.appendChild(नवतत्त्वम्('text', { x: c.x + c.w / 2, y: tileY + 34, fill: '#00d4ff', 'font-size': '9.5', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = c.lbl;
    स्विचस्तर.appendChild(cg);
  });

  // Helper: Left CIB_PLL 4:1 mux (T0..T3 -> EHXPLLL input)
  const वामसीआईबी = (dstX, y, trackIdx, नाम, वर्णः, netName) => {
    const mW = 28, mH = 26, mX = cibLX + (cibLW - mW) / 2, mY = y - mH / 2, mId = `CIBL_${netName}`;
    trackOffsets.forEach((off, t) => {
      const tapX = leftChX + off, pinY = mY + 4 + (mH - 8) * (t / 3);
      तारनिर्माणम्(तारस्तर, 'line', {
        x1: tapX, y1: pinY, x2: mX, y2: pinY,
        stroke: वर्णः, 'stroke-width': t === trackIdx ? '1.6' : '0.95', opacity: t === trackIdx ? '0.95' : '0.42'
      }, `${netName}_T${t}`, 'SW_TL');
      स्विचबिन्दुनिर्माणम्(तारस्तर, tapX, pinY, t === trackIdx ? वर्णः : '#4a7090');
    });
    मुक्सनिर्माणम्(स्विचस्तर, mX, mY, mW, mH, नाम, `CIB_PLL 4:1 Input Mux: T0..T3 -> ${netName}`, वर्णः, mId, false);
    तारनिर्माणम्(तारस्तर, 'line', { x1: mX + mW, y1: y, x2: dstX, y2: y, stroke: वर्णः, 'stroke-width': '1.8' }, netName, mId);
  };

  // Helper: Right CIB_PLL 4:1 mux (EHXPLLL output -> T0..T3)
  const दक्षिणसीआईबी = (srcX, y, trackIdx, नाम, वर्णः, netName, drvId) => {
    const mW = 28, mH = 26, mX = cibRX + (cibRW - mW) / 2, mY = y - mH / 2, mId = `CIBR_${netName}`;
    तारनिर्माणम्(तारस्तर, 'line', { x1: srcX, y1: y, x2: mX, y2: y, stroke: वर्णः, 'stroke-width': '1.8' }, netName, drvId);
    मुक्सनिर्माणम्(स्विचस्तर, mX, mY, mW, mH, नाम, `CIB_PLL 4:1 Output Mux: ${netName} -> T0..T3`, वर्णः, mId, false);
    trackOffsets.forEach((off, t) => {
      const tapX = rightChX + off, pinY = mY + 4 + (mH - 8) * (t / 3);
      तारनिर्माणम्(तारस्तर, 'line', {
        x1: mX + mW, y1: pinY, x2: tapX, y2: pinY,
        stroke: वर्णः, 'stroke-width': t === trackIdx ? '1.6' : '0.95', opacity: t === trackIdx ? '0.95' : '0.42'
      }, `${netName}_T${t}`, mId);
      स्विचबिन्दुनिर्माणम्(तारस्तर, tapX, pinY, t === trackIdx ? वर्णः : '#4a7090');
    });
  };

  // Outer EHXPLLL Tile Frame
  फलकस्तर.appendChild(नवतत्त्वम्('rect', {
    x: tileX, y: tileY, width: tileW, height: tileH,
    fill: '#1a0b0e', stroke: '#e74c3c', 'stroke-width': '2.5', rx: '12'
  }));
  फलकस्तर.appendChild(नवतत्त्वम्('text', {
    x: tileX + 18, y: tileY + 28, fill: '#ff6b6b', 'font-size': '14', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none'
  })).textContent = 'ECP5 sysCLOCK PLL — EHXPLLL (VCO 400–800 MHz, 4× Output Dividers + Dynamic Phase Shift)';

  // 1. Reference Input Divider (CLKI_DIV)
  const mDivX = tileX + 70, mDivY = tileY + 110, mDivW = 115, mDivH = 64;
  खण्डनिर्माणम्(विभाजकस्तर, mDivX, mDivY, mDivW, mDivH, 'CLKI_DIV', 'M (1–128)', '#0d2233', '#5dade2', '#7fb3e8', 'CLKI_DIV');
  वामसीआईबी(mDivX, mDivY + mDivH / 2, 0, 'CI', '#5dade2', 'CLKI');
  तारस्तर.appendChild(नवतत्त्वम्('text', { x: tileX + 14, y: mDivY + mDivH / 2 - 8, fill: '#5dade2', 'font-size': '11', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = 'CLKI';

  // 2. Feedback Mux (FB_MUX) + Feedback Divider (CLKFB_DIV)
  const fbMuxX = tileX + 70, fbMuxY = tileY + 255, fbMuxW = 46, fbMuxH = 64;
  मुक्सनिर्माणम्(मुक्सस्तर, fbMuxX, fbMuxY, fbMuxW, fbMuxH, 'FB', 'Feedback Clock Mux (EXT CLKFB / INT CLKOP..CLKOS3)', '#f5b041', 'FB_MUX', false);
  वामसीआईबी(fbMuxX, fbMuxY + 18, 1, 'FB', '#f5b041', 'CLKFB');
  तारस्तर.appendChild(नवतत्त्वम्('text', { x: tileX + 14, y: fbMuxY + 10, fill: '#f5b041', 'font-size': '10.5', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = 'CLKFB';

  const nDivX = tileX + 146, nDivY = tileY + 255, nDivW = 115, nDivH = 64;
  खण्डनिर्माणम्(विभाजकस्तर, nDivX, nDivY, nDivW, nDivH, 'CLKFB_DIV', 'N (1–128)', '#0d2233', '#f5b041', '#f8c471', 'CLKFB_DIV');
  तारनिर्माणम्(तारस्तर, 'line', { x1: fbMuxX + fbMuxW, y1: fbMuxY + fbMuxH / 2, x2: nDivX, y2: nDivY + nDivH / 2, stroke: '#f5b041', 'stroke-width': '1.8' }, 'FB_MUX_OUT', 'FB_MUX');

  // 3. Core Analog Loop: PFD -> CP -> LF -> VCO
  const pfdX = tileX + 315, pfdY = tileY + 150, pfdW = 96, pfdH = 110;
  खण्डनिर्माणम्(लूपस्तर, pfdX, pfdY, pfdW, pfdH, 'PFD', 'Phase-Freq Det', '#2c0f15', '#ff6b6b', '#ff8787', 'PFD');
  तारनिर्माणम्(तारस्तर, 'path', { d: `M${mDivX + mDivW},${mDivY + mDivH / 2} L${pfdX - 24},${mDivY + mDivH / 2} L${pfdX - 24},${pfdY + 28} L${pfdX},${pfdY + 28}`, fill: 'none', stroke: '#5dade2', 'stroke-width': '1.8' }, 'REF_CLK', 'CLKI_DIV');
  तारनिर्माणम्(तारस्तर, 'path', { d: `M${nDivX + nDivW},${nDivY + nDivH / 2} L${pfdX - 24},${nDivY + nDivH / 2} L${pfdX - 24},${pfdY + pfdH - 28} L${pfdX},${pfdY + pfdH - 28}`, fill: 'none', stroke: '#f5b041', 'stroke-width': '1.8' }, 'FB_CLK', 'CLKFB_DIV');

  const cpX = tileX + 455, cpY = tileY + 168, cpW = 86, cpH = 74;
  खण्डनिर्माणम्(लूपस्तर, cpX, cpY, cpW, cpH, 'CP', 'Charge Pump', '#2c0f15', '#e74c3c', '#ff8787', 'CP');
  तारनिर्माणम्(तारस्तर, 'line', { x1: pfdX + pfdW, y1: pfdY + pfdH / 2, x2: cpX, y2: cpY + cpH / 2, stroke: '#ff6b6b', 'stroke-width': '1.8' }, 'PFD_UP_DN', 'PFD');

  const lfX = tileX + 580, lfY = tileY + 168, lfW = 86, lfH = 74;
  खण्डनिर्माणम्(लूपस्तर, lfX, lfY, lfW, lfH, 'LPF', 'Loop Filter', '#2c0f15', '#e74c3c', '#ff8787', 'LPF');
  तारनिर्माणम्(तारस्तर, 'line', { x1: cpX + cpW, y1: cpY + cpH / 2, x2: lfX, y2: lfY + lfH / 2, stroke: '#ff6b6b', 'stroke-width': '1.8' }, 'CP_OUT', 'CP');

  const vcoX = tileX + 705, vcoY = tileY + 150, vcoW = 115, vcoH = 110;
  खण्डनिर्माणम्(लूपस्तर, vcoX, vcoY, vcoW, vcoH, 'VCO', '400–800 MHz', '#3b1118', '#ff6b6b', '#ffb3b3', 'VCO');
  तारनिर्माणम्(तारस्तर, 'line', { x1: lfX + lfW, y1: lfY + lfH / 2, x2: vcoX, y2: vcoY + vcoH / 2, stroke: '#ff6b6b', 'stroke-width': '2' }, 'VCTRL', 'LPF');

  // 4. Lock Detector + Control Block (RST, STDBY, Dynamic Phase Shift)
  const lockX = tileX + 455, lockY = tileY + 410, lockW = 135, lockH = 68;
  खण्डनिर्माणम्(लूपस्तर, lockX, lockY, lockW, lockH, 'LOCK DET', 'Phase Lock', '#103524', '#2ecc71', '#6ee09e', 'LOCK_DET');
  तारनिर्माणम्(तारस्तर, 'path', { d: `M${pfdX + pfdW / 2},${pfdY + pfdH} L${pfdX + pfdW / 2},${lockY + lockH / 2} L${lockX},${lockY + lockH / 2}`, fill: 'none', stroke: '#2ecc71', 'stroke-width': '1.6', 'stroke-dasharray': '4,3' }, 'PFD_LOCK', 'PFD');
  दक्षिणसीआईबी(lockX + lockW, lockY + lockH / 2, 3, 'LK', '#2ecc71', 'LOCK', 'LOCK_DET');
  तारस्तर.appendChild(नवतत्त्वम्('text', { x: tileX + tileW - 14, y: lockY + lockH / 2 - 8, fill: '#2ecc71', 'font-size': '11', 'font-weight': '700', 'text-anchor': 'end', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = 'LOCK';

  const ctrlX = tileX + 146, ctrlY = tileY + 475, ctrlW = 240, ctrlH = 120;
  खण्डनिर्माणम्(मुक्सस्तर, ctrlX, ctrlY, ctrlW, ctrlH, 'PLL CTRL & PHASE', 'RST / STDBY / PHASESEL / STEP', '#1e1030', '#bb8fce', '#d2b4de', 'PLL_CTRL');
  वामसीआईबी(ctrlX, ctrlY + 32, 2, 'RS', '#bb8fce', 'RST');
  वामसीआईबी(ctrlX, ctrlY + 86, 3, 'PH', '#bb8fce', 'PHASE_CTRL');
  तारस्तर.appendChild(नवतत्त्वम्('text', { x: tileX + 14, y: ctrlY + 24, fill: '#bb8fce', 'font-size': '10.5', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = 'RST/STDBY';
  तारस्तर.appendChild(नवतत्त्वम्('text', { x: tileX + 14, y: ctrlY + 78, fill: '#bb8fce', 'font-size': '10.5', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = 'PHASE[3:0]';
  तारनिर्माणम्(तारस्तर, 'path', { d: `M${ctrlX + ctrlW},${ctrlY + ctrlH / 2} L${vcoX + vcoW / 2},${ctrlY + ctrlH / 2} L${vcoX + vcoW / 2},${vcoY + vcoH}`, fill: 'none', stroke: '#bb8fce', 'stroke-width': '1.5', 'stroke-dasharray': '4,3' }, 'PHASE_BUS', 'PLL_CTRL');

  // 5. Four Output Dividers (CLKOP, CLKOS, CLKOS2, CLKOS3) driven by VCO
  const outs = [
    { नाम: 'CLKOP',  id: 'CLKOP_DIV',  y: tileY + 85,  वर्णः: '#ff6b6b', t: 0, gclkDx: 34 },
    { नाम: 'CLKOS',  id: 'CLKOS_DIV',  y: tileY + 205, वर्णः: '#e74c3c', t: 1, gclkDx: 42 },
    { नाम: 'CLKOS2', id: 'CLKOS2_DIV', y: tileY + 325, वर्णः: '#5dade2', t: 2, gclkDx: null },
    { नाम: 'CLKOS3', id: 'CLKOS3_DIV', y: tileY + 515, वर्णः: '#48c9b0', t: 3, gclkDx: null }
  ];
  const oDivX = tileX + 905, oDivW = 145, oDivH = 68;
  const vcoBusX = tileX + 862;
  तारनिर्माणम्(तारस्तर, 'line', { x1: vcoX + vcoW, y1: vcoY + vcoH / 2, x2: vcoBusX, y2: vcoY + vcoH / 2, stroke: '#ff6b6b', 'stroke-width': '2.2' }, 'VCO_CLK', 'VCO');
  तारनिर्माणम्(तारस्तर, 'line', { x1: vcoBusX, y1: outs[0].y + oDivH / 2, x2: vcoBusX, y2: outs[3].y + oDivH / 2, stroke: '#ff6b6b', 'stroke-width': '2.2' }, 'VCO_CLK', 'VCO');

  outs.forEach((o) => {
    const midY = o.y + oDivH / 2;
    तारनिर्माणम्(तारस्तर, 'line', { x1: vcoBusX, y1: midY, x2: oDivX, y2: midY, stroke: '#ff6b6b', 'stroke-width': '1.8' }, 'VCO_CLK', 'VCO');
    खण्डनिर्माणम्(विभाजकस्तर, oDivX, o.y, oDivW, oDivH, o.id, 'DIV (1–128) + EN', '#0d2233', o.वर्णः, o.वर्णः, o.id);
    दक्षिणसीआईबी(oDivX + oDivW, midY, o.t, o.नाम.slice(-2), o.वर्णः, o.नाम, o.id);
    तारस्तर.appendChild(नवतत्त्वम्('text', { x: tileX + tileW - 12, y: midY - 8, fill: o.वर्णः, 'font-size': '11', 'font-weight': '700', 'text-anchor': 'end', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = o.नाम;

    // Dedicated Primary Clock Spine taps for CLKOP -> GCLK0 and CLKOS -> GCLK1
    if (o.gclkDx !== null) {
      const gx = rightChX + o.gclkDx;
      तारनिर्माणम्(तारस्तर, 'line', { x1: oDivX + oDivW, y1: midY + 14, x2: gx, y2: midY + 14, stroke: o.वर्णः, 'stroke-width': '1.6', 'stroke-dasharray': '4,2' }, `${o.नाम}_GCLK`, o.id);
      स्विचबिन्दुनिर्माणम्(तारस्तर, gx, midY + 14, o.वर्णः);
    }
  });

  // Internal Feedback Loop: CLKOP -> FB_MUX
  तारनिर्माणम्(मुक्सस्तर, 'path', {
    d: `M${oDivX + oDivW + 8},${outs[0].y + oDivH / 2} L${oDivX + oDivW + 8},${tileY + 650} L${fbMuxX - 18},${tileY + 650} L${fbMuxX - 18},${fbMuxY + fbMuxH - 16} L${fbMuxX},${fbMuxY + fbMuxH - 16}`,
    fill: 'none', stroke: '#f5b041', 'stroke-width': '1.5', 'stroke-dasharray': '5,3'
  }, 'INT_FB_CLKOP', 'CLKOP_DIV');

  // 4 Corner Switch Matrices (4 separate per-track crossbars T0-T3)
  [
    { id: 'SW_TL', x: leftChX,  y: topChY },
    { id: 'SW_BL', x: leftChX,  y: botChY },
    { id: 'SW_TR', x: rightChX, y: topChY },
    { id: 'SW_BR', x: rightChX, y: botChY }
  ].forEach((c) => {
    const swSz = 66, cbSz = 13, halfCb = cbSz / 2;
    const swG = नवतत्त्वम्('g', { id: c.id, class: 'द्वारखण्ड' });
    swG.appendChild(नवतत्त्वम्('rect', { x: c.x - swSz / 2, y: c.y - swSz / 2, width: swSz, height: swSz, fill: '#081424', stroke: '#1e3a5f', 'stroke-width': '1.2', 'stroke-dasharray': '4,3', rx: '6' }));
    trackOffsets.forEach((off, t) => {
      const cx = c.x + off, cy = c.y + off, col = trackColors[t];
      swG.appendChild(नवतत्त्वम्('rect', { x: cx - halfCb, y: cy - halfCb, width: cbSz, height: cbSz, fill: '#0d2233', stroke: col, 'stroke-width': '1.3', rx: '2' }));
      swG.appendChild(नवतत्त्वम्('line', { x1: cx - halfCb, y1: cy, x2: cx + halfCb, y2: cy, stroke: col, 'stroke-width': '0.9', opacity: '0.75', 'pointer-events': 'none' }));
      swG.appendChild(नवतत्त्वम्('line', { x1: cx, y1: cy - halfCb, x2: cx, y2: cy + halfCb, stroke: col, 'stroke-width': '0.9', opacity: '0.75', 'pointer-events': 'none' }));
      swG.appendChild(नवतत्त्वम्('text', { x: cx, y: cy + 2.2, fill: '#ffffff', 'font-size': '5.5', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = `T${t}`;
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
function दृश्यनियन्त्रणम्(svg) {
  const मूल = svg._मूलदृश्य;
  const vb = { x: मूल.x, y: मूल.y, width: मूल.w, height: मूल.h };
  const अद्यतन = () => svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.width} ${vb.height}`);

  svg._दृश्यविस्तार = (गुणक) => {
    const nw = Math.max(मूल.w * 0.08, Math.min(मूल.w * 2, vb.width * गुणक));
    const nh = Math.max(मूल.h * 0.08, Math.min(मूल.h * 2, vb.height * गुणक));
    vb.x += (vb.width - nw) / 2;
    vb.y += (vb.height - nh) / 2;
    vb.width = nw; vb.height = nh;
    अद्यतन();
  };
  svg._दृश्यसमायोजन = () => {
    vb.x = मूल.x; vb.y = मूल.y; vb.width = मूल.w; vb.height = मूल.h;
    अद्यतन();
  };

  svg.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (e.ctrlKey) {
      const r = svg.getBoundingClientRect();
      const fx = (e.clientX - r.left) / r.width;
      const fy = (e.clientY - r.top) / r.height;
      const गुणक = e.deltaY > 0 ? 1.15 : 0.87;
      const nw = Math.max(मूल.w * 0.08, Math.min(मूल.w * 2, vb.width * गुणक));
      const nh = Math.max(मूल.h * 0.08, Math.min(मूल.h * 2, vb.height * गुणक));
      vb.x += (vb.width - nw) * fx;
      vb.y += (vb.height - nh) * fy;
      vb.width = nw; vb.height = nh;
    } else {
      vb.x += e.deltaX * (vb.width / svg.clientWidth);
      vb.y += e.deltaY * (vb.height / svg.clientHeight);
    }
    अद्यतन();
  }, { passive: false });

  let खींच = false, sx = 0, sy = 0, bx = 0, by = 0;
  svg.addEventListener('mousedown', (e) => { खींच = true; sx = e.clientX; sy = e.clientY; bx = vb.x; by = vb.y; });
  window.addEventListener('mousemove', (e) => {
    if (!खींच) return;
    vb.x = bx - (e.clientX - sx) * (vb.width / svg.clientWidth);
    vb.y = by - (e.clientY - sy) * (vb.height / svg.clientHeight);
    अद्यतन();
  });
  window.addEventListener('mouseup', () => { खींच = false; });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  { vb.x -= vb.width * 0.08; अद्यतन(); }
    if (e.key === 'ArrowRight') { vb.x += vb.width * 0.08; अद्यतन(); }
    if (e.key === 'ArrowUp')    { vb.y -= vb.height * 0.08; अद्यतन(); }
    if (e.key === 'ArrowDown')  { vb.y += vb.height * 0.08; अद्यतन(); }
    if (e.key === '+' || e.key === '=') svg._दृश्यविस्तार(0.8);
    if (e.key === '-') svg._दृश्यविस्तार(1.25);
    if (e.key === 'f' || e.key === 'F') svg._दृश्यसमायोजन();
  });
}

function उपकरणपट्टस्थापनम्(svg) {
  document.getElementById('सङ्कोचबटन').onclick = () => svg._दृश्यविस्तार(1.25);
  document.getElementById('विस्तारबटन').onclick = () => svg._दृश्यविस्तार(0.8);
  document.getElementById('दृश्यसमायोजन').onclick = () => svg._दृश्यसमायोजन();

  const फलक = document.getElementById('स्तरफलक');
  फलक.innerHTML = '<div class="स्तरशीर्षक">PLL Layers</div><div class="स्तरसूची"></div>';
  const सूची = फलक.querySelector('.स्तरसूची');

  for (const स्तर of स्तरविन्यासः) {
    const row = document.createElement('label');
    row.className = 'स्तरपङ्क्ति';
    row.innerHTML = `<input type="checkbox" ${स्तर.दृश्यम् ? 'checked' : ''}><span class="स्तरवर्णबिन्दु" style="background:${स्तर.वर्णः}"></span><span>${स्तर.शीर्षकम्}</span>`;
    row.querySelector('input').addEventListener('change', (e) => {
      स्तर.दृश्यम् = e.target.checked;
      const g = svg.getElementById(स्तर.नाम);
      if (g) g.style.display = स्तर.दृश्यम् ? '' : 'none';
    });
    सूची.appendChild(row);
  }
}

window.addEventListener('DOMContentLoaded', घटिजनित्रचित्रणम्);
