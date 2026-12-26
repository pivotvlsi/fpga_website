'use strict';

// ============================================================
// ECP5 Fabric Viewer — Top-Level 2x2 (4x PLC2) Exact Schematic + I/O Ring
// Replicates plc2/plc2.js directly at top level with exact proportions,
// dedicated GCLK0/GCLK1, 4-track routing, 3x3 per-track 6-PIP crossbars,
// click-to-highlight wires, and surrounding ECP5 I/O (PIC / TRELLIS_IO) pads.
// ============================================================

const नामस्थानम् = 'http://www.w3.org/2000/svg';
let वर्तमानप्रकार = 'LFE5U-25F';

const स्तरविन्यासः = [
  { नाम: 'स्तर-पाद',      शीर्षकम्: 'IOB (PIC / TRELLIS_IO)',     वर्णः: '#E67E22', दृश्यम्: true },
  { नाम: 'स्तर-फलक',      शीर्षकम्: 'PLC2 & Slice Frames',        वर्णः: '#2a4a7a', दृश्यम्: true },
  { नाम: 'स्तर-ब्राम',    शीर्षकम्: 'EBR / BRAM (DP16KD)',        वर्णः: '#9B59B6', दृश्यम्: true },
  { नाम: 'स्तर-डीएसपी',   शीर्षकम्: 'DSP (sysDSP)',               वर्णः: '#1ABC9C', दृश्यम्: true },
  { नाम: 'स्तर-घटिजनित्र', शीर्षकम्: 'PLL (EHXPLLL)',              वर्णः: '#E74C3C', दृश्यम्: true },
  { नाम: 'स्तर-सारणी',    शीर्षकम्: 'LUT4',                       वर्णः: '#4A90D9', दृश्यम्: true },
  { नाम: 'स्तर-विलम्बक',  शीर्षकम्: 'FF',                         वर्णः: '#2ECC71', दृश्यम्: true },
  { नाम: 'स्तर-डीआई',     शीर्षकम्: 'DI Muxes',                   वर्णः: '#5DADE2', दृश्यम्: true },
  { नाम: 'स्तर-नियन्त्रण', शीर्षकम्: 'Control Muxes (CE/CLK/LSR)', वर्णः: '#FF6B6B', दृश्यम्: true },
  { नाम: 'स्तर-विस्तृत',   शीर्षकम्: 'Wide Muxes (F5-F8)',         वर्णः: '#F5B041', दृश्यम्: true },
  { नाम: 'स्तर-वहन',      शीर्षकम्: 'Carry Chain (CCU2C)',        वर्णः: '#38BDF8', दृश्यम्: true },
  { नाम: 'स्तर-स्विच',    शीर्षकम्: 'Switch Matrices (T0-T3)',    वर्णः: '#00D4FF', दृश्यम्: true },
  { नाम: 'स्तर-घटिजाल',   शीर्षकम्: 'Global Clocks (GCLK0/1)',    वर्णः: '#FF5252', दृश्यम्: true },
  { नाम: 'स्तर-तार',      शीर्षकम्: 'Routing Tracks',             वर्णः: '#4A7090', दृश्यम्: true },
  { नाम: 'स्तर-अभिकल्प',  शीर्षकम्: 'Design Overlay (JSON)',      वर्णः: '#00FFCC', दृश्यम्: true }
];

let वर्तमानSVG = null;
let वर्तमानअभिकल्प = null;

function नवतत्त्वम्(टैग, गुणाः = {}) {
  const तत्त्वम् = document.createElementNS(नामस्थानम्, टैग);
  for (const [क, म] of Object.entries(गुणाः)) तत्त्वम्.setAttribute(क, म);
  return तत्त्वम्;
}

function मुक्सनिर्माणम्(समूह, x, y, w, h, नाम, शीर्षक, वर्णः, id = '') {
  const g = नवतत्त्वम्('g', id ? { id, class: 'द्वारखण्ड' } : { class: 'द्वारखण्ड' });
  const t = नवतत्त्वम्('title');
  t.textContent = शीर्षक;
  g.appendChild(t);
  const pts = `${x},${y} ${x + w},${y + h * 0.18} ${x + w},${y + h * 0.82} ${x},${y + h}`;
  g.appendChild(नवतत्त्वम्('polygon', {
    points: pts, fill: '#141e33', stroke: वर्णः, 'stroke-width': '1.6'
  }));
  const lbl = नवतत्त्वम्('text', {
    x: x + w * 0.46, y: y + h / 2 + 3.5,
    fill: वर्णः, 'font-size': '10', 'font-weight': '700',
    'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none'
  });
  lbl.textContent = नाम;
  g.appendChild(lbl);
  समूह.appendChild(g);
}

function तारनिर्माणम्(समूह, टैग, गुणाः, जालनाम, चालकid) {
  const नूतनगुणाः = {
    ...गुणाः,
    class: 'सक्रियतार',
    'data-net': जालनाम,
    'data-driver': चालकid || ''
  };
  const el = नवतत्त्वम्(टैग, नूतनगुणाः);
  const t = नवतत्त्वम्('title');
  t.textContent = चालकid ? `Net: ${जालनाम} | Driver: ${चालकid}` : `Net: ${जालनाम}`;
  el.appendChild(t);
  समूह.appendChild(el);
}

function स्विचबिन्दुनिर्माणम्(समूह, cx, cy, वर्णः) {
  const g = नवतत्त्वम्('g', { 'pointer-events': 'none' });
  g.appendChild(नवतत्त्वम्('rect', {
    x: cx - 3.2, y: cy - 3.2, width: 6.4, height: 6.4,
    fill: '#081424', stroke: वर्णः, 'stroke-width': '1', rx: '1'
  }));
  g.appendChild(नवतत्त्वम्('circle', { cx, cy, r: '1.5', fill: वर्णः }));
  समूह.appendChild(g);
}

function पिननिर्माणम्(समूह, x1, y1, x2, y2, नाम, वर्णः, tx, ty, संरेखण) {
  समूह.appendChild(नवतत्त्वम्('line', {
    x1, y1, x2, y2, stroke: वर्णः, 'stroke-width': '1.4', 'pointer-events': 'none'
  }));
  समूह.appendChild(नवतत्त्वम्('circle', {
    cx: x2, cy: y2, r: '2.6', fill: वर्णः, 'pointer-events': 'none'
  }));
  const त = नवतत्त्वम्('text', {
    x: tx, y: ty, fill: वर्णः,
    'font-size': '10', 'font-weight': '700',
    'text-anchor': संरेखण, 'font-family': 'monospace', 'pointer-events': 'none'
  });
  त.textContent = नाम;
  समूह.appendChild(त);
}

