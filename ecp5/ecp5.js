'use strict';

// ============================================================
// ECP5 Fabric Viewer — Top Bar + Sidebar Layers + Toolbar + I/O Blocks
// ============================================================

const नामस्थानम् = 'http://www.w3.org/2000/svg';
let वर्तमानप्रकार = 'LFE5U-25F';

// ============================================================
// स्तरविन्यासः (All 11 Layers as per previous GUI)
// ============================================================
const स्तरविन्यासः = [
  { नाम: 'स्तर-चिपफलक', शीर्षकम्: 'Chip Tiles',  वर्णः: '#334455', दृश्यम्: true,  अपारदर्शिता: 1.0, क्रमः: 0 },
  { नाम: 'स्तर-जालिका',  शीर्षकम्: 'Grid',        वर्णः: '#2d5a7b', दृश्यम्: true,  अपारदर्शिता: 0.85, क्रमः: 1 },
  { नाम: 'स्तर-स्विच',   शीर्षकम्: 'Switch',      वर्णः: '#888888', दृश्यम्: true,  अपारदर्शिता: 1.0, क्रमः: 2 },
  { नाम: 'स्तर-ब्राम',   शीर्षकम्: 'BRAM',        वर्णः: '#9B59B6', दृश्यम्: true,  अपारदर्शिता: 1.0, क्रमः: 3 },
  { नाम: 'स्तर-डीएसपी',  शीर्षकम्: 'DSP',         वर्णः: '#1ABC9C', दृश्यम्: true,  अपारदर्शिता: 1.0, क्रमः: 4 },
  { नाम: 'स्तर-सारणी',   शीर्षकम्: 'LUT',         वर्णः: '#4A90D9', दृश्यम्: true,  अपारदर्शिता: 1.0, क्रमः: 5 },
  { नाम: 'स्तर-विलम्बक', शीर्षकम्: 'FF',          वर्णः: '#2ECC71', दृश्यम्: true,  अपारदर्शिता: 1.0, क्रमः: 6 },
  { नाम: 'स्तर-सीआईबी', शीर्षकम्: 'CIB',         वर्णः: '#F5B041', दृश्यम्: true,  अपारदर्शिता: 1.0, क्रमः: 7 },
  { नाम: 'स्तर-तार',     शीर्षकम्: 'Wires',       वर्णः: '#85C1E9', दृश्यम्: true,  अपारदर्शिता: 0.85, क्रमः: 8 },
  { नाम: 'स्तर-पाद',     शीर्षकम्: 'IOB',         वर्णः: '#E67E22', दृश्यम्: true,  अपारदर्शिता: 1.0, क्रमः: 9 },
  { नाम: 'स्तर-जाल',     शीर्षकम्: 'Nets',        वर्णः: '#E74C3C', दृश्यम्: true,  अपारदर्शिता: 0.7, क्रमः: 10 },
  { नाम: 'स्तर-घटिजाल',  शीर्षकम्: 'Clock Nets',  वर्णः: '#FF5252', दृश्यम्: true,  अपारदर्शिता: 0.8, क्रमः: 11 },
  { नाम: 'स्तर-नामपट्ट',  शीर्षकम्: 'Labels',      वर्णः: '#FFFFFF', दृश्यम्: false, अपारदर्शिता: 1.0, क्रमः: 12 },
];

let वर्तमानSVG = null;

// ============================================================
// आलस्यचित्रणम् — Lazy Rendering Infrastructure
// ============================================================
let फलकमेटासूची = [];
// Tier 1: IOB perimeter (deferred from instant to idle)
let पादनिर्मितम् = false;
let पादनिर्माणकर्ता = null;
// Tier 2: External switch rects + labels
let स्विचरूपनिर्मितम् = false;
let स्विचरूपनिर्माणकर्ता = null;
let स्विचसमूहसूची = [];
// Tier 3: Grid tracks + switch internal detail
let अवसंरचनानिर्मितम् = false;
let अवसंरचनानिर्माणकर्ता = null;
// Tier 4: PLC2 coarse (LUT/FF rects + labels) per-tile
let स्थूलनिर्माणकर्ता = null;
// Tier 5: PLC2 fine (pins, CIB, SW, wires) per-tile
let सूक्ष्मनिर्माणकर्ता = null;
let स्थूलितफलकाः = new Set();
let सूक्ष्मितफलकाः = new Set();
let दृश्यसमयक = null;

function नवतत्त्वम्(टैग, गुणाः = {}) {
  const तत्त्वम् = document.createElementNS(नामस्थानम्, टैग);
  for (const [कुञ्जी, मूल्यम्] of Object.entries(गुणाः)) {
    तत्त्वम्.setAttribute(कुञ्जी, मूल्यम्);
  }
  return तत्त्वम्;
}

