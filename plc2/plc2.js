'use strict';

// ============================================================
// Standalone Lattice ECP5 2x2 PLC2 (4x PLC2) Detailed Schematic Viewer
// Exact ECP5 Architecture per PLC2:
//   - 4 Slices (SLICEA, SLICEB, SLICEC, SLICED)
//   - 8 LUT4s (L0, L1 per slice) with A, B, C, D -> F
//   - 8 FFs (F0, F1 per slice) with DI, CE, CLK, LSR -> Q
//   - 8 DI Muxes (selecting LUT.F or external M)
//   - 4 x 3 Per-Slice Control Muxes (CE0/1, CLK0/1, LSR0/1) driving FF0 & FF1
//   - Wide-LUT Mux Tree: 4x F5, 2x F6, 1x F7, 1x F8
//   - Full CCU2C Carry Chain: FCI -> SLICEA -> SLICEC -> SLICEB -> SLICED -> FCO
// ============================================================

const नामस्थानम् = 'http://www.w3.org/2000/svg';

const स्तरविन्यासः = [
  { नाम: 'स्तर-फलक',      शीर्षकम्: 'PLC2 & Slice Frames',        वर्णः: '#2a4a7a', दृश्यम्: true },
  { नाम: 'स्तर-सारणी',    शीर्षकम्: 'LUT4 (x32)',                 वर्णः: '#4A90D9', दृश्यम्: true },
  { नाम: 'स्तर-विलम्बक',  शीर्षकम्: 'FF (x32)',                   वर्णः: '#2ECC71', दृश्यम्: true },
  { नाम: 'स्तर-डीआई',     शीर्षकम्: 'DI Muxes (x32)',             वर्णः: '#5DADE2', दृश्यम्: true },
  { नाम: 'स्तर-नियन्त्रण', शीर्षकम्: 'Control Muxes (CE/CLK/LSR)', वर्णः: '#FF6B6B', दृश्यम्: true },
  { नाम: 'स्तर-विस्तृत',   शीर्षकम्: 'Wide Muxes (F5-F8)',         वर्णः: '#F5B041', दृश्यम्: true },
  { नाम: 'स्तर-वहन',      शीर्षकम्: 'Carry Chain (CCU2C)',        वर्णः: '#38BDF8', दृश्यम्: true },
  { नाम: 'स्तर-स्विच',    शीर्षकम्: 'Switch Matrices',            वर्णः: '#00D4FF', दृश्यम्: true },
  { नाम: 'स्तर-तार',      शीर्षकम्: 'Routing Bus',                वर्णः: '#4A7090', दृश्यम्: true }
];

let वर्तमानSVG = null;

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

function स्विचबिन्दुनिर्माणम्(समूह, cx, cy, वर्णः, शीर्षक) {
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
    x1, y1, x2, y2, stroke: वर्णः, 'stroke-width': '1.4'
  }));
  समूह.appendChild(नवतत्त्वम्('circle', {
    cx: x2, cy: y2, r: '2.6', fill: वर्णः
  }));
  const त = नवतत्त्वम्('text', {
    x: tx, y: ty, fill: वर्णः,
    'font-size': '10', 'font-weight': '700',
    'text-anchor': संरेखण, 'font-family': 'monospace'
  });
  त.textContent = नाम;
  समूह.appendChild(त);
}

