'use strict';

// ============================================================
// ECP5 Gate-Level Netlist Browser, Schematic Viewer & Verilog (.v) Generator
// Parses nextpnr-ecp5 --write JSON into:
//   1. Searchable Ports / Cells / Nets browser
//   2. Layered Gate-Level SVG Schematic (Inputs -> Logic/Mem/DSP -> Outputs)
//   3. Post-PnR Gate-Level Verilog (.v) source with Copy & Download
// ============================================================

const नामस्थानम् = 'http://www.w3.org/2000/svg';
let वर्तमानअभिकल्प = null;
let वर्तमानवेरिलॉग = '';
let वर्तमानSVG = null;
let वर्तमानटैब = 'cells';

function नवतत्त्वम्(टैग, गुणाः = {}) {
  const तत्त्वम् = document.createElementNS(नामस्थानम्, टैग);
  for (const [क, म] of Object.entries(गुणाः)) तत्त्वम्.setAttribute(क, म);
  return तत्त्वम्;
}

// ============================================================
// 1. JSON Netlist Parser (जेसनविश्लेषणम्)
// ============================================================
function जेसनविश्लेषणम्(दत्तांश, सञ्चिकानाम) {
  const modules = दत्तांश.modules || {};
  const शीर्षनाम = Object.keys(modules).find((k) => modules[k].attributes && modules[k].attributes.top) || Object.keys(modules)[0];
  if (!शीर्षनाम) throw new Error('No top module found in JSON');
  const mod = modules[शीर्षनाम];

  const bitToNet = new Map();
  const जालसूची = [];
  for (const [nName, nObj] of Object.entries(mod.netnames || {})) {
    const bits = (nObj.bits || []).filter((b) => typeof b === 'number');
    bits.forEach((b) => { if (!bitToNet.has(b)) bitToNet.set(b, nName); });
    जालसूची.push({ नाम: nName, bits });
  }

  const द्वारसूची = [];
  for (const [pName, pObj] of Object.entries(mod.ports || {})) {
    द्वारसूची.push({ नाम: pName, दिशा: pObj.direction || 'inout', bits: pObj.bits || [] });
  }

  const कोष्ठसूची = [];
  const जालसम्पर्क = new Map();
  for (const [cName, cObj] of Object.entries(mod.cells || {})) {
    const bel = (cObj.attributes && cObj.attributes.NEXTPNR_BEL) || '';
    const कोष्ठ = {
      नाम: cName,
      प्रकार: cObj.type || 'CELL',
      bel,
      parameters: cObj.parameters || {},
      port_directions: cObj.port_directions || {},
      connections: cObj.connections || {}
    };
    कोष्ठसूची.push(कोष्ठ);

    for (const [pName, bits] of Object.entries(कोष्ठ.connections)) {
      const dir = कोष्ठ.port_directions[pName] || 'input';
      for (const b of (bits || [])) {
        if (typeof b !== 'number') continue;
        if (!जालसम्पर्क.has(b)) जालसम्पर्क.set(b, { नाम: bitToNet.get(b) || `n_${b}`, चालक: null, ग्राहिणः: [] });
        const rec = जालसम्पर्क.get(b);
        if (dir === 'output') rec.चालक = { कोष्ठ: cName, द्वार: pName };
        else rec.ग्राहिणः.push({ कोष्ठ: cName, द्वार: pName });
      }
    }
  }

  return {
    सञ्चिकानाम: सञ्चिकानाम || `${शीर्षनाम}.json`,
    शीर्षनाम,
    द्वारसूची,
    कोष्ठसूची,
    जालसूची,
    जालसम्पर्क: [...जालसम्पर्क.values()]
  };
}