// ============================================================
// एकपीएलसी२चित्रणम् — Exact plc2.html PLC2 tile at (ox, oy)
// ============================================================
function एकपीएलसी२चित्रणम्(स्तराः, ox, oy, tileW, tileH, col, row, leftChX, rightChX, topChY, botChY, trackOffsets) {
  const फलकस्तर = स्तराः['स्तर-फलक'];
  const सारणीस्तर = स्तराः['स्तर-सारणी'];
  const विलम्बकस्तर = स्तराः['स्तर-विलम्बक'];
  const डीआईस्तर = स्तराः['स्तर-डीआई'];
  const नियन्त्रणस्तर = स्तराः['स्तर-नियन्त्रण'];
  const विस्तृतस्तर = स्तराः['स्तर-विस्तृत'];
  const वहनस्तर = स्तराः['स्तर-वहन'];
  const तारस्तर = स्तराः['स्तर-तार'];

  // 4-track local vertical bus inside PLC2
  const localBusX = ox + 556;
  const localBusOffsets = [-12, -4, 4, 12];
  localBusOffsets.forEach((off, t) => {
    const tyTop = topChY + trackOffsets[t];
    const tyBot = botChY + trackOffsets[t];
    तारनिर्माणम्(तारस्तर, 'line', {
      x1: localBusX + off, y1: tyTop, x2: localBusX + off, y2: tyBot,
      stroke: '#2a587a', 'stroke-width': '1.4', opacity: '0.85'
    }, `P_${col}_${row}_LBUS_${t}`, 'SW_CENTER');
    [tyTop, tyBot].forEach((cy) => {
      स्विचबिन्दुनिर्माणम्(तारस्तर, localBusX + off, cy, '#4A90D9');
    });
  });

  // Outer PLC2 boundary
  फलकस्तर.appendChild(नवतत्त्वम्('rect', {
    x: ox, y: oy, width: tileW, height: tileH,
    fill: '#0a1426', stroke: '#2a4a7a', 'stroke-width': '2.5', rx: '12'
  }));
  const शीर्षक = नवतत्त्वम्('text', {
    x: ox + 18, y: oy + 24, fill: '#7fb3e8', 'font-size': '14', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none'
  });
  शीर्षक.textContent = `PLC2 X${col}/Y${row} — 4 Slices · 8 LUT4 · 8 FF · 8 DI Mux · 12 Ctrl Mux · F5–F8 · CCU2C`;
  फलकस्तर.appendChild(शीर्षक);

  // PFU Shared Control Bus at bottom inside PLC2 (CE0/1->T0/T1, LSR0/1->T2/T3, CLK0/1->GCLK0/GCLK1)
  const बससूची = [
    { नाम: 'CE0',  वर्णः: '#a9dfbf', tapL: leftChX + trackOffsets[0], tapR: rightChX + trackOffsets[0] },
    { नाम: 'CE1',  वर्णः: '#82e0aa', tapL: leftChX + trackOffsets[1], tapR: rightChX + trackOffsets[1] },
    { नाम: 'CLK0', वर्णः: '#ff6b6b', tapL: leftChX - 36,              tapR: rightChX - 36 },
    { नाम: 'CLK1', वर्णः: '#e74c3c', tapL: leftChX - 30,              tapR: rightChX - 30 },
    { नाम: 'LSR0', वर्णः: '#f7dc6f', tapL: leftChX + trackOffsets[2], tapR: rightChX + trackOffsets[2] },
    { नाम: 'LSR1', वर्णः: '#f1c40f', tapL: leftChX + trackOffsets[3], tapR: rightChX + trackOffsets[3] }
  ];
  const बसआधार = oy + tileH - 46;
  बससूची.forEach((b, idx) => {
    const by = बसआधार + idx * 7.5;
    b.y = by;
    तारनिर्माणम्(तारस्तर, 'line', {
      x1: b.tapL, y1: by, x2: b.tapR, y2: by,
      stroke: b.वर्णः, 'stroke-width': '1.2', opacity: '0.8'
    }, `P_${col}_${row}_${b.नाम}`, 'SW_CENTER');
    स्विचबिन्दुनिर्माणम्(तारस्तर, b.tapL, by, b.वर्णः);
    स्विचबिन्दुनिर्माणम्(तारस्तर, b.tapR, by, b.वर्णः);

    तारस्तर.appendChild(नवतत्त्वम्('rect', {
      x: ox + 8, y: by - 4.2, width: 24, height: 8.4,
      fill: '#0a1426', rx: '2', 'pointer-events': 'none'
    }));
    const lbl = नवतत्त्वम्('text', {
      x: ox + 20, y: by + 2.5, fill: b.वर्णः, 'font-size': '7', 'font-weight': '700',
      'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none'
    });
    lbl.textContent = b.नाम;
    तारस्तर.appendChild(lbl);
  });

  // 4 Slices (exact ECP5 designations)
  const स्लाइसनामानि = [
    'SLICE0 (A) · Logic / DPRAM',
    'SLICE1 (B) · Logic / DPRAM',
    'SLICE2 (C) · Logic / DPRAM',
    'SLICE3 (D) · Logic Only'
  ];
  const sliceW = 510, sliceH = 340;
  const leftX = ox + 30, rightX = ox + 720;
  const topY = oy + 42, botY = oy + 408;
  const f5निर्गमाः = [];
  const वहनबिन्दवः = {};

  for (let s = 0; s < 4; s++) {
    const sc = s % 2, sr = Math.floor(s / 2);
    const sx = sc === 0 ? leftX : rightX;
    const sy = sr === 0 ? topY : botY;

    फलकस्तर.appendChild(नवतत्त्वम्('rect', {
      x: sx, y: sy, width: sliceW, height: sliceH,
      fill: '#0d1a30', stroke: '#1e3a5f', 'stroke-width': '1.5', 'stroke-dasharray': '5,3', rx: '8'
    }));
    const sLbl = नवतत्त्वम्('text', {
      x: sx + 10, y: sy + 16, fill: '#5d8ab8', 'font-size': '11', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none'
    });
    sLbl.textContent = `X${col}/Y${row} · ${स्लाइसनामानि[s]}`;
    फलकस्तर.appendChild(sLbl);

    const lutW = 110, lutH = 120, ffW = 115, ffH = 120;
    const lutX = sx + 38, ffX = sx + sliceW - ffW - 34;
    const uYs = [sy + 30, sy + 195];
    const lutBranches = [];

    for (let u = 0; u < 2; u++) {
      const uy = uYs[u];

      // LUT4
      const lutId = `P_${col}_${row}_S${s}_LUT${u}`;
      const lutG = नवतत्त्वम्('g', { id: lutId, class: 'द्वारखण्ड' });
      lutG.appendChild(नवतत्त्वम्('rect', {
        x: lutX, y: uy, width: lutW, height: lutH,
        fill: '#152d4f', stroke: '#4A90D9', 'stroke-width': '2', rx: '6'
      }));
      const lTxt = नवतत्त्वम्('text', {
        x: lutX + lutW / 2, y: uy + lutH / 2 + 5,
        fill: '#7fb3e8', 'font-size': '15', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none'
      });
      lTxt.textContent = `LUT${u}`;
      lutG.appendChild(lTxt);

      ['A', 'B', 'C', 'D'].forEach((पिन, k) => {
        const py = uy + (lutH / 5) * (k + 1);
        पिननिर्माणम्(lutG, lutX, py, lutX - 18, py, पिन, '#7fb3e8', lutX + 8, py + 3.5, 'start');
        const tapX = (sc === 0) ? (leftChX + trackOffsets[k]) : (localBusX + localBusOffsets[k]);
        तारनिर्माणम्(तारस्तर, 'line', {
          x1: tapX, y1: py, x2: lutX - 18, y2: py,
          stroke: '#3a7ca5', 'stroke-width': '1.3', opacity: '0.85'
        }, `P_${col}_${row}_S${s}_L${u}_${पिन}`, 'SW_CENTER');
        स्विचबिन्दुनिर्माणम्(तारस्तर, tapX, py, '#4A90D9');
      });
      const lutOutY = uy + lutH * 0.42;
      पिननिर्माणम्(lutG, lutX + lutW, lutOutY, lutX + lutW + 18, lutOutY, 'F', '#5dade2', lutX + lutW - 8, lutOutY + 3.5, 'end');
      सारणीस्तर.appendChild(lutG);

      // FF
      const ffId = `P_${col}_${row}_S${s}_FF${u}`;
      const ffG = नवतत्त्वम्('g', { id: ffId, class: 'द्वारखण्ड' });
      ffG.appendChild(नवतत्त्वम्('rect', {
        x: ffX, y: uy, width: ffW, height: ffH,
        fill: '#103524', stroke: '#2ECC71', 'stroke-width': '2', rx: '6'
      }));
      const fTxt = नवतत्त्वम्('text', {
        x: ffX + ffW * 0.64, y: uy + 34,
        fill: '#6ee09e', 'font-size': '15', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none'
      });
      fTxt.textContent = `FF${u}`;
      ffG.appendChild(fTxt);

      [
        { नाम: 'DI',  वर्णः: '#6ee09e' },
        { नाम: 'CE',  वर्णः: '#a9dfbf' },
        { नाम: 'CLK', वर्णः: '#ff6b6b' },
        { नाम: 'LSR', वर्णः: '#f7dc6f' }
      ].forEach((द्वार, k) => {
        const py = uy + (ffH / 5) * (k + 1);
        पिननिर्माणम्(ffG, ffX, py, ffX - 18, py, द्वार.नाम, द्वार.वर्णः, ffX + 8, py + 3.5, 'start');
      });
      const ffOutY = uy + ffH / 2;
      पिननिर्माणम्(ffG, ffX + ffW, ffOutY, ffX + ffW + 18, ffOutY, 'Q', '#2ECC71', ffX + ffW - 8, ffOutY + 3.5, 'end');
      const qTapX = (sc === 0) ? (localBusX + localBusOffsets[sr * 2 + u]) : (rightChX + trackOffsets[sr * 2 + u]);
      तारनिर्माणम्(तारस्तर, 'line', {
        x1: ffX + ffW + 18, y1: ffOutY, x2: qTapX, y2: ffOutY,
        stroke: '#2ECC71', 'stroke-width': '1.4', opacity: '0.85'
      }, `P_${col}_${row}_S${s}_FF${u}_Q`, ffId);
      स्विचबिन्दुनिर्माणम्(तारस्तर, qTapX, ffOutY, '#2ECC71');
      विलम्बकस्तर.appendChild(ffG);

      // DI Mux — Col 3 of 4-column non-overlapping alley
      const diId = `P_${col}_${row}_S${s}_DI${u}`;
      const lutTipX = lutX + lutW + 18, ffTipX = ffX - 18, ffDiY = uy + ffH / 5;
      const diW = 36, diH = 30, diX = lutTipX + 112, diY = ffDiY - diH / 2, branchX = lutTipX + 14;

      तारनिर्माणम्(डीआईस्तर, 'path', {
        d: `M${lutTipX},${lutOutY} L${branchX},${lutOutY} L${branchX},${diY + 8} L${diX},${diY + 8}`,
        fill: 'none', stroke: '#5dade2', 'stroke-width': '1.4'
      }, `P_${col}_${row}_S${s}_L${u}_F`, lutId);
      डीआईस्तर.appendChild(नवतत्त्वम्('circle', { cx: branchX, cy: lutOutY, r: '2.6', fill: '#5dade2', 'pointer-events': 'none' }));

      const mLaneX = diX - 10 - u * 5;
      const mEndY = (sr === 0) ? (topChY + trackOffsets[u]) : (botChY + trackOffsets[2 + u]);
      तारनिर्माणम्(डीआईस्तर, 'path', {
        d: `M${mLaneX},${mEndY} L${mLaneX},${diY + diH - 8} L${diX},${diY + diH - 8}`,
        fill: 'none', stroke: '#f39c12', 'stroke-width': '1.3', 'stroke-dasharray': '4,3'
      }, `P_${col}_${row}_S${s}_M${u}`, 'SW_CENTER');
      डीआईस्तर.appendChild(नवतत्त्वम्('circle', { cx: mLaneX, cy: mEndY, r: '2.6', fill: '#f39c12', 'pointer-events': 'none' }));
      const mLbl = नवतत्त्वम्('text', {
        x: mLaneX - 2, y: diY + diH - 11, fill: '#f39c12', 'font-size': '8', 'text-anchor': 'end', 'font-family': 'monospace', 'pointer-events': 'none'
      });
      mLbl.textContent = `M${u}`;
      डीआईस्तर.appendChild(mLbl);

      मुक्सनिर्माणम्(डीआईस्तर, diX, diY, diW, diH, `DI${u}`, `X${col}/Y${row} ${स्लाइसनामानि[s]} DI${u} Mux`, '#5dade2', diId);

      तारनिर्माणम्(डीआईस्तर, 'line', {
        x1: diX + diW, y1: ffDiY, x2: ffTipX, y2: ffDiY,
        stroke: '#5dade2', 'stroke-width': '1.4'
      }, `P_${col}_${row}_S${s}_DI${u}_OUT`, diId);

      lutBranches.push({ x: branchX, y: lutOutY, lutMidX: lutX + lutW / 2, uy, lutId });
    }

    // Per-Slice Control Muxes (CE, CLK, LSR) in Col 3; 6-line trunk in Col 2; drop lanes in Col 4
    const lutTipX = lutX + lutW + 18, ffTipX = ffX - 18;
    const cmW = 36, cmH = 20, cmX = lutTipX + 112, trunkBaseX = lutTipX + 68;

    [
      { नाम: 'CE',  idx: 1, वर्णः: '#a9dfbf', b0: बससूची[0], b1: बससूची[1], splitDx: 8,  rx0: 0,  rx1: 4  },
      { नाम: 'CLK', idx: 2, वर्णः: '#ff6b6b', b0: बससूची[2], b1: बससूची[3], splitDx: 18, rx0: 10, rx1: 14 },
      { नाम: 'LSR', idx: 3, वर्णः: '#f7dc6f', b0: बससूची[4], b1: बससूची[5], splitDx: 28, rx0: 20, rx1: 24 }
    ].forEach((cm) => {
      const y0 = uYs[0] + (ffH / 5) * (cm.idx + 1), y1 = uYs[1] + (ffH / 5) * (cm.idx + 1);
      const my = y0 - cmH / 2, outX = cmX + cmW, splitX = outX + cm.splitDx;
      const x0 = trunkBaseX + cm.rx0, x1 = trunkBaseX + cm.rx1;
      const cmId = `P_${col}_${row}_S${s}_${cm.नाम}`;

      तारनिर्माणम्(नियन्त्रणस्तर, 'path', {
        d: `M${x0},${cm.b0.y} L${x0},${my + 5} L${cmX},${my + 5}`,
        fill: 'none', stroke: cm.b0.वर्णः, 'stroke-width': '1.0', opacity: '0.75'
      }, `P_${col}_${row}_${cm.नाम}0`, 'SW_CENTER');
      नियन्त्रणस्तर.appendChild(नवतत्त्वम्('circle', { cx: x0, cy: cm.b0.y, r: '2.2', fill: cm.b0.वर्णः, 'pointer-events': 'none' }));

      तारनिर्माणम्(नियन्त्रणस्तर, 'path', {
        d: `M${x1},${cm.b1.y} L${x1},${my + cmH - 5} L${cmX},${my + cmH - 5}`,
        fill: 'none', stroke: cm.b1.वर्णः, 'stroke-width': '1.0', opacity: '0.75'
      }, `P_${col}_${row}_${cm.नाम}1`, 'SW_CENTER');
      नियन्त्रणस्तर.appendChild(नवतत्त्वम्('circle', { cx: x1, cy: cm.b1.y, r: '2.2', fill: cm.b1.वर्णः, 'pointer-events': 'none' }));

      मुक्सनिर्माणम्(नियन्त्रणस्तर, cmX, my, cmW, cmH, cm.नाम, `X${col}/Y${row} ${स्लाइसनामानि[s]} ${cm.नाम} Mux (→ FF0 & FF1)`, cm.वर्णः, cmId);

      const cmNet = `P_${col}_${row}_S${s}_${cm.नाम}_OUT`;
      तारनिर्माणम्(नियन्त्रणस्तर, 'line', {
        x1: outX, y1: y0, x2: ffTipX, y2: y0, stroke: cm.वर्णः, 'stroke-width': '1.4'
      }, cmNet, cmId);
      नियन्त्रणस्तर.appendChild(नवतत्त्वम्('circle', { cx: splitX, cy: y0, r: '2.4', fill: cm.वर्णः, 'pointer-events': 'none' }));
      तारनिर्माणम्(नियन्त्रणस्तर, 'path', {
        d: `M${splitX},${y0} L${splitX},${y1} L${ffTipX},${y1}`,
        fill: 'none', stroke: cm.वर्णः, 'stroke-width': '1.4'
      }, cmNet, cmId);
    });

    // Intra-slice CCU2C carry link + F5 Mux
    तारनिर्माणम्(वहनस्तर, 'line', {
      x1: lutBranches[0].lutMidX, y1: uYs[0] + lutH, x2: lutBranches[1].lutMidX, y2: uYs[1],
      stroke: '#38bdf8', 'stroke-width': '2', 'stroke-dasharray': '5,3'
    }, `P_${col}_${row}_S${s}_CARRY`, lutBranches[0].lutId);
    वहनबिन्दवः[s] = { midX: lutBranches[0].lutMidX, topY: uYs[0], botY: uYs[1] + lutH, lut1Id: lutBranches[1].lutId };

    const f5Id = `P_${col}_${row}_S${s}_F5`;
    const f5W = 38, f5H = 32, f5X = lutBranches[0].x + 22;
    const f5Y = uYs[0] + lutH + (uYs[1] - (uYs[0] + lutH) - f5H) / 2;
    तारनिर्माणम्(विस्तृतस्तर, 'path', {
      d: `M${lutBranches[0].x},${lutBranches[0].y} L${lutBranches[0].x},${f5Y + 8} L${f5X},${f5Y + 8}`,
      fill: 'none', stroke: '#bb8fce', 'stroke-width': '1.5'
    }, `P_${col}_${row}_S${s}_L0_F`, lutBranches[0].lutId);
    तारनिर्माणम्(विस्तृतस्तर, 'path', {
      d: `M${lutBranches[1].x},${lutBranches[1].y} L${lutBranches[1].x},${f5Y + f5H - 8} L${f5X},${f5Y + f5H - 8}`,
      fill: 'none', stroke: '#bb8fce', 'stroke-width': '1.5'
    }, `P_${col}_${row}_S${s}_L1_F`, lutBranches[1].lutId);
    मुक्सनिर्माणम्(विस्तृतस्तर, f5X, f5Y, f5W, f5H, 'F5', `X${col}/Y${row} ${स्लाइसनामानि[s]} F5 Mux`, '#bb8fce', f5Id);
    f5निर्गमाः.push({ sc, sr, x: f5X + f5W, y: f5Y + f5H / 2, id: f5Id });
  }

  // Center Wide-LUT Mux Tree: 2x F6 -> 1x F7 -> 1x F8
  const f6X = ox + 562, f6W = 38, f6H = 34, f6निर्गमाः = [];
  for (let sr = 0; sr < 2; sr++) {
    const lF5 = f5निर्गमाः.find(p => p.sc === 0 && p.sr === sr);
    const rF5 = f5निर्गमाः.find(p => p.sc === 1 && p.sr === sr);
    const f6Id = `P_${col}_${row}_F6_${sr}`, f6Y = lF5.y - f6H / 2;
    तारनिर्माणम्(विस्तृतस्तर, 'path', {
      d: `M${lF5.x},${lF5.y} L${f6X - 14},${lF5.y} L${f6X - 14},${f6Y + 9} L${f6X},${f6Y + 9}`,
      fill: 'none', stroke: '#f5b041', 'stroke-width': '1.5'
    }, `${lF5.id}_OUT`, lF5.id);
    तारनिर्माणम्(विस्तृतस्तर, 'path', {
      d: `M${rF5.x},${rF5.y} L${rF5.x + 14},${rF5.y} L${rF5.x + 14},${f6Y + f6H + 14} L${f6X - 14},${f6Y + f6H + 14} L${f6X - 14},${f6Y + f6H - 9} L${f6X},${f6Y + f6H - 9}`,
      fill: 'none', stroke: '#f5b041', 'stroke-width': '1.5'
    }, `${rF5.id}_OUT`, rF5.id);
    मुक्सनिर्माणम्(विस्तृतस्तर, f6X, f6Y, f6W, f6H, 'F6', `X${col}/Y${row} F6 Mux ${sr}`, '#f5b041', f6Id);
    f6निर्गमाः.push({ x: f6X + f6W, y: f6Y + f6H / 2, id: f6Id });
  }

  const f7Id = `P_${col}_${row}_F7`, f7X = ox + 618, f7W = 38, f7H = 36;
  const f7Y = (topY + sliceH + botY) / 2 - f7H / 2, f7LaneX = f6X + f6W + 10;
  तारनिर्माणम्(विस्तृतस्तर, 'path', {
    d: `M${f6निर्गमाः[0].x},${f6निर्गमाः[0].y} L${f7LaneX},${f6निर्गमाः[0].y} L${f7LaneX},${f7Y + 10} L${f7X},${f7Y + 10}`,
    fill: 'none', stroke: '#e67e22', 'stroke-width': '1.5'
  }, `${f6निर्गमाः[0].id}_OUT`, f6निर्गमाः[0].id);
  तारनिर्माणम्(विस्तृतस्तर, 'path', {
    d: `M${f6निर्गमाः[1].x},${f6निर्गमाः[1].y} L${f7LaneX},${f6निर्गमाः[1].y} L${f7LaneX},${f7Y + f7H - 10} L${f7X},${f7Y + f7H - 10}`,
    fill: 'none', stroke: '#e67e22', 'stroke-width': '1.5'
  }, `${f6निर्गमाः[1].id}_OUT`, f6निर्गमाः[1].id);
  मुक्सनिर्माणम्(विस्तृतस्तर, f7X, f7Y, f7W, f7H, 'F7', `X${col}/Y${row} F7 Mux`, '#e67e22', f7Id);

  const f8Id = `P_${col}_${row}_F8`, f8X = ox + 670, f8W = 38, f8H = 36, f8Y = f7Y;
  तारनिर्माणम्(विस्तृतस्तर, 'path', {
    d: `M${f7X + f7W},${f7Y + f7H / 2} L${f8X - 6},${f7Y + f7H / 2} L${f8X - 6},${f8Y + 10} L${f8X},${f8Y + 10}`,
    fill: 'none', stroke: '#00d4ff', 'stroke-width': '1.5'
  }, `${f7Id}_OUT`, f7Id);
  const f8InBusX = localBusX + localBusOffsets[3], f8OutBusX = localBusX + localBusOffsets[2], f8TopY = f8Y - 14;
  तारनिर्माणम्(विस्तृतस्तर, 'path', {
    d: `M${f8InBusX},${f8Y + f8H + 14} L${f8X - 6},${f8Y + f8H + 14} L${f8X - 6},${f8Y + f8H - 10} L${f8X},${f8Y + f8H - 10}`,
    fill: 'none', stroke: '#00d4ff', 'stroke-width': '1.3', 'stroke-dasharray': '3,2'
  }, `${f8Id}_EXT`, 'SW_CENTER');
  विस्तृतस्तर.appendChild(नवतत्त्वम्('circle', { cx: f8InBusX, cy: f8Y + f8H + 14, r: '2.5', fill: '#00d4ff', 'pointer-events': 'none' }));
  मुक्सनिर्माणम्(विस्तृतस्तर, f8X, f8Y, f8W, f8H, 'F8', `X${col}/Y${row} F8 Mux`, '#00d4ff', f8Id);
  तारनिर्माणम्(विस्तृतस्तर, 'path', {
    d: `M${f8X + f8W},${f8Y + f8H / 2} L${f8X + f8W + 8},${f8Y + f8H / 2} L${f8X + f8W + 8},${f8TopY} L${f8OutBusX},${f8TopY}`,
    fill: 'none', stroke: '#00d4ff', 'stroke-width': '1.5'
  }, `${f8Id}_OUT`, f8Id);
  विस्तृतस्तर.appendChild(नवतत्त्वम्('circle', { cx: f8OutBusX, cy: f8TopY, r: '2.5', fill: '#00d4ff', 'pointer-events': 'none' }));

  // 2:1 FCI Entry Mux + Full CCU2C Carry Chain
  const sA = वहनबिन्दवः[0], sB = वहनबिन्दवः[1], sC = वहनबिन्दवः[2], sD = वहनबिन्दवः[3];
  const cAttr = { fill: 'none', stroke: '#38bdf8', 'stroke-width': '2', 'stroke-dasharray': '6,4' };
  const fciEndY = topChY + trackOffsets[0], fcoEndY = botChY + trackOffsets[3];

  const fciMuxId = `P_${col}_${row}_FCI_MUX`, fciMuxW = 24, fciMuxH = 18;
  const fciMuxX = sA.midX - fciMuxW / 2, fciMuxY = oy + 26;
  तारनिर्माणम्(वहनस्तर, 'line', { ...cAttr, x1: fciMuxX + 6, y1: fciEndY, x2: fciMuxX + 6, y2: fciMuxY }, `P_${col}_${row}_FCI_GEN`, 'SW_CENTER');
  स्विचबिन्दुनिर्माणम्(वहनस्तर, fciMuxX + 6, fciEndY, '#38bdf8');
  const fciHardX = fciMuxX + fciMuxW - 6;
  तारनिर्माणम्(वहनस्तर, 'line', { ...cAttr, x1: fciHardX, y1: oy - 12, x2: fciHardX, y2: fciMuxY }, `P_${col}_${row}_FCI_FAST`, `P_${col}_1_S3_LUT1`);
  const fciG = नवतत्त्वम्('g', { id: fciMuxId, class: 'द्वारखण्ड' });
  fciG.appendChild(नवतत्त्वम्('polygon', {
    points: `${fciMuxX},${fciMuxY} ${fciMuxX + fciMuxW},${fciMuxY} ${fciMuxX + fciMuxW - 4},${fciMuxY + fciMuxH} ${fciMuxX + 4},${fciMuxY + fciMuxH}`,
    fill: '#141e33', stroke: '#38bdf8', 'stroke-width': '1.5'
  }));
  const fciT = नवतत्त्वम्('text', { x: sA.midX, y: fciMuxY + 12, fill: '#38bdf8', 'font-size': '8', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
  fciT.textContent = 'FCI'; fciG.appendChild(fciT);
  वहनस्तर.appendChild(fciG);

  तारनिर्माणम्(वहनस्तर, 'line', { ...cAttr, x1: sA.midX, y1: fciMuxY + fciMuxH, x2: sA.midX, y2: sA.topY }, `P_${col}_${row}_FCI_OUT`, fciMuxId);
  तारनिर्माणम्(वहनस्तर, 'line', { ...cAttr, x1: sA.midX, y1: sA.botY, x2: sC.midX, y2: sC.topY }, `P_${col}_${row}_C0`, sA.lut1Id);
  तारनिर्माणम्(वहनस्तर, 'path', {
    ...cAttr,
    d: `M${sC.midX},${sC.botY} L${sC.midX},${botY + sliceH + 14} L${ox + 538},${botY + sliceH + 14} L${ox + 538},${topY - 12} L${sB.midX},${topY - 12} L${sB.midX},${sB.topY}`
  }, `P_${col}_${row}_C1`, sC.lut1Id);
  तारनिर्माणम्(वहनस्तर, 'line', { ...cAttr, x1: sB.midX, y1: sB.botY, x2: sD.midX, y2: sD.topY }, `P_${col}_${row}_C2`, sB.lut1Id);
  तारनिर्माणम्(वहनस्तर, 'line', { ...cAttr, x1: sD.midX, y1: sD.botY, x2: sD.midX, y2: fcoEndY }, `P_${col}_${row}_FCO`, sD.lut1Id);
  स्विचबिन्दुनिर्माणम्(वहनस्तर, sD.midX, fcoEndY, '#38bdf8');
  const fcoT = नवतत्त्वम्('text', { x: sD.midX + 6, y: oy + tileH - 52, fill: '#38bdf8', 'font-size': '10', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none' });
  fcoT.textContent = 'FCO'; वहनस्तर.appendChild(fcoT);

  return { fciX: fciHardX, fciY: oy - 12, fcoX: sD.midX, fcoY: fcoEndY };
}

// ============================================================
// एकब्रामचित्रणम् — Exact bram.html DP16KD (18 Kbit EBR) tile at (ox, oy)
// ============================================================
function एकब्रामचित्रणम्(स्तराः, ox, oy, tileW, tileH, col, row, leftChX, rightChX, trackOffsets) {
  const ब्रामस्तर = स्तराः['स्तर-ब्राम'];
  const तारस्तर = स्तराः['स्तर-तार'];

  const g = नवतत्त्वम्('g', { id: `EBR_${col}_${row}`, class: 'द्वारखण्ड' });
  g.appendChild(नवतत्त्वम्('rect', {
    x: ox, y: oy, width: tileW, height: tileH,
    fill: '#120a1f', stroke: '#9B59B6', 'stroke-width': '2.5', rx: '12'
  }));
  const शीर्षक = नवतत्त्वम्('text', {
    x: ox + 18, y: oy + 26, fill: '#d2b4de', 'font-size': '14', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none'
  });
  शीर्षक.textContent = `EBR X${col}/Y${row} (DP16KD) — 18,432-bit True Dual-Port SRAM · 16Kx1 / 8Kx2 / 4Kx4 / 2Kx9 / 1Kx18 / 512x36`;
  g.appendChild(शीर्षक);

  // Center 18 Kbit SRAM Core Array
  const coreW = 340, coreH = 500;
  const coreX = ox + tileW / 2 - coreW / 2, coreY = oy + 80;
  const coreId = `EBR_${col}_${row}_CORE`;
  const coreG = नवतत्त्वम्('g', { id: coreId, class: 'द्वारखण्ड' });
  coreG.appendChild(नवतत्त्वम्('rect', {
    x: coreX, y: coreY, width: coreW, height: coreH,
    fill: '#1f1135', stroke: '#bb8fce', 'stroke-width': '2.2', rx: '8'
  }));
  for (let r = 1; r < 8; r++) {
    coreG.appendChild(नवतत्त्वम्('line', {
      x1: coreX + 12, y1: coreY + (coreH / 8) * r, x2: coreX + coreW - 12, y2: coreY + (coreH / 8) * r,
      stroke: '#4a235a', 'stroke-width': '1', 'stroke-dasharray': '4,4'
    }));
  }
  const cT1 = नवतत्त्वम्('text', { x: ox + tileW / 2, y: coreY + coreH / 2 - 22, fill: '#e8daef', 'font-size': '20', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
  cT1.textContent = '18 Kbit SRAM'; coreG.appendChild(cT1);
  const cT2 = नवतत्त्वम्('text', { x: ox + tileW / 2, y: coreY + coreH / 2 + 6, fill: '#bb8fce', 'font-size': '13', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
  cT2.textContent = '16,384 Data + 2,048 Parity'; coreG.appendChild(cT2);
  g.appendChild(coreG);

  // Port A (left) & Port B (right)
  ['A', 'B'].forEach((side) => {
    const isA = side === 'A';
    const वर्ण = isA ? '#4A90D9' : '#2ECC71';
    const भराव = isA ? '#112640' : '#0d2e1f';
    const chX = isA ? leftChX : rightChX;
    const gclk0X = chX - 36, gclk1X = chX - 30;

    // Input/Addr Reg
    const inW = 165, inH = 240;
    const inX = isA ? (coreX - inW - 60) : (coreX + coreW + 60);
    const inY = coreY + 12;
    const inId = `EBR_${col}_${row}_IN_${side}`;
    const inG = नवतत्त्वम्('g', { id: inId, class: 'द्वारखण्ड' });
    inG.appendChild(नवतत्त्वम्('rect', { x: inX, y: inY, width: inW, height: inH, fill: भराव, stroke: वर्ण, 'stroke-width': '1.8', rx: '6' }));
    const inLbl = नवतत्त्वम्('text', { x: inX + inW / 2, y: inY + 22, fill: वर्ण, 'font-size': '12', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
    inLbl.textContent = `Port ${side} Addr/In`; inG.appendChild(inLbl);
    g.appendChild(inG);

    const cEdgeX = isA ? coreX : coreX + coreW;
    const inCoreX = isA ? inX + inW : inX;
    [inY + 65, inY + 125, inY + 185].forEach((py, k) => {
      तारनिर्माणम्(तारस्तर, 'line', { x1: inCoreX, y1: py, x2: cEdgeX, y2: py, stroke: वर्ण, 'stroke-width': '1.8' }, `EBR_${col}_${row}_${side}_CORE_${k}`, inId);
    });

    const inOuterX = isA ? inX : inX + inW;
    [
      { नाम: `AD${side}[13:0]`, t: 0, y: inY + 60,  c: वर्ण },
      { नाम: `DI${side}[17:0]`, t: 1, y: inY + 102, c: वर्ण },
      { नाम: `WE${side}`,       t: 2, y: inY + 144, c: '#f5b041' },
      { नाम: `CS${side}[2:0]`,  t: 3, y: inY + 182, c: '#bb8fce' },
      { नाम: `CE${side}`,       t: 0, y: inY + 216, c: '#a9dfbf' }
    ].forEach((sig) => {
      const tapX = chX + trackOffsets[sig.t];
      तारनिर्माणम्(तारस्तर, 'line', { x1: tapX, y1: sig.y, x2: inOuterX, y2: sig.y, stroke: sig.c, 'stroke-width': '1.5' }, `EBR_${col}_${row}_${sig.नाम}`, '');
      स्विचबिन्दुनिर्माणम्(तारस्तर, tapX, sig.y, sig.c);
      const lbl = नवतत्त्वम्('text', { x: isA ? inX + 8 : inX + inW - 8, y: sig.y + 3.5, fill: sig.c, 'font-size': '10', 'font-weight': '700', 'text-anchor': isA ? 'start' : 'end', 'font-family': 'monospace', 'pointer-events': 'none' });
      lbl.textContent = sig.नाम; inG.appendChild(lbl);
    });

    // OREG + 2:1 Output Bypass Mux
    const regW = 120, regH = 100;
    const regX = isA ? (coreX - regW - 60) : (coreX + coreW + 60);
    const regY = coreY + 300;
    const regId = `EBR_${col}_${row}_OREG_${side}`;
    const regG = नवतत्त्वम्('g', { id: regId, class: 'द्वारखण्ड' });
    regG.appendChild(नवतत्त्वम्('rect', { x: regX, y: regY, width: regW, height: regH, fill: भराव, stroke: वर्ण, 'stroke-width': '1.8', rx: '6' }));
    const rLbl = नवतत्त्वम्('text', { x: regX + regW / 2, y: regY + 38, fill: वर्ण, 'font-size': '13', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
    rLbl.textContent = `OREG_${side}`; regG.appendChild(rLbl);
    const rSub = नवतत्त्वम्('text', { x: regX + regW / 2, y: regY + 60, fill: '#94a3b8', 'font-size': '9', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
    rSub.textContent = `OCE${side} · RST${side}`; regG.appendChild(rSub);
    g.appendChild(regG);

    const outMuxW = 42, outMuxH = 44;
    const outMuxX = isA ? (regX - outMuxW - 38) : (regX + regW + 38);
    const outMuxY = regY + regH / 2 - outMuxH / 2;
    const outMuxId = `EBR_${col}_${row}_OUTMUX_${side}`;
    const coreOutY = regY + regH / 2, bypassY = regY + regH + 22;
    const brX = isA ? (cEdgeX - 24) : (cEdgeX + 24);

    तारनिर्माणम्(तारस्तर, 'line', { x1: cEdgeX, y1: coreOutY, x2: isA ? regX + regW : regX, y2: coreOutY, stroke: वर्ण, 'stroke-width': '1.8' }, `EBR_${col}_${row}_DOUT_${side}`, coreId);
    तारनिर्माणम्(तारस्तर, 'path', {
      d: `M${brX},${coreOutY} L${brX},${bypassY} L${isA ? outMuxX + outMuxW + 14 : outMuxX - 14},${bypassY} L${isA ? outMuxX + outMuxW + 14 : outMuxX - 14},${outMuxY + outMuxH - 10} L${isA ? outMuxX + outMuxW : outMuxX},${outMuxY + outMuxH - 10}`,
      fill: 'none', stroke: '#f5b041', 'stroke-width': '1.4', 'stroke-dasharray': '4,3'
    }, `EBR_${col}_${row}_DOUT_${side}`, coreId);
    तारनिर्माणम्(तारस्तर, 'line', {
      x1: isA ? regX : regX + regW, y1: outMuxY + 12, x2: isA ? outMuxX + outMuxW : outMuxX, y2: outMuxY + 12,
      stroke: वर्ण, 'stroke-width': '1.6'
    }, `EBR_${col}_${row}_OREG_${side}_OUT`, regId);
    मुक्सनिर्माणम्(g, outMuxX, outMuxY, outMuxW, outMuxH, 'REG', `EBR X${col}/Y${row} Port ${side} Output Mux`, '#f5b041', outMuxId);

    const doTapX = chX + trackOffsets[isA ? 1 : 2];
    const muxOutX = isA ? outMuxX : outMuxX + outMuxW, muxOutY = outMuxY + outMuxH / 2;
    तारनिर्माणम्(तारस्तर, 'line', { x1: muxOutX, y1: muxOutY, x2: doTapX, y2: muxOutY, stroke: वर्ण, 'stroke-width': '1.8' }, `EBR_${col}_${row}_DO${side}`, outMuxId);
    स्विचबिन्दुनिर्माणम्(तारस्तर, doTapX, muxOutY, वर्ण);

    // CLKA / CLKB Mux fed from dedicated GCLK0 / GCLK1
    const clkMuxW = 44, clkMuxH = 28;
    const clkMuxX = isA ? (ox + 60) : (ox + tileW - 60 - clkMuxW);
    const clkMuxY = oy + tileH - 65;
    const clkMuxId = `EBR_${col}_${row}_CLK_${side}`;
    const clkInX = isA ? clkMuxX : clkMuxX + clkMuxW;
    const clkOutX = isA ? clkMuxX + clkMuxW : clkMuxX;
    तारनिर्माणम्(तारस्तर, 'line', { x1: gclk0X, y1: clkMuxY + 8, x2: clkInX, y2: clkMuxY + 8, stroke: '#ff6b6b', 'stroke-width': '1.4' }, `EBR_${col}_${row}_GCLK0_${side}`, '');
    स्विचबिन्दुनिर्माणम्(तारस्तर, gclk0X, clkMuxY + 8, '#ff6b6b');
    तारनिर्माणम्(तारस्तर, 'line', { x1: gclk1X, y1: clkMuxY + clkMuxH - 8, x2: clkInX, y2: clkMuxY + clkMuxH - 8, stroke: '#e74c3c', 'stroke-width': '1.4' }, `EBR_${col}_${row}_GCLK1_${side}`, '');
    स्विचबिन्दुनिर्माणम्(तारस्तर, gclk1X, clkMuxY + clkMuxH - 8, '#e74c3c');
    मुक्सनिर्माणम्(g, clkMuxX, clkMuxY, clkMuxW, clkMuxH, `CLK${side}`, `EBR X${col}/Y${row} Port ${side} Clock Mux`, '#ff6b6b', clkMuxId);
    const clkRiseX = regX + regW / 2;
    तारनिर्माणम्(तारस्तर, 'path', {
      d: `M${clkOutX},${clkMuxY + clkMuxH / 2} L${clkRiseX},${clkMuxY + clkMuxH / 2} L${clkRiseX},${regY + regH}`,
      fill: 'none', stroke: '#ff6b6b', 'stroke-width': '1.5'
    }, `EBR_${col}_${row}_CLK${side}_NET`, clkMuxId);
  });

  ब्रामस्तर.appendChild(g);
}

// ============================================================
// एकडीएसपीचित्रणम् — Exact dsp.html sysDSP (2x MULT18X18D + ALU54B) tile at (ox, oy)
// ============================================================
function एकडीएसपीचित्रणम्(स्तराः, ox, oy, tileW, tileH, col, row, leftChX, rightChX, topChY, botChY, trackOffsets) {
  const डीएसपीस्तर = स्तराः['स्तर-डीएसपी'];
  const तारस्तर = स्तराः['स्तर-तार'];

  const g = नवतत्त्वम्('g', { id: `DSP_${col}_${row}`, class: 'द्वारखण्ड' });
  g.appendChild(नवतत्त्वम्('rect', {
    x: ox, y: oy, width: tileW, height: tileH,
    fill: '#071a1a', stroke: '#1ABC9C', 'stroke-width': '2.5', rx: '12'
  }));
  const शीर्षक = नवतत्त्वम्('text', {
    x: ox + 18, y: oy + 26, fill: '#48c9b0', 'font-size': '14', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none'
  });
  शीर्षक.textContent = `sysDSP X${col}/Y${row} — 2× MULT18X18D + Pre-Adder + ALU54B (54-bit MAC)`;
  g.appendChild(शीर्षक);

  const multYs = [oy + 65, oy + 365];
  const multOuts = [];

  multYs.forEach((my, mIdx) => {
    const regX = ox + 55, regW = 90, regH = 72;
    const regAId = `DSP_${col}_${row}_M${mIdx}_REGA`, regBId = `DSP_${col}_${row}_M${mIdx}_REGB`;

    [
      { id: regAId, y: my + 12, label: `REG_A${mIdx}`, sig: `A${mIdx}[17:0]`, t: mIdx * 2 },
      { id: regBId, y: my + 115, label: `REG_B${mIdx}`, sig: `B${mIdx}[17:0]`, t: mIdx * 2 + 1 }
    ].forEach((r) => {
      const rg = नवतत्त्वम्('g', { id: r.id, class: 'द्वारखण्ड' });
      rg.appendChild(नवतत्त्वम्('rect', { x: regX, y: r.y, width: regW, height: regH, fill: '#103524', stroke: '#2ECC71', 'stroke-width': '1.8', rx: '5' }));
      const rt = नवतत्त्वम्('text', { x: regX + regW / 2, y: r.y + regH / 2 + 4, fill: '#6ee09e', 'font-size': '11', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
      rt.textContent = r.label; rg.appendChild(rt);
      g.appendChild(rg);

      const tapX = leftChX + trackOffsets[r.t], py = r.y + regH / 2;
      तारनिर्माणम्(तारस्तर, 'line', { x1: tapX, y1: py, x2: regX, y2: py, stroke: '#48c9b0', 'stroke-width': '1.6' }, `DSP_${col}_${row}_${r.sig}`, '');
      स्विचबिन्दुनिर्माणम्(तारस्तर, tapX, py, '#48c9b0');
    });

    const multX = regX + regW + 65, multW = 155, multH = 155, multY = my + 24;
    const multId = `DSP_${col}_${row}_MULT${mIdx}`;
    const mg = नवतत्त्वम्('g', { id: multId, class: 'द्वारखण्ड' });
    mg.appendChild(नवतत्त्वम्('rect', { x: multX, y: multY, width: multW, height: multH, fill: '#0d3b3b', stroke: '#1ABC9C', 'stroke-width': '2.2', rx: '8' }));
    const mt1 = नवतत्त्वम्('text', { x: multX + multW / 2, y: multY + multH / 2 - 8, fill: '#48c9b0', 'font-size': '15', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
    mt1.textContent = `MULT18×18 #${mIdx}`; mg.appendChild(mt1);
    const mt2 = नवतत्त्वम्('text', { x: multX + multW / 2, y: multY + multH / 2 + 16, fill: '#1ABC9C', 'font-size': '11', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
    mt2.textContent = '18×18 → 36-bit'; mg.appendChild(mt2);
    g.appendChild(mg);

    तारनिर्माणम्(तारस्तर, 'line', { x1: regX + regW, y1: my + 48, x2: multX, y2: my + 48, stroke: '#2ECC71', 'stroke-width': '1.6' }, `DSP_${col}_${row}_M${mIdx}_A`, regAId);
    तारनिर्माणम्(तारस्तर, 'line', { x1: regX + regW, y1: my + 151, x2: multX, y2: my + 151, stroke: '#2ECC71', 'stroke-width': '1.6' }, `DSP_${col}_${row}_M${mIdx}_B`, regBId);

    const pregX = multX + multW + 46, pregW = 88, pregH = 76, pregY = multY + multH / 2 - pregH / 2;
    const pregId = `DSP_${col}_${row}_PREG${mIdx}`;
    const pg = नवतत्त्वम्('g', { id: pregId, class: 'द्वारखण्ड' });
    pg.appendChild(नवतत्त्वम्('rect', { x: pregX, y: pregY, width: pregW, height: pregH, fill: '#103524', stroke: '#2ECC71', 'stroke-width': '1.8', rx: '5' }));
    const pt = नवतत्त्वम्('text', { x: pregX + pregW / 2, y: pregY + pregH / 2 + 4, fill: '#6ee09e', 'font-size': '11', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
    pt.textContent = `PREG_${mIdx}`; pg.appendChild(pt);
    g.appendChild(pg);

    const pmuxX = pregX + pregW + 30, pmuxW = 36, pmuxH = 40, pmuxY = pregY + pregH / 2 - pmuxH / 2;
    const pmuxId = `DSP_${col}_${row}_PMUX${mIdx}`, mOutY = multY + multH / 2, bypY = pregY + pregH + 18;
    तारनिर्माणम्(तारस्तर, 'line', { x1: multX + multW, y1: mOutY, x2: pregX, y2: mOutY, stroke: '#1ABC9C', 'stroke-width': '1.8' }, `DSP_${col}_${row}_P${mIdx}_RAW`, multId);
    तारनिर्माणम्(तारस्तर, 'path', { d: `M${multX + multW + 20},${mOutY} L${multX + multW + 20},${bypY} L${pmuxX - 12},${bypY} L${pmuxX - 12},${pmuxY + pmuxH - 9} L${pmuxX},${pmuxY + pmuxH - 9}`, fill: 'none', stroke: '#f5b041', 'stroke-width': '1.4', 'stroke-dasharray': '4,3' }, `DSP_${col}_${row}_P${mIdx}_RAW`, multId);
    तारनिर्माणम्(तारस्तर, 'line', { x1: pregX + pregW, y1: pmuxY + 10, x2: pmuxX, y2: pmuxY + 10, stroke: '#2ECC71', 'stroke-width': '1.6' }, `DSP_${col}_${row}_PREG${mIdx}_OUT`, pregId);
    मुक्सनिर्माणम्(g, pmuxX, pmuxY, pmuxW, pmuxH, `P${mIdx}`, `DSP X${col}/Y${row} MULT${mIdx} Bypass Mux`, '#f5b041', pmuxId);

    multOuts.push({ x: pmuxX + pmuxW, y: pmuxY + pmuxH / 2, id: pmuxId });
  });

  // ALU54B + OUTREG + Output Bypass Mux -> R[53:0]
  const aluX = ox + 640, aluY = oy + 145, aluW = 215, aluH = 380, aluId = `DSP_${col}_${row}_ALU54B`;
  const aluG = नवतत्त्वम्('g', { id: aluId, class: 'द्वारखण्ड' });
  aluG.appendChild(नवतत्त्वम्('rect', { x: aluX, y: aluY, width: aluW, height: aluH, fill: '#112640', stroke: '#4A90D9', 'stroke-width': '2.4', rx: '10' }));
  const at1 = नवतत्त्वम्('text', { x: aluX + aluW / 2, y: aluY + aluH / 2 - 14, fill: '#7fb3e8', 'font-size': '18', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
  at1.textContent = 'ALU54B'; aluG.appendChild(at1);
  const at2 = नवतत्त्वम्('text', { x: aluX + aluW / 2, y: aluY + aluH / 2 + 12, fill: '#4A90D9', 'font-size': '12', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
  at2.textContent = '54-bit Add / Sub / MAC'; aluG.appendChild(at2);
  g.appendChild(aluG);

  तारनिर्माणम्(तारस्तर, 'path', { d: `M${multOuts[0].x},${multOuts[0].y} L${aluX - 30},${multOuts[0].y} L${aluX - 30},${aluY + 95} L${aluX},${aluY + 95}`, fill: 'none', stroke: '#1ABC9C', 'stroke-width': '2' }, `DSP_${col}_${row}_P0`, multOuts[0].id);
  तारनिर्माणम्(तारस्तर, 'path', { d: `M${multOuts[1].x},${multOuts[1].y} L${aluX - 30},${multOuts[1].y} L${aluX - 30},${aluY + 285} L${aluX},${aluY + 285}`, fill: 'none', stroke: '#1ABC9C', 'stroke-width': '2' }, `DSP_${col}_${row}_P1`, multOuts[1].id);

  // Cascade CIN -> ALU54B -> COUT
  const cascX = aluX + aluW / 2;
  तारनिर्माणम्(तारस्तर, 'line', { x1: cascX, y1: topChY + trackOffsets[0], x2: cascX, y2: aluY, stroke: '#38bdf8', 'stroke-width': '2', 'stroke-dasharray': '6,4' }, `DSP_${col}_${row}_CIN`, '');
  स्विचबिन्दुनिर्माणम्(तारस्तर, cascX, topChY + trackOffsets[0], '#38bdf8');
  तारनिर्माणम्(तारस्तर, 'line', { x1: cascX, y1: aluY + aluH, x2: cascX, y2: botChY + trackOffsets[3], stroke: '#38bdf8', 'stroke-width': '2', 'stroke-dasharray': '6,4' }, `DSP_${col}_${row}_COUT`, aluId);
  स्विचबिन्दुनिर्माणम्(तारस्तर, cascX, botChY + trackOffsets[3], '#38bdf8');

  // OUTREG + Output Mux -> R[53:0]
  const oregX = aluX + aluW + 52, oregW = 105, oregH = 100, oregY = aluY + aluH / 2 - oregH / 2;
  const oregId = `DSP_${col}_${row}_OUTREG`;
  const og = नवतत्त्वम्('g', { id: oregId, class: 'द्वारखण्ड' });
  og.appendChild(नवतत्त्वम्('rect', { x: oregX, y: oregY, width: oregW, height: oregH, fill: '#103524', stroke: '#2ECC71', 'stroke-width': '2', rx: '6' }));
  const ot = नवतत्त्वम्('text', { x: oregX + oregW / 2, y: oregY + oregH / 2 + 4, fill: '#6ee09e', 'font-size': '12', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
  ot.textContent = 'OUTREG'; og.appendChild(ot);
  g.appendChild(og);

  const omuxX = oregX + oregW + 38, omuxW = 40, omuxH = 44, omuxY = oregY + oregH / 2 - omuxH / 2;
  const omuxId = `DSP_${col}_${row}_OUTMUX`, aluOutY = aluY + aluH / 2, oBypY = oregY + oregH + 24;
  तारनिर्माणम्(तारस्तर, 'line', { x1: aluX + aluW, y1: aluOutY, x2: oregX, y2: aluOutY, stroke: '#4A90D9', 'stroke-width': '2' }, `DSP_${col}_${row}_ALU_OUT`, aluId);
  तारनिर्माणम्(तारस्तर, 'path', { d: `M${aluX + aluW + 22},${aluOutY} L${aluX + aluW + 22},${oBypY} L${omuxX - 14},${oBypY} L${omuxX - 14},${omuxY + omuxH - 10} L${omuxX},${omuxY + omuxH - 10}`, fill: 'none', stroke: '#f5b041', 'stroke-width': '1.4', 'stroke-dasharray': '4,3' }, `DSP_${col}_${row}_ALU_OUT`, aluId);
  तारनिर्माणम्(तारस्तर, 'line', { x1: oregX + oregW, y1: omuxY + 12, x2: omuxX, y2: omuxY + 12, stroke: '#2ECC71', 'stroke-width': '1.8' }, `DSP_${col}_${row}_OUTREG_Q`, oregId);
  मुक्सनिर्माणम्(g, omuxX, omuxY, omuxW, omuxH, 'REG', `DSP X${col}/Y${row} Output Bypass Mux`, '#f5b041', omuxId);

  const rTapX = rightChX + trackOffsets[1], rOutY = omuxY + omuxH / 2;
  तारनिर्माणम्(तारस्तर, 'line', { x1: omuxX + omuxW, y1: rOutY, x2: rTapX, y2: rOutY, stroke: '#4A90D9', 'stroke-width': '2' }, `DSP_${col}_${row}_R`, omuxId);
  स्विचबिन्दुनिर्माणम्(तारस्तर, rTapX, rOutY, '#4A90D9');

  // Dedicated Clock Mux (GCLK0 / GCLK1)
  const clkMuxX = ox + 55, clkMuxY = oy + tileH - 54, clkMuxW = 48, clkMuxH = 28, clkMuxId = `DSP_${col}_${row}_CLK`;
  तारनिर्माणम्(तारस्तर, 'line', { x1: leftChX - 36, y1: clkMuxY + 8, x2: clkMuxX, y2: clkMuxY + 8, stroke: '#ff6b6b', 'stroke-width': '1.4' }, `DSP_${col}_${row}_GCLK0`, '');
  स्विचबिन्दुनिर्माणम्(तारस्तर, leftChX - 36, clkMuxY + 8, '#ff6b6b');
  तारनिर्माणम्(तारस्तर, 'line', { x1: leftChX - 30, y1: clkMuxY + clkMuxH - 8, x2: clkMuxX, y2: clkMuxY + clkMuxH - 8, stroke: '#e74c3c', 'stroke-width': '1.4' }, `DSP_${col}_${row}_GCLK1`, '');
  स्विचबिन्दुनिर्माणम्(तारस्तर, leftChX - 30, clkMuxY + clkMuxH - 8, '#e74c3c');
  मुक्सनिर्माणम्(g, clkMuxX, clkMuxY, clkMuxW, clkMuxH, 'CLK', `DSP X${col}/Y${row} Clock Mux`, '#ff6b6b', clkMuxId);
  तारनिर्माणम्(तारस्तर, 'path', { d: `M${clkMuxX + clkMuxW},${clkMuxY + clkMuxH / 2} L${oregX + oregW / 2},${clkMuxY + clkMuxH / 2} L${oregX + oregW / 2},${oregY + oregH}`, fill: 'none', stroke: '#ff6b6b', 'stroke-width': '1.5' }, `DSP_${col}_${row}_CLK_NET`, clkMuxId);

  डीएसपीस्तर.appendChild(g);
}

// ============================================================
// एकपादचित्रणम् — Detailed ECP5 PIC / IOLOGIC tile (exact io.html schematic)
// 2× TRELLIS_IO (PIOA/PIOB or PIOC/PIOD): Pad B, OBUF, IBUF,
// OREG+OMUX, TREG+TMUX, IREG+IMUX, CLK mux, and CIB_PIC 4:1 switchbox -> T0..T3
// ============================================================
function एकपादचित्रणम्(स्तराः, m, trackOffsets) {
  const पादस्तर = स्तराः['स्तर-पाद'];
  const तारस्तर = स्तराः['स्तर-तार'];
  const { ox, oy, w, h, किनारा, सूचक, चैनलय, चैनलक्ष, पादनामानि } = m;

  const g = नवतत्त्वम्('g', { id: `PIC_${किनारा}_${सूचक}`, class: 'द्वारखण्ड' });
  g.appendChild(नवतत्त्वम्('rect', {
    x: ox, y: oy, width: w, height: h,
    fill: '#1b1306', stroke: '#E67E22', 'stroke-width': '2.5', rx: '8'
  }));

  const isHoriz = (किनारा === 'T' || किनारा === 'B');
  const pad = 10;

  // Canonical 340x70 PIO + IOLOGIC + CIB_PIC schematic (y=0 outer Pad B, y=70 inner fabric edge)
  const एकपीआईओचित्रणम् = (लक्ष्य, तारलक्ष्य, ioId, नाम, chDist, trackSign) => {
    // Sub-frame for this PIO
    लक्ष्य.appendChild(नवतत्त्वम्('rect', {
      x: 0, y: 0, width: 340, height: 70,
      fill: '#231808', stroke: '#8a4f16', 'stroke-width': '1.2', 'stroke-dasharray': '4,2', rx: '4'
    }));
    const pLbl = नवतत्त्वम्('text', {
      x: 6, y: 11, fill: '#f5b041', 'font-size': '8.5', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none'
    });
    pLbl.textContent = नाम;
    लक्ष्य.appendChild(pLbl);

    // 1. External Pad (B) on outer edge (y = -14..2)
    const padId = `${ioId}_PAD_B`;
    const padG = नवतत्त्वम्('g', { id: padId, class: 'द्वारखण्ड' });
    padG.appendChild(नवतत्त्वम्('rect', { x: 154, y: -14, width: 32, height: 16, fill: '#3b260a', stroke: '#ffd27f', 'stroke-width': '1.6', rx: '3' }));
    const padT = नवतत्त्वम्('text', { x: 170, y: -3, fill: '#ffd27f', 'font-size': '9.5', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
    padT.textContent = 'B'; padG.appendChild(padT);
    लक्ष्य.appendChild(padG);

    // 2. OBUF (left-center, pointing up to Pad B) & IBUF (right-center, pointing down into fabric)
    const obufId = `${ioId}_OBUF`, ibufId = `${ioId}_IBUF`;
    const obG = नवतत्त्वम्('g', { id: obufId, class: 'द्वारखण्ड' });
    obG.appendChild(नवतत्त्वम्('polygon', { points: '108,26 122,12 136,26', fill: '#3b260a', stroke: '#5dade2', 'stroke-width': '1.4' }));
    obG.appendChild(नवतत्त्वम्('text', { x: 122, y: 24, fill: '#7fb3e8', 'font-size': '6', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = 'OB';
    लक्ष्य.appendChild(obG);

    const ibG = नवतत्त्वम्('g', { id: ibufId, class: 'द्वारखण्ड' });
    ibG.appendChild(नवतत्त्वम्('polygon', { points: '204,12 218,26 232,12', fill: '#103524', stroke: '#2ECC71', 'stroke-width': '1.4' }));
    ibG.appendChild(नवतत्त्वम्('text', { x: 218, y: 19, fill: '#6ee09e', 'font-size': '6', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = 'IB';
    लक्ष्य.appendChild(ibG);

    // Pad B <-> OBUF & IBUF wires
    तारनिर्माणम्(तारलक्ष्य, 'path', { d: 'M122,12 L122,6 L170,6 L170,2', fill: 'none', stroke: '#ffd27f', 'stroke-width': '1.4' }, `${ioId}_PAD_NET`, obufId);
    तारनिर्माणम्(तारलक्ष्य, 'path', { d: 'M170,2 L170,6 L218,6 L218,12', fill: 'none', stroke: '#ffd27f', 'stroke-width': '1.4' }, `${ioId}_PAD_NET`, padId);

    // 3. Output Path: I -> OREG + OMUX -> OBUF
    const oregId = `${ioId}_OREG`, omuxId = `${ioId}_OMUX`;
    const orG = नवतत्त्वम्('g', { id: oregId, class: 'द्वारखण्ड' });
    orG.appendChild(नवतत्त्वम्('rect', { x: 18, y: 40, width: 42, height: 20, fill: '#103524', stroke: '#2ECC71', 'stroke-width': '1.3', rx: '3' }));
    orG.appendChild(नवतत्त्वम्('text', { x: 39, y: 53, fill: '#6ee09e', 'font-size': '7.5', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = 'OREG';
    लक्ष्य.appendChild(orG);
    मुक्सनिर्माणम्(लक्ष्य, 72, 34, 24, 18, 'OM', `${ioId} Output Bypass Mux`, '#5dade2', omuxId);
    तारनिर्माणम्(तारलक्ष्य, 'line', { x1: 60, y1: 45, x2: 72, y2: 45, stroke: '#2ECC71', 'stroke-width': '1.2' }, `${ioId}_OREG_Q`, oregId);
    तारनिर्माणम्(तारलक्ष्य, 'path', { d: 'M96,43 L122,43 L122,26', fill: 'none', stroke: '#5dade2', 'stroke-width': '1.3' }, `${ioId}_OMUX_OUT`, omuxId);

    // 4. Tri-State Path: T -> TREG + TMUX -> OBUF EN
    const tregId = `${ioId}_TREG`, tmuxId = `${ioId}_TMUX`;
    const trG = नवतत्त्वम्('g', { id: tregId, class: 'द्वारखण्ड' });
    trG.appendChild(नवतत्त्वम्('rect', { x: 132, y: 40, width: 42, height: 20, fill: '#1e1030', stroke: '#bb8fce', 'stroke-width': '1.3', rx: '3' }));
    trG.appendChild(नवतत्त्वम्('text', { x: 153, y: 53, fill: '#d2b4de', 'font-size': '7.5', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = 'TREG';
    लक्ष्य.appendChild(trG);
    मुक्सनिर्माणम्(लक्ष्य, 142, 18, 24, 16, 'TM', `${ioId} Tri-State Bypass Mux`, '#bb8fce', tmuxId);
    तारनिर्माणम्(तारलक्ष्य, 'line', { x1: 154, y1: 40, x2: 154, y2: 34, stroke: '#bb8fce', 'stroke-width': '1.2' }, `${ioId}_TREG_Q`, tregId);
    तारनिर्माणम्(तारलक्ष्य, 'line', { x1: 142, y1: 22, x2: 132, y2: 22, stroke: '#bb8fce', 'stroke-width': '1.2' }, `${ioId}_TMUX_OUT`, tmuxId);

    // 5. Input Path: IBUF -> IREG + IMUX -> O
    const iregId = `${ioId}_IREG`, imuxId = `${ioId}_IMUX`;
    const irG = नवतत्त्वम्('g', { id: iregId, class: 'द्वारखण्ड' });
    irG.appendChild(नवतत्त्वम्('rect', { x: 200, y: 40, width: 42, height: 20, fill: '#103524', stroke: '#2ECC71', 'stroke-width': '1.3', rx: '3' }));
    irG.appendChild(नवतत्त्वम्('text', { x: 221, y: 53, fill: '#6ee09e', 'font-size': '7.5', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = 'IREG';
    लक्ष्य.appendChild(irG);
    मुक्सनिर्माणम्(लक्ष्य, 256, 40, 24, 20, 'IM', `${ioId} Input Bypass Mux`, '#2ECC71', imuxId);
    तारनिर्माणम्(तारलक्ष्य, 'line', { x1: 218, y1: 26, x2: 218, y2: 40, stroke: '#2ECC71', 'stroke-width': '1.3' }, `${ioId}_IBUF_OUT`, ibufId);
    तारनिर्माणम्(तारलक्ष्य, 'line', { x1: 242, y1: 48, x2: 256, y2: 48, stroke: '#2ECC71', 'stroke-width': '1.2' }, `${ioId}_IREG_Q`, iregId);
    तारनिर्माणम्(तारलक्ष्य, 'path', { d: 'M218,32 L250,32 L250,56 L256,56', fill: 'none', stroke: '#f5b041', 'stroke-width': '1.1', 'stroke-dasharray': '3,2' }, `${ioId}_IBUF_OUT`, ibufId);

    // 6. Dedicated Clock Mux (GCLK0/1 -> OREG, TREG, IREG)
    const clkMuxId = `${ioId}_CLKMUX`;
    मुक्सनिर्माणम्(लक्ष्य, 296, 42, 32, 18, 'CLK', `${ioId} IOLOGIC Clock Mux (GCLK0/1)`, '#ff6b6b', clkMuxId);
    तारनिर्माणम्(तारलक्ष्य, 'path', { d: 'M296,64 L39,64 L39,60', fill: 'none', stroke: '#ff6b6b', 'stroke-width': '1.1', 'stroke-dasharray': '3,2' }, `${ioId}_CLK_NET`, clkMuxId);

    // 7. Dedicated CIB_PIC Switchbox (4:1 muxes for I, T, O fanning out to all 4 tracks T0-T3)
    const cibY = 74, cibH = 22;
    const cibG = नवतत्त्वम्('g', { id: `${ioId}_CIB_PIC`, class: 'द्वारखण्ड' });
    cibG.appendChild(नवतत्त्वम्('rect', { x: 10, y: cibY, width: 320, height: cibH, fill: '#0d2233', stroke: '#00d4ff', 'stroke-width': '1.4', rx: '4' }));
    cibG.appendChild(नवतत्त्वम्('text', { x: 324, y: cibY + 14, fill: '#00d4ff', 'font-size': '7', 'font-weight': '700', 'text-anchor': 'end', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = 'CIB_PIC';
    लक्ष्य.appendChild(cibG);

    const ports = [
      { नाम: 'I', px: 39, mx: 27, वर्णः: '#5dade2', t: 0, dirIn: true },
      { नाम: 'T', px: 153, mx: 141, वर्णः: '#bb8fce', t: 1, dirIn: true },
      { नाम: 'O', px: 268, mx: 256, वर्णः: '#2ECC71', t: 2, dirIn: false }
    ];
    ports.forEach((p) => {
      const mId = `${ioId}_CIB_${p.नाम}`;
      // Port wire between IOLOGIC and CIB_PIC 4:1 mux
      तारनिर्माणम्(तारलक्ष्य, 'line', { x1: p.px, y1: 60, x2: p.px, y2: cibY + 3, stroke: p.वर्णः, 'stroke-width': '1.4' }, `${ioId}_${p.नाम}`, p.dirIn ? mId : ioId);
      मुक्सनिर्माणम्(लक्ष्य, p.mx, cibY + 3, 24, 16, p.नाम, `CIB_PIC 4:1 Mux: ${ioId}.${p.नाम} ↔ T0..T3`, p.वर्णः, mId);
      // Fan out to all 4 routing tracks (T0-T3) with boxed CB switches
      trackOffsets.forEach((off, t) => {
        const pinX = p.mx + 3 + 18 * (t / 3);
        const tapY = 70 + chDist + trackSign * off;
        तारनिर्माणम्(तारलक्ष्य, 'line', {
          x1: pinX, y1: cibY + 19, x2: pinX, y2: tapY,
          stroke: p.वर्णः, 'stroke-width': t === p.t ? '1.4' : '0.85',
          opacity: t === p.t ? '0.95' : '0.42'
        }, `${ioId}_${p.नाम}_T${t}`, p.dirIn ? '' : mId);
        स्विचबिन्दुनिर्माणम्(तारलक्ष्य, pinX, tapY, t === p.t ? p.वर्णः : '#4a7090');
      });
    });
  };

  for (let k = 0; k < 2; k++) {
    const नाम = पादनामानि[k];
    const px = isHoriz ? (ox + pad + k * ((w - pad * 3) / 2 + pad)) : (ox + pad);
    const py = isHoriz ? (oy + pad) : (oy + pad + k * ((h - pad * 3) / 2 + pad));
    const pw = isHoriz ? ((w - pad * 3) / 2) : (w - pad * 2);
    const ph = isHoriz ? (h - pad * 2) : ((h - pad * 3) / 2);
    const ioId = `IO_${किनारा}_${सूचक}_${नाम}`;

    let tr = '', chDist = 101, trackSign = 1;
    if (किनारा === 'T') {
      tr = `translate(${px + (pw - 340) / 2}, ${py})`;
      chDist = चैनलय - (py + ph);
      trackSign = 1;
    } else if (किनारा === 'B') {
      tr = `translate(${px + (pw + 340) / 2}, ${py + ph}) rotate(180)`;
      chDist = py - चैनलय;
      trackSign = -1;
    } else if (किनारा === 'L') {
      tr = `translate(${px}, ${py + (ph + 340) / 2}) rotate(-90)`;
      chDist = चैनलक्ष - (px + pw);
      trackSign = 1;
    } else if (किनारा === 'R') {
      tr = `translate(${px + pw}, ${py + (ph - 340) / 2}) rotate(90)`;
      chDist = px - चैनलक्ष;
      trackSign = -1;
    }

    const ioG = नवतत्त्वम्('g', { id: ioId, transform: tr });
    const ioWireG = नवतत्त्वम्('g', { transform: tr });
    एकपीआईओचित्रणम्(ioG, ioWireG, ioId, नाम, chDist, trackSign);
    g.appendChild(ioG);
    तारस्तर.appendChild(ioWireG);
  }

  पादस्तर.appendChild(g);
}

// ============================================================
// एकघटिजनित्रचित्रणम् — Detailed ECP5 sysCLOCK PLL (EHXPLLL) + CIB_PLL
// ============================================================
function एकघटिजनित्रचित्रणम्(स्तराः, m, trackOffsets) {
  const घटिजनित्रस्तर = स्तराः['स्तर-घटिजनित्र'];
  const तारस्तर = स्तराः['स्तर-तार'];
  const { ox, oy, w, h, नाम, चैनलय, चैनलक्ष } = m;

  const g = नवतत्त्वम्('g', { id: नाम, class: 'द्वारखण्ड' });
  g.appendChild(नवतत्त्वम्('rect', {
    x: ox, y: oy, width: w, height: h,
    fill: '#1a0b0e', stroke: '#e74c3c', 'stroke-width': '2.4', rx: '8'
  }));

  // Scale canonical 1150x690 EHXPLLL schematic cleanly inside (ox, oy, w, h)
  const sc = Math.min((w - 12) / 1150, (h - 16) / 690);
  const dx = ox + (w - 1150 * sc) / 2;
  const dy = oy + (h - 690 * sc) / 2;
  const inG = नवतत्त्वम्('g', { transform: `translate(${dx}, ${dy}) scale(${sc})` });

  const खण्ड = (x, y, bw, bh, शीर्ष, उप, भरण, सीमा, पाठ, id) => {
    const bg = नवतत्त्वम्('g', { id: `${नाम}_${id}`, class: 'द्वारखण्ड' });
    bg.appendChild(नवतत्त्वम्('rect', { x, y, width: bw, height: bh, fill: भरण, stroke: सीमा, 'stroke-width': '6', rx: '14' }));
    bg.appendChild(नवतत्त्वम्('text', { x: x + bw / 2, y: y + bh / 2 - 4, fill: पाठ, 'font-size': '34', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = शीर्ष;
    if (उप) bg.appendChild(नवतत्त्वम्('text', { x: x + bw / 2, y: y + bh / 2 + 28, fill: '#94a3b8', 'font-size': '22', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = उप;
    inG.appendChild(bg);
  };

  inG.appendChild(नवतत्त्वम्('text', { x: 24, y: 42, fill: '#ff6b6b', 'font-size': '34', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none' })).textContent = `${नाम} (EHXPLLL)`;
  खण्ड(40, 95, 160, 95, 'CLKI_DIV', 'M(1-128)', '#0d2233', '#5dade2', '#7fb3e8', 'CLKI_DIV');
  खण्ड(40, 240, 160, 95, 'CLKFB_DIV', 'N(1-128)', '#0d2233', '#f5b041', '#f8c471', 'CLKFB_DIV');
  खण्ड(255, 145, 130, 140, 'PFD', 'Det', '#2c0f15', '#ff6b6b', '#ff8787', 'PFD');
  खण्ड(430, 165, 115, 100, 'CP', 'Pump', '#2c0f15', '#e74c3c', '#ff8787', 'CP');
  खण्ड(585, 165, 115, 100, 'LPF', 'Filter', '#2c0f15', '#e74c3c', '#ff8787', 'LPF');
  खण्ड(740, 145, 145, 140, 'VCO', '400-800M', '#3b1118', '#ff6b6b', '#ffb3b3', 'VCO');
  खण्ड(430, 420, 190, 95, 'LOCK DET', 'LOCK', '#103524', '#2ecc71', '#6ee09e', 'LOCK_DET');
  खण्ड(80, 480, 290, 125, 'PLL CTRL', 'RST/PHASE', '#1e1030', '#bb8fce', '#d2b4de', 'PLL_CTRL');

  // Internal loop wires
  तारनिर्माणम्(inG, 'line', { x1: 200, y1: 142, x2: 255, y2: 185, stroke: '#5dade2', 'stroke-width': '5' }, `${नाम}_REF`, `${नाम}_CLKI_DIV`);
  तारनिर्माणम्(inG, 'line', { x1: 200, y1: 287, x2: 255, y2: 245, stroke: '#f5b041', 'stroke-width': '5' }, `${नाम}_FB`, `${नाम}_CLKFB_DIV`);
  तारनिर्माणम्(inG, 'line', { x1: 385, y1: 215, x2: 430, y2: 215, stroke: '#ff6b6b', 'stroke-width': '5' }, `${नाम}_PFD`, `${नाम}_PFD`);
  तारनिर्माणम्(inG, 'line', { x1: 545, y1: 215, x2: 585, y2: 215, stroke: '#ff6b6b', 'stroke-width': '5' }, `${नाम}_CP`, `${नाम}_CP`);
  तारनिर्माणम्(inG, 'line', { x1: 700, y1: 215, x2: 740, y2: 215, stroke: '#ff6b6b', 'stroke-width': '6' }, `${नाम}_VCTRL`, `${नाम}_LPF`);

  // 4 Output Dividers (CLKOP, CLKOS, CLKOS2, CLKOS3)
  const outs = [
    { n: 'CLKOP',  y: 75,  c: '#ff6b6b' },
    { n: 'CLKOS',  y: 220, c: '#e74c3c' },
    { n: 'CLKOS2', y: 365, c: '#5dade2' },
    { n: 'CLKOS3', y: 510, c: '#48c9b0' }
  ];
  तारनिर्माणम्(inG, 'line', { x1: 885, y1: 215, x2: 925, y2: 215, stroke: '#ff6b6b', 'stroke-width': '6' }, `${नाम}_VCO`, `${नाम}_VCO`);
  तारनिर्माणम्(inG, 'line', { x1: 925, y1: 120, x2: 925, y2: 555, stroke: '#ff6b6b', 'stroke-width': '6' }, `${नाम}_VCO`, `${नाम}_VCO`);
  outs.forEach((o) => {
    तारनिर्माणम्(inG, 'line', { x1: 925, y1: o.y + 45, x2: 955, y2: o.y + 45, stroke: '#ff6b6b', 'stroke-width': '5' }, `${नाम}_VCO`, `${नाम}_VCO`);
    खण्ड(955, o.y, 175, 90, o.n, 'DIV', '#0d2233', o.c, o.c, o.n);
  });
  g.appendChild(inG);

  // CIB_PLL connection to adjacent corner routing tracks (T0..T3) + GCLK0/1
  const outCol = ['#ff6b6b', '#e74c3c', '#5dade2', '#48c9b0'];
  trackOffsets.forEach((off, t) => {
    const tx = चैनलक्ष + off, ty = चैनलय + off;
    const px = ox + (t + 1) * (w / 5);
    तारनिर्माणम्(तारस्तर, 'line', { x1: px, y1: oy + h, x2: px, y2: ty, stroke: outCol[t], 'stroke-width': '1.5' }, `${नाम}_OUT_T${t}`, नाम);
    स्विचबिन्दुनिर्माणम्(तारस्तर, px, ty, outCol[t]);
    const py = oy + (t + 1) * (h / 5);
    तारनिर्माणम्(तारस्तर, 'line', { x1: (ox < चैनलक्ष ? ox + w : ox), y1: py, x2: tx, y2: py, stroke: outCol[t], 'stroke-width': '1.5' }, `${नाम}_SIDE_T${t}`, नाम);
    स्विचबिन्दुनिर्माणम्(तारस्तर, tx, py, outCol[t]);
  });

  घटिजनित्रस्तर.appendChild(g);
}

// ============================================================
// पादवलयचित्रणम् — Full ECP5 FPGA Grid (chipdb cols x rows) using exact plc2.html PLC2 tiles
// Renders full chip floorplan + 4-sided PIC I/O ring + routing mesh + GCLK0/1 immediately,
// and populates exact 1260x810 PLC2 internals + per-track 6-PIP crossbars for visible tiles on zoom.
// ============================================================
function पादवलयचित्रणम्(प्रकारनाम) {
  const विन्यास = चिपदत्तांशकोषः[प्रकारनाम] || चिपदत्तांशकोषः['LFE5U-25F'];
  const तन्त्रपट = document.getElementById('तन्त्रपट');
  तन्त्रपट.innerHTML = '';

  const स्तम्भाः = Math.max(4, विन्यास.स्तम्भाः - 2); // interior fabric columns
  const पङ्क्तयः = Math.max(4, Math.floor((विन्यास.पङ्क्तयः - 2) / 2.4 / 2) * 2); // matches our 20-row side PIC layout

  const tileW = 1260, tileH = 810, chGap = 110, pad = 260;
  const W = pad * 2 + स्तम्भाः * tileW + (स्तम्भाः - 1) * chGap;
  const H = pad * 2 + पङ्क्तयः * tileH + (पङ्क्तयः - 1) * chGap;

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

  const पादस्तर = स्तराः['स्तर-पाद'];
  const फलकस्तर = स्तराः['स्तर-फलक'];
  const ब्रामस्तर = स्तराः['स्तर-ब्राम'];
  const डीएसपीस्तर = स्तराः['स्तर-डीएसपी'];
  const घटिजनित्रस्तर = स्तराः['स्तर-घटिजनित्र'];
  const घटिस्तर = स्तराः['स्तर-घटिजाल'];
  const तारस्तर = स्तराः['स्तर-तार'];
  const स्विचस्तर = स्तराः['स्तर-स्विच'];

  const pitchX = tileW + chGap;
  const pitchY = tileH + chGap;
  const trackOffsets = [-24, -8, 8, 24];

  const colChX = (i) => pad - chGap / 2 + i * pitchX;
  const rowChY = (j) => pad - chGap / 2 + j * pitchY;
  const topEdgeY = rowChY(0), botEdgeY = rowChY(पङ्क्तयः);
  const leftEdgeX = colChX(0), rightEdgeX = colChX(स्तम्भाः);

  // Full-chip 4-track routing mesh + Dedicated Global Clock lines (GCLK0, GCLK1)
  for (let i = 0; i <= स्तम्भाः; i++) {
    const cx = colChX(i);
    trackOffsets.forEach((off) => {
      तारस्तर.appendChild(नवतत्त्वम्('line', {
        x1: cx + off, y1: topEdgeY, x2: cx + off, y2: botEdgeY,
        stroke: '#244b6b', 'stroke-width': '2', 'pointer-events': 'none'
      }));
    });
    [{ dx: -36, वर्णः: '#ff6b6b' }, { dx: -30, वर्णः: '#e74c3c' }].forEach((clk) => {
      घटिस्तर.appendChild(नवतत्त्वम्('line', {
        x1: cx + clk.dx, y1: topEdgeY, x2: cx + clk.dx, y2: botEdgeY,
        stroke: clk.वर्णः, 'stroke-width': '1.4', 'stroke-dasharray': '6,4', opacity: '0.6', 'pointer-events': 'none'
      }));
    });
  }
  for (let j = 0; j <= पङ्क्तयः; j++) {
    const cy = rowChY(j);
    trackOffsets.forEach((off) => {
      तारस्तर.appendChild(नवतत्त्वम्('line', {
        x1: leftEdgeX, y1: cy + off, x2: rightEdgeX, y2: cy + off,
        stroke: '#244b6b', 'stroke-width': '2', 'pointer-events': 'none'
      }));
    });
  }

  // Register all tiles (IO, PLC2, EBR, DSP) for lazy detail loading on zoom
  const फलकसूची = [];

  // Full 4-sided ECP5 I/O (PIC) perimeter ring
  for (let i = 0; i < स्तम्भाः; i++) {
    const ox = pad + i * pitchX;
    [
      { y: 24, किनारा: 'T', चैनलय: topEdgeY, label: `PIC_T X${i + 1} (PIOA/B)` },
      { y: H - 114, किनारा: 'B', चैनलय: botEdgeY, label: `PIC_B X${i + 1} (PIOA/B)` }
    ].forEach((ed) => {
      const g = नवतत्त्वम्('g', { class: 'पादखण्ड' });
      g.appendChild(नवतत्त्वम्('rect', { x: ox + 40, y: ed.y, width: tileW - 80, height: 90, fill: '#3b260a', stroke: '#E67E22', 'stroke-width': '4', rx: '10' }));
      const t = नवतत्त्वम्('text', { x: ox + tileW / 2, y: ed.y + 54, fill: '#f5b041', 'font-size': '34', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
      t.textContent = ed.label; g.appendChild(t);
      पादस्तर.appendChild(g);
      फलकसूची.push({
        प्रकार: 'IO', ox: ox + 40, oy: ed.y, w: tileW - 80, h: 90,
        किनारा: ed.किनारा, सूचक: i + 1, चैनलय: ed.चैनलय, चैनलक्ष: 0,
        पादनामानि: ['PIOA', 'PIOB'], पूर्णम्: false, शीर्षकपाठ: t
      });
    });
  }
  for (let j = 0; j < पङ्क्तयः; j++) {
    const oy = pad + (पङ्क्तयः - 1 - j) * pitchY;
    const pairLbl = (j % 2 === 0) ? 'PIOA/B' : 'PIOC/D';
    const पादनामानि = (j % 2 === 0) ? ['PIOA', 'PIOB'] : ['PIOC', 'PIOD'];
    [
      { x: 20, किनारा: 'L', चैनलक्ष: leftEdgeX, label: `PIC_L Y${j + 1}` },
      { x: W - 150, किनारा: 'R', चैनलक्ष: rightEdgeX, label: `PIC_R Y${j + 1}` }
    ].forEach((ed) => {
      const g = नवतत्त्वम्('g', { class: 'पादखण्ड' });
      g.appendChild(नवतत्त्वम्('rect', { x: ed.x, y: oy + 30, width: 130, height: tileH - 60, fill: '#3b260a', stroke: '#E67E22', 'stroke-width': '4', rx: '10' }));
      const t = नवतत्त्वम्('text', { x: ed.x + 65, y: oy + tileH / 2 - 10, fill: '#f5b041', 'font-size': '26', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
      t.textContent = ed.label; g.appendChild(t);
      const t2 = नवतत्त्वम्('text', { x: ed.x + 65, y: oy + tileH / 2 + 28, fill: '#ffd27f', 'font-size': '22', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
      t2.textContent = pairLbl; g.appendChild(t2);
      पादस्तर.appendChild(g);
      फलकसूची.push({
        प्रकार: 'IO', ox: ed.x, oy: oy + 30, w: 130, h: tileH - 60,
        किनारा: ed.किनारा, सूचक: j + 1, चैनलय: 0, चैनलक्ष: ed.चैनलक्ष,
        पादनामानि, पूर्णम्: false, शीर्षकपाठ: g
      });
    });
  }

  // Corner sysCLOCK PLL (EHXPLLL) tiles (2 corners for 12F/25F, 4 corners for 45F/85F)
  const pllCorners = [
    { नाम: 'PLL_TL', ox: 20, oy: 24, w: 150, h: 150, चैनलय: topEdgeY, चैनलक्ष: leftEdgeX },
    { नाम: 'PLL_TR', ox: W - 170, oy: 24, w: 150, h: 150, चैनलय: topEdgeY, चैनलक्ष: rightEdgeX }
  ];
  if ((विन्यास.पीएल्एल् || 2) >= 4) {
    pllCorners.push(
      { नाम: 'PLL_BL', ox: 20, oy: H - 174, w: 150, h: 150, चैनलय: botEdgeY, चैनलक्ष: leftEdgeX },
      { नाम: 'PLL_BR', ox: W - 170, oy: H - 174, w: 150, h: 150, चैनलय: botEdgeY, चैनलक्ष: rightEdgeX }
    );
  }
  pllCorners.forEach((p) => {
    const pg = नवतत्त्वम्('g', { class: 'पादखण्ड' });
    pg.appendChild(नवतत्त्वम्('rect', { x: p.ox, y: p.oy, width: p.w, height: p.h, fill: '#2c0f15', stroke: '#e74c3c', 'stroke-width': '4', rx: '10' }));
    const pt = नवतत्त्वम्('text', { x: p.ox + p.w / 2, y: p.oy + p.h / 2 - 6, fill: '#ff6b6b', 'font-size': '32', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
    pt.textContent = p.नाम; pg.appendChild(pt);
    const pt2 = नवतत्त्वम्('text', { x: p.ox + p.w / 2, y: p.oy + p.h / 2 + 28, fill: '#ffb3b3', 'font-size': '20', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
    pt2.textContent = 'EHXPLLL'; pg.appendChild(pt2);
    घटिजनित्रस्तर.appendChild(pg);
    फलकसूची.push({ प्रकार: 'PLL', ...p, पूर्णम्: false, शीर्षकपाठ: pg });
  });

  // Register all PLC2, EBR, DSP interior tiles
  for (let i = 0; i < स्तम्भाः; i++) {
    const col = i + 1;
    const isEbr = विन्यास.ब्रामस्तम्भाः.includes(col);
    const isDsp = विन्यास.डीएसपीस्तम्भाः.includes(col);
    const ox = pad + i * pitchX;

    for (let j = 0; j < पङ्क्तयः; j++) {
      const row = j + 1;
      const oy = pad + (पङ्क्तयः - 1 - j) * pitchY;

      if (isEbr || isDsp) {
        // EBR (on स्तर-ब्राम) or DSP (on स्तर-डीएसपी)
        const लक्ष्यस्तर = isEbr ? ब्रामस्तर : डीएसपीस्तर;
        लक्ष्यस्तर.appendChild(नवतत्त्वम्('rect', {
          x: ox, y: oy, width: tileW, height: tileH,
          fill: isEbr ? '#160d26' : '#081f1f',
          stroke: isEbr ? '#9B59B6' : '#148f77',
          'stroke-width': '3', 'stroke-dasharray': isEbr ? 'none' : '14,8', rx: '12'
        }));
        const lbl = नवतत्त्वम्('text', {
          x: ox + tileW / 2, y: oy + tileH / 2 + 24,
          fill: isEbr ? '#bb8fce' : '#1ABC9C', 'font-size': '72', 'font-weight': '700',
          'text-anchor': 'middle', 'font-family': 'monospace', opacity: '0.65', 'pointer-events': 'none'
        });
        lbl.textContent = isEbr ? `EBR X${col}/Y${row}` : `DSP X${col}/Y${row}`;
        लक्ष्यस्तर.appendChild(lbl);

        फलकसूची.push({
          प्रकार: isEbr ? 'EBR' : 'DSP', col, row, i, j, ox, oy,
          leftChX: colChX(i), rightChX: colChX(i + 1),
          topChY: rowChY(पङ्क्तयः - 1 - j), botChY: rowChY(पङ्क्तयः - j),
          पूर्णम्: false, शीर्षकपाठ: lbl
        });
        continue;
      }

      // Lightweight outer PLC2 frame (always visible at overview)
      const frame = नवतत्त्वम्('rect', {
        x: ox, y: oy, width: tileW, height: tileH,
        fill: '#0a1426', stroke: '#2a4a7a', 'stroke-width': '3', rx: '12'
      });
      फलकस्तर.appendChild(frame);
      const lbl = नवतत्त्वम्('text', {
        x: ox + tileW / 2, y: oy + tileH / 2 + 24,
        fill: '#4a7ab0', 'font-size': '64', 'font-weight': '700',
        'text-anchor': 'middle', 'font-family': 'monospace', opacity: '0.55', 'pointer-events': 'none'
      });
      lbl.textContent = `PLC2 X${col}/Y${row}`;
      फलकस्तर.appendChild(lbl);

      फलकसूची.push({
        col, row, i, j, ox, oy,
        leftChX: colChX(i), rightChX: colChX(i + 1),
        topChY: rowChY(पङ्क्तयः - 1 - j), botChY: rowChY(पङ्क्तयः - j),
        पूर्णम्: false,
        शीर्षकपाठ: lbl
      });
    }
  }

  // Lazy viewport-based population of exact 1260x810 PLC2 internals + per-track 6-PIP crossbars
  const स्विचपूर्ण = new Set();
  const trackColors = ['#00d4ff', '#5dade2', '#48c9b0', '#f5b041'];
  const स्विचनिर्माणम् = (xi, yi) => {
    const k = `${xi}_${yi}`;
    if (स्विचपूर्ण.has(k)) return;
    स्विचपूर्ण.add(k);
    const sx = colChX(xi), sy = rowChY(yi), swSz = 74, cbSz = 14, halfCb = cbSz / 2;
    const swG = नवतत्त्वम्('g', { id: `SW_${xi}_${yi}`, class: 'द्वारखण्ड' });
    swG.appendChild(नवतत्त्वम्('rect', { x: sx - swSz / 2, y: sy - swSz / 2, width: swSz, height: swSz, fill: '#081424', stroke: '#1e3a5f', 'stroke-width': '1.2', 'stroke-dasharray': '4,3', rx: '6' }));
    trackOffsets.forEach((off, t) => {
      const cx = sx + off, cy = sy + off, col = trackColors[t];
      const cbG = नवतत्त्वम्('g', { id: `CB_${xi}_${yi}_T${t}`, class: 'द्वारखण्ड' });
      cbG.appendChild(नवतत्त्वम्('rect', { x: cx - halfCb, y: cy - halfCb, width: cbSz, height: cbSz, fill: '#0d2233', stroke: col, 'stroke-width': '1.4', rx: '2' }));
      [[cx, cy - halfCb], [cx, cy + halfCb], [cx - halfCb, cy], [cx + halfCb, cy]].forEach(([px, py]) => {
        cbG.appendChild(नवतत्त्वम्('circle', { cx: px, cy: py, r: '1.3', fill: col, 'pointer-events': 'none' }));
      });
      cbG.appendChild(नवतत्त्वम्('line', { x1: cx - halfCb, y1: cy, x2: cx + halfCb, y2: cy, stroke: col, 'stroke-width': '0.9', opacity: '0.75', 'pointer-events': 'none' }));
      cbG.appendChild(नवतत्त्वम्('line', { x1: cx, y1: cy - halfCb, x2: cx, y2: cy + halfCb, stroke: col, 'stroke-width': '0.9', opacity: '0.75', 'pointer-events': 'none' }));
      cbG.appendChild(नवतत्त्वम्('line', { x1: cx - halfCb + 1.5, y1: cy - halfCb + 1.5, x2: cx + halfCb - 1.5, y2: cy + halfCb - 1.5, stroke: col, 'stroke-width': '0.8', 'stroke-dasharray': '2,1.5', opacity: '0.85', 'pointer-events': 'none' }));
      cbG.appendChild(नवतत्त्वम्('line', { x1: cx + halfCb - 1.5, y1: cy - halfCb + 1.5, x2: cx - halfCb + 1.5, y2: cy + halfCb - 1.5, stroke: col, 'stroke-width': '0.8', 'stroke-dasharray': '2,1.5', opacity: '0.85', 'pointer-events': 'none' }));
      const tLbl = नवतत्त्वम्('text', { x: cx, y: cy + 2.2, fill: '#ffffff', 'font-size': '5.5', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
      tLbl.textContent = `T${t}`; cbG.appendChild(tLbl);
      swG.appendChild(cbG);
    });
    स्विचस्तर.appendChild(swG);
  };

  // Dedicated dynamic detail sub-groups so zooming out clears all loaded details cleanly
  const विवरणस्तराः = {
    ...स्तराः,
    'स्तर-पाद': नवतत्त्वम्('g', { id: 'विवरण-पाद' }),
    'स्तर-फलक': नवतत्त्वम्('g', { id: 'विवरण-फलक' }),
    'स्तर-ब्राम': नवतत्त्वम्('g', { id: 'विवरण-ब्राम' }),
    'स्तर-डीएसपी': नवतत्त्वम्('g', { id: 'विवरण-डीएसपी' }),
    'स्तर-घटिजनित्र': नवतत्त्वम्('g', { id: 'विवरण-घटिजनित्र' }),
    'स्तर-तार': नवतत्त्वम्('g', { id: 'विवरण-तार' })
  };
  पादस्तर.appendChild(विवरणस्तराः['स्तर-पाद']);
  फलकस्तर.appendChild(विवरणस्तराः['स्तर-फलक']);
  ब्रामस्तर.appendChild(विवरणस्तराः['स्तर-ब्राम']);
  डीएसपीस्तर.appendChild(विवरणस्तराः['स्तर-डीएसपी']);
  घटिजनित्रस्तर.appendChild(विवरणस्तराः['स्तर-घटिजनित्र']);
  तारस्तर.appendChild(विवरणस्तराः['स्तर-तार']);

  let विवरणसक्रिय = false;
  const विवरणस्वच्छता = () => {
    if (!विवरणसक्रिय) return;
    विवरणसक्रिय = false;
    विवरणस्तराः['स्तर-पाद'].innerHTML = '';
    विवरणस्तराः['स्तर-फलक'].innerHTML = '';
    विवरणस्तराः['स्तर-ब्राम'].innerHTML = '';
    विवरणस्तराः['स्तर-डीएसपी'].innerHTML = '';
    विवरणस्तराः['स्तर-घटिजनित्र'].innerHTML = '';
    विवरणस्तराः['स्तर-तार'].innerHTML = '';
    स्तराः['स्तर-सारणी'].innerHTML = '';
    स्तराः['स्तर-विलम्बक'].innerHTML = '';
    स्तराः['स्तर-डीआई'].innerHTML = '';
    स्तराः['स्तर-नियन्त्रण'].innerHTML = '';
    स्तराः['स्तर-विस्तृत'].innerHTML = '';
    स्तराः['स्तर-वहन'].innerHTML = '';
    स्विचस्तर.innerHTML = '';
    स्विचपूर्ण.clear();
    for (const m of फलकसूची) {
      if (m.पूर्णम्) {
        m.पूर्णम् = false;
        if (m.शीर्षकपाठ) m.शीर्षकपाठ.style.display = '';
      }
    }
  };

  svg._दृश्यअद्यतनम् = () => {
    const vb = svg.viewBox.baseVal;
    // Zoomed out -> delete loaded details so full chip is 100% uniform
    if (vb.width > pitchX * 8) {
      विवरणस्वच्छता();
      return;
    }
    const xMin = vb.x - tileW * 0.5, xMax = vb.x + vb.width + tileW * 0.5;
    const yMin = vb.y - tileH * 0.5, yMax = vb.y + vb.height + tileH * 0.5;

    for (const m of फलकसूची) {
      if (m.पूर्णम्) continue;
      const mw = m.w || tileW, mh = m.h || tileH;
      if (m.ox + mw < xMin || m.ox > xMax || m.oy + mh < yMin || m.oy > yMax) continue;
      m.पूर्णम् = true;
      विवरणसक्रिय = true;
      if (m.शीर्षकपाठ) m.शीर्षकपाठ.style.display = 'none';
      if (m.प्रकार === 'IO') {
        एकपादचित्रणम्(विवरणस्तराः, m, trackOffsets);
      } else if (m.प्रकार === 'PLL') {
        एकघटिजनित्रचित्रणम्(विवरणस्तराः, m, trackOffsets);
      } else if (m.प्रकार === 'EBR') {
        एकब्रामचित्रणम्(विवरणस्तराः, m.ox, m.oy, tileW, tileH, m.col, m.row, m.leftChX, m.rightChX, trackOffsets);
      } else if (m.प्रकार === 'DSP') {
        एकडीएसपीचित्रणम्(विवरणस्तराः, m.ox, m.oy, tileW, tileH, m.col, m.row, m.leftChX, m.rightChX, m.topChY, m.botChY, trackOffsets);
      } else {
        एकपीएलसी२चित्रणम्(विवरणस्तराः, m.ox, m.oy, tileW, tileH, m.col, m.row, m.leftChX, m.rightChX, m.topChY, m.botChY, trackOffsets);
      }
      if (m.प्रकार !== 'IO' && m.प्रकार !== 'PLL') {
        const yiTop = पङ्क्तयः - 1 - m.j;
        स्विचनिर्माणम्(m.i, yiTop);
        स्विचनिर्माणम्(m.i + 1, yiTop);
        स्विचनिर्माणम्(m.i, yiTop + 1);
        स्विचनिर्माणम्(m.i + 1, yiTop + 1);
      }
    }
  };

  svg._फलकसूची = फलकसूची;
  svg._परिमाण = { tileW, tileH, स्तम्भाः, पङ्क्तयः };

  तन्त्रपट.appendChild(svg);
  वर्तमानSVG = svg;
  दृश्यनियन्त्रणम्(svg);
  तारचयननियन्त्रणम्(svg);
  उपकरणपट्टस्थापनम्(svg);
  पट्टिकास्थापनम्(svg);
  पट्टिकाअद्यतनम्(svg);
  if (वर्तमानअभिकल्प) अभिकल्पचित्रणम्(svg, वर्तमानअभिकल्प);
}

// ============================================================
// पट्टिकास्थापनम् & पट्टिकाअद्यतनम् — Synchronized Horizontal & Vertical Scrollbars
// ============================================================
function पट्टिकाअद्यतनम्(svg) {
  if (!svg || !svg._मूलदृश्य) return;
  const vb = svg.viewBox.baseVal;
  const मूल = svg._मूलदृश्य;
  const hThumb = document.getElementById('क्षैतिजअङ्गुष्ठ');
  const vThumb = document.getElementById('ऊर्ध्वाधरअङ्गुष्ठ');
  if (!hThumb || !vThumb) return;

  const wPct = Math.min(1, Math.max(0.04, vb.width / मूल.w));
  const xPct = Math.min(1 - wPct, Math.max(0, (vb.x - मूल.x) / मूल.w));
  hThumb.style.width = (wPct * 100).toFixed(2) + '%';
  hThumb.style.left = (xPct * 100).toFixed(2) + '%';

  const hPct = Math.min(1, Math.max(0.04, vb.height / मूल.h));
  const yPct = Math.min(1 - hPct, Math.max(0, (vb.y - मूल.y) / मूल.h));
  vThumb.style.height = (hPct * 100).toFixed(2) + '%';
  vThumb.style.top = (yPct * 100).toFixed(2) + '%';
}

function पट्टिकास्थापनम्(svg) {
  const hTrack = document.getElementById('क्षैतिजपट्टिका');
  const vTrack = document.getElementById('ऊर्ध्वाधरपट्टिका');
  const hThumb = document.getElementById('क्षैतिजअङ्गुष्ठ');
  const vThumb = document.getElementById('ऊर्ध्वाधरअङ्गुष्ठ');
  if (!hTrack || !vTrack || !hThumb || !vThumb) return;

  let dragAxis = null, startPos = 0, startVb = 0;

  hThumb.onpointerdown = (e) => {
    dragAxis = 'x'; startPos = e.clientX; startVb = svg.viewBox.baseVal.x;
    hThumb.setPointerCapture(e.pointerId); e.stopPropagation();
  };
  vThumb.onpointerdown = (e) => {
    dragAxis = 'y'; startPos = e.clientY; startVb = svg.viewBox.baseVal.y;
    vThumb.setPointerCapture(e.pointerId); e.stopPropagation();
  };

  const onMove = (e) => {
    if (!dragAxis) return;
    const vb = svg.viewBox.baseVal;
    const मूल = svg._मूलदृश्य;
    if (dragAxis === 'x') {
      const dx = (e.clientX - startPos) / hTrack.clientWidth;
      vb.x = Math.min(मूल.x + मूल.w - vb.width, Math.max(मूल.x, startVb + dx * मूल.w));
    } else {
      const dy = (e.clientY - startPos) / vTrack.clientHeight;
      vb.y = Math.min(मूल.y + मूल.h - vb.height, Math.max(मूल.y, startVb + dy * मूल.h));
    }
    पट्टिकाअद्यतनम्(svg);
    if (svg._दृश्यअद्यतनम्) svg._दृश्यअद्यतनम्();
  };
  const onUp = () => { dragAxis = null; };

  hThumb.onpointermove = onMove; hThumb.onpointerup = onUp;
  vThumb.onpointermove = onMove; vThumb.onpointerup = onUp;

  hTrack.onclick = (e) => {
    if (e.target === hThumb) return;
    const rect = hTrack.getBoundingClientRect();
    const frac = (e.clientX - rect.left) / rect.width;
    const vb = svg.viewBox.baseVal, मूल = svg._मूलदृश्य;
    vb.x = Math.min(मूल.x + मूल.w - vb.width, Math.max(मूल.x, मूल.x + frac * मूल.w - vb.width / 2));
    पट्टिकाअद्यतनम्(svg);
    if (svg._दृश्यअद्यतनम्) svg._दृश्यअद्यतनम्();
  };
  vTrack.onclick = (e) => {
    if (e.target === vThumb) return;
    const rect = vTrack.getBoundingClientRect();
    const frac = (e.clientY - rect.top) / rect.height;
    const vb = svg.viewBox.baseVal, मूल = svg._मूलदृश्य;
    vb.y = Math.min(मूल.y + मूल.h - vb.height, Math.max(मूल.y, मूल.y + frac * मूल.h - vb.height / 2));
    पट्टिकाअद्यतनम्(svg);
    if (svg._दृश्यअद्यतनम्) svg._दृश्यअद्यतनम्();
  };
}

// ============================================================
// तारचयननियन्त्रणम् — Click a wire to highlight net + driving gate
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
  if (नूतनचौ < मूल.w * 0.01 || नूतनचौ > मूल.w * 4) return;
  vb.x = केन्द्रक्ष - (केन्द्रक्ष - vb.x) * गुणक;
  vb.y = केन्द्रय - (केन्द्रय - vb.y) * गुणक;
  vb.width = नूतनचौ;
  vb.height = नूतनऊँ;
  पट्टिकाअद्यतनम्(svg);
  if (svg._दृश्यअद्यतनम्) svg._दृश्यअद्यतनम्();
}

function दृश्यसमायोजनम्(svg) {
  const vb = svg.viewBox.baseVal;
  const मूल = svg._मूलदृश्य;
  vb.x = मूल.x; vb.y = मूल.y; vb.width = मूल.w; vb.height = मूल.h;
  पट्टिकाअद्यतनम्(svg);
  if (svg._दृश्यअद्यतनम्) svg._दृश्यअद्यतनम्();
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
      पट्टिकाअद्यतनम्(svg);
      if (svg._दृश्यअद्यतनम्) svg._दृश्यअद्यतनम्();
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
    पट्टिकाअद्यतनम्(svg);
  });
  svg.addEventListener('pointerup', () => {
    खींच = false;
    if (svg._दृश्यअद्यतनम्) svg._दृश्यअद्यतनम्();
  });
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

  const सञ्चिका = document.getElementById('सञ्चिकाचयनम्');
  const भारणबटन = document.getElementById('जेसनभारणम्');
  const स्वच्छबटन = document.getElementById('अभिकल्पस्वच्छम्');

  if (भारणबटन && सञ्चिका) {
    भारणबटन.onclick = () => सञ्चिका.click();
    सञ्चिका.onchange = (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const पाठक = new FileReader();
      पाठक.onload = () => {
        try {
          const दत्तांश = JSON.parse(पाठक.result);
          अभिकल्पभारणम्(दत्तांश, f.name);
        } catch (err) {
          alert(`Invalid JSON file: ${err.message}`);
        }
      };
      पाठक.readAsText(f);
      सञ्चिका.value = '';
    };
  }
  if (स्वच्छबटन) {
    स्वच्छबटन.onclick = () => अभिकल्पस्वच्छता();
  }

  // Drag-and-drop JSON onto canvas
  const तन्त्रपट = document.getElementById('तन्त्रपट');
  तन्त्रपट.ondragover = (e) => e.preventDefault();
  तन्त्रपट.ondrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (!f || !f.name.endsWith('.json')) return;
    const पाठक = new FileReader();
    पाठक.onload = () => {
      try { अभिकल्पभारणम्(JSON.parse(पाठक.result), f.name); } catch (_) {}
    };
    पाठक.readAsText(f);
  };
}

// ============================================================
// जेसनविश्लेषणम् & अभिकल्पचित्रणम् — nextpnr-ecp5 JSON Loader & Overlay
// ============================================================
function जेसनविश्लेषणम्(दत्तांश, सञ्चिकानाम) {
  const modules = दत्तांश.modules || {};
  let topName = Object.keys(modules).find((k) => modules[k].attributes && modules[k].attributes.top) || Object.keys(modules)[0];
  if (!topName) throw new Error('No top module found in JSON');
  const mod = modules[topName];
  const cells = mod.cells || {};
  const netnames = mod.netnames || {};

  const bitToNet = new Map();
  for (const [nName, nObj] of Object.entries(netnames)) {
    for (const b of (nObj.bits || [])) {
      if (typeof b === 'number' && !bitToNet.has(b)) bitToNet.set(b, nName);
    }
  }

  const कोष्ठाः = [];
  const गणना = { LUT4: 0, FF: 0, IO: 0, BRAM: 0, DSP: 0, PLL: 0, OTHER: 0 };
  const जालबिन्दवः = new Map();

  for (const [cName, cObj] of Object.entries(cells)) {
    const bel = (cObj.attributes && cObj.attributes.NEXTPNR_BEL) || '';
    const m = bel.match(/X(\d+)\/Y(\d+)\/(.+)/);
    if (!m) continue;
    const col = parseInt(m[1], 10), row = parseInt(m[2], 10), belName = m[3];
    const type = cObj.type || '';
    let वर्ग = 'OTHER';
    if (type.includes('LUT') || type.includes('COMB')) { वर्ग = 'LUT4'; गणना.LUT4++; }
    else if (type.includes('FF')) { वर्ग = 'FF'; गणना.FF++; }
    else if (type.includes('IO')) { वर्ग = 'IO'; गणना.IO++; }
    else if (type.includes('DP16KD') || type.includes('EBR')) { वर्ग = 'BRAM'; गणना.BRAM++; }
    else if (type.includes('MULT') || type.includes('ALU')) { वर्ग = 'DSP'; गणना.DSP++; }
    else if (type.includes('PLL')) { वर्ग = 'PLL'; गणना.PLL++; }
    else { गणना.OTHER++; }

    const कोष्ठ = { नाम: cName, प्रकार: type, वर्ग, col, row, bel: belName };
    कोष्ठाः.push(कोष्ठ);

    const dirs = cObj.port_directions || {};
    const conns = cObj.connections || {};
    for (const [pName, bits] of Object.entries(conns)) {
      const dir = dirs[pName] || 'input';
      for (const b of (bits || [])) {
        if (typeof b !== 'number') continue;
        if (!जालबिन्दवः.has(b)) जालबिन्दवः.set(b, { नाम: bitToNet.get(b) || `net_${b}`, चालक: null, ग्राहिणः: [] });
        const rec = जालबिन्दवः.get(b);
        if (dir === 'output') rec.चालक = कोष्ठ;
        else rec.ग्राहिणः.push(कोष्ठ);
      }
    }
  }

  return {
    सञ्चिकानाम: सञ्चिकानाम || topName,
    निर्माता: दत्तांश.creator || 'nextpnr-ecp5',
    शीर्षमॉड्यूल: topName,
    कोष्ठाः,
    गणना,
    जालानि: [...जालबिन्दवः.values()].filter((n) => n.चालक && n.ग्राहिणः.length > 0)
  };
}

function अभिकल्पचित्रणम्(svg, अभिकल्प) {
  const स्तर = svg.getElementById('स्तर-अभिकल्प');
  if (!स्तर) return;
  स्तर.innerHTML = '';

  const सूची = svg._फलकसूची || [];
  const { tileW, tileH, स्तम्भाः, पङ्क्तयः } = svg._परिमाण || { tileW: 1260, tileH: 810, स्तम्भाः: 28, पङ्क्तयः: 20 };

  const plcList = सूची.filter((t) => !t.प्रकार);
  const ebrList = सूची.filter((t) => t.प्रकार === 'EBR');
  const dspList = सूची.filter((t) => t.प्रकार === 'DSP');
  const ioList  = सूची.filter((t) => t.प्रकार === 'IO');
  const pllList = सूची.filter((t) => t.प्रकार === 'PLL');

  const फलकचयनम् = (c) => {
    if (c.वर्ग === 'IO') {
      if (c.col === 0) return ioList.find((t) => t.किनारा === 'L' && t.सूचक === ((c.row % पङ्क्तयः) + 1)) || ioList[0];
      if (c.row === 0) return ioList.find((t) => t.किनारा === 'B' && t.सूचक === ((c.col % स्तम्भाः) + 1)) || ioList[0];
      return ioList.find((t) => t.किनारा === 'R' && t.सूचक === ((c.row % पङ्क्तयः) + 1)) || ioList[0];
    }
    if (c.वर्ग === 'BRAM') return ebrList.find((t) => t.row === ((c.row % पङ्क्तयः) + 1)) || ebrList[0];
    if (c.वर्ग === 'DSP')  return dspList.find((t) => t.row === ((c.row % पङ्क्तयः) + 1)) || dspList[0];
    if (c.वर्ग === 'PLL')  return pllList[0];
    const tc = Math.max(1, Math.min(स्तम्भाः, c.col || 1));
    const tr = Math.max(1, Math.min(पङ्क्तयः, (c.row || 0) + 1));
    return plcList.find((t) => t.col === tc && t.row === tr) || plcList[(tc * 7 + tr) % plcList.length];
  };

  const फलककोष्ठाः = new Map();
  const कोष्ठकेन्द्र = new Map();
  for (const c of अभिकल्प.कोष्ठाः) {
    const t = फलकचयनम्(c);
    if (!t) continue;
    if (!फलककोष्ठाः.has(t)) फलककोष्ठाः.set(t, []);
    फलककोष्ठाः.get(t).push(c);
    const tw = t.w || tileW, th = t.h || tileH;
    कोष्ठकेन्द्र.set(c, { x: t.ox + tw / 2, y: t.oy + th / 2 });
  }

  const वर्गवर्ण = { LUT4: '#00d4ff', FF: '#2ecc71', IO: '#ffd27f', BRAM: '#bb8fce', DSP: '#1abc9c', PLL: '#ff6b6b', OTHER: '#f5b041' };
  for (const [t, list] of फलककोष्ठाः.entries()) {
    const tw = t.w || tileW, th = t.h || tileH;
    const मुख्य = list[0];
    const वर्ण = वर्गवर्ण[मुख्य.वर्ग] || '#00ffcc';
    const g = नवतत्त्वम्('g', { class: 'द्वारखण्ड' });
    const tt = नवतत्त्वम्('title');
    tt.textContent = list.map((x) => `${x.नाम} (${x.प्रकार}) @ ${x.bel}`).join('\n');
    g.appendChild(tt);
    g.appendChild(नवतत्त्वम्('rect', {
      x: t.ox + 6, y: t.oy + 6, width: tw - 12, height: th - 12,
      fill: वर्ण, 'fill-opacity': '0.18', stroke: वर्ण, 'stroke-width': t.प्रकार === 'IO' ? '6' : '12', rx: '10'
    }));
    const lbl = नवतत्त्वम्('text', {
      x: t.ox + tw / 2, y: t.oy + (t.प्रकार === 'IO' ? th / 2 + 10 : th - 48),
      fill: '#ffffff', 'font-size': t.प्रकार === 'IO' ? '26' : '54', 'font-weight': '700',
      'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none'
    });
    lbl.textContent = list.length === 1 ? मुख्य.नाम : `${list.length} cells (${मुख्य.वर्ग})`;
    g.appendChild(lbl);
    स्तर.appendChild(g);
  }

  for (const n of अभिकल्प.जालानि) {
    const src = कोष्ठकेन्द्र.get(n.चालक);
    if (!src) continue;
    const isClk = /clk|sck|clock/i.test(n.नाम);
    const वर्ण = isClk ? '#ff5252' : '#00ffcc';
    for (const sk of n.ग्राहिणः) {
      const dst = कोष्ठकेन्द्र.get(sk);
      if (!dst || (src.x === dst.x && src.y === dst.y)) continue;
      const midX = (src.x + dst.x) / 2;
      तारनिर्माणम्(स्तर, 'path', {
        d: `M${src.x},${src.y} L${midX},${src.y} L${midX},${dst.y} L${dst.x},${dst.y}`,
        fill: 'none', stroke: वर्ण, 'stroke-width': isClk ? '10' : '7',
        'stroke-dasharray': isClk ? '24,12' : 'none', opacity: isClk ? '0.85' : '0.7'
      }, `JSON_${n.नाम}`, '');
    }
  }
}

function अभिकल्पसारांशअद्यतनम्(अभिकल्प) {
  const फलक = document.getElementById('अभिकल्पसारांश');
  if (!फलक) return;
  if (!अभिकल्प) {
    फलक.innerHTML = `<div class="सारांशशीर्षक">Design Overlay</div><div class="सारांशसंकेत">Upload or drop a <code>nextpnr-ecp5</code> JSON file to visualize placed cells and nets.</div>`;
    return;
  }
  const g = अभिकल्प.गणना;
  फलक.innerHTML = `
    <div class="सारांशशीर्षक">Loaded Design</div>
    <div class="सारांशनाम">${अभिकल्प.सञ्चिकानाम} (${अभिकल्प.शीर्षमॉड्यूल})</div>
    <div class="सारांशपङ्क्ति"><span>Total Cells</span><span class="सारांशमान">${अभिकल्प.कोष्ठाः.length}</span></div>
    <div class="सारांशपङ्क्ति"><span>LUT4</span><span class="सारांशमान">${g.LUT4}</span></div>
    <div class="सारांशपङ्क्ति"><span>FF (TRELLIS_FF)</span><span class="सारांशमान">${g.FF}</span></div>
    <div class="सारांशपङ्क्ति"><span>IO (TRELLIS_IO)</span><span class="सारांशमान">${g.IO}</span></div>
    <div class="सारांशपङ्क्ति"><span>BRAM (DP16KD)</span><span class="सारांशमान">${g.BRAM}</span></div>
    <div class="सारांशपङ्क्ति"><span>DSP (sysDSP)</span><span class="सारांशमान">${g.DSP}</span></div>
    <div class="सारांशपङ्क्ति"><span>PLL (EHXPLLL)</span><span class="सारांशमान">${g.PLL}</span></div>
    <div class="सारांशपङ्क्ति"><span>Routed Nets</span><span class="सारांशमान">${अभिकल्प.जालानि.length}</span></div>
  `;
}

function अभिकल्पभारणम्(दत्तांश, सञ्चिकानाम) {
  वर्तमानअभिकल्प = जेसनविश्लेषणम्(दत्तांश, सञ्चिकानाम);
  window.वर्तमानअभिकल्प = वर्तमानअभिकल्प;
  window.वर्तमानप्रकार = वर्तमानप्रकार;
  window._मूलजेसन = { दत्तांश, सञ्चिकानाम };
  अभिकल्पसारांशअद्यतनम्(वर्तमानअभिकल्प);
  if (वर्तमानSVG) अभिकल्पचित्रणम्(वर्तमानSVG, वर्तमानअभिकल्प);
  const फ्रेम = document.getElementById('जालफ्रेम');
  if (फ्रेम && फ्रेम.contentWindow) {
    फ्रेम.contentWindow.postMessage({ type: 'LOAD_PNR_JSON', data: दत्तांश, name: सञ्चिकानाम }, '*');
  }
}

function अभिकल्पस्वच्छता() {
  वर्तमानअभिकल्प = null;
  window.वर्तमानअभिकल्प = null;
  window._मूलजेसन = null;
  अभिकल्पसारांशअद्यतनम्(null);
  if (वर्तमानSVG) {
    const स्तर = वर्तमानSVG.getElementById('स्तर-अभिकल्प');
    if (स्तर) स्तर.innerHTML = '';
  }
}

async function उदाहरणभारणम्() {
  try {
    const res = await fetch('../tests/bit_to_html/test_data/sample_pnr.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    अभिकल्पभारणम्(await res.json(), 'sample_pnr.json');
  } catch (_) {
    अभिकल्पभारणम्({
      creator: 'nextpnr-ecp5 (embedded example)',
      modules: {
        top: {
          attributes: { top: '00000001' },
          cells: {
            clk_ibuf: { type: 'TRELLIS_IO', attributes: { NEXTPNR_BEL: 'X0/Y7/PIOA' }, port_directions: { O: 'output' }, connections: { O: [3] } },
            count_lut_0: { type: 'LUT4', attributes: { NEXTPNR_BEL: 'X3/Y0/SLICEA_LUT0' }, port_directions: { A: 'input', Z: 'output' }, connections: { A: [14], Z: [22] } },
            count_ff_0: { type: 'TRELLIS_FF', attributes: { NEXTPNR_BEL: 'X3/Y0/SLICEA_FF0' }, port_directions: { CLK: 'input', DI: 'input', Q: 'output' }, connections: { CLK: [3], DI: [22], Q: [14] } },
            led_obuf_0: { type: 'TRELLIS_IO', attributes: { NEXTPNR_BEL: 'X9/Y0/PIOA' }, port_directions: { I: 'input' }, connections: { I: [14] } },
            config_bram: { type: 'DP16KD', attributes: { NEXTPNR_BEL: 'X5/Y5/BRAM0' }, port_directions: { CLKA: 'input', ADA0: 'input' }, connections: { CLKA: [3], ADA0: [14] } },
            mult_inst: { type: 'MULT18X18D', attributes: { NEXTPNR_BEL: 'X7/Y5/DSP0' }, port_directions: { CLK0: 'input', A0: 'input' }, connections: { CLK0: [3], A0: [14] } }
          },
          netnames: { clk: { bits: [3] }, 'led[0]': { bits: [14] }, 'count_next[0]': { bits: [22] } }
        }
      }
    }, 'sample_pnr.json (embedded)');
  }
}

function स्तरफलकनिर्माणम्() {
  const फलक = document.getElementById('स्तरफलक');
  if (!फलक) return;
  फलक.innerHTML = `<div class="panel-header"><span>Layers</span></div><div class="panel-body"></div>`;
  const शरीर = फलक.querySelector('.panel-body');

  for (const स्तर of स्तरविन्यासः) {
    const पंक्ति = document.createElement('label');
    पंक्ति.className = 'layer-row';
    पंक्ति.innerHTML = `
      <div class="layer-swatch" style="background:${स्तर.वर्णः}"></div>
      <span class="layer-label">${स्तर.शीर्षकम्}</span>
      <input type="checkbox" data-layer="${स्तर.नाम}" ${स्तर.दृश्यम् ? 'checked' : ''}>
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
  else if (e.key === 'ArrowLeft') { e.preventDefault(); vb.x -= stepX; if (वर्तमानSVG._दृश्यअद्यतनम्) वर्तमानSVG._दृश्यअद्यतनम्(); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); vb.x += stepX; if (वर्तमानSVG._दृश्यअद्यतनम्) वर्तमानSVG._दृश्यअद्यतनम्(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); vb.y -= stepY; if (वर्तमानSVG._दृश्यअद्यतनम्) वर्तमानSVG._दृश्यअद्यतनम्(); }
  else if (e.key === 'ArrowDown') { e.preventDefault(); vb.y += stepY; if (वर्तमानSVG._दृश्यअद्यतनम्) वर्तमानSVG._दृश्यअद्यतनम्(); }
});

document.addEventListener('DOMContentLoaded', () => {
  const चयन = document.getElementById('प्रकारचयनम्');
  if (चयन) {
    वर्तमानप्रकार = चयन.value;
    चयन.addEventListener('change', () => {
      वर्तमानप्रकार = चयन.value;
      पादवलयचित्रणम्(वर्तमानप्रकार);
    });
  }
  स्तरफलकनिर्माणम्();
  अभिकल्पसारांशअद्यतनम्(null);
  पादवलयचित्रणम्(वर्तमानप्रकार);
});
