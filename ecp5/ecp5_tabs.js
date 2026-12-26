'use strict';

// ============================================================
// Multi-Tab Workspace Controller:
//   Tab 1: FPGA_viewer
//   Tab 2: Netlist Viewer (synced with loaded JSON)
//   Tab 3: Tcl Console (EDA Tcl + SDC constraints)
//   Tab 4/5+: Dynamic Timing Report tabs created on demand
// ============================================================

let समयपटलगणना = 0;
let घटीअवधि = 10.0; // Default target clock period (ns) = 100 MHz
const टीसीएलइतिहास = [];
let इतिहाससूचक = -1;

// ECP5 speed-grade cell delay models (ns, approximate DS1009 / Project Trellis)
const गतिमॉडल = {
  '6': { LUT4: 0.32, FF_TCO: 0.42, FF_TSU: 0.18, IO: 1.35, BRAM: 2.50, DSP: 3.90, PER_TILE: 0.21, BASE_PIP: 0.18 },
  '7': { LUT4: 0.28, FF_TCO: 0.36, FF_TSU: 0.15, IO: 1.20, BRAM: 2.20, DSP: 3.45, PER_TILE: 0.18, BASE_PIP: 0.15 },
  '8': { LUT4: 0.24, FF_TCO: 0.31, FF_TSU: 0.13, IO: 1.05, BRAM: 1.95, DSP: 3.05, PER_TILE: 0.15, BASE_PIP: 0.13 }
};