// ============================================================
// पादवलयचित्रणम् — Render I/O blocks filling the canvas area
// ============================================================
function पादवलयचित्रणम्(प्रकारनाम) {
  const विन्यास = चिपदत्तांशकोषः[प्रकारनाम];
  if (!विन्यास) return null;

  const तन्त्रपट = document.getElementById('तन्त्रपट');
  तन्त्रपट.innerHTML = '';

  const चौडाई = तन्त्रपट.clientWidth || window.innerWidth;
  const ऊँचाई = तन्त्रपट.clientHeight || window.innerHeight;
  const सीमा = 12;

  const स्तम्भाः = विन्यास.स्तम्भाः;
  const पङ्क्तयः = विन्यास.पङ्क्तयः;

  const उपलब्धचौडाई = चौडाई - सीमा * 2;
  const उपलब्धऊँचाई = ऊँचाई - सीमा * 2;

  const कोष्ठचौडाई = उपलब्धचौडाई / स्तम्भाः;
  const कोष्ठऊँचाई = उपलब्धऊँचाई / पङ्क्तयः;
  const अन्तरम् = Math.max(1.5, Math.min(कोष्ठचौडाई, कोष्ठऊँचाई) * 0.14);

  const svg = नवतत्त्वम्('svg', {
    viewBox: `0 0 ${चौडाई} ${ऊँचाई}`,
    preserveAspectRatio: 'none',
    'data-lod': '0'
  });

  svg._मूलदृश्य = { x: 0, y: 0, w: चौडाई, h: ऊँचाई };

  // Create all 11 layer groups
  const स्तराः = {};
  for (const स्तर of स्तरविन्यासः) {
    const समूह = नवतत्त्वम्('g', { id: स्तर.नाम });
    if (!स्तर.दृश्यम्) समूह.style.display = 'none';
    समूह.style.opacity = स्तर.अपारदर्शिता;
    svg.appendChild(समूह);
    स्तराः[स्तर.नाम] = समूह;
  }

  // Outer chip boundary on Chip Tiles layer
  स्तराः['स्तर-चिपफलक'].appendChild(नवतत्त्वम्('rect', {
    x: सीमा - 4,
    y: सीमा - 4,
    width: उपलब्धचौडाई + 8,
    height: उपलब्धऊँचाई + 8,
    fill: 'none',
    stroke: '#2a3a5a',
    'stroke-width': '1.5',
    rx: '4'
  }));

  // Reset all tier state for fresh render
  फलकमेटासूची = [];
  पादनिर्मितम् = false;
  पादनिर्माणकर्ता = null;
  स्विचरूपनिर्मितम् = false;
  स्विचरूपनिर्माणकर्ता = null;
  स्विचसमूहसूची = [];
  अवसंरचनानिर्मितम् = false;
  अवसंरचनानिर्माणकर्ता = null;
  स्थूलनिर्माणकर्ता = null;
  सूक्ष्मनिर्माणकर्ता = null;
  स्थूलितफलकाः = new Set();
  सूक्ष्मितफलकाः = new Set();

  // Shared IOB geometry (used by both IOB closure and interior logic block layout)
  const शीर्षअधःऊँचाई = कोष्ठऊँचाई * 1.85;
  const शीर्षअधःचौडाई = कोष्ठचौडाई;
  const वामदक्षिणचौडाई = कोष्ठचौडाई * 0.52;
  const मध्यऊँचाई = उपलब्धऊँचाई - शीर्षअधःऊँचाई * 2;
  const पार्श्वपङ्क्तयः = Math.max(8, Math.floor((पङ्क्तयः - 2) / 2.4 / 2) * 2);
  const मध्यपङ्क्तिऊँचाई = मध्यऊँचाई / पार्श्वपङ्क्तयः;

  // ── Store deferred IOB creator (Tier 1: created on idle after initial render) ──
  पादनिर्माणकर्ता = function() {
  // I/O blocks on IOB layer
  const पादसमूह = स्तराः['स्तर-पाद'];

  const पादखण्डचित्रणम् = (स्तम्भ, पङ्क्ति, क्ष, य, बक्सचौडाई, बक्सऊँचाई, अस्तिशीर्षअधः, पादनामानि, किनारा) => {
    const खण्ड = नवतत्त्वम्('g', {
      class: 'पादखण्ड',
      'data-x': स्तम्भ,
      'data-y': पङ्क्ति
    });

    // Outer PIC tile frame
    खण्ड.appendChild(नवतत्त्वम्('rect', {
      x: क्ष,
      y: य,
      width: बक्सचौडाई,
      height: बक्सऊँचाई,
      fill: '#1b1306',
      stroke: '#8a4f16',
      'stroke-width': '0.8',
      rx: '2'
    }));

    const उपअन्तर = Math.max(0.8, Math.min(बक्सचौडाई, बक्सऊँचाई) * 0.08);

    for (let क्रम = 0; क्रम < 2; क्रम++) {
      let कणक्ष, कणय, कणचौडाई, कणऊँचाई;
      if (अस्तिशीर्षअधः) {
        कणचौडाई = (बक्सचौडाई - उपअन्तर * 3) / 2;
        कणऊँचाई = बक्सऊँचाई - उपअन्तर * 2;
        कणक्ष = क्ष + उपअन्तर + क्रम * (कणचौडाई + उपअन्तर);
        कणय = य + उपअन्तर;
      } else {
        कणचौडाई = बक्सचौडाई - उपअन्तर * 2;
        कणऊँचाई = (बक्सऊँचाई - उपअन्तर * 3) / 2;
        कणक्ष = क्ष + उपअन्तर;
        कणय = य + उपअन्तर + क्रम * (कणऊँचाई + उपअन्तर);
      }

      const पादनाम = पादनामानि[क्रम];
      const कण = नवतत्त्वम्('g', {
        class: 'पादकण',
        'data-bel': `X${स्तम्भ}/Y${पङ्क्ति}/${पादनाम}`
      });

      const शीर्षक = नवतत्त्वम्('title');
      शीर्षक.textContent = `PIC X${स्तम्भ}/Y${पङ्क्ति} — ${पादनाम} (TRELLIS_IO: B, I, T, O)`;
      कण.appendChild(शीर्षक);

      कण.appendChild(नवतत्त्वम्('rect', {
        x: कणक्ष,
        y: कणय,
        width: Math.max(1, कणचौडाई),
        height: Math.max(1, कणऊँचाई),
        fill: '#3b260a',
        stroke: '#E67E22',
        'stroke-width': '0.7',
        rx: '1'
      }));

      const अक्षरआकार = Math.max(1.2, Math.min(कणचौडाई * 0.22, कणऊँचाई * 0.28, 4.2));
      const पाठ = नवतत्त्वम्('text', {
        x: कणक्ष + कणचौडाई / 2,
        y: कणय + कणऊँचाई / 2 + अक्षरआकार * 0.35,
        class: 'मध्यमविवरणम्',
        fill: '#f5b041',
        'font-size': अक्षरआकार.toFixed(2),
        'font-weight': '600',
        'text-anchor': 'middle',
        'font-family': 'monospace',
        'pointer-events': 'none'
      });
      पाठ.textContent = पादनाम;
      कण.appendChild(पाठ);

      // TRELLIS_IO pins: 1 external pad (B) facing outside + 3 internal fabric ports (I, T, O) facing inside
      const लघुभुजा = Math.min(कणचौडाई, कणऊँचाई);
      const पिनदैर्घ्य = Math.max(0.8, लघुभुजा * 0.16);
      const पिनत्रिज्या = Math.max(0.35, लघुभुजा * 0.075);
      const पिनअक्षर = Math.max(0.9, Math.min(लघुभुजा * 0.22, 3.2));
      const आन्तरिकद्वाराः = [
        { नाम: 'I', वर्णः: '#5dade2' },
        { नाम: 'T', वर्णः: '#bb8fce' },
        { नाम: 'O', वर्णः: '#58d68d' }
      ];

      const पिनचित्रणम् = (x1, y1, x2, y2, नाम, वर्णः, tx, ty, संरेखण = 'middle') => {
        कण.appendChild(नवतत्त्वम्('line', {
          x1, y1, x2, y2,
          class: 'सूक्ष्मविवरणम्',
          stroke: वर्णः,
          'stroke-width': Math.max(0.25, लघुभुजा * 0.045).toFixed(2),
          'pointer-events': 'none'
        }));
        कण.appendChild(नवतत्त्वम्('circle', {
          cx: x2,
          cy: y2,
          r: पिनत्रिज्या.toFixed(2),
          class: 'सूक्ष्मविवरणम्',
          fill: वर्णः,
          'pointer-events': 'none'
        }));
        const पिनपाठ = नवतत्त्वम्('text', {
          x: tx,
          y: ty,
          class: 'सूक्ष्मविवरणम्',
          fill: वर्णः,
          'font-size': पिनअक्षर.toFixed(2),
          'font-weight': '700',
          'text-anchor': संरेखण,
          'font-family': 'monospace',
          'pointer-events': 'none'
        });
        पिनपाठ.textContent = नाम;
        कण.appendChild(पिनपाठ);
      };

      const स्थानानि = [0.16, 0.5, 0.84];

      if (किनारा === 'top') {
        const bx = कणक्ष + कणचौडाई / 2;
        पिनचित्रणम्(bx, कणय, bx, कणय - पिनदैर्घ्य, 'B', '#ffd27f', bx, कणय + पिनअक्षर * 1.05);
        आन्तरिकद्वाराः.forEach((द्वार, idx) => {
          const px = कणक्ष + कणचौडाई * स्थानानि[idx];
          पिनचित्रणम्(px, कणय + कणऊँचाई, px, कणय + कणऊँचाई + पिनदैर्घ्य, द्वार.नाम, द्वार.वर्णः, px, कणय + कणऊँचाई - पिनअक्षर * 0.25);
        });
      } else if (किनारा === 'bottom') {
        const bx = कणक्ष + कणचौडाई / 2;
        पिनचित्रणम्(bx, कणय + कणऊँचाई, bx, कणय + कणऊँचाई + पिनदैर्घ्य, 'B', '#ffd27f', bx, कणय + कणऊँचाई - पिनअक्षर * 0.25);
        आन्तरिकद्वाराः.forEach((द्वार, idx) => {
          const px = कणक्ष + कणचौडाई * स्थानानि[idx];
          पिनचित्रणम्(px, कणय, px, कणय - पिनदैर्घ्य, द्वार.नाम, द्वार.वर्णः, px, कणय + पिनअक्षर * 1.05);
        });
      } else if (किनारा === 'left') {
        const by = कणय + कणऊँचाई / 2;
        पिनचित्रणम्(कणक्ष, by, कणक्ष - पिनदैर्घ्य, by, 'B', '#ffd27f', कणक्ष + पिनअक्षर * 0.35, by + पिनअक्षर * 0.35, 'start');
        आन्तरिकद्वाराः.forEach((द्वार, idx) => {
          const py = कणय + कणऊँचाई * स्थानानि[idx];
          पिनचित्रणम्(कणक्ष + कणचौडाई, py, कणक्ष + कणचौडाई + पिनदैर्घ्य, py, द्वार.नाम, द्वार.वर्णः, कणक्ष + कणचौडाई - पिनअक्षर * 0.35, py + पिनअक्षर * 0.35, 'end');
        });
      } else if (किनारा === 'right') {
        const by = कणय + कणऊँचाई / 2;
        पिनचित्रणम्(कणक्ष + कणचौडाई, by, कणक्ष + कणचौडाई + पिनदैर्घ्य, by, 'B', '#ffd27f', कणक्ष + कणचौडाई - पिनअक्षर * 0.35, by + पिनअक्षर * 0.35, 'end');
        आन्तरिकद्वाराः.forEach((द्वार, idx) => {
          const py = कणय + कणऊँचाई * स्थानानि[idx];
          पिनचित्रणम्(कणक्ष, py, कणक्ष - पिनदैर्घ्य, py, द्वार.नाम, द्वार.वर्णः, कणक्ष + पिनअक्षर * 0.35, py + पिनअक्षर * 0.35, 'start');
        });
      }

      खण्ड.appendChild(कण);
    }

    पादसमूह.appendChild(खण्ड);
  };

  // Top & Bottom edges
  for (let स्तम्भ = 0; स्तम्भ < स्तम्भाः; स्तम्भ++) {
    const बक्सचौडाई = Math.max(4, शीर्षअधःचौडाई - अन्तरम्);
    const बक्सऊँचाई = Math.max(8, शीर्षअधःऊँचाई - अन्तरम्);
    const क्ष = सीमा + स्तम्भ * कोष्ठचौडाई + (कोष्ठचौडाई - बक्सचौडाई) / 2;

    पादखण्डचित्रणम्(स्तम्भ, पङ्क्तयः - 1, क्ष, सीमा + अन्तरम् / 2, बक्सचौडाई, बक्सऊँचाई, true, ['PIOA', 'PIOB'], 'top');
    पादखण्डचित्रणम्(स्तम्भ, 0, क्ष, सीमा + उपलब्धऊँचाई - शीर्षअधःऊँचाई + अन्तरम् / 2, बक्सचौडाई, बक्सऊँचाई, true, ['PIOA', 'PIOB'], 'bottom');
  }

  // Left & Right edges (taller, narrower PIO boxes grouped in 4-PIO pairs)
  const वामदक्षिणबक्स = Math.max(8, वामदक्षिणचौडाई - अन्तरम्);
  for (const स्तम्भ of [0, स्तम्भाः - 1]) {
    const किनारा = स्तम्भ === 0 ? 'left' : 'right';
    const क्ष = (स्तम्भ === 0)
      ? सीमा + अन्तरम् / 2
      : सीमा + उपलब्धचौडाई - वामदक्षिणबक्स - अन्तरम् / 2;

    for (let सूचक = 0; सूचक < पार्श्वपङ्क्तयः; सूचक++) {
      const य = सीमा + शीर्षअधःऊँचाई + (पार्श्वपङ्क्तयः - 1 - सूचक) * मध्यपङ्क्तिऊँचाई + 1.5;
      const बक्सऊँचाई = Math.max(10, मध्यपङ्क्तिऊँचाई - 3);
      const पादनामानि = (सूचक % 2 === 0) ? ['PIOA', 'PIOB'] : ['PIOC', 'PIOD'];
      पादखण्डचित्रणम्(स्तम्भ, सूचक + 1, क्ष, य, वामदक्षिणबक्स, बक्सऊँचाई, false, पादनामानि, किनारा);
    }

    // Visual 4-PIO pair grouping frames
    for (let सूचक = 0; सूचक + 1 < पार्श्वपङ्क्तयः; सूचक += 2) {
      const शीर्षय = सीमा + शीर्षअधःऊँचाई + (पार्श्वपङ्क्तयः - 1 - (सूचक + 1)) * मध्यपङ्क्तिऊँचाई + 0.5;
      const युग्म = नवतत्त्वम्('rect', {
        x: क्ष - 1.5,
        y: शीर्षय,
        width: वामदक्षिणबक्स + 3,
        height: मध्यपङ्क्तिऊँचाई * 2 - 1,
        fill: 'none',
        stroke: '#f5b041',
        'stroke-width': '1',
        'stroke-dasharray': '3,2',
        rx: '3',
        'pointer-events': 'none'
      });
      पादसमूह.appendChild(युग्म);
    }
  }
  पादनिर्मितम् = true;
  }; // end पादनिर्माणकर्ता (Tier 1)

  // ============================================================
  // Interior Logic Blocks (PLC2 / PFU: 4 Slices = LUT + FF) & Switch Matrices
  // ============================================================

  const चिपस्तर = स्तराः['स्तर-चिपफलक'];
  const जालिकास्तर = स्तराः['स्तर-जालिका'];
  const सारणीस्तर = स्तराः['स्तर-सारणी'];
  const विलम्बकस्तर = स्तराः['स्तर-विलम्बक'];
  const सीआईबीस्तर = स्तराः['स्तर-सीआईबी'];
  const तारस्तर = स्तराः['स्तर-तार'];
  const स्विचस्तर = स्तराः['स्तर-स्विच'];

  const आन्तरिकक्ष = सीमा + वामदक्षिणचौडाई + 6;
  const आन्तरिकय = सीमा + शीर्षअधःऊँचाई + 6;
  const आन्तरिकचौडाई = उपलब्धचौडाई - वामदक्षिणचौडाई * 2 - 12;
  const आन्तरिकऊँचाई = मध्यऊँचाई - 12;

  const आन्तरिकस्तम्भाः = Math.max(1, स्तम्भाः - 2);
  const आन्तरिकपङ्क्तयः = पार्श्वपङ्क्तयः;

  const तर्कस्तम्भकदम = आन्तरिकचौडाई / आन्तरिकस्तम्भाः;
  const तर्कपङ्क्तिकदम = आन्तरिकऊँचाई / आन्तरिकपङ्क्तयः;
  const मार्गअन्तर = Math.max(3, Math.min(तर्कस्तम्भकदम, तर्कपङ्क्तिकदम) * 0.24);
  const तर्कचौडाई = Math.max(4, तर्कस्तम्भकदम - मार्गअन्तर);
  const तर्कऊँचाई = Math.max(4, तर्कपङ्क्तिकदम - मार्गअन्तर);

  const स्विचआकार = Math.max(3, मार्गअन्तर * 0.72);
  const स्विचपिन = Math.max(0.6, स्विचआकार * 0.22);
  const स्विचअक्षर = Math.max(0.65, Math.min(स्विचआकार * 0.26, 2.2));
  const आधास्विच = स्विचआकार / 2;
  // 4-track routing bundle (2 outer tracks visible at overview, all 4 tracks revealed on zoom)
  const मार्गस्थानानि = [-आधास्विच * 0.62, -आधास्विच * 0.2, आधास्विच * 0.2, आधास्विच * 0.62];

  const स्लाइसनामानि = ['SLICEA', 'SLICEB', 'SLICEC', 'SLICED'];

  for (let i = 0; i < आन्तरिकस्तम्भाः; i++) {
    const स्तम्भ = i + 1;
    // Leave vertical slots open for EBR and DSP columns
    if (विन्यास.ब्रामस्तम्भाः.includes(स्तम्भ) || विन्यास.डीएसपीस्तम्भाः.includes(स्तम्भ)) continue;

    for (let j = 0; j < आन्तरिकपङ्क्तयः; j++) {
      const पङ्क्ति = j + 1;
      const rx = आन्तरिकक्ष + i * तर्कस्तम्भकदम + मार्गअन्तर / 2;
      const ry = आन्तरिकय + (आन्तरिकपङ्क्तयः - 1 - j) * तर्कपङ्क्तिकदम + मार्गअन्तर / 2;

      // PLC2 outer tile on Chip Tiles layer
      const फलक = नवतत्त्वम्('g', {
        class: 'तर्कफलक',
        'data-x': स्तम्भ,
        'data-y': पङ्क्ति
      });
      const फलकशीर्षक = नवतत्त्वम्('title');
      फलकशीर्षक.textContent = `PLC2 X${स्तम्भ}/Y${पङ्क्ति} (4 Slices: LUT4, FF | CIB: routing to fabric | SW: F5/F6/F7/F8 switches)`;
      फलक.appendChild(फलकशीर्षक);
      फलक.appendChild(नवतत्त्वम्('rect', {
        x: rx,
        y: ry,
        width: तर्कचौडाई,
        height: तर्कऊँचाई,
        fill: '#0e1a30',
        stroke: '#25426e',
        'stroke-width': '0.5',
        rx: '1.5'
      }));
      चिपस्तर.appendChild(फलक);

      // ── Store metadata for lazy rendering (PLC2 internals created on demand) ──
      फलकमेटासूची.push({ स्तम्भ, पङ्क्ति, rx, ry });
    }
  }

  // ── Tier 2: External switch matrix rects + labels (created on first zoom) ──
  स्विचरूपनिर्माणकर्ता = function() {
    स्विचसमूहसूची = [];
    for (let i = 0; i <= आन्तरिकस्तम्भाः; i++) {
      const cx = आन्तरिकक्ष + i * तर्कस्तम्भकदम;
      const अस्तिसीमास्तम्भ = i === 0 || i === आन्तरिकस्तम्भाः ||
        विन्यास.ब्रामस्तम्भाः.includes(i) || विन्यास.ब्रामस्तम्भाः.includes(i + 1) ||
        विन्यास.डीएसपीस्तम्भाः.includes(i) || विन्यास.डीएसपीस्तम्भाः.includes(i + 1);

      for (let j = 0; j <= आन्तरिकपङ्क्तयः; j++) {
        const cy = आन्तरिकय + (आन्तरिकपङ्क्तयः - j) * तर्कपङ्क्तिकदम;
        const अस्तिCIB = अस्तिसीमास्तम्भ || j === 0 || j === आन्तरिकपङ्क्तयः;
        const प्रकारनाम = अस्तिCIB ? 'CIB' : 'SW';
        const रेखावर्ण = अस्तिCIB ? '#f39c12' : '#00d4ff';
        const भराववर्ण = अस्तिCIB ? '#2b1e0a' : '#0d2233';

        const swG = नवतत्त्वम्('g', {
          class: 'स्विचकण',
          'data-x': i,
          'data-y': j,
          'data-sw-type': प्रकारनाम
        });
        const swT = नवतत्त्वम्('title');
        swT.textContent = अस्तिCIB
          ? `CIB Switchbox X${i}/Y${j} (Bridges I/O, EBR, DSP to Span-1/2/6 tracks)`
          : `Logic Switchbox X${i}/Y${j} (PLC2 PIP crossbar: N/S/E/W Span-1/2/6 tracks)`;
        swG.appendChild(swT);

        const आधा = स्विचआकार / 2;
        swG.appendChild(नवतत्त्वम्('rect', {
          x: cx - आधा,
          y: cy - आधा,
          width: स्विचआकार,
          height: स्विचआकार,
          fill: भराववर्ण,
          stroke: रेखावर्ण,
          'stroke-width': '0.45',
          rx: '0.8'
        }));

        const swLbl = नवतत्त्वम्('text', {
          x: cx, y: cy + स्विचअक्षर * 0.35,
          class: 'मध्यमविवरणम्',
          fill: '#ffffff', 'font-size': स्विचअक्षर.toFixed(2),
          'font-weight': '700', 'text-anchor': 'middle', 'font-family': 'monospace',
          opacity: '0.85', 'pointer-events': 'none'
        });
        swLbl.textContent = प्रकारनाम;
        swG.appendChild(swLbl);

        स्विचस्तर.appendChild(swG);
        स्विचसमूहसूची.push({ समूह: swG, cx, cy, रेखावर्ण, आधा });
      }
    }
    स्विचरूपनिर्मितम् = true;
  };

  // ── Tier 3: Grid tracks + switch internal detail (created on deeper zoom) ──
  अवसंरचनानिर्माणकर्ता = function() {
    // Horizontal routing tracks
    for (let j = 0; j <= आन्तरिकपङ्क्तयः; j++) {
      const cy = आन्तरिकय + (आन्तरिकपङ्क्तयः - j) * तर्कपङ्क्तिकदम;
      for (let i = 0; i < आन्तरिकस्तम्भाः; i++) {
        const x1 = आन्तरिकक्ष + i * तर्कस्तम्भकदम + आधास्विच;
        const x2 = आन्तरिकक्ष + (i + 1) * तर्कस्तम्भकदम - आधास्विच;
        मार्गस्थानानि.forEach((offset, t) => {
          जालिकास्तर.appendChild(नवतत्त्वम्('line', {
            x1, y1: cy + offset,
            x2, y2: cy + offset,
            class: (t === 1 || t === 2) ? 'मार्गरेखा मध्यमविवरणम्' : 'मार्गरेखा',
            'data-track': `H-${i}-${j}-${t}`,
            stroke: '#1e3f5a',
            'stroke-width': '0.3',
            opacity: '0.75',
            'pointer-events': 'none'
          }));
        });
      }
    }
    // Vertical routing tracks
    for (let i = 0; i <= आन्तरिकस्तम्भाः; i++) {
      const cx = आन्तरिकक्ष + i * तर्कस्तम्भकदम;
      for (let j = 0; j < आन्तरिकपङ्क्तयः; j++) {
        const y1 = आन्तरिकय + (आन्तरिकपङ्क्तयः - j) * तर्कपङ्क्तिकदम - आधास्विच;
        const y2 = आन्तरिकय + (आन्तरिकपङ्क्तयः - (j + 1)) * तर्कपङ्क्तिकदम + आधास्विच;
        मार्गस्थानानि.forEach((offset, t) => {
          जालिकास्तर.appendChild(नवतत्त्वम्('line', {
            x1: cx + offset, y1,
            x2: cx + offset, y2,
            class: (t === 1 || t === 2) ? 'मार्गरेखा मध्यमविवरणम्' : 'मार्गरेखा',
            'data-track': `V-${i}-${j}-${t}`,
            stroke: '#1e3f5a',
            'stroke-width': '0.3',
            opacity: '0.75',
            'pointer-events': 'none'
          }));
        });
      }
    }
    // Switch internal detail: through-lines, diagonals, PIPs
    for (const sw of स्विचसमूहसूची) {
      const { समूह, cx, cy, रेखावर्ण, आधा } = sw;
      for (const offset of मार्गस्थानानि) {
        समूह.appendChild(नवतत्त्वम्('line', {
          x1: cx - आधा - स्विचपिन, y1: cy + offset,
          x2: cx + आधा + स्विचपिन, y2: cy + offset,
          class: 'सूक्ष्मविवरणम्',
          stroke: रेखावर्ण, 'stroke-width': '0.18', opacity: '0.6', 'pointer-events': 'none'
        }));
        समूह.appendChild(नवतत्त्वम्('line', {
          x1: cx + offset, y1: cy - आधा - स्विचपिन,
          x2: cx + offset, y2: cy + आधा + स्विचपिन,
          class: 'सूक्ष्मविवरणम्',
          stroke: रेखावर्ण, 'stroke-width': '0.18', opacity: '0.6', 'pointer-events': 'none'
        }));
      }
      समूह.appendChild(नवतत्त्वम्('line', {
        x1: cx - आधा * 0.62, y1: cy - आधा * 0.62,
        x2: cx + आधा * 0.62, y2: cy + आधा * 0.62,
        class: 'सूक्ष्मविवरणम्',
        stroke: रेखावर्ण, 'stroke-width': '0.16', 'stroke-dasharray': '0.6,0.5', opacity: '0.55', 'pointer-events': 'none'
      }));
      समूह.appendChild(नवतत्त्वम्('line', {
        x1: cx + आधा * 0.62, y1: cy - आधा * 0.62,
        x2: cx - आधा * 0.62, y2: cy + आधा * 0.62,
        class: 'सूक्ष्मविवरणम्',
        stroke: रेखावर्ण, 'stroke-width': '0.16', 'stroke-dasharray': '0.6,0.5', opacity: '0.55', 'pointer-events': 'none'
      }));
      for (const ox of मार्गस्थानानि) {
        for (const oy of मार्गस्थानानि) {
          समूह.appendChild(नवतत्त्वम्('circle', {
            cx: cx + ox, cy: cy + oy,
            r: Math.max(0.16, स्विचआकार * 0.042).toFixed(2),
            class: 'सूक्ष्मविवरणम्',
            fill: रेखावर्ण, opacity: '0.85', 'pointer-events': 'none'
          }));
        }
      }
    }
    अवसंरचनानिर्मितम् = true;
  };

  // ── Shared geometry calculator for Tier 4 & 5 ──
  const फलकज्यामिति = (rx, ry) => {
    const बाह्यअन्तर = Math.max(0.5, Math.min(तर्कचौडाई, तर्कऊँचाई) * 0.04);
    const मध्यअन्तरक्ष = Math.max(1.8, तर्कचौडाई * 0.16);
    const मध्यअन्तरय = Math.max(0.7, तर्कऊँचाई * 0.07);
    const स्लाइसचौ = (तर्कचौडाई - बाह्यअन्तर * 2 - मध्यअन्तरक्ष) / 2;
    const स्लाइसऊँ = (तर्कऊँचाई - बाह्यअन्तर * 2 - मध्यअन्तरय) / 2;
    const उपपङ्क्तिअन्तर = Math.max(0.35, स्लाइसऊँ * 0.14);
    const उपऊँ = (स्लाइसऊँ - उपपङ्क्तिअन्तर) / 2;
    const पिनलम्बाई = Math.max(0.22, Math.min(स्लाइसचौ, उपऊँ) * 0.08);
    const पिनअक्षर = Math.max(0.28, Math.min(उपऊँ * 0.14, 1.1));
    const शीर्षअक्षर = Math.max(0.38, Math.min(स्लाइसचौ * 0.09, उपऊँ * 0.24, 1.5));
    const पिनबिन्दु = Math.max(0.10, पिनलम्बाई * 0.28);
    const मध्यबसक्ष = rx + बाह्यअन्तर + स्लाइसचौ + मध्यअन्तरक्ष * 0.16;
    const वामचैनलक्ष = rx - मार्गअन्तर / 2;
    const दक्षिणचैनलक्ष = rx + तर्कचौडाई + मार्गअन्तर / 2;
    const शीर्षचैनलय = ry - मार्गअन्तर / 2;
    const अधःचैनलय = ry + तर्कऊँचाई + मार्गअन्तर / 2;
    return { बाह्यअन्तर, मध्यअन्तरक्ष, मध्यअन्तरय, स्लाइसचौ, स्लाइसऊँ, उपपङ्क्तिअन्तर, उपऊँ, पिनलम्बाई, पिनअक्षर, शीर्षअक्षर, पिनबिन्दु, मध्यबसक्ष, वामचैनलक्ष, दक्षिणचैनलक्ष, शीर्षचैनलय, अधःचैनलय };
  };

  // ── Tier 4: PLC2 coarse detail — LUT/FF rects + labels (per-tile, viewport) ──
  स्थूलनिर्माणकर्ता = function(meta) {
    const { स्तम्भ, पङ्क्ति, rx, ry } = meta;
    const tileKey = `${स्तम्भ}-${पङ्क्ति}`;
    const tg = {};
    for (const lid of ['स्तर-सारणी', 'स्तर-विलम्बक', 'स्तर-सीआईबी', 'स्तर-स्विच', 'स्तर-तार']) {
      const g = नवतत्त्वम्('g', { 'data-tile': tileKey });
      स्तराः[lid].appendChild(g);
      tg[lid] = g;
    }
    meta.समूहाः = tg;

    const G = फलकज्यामिति(rx, ry);
    const { बाह्यअन्तर, मध्यअन्तरक्ष, मध्यअन्तरय, स्लाइसचौ, स्लाइसऊँ, उपपङ्क्तिअन्तर, उपऊँ, पिनलम्बाई, शीर्षअक्षर } = G;
    const सारणीस्तर = tg['स्तर-सारणी'];
    const विलम्बकस्तर = tg['स्तर-विलम्बक'];

    for (let s = 0; s < 4; s++) {
      const sc = s % 2;
      const sr = Math.floor(s / 2);
      const sx = rx + बाह्यअन्तर + sc * (स्लाइसचौ + मध्यअन्तरक्ष);
      const sy = ry + बाह्यअन्तर + sr * (स्लाइसऊँ + मध्यअन्तरय);
      const स्लाइसनाम = स्लाइसनामानि[s];

      for (let u = 0; u < 2; u++) {
        const uy = sy + u * (उपऊँ + उपपङ्क्तिअन्तर);
        const lutX = sx + पिनलम्बाई;
        const lutW = Math.max(1.2, स्लाइसचौ * 0.33);

        const lutG = नवतत्त्वम्('g', {
          class: 'सारणीकण',
          'data-bel': `X${स्तम्भ}/Y${पङ्क्ति}/${स्लाइसनाम}_LUT${u}`
        });
        const lutT = नवतत्त्वम्('title');
        lutT.textContent = `X${स्तम्भ}/Y${पङ्क्ति}/${स्लाइसनाम}_LUT${u} — LUT4 (A, B, C, D -> F)`;
        lutG.appendChild(lutT);
        lutG.appendChild(नवतत्त्वम्('rect', {
          x: lutX, y: uy, width: lutW, height: Math.max(1.2, उपऊँ),
          fill: '#152d4f', stroke: '#4A90D9', 'stroke-width': '0.2', rx: '0.4'
        }));
        const lutLbl = नवतत्त्वम्('text', {
          x: lutX + lutW * 0.52, y: uy + उपऊँ / 2 + शीर्षअक्षर * 0.35,
          class: 'मध्यमविवरणम्',
          fill: '#7fb3e8', 'font-size': शीर्षअक्षर.toFixed(2),
          'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none'
        });
        lutLbl.textContent = `L${u}`;
        lutG.appendChild(lutLbl);
        सारणीस्तर.appendChild(lutG);

        const ffW = Math.max(1.2, स्लाइसचौ * 0.31);
        const ffX = sx + स्लाइसचौ - पिनलम्बाई - ffW;
        const ffG = नवतत्त्वम्('g', {
          class: 'विलम्बककण',
          'data-bel': `X${स्तम्भ}/Y${पङ्क्ति}/${स्लाइसनाम}_FF${u}`
        });
        const ffT = नवतत्त्वम्('title');
        ffT.textContent = `X${स्तम्भ}/Y${पङ्क्ति}/${स्लाइसनाम}_FF${u} — FF (DI, CE, CLK, LSR -> Q)`;
        ffG.appendChild(ffT);
        ffG.appendChild(नवतत्त्वम्('rect', {
          x: ffX, y: uy, width: ffW, height: Math.max(1.2, उपऊँ),
          fill: '#103524', stroke: '#2ECC71', 'stroke-width': '0.2', rx: '0.4'
        }));
        const ffLbl = नवतत्त्वम्('text', {
          x: ffX + ffW * 0.66, y: uy + उपऊँ * 0.32,
          class: 'मध्यमविवरणम्',
          fill: '#6ee09e', 'font-size': शीर्षअक्षर.toFixed(2),
          'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none'
        });
        ffLbl.textContent = `F${u}`;
        ffG.appendChild(ffLbl);
        विलम्बकस्तर.appendChild(ffG);
      }
    }
  };

  // ── Tier 5: PLC2 fine detail — pins, CIB, SW, wires, mux tree (per-tile, deep zoom) ──
  सूक्ष्मनिर्माणकर्ता = function(meta) {
    const { स्तम्भ, पङ्क्ति, rx, ry } = meta;
    const tg = meta.समूहाः;
    if (!tg) return;

    const सीआईबीस्तर = tg['स्तर-सीआईबी'];
    const स्विचस्तर = tg['स्तर-स्विच'];
    const तारस्तर = tg['स्तर-तार'];
    const सारणीस्तर = tg['स्तर-सारणी'];
    const विलम्बकस्तर = tg['स्तर-विलम्बक'];

    const G = फलकज्यामिति(rx, ry);
    const { बाह्यअन्तर, मध्यअन्तरक्ष, मध्यअन्तरय, स्लाइसचौ, स्लाइसऊँ, उपपङ्क्तिअन्तर, उपऊँ, पिनलम्बाई, पिनअक्षर, शीर्षअक्षर, पिनबिन्दु, मध्यबसक्ष, वामचैनलक्ष, दक्षिणचैनलक्ष, शीर्षचैनलय, अधःचैनलय } = G;
    const मध्यशीर्षय = शीर्षचैनलय + मार्गस्थानानि[3];
    const मध्यअधःय = अधःचैनलय + मार्गस्थानानि[0];

    const सूक्ष्मपिन = (समूह, x1, y1, x2, y2, नाम, वर्णः, tx, ty, संरेखण) => {
      समूह.appendChild(नवतत्त्वम्('line', {
        x1, y1, x2, y2,
        class: 'सूक्ष्मविवरणम्',
        stroke: वर्णः, 'stroke-width': Math.max(0.09, पिनलम्बाई * 0.16).toFixed(2),
        'pointer-events': 'none'
      }));
      समूह.appendChild(नवतत्त्वम्('circle', {
        cx: x2, cy: y2, r: पिनबिन्दु.toFixed(2),
        class: 'सूक्ष्मविवरणम्',
        fill: वर्णः, 'pointer-events': 'none'
      }));
      const त = नवतत्त्वम्('text', {
        x: tx, y: ty, fill: वर्णः,
        class: 'सूक्ष्मविवरणम्',
        'font-size': पिनअक्षर.toFixed(2), 'font-weight': '700',
        'text-anchor': संरेखण, 'font-family': 'monospace', 'pointer-events': 'none'
      });
      त.textContent = नाम;
      समूह.appendChild(त);
    };

    const सीआईबीखण्डम् = (bx, by, bw, bh, नाम, शीर्षकपाठ, वर्णः) => {
      const g = नवतत्त्वम्('g', { class: 'अन्तःसीआईबी' });
      const t = नवतत्त्वम्('title');
      t.textContent = शीर्षकपाठ;
      g.appendChild(t);
      g.appendChild(नवतत्त्वम्('rect', {
        x: bx, y: by, width: bw, height: bh,
        fill: '#2b1e0a', stroke: वर्णः, 'stroke-width': '0.18', rx: '0.4', opacity: '0.9'
      }));
      const lbl = नवतत्त्वम्('text', {
        x: bx + bw / 2, y: by + bh / 2 + पिनअक्षर * 0.3,
        class: 'सूक्ष्मविवरणम्',
        fill: वर्णः, 'font-size': (पिनअक्षर * 0.85).toFixed(2), 'font-weight': '700',
        'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none'
      });
      lbl.textContent = नाम;
      g.appendChild(lbl);
      सीआईबीस्तर.appendChild(g);
    };

    const एसडब्ल्यूखण्डम् = (bx, by, bw, bh, नाम, शीर्षकपाठ, वर्णः) => {
      const g = नवतत्त्वम्('g', { class: 'अन्तःएसडब्ल्यू' });
      const t = नवतत्त्वम्('title');
      t.textContent = शीर्षकपाठ;
      g.appendChild(t);
      g.appendChild(नवतत्त्वम्('rect', {
        x: bx, y: by, width: bw, height: bh,
        fill: '#0d2233', stroke: वर्णः, 'stroke-width': '0.18', rx: '0.4', opacity: '0.9'
      }));
      const lbl = नवतत्त्वम्('text', {
        x: bx + bw / 2, y: by + bh / 2 + पिनअक्षर * 0.3,
        class: 'सूक्ष्मविवरणम्',
        fill: वर्णः, 'font-size': (पिनअक्षर * 0.85).toFixed(2), 'font-weight': '700',
        'text-anchor': 'middle', 'font-family': 'monospace', 'pointer-events': 'none'
      });
      lbl.textContent = नाम;
      g.appendChild(lbl);
      स्विचस्तर.appendChild(g);
    };

    // Mid-bus vertical wire
    तारस्तर.appendChild(नवतत्त्वम्('line', {
      x1: मध्यबसक्ष, y1: मध्यशीर्षय,
      x2: मध्यबसक्ष, y2: मध्यअधःय,
      class: 'सूक्ष्मविवरणम् अन्तःमार्गरेखा',
      stroke: '#2a587a', 'stroke-width': '0.15', opacity: '0.75', 'pointer-events': 'none'
    }));
    [मध्यशीर्षय, मध्यअधःय].forEach((cy) => {
      तारस्तर.appendChild(नवतत्त्वम्('circle', {
        cx: मध्यबसक्ष, cy, r: Math.max(0.13, पिनबिन्दु * 0.85).toFixed(2),
        class: 'सूक्ष्मविवरणम्', fill: '#4A90D9', opacity: '0.85', 'pointer-events': 'none'
      }));
    });

    const f5निर्गमाः = [];

    for (let s = 0; s < 4; s++) {
      const sc = s % 2;
      const sr = Math.floor(s / 2);
      const sx = rx + बाह्यअन्तर + sc * (स्लाइसचौ + मध्यअन्तरक्ष);
      const sy = ry + बाह्यअन्तर + sr * (स्लाइसऊँ + मध्यअन्तरय);
      const स्लाइसनाम = स्लाइसनामानि[s];

      const lutBranches = [];

      for (let u = 0; u < 2; u++) {
        const uy = sy + u * (उपऊँ + उपपङ्क्तिअन्तर);
        const lutX = sx + पिनलम्बाई;
        const lutW = Math.max(1.2, स्लाइसचौ * 0.33);
        const ffW = Math.max(1.2, स्लाइसचौ * 0.31);
        const ffX = sx + स्लाइसचौ - पिनलम्बाई - ffW;

        // LUT input pins + fabric wires
        const lutInputs = ['A', 'B', 'C', 'D'];
        const lutG = सारणीस्तर.querySelector(`[data-bel="X${स्तम्भ}/Y${पङ्क्ति}/${स्लाइसनाम}_LUT${u}"]`) || सारणीस्तर;
        lutInputs.forEach((पिन, k) => {
          const py = uy + (उपऊँ / 5) * (k + 1);
          सूक्ष्मपिन(lutG, lutX, py, lutX - पिनलम्बाई, py, पिन, '#7fb3e8', lutX + पिनअक्षर * 0.25, py + पिनअक्षर * 0.35, 'start');
          const tapX = (sc === 0) ? (वामचैनलक्ष + मार्गस्थानानि[k]) : मध्यबसक्ष;
          तारस्तर.appendChild(नवतत्त्वम्('line', {
            x1: tapX, y1: py, x2: lutX - पिनलम्बाई, y2: py,
            class: 'सूक्ष्मविवरणम् अन्तःमार्गरेखा',
            stroke: '#2a587a', 'stroke-width': '0.12', opacity: '0.75', 'pointer-events': 'none'
          }));
          तारस्तर.appendChild(नवतत्त्वम्('circle', {
            cx: tapX, cy: py, r: Math.max(0.12, पिनबिन्दु * 0.8).toFixed(2),
            class: 'सूक्ष्मविवरणम्', fill: '#4A90D9', opacity: '0.85', 'pointer-events': 'none'
          }));
        });
        const lutOutY = uy + उपऊँ * 0.45;
        सूक्ष्मपिन(lutG, lutX + lutW, lutOutY, lutX + lutW + पिनलम्बाई, lutOutY, 'F', '#5dade2', lutX + lutW - पिनअक्षर * 0.25, lutOutY + पिनअक्षर * 0.35, 'end');

        // FF input pins
        const ffG = विलम्बकस्तर.querySelector(`[data-bel="X${स्तम्भ}/Y${पङ्क्ति}/${स्लाइसनाम}_FF${u}"]`) || विलम्बकस्तर;
        const ffInputs = [
          { नाम: 'DI', वर्णः: '#6ee09e' },
          { नाम: 'CE', वर्णः: '#a9dfbf' },
          { नाम: 'CLK', वर्णः: '#ff6b6b' },
          { नाम: 'LSR', वर्णः: '#f7dc6f' }
        ];
        ffInputs.forEach((द्वार, k) => {
          const py = uy + (उपऊँ / 5) * (k + 1);
          सूक्ष्मपिन(ffG, ffX, py, ffX - पिनलम्बाई, py, द्वार.नाम, द्वार.वर्णः, ffX + पिनअक्षर * 0.25, py + पिनअक्षर * 0.35, 'start');
        });
        const ffOutY = uy + उपऊँ / 2;
        सूक्ष्मपिन(ffG, ffX + ffW, ffOutY, ffX + ffW + पिनलम्बाई, ffOutY, 'Q', '#2ECC71', ffX + ffW - पिनअक्षर * 0.25, ffOutY + पिनअक्षर * 0.35, 'end');

        // CIB block + wires
        const lutTipX = lutX + lutW + पिनलम्बाई;
        const ffTipX = ffX - पिनलम्बाई;
        const alleyW = ffTipX - lutTipX;
        const ffDiY = uy + (उपऊँ / 5);
        const cibW = Math.max(0.7, alleyW * 0.38);
        const cibH = Math.max(0.9, उपऊँ * 0.42);
        const cibX = lutTipX + alleyW * 0.42;
        const cibY = ffDiY - cibH / 2;
        const cibIn0Y = cibY + cibH * 0.25;
        const cibIn1Y = cibY + cibH * 0.75;
        const branchX = lutTipX + alleyW * 0.16;

        सीआईबीस्तर.appendChild(नवतत्त्वम्('path', {
          d: `M${lutTipX},${lutOutY} L${branchX},${lutOutY} L${branchX},${cibIn0Y} L${cibX},${cibIn0Y}`,
          class: 'सूक्ष्मविवरणम् अन्तःमार्गरेखा',
          fill: 'none', stroke: '#f5b041', 'stroke-width': '0.14', opacity: '0.9', 'pointer-events': 'none'
        }));
        सीआईबीस्तर.appendChild(नवतत्त्वम्('circle', {
          cx: branchX, cy: lutOutY, r: Math.max(0.1, पिनबिन्दु * 0.75).toFixed(2),
          class: 'सूक्ष्मविवरणम्', fill: '#f5b041', 'pointer-events': 'none'
        }));

        const mTrackX = cibX - alleyW * 0.14;
        const mEndY = (sr === 0) ? (शीर्षचैनलय + मार्गस्थानानि[3]) : (अधःचैनलय + मार्गस्थानानि[0]);
        सीआईबीस्तर.appendChild(नवतत्त्वम्('path', {
          d: `M${mTrackX},${mEndY} L${mTrackX},${cibIn1Y} L${cibX},${cibIn1Y}`,
          class: 'सूक्ष्मविवरणम् अन्तःमार्गरेखा',
          fill: 'none', stroke: '#f39c12', 'stroke-width': '0.12', 'stroke-dasharray': '0.4,0.3', opacity: '0.8', 'pointer-events': 'none'
        }));

        सीआईबीखण्डम्(cibX, cibY, cibW, cibH, `CIB`, `X${स्तम्भ}/Y${पङ्क्ति}/${स्लाइसनाम}_CIB${u} — Common Interconnect Block (DI mux, routes LUT→FF, connects to global routing)`, '#f5b041');

        सीआईबीस्तर.appendChild(नवतत्त्वम्('line', {
          x1: cibX + cibW, y1: ffDiY, x2: ffTipX, y2: ffDiY,
          class: 'सूक्ष्मविवरणम् अन्तःमार्गरेखा',
          stroke: '#f5b041', 'stroke-width': '0.14', opacity: '0.9', 'pointer-events': 'none'
        }));

        // Q output wire
        const qTapX = (sc === 0) ? मध्यबसक्ष : (दक्षिणचैनलक्ष + मार्गस्थानानि[sr * 2 + u]);
        तारस्तर.appendChild(नवतत्त्वम्('line', {
          x1: ffX + ffW + पिनलम्बाई, y1: ffOutY, x2: qTapX, y2: ffOutY,
          class: 'सूक्ष्मविवरणम् अन्तःमार्गरेखा',
          stroke: '#2ECC71', 'stroke-width': '0.13', opacity: '0.8', 'pointer-events': 'none'
        }));
        तारस्तर.appendChild(नवतत्त्वम्('circle', {
          cx: qTapX, cy: ffOutY, r: Math.max(0.12, पिनबिन्दु * 0.8).toFixed(2),
          class: 'सूक्ष्मविवरणम्', fill: '#2ECC71', opacity: '0.85', 'pointer-events': 'none'
        }));

        // Control lane wires (CE, CLK, LSR)
        const ctrlLaneBase = ffTipX - alleyW * 0.08;
        const ctrlOffsets = [
          { idx: 1, dx: -alleyW * 0.14, वर्णः: '#a9dfbf', topT: 2, botT: 1 },
          { idx: 2, dx: -alleyW * 0.07, वर्णः: '#ff6b6b', topT: 1, botT: 2 },
          { idx: 3, dx: 0,              वर्णः: '#f7dc6f', topT: 0, botT: 3 }
        ];
        ctrlOffsets.forEach((c) => {
          const py = uy + (उपऊँ / 5) * (c.idx + 1);
          const lx = ctrlLaneBase + c.dx;
          const endY = (sr === 0) ? (शीर्षचैनलय + मार्गस्थानानि[c.topT]) : (अधःचैनलय + मार्गस्थानानि[c.botT]);
          तारस्तर.appendChild(नवतत्त्वम्('path', {
            d: `M${ffTipX},${py} L${lx},${py} L${lx},${endY}`,
            class: 'सूक्ष्मविवरणम् अन्तःमार्गरेखा',
            fill: 'none', stroke: c.वर्णः, 'stroke-width': '0.1', opacity: '0.65', 'pointer-events': 'none'
          }));
        });

        lutBranches.push({ x: branchX, y: lutOutY, lutMidX: lutX + lutW / 2, uy });
      }

      // Carry chain
      तारस्तर.appendChild(नवतत्त्वम्('line', {
        x1: lutBranches[0].lutMidX, y1: sy + उपऊँ,
        x2: lutBranches[1].lutMidX, y2: sy + उपऊँ + उपपङ्क्तिअन्तर,
        class: 'सूक्ष्मविवरणम् अन्तःमार्गरेखा',
        stroke: '#5dade2', 'stroke-width': '0.18', 'stroke-dasharray': '0.4,0.3', opacity: '0.85', 'pointer-events': 'none'
      }));

      // F5 switch
      const f5W = Math.max(0.6, स्लाइसचौ * 0.12);
      const f5H = Math.max(0.75, उपपङ्क्तिअन्तर * 0.82);
      const f5X = lutBranches[0].x + f5W * 0.3;
      const f5Y = sy + उपऊँ + (उपपङ्क्तिअन्तर - f5H) / 2;
      स्विचस्तर.appendChild(नवतत्त्वम्('path', {
        d: `M${lutBranches[0].x},${lutBranches[0].y} L${lutBranches[0].x},${f5Y + f5H * 0.25} L${f5X},${f5Y + f5H * 0.25}`,
        class: 'सूक्ष्मविवरणम् अन्तःमार्गरेखा',
        fill: 'none', stroke: '#00d4ff', 'stroke-width': '0.13', opacity: '0.85', 'pointer-events': 'none'
      }));
      स्विचस्तर.appendChild(नवतत्त्वम्('path', {
        d: `M${lutBranches[1].x},${lutBranches[1].y} L${lutBranches[1].x},${f5Y + f5H * 0.75} L${f5X},${f5Y + f5H * 0.75}`,
        class: 'सूक्ष्मविवरणम् अन्तःमार्गरेखा',
        fill: 'none', stroke: '#00d4ff', 'stroke-width': '0.13', opacity: '0.85', 'pointer-events': 'none'
      }));
      एसडब्ल्यूखण्डम्(f5X, f5Y, f5W, f5H, 'SW', `X${स्तम्भ}/Y${पङ्क्ति}/${स्लाइसनाम} — F5 Switch (LUT0 + LUT1 → LUT5)`, '#00d4ff');
      f5निर्गमाः.push({ sc, sr, x: f5X + f5W, y: f5Y + f5H / 2 });
    }

    // F6 switches
    const f6W = Math.max(0.65, मध्यअन्तरक्ष * 0.24);
    const f6H = Math.max(0.85, उपपङ्क्तिअन्तर * 0.82);
    const f6X = मध्यबसक्ष + मध्यअन्तरक्ष * 0.14;
    const f6निर्गमाः = [];

    for (let sr = 0; sr < 2; sr++) {
      const leftF5 = f5निर्गमाः.find(p => p.sc === 0 && p.sr === sr);
      const rightF5 = f5निर्गमाः.find(p => p.sc === 1 && p.sr === sr);
      if (!leftF5 || !rightF5) continue;
      const f6Y = leftF5.y - f6H / 2;
      const f6In0Y = f6Y + f6H * 0.28;
      const f6In1Y = f6Y + f6H * 0.72;
      const f6GapY = f6Y + f6H + 0.16;

      स्विचस्तर.appendChild(नवतत्त्वम्('path', {
        d: `M${leftF5.x},${leftF5.y} L${f6X - 0.22},${leftF5.y} L${f6X - 0.22},${f6In0Y} L${f6X},${f6In0Y}`,
        class: 'सूक्ष्मविवरणम् अन्तःमार्गरेखा',
        fill: 'none', stroke: '#00d4ff', 'stroke-width': '0.13', opacity: '0.85', 'pointer-events': 'none'
      }));
      स्विचस्तर.appendChild(नवतत्त्वम्('path', {
        d: `M${rightF5.x},${rightF5.y} L${rightF5.x + 0.16},${rightF5.y} L${rightF5.x + 0.16},${f6GapY} L${f6X - 0.22},${f6GapY} L${f6X - 0.22},${f6In1Y} L${f6X},${f6In1Y}`,
        class: 'सूक्ष्मविवरणम् अन्तःमार्गरेखा',
        fill: 'none', stroke: '#00d4ff', 'stroke-width': '0.13', opacity: '0.85', 'pointer-events': 'none'
      }));
      एसडब्ल्यूखण्डम्(f6X, f6Y, f6W, f6H, 'SW', `X${स्तम्भ}/Y${पङ्क्ति} — F6 Switch ${sr} (Combines 2 F5s → LUT6)`, '#00d4ff');
      f6निर्गमाः.push({ x: f6X + f6W, y: f6Y + f6H / 2 });
    }

    // F7 + F8 switches
    if (f6निर्गमाः.length === 2) {
      const f7W = f6W;
      const f7H = f6H;
      const f7X = f6X + f6W + 0.35;
      const f7Y = ry + बाह्यअन्तर + स्लाइसऊँ + (मध्यअन्तरय - f7H) / 2;
      const f7In0Y = f7Y + f7H * 0.28;
      const f7In1Y = f7Y + f7H * 0.72;
      const f7OutY = f7Y + f7H / 2;
      const f7LaneX = f6X + f6W + 0.18;

      स्विचस्तर.appendChild(नवतत्त्वम्('path', {
        d: `M${f6निर्गमाः[0].x},${f6निर्गमाः[0].y} L${f7LaneX},${f6निर्गमाः[0].y} L${f7LaneX},${f7In0Y} L${f7X},${f7In0Y}`,
        class: 'सूक्ष्मविवरणम् अन्तःमार्गरेखा',
        fill: 'none', stroke: '#00d4ff', 'stroke-width': '0.13', opacity: '0.85', 'pointer-events': 'none'
      }));
      स्विचस्तर.appendChild(नवतत्त्वम्('path', {
        d: `M${f6निर्गमाः[1].x},${f6निर्गमाः[1].y} L${f7LaneX},${f6निर्गमाः[1].y} L${f7LaneX},${f7In1Y} L${f7X},${f7In1Y}`,
        class: 'सूक्ष्मविवरणम् अन्तःमार्गरेखा',
        fill: 'none', stroke: '#00d4ff', 'stroke-width': '0.13', opacity: '0.85', 'pointer-events': 'none'
      }));
      एसडब्ल्यूखण्डम्(f7X, f7Y, f7W, f7H, 'SW', `X${स्तम्भ}/Y${पङ्क्ति} — F7 Switch (Combines F6_0 + F6_1 → LUT7)`, '#00d4ff');

      const f8X = f7X + f7W + 0.3;
      const f8Y = f7Y;
      const f8In0Y = f8Y + f7H * 0.32;
      const f8In1Y = f8Y + f7H * 0.72;
      const f8OutY = f8Y + f7H / 2;

      स्विचस्तर.appendChild(नवतत्त्वम्('path', {
        d: `M${f7X + f7W},${f7OutY} L${f8X - 0.14},${f7OutY} L${f8X - 0.14},${f8In0Y} L${f8X},${f8In0Y}`,
        class: 'सूक्ष्मविवरणम् अन्तःमार्गरेखा',
        fill: 'none', stroke: '#00d4ff', 'stroke-width': '0.13', opacity: '0.85', 'pointer-events': 'none'
      }));
      स्विचस्तर.appendChild(नवतत्त्वम्('path', {
        d: `M${मध्यबसक्ष},${f8Y + f7H + 0.18} L${f8X - 0.14},${f8Y + f7H + 0.18} L${f8X - 0.14},${f8In1Y} L${f8X},${f8In1Y}`,
        class: 'सूक्ष्मविवरणम् अन्तःमार्गरेखा',
        fill: 'none', stroke: '#00d4ff', 'stroke-width': '0.12', 'stroke-dasharray': '0.4,0.3', opacity: '0.8', 'pointer-events': 'none'
      }));
      एसडब्ल्यूखण्डम्(f8X, f8Y, f7W, f7H, 'SW', `X${स्तम्भ}/Y${पङ्क्ति} — F8 Switch (Combines F7 + Neighbor F7 → LUT8)`, '#00d4ff');

      const f8TopY = f8Y - 0.18;
      स्विचस्तर.appendChild(नवतत्त्वम्('path', {
        d: `M${f8X + f7W},${f8OutY} L${f8X + f7W + 0.18},${f8OutY} L${f8X + f7W + 0.18},${f8TopY} L${मध्यबसक्ष},${f8TopY}`,
        class: 'सूक्ष्मविवरणम् अन्तःमार्गरेखा',
        fill: 'none', stroke: '#00d4ff', 'stroke-width': '0.13', opacity: '0.85', 'pointer-events': 'none'
      }));
      स्विचस्तर.appendChild(नवतत्त्वम्('circle', {
        cx: मध्यबसक्ष, cy: f8TopY, r: Math.max(0.12, पिनबिन्दु * 0.8).toFixed(2),
        class: 'सूक्ष्मविवरणम्', fill: '#00d4ff', 'pointer-events': 'none'
      }));
    }
  };

  तन्त्रपट.appendChild(svg);
  वर्तमानSVG = svg;

  दृश्यनियन्त्रणम्(svg);
  उपकरणपट्टस्थापनम्(svg);

  // Tier 1: create IOB on idle after first paint
  const पादविलम्ब = window.requestIdleCallback || ((cb) => setTimeout(cb, 60));
  पादविलम्ब(() => {
    if (!पादनिर्मितम् && पादनिर्माणकर्ता) पादनिर्माणकर्ता();
  });

  return svg;
}