// ============================================================
// एकपीएलसी२चित्रणम् — Render one PLC2 tile at (ox, oy)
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

  // 4-track local vertical bus inside PLC2 — anchored to topChY and botChY horizontal tracks (zero hanging ends)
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
      स्विचबिन्दुनिर्माणम्(तारस्तर, localBusX + off, cy, '#4A90D9', `CB Switch: LBUS T${t}`);
    });
  });

  // Outer PLC2 boundary
  फलकस्तर.appendChild(नवतत्त्वम्('rect', {
    x: ox, y: oy, width: tileW, height: tileH,
    fill: '#0a1426', stroke: '#2a4a7a', 'stroke-width': '2.5', rx: '12'
  }));
  const शीर्षक = नवतत्त्वम्('text', {
    x: ox + 18, y: oy + 24, fill: '#7fb3e8', 'font-size': '14', 'font-weight': '700', 'font-family': 'monospace'
  });
  शीर्षक.textContent = `PLC2 X${col}/Y${row} — 4 Slices · 8 LUT4 · 8 FF · 8 DI Mux · 12 Ctrl Mux · F5–F8 · CCU2C`;
  फलकस्तर.appendChild(शीर्षक);

  // PFU Shared Control Bus at bottom inside PLC2:
  // CE0->T0, CE1->T1, LSR0->T2, LSR1->T3 (zero track sharing), CLK0/CLK1->Dedicated Global Clock lines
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
    स्विचबिन्दुनिर्माणम्(तारस्तर, b.tapL, by, b.वर्णः, `CB Switch: ${b.नाम}`);
    स्विचबिन्दुनिर्माणम्(तारस्तर, b.tapR, by, b.वर्णः, `CB Switch: ${b.नाम}`);

    // Clean dark pill behind label so text never overlaps wire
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

  // Slice layout: 2 columns x 2 rows (exact ECP5 PFU slice designations)
  const स्लाइसनामानि = [
    'SLICE0 (A) · Logic / DPRAM',
    'SLICE1 (B) · Logic / DPRAM',
    'SLICE2 (C) · Logic / DPRAM',
    'SLICE3 (D) · Logic Only'
  ];
  const sliceW = 510;
  const sliceH = 340;
  const leftX = ox + 30;
  const rightX = ox + 720;
  const topY = oy + 42;
  const botY = oy + 408;
  const f5निर्गमाः = [];
  const वहनबिन्दवः = {};

  for (let s = 0; s < 4; s++) {
    const sc = s % 2;
    const sr = Math.floor(s / 2);
    const sx = sc === 0 ? leftX : rightX;
    const sy = sr === 0 ? topY : botY;

    // Slice container frame
    फलकस्तर.appendChild(नवतत्त्वम्('rect', {
      x: sx, y: sy, width: sliceW, height: sliceH,
      fill: '#0d1a30', stroke: '#1e3a5f', 'stroke-width': '1.5', 'stroke-dasharray': '5,3', rx: '8'
    }));
    const sLbl = नवतत्त्वम्('text', {
      x: sx + 10, y: sy + 16, fill: '#5d8ab8', 'font-size': '11', 'font-weight': '700', 'font-family': 'monospace'
    });
    sLbl.textContent = `X${col}/Y${row} · ${स्लाइसनामानि[s]}`;
    फलकस्तर.appendChild(sLbl);

    const lutW = 110, lutH = 120;
    const ffW = 115, ffH = 120;
    const lutX = sx + 38;
    const ffX = sx + sliceW - ffW - 34;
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
        // Connect LUT4 input pin to 4 distinct vertical tracks (left channel for sc=0, 4-track local bus for sc=1)
        const tapX = (sc === 0) ? (leftChX + trackOffsets[k]) : (localBusX + localBusOffsets[k]);
        तारनिर्माणम्(तारस्तर, 'line', {
          x1: tapX, y1: py, x2: lutX - 18, y2: py,
          stroke: '#3a7ca5', 'stroke-width': '1.3', opacity: '0.85'
        }, `P_${col}_${row}_S${s}_L${u}_${पिन}`, 'SW_CENTER');
        स्विचबिन्दुनिर्माणम्(तारस्तर, tapX, py, '#4A90D9', `CB Switch: LUT${u}.${पिन}`);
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
      // Connect FF.Q pin to 4 distinct tracks (4-track local bus for sc=0, right channel for sc=1)
      const qTapX = (sc === 0) ? (localBusX + localBusOffsets[sr * 2 + u]) : (rightChX + trackOffsets[sr * 2 + u]);
      तारनिर्माणम्(तारस्तर, 'line', {
        x1: ffX + ffW + 18, y1: ffOutY, x2: qTapX, y2: ffOutY,
        stroke: '#2ECC71', 'stroke-width': '1.4', opacity: '0.85'
      }, `P_${col}_${row}_S${s}_FF${u}_Q`, ffId);
      स्विचबिन्दुनिर्माणम्(तारस्तर, qTapX, ffOutY, '#2ECC71', `CB Switch: FF${u}.Q`);
      विलम्बकस्तर.appendChild(ffG);

      // DI Mux — Col 3 of the 4-column non-overlapping alley
      // Alley layout (lutTipX .. ffTipX = ~195px):
      //   Col 1 (+16..+58): LUT.F branch & F5 Mux
      //   Col 2 (+68..+92): 6-line PFU Control Bus vertical trunk (CE0/1, CLK0/1, LSR0/1)
      //   Col 3 (+102..+148): M0/M1 lane + DI0/DI1 & CE/CLK/LSR Muxes
      //   Col 4 (+156..+184): Output drop lanes to FF1
      const diId = `P_${col}_${row}_S${s}_DI${u}`;
      const lutTipX = lutX + lutW + 18;
      const ffTipX = ffX - 18;
      const ffDiY = uy + ffH / 5;
      const diW = 36, diH = 30;
      const diX = lutTipX + 112;
      const diY = ffDiY - diH / 2;
      const branchX = lutTipX + 14;

      तारनिर्माणम्(डीआईस्तर, 'path', {
        d: `M${lutTipX},${lutOutY} L${branchX},${lutOutY} L${branchX},${diY + 8} L${diX},${diY + 8}`,
        fill: 'none', stroke: '#5dade2', 'stroke-width': '1.4'
      }, `P_${col}_${row}_S${s}_L${u}_F`, lutId);
      डीआईस्तर.appendChild(नवतत्त्वम्('circle', { cx: branchX, cy: lutOutY, r: '2.6', fill: '#5dade2', 'pointer-events': 'none' }));

      // M0 / M1 wired cleanly in Col 3 lane (mLaneX) to topChY / botChY horizontal routing track
      const mLaneX = diX - 10 - u * 5;
      const mEndY = (sr === 0) ? (topChY + trackOffsets[u]) : (botChY + trackOffsets[2 + u]);
      तारनिर्माणम्(डीआईस्तर, 'path', {
        d: `M${mLaneX},${mEndY} L${mLaneX},${diY + diH - 8} L${diX},${diY + diH - 8}`,
        fill: 'none', stroke: '#f39c12', 'stroke-width': '1.3', 'stroke-dasharray': '4,3'
      }, `P_${col}_${row}_S${s}_M${u}`, 'SW_CENTER');
      स्विचबिन्दुनिर्माणम्(डीआईस्तर, mLaneX, mEndY, '#f39c12', `CB Switch: M${u} Routing Tap`);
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

    // Per-Slice Control Muxes (CE0/1, CLK0/1, LSR0/1) in Col 3; 6-line trunk strictly in Col 2 (zero overlap!)
    const lutTipX = lutX + lutW + 18;
    const ffTipX = ffX - 18;
    const cmW = 36, cmH = 20;
    const cmX = lutTipX + 112;
    const trunkBaseX = lutTipX + 68;

    [
      { नाम: 'CE',  idx: 1, वर्णः: '#a9dfbf', b0: बससूची[0], b1: बससूची[1], splitDx: 8,  rx0: 0,  rx1: 4  },
      { नाम: 'CLK', idx: 2, वर्णः: '#ff6b6b', b0: बससूची[2], b1: बससूची[3], splitDx: 18, rx0: 10, rx1: 14 },
      { नाम: 'LSR', idx: 3, वर्णः: '#f7dc6f', b0: बससूची[4], b1: बससूची[5], splitDx: 28, rx0: 20, rx1: 24 }
    ].forEach((cm) => {
      const y0 = uYs[0] + (ffH / 5) * (cm.idx + 1);
      const y1 = uYs[1] + (ffH / 5) * (cm.idx + 1);
      const my = y0 - cmH / 2;
      const outX = cmX + cmW;
      const splitX = outX + cm.splitDx;
      const x0 = trunkBaseX + cm.rx0;
      const x1 = trunkBaseX + cm.rx1;

      // Vertical risers strictly in Col 2 from bottom PFU Control Bus (b0, b1) up into Col 3 Control Mux
      const cmId = `P_${col}_${row}_S${s}_${cm.नाम}`;
      तारनिर्माणम्(नियन्त्रणस्तर, 'path', {
        d: `M${x0},${cm.b0.y} L${x0},${my + 5} L${cmX},${my + 5}`,
        fill: 'none', stroke: cm.b0.वर्णः, 'stroke-width': '1.0', opacity: '0.75'
      }, `P_${col}_${row}_${cm.नाम}0`, 'SW_CENTER');
      स्विचबिन्दुनिर्माणम्(नियन्त्रणस्तर, x0, cm.b0.y, cm.b0.वर्णः, `CB Switch: ${cm.नाम}0 Bus Tap`);

      तारनिर्माणम्(नियन्त्रणस्तर, 'path', {
        d: `M${x1},${cm.b1.y} L${x1},${my + cmH - 5} L${cmX},${my + cmH - 5}`,
        fill: 'none', stroke: cm.b1.वर्णः, 'stroke-width': '1.0', opacity: '0.75'
      }, `P_${col}_${row}_${cm.नाम}1`, 'SW_CENTER');
      स्विचबिन्दुनिर्माणम्(नियन्त्रणस्तर, x1, cm.b1.y, cm.b1.वर्णः, `CB Switch: ${cm.नाम}1 Bus Tap`);

      मुक्सनिर्माणम्(नियन्त्रणस्तर, cmX, my, cmW, cmH, cm.नाम, `X${col}/Y${row} ${स्लाइसनामानि[s]} ${cm.नाम} Mux (Selects ${cm.नाम}0/${cm.नाम}1 → FF0 & FF1)`, cm.वर्णः, cmId);

      // Output in Col 4 -> FF0 (straight) + clean non-overlapping vertical drop -> FF1
      const cmNet = `P_${col}_${row}_S${s}_${cm.नाम}_OUT`;
      तारनिर्माणम्(नियन्त्रणस्तर, 'line', {
        x1: outX, y1: y0, x2: ffTipX, y2: y0,
        stroke: cm.वर्णः, 'stroke-width': '1.4'
      }, cmNet, cmId);
      नियन्त्रणस्तर.appendChild(नवतत्त्वम्('circle', { cx: splitX, cy: y0, r: '2.4', fill: cm.वर्णः, 'pointer-events': 'none' }));
      तारनिर्माणम्(नियन्त्रणस्तर, 'path', {
        d: `M${splitX},${y0} L${splitX},${y1} L${ffTipX},${y1}`,
        fill: 'none', stroke: cm.वर्णः, 'stroke-width': '1.4'
      }, cmNet, cmId);
    });

    // Intra-slice CCU2C carry link
    तारनिर्माणम्(वहनस्तर, 'line', {
      x1: lutBranches[0].lutMidX, y1: uYs[0] + lutH,
      x2: lutBranches[1].lutMidX, y2: uYs[1],
      stroke: '#38bdf8', 'stroke-width': '2', 'stroke-dasharray': '5,3'
    }, `P_${col}_${row}_S${s}_CARRY`, lutBranches[0].lutId);
    वहनबिन्दवः[s] = { midX: lutBranches[0].lutMidX, topY: uYs[0], botY: uYs[1] + lutH, lut0Id: lutBranches[0].lutId, lut1Id: lutBranches[1].lutId };

    // Intra-slice F5 Mux
    const f5Id = `P_${col}_${row}_S${s}_F5`;
    const f5W = 38, f5H = 32;
    const f5X = lutBranches[0].x + 22;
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

  // Inter-slice Wide-LUT Mux Tree in center alley: 2x F6 -> 1x F7 -> 1x F8
  const f6X = ox + 562, f6W = 38, f6H = 34;
  const f6निर्गमाः = [];
  for (let sr = 0; sr < 2; sr++) {
    const lF5 = f5निर्गमाः.find(p => p.sc === 0 && p.sr === sr);
    const rF5 = f5निर्गमाः.find(p => p.sc === 1 && p.sr === sr);
    const f6Id = `P_${col}_${row}_F6_${sr}`;
    const f6Y = lF5.y - f6H / 2;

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

  const f7Id = `P_${col}_${row}_F7`;
  const f7X = ox + 618, f7W = 38, f7H = 36;
  const f7Y = (topY + sliceH + botY) / 2 - f7H / 2;
  const f7LaneX = f6X + f6W + 10;
  तारनिर्माणम्(विस्तृतस्तर, 'path', {
    d: `M${f6निर्गमाः[0].x},${f6निर्गमाः[0].y} L${f7LaneX},${f6निर्गमाः[0].y} L${f7LaneX},${f7Y + 10} L${f7X},${f7Y + 10}`,
    fill: 'none', stroke: '#e67e22', 'stroke-width': '1.5'
  }, `${f6निर्गमाः[0].id}_OUT`, f6निर्गमाः[0].id);
  तारनिर्माणम्(विस्तृतस्तर, 'path', {
    d: `M${f6निर्गमाः[1].x},${f6निर्गमाः[1].y} L${f7LaneX},${f6निर्गमाः[1].y} L${f7LaneX},${f7Y + f7H - 10} L${f7X},${f7Y + f7H - 10}`,
    fill: 'none', stroke: '#e67e22', 'stroke-width': '1.5'
  }, `${f6निर्गमाः[1].id}_OUT`, f6निर्गमाः[1].id);
  मुक्सनिर्माणम्(विस्तृतस्तर, f7X, f7Y, f7W, f7H, 'F7', `X${col}/Y${row} F7 Mux`, '#e67e22', f7Id);

  const f8Id = `P_${col}_${row}_F8`;
  const f8X = ox + 670, f8W = 38, f8H = 36;
  const f8Y = f7Y;
  तारनिर्माणम्(विस्तृतस्तर, 'path', {
    d: `M${f7X + f7W},${f7Y + f7H / 2} L${f8X - 6},${f7Y + f7H / 2} L${f8X - 6},${f8Y + 10} L${f8X},${f8Y + 10}`,
    fill: 'none', stroke: '#00d4ff', 'stroke-width': '1.5'
  }, `${f7Id}_OUT`, f7Id);
  // F8 input 1 (neighbor F7_ext) wired from 4-track local bus track 3
  const f8InBusX = localBusX + localBusOffsets[3];
  तारनिर्माणम्(विस्तृतस्तर, 'path', {
    d: `M${f8InBusX},${f8Y + f8H + 14} L${f8X - 6},${f8Y + f8H + 14} L${f8X - 6},${f8Y + f8H - 10} L${f8X},${f8Y + f8H - 10}`,
    fill: 'none', stroke: '#00d4ff', 'stroke-width': '1.3', 'stroke-dasharray': '3,2'
  }, `${f8Id}_EXT`, 'SW_CENTER');
  स्विचबिन्दुनिर्माणम्(विस्तृतस्तर, f8InBusX, f8Y + f8H + 14, '#00d4ff', 'CB Switch: F8 Ext Input Tap');
  मुक्सनिर्माणम्(विस्तृतस्तर, f8X, f8Y, f8W, f8H, 'F8', `X${col}/Y${row} F8 Mux`, '#00d4ff', f8Id);

  // F8 output wired cleanly back to 4-track local bus track 2
  const f8OutBusX = localBusX + localBusOffsets[2];
  const f8TopY = f8Y - 14;
  तारनिर्माणम्(विस्तृतस्तर, 'path', {
    d: `M${f8X + f8W},${f8Y + f8H / 2} L${f8X + f8W + 8},${f8Y + f8H / 2} L${f8X + f8W + 8},${f8TopY} L${f8OutBusX},${f8TopY}`,
    fill: 'none', stroke: '#00d4ff', 'stroke-width': '1.5'
  }, `${f8Id}_OUT`, f8Id);
  स्विचबिन्दुनिर्माणम्(विस्तृतस्तर, f8OutBusX, f8TopY, '#00d4ff', 'CB Switch: F8 Output Tap');

  // Inter-slice CCU2C Carry Chain inside this PLC2 with 2:1 FCI Entry Mux at SLICE0
  const sA = वहनबिन्दवः[0], sB = वहनबिन्दवः[1], sC = वहनबिन्दवः[2], sD = वहनबिन्दवः[3];
  const cAttr = { fill: 'none', stroke: '#38bdf8', 'stroke-width': '2', 'stroke-dasharray': '6,4' };
  const fciEndY = topChY + trackOffsets[0];
  const fcoEndY = botChY + trackOffsets[3];

  // 2:1 FCI Entry Mux (selects hardwired neighbor FCO vs general-routing FCI start signal)
  const fciMuxId = `P_${col}_${row}_FCI_MUX`;
  const fciMuxW = 24, fciMuxH = 18;
  const fciMuxX = sA.midX - fciMuxW / 2;
  const fciMuxY = oy + 26;
  // Input 0: General-routing FCI start from topChY track 0 via CB switch
  तारनिर्माणम्(वहनस्तर, 'line', {
    ...cAttr, x1: fciMuxX + 6, y1: fciEndY, x2: fciMuxX + 6, y2: fciMuxY
  }, `P_${col}_${row}_FCI_GEN`, 'SW_CENTER');
  स्विचबिन्दुनिर्माणम्(वहनस्तर, fciMuxX + 6, fciEndY, '#38bdf8', 'CB Switch: FCI Start');
  // Input 1: Hardwired fast carry from neighbor PLC2 FCO
  const fciHardX = fciMuxX + fciMuxW - 6;
  तारनिर्माणम्(वहनस्तर, 'line', {
    ...cAttr, x1: fciHardX, y1: oy - 12, x2: fciHardX, y2: fciMuxY
  }, `P_${col}_${row}_FCI_FAST`, `P_${col}_1_S3_LUT1`);
  // FCI Mux trapezoid
  const fciG = नवतत्त्वम्('g', { id: fciMuxId, class: 'द्वारखण्ड' });
  const fciTitle = नवतत्त्वम्('title');
  fciTitle.textContent = `X${col}/Y${row} FCI Entry Mux (Selects Hardwired Neighbor FCO or General-Routing FCI Start)`;
  fciG.appendChild(fciTitle);
  fciG.appendChild(नवतत्त्वम्('polygon', {
    points: `${fciMuxX},${fciMuxY} ${fciMuxX + fciMuxW},${fciMuxY} ${fciMuxX + fciMuxW - 4},${fciMuxY + fciMuxH} ${fciMuxX + 4},${fciMuxY + fciMuxH}`,
    fill: '#141e33', stroke: '#38bdf8', 'stroke-width': '1.5'
  }));
  const fciT = नवतत्त्वम्('text', { x: sA.midX, y: fciMuxY + 12, fill: '#38bdf8', 'font-size': '8', 'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none' });
  fciT.textContent = 'FCI';
  fciG.appendChild(fciT);
  वहनस्तर.appendChild(fciG);

  // FCI Mux output -> SLICE0.LUT0
  तारनिर्माणम्(वहनस्तर, 'line', { ...cAttr, x1: sA.midX, y1: fciMuxY + fciMuxH, x2: sA.midX, y2: sA.topY }, `P_${col}_${row}_FCI_OUT`, fciMuxId);
  तारनिर्माणम्(वहनस्तर, 'line', { ...cAttr, x1: sA.midX, y1: sA.botY, x2: sC.midX, y2: sC.topY }, `P_${col}_${row}_C0`, sA.lut1Id);
  तारनिर्माणम्(वहनस्तर, 'path', {
    ...cAttr,
    d: `M${sC.midX},${sC.botY} L${sC.midX},${botY + sliceH + 14} L${ox + 538},${botY + sliceH + 14} L${ox + 538},${topY - 12} L${sB.midX},${topY - 12} L${sB.midX},${sB.topY}`
  }, `P_${col}_${row}_C1`, sC.lut1Id);
  तारनिर्माणम्(वहनस्तर, 'line', { ...cAttr, x1: sB.midX, y1: sB.botY, x2: sD.midX, y2: sD.topY }, `P_${col}_${row}_C2`, sB.lut1Id);
  तारनिर्माणम्(वहनस्तर, 'line', { ...cAttr, x1: sD.midX, y1: sD.botY, x2: sD.midX, y2: fcoEndY }, `P_${col}_${row}_FCO`, sD.lut1Id);
  स्विचबिन्दुनिर्माणम्(वहनस्तर, sD.midX, fcoEndY, '#38bdf8', 'CB Switch: FCO Tap');
  const fcoT = नवतत्त्वम्('text', { x: sD.midX + 6, y: oy + tileH - 52, fill: '#38bdf8', 'font-size': '10', 'font-weight': '700', 'font-family': 'monospace', 'pointer-events': 'none' });
  fcoT.textContent = 'FCO';
  वहनस्तर.appendChild(fcoT);

  return { fciX: fciHardX, fciY: oy - 12, fcoX: sD.midX, fcoY: fcoEndY };
}

// ============================================================
// चतुःपीएलसी२चित्रणम् — Render 2x2 grid of 4 PLC2 tiles + Switch Matrices
// ============================================================
function चतुःपीएलसी२चित्रणम्() {
  const तन्त्रपट = document.getElementById('तन्त्रपट');
  तन्त्रपट.innerHTML = '';

  const tileW = 1260;
  const tileH = 810;
  const chGap = 110;
  const pad = 90;

  const W = pad * 2 + tileW * 2 + chGap;
  const H = pad * 2 + tileH * 2 + chGap;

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

  const तारस्तर = स्तराः['स्तर-तार'];
  const स्विचस्तर = स्तराः['स्तर-स्विच'];
  const वहनस्तर = स्तराः['स्तर-वहन'];

  // 4-track routing channels: 3 vertical (left, mid, right) x 3 horizontal (top, mid, bottom)
  const leftOuterX = pad / 2;
  const midX = pad + tileW + chGap / 2;
  const rightOuterX = W - pad / 2;
  const topOuterY = pad / 2;
  const midY = pad + tileH + chGap / 2;
  const botOuterY = H - pad / 2;
  const trackOffsets = [-24, -8, 8, 24];

  trackOffsets.forEach((off) => {
    [leftOuterX, midX, rightOuterX].forEach((cx) => {
      तारस्तर.appendChild(नवतत्त्वम्('line', {
        x1: cx + off, y1: topOuterY, x2: cx + off, y2: botOuterY,
        stroke: '#244b6b', 'stroke-width': '2'
      }));
    });
    [topOuterY, midY, botOuterY].forEach((cy) => {
      तारस्तर.appendChild(नवतत्त्वम्('line', {
        x1: leftOuterX, y1: cy + off, x2: rightOuterX, y2: cy + off,
        stroke: '#244b6b', 'stroke-width': '2'
      }));
    });
  });

  // Dedicated Global Clock Network lines (GCLK0, GCLK1) running alongside each vertical channel
  [leftOuterX, midX, rightOuterX].forEach((cx) => {
    [{ dx: -36, वर्णः: '#ff6b6b', नाम: 'GCLK0' }, { dx: -30, वर्णः: '#e74c3c', नाम: 'GCLK1' }].forEach((clk) => {
      तारनिर्माणम्(तारस्तर, 'line', {
        x1: cx + clk.dx, y1: topOuterY, x2: cx + clk.dx, y2: botOuterY,
        stroke: clk.वर्णः, 'stroke-width': '1.4', 'stroke-dasharray': '5,3', opacity: '0.7'
      }, `${clk.नाम}_${Math.round(cx)}`, 'SW_CENTER');
    });
  });

  // Render the 4 PLC2 tiles (2x2: X0/Y1, X1/Y1, X0/Y0, X1/Y0)
  const परिणाम = {};
  for (let col = 0; col < 2; col++) {
    const leftChX = col === 0 ? leftOuterX : midX;
    const rightChX = col === 0 ? midX : rightOuterX;
    for (let row = 0; row < 2; row++) {
      const topChY = row === 1 ? topOuterY : midY;
      const botChY = row === 1 ? midY : botOuterY;
      const ox = pad + col * (tileW + chGap);
      const oy = pad + (1 - row) * (tileH + chGap);
      परिणाम[`${col}_${row}`] = एकपीएलसी२चित्रणम्(स्तराः, ox, oy, tileW, tileH, col, row, leftChX, rightChX, topChY, botChY, trackOffsets);
    }
  }

  // Inter-PLC2 carry chain connecting top PLC2 FCO -> bottom PLC2 FCI in each column
  for (let col = 0; col < 2; col++) {
    const topTile = परिणाम[`${col}_1`];
    const botTile = परिणाम[`${col}_0`];
    तारनिर्माणम्(वहनस्तर, 'path', {
      d: `M${topTile.fcoX},${topTile.fcoY} L${topTile.fcoX},${midY} L${botTile.fciX},${midY} L${botTile.fciX},${botTile.fciY}`,
      fill: 'none', stroke: '#38bdf8', 'stroke-width': '2.4', 'stroke-dasharray': '8,4'
    }, `CARRY_COL_${col}`, `P_${col}_1_S3_LUT1`);
  }

  // 3x3 Switch Matrix intersections — 4 SEPARATE per-track crossbars (T0, T1, T2, T3) at each intersection
  const swSz = 74;
  const swXs = [leftOuterX, midX, rightOuterX];
  const swYs = [topOuterY, midY, botOuterY];
  const trackColors = ['#00d4ff', '#5dade2', '#48c9b0', '#f5b041'];
  swXs.forEach((sx, xi) => {
    swYs.forEach((sy, yi) => {
      const isCenter = (xi === 1 && yi === 1);
      const swG = नवतत्त्वम्('g', { id: isCenter ? 'SW_CENTER' : `SW_${xi}_${yi}`, class: 'द्वारखण्ड' });
      const swT = नवतत्त्वम्('title');
      swT.textContent = `Switch Intersection (${xi},${yi}) — 4 Separate Per-Track Crossbars (T0–T3)`;
      swG.appendChild(swT);
      // Subtle outer boundary framing the 4 separate track crossbars
      swG.appendChild(नवतत्त्वम्('rect', {
        x: sx - swSz / 2, y: sy - swSz / 2, width: swSz, height: swSz,
        fill: '#081424', stroke: '#1e3a5f', 'stroke-width': '1.2', 'stroke-dasharray': '4,3', rx: '6'
      }));

      // 4 independent per-track 6-PIP crossbar switchboxes along the diagonal (T0..T3)
      const cbSz = 14;
      const halfCb = cbSz / 2;
      trackOffsets.forEach((off, t) => {
        const cx = sx + off;
        const cy = sy + off;
        const col = trackColors[t];
        const cbG = नवतत्त्वम्('g', { id: `CB_${xi}_${yi}_T${t}`, class: 'द्वारखण्ड' });
        const cbT = नवतत्त्वम्('title');
        cbT.textContent = `Track T${t} Crossbar (${xi},${yi}) — 6-PIP Disjoint Switch (N${t}↔S${t}, E${t}↔W${t}, N↔E, N↔W, S↔E, S↔W)`;
        cbG.appendChild(cbT);

        // Dedicated crossbar box for track t
        cbG.appendChild(नवतत्त्वम्('rect', {
          x: cx - halfCb, y: cy - halfCb, width: cbSz, height: cbSz,
          fill: '#0d2233', stroke: col, 'stroke-width': '1.4', rx: '2'
        }));
        // N, S, E, W port dots on the 4 edges of the per-track crossbar
        [
          [cx, cy - halfCb], [cx, cy + halfCb],
          [cx - halfCb, cy], [cx + halfCb, cy]
        ].forEach(([px, py]) => {
          cbG.appendChild(नवतत्त्वम्('circle', { cx: px, cy: py, r: '1.3', fill: col, 'pointer-events': 'none' }));
        });
        // 6 internal PIP switch paths: H, V, and 4 corner turns
        cbG.appendChild(नवतत्त्वम्('line', { x1: cx - halfCb, y1: cy, x2: cx + halfCb, y2: cy, stroke: col, 'stroke-width': '0.9', opacity: '0.75', 'pointer-events': 'none' }));
        cbG.appendChild(नवतत्त्वम्('line', { x1: cx, y1: cy - halfCb, x2: cx, y2: cy + halfCb, stroke: col, 'stroke-width': '0.9', opacity: '0.75', 'pointer-events': 'none' }));
        cbG.appendChild(नवतत्त्वम्('line', { x1: cx - halfCb + 1.5, y1: cy - halfCb + 1.5, x2: cx + halfCb - 1.5, y2: cy + halfCb - 1.5, stroke: col, 'stroke-width': '0.8', 'stroke-dasharray': '2,1.5', opacity: '0.85', 'pointer-events': 'none' }));
        cbG.appendChild(नवतत्त्वम्('line', { x1: cx + halfCb - 1.5, y1: cy - halfCb + 1.5, x2: cx - halfCb + 1.5, y2: cy + halfCb - 1.5, stroke: col, 'stroke-width': '0.8', 'stroke-dasharray': '2,1.5', opacity: '0.85', 'pointer-events': 'none' }));
        const tLbl = नवतत्त्वम्('text', {
          x: cx, y: cy + 2.2, fill: '#ffffff', 'font-size': '5.5', 'font-weight': '700',
          'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none'
        });
        tLbl.textContent = `T${t}`;
        cbG.appendChild(tLbl);

        swG.appendChild(cbG);
      });

      स्विचस्तर.appendChild(swG);
    });
  });

  तन्त्रपट.appendChild(svg);
  वर्तमानSVG = svg;
  दृश्यनियन्त्रणम्(svg);
  तारचयननियन्त्रणम्(svg);
  उपकरणपट्टस्थापनम्(svg);
}

// ============================================================
// तारचयननियन्त्रणम् — Click a wire to highlight net + previous (driving) gate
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
      svg.querySelectorAll(`.सक्रियतार[data-net="${जालनाम}"]`).forEach((el) => {
        el.classList.add('प्रकाशित-तार');
      });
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
// Zoom & Pan controls
// ============================================================
function आकारपरिवर्तनम्(svg, गुणक, केन्द्रक्ष, केन्द्रय) {
  const vb = svg.viewBox.baseVal;
  const मूल = svg._मूलदृश्य;
  const नूतनचौ = vb.width * गुणक;
  const नूतनऊँ = vb.height * गुणक;
  if (नूतनचौ < मूल.w * 0.05 || नूतनचौ > मूल.w * 4) return;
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
  फलक.innerHTML = `<div class="panel-header"><span>PLC2 Layers</span></div><div class="panel-body"></div>`;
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
  चतुःपीएलसी२चित्रणम्();
});