// ============================================================
// 2. Post-PnR Verilog (.v) Generator (वेरिलॉगनिर्माणम्)
// ============================================================
function वेरिलॉगनिर्माणम्(अभिकल्प) {
  const सुरक्षितनाम = (s) => (/^[A-Za-z_][A-Za-z0-9_$]*$/.test(s) ? s : `\\${s} `);
  const bitToName = new Map();
  for (const n of अभिकल्प.जालसूची) {
    n.bits.forEach((b, idx) => {
      if (!bitToName.has(b)) bitToName.set(b, n.bits.length > 1 ? `${सुरक्षितनाम(n.नाम)}[${idx}]` : सुरक्षितनाम(n.नाम));
    });
  }

  const पङ्क्तयः = [];
  पङ्क्तयः.push(`// Post-PnR Gate-Level Verilog Netlist generated from ${अभिकल्प.सञ्चिकानाम}`);
  पङ्क्तयः.push(`// Top Module: ${अभिकल्प.शीर्षनाम} | Cells: ${अभिकल्प.कोष्ठसूची.length} | Nets: ${अभिकल्प.जालसूची.length}`);
  पङ्क्तयः.push('');

  const portNames = अभिकल्प.द्वारसूची.map((p) => सुरक्षितनाम(p.नाम));
  पङ्क्तयः.push(`module ${सुरक्षितनाम(अभिकल्प.शीर्षनाम)} (`);
  पङ्क्तयः.push(portNames.map((n) => `  ${n}`).join(',\n'));
  पङ्क्तयः.push(');');
  पङ्क्तयः.push('');

  for (const p of अभिकल्प.द्वारसूची) {
    const w = p.bits.length > 1 ? `[${p.bits.length - 1}:0] ` : '';
    पङ्क्तयः.push(`  ${p.दिशा} ${w}${सुरक्षितनाम(p.नाम)};`);
  }
  पङ्क्तयः.push('');

  const portSet = new Set(अभिकल्प.द्वारसूची.map((p) => p.नाम));
  for (const n of अभिकल्प.जालसूची) {
    if (portSet.has(n.नाम)) continue;
    const w = n.bits.length > 1 ? `[${n.bits.length - 1}:0] ` : '';
    पङ्क्तयः.push(`  wire ${w}${सुरक्षितनाम(n.नाम)};`);
  }
  पङ्क्तयः.push('');

  for (const c of अभिकल्प.कोष्ठसूची) {
    if (c.bel) पङ्क्तयः.push(`  (* BEL = "${c.bel}" *)`);
    const paramEntries = Object.entries(c.parameters);
    if (paramEntries.length > 0) {
      const pStr = paramEntries.map(([k, v]) => `.${k}("${v}")`).join(', ');
      पङ्क्तयः.push(`  ${c.प्रकार} #(${pStr}) ${सुरक्षितनाम(c.नाम)} (`);
    } else {
      पङ्क्तयः.push(`  ${c.प्रकार} ${सुरक्षितनाम(c.नाम)} (`);
    }
    const connLines = [];
    for (const [pName, bits] of Object.entries(c.connections)) {
      if (!bits || bits.length === 0) continue;
      const expr = bits.length === 1
        ? (typeof bits[0] === 'number' ? (bitToName.get(bits[0]) || `w_${bits[0]}`) : `1'b${bits[0]}`)
        : `{${bits.map((b) => (typeof b === 'number' ? (bitToName.get(b) || `w_${b}`) : `1'b${b}`)).join(', ')}}`;
      connLines.push(`    .${pName}(${expr})`);
    }
    पङ्क्तयः.push(connLines.join(',\n'));
    पङ्क्तयः.push('  );');
    पङ्क्तयः.push('');
  }

  पङ्क्तयः.push('endmodule');
  return पङ्क्तयः.join('\n');
}

// ============================================================
// 3. Numbered Netlist Renderer & Search (पङ्क्तिप्रदर्शनम्)
// ============================================================
let मेलसूची = [];
let मेलसूचक = -1;

function पङ्क्तिप्रदर्शनम्(पाठ) {
  const पट = document.getElementById('पङ्क्तिपट');
  if (!पट) return;
  पट.innerHTML = '';
  मेलसूची = [];
  मेलसूचक = -1;
  const स्थिति = document.getElementById('अन्वेषणस्थिति');
  if (स्थिति) स्थिति.textContent = '';

  const पङ्क्तयः = (पाठ || '').split('\n');
  const frag = document.createDocumentFragment();
  पङ्क्तयः.forEach((line, idx) => {
    const row = document.createElement('div');
    row.className = 'कोडपङ्क्ति';
    row.dataset.line = idx + 1;
    const num = document.createElement('span');
    num.className = 'पङ्क्तिसंख्या';
    num.textContent = idx + 1;
    const txt = document.createElement('span');
    txt.className = 'पङ्क्तिपाठ';
    txt.textContent = line;
    row.appendChild(num);
    row.appendChild(txt);
    frag.appendChild(row);
  });
  पट.appendChild(frag);
}