// ============================================================
// दृश्यनियन्त्रणम् — Zoom & Pan controls
// ============================================================
function विस्तारस्तरअद्यतनम्(svg) {
  if (!svg || !svg._मूलदृश्य) return;
  const vb = svg.viewBox.baseVal;
  const विस्तारस्तर = svg._मूलदृश्य.w / vb.width;
  if (विस्तारस्तर < 2.2) {
    svg.dataset.lod = '0';
  } else if (विस्तारस्तर < 3.2) {
    svg.dataset.lod = '1';
  } else if (विस्तारस्तर < 4.5) {
    svg.dataset.lod = '2';
  } else {
    svg.dataset.lod = '3';
  }
  दृश्यफलकअद्यतनम्(svg);
}

function दृश्यफलकअद्यतनम्(svg) {
  if (!svg || !svg._मूलदृश्य) return;
  if (दृश्यसमयक) cancelAnimationFrame(दृश्यसमयक);
  दृश्यसमयक = requestAnimationFrame(() => {
    दृश्यसमयक = null;
    const vb = svg.viewBox.baseVal;
    const lod = parseInt(svg.dataset.lod || '0');

    // LOD 0: remove all per-tile detail
    if (lod === 0) {
      for (const idx of स्थूलितफलकाः) {
        const meta = फलकमेटासूची[idx];
        if (meta && meta.समूहाः) {
          for (const g of Object.values(meta.समूहाः)) g.remove();
          meta.समूहाः = null;
        }
      }
      स्थूलितफलकाः.clear();
      सूक्ष्मितफलकाः.clear();
      return;
    }

    // Tier 1: IOB (created once, on idle — but ensure it's done if user zoomed fast)
    if (!पादनिर्मितम् && पादनिर्माणकर्ता) पादनिर्माणकर्ता();

    // Tier 2: External switch rects + labels (LOD >= 1)
    if (!स्विचरूपनिर्मितम् && स्विचरूपनिर्माणकर्ता) स्विचरूपनिर्माणकर्ता();

    // Tier 3: Grid tracks + switch internal detail (LOD >= 2)
    if (lod >= 2 && !अवसंरचनानिर्मितम् && अवसंरचनानिर्माणकर्ता) {
      अवसंरचनानिर्माणकर्ता();
    }

    // Viewport calculation for per-tile tiers
    const pad = Math.max(vb.width, vb.height) * 0.5;
    const vx0 = vb.x - pad;
    const vy0 = vb.y - pad;
    const vx1 = vb.x + vb.width + pad;
    const vy1 = vb.y + vb.height + pad;

    const नूतनदृश्य = new Set();
    for (let idx = 0; idx < फलकमेटासूची.length; idx++) {
      const m = फलकमेटासूची[idx];
      if (m.rx + 50 >= vx0 && m.rx <= vx1 && m.ry + 50 >= vy0 && m.ry <= vy1) {
        नूतनदृश्य.add(idx);
      }
    }

    // Tier 4: PLC2 coarse (LUT/FF rects + labels) for visible tiles at LOD >= 1
    for (const idx of स्थूलितफलकाः) {
      if (!नूतनदृश्य.has(idx)) {
        const meta = फलकमेटासूची[idx];
        if (meta && meta.समूहाः) {
          for (const g of Object.values(meta.समूहाः)) g.remove();
          meta.समूहाः = null;
        }
        सूक्ष्मितफलकाः.delete(idx);
      }
    }

    for (const idx of नूतनदृश्य) {
      if (!स्थूलितफलकाः.has(idx) && स्थूलनिर्माणकर्ता) {
        स्थूलनिर्माणकर्ता(फलकमेटासूची[idx]);
      }
    }
    स्थूलितफलकाः = नूतनदृश्य;

    // Tier 5: PLC2 fine detail for visible tiles at LOD >= 3 (deep zoom)
    if (lod >= 3) {
      for (const idx of नूतनदृश्य) {
        if (!सूक्ष्मितफलकाः.has(idx) && सूक्ष्मनिर्माणकर्ता) {
          सूक्ष्मनिर्माणकर्ता(फलकमेटासूची[idx]);
        }
      }
      सूक्ष्मितफलकाः = new Set(नूतनदृश्य);
    } else {
      सूक्ष्मितफलकाः.clear();
    }
  });
}