function पटलसक्रियणम्(panelId) {
  document.querySelectorAll('#पटलपट्टिका .पटलबटन').forEach((b) => {
    const active = b.dataset.panel === panelId;
    b.classList.toggle('सक्रिय', active);
    b.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  document.querySelectorAll('.पटलखण्ड').forEach((p) => {
    p.hidden = (p.id !== panelId);
  });
}

// Forward loaded JSON to Netlist Viewer iframe whenever अभिकल्पभारणम् runs
const मूलअभिकल्पभारणम् = window.अभिकल्पभारणम्;
if (typeof मूलअभिकल्पभारणम् === 'function') {
  window.अभिकल्पभारणम् = function (दत्तांश, सञ्चिकानाम) {
    मूलअभिकल्पभारणम्(दत्तांश, सञ्चिकानाम);
    window._मूलजेसन = { दत्तांश, सञ्चिकानाम };
    const फ्रेम = document.getElementById('जालफ्रेम');
    if (फ्रेम && फ्रेम.contentWindow) {
      फ्रेम.contentWindow.postMessage({ type: 'LOAD_PNR_JSON', data: दत्तांश, name: सञ्चिकानाम }, '*');
    }
  };
}

// ============================================================
// Estimated STA Timing Analyzer (समयविश्लेषणम्)
// ============================================================
function समयविश्लेषणम्(गति = '6', शीर्षसंख्या = 10) {
  if (!window.वर्तमानअभिकल्प) {
    return { त्रुटि: 'No JSON design loaded. Upload a nextpnr-ecp5 JSON file in FPGA_viewer first.' };
  }
  const m = गतिमॉडल[गति] || गतिमॉडल['6'];
  const अभिकल्प = window.वर्तमानअभिकल्प;
  const पथसूची = [];

  for (const n of अभिकल्प.जालानि) {
    const src = n.चालक;
    if (!src) continue;
    for (const dst of n.ग्राहिणः) {
      if (src.नाम === dst.नाम) continue;
      const dist = Math.abs((src.col || 0) - (dst.col || 0)) + Math.abs((src.row || 0) - (dst.row || 0));
      const srcDly = src.वर्ग === 'FF' ? m.FF_TCO : src.वर्ग === 'LUT4' ? m.LUT4 : src.वर्ग === 'BRAM' ? m.BRAM : src.वर्ग === 'DSP' ? m.DSP : m.IO;
      const dstDly = dst.वर्ग === 'FF' ? m.FF_TSU : dst.वर्ग === 'LUT4' ? m.LUT4 : 0.2;
      const wireDly = m.BASE_PIP + dist * m.PER_TILE;
      const total = +(srcDly + wireDly + dstDly).toFixed(3);
      const slack = +(घटीअवधि - total).toFixed(3);
      पथसूची.push({
        जाल: n.नाम,
        स्रोत: `${src.नाम} (${src.वर्ग})`,
        लक्ष्य: `${dst.नाम} (${dst.वर्ग})`,
        दूरी: dist,
        कोष्ठविलम्ब: +(srcDly + dstDly).toFixed(3),
        तारविलम्ब: +wireDly.toFixed(3),
        कुलविलम्ब: total,
        अवकाश: slack
      });
    }
  }

  पथसूची.sort((a, b) => b.कुलविलम्ब - a.कुलविलम्ब);
  const शीर्ष = पथसूची.slice(0, शीर्षसंख्या);
  const अधिकतम = शीर्ष.length ? शीर्ष[0].कुलविलम्ब : 0;
  const fmax = अधिकतम > 0 ? +(1000 / अधिकतम).toFixed(2) : 0;
  return { गति, घटीअवधि, अधिकतम, fmax, शीर्ष, कुलपथ: पथसूची.length };
}

function समयपटलनिर्माणम्(परिणाम) {
  समयपटलगणना++;
  const panelId = `समयपटल_${समयपटलगणना}`;
  const शीर्षक = `Timing #${समयपटलगणना} (-${परिणाम.गति})`;

  // Add tab button with close (×) before the '+' button
  const पट्टिका = document.getElementById('पटलपट्टिका');
  const जोड़बटन = document.getElementById('प्रतिवेदनजोड़बटन');
  const btn = document.createElement('button');
  btn.className = 'पटलबटन';
  btn.dataset.panel = panelId;
  btn.setAttribute('role', 'tab');
  btn.draggable = true;
  btn.innerHTML = `<span>${शीर्षक}</span><span class="पटलबन्द" title="Close Tab">×</span>`;
  btn.onclick = (e) => {
    if (e.target.classList.contains('पटलबन्द')) {
      btn.remove();
      const p = document.getElementById(panelId);
      if (p) p.remove();
      पटलसक्रियणम्('टीसीएलपटलम्');
      return;
    }
    पटलसक्रियणम्(panelId);
  };
  पट्टिका.insertBefore(btn, जोड़बटन || null);
  पटलक्रमसक्षम(btn);

  // Add timing report panel
  const panel = document.createElement('div');
  panel.id = panelId;
  panel.className = 'पटलखण्ड समयपटल';
  const pass = परिणाम.अधिकतम <= परिणाम.घटीअवधि;
  panel.innerHTML = `
    <div class="समयशीर्ष">
      <h2>ECP5 Estimated Timing Report — ${window.वर्तमानप्रकार || 'LFE5U-25F'}-${परिणाम.गति}</h2>
      <span class="${pass ? 'उत्तीर्णमान' : 'विफलमान'}">
        Target: ${परिणाम.घटीअवधि} ns (${(1000 / परिणाम.घटीअवधि).toFixed(1)} MHz) | Worst: ${परिणाम.अधिकतम} ns | Est. Fmax: ${परिणाम.fmax} MHz
      </span>
    </div>
    <table class="समयसारणी">
      <thead>
        <tr><th>#</th><th>Net</th><th>From (Source)</th><th>To (Sink)</th><th>Manhattan Δ</th><th>Cell (ns)</th><th>Route (ns)</th><th>Total (ns)</th><th>Slack (ns)</th></tr>
      </thead>
      <tbody>
        ${परिणाम.शीर्ष.map((r, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${r.जाल}</td>
            <td>${r.स्रोत}</td>
            <td>${r.लक्ष्य}</td>
            <td>${r.दूरी}</td>
            <td>${r.कोष्ठविलम्ब}</td>
            <td>${r.तारविलम्ब}</td>
            <td>${r.कुलविलम्ब}</td>
            <td class="${r.अवकाश >= 0 ? 'उत्तीर्णमान' : 'विफलमान'}">${r.अवकाश}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
  document.getElementById('समयपटलसमूह').appendChild(panel);
  पटलसक्रियणम्(panelId);
  return शीर्षक;
}

// ============================================================
// Pure-JS EDA Tcl Interpreter (टीसीएलनिष्पादनम्)
// ============================================================
function टीसीएलनिष्पादनम्(आदेश) {
  const स = आदेश.trim();
  if (!स) return '';
  const भाग = स.split(/\s+/);
  const cmd = भाग[0].toLowerCase();

  if (cmd === 'help') {
    return [
      'PIVOT Tessent-Style Netlist & Timing Shell Commands:',
      '  help                                                              Show this help',
      '  clear                                                             Clear terminal (or Ctrl+L)',
      '  get_modules [pattern] [-of_instances <inst>] [-top]               List modules / primitive types',
      '  get_ports [pattern] [-direction in|out] [-of_nets <net>]          List top-level ports',
      '  get_instances [pattern] [-of_modules <m>] [-of_nets <n>] [-of_pins <p>] [-of_type <t>]',
      '  get_pins [pattern] [-of_instances <inst>] [-of_nets <net>] [-direction in|out]',
      '  get_nets [pattern] [-of_instances <inst>] [-of_pins <p>] [-of_ports <port>]',
      '  report_module <mod>                                               Report instances of a module/type',
      '  report_instance <inst>                                            Detailed instance, BEL & pin report',
      '  report_net <net>                                                  Detailed net driver & load pins report',
      '  report_gates                                                      Primitive / gate count summary',
      '  get_fanin <inst> / get_fanout <inst>                              Trace upstream/downstream cone',
      '  create_clock -period <ns> [get_ports clk]                         Set target clock period (ns)',
      '  report_timing [-speed 6|7|8] [-npaths N]                          Run STA & open new Timing Report tab'
    ].join('\n');
  }
  if (cmd === 'clear') {
    document.getElementById('टीसीएलनिर्गम').textContent = '';
    return '';
  }
  if (cmd === 'puts') {
    return स.slice(4).trim().replace(/^["']|["']$/g, '');
  }
  if (cmd === 'create_clock') {
    const pm = स.match(/-period\s+([0-9.]+)/);
    if (pm) {
      घटीअवधि = parseFloat(pm[1]);
      return `Clock constraint set: period = ${घटीअवधि} ns (${(1000 / घटीअवधि).toFixed(2)} MHz)`;
    }
    return 'Usage: create_clock -period <ns> [get_ports clk]';
  }
  if (cmd === 'get_modules') {
    if (!window.वर्तमानअभिकल्प) return 'No JSON design loaded.';
    if (स.includes('-top')) return window.वर्तमानअभिकल्प.शीर्षमॉड्यूल;
    const instM = स.match(/-of_instances\s+(\S+)/);
    if (instM) {
      const c = window.वर्तमानअभिकल्प.कोष्ठाः.find((x) => x.नाम === instM[1]);
      return c ? c.प्रकार : `Instance not found: ${instM[1]}`;
    }
    const pat = (भाग.find((x, i) => i > 0 && !x.startsWith('-') && भाग[i - 1] !== '-of_instances') || '*').replace(/\*/g, '.*');
    const re = new RegExp(`^${pat}$`, 'i');
    const modSet = new Set([window.वर्तमानअभिकल्प.शीर्षमॉड्यूल, ...window.वर्तमानअभिकल्प.कोष्ठाः.map((c) => c.प्रकार)]);
    const hits = [...modSet].filter((m) => re.test(m));
    return hits.length ? hits.join('\n') : 'No matching modules.';
  }
  if (cmd === 'report_module') {
    if (!window.वर्तमानअभिकल्प) return 'Error: No design loaded.';
    const target = भाग[1];
    if (!target) return 'Usage: report_module <module_name>';
    const hits = window.वर्तमानअभिकल्प.कोष्ठाः.filter((c) => c.प्रकार.toLowerCase() === target.toLowerCase());
    if (!hits.length) return `Error: No instances found for module ${target}.`;
    return `Module : ${target}\nCount  : ${hits.length}\n` + hits.map((c) => `  ${c.नाम}   X${c.col}/Y${c.row}/${c.bel}`).join('\n');
  }
  if (cmd === 'get_ports') {
    if (!window._मूलजेसन) return 'Error: No design loaded.';
    const mods = window._मूलजेसन.दत्तांश.modules || {};
    const mod = mods[window.वर्तमानअभिकल्प.शीर्षमॉड्यूल] || {};
    const dirM = स.match(/-direction\s+(\S+)/);
    const netM = स.match(/-of_nets\s+(\S+)/);
    const pat = (भाग.find((x, i) => i > 0 && !x.startsWith('-') && !['-direction', '-of_nets'].includes(भाग[i - 1])) || '*').replace(/\*/g, '.*');
    const re = new RegExp(`^${pat}$`, 'i');
    const hits = Object.entries(mod.ports || {})
      .filter(([n, p]) => re.test(n) && (!dirM || (p.direction || '').startsWith(dirM[1])) && (!netM || n === netM[1]))
      .map(([n]) => n);
    return hits.length ? hits.join('\n') : '';
  }
  if (cmd === 'get_instances' || cmd === 'get_cells') {
    if (!window.वर्तमानअभिकल्प) return 'Error: No design loaded.';
    const modM = स.match(/-of_modules\s+(\S+)/) || स.match(/-of_type\s+(\S+)/);
    const netM = स.match(/-of_nets\s+(\S+)/);
    const pinM = स.match(/-of_pins\s+(\S+)/);
    if (pinM) {
      const inst = pinM[1].split('/')[0];
      const c = window.वर्तमानअभिकल्प.कोष्ठाः.find((x) => x.नाम === inst);
      return c ? c.नाम : '';
    }
    if (netM) {
      const n = window.वर्तमानअभिकल्प.जालानि.find((x) => x.नाम === netM[1]);
      if (!n) return '';
      return [n.चालक, ...n.ग्राहिणः].filter(Boolean).map((c) => c.नाम).join('\n');
    }
    const pat = (भाग.find((x, i) => i > 0 && !x.startsWith('-') && !['-of_modules', '-of_type', '-of_nets', '-of_pins'].includes(भाग[i - 1])) || '*').replace(/\*/g, '.*');
    const re = new RegExp(`^${pat}$`, 'i');
    const hits = window.वर्तमानअभिकल्प.कोष्ठाः
      .filter((c) => re.test(c.नाम) && (!modM || c.प्रकार.toLowerCase().includes(modM[1].toLowerCase())))
      .map((c) => c.नाम);
    return hits.length ? hits.join('\n') : '';
  }
  if (cmd === 'get_pins') {
    if (!window._मूलजेसन) return 'Error: No design loaded.';
    const mods = window._मूलजेसन.दत्तांश.modules || {};
    const cells = (mods[window.वर्तमानअभिकल्प.शीर्षमॉड्यूल] || {}).cells || {};
    const instM = स.match(/-of_instances\s+(\S+)/);
    const netM = स.match(/-of_nets\s+(\S+)/);
    const dirM = स.match(/-direction\s+(\S+)/);
    if (netM) {
      const n = window.वर्तमानअभिकल्प.जालानि.find((x) => x.नाम === netM[1]);
      if (!n) return '';
      return [n.चालक.नाम, ...n.ग्राहिणः.map((s) => s.नाम)].join('\n');
    }
    const target = instM ? instM[1] : भाग.find((x, i) => i > 0 && !x.startsWith('-') && भाग[i - 1] !== '-direction');
    if (!target) return 'Usage: get_pins -of_instances <inst> | -of_nets <net>';
    const cObj = cells[target];
    if (!cObj) return '';
    const hits = Object.entries(cObj.port_directions || {})
      .filter(([, d]) => !dirM || d.startsWith(dirM[1]))
      .map(([p]) => `${target}/${p}`);
    return hits.length ? hits.join('\n') : '';
  }
  if (cmd === 'get_nets') {
    if (!window.वर्तमानअभिकल्प) return 'Error: No design loaded.';
    const instM = स.match(/-of_instances\s+(\S+)/);
    const pinM = स.match(/-of_pins\s+(\S+)/);
    const portM = स.match(/-of_ports\s+(\S+)/);
    if (instM || pinM) {
      const t = (instM ? instM[1] : pinM[1].split('/')[0]);
      const hits = window.वर्तमानअभिकल्प.जालानि
        .filter((n) => (n.चालक && n.चालक.नाम === t) || n.ग्राहिणः.some((s) => s.नाम === t))
        .map((n) => n.नाम);
      return hits.length ? hits.join('\n') : '';
    }
    if (portM) {
      const hits = window.वर्तमानअभिकल्प.जालानि.filter((n) => n.नाम === portM[1]).map((n) => n.नाम);
      return hits.length ? hits.join('\n') : '';
    }
    const pat = (भाग[1] || '*').replace(/\*/g, '.*');
    const re = new RegExp(`^${pat}$`, 'i');
    const hits = window.वर्तमानअभिकल्प.जालानि.filter((n) => re.test(n.नाम)).map((n) => n.नाम);
    return hits.length ? hits.join('\n') : '';
  }
  if (cmd === 'report_instance' || cmd === 'report_cell') {
    if (!window.वर्तमानअभिकल्प) return 'Error: No design loaded.';
    const target = भाग[1];
    if (!target) return 'Usage: report_instance <instance_name>';
    const c = window.वर्तमानअभिकल्प.कोष्ठाः.find((x) => x.नाम === target);
    if (!c) return `Error: Instance not found: ${target}`;
    const outs = window.वर्तमानअभिकल्प.जालानि.filter((n) => n.चालक && n.चालक.नाम === target).map((n) => n.नाम);
    const ins = window.वर्तमानअभिकल्प.जालानि.filter((n) => n.ग्राहिणः.some((s) => s.नाम === target)).map((n) => n.नाम);
    return `Instance : ${c.नाम}\nModule   : ${c.प्रकार}\nBEL      : X${c.col}/Y${c.row}/${c.bel}\nFanin    : ${ins.join(', ') || 'none'}\nFanout   : ${outs.join(', ') || 'none'}`;
  }
  if (cmd === 'report_net' || cmd === 'trace_net') {
    if (!window.वर्तमानअभिकल्प) return 'Error: No design loaded.';
    const target = भाग[1];
    if (!target) return 'Usage: report_net <net_name>';
    const n = window.वर्तमानअभिकल्प.जालानि.find((x) => x.नाम === target);
    if (!n) return `Error: Net not found: ${target}`;
    const src = n.चालक;
    const lines = [`Net    : ${n.नाम}`, `Driver : ${src.नाम}   ${src.प्रकार}   X${src.col}/Y${src.row}`];
    n.ग्राहिणः.forEach((s) => {
      const d = Math.abs((src.col || 0) - (s.col || 0)) + Math.abs((src.row || 0) - (s.row || 0));
      lines.push(`Load   : ${s.नाम}   ${s.प्रकार}   X${s.col}/Y${s.row}   dist=${d}`);
    });
    return lines.join('\n');
  }
  if (cmd === 'get_fanout' || cmd === 'trace_fanout') {
    if (!window.वर्तमानअभिकल्प) return 'Error: No design loaded.';
    const target = भाग.find((x, i) => i > 0 && !x.startsWith('-'));
    if (!target) return 'Usage: get_fanout <instance_name>';
    const nets = window.वर्तमानअभिकल्प.जालानि.filter((n) => n.चालक && n.चालक.नाम === target);
    const sinks = [];
    nets.forEach((n) => n.ग्राहिणः.forEach((s) => { if (!sinks.includes(s.नाम)) sinks.push(s.नाम); }));
    return sinks.join('\n');
  }
  if (cmd === 'get_fanin' || cmd === 'trace_fanin') {
    if (!window.वर्तमानअभिकल्प) return 'Error: No design loaded.';
    const target = भाग.find((x, i) => i > 0 && !x.startsWith('-'));
    if (!target) return 'Usage: get_fanin <instance_name>';
    const nets = window.वर्तमानअभिकल्प.जालानि.filter((n) => n.ग्राहिणः.some((s) => s.नाम === target));
    const drivers = [];
    nets.forEach((n) => { if (n.चालक && !drivers.includes(n.चालक.नाम)) drivers.push(n.चालक.नाम); });
    return drivers.join('\n');
  }
  if (cmd === 'report_gates' || cmd === 'report_utilization') {
    if (!window.वर्तमानअभिकल्प) return 'No JSON design loaded.';
    const g = window.वर्तमानअभिकल्प.गणना;
    return `Device: ${window.वर्तमानप्रकार || 'LFE5U-25F'}\nCells: ${window.वर्तमानअभिकल्प.कोष्ठाः.length} | LUT4: ${g.LUT4} | FF: ${g.FF} | IO: ${g.IO} | BRAM: ${g.BRAM} | DSP: ${g.DSP} | PLL: ${g.PLL} | Nets: ${window.वर्तमानअभिकल्प.जालानि.length}`;
  }
  if (cmd === 'report_timing') {
    const sm = स.match(/-speed\s+([678])/);
    const nm = स.match(/-npaths\s+(\d+)/);
    const res = समयविश्लेषणम्(sm ? sm[1] : '6', nm ? parseInt(nm[1], 10) : 12);
    if (res.त्रुटि) return res.त्रुटि;
    const tabTitle = समयपटलनिर्माणम्(res);
    return `Opened [${tabTitle}] — Worst Path: ${res.अधिकतम} ns | Est. Fmax: ${res.fmax} MHz (${res.कुलपथ} paths analyzed)`;
  }
  return `Unknown Tcl command: "${cmd}". Type "help" for available commands.`;
}

// ============================================================
// Drag-and-Drop Tab Reordering & .txt/.rpt Report Loader
// ============================================================
let खींचपटल = null;
function पटलक्रमसक्षम(btn) {
  btn.draggable = true;
  btn.addEventListener('dragstart', () => {
    खींचपटल = btn;
    btn.classList.add('खींचमान');
  });
  btn.addEventListener('dragend', () => {
    btn.classList.remove('खींचमान');
    खींचपटल = null;
  });
  btn.addEventListener('dragover', (e) => {
    e.preventDefault();
    if (!खींचपटल || खींचपटल === btn) return;
    const पट्टिका = btn.parentElement;
    const rect = btn.getBoundingClientRect();
    if (e.clientX < rect.left + rect.width / 2) पट्टिका.insertBefore(खींचपटल, btn);
    else पट्टिका.insertBefore(खींचपटल, btn.nextSibling);
  });
}

function प्रतिवेदनपटलनिर्माणम्(सञ्चिकानाम, सामग्री) {
  समयपटलगणना++;
  const panelId = `प्रतिवेदनपटल_${समयपटलगणना}`;
  const पट्टिका = document.getElementById('पटलपट्टिका');
  const जोड़बटन = document.getElementById('प्रतिवेदनजोड़बटन');

  const btn = document.createElement('button');
  btn.className = 'पटलबटन';
  btn.dataset.panel = panelId;
  btn.setAttribute('role', 'tab');
  btn.innerHTML = `<span>${सञ्चिकानाम}</span><span class="पटलबन्द" title="Close Tab">×</span>`;
  btn.onclick = (e) => {
    if (e.target.classList.contains('पटलबन्द')) {
      btn.remove();
      const p = document.getElementById(panelId);
      if (p) p.remove();
      पटलसक्रियणम्('कार्यक्षेत्रम्');
      return;
    }
    पटलसक्रियणम्(panelId);
  };
  पट्टिका.insertBefore(btn, जोड़बटन || null);
  पटलक्रमसक्षम(btn);

  const panel = document.createElement('div');
  panel.id = panelId;
  panel.className = 'पटलखण्ड';
  const pre = document.createElement('pre');
  pre.className = 'प्रतिवेदनपाठ';
  pre.textContent = सामग्री;
  panel.appendChild(pre);
  document.getElementById('समयपटलसमूह').appendChild(panel);
  पटलसक्रियणम्(panelId);
}

document.addEventListener('DOMContentLoaded', () => {
  // Wire static tabs + drag-to-reorder
  document.querySelectorAll('#पटलपट्टिका .पटलबटन').forEach((btn) => {
    btn.addEventListener('click', () => पटलसक्रियणम्(btn.dataset.panel));
    पटलक्रमसक्षम(btn);
  });

  // Wire '+' button to open .txt / .rpt / .log reports in new tabs
  const जोड़बटन = document.getElementById('प्रतिवेदनजोड़बटन');
  const प्रतिवेदनचयन = document.getElementById('प्रतिवेदनचयनम्');
  if (जोड़बटन && प्रतिवेदनचयन) {
    जोड़बटन.onclick = () => प्रतिवेदनचयन.click();
    प्रतिवेदनचयन.onchange = (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => प्रतिवेदनपटलनिर्माणम्(f.name, r.result);
      r.readAsText(f);
      प्रतिवेदनचयन.value = '';
    };
  }

  const टर्मिनल = document.getElementById('टीसीएलटर्मिनल');
  const निर्गम = document.getElementById('टीसीएलनिर्गम');
  const निवेश = document.getElementById('टीसीएलनिवेश');
  const नीचेजाएँ = () => { if (टर्मिनल) टर्मिनल.scrollTop = टर्मिनल.scrollHeight; };

  // Click anywhere in terminal to focus active prompt (like xterm/bash)
  if (टर्मिनल) {
    टर्मिनल.addEventListener('click', () => {
      if (!window.getSelection().toString()) निवेश.focus();
    });
  }

  const चलाएँ = (आदेश) => {
    const res = टीसीएलनिष्पादनम्(आदेश);
    if (आदेश.trim().toLowerCase() !== 'clear') {
      निर्गम.textContent += `PIVOT> ${आदेश}\n${res ? res + '\n' : ''}`;
    }
    नीचेजाएँ();
  };

  const आदेशसूची = {
    help: [],
    clear: [],
    puts: [],
    get_modules: ['-of_instances', '-top'],
    get_ports: ['-direction', '-of_nets'],
    get_instances: ['-of_modules', '-of_nets', '-of_pins', '-of_type', '-hierarchical'],
    get_pins: ['-of_instances', '-of_nets', '-direction'],
    get_nets: ['-of_instances', '-of_pins', '-of_ports'],
    report_module: ['-name'],
    report_instance: ['-name'],
    report_net: ['-name'],
    report_gates: ['-summary'],
    get_fanin: ['-to'],
    get_fanout: ['-from'],
    create_clock: ['-period', '-name'],
    report_timing: ['-speed', '-npaths', '-from', '-to']
  };

  निर्गम.textContent = '';
  निवेश.addEventListener('keydown', (e) => {
    // Ctrl+L -> clear screen (bash)
    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      निर्गम.textContent = '';
      return;
    }
    // Ctrl+C -> cancel current line with ^C (bash)
    if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      निर्गम.textContent += `PIVOT> ${निवेश.value}^C\n`;
      निवेश.value = '';
      नीचेजाएँ();
      return;
    }
    // Ctrl+U -> clear line before cursor (bash)
    if (e.ctrlKey && e.key.toLowerCase() === 'u') {
      e.preventDefault();
      निवेश.value = '';
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const val = निवेश.value;
      const endsSpace = /\s$/.test(val);
      const parts = val.trim() ? val.trim().split(/\s+/) : [];
      let सूची = [];
      let prefix = '';

      if (parts.length === 0 || (parts.length === 1 && !endsSpace)) {
        prefix = parts[0] || '';
        सूची = Object.keys(आदेशसूची).filter((c) => c.startsWith(prefix));
      } else {
        const cmd = parts[0].toLowerCase();
        const opts = आदेशसूची[cmd] || [];
        prefix = endsSpace ? '' : parts[parts.length - 1];
        सूची = opts.filter((o) => o.startsWith(prefix));
      }

      if (सूची.length === 1) {
        if (parts.length <= 1 && !endsSpace) निवेश.value = सूची[0] + ' ';
        else if (endsSpace) निवेश.value = val + सूची[0] + ' ';
        else निवेश.value = val.slice(0, val.length - prefix.length) + सूची[0] + ' ';
      } else if (सूची.length > 1) {
        निर्गम.textContent += `PIVOT> ${val}\n  ${सूची.join('   ')}\n`;
        नीचेजाएँ();
      }
      return;
    }
    if (e.key === 'Enter') {
      const cmd = निवेश.value.trim();
      निवेश.value = '';
      if (!cmd) {
        निर्गम.textContent += 'PIVOT> \n';
        नीचेजाएँ();
        return;
      }
      टीसीएलइतिहास.push(cmd);
      इतिहाससूचक = टीसीएलइतिहास.length;
      चलाएँ(cmd);
    } else if (e.key === 'ArrowUp' && इतिहाससूचक > 0) {
      e.preventDefault();
      इतिहाससूचक--;
      निवेश.value = टीसीएलइतिहास[इतिहाससूचक];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (इतिहाससूचक < टीसीएलइतिहास.length - 1) {
        इतिहाससूचक++;
        निवेश.value = टीसीएलइतिहास[इतिहाससूचक];
      } else {
        इतिहाससूचक = टीसीएलइतिहास.length;
        निवेश.value = '';
      }
    }
  });

  document.querySelectorAll('.टीसीएलत्वरित button').forEach((b) => {
    b.addEventListener('click', () => चलाएँ(b.dataset.cmd));
  });
});

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { टीसीएलनिष्पादनम्, समयविश्लेषणम् };
}