function अन्वेषणचलाएँ() {
  const पट = document.getElementById('पङ्क्तिपट');
  const q = (document.getElementById('अन्वेषणक्षेत्रम्').value || '').trim().toLowerCase();
  const स्थिति = document.getElementById('अन्वेषणस्थिति');
  पट.querySelectorAll('.अन्वेषणमेल, .सक्रियमेल').forEach((el) => el.classList.remove('अन्वेषणमेल', 'सक्रियमेल'));
  if (!q) {
    मेलसूची = []; मेलसूचक = -1;
    if (स्थिति) स्थिति.textContent = '';
    return;
  }
  const rows = [...पट.querySelectorAll('.कोडपङ्क्ति')];
  const नयामेल = rows.filter((r) => r.querySelector('.पङ्क्तिपाठ').textContent.toLowerCase().includes(q));
  if (नयामेल.length === 0) {
    मेलसूची = []; मेलसूचक = -1;
    if (स्थिति) स्थिति.textContent = '0 matches';
    return;
  }
  नयामेल.forEach((r) => r.classList.add('अन्वेषणमेल'));
  if (मेलसूची.length === नयामेल.length && मेलसूची[0] === नयामेल[0]) {
    मेलसूचक = (मेलसूचक + 1) % नयामेल.length;
  } else {
    मेलसूची = नयामेल;
    मेलसूचक = 0;
  }
  const सक्रिय = मेलसूची[मेलसूचक];
  सक्रिय.classList.add('सक्रियमेल');
  सक्रिय.scrollIntoView({ block: 'center', behavior: 'smooth' });
  if (स्थिति) स्थिति.textContent = `${मेलसूचक + 1} / ${मेलसूची.length}`;
}

function अभिकल्पभारणम्(दत्तांश, सञ्चिकानाम) {
  वर्तमानअभिकल्प = जेसनविश्लेषणम्(दत्तांश, सञ्चिकानाम);
  वर्तमानवेरिलॉग = वेरिलॉगनिर्माणम्(वर्तमानअभिकल्प);
  पङ्क्तिप्रदर्शनम्(वर्तमानवेरिलॉग);
}

document.addEventListener('DOMContentLoaded', () => {
  if (window.self !== window.top) document.body.classList.add('संलग्न');
  const सञ्चिका = document.getElementById('सञ्चिकाचयनम्');
  const भारण = document.getElementById('जेसनभारणम्');
  if (भारण && सञ्चिका) {
    भारण.onclick = () => सञ्चिका.click();
    सञ्चिका.onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { try { अभिकल्पभारणम्(JSON.parse(r.result), f.name); } catch (err) { alert(err.message); } };
      r.readAsText(f); सञ्चिका.value = '';
    };
  }

  const मुख्य = document.getElementById('मुख्यफलक');
  if (मुख्य) {
    मुख्य.ondragover = (e) => e.preventDefault();
    मुख्य.ondrop = (e) => {
      e.preventDefault();
      const f = e.dataTransfer.files[0]; if (!f || !f.name.endsWith('.json')) return;
      const r = new FileReader();
      r.onload = () => { try { अभिकल्पभारणम्(JSON.parse(r.result), f.name); } catch (_) {} };
      r.readAsText(f);
    };
  }

  const खोजक्षेत्र = document.getElementById('अन्वेषणक्षेत्रम्');
  const खोजबटन = document.getElementById('अन्वेषणबटन');
  const प्रतिलिपि = document.getElementById('प्रतिलिपिबटन');
  if (खोजबटन) खोजबटन.onclick = अन्वेषणचलाएँ;
  if (खोजक्षेत्र) खोजक्षेत्र.addEventListener('keydown', (e) => { if (e.key === 'Enter') अन्वेषणचलाएँ(); });
  if (प्रतिलिपि) {
    प्रतिलिपि.onclick = () => {
      if (!वर्तमानवेरिलॉग) return;
      navigator.clipboard.writeText(वर्तमानवेरिलॉग);
      const स्थिति = document.getElementById('अन्वेषणस्थिति');
      if (स्थिति) { स्थिति.textContent = 'Copied'; setTimeout(() => { if (स्थिति.textContent === 'Copied') स्थिति.textContent = ''; }, 1500); }
    };
  }

  // Accept JSON pushed from parent FPGA_viewer tab
  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'LOAD_PNR_JSON' && e.data.data) {
      अभिकल्पभारणम्(e.data.data, e.data.name || 'design.json');
    }
  });

  // Start empty until a JSON file is explicitly loaded
  पङ्क्तिप्रदर्शनम्('// Load a nextpnr-ecp5 JSON file to view the netlist.');
});

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { जेसनविश्लेषणम्, वेरिलॉगनिर्माणम् };
}