function आकारपरिवर्तनम्(svg, गुणक, केन्द्रक्ष, केन्द्रय) {
  const vb = svg.viewBox.baseVal;
  const नूतनचौडाई = vb.width * गुणक;
  const नूतनऊँचाई = vb.height * गुणक;

  const मूल = svg._मूलदृश्य;
  if (नूतनचौडाई < मूल.w * 0.01 || नूतनचौडाई > मूल.w * 5) return;

  vb.x = केन्द्रक्ष - (केन्द्रक्ष - vb.x) * गुणक;
  vb.y = केन्द्रय - (केन्द्रय - vb.y) * गुणक;
  vb.width = नूतनचौडाई;
  vb.height = नूतनऊँचाई;
  विस्तारस्तरअद्यतनम्(svg);
}

function दृश्यसमायोजनम्(svg) {
  if (!svg || !svg._मूलदृश्य) return;
  const vb = svg.viewBox.baseVal;
  const मूल = svg._मूलदृश्य;
  vb.x = मूल.x;
  vb.y = मूल.y;
  vb.width = मूल.w;
  vb.height = मूल.h;
  विस्तारस्तरअद्यतनम्(svg);
}

function दृश्यनियन्त्रणम्(svg) {
  // Ctrl + Scroll to zoom in/out; plain scroll pans
  svg.addEventListener('wheel', (e) => {
    e.preventDefault();
    const vb = svg.viewBox.baseVal;
    if (e.ctrlKey) {
      const गुणक = e.deltaY > 0 ? 1.15 : 0.87;
      const rect = svg.getBoundingClientRect();
      const केन्द्रक्ष = vb.x + ((e.clientX - rect.left) / rect.width) * vb.width;
      const केन्द्रय = vb.y + ((e.clientY - rect.top) / rect.height) * vb.height;
      आकारपरिवर्तनम्(svg, गुणक, केन्द्रक्ष, केन्द्रय);
    } else {
      const rect = svg.getBoundingClientRect();
      vb.x += (e.deltaX / rect.width) * vb.width;
      vb.y += (e.deltaY / rect.height) * vb.height;
      दृश्यफलकअद्यतनम्(svg);
    }
  }, { passive: false });

  let खींच = false, आरम्भक्ष = 0, आरम्भय = 0;
  svg.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    खींच = true;
    आरम्भक्ष = e.clientX;
    आरम्भय = e.clientY;
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener('pointermove', (e) => {
    if (!खींच) return;
    const vb = svg.viewBox.baseVal;
    const rect = svg.getBoundingClientRect();
    const dx = ((e.clientX - आरम्भक्ष) / rect.width) * vb.width;
    const dy = ((e.clientY - आरम्भय) / rect.height) * vb.height;
    vb.x -= dx;
    vb.y -= dy;
    आरम्भक्ष = e.clientX;
    आरम्भय = e.clientY;
    दृश्यफलकअद्यतनम्(svg);
  });
  svg.addEventListener('pointerup', () => { खींच = false; });
}

