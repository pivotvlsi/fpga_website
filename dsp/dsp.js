'use strict';

// ============================================================
// Standalone Lattice ECP5 sysDSP Slice (2x MULT18X18D + ALU54B) Viewer
// Exact ECP5 Architecture (TN1267):
//   - 2x 18x18 Multipliers (MULT18X18D #0 & #1) with Input Regs + Pre-Adder + Pipeline Reg
//   - 1x 54-bit ALU / Accumulator (ALU54B) with Output Reg + 2:1 Bypass Mux -> R[53:0]
//   - Cascade paths: CIN[53:0] -> ALU54B -> COUT[53:0], SROA/SROB shift cascade
//   - Dedicated Clock Mux (GCLK0 / GCLK1) + CE/RST control
//   - Surrounding 4-track routing channels + per-track 6-PIP crossbars (T0-T3)
// ============================================================

const नामस्थानम् = 'http://www.w3.org/2000/svg';

const स्तरविन्यासः = [
  { नाम: 'स्तर-फलक',      शीर्षकम्: 'sysDSP Tile Frame',          वर्णः: '#148f77', दृश्यम्: true },
  { नाम: 'स्तर-गुणक',     शीर्षकम्: 'MULT18X18D (x2)',            वर्णः: '#1ABC9C', दृश्यम्: true },
  { नाम: 'स्तर-एएलयू',    शीर्षकम्: 'ALU54B & Accumulator',       वर्णः: '#4A90D9', दृश्यम्: true },
  { नाम: 'स्तर-पञ्जिका',  शीर्षकम्: 'Pipeline & Output Regs',     वर्णः: '#2ECC71', दृश्यम्: true },
  { नाम: 'स्तर-मुक्स',     शीर्षकम्: 'Bypass & Clock Muxes',       वर्णः: '#F5B041', दृश्यम्: true },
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

function मुक्सनिर्माणम्(समूह, x, y, w, h, नाम, शीर्षक, वर्णः, id) {
  const g = नवतत्त्वम्('g', { id, class: 'द्वारखण्ड' });
  const t = नवतत्त्वम्('title'); t.textContent = शीर्षक; g.appendChild(t);
  const pts = `${x},${y} ${x + w},${y + h * 0.18} ${x + w},${y + h * 0.82} ${x},${y + h}`;
  g.appendChild(नवतत्त्वम्('polygon', {
    points: pts, fill: '#141e33', stroke: वर्णः, 'stroke-width': '1.6'
  }));
  const lbl = नवतत्त्वम्('text', {
    x: x + w * 0.46, y: y + h / 2 + 3.5, fill: वर्णः,
    'font-size': '9.5', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none'
  });
  lbl.textContent = नाम; g.appendChild(lbl);
  समूह.appendChild(g);
}

// ============================================================
// डीएसपीचित्रणम् — Render Detailed ECP5 sysDSP (2x MULT18X18D + ALU54B)
// ============================================================
function डीएसपीचित्रणम्() {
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
  const गुणकस्तर = स्तराः['स्तर-गुणक'];
  const एएलयूस्तर = स्तराः['स्तर-एएलयू'];
  const पञ्जिकास्तर = स्तराः['स्तर-पञ्जिका'];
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

  // Dedicated Global Clock lines (GCLK0, GCLK1) on left channel
  [{ dx: -34, वर्णः: '#ff6b6b', नाम: 'GCLK0' }, { dx: -28, वर्णः: '#e74c3c', नाम: 'GCLK1' }].forEach((clk) => {
    तारनिर्माणम्(तारस्तर, 'line', {
      x1: leftChX + clk.dx, y1: topChY, x2: leftChX + clk.dx, y2: botChY,
      stroke: clk.वर्णः, 'stroke-width': '1.5', 'stroke-dasharray': '5,3', opacity: '0.75'
    }, clk.नाम, 'SW_TL');
  });

  // Outer sysDSP Tile Frame
  फलकस्तर.appendChild(नवतत्त्वम्('rect', {
    x: tileX, y: tileY, width: tileW, height: tileH,
    fill: '#071a1a', stroke: '#1ABC9C', 'stroke-width': '2.5', rx: '12'
  }));
  const शीर्षक = नवतत्त्वम्('text', {
    x: tileX + 18, y: tileY + 26, fill: '#48c9b0', 'font-size': '14', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none'
  });
  शीर्षक.textContent = 'ECP5 sysDSP Slice — 2× MULT18X18D (or 4× 9x9) + Pre-Adder + ALU54B (54-bit MAC)';
  फलकस्तर.appendChild(शीर्षक);

  // 2x MULT18X18D units stacked on left/center-left
  const multYs = [tileY + 60, tileY + 330];
  const multOuts = [];

  multYs.forEach((my, mIdx) => {
    // Input Regs (REG_A, REG_B)
    const regX = tileX + 55, regW = 88, regH = 68;
    const regAId = `MULT${mIdx}_REGA`, regBId = `MULT${mIdx}_REGB`;

    [
      { id: regAId, y: my + 12, label: `REG_A${mIdx}`, sig: `A${mIdx}[17:0]`, t: mIdx * 2 },
      { id: regBId, y: my + 110, label: `REG_B${mIdx}`, sig: `B${mIdx}[17:0]`, t: mIdx * 2 + 1 }
    ].forEach((r) => {
      const rg = नवतत्त्वम्('g', { id: r.id, class: 'द्वारखण्ड' });
      rg.appendChild(नवतत्त्वम्('rect', { x: regX, y: r.y, width: regW, height: regH, fill: '#103524', stroke: '#2ECC71', 'stroke-width': '1.8', rx: '5' }));
      const rt = नवतत्त्वम्('text', { x: regX + regW / 2, y: r.y + regH / 2 + 4, fill: '#6ee09e', 'font-size': '11', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
      rt.textContent = r.label; rg.appendChild(rt);
      पञ्जिकास्तर.appendChild(rg);

      const tapX = leftChX + trackOffsets[r.t];
      const py = r.y + regH / 2;
      तारनिर्माणम्(तारस्तर, 'line', { x1: tapX, y1: py, x2: regX, y2: py, stroke: '#48c9b0', 'stroke-width': '1.6' }, r.sig, 'SW_TL');
      स्विचबिन्दुनिर्माणम्(तारस्तर, tapX, py, '#48c9b0');
      const sl = नवतत्त्वम्('text', { x: tileX + 8, y: py - 5, fill: '#48c9b0', 'font-size': '9.5', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none' });
      sl.textContent = r.sig; तारस्तर.appendChild(sl);
    });

    // 18x18 Multiplier Core (MULT18X18D)
    const multX = regX + regW + 65, multW = 150, multH = 148;
    const multY = my + 22;
    const multId = `MULT18X18D_${mIdx}`;
    const mg = नवतत्त्वम्('g', { id: multId, class: 'द्वारखण्ड' });
    mg.appendChild(नवतत्त्वम्('rect', { x: multX, y: multY, width: multW, height: multH, fill: '#0d3b3b', stroke: '#1ABC9C', 'stroke-width': '2.2', rx: '8' }));
    const mt1 = नवतत्त्वम्('text', { x: multX + multW / 2, y: multY + multH / 2 - 8, fill: '#48c9b0', 'font-size': '15', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
    mt1.textContent = `MULT18×18 #${mIdx}`; mg.appendChild(mt1);
    const mt2 = नवतत्त्वम्('text', { x: multX + multW / 2, y: multY + multH / 2 + 16, fill: '#1ABC9C', 'font-size': '11', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
    mt2.textContent = '18×18 → 36-bit'; mg.appendChild(mt2);
    गुणकस्तर.appendChild(mg);

    // Connect REG_A & REG_B -> MULT
    तारनिर्माणम्(तारस्तर, 'line', { x1: regX + regW, y1: my + 46, x2: multX, y2: my + 46, stroke: '#2ECC71', 'stroke-width': '1.6' }, `M${mIdx}_A_IN`, regAId);
    तारनिर्माणम्(तारस्तर, 'line', { x1: regX + regW, y1: my + 144, x2: multX, y2: my + 144, stroke: '#2ECC71', 'stroke-width': '1.6' }, `M${mIdx}_B_IN`, regBId);

    // Pipeline Reg (PREG) + 2:1 Bypass Mux
    const pregX = multX + multW + 46, pregW = 86, pregH = 74;
    const pregY = multY + multH / 2 - pregH / 2;
    const pregId = `PREG_${mIdx}`;
    const pg = नवतत्त्वम्('g', { id: pregId, class: 'द्वारखण्ड' });
    pg.appendChild(नवतत्त्वम्('rect', { x: pregX, y: pregY, width: pregW, height: pregH, fill: '#103524', stroke: '#2ECC71', 'stroke-width': '1.8', rx: '5' }));
    const pt = नवतत्त्वम्('text', { x: pregX + pregW / 2, y: pregY + pregH / 2 + 4, fill: '#6ee09e', 'font-size': '11', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
    pt.textContent = `PREG_${mIdx}`; pg.appendChild(pt);
    पञ्जिकास्तर.appendChild(pg);

    const pmuxX = pregX + pregW + 30, pmuxW = 36, pmuxH = 40;
    const pmuxY = pregY + pregH / 2 - pmuxH / 2;
    const pmuxId = `PMUX_${mIdx}`;
    const mOutY = multY + multH / 2;

    तारनिर्माणम्(तारस्तर, 'line', { x1: multX + multW, y1: mOutY, x2: pregX, y2: mOutY, stroke: '#1ABC9C', 'stroke-width': '1.8' }, `P${mIdx}_RAW`, multId);
    // Bypass wire around PREG
    const bypY = pregY + pregH + 18;
    तारनिर्माणम्(मुक्सस्तर, 'path', {
      d: `M${multX + multW + 20},${mOutY} L${multX + multW + 20},${bypY} L${pmuxX - 12},${bypY} L${pmuxX - 12},${pmuxY + pmuxH - 9} L${pmuxX},${pmuxY + pmuxH - 9}`,
      fill: 'none', stroke: '#f5b041', 'stroke-width': '1.4', 'stroke-dasharray': '4,3'
    }, `P${mIdx}_RAW`, multId);
    तारनिर्माणम्(मुक्सस्तर, 'line', { x1: pregX + pregW, y1: pmuxY + 10, x2: pmuxX, y2: pmuxY + 10, stroke: '#2ECC71', 'stroke-width': '1.6' }, `PREG_${mIdx}_OUT`, pregId);
    मुक्सनिर्माणम्(मुक्सस्तर, pmuxX, pmuxY, pmuxW, pmuxH, `P${mIdx}`, `MULT${mIdx} Pipeline Bypass Mux`, '#f5b041', pmuxId);

    multOuts.push({ x: pmuxX + pmuxW, y: pmuxY + pmuxH / 2, id: pmuxId });
  });

  // 54-bit ALU / Accumulator (ALU54B)
  const aluX = tileX + 615, aluY = tileY + 130, aluW = 200, aluH = 340;
  const aluId = 'ALU54B_CORE';
  const aluG = नवतत्त्वम्('g', { id: aluId, class: 'द्वारखण्ड' });
  aluG.appendChild(नवतत्त्वम्('rect', { x: aluX, y: aluY, width: aluW, height: aluH, fill: '#112640', stroke: '#4A90D9', 'stroke-width': '2.4', rx: '10' }));
  const at1 = नवतत्त्वम्('text', { x: aluX + aluW / 2, y: aluY + aluH / 2 - 18, fill: '#7fb3e8', 'font-size': '18', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
  at1.textContent = 'ALU54B'; aluG.appendChild(at1);
  const at2 = नवतत्त्वम्('text', { x: aluX + aluW / 2, y: aluY + aluH / 2 + 8, fill: '#4A90D9', 'font-size': '12', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
  at2.textContent = '54-bit Add / Sub / MAC'; aluG.appendChild(at2);
  const at3 = नवतत्त्वम्('text', { x: aluX + aluW / 2, y: aluY + aluH / 2 + 32, fill: '#5dade2', 'font-size': '10', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
  at3.textContent = 'P0 ± P1 ± C ± ACC'; aluG.appendChild(at3);
  एएलयूस्तर.appendChild(aluG);

  // Connect P0 & P1 -> ALU54B
  तारनिर्माणम्(तारस्तर, 'path', {
    d: `M${multOuts[0].x},${multOuts[0].y} L${aluX - 30},${multOuts[0].y} L${aluX - 30},${aluY + 85} L${aluX},${aluY + 85}`,
    fill: 'none', stroke: '#1ABC9C', 'stroke-width': '2'
  }, 'P0_36B', multOuts[0].id);
  तारनिर्माणम्(तारस्तर, 'path', {
    d: `M${multOuts[1].x},${multOuts[1].y} L${aluX - 30},${multOuts[1].y} L${aluX - 30},${aluY + 255} L${aluX},${aluY + 255}`,
    fill: 'none', stroke: '#1ABC9C', 'stroke-width': '2'
  }, 'P1_36B', multOuts[1].id);

  // Cascade CIN[53:0] (top) -> ALU54B -> COUT[53:0] (bottom)
  const cascX = aluX + aluW / 2;
  तारनिर्माणम्(तारस्तर, 'line', { x1: cascX, y1: topChY + trackOffsets[0], x2: cascX, y2: aluY, stroke: '#38bdf8', 'stroke-width': '2', 'stroke-dasharray': '6,4' }, 'CIN[53:0]', 'SW_TL');
  स्विचबिन्दुनिर्माणम्(तारस्तर, cascX, topChY + trackOffsets[0], '#38bdf8');
  const cinT = नवतत्त्वम्('text', { x: cascX + 8, y: aluY - 12, fill: '#38bdf8', 'font-size': '10', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none' });
  cinT.textContent = 'CIN[53:0]'; तारस्तर.appendChild(cinT);

  तारनिर्माणम्(तारस्तर, 'line', { x1: cascX, y1: aluY + aluH, x2: cascX, y2: botChY + trackOffsets[3], stroke: '#38bdf8', 'stroke-width': '2', 'stroke-dasharray': '6,4' }, 'COUT[53:0]', aluId);
  स्विचबिन्दुनिर्माणम्(तारस्तर, cascX, botChY + trackOffsets[3], '#38bdf8');
  const coutT = नवतत्त्वम्('text', { x: cascX + 8, y: aluY + aluH + 22, fill: '#38bdf8', 'font-size': '10', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none' });
  coutT.textContent = 'COUT[53:0]'; तारस्तर.appendChild(coutT);

  // Output Register (OUTREG) + 2:1 Output Bypass Mux -> R[53:0] + ACC feedback loop
  const oregX = aluX + aluW + 52, oregW = 100, oregH = 95;
  const oregY = aluY + aluH / 2 - oregH / 2;
  const oregId = 'DSP_OUTREG';
  const og = नवतत्त्वम्('g', { id: oregId, class: 'द्वारखण्ड' });
  og.appendChild(नवतत्त्वम्('rect', { x: oregX, y: oregY, width: oregW, height: oregH, fill: '#103524', stroke: '#2ECC71', 'stroke-width': '2', rx: '6' }));
  const ot = नवतत्त्वम्('text', { x: oregX + oregW / 2, y: oregY + oregH / 2 + 4, fill: '#6ee09e', 'font-size': '12', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
  ot.textContent = 'OUTREG'; og.appendChild(ot);
  पञ्जिकास्तर.appendChild(og);

  const omuxX = oregX + oregW + 38, omuxW = 40, omuxH = 44;
  const omuxY = oregY + oregH / 2 - omuxH / 2;
  const omuxId = 'DSP_OUTMUX';
  const aluOutY = aluY + aluH / 2;

  तारनिर्माणम्(तारस्तर, 'line', { x1: aluX + aluW, y1: aluOutY, x2: oregX, y2: aluOutY, stroke: '#4A90D9', 'stroke-width': '2' }, 'ALU_OUT', aluId);
  const oBypY = oregY + oregH + 24;
  तारनिर्माणम्(मुक्सस्तर, 'path', {
    d: `M${aluX + aluW + 22},${aluOutY} L${aluX + aluW + 22},${oBypY} L${omuxX - 14},${oBypY} L${omuxX - 14},${omuxY + omuxH - 10} L${omuxX},${omuxY + omuxH - 10}`,
    fill: 'none', stroke: '#f5b041', 'stroke-width': '1.4', 'stroke-dasharray': '4,3'
  }, 'ALU_OUT', aluId);
  तारनिर्माणम्(मुक्सस्तर, 'line', { x1: oregX + oregW, y1: omuxY + 12, x2: omuxX, y2: omuxY + 12, stroke: '#2ECC71', 'stroke-width': '1.8' }, 'OUTREG_Q', oregId);
  मुक्सनिर्माणम्(मुक्सस्तर, omuxX, omuxY, omuxW, omuxH, 'REG', 'DSP Output Bypass Mux', '#f5b041', omuxId);

  // Accumulator feedback from OUTREG back to ALU54B
  const fbY = aluY - 26;
  तारनिर्माणम्(तारस्तर, 'path', {
    d: `M${oregX + oregW + 14},${omuxY + 12} L${oregX + oregW + 14},${fbY} L${aluX + 40},${fbY} L${aluX + 40},${aluY}`,
    fill: 'none', stroke: '#2ECC71', 'stroke-width': '1.4', 'stroke-dasharray': '5,3'
  }, 'ACC_FB', oregId);

  // R[53:0] final output -> right 4-track routing channel via boxed CB switch
  const rTapX = rightChX + trackOffsets[1];
  const rOutY = omuxY + omuxH / 2;
  तारनिर्माणम्(तारस्तर, 'line', { x1: omuxX + omuxW, y1: rOutY, x2: rTapX, y2: rOutY, stroke: '#4A90D9', 'stroke-width': '2' }, 'R[53:0]', omuxId);
  स्विचबिन्दुनिर्माणम्(तारस्तर, rTapX, rOutY, '#4A90D9');
  const rLbl = नवतत्त्वम्('text', { x: omuxX + omuxW + 8, y: rOutY - 8, fill: '#7fb3e8', 'font-size': '11', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none' });
  rLbl.textContent = 'R[53:0]'; एएलयूस्तर.appendChild(rLbl);

  // Dedicated Clock Mux (GCLK0 / GCLK1 -> DSP Clock Bus)
  const clkMuxX = tileX + 55, clkMuxY = tileY + tileH - 54, clkMuxW = 48, clkMuxH = 28;
  const clkMuxId = 'DSP_CLKMUX';
  तारनिर्माणम्(मुक्सस्तर, 'line', { x1: leftChX - 34, y1: clkMuxY + 8, x2: clkMuxX, y2: clkMuxY + 8, stroke: '#ff6b6b', 'stroke-width': '1.4' }, 'GCLK0', 'SW_BL');
  स्विचबिन्दुनिर्माणम्(मुक्सस्तर, leftChX - 34, clkMuxY + 8, '#ff6b6b');
  तारनिर्माणम्(मुक्सस्तर, 'line', { x1: leftChX - 28, y1: clkMuxY + clkMuxH - 8, x2: clkMuxX, y2: clkMuxY + clkMuxH - 8, stroke: '#e74c3c', 'stroke-width': '1.4' }, 'GCLK1', 'SW_BL');
  स्विचबिन्दुनिर्माणम्(मुक्सस्तर, leftChX - 28, clkMuxY + clkMuxH - 8, '#e74c3c');
  मुक्सनिर्माणम्(मुक्सस्तर, clkMuxX, clkMuxY, clkMuxW, clkMuxH, 'CLK', 'sysDSP Clock Mux (GCLK0 / GCLK1)', '#ff6b6b', clkMuxId);
  तारनिर्माणम्(मुक्सस्तर, 'path', {
    d: `M${clkMuxX + clkMuxW},${clkMuxY + clkMuxH / 2} L${oregX + oregW / 2},${clkMuxY + clkMuxH / 2} L${oregX + oregW / 2},${oregY + oregH}`,
    fill: 'none', stroke: '#ff6b6b', 'stroke-width': '1.5'
  }, 'DSP_CLK_NET', clkMuxId);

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
  फलक.innerHTML = `<div class="panel-header"><span>DSP Layers</span></div><div class="panel-body"></div>`;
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
  डीएसपीचित्रणम्();
});