// ============================================================
// उपकरणपट्टस्थापनम् — Toolbar (Zoom In, Zoom Out, Fit)
// ============================================================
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

// ============================================================
// स्तरफलकनिर्माणम् — Sidebar Layers panel (all 11 layers)
// ============================================================
function स्तरफलकनिर्माणम्() {
  const फलक = document.getElementById('स्तरफलक');
  if (!फलक) return;

  फलक.innerHTML = `
    <div class="panel-header">
      <span>Layers</span>
    </div>
    <div class="panel-body"></div>
  `;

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
    const cb = पंक्ति.querySelector('input');
    cb.addEventListener('change', (e) => {
      स्तर.दृश्यम् = e.target.checked;
      const g = document.getElementById(स्तर.नाम);
      if (g) g.style.display = स्तर.दृश्यम् ? 'inline' : 'none';
    });
    शरीर.appendChild(पंक्ति);
  }
}

// ============================================================
// Keyboard shortcuts (+, -, F, Arrow keys)
// ============================================================
document.addEventListener('keydown', (e) => {
  if (!वर्तमानSVG) return;
  const vb = वर्तमानSVG.viewBox.baseVal;
  const चलनक्ष = vb.width * 0.08;
  const चलनय = vb.height * 0.08;

  if (e.key === '+' || e.key === '=') {
    आकारपरिवर्तनम्(वर्तमानSVG, 0.8, vb.x + vb.width / 2, vb.y + vb.height / 2);
  } else if (e.key === '-') {
    आकारपरिवर्तनम्(वर्तमानSVG, 1.25, vb.x + vb.width / 2, vb.y + vb.height / 2);
  } else if (e.key === 'f' || e.key === 'F') {
    दृश्यसमायोजनम्(वर्तमानSVG);
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    vb.x -= चलनक्ष;
    दृश्यफलकअद्यतनम्(वर्तमानSVG);
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    vb.x += चलनक्ष;
    दृश्यफलकअद्यतनम्(वर्तमानSVG);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    vb.y -= चलनय;
    दृश्यफलकअद्यतनम्(वर्तमानSVG);
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    vb.y += चलनय;
    दृश्यफलकअद्यतनम्(वर्तमानSVG);
  }
});

// ============================================================
// Initialization
// ============================================================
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
  पादवलयचित्रणम्(वर्तमानप्रकार);
});

window.addEventListener('resize', () => {
  पादवलयचित्रणम्(वर्तमानप्रकार);
});
