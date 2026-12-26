'use strict';

// ============================================================
// Unit Tests: PIVOT Tessent-Style Tcl Console Commands
// Tests all commands & -of_* options in ecp5/ecp5_tabs.js against tests/sample_pnr.json
// Run with: node tests/tcl/tcl_console.test.js
// ============================================================

const assert = require('assert');
const fs = require('fs');
const path = require('path');

// Minimal browser stubs so ecp5_tabs.js loads cleanly in Node
global.window = global;
global.document = {
  addEventListener: () => {},
  getElementById: () => ({ textContent: '', appendChild: () => {}, insertBefore: () => {}, remove: () => {} }),
  querySelectorAll: () => [],
  createElement: () => ({ classList: { toggle: () => {}, add: () => {}, remove: () => {} }, setAttribute: () => {}, addEventListener: () => {} })
};

const { जेसनविश्लेषणम् } = require('../../netlist/netlist.js');
const { टीसीएलनिष्पादनम्, समयविश्लेषणम् } = require('../../ecp5/ecp5_tabs.js');

const sampleJson = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'sample_pnr.json'), 'utf8'));

// Build the exact window.वर्तमानअभिकल्प & window._मूलजेसन structures used by ecp5.js
function अभिकल्पसज्जीकरणम्(json) {
  const mod = json.modules.top;
  const parsed = जेसनविश्लेषणम्(json, 'sample_pnr.json');
  const कोष्ठाः = [];
  const गणना = { LUT4: 0, FF: 0, IO: 0, BRAM: 0, DSP: 0, PLL: 0, OTHER: 0 };
  const कोष्ठमानचित्र = new Map();
  for (const c of parsed.कोष्ठसूची) {
    const m = (c.bel || '').match(/X(\d+)\/Y(\d+)\/(.+)/);
    if (!m) continue;
    let वर्ग = 'OTHER';
    if (c.प्रकार.includes('LUT')) { वर्ग = 'LUT4'; गणना.LUT4++; }
    else if (c.प्रकार.includes('FF')) { वर्ग = 'FF'; गणना.FF++; }
    else if (c.प्रकार.includes('IO')) { वर्ग = 'IO'; गणना.IO++; }
    else if (c.प्रकार.includes('DP16KD')) { वर्ग = 'BRAM'; गणना.BRAM++; }
    else if (c.प्रकार.includes('MULT')) { वर्ग = 'DSP'; गणना.DSP++; }
    else if (c.प्रकार.includes('PLL')) { वर्ग = 'PLL'; गणना.PLL++; }
    else गणना.OTHER++;
    const rec = { नाम: c.नाम, प्रकार: c.प्रकार, वर्ग, col: +m[1], row: +m[2], bel: m[3] };
    कोष्ठाः.push(rec);
    कोष्ठमानचित्र.set(c.नाम, rec);
  }
  const जालानि = parsed.जालसम्पर्क
    .filter((n) => n.चालक && n.ग्राहिणः.length > 0)
    .map((n) => ({
      नाम: n.नाम,
      चालक: कोष्ठमानचित्र.get(n.चालक.कोष्ठ),
      ग्राहिणः: n.ग्राहिणः.map((s) => कोष्ठमानचित्र.get(s.कोष्ठ)).filter(Boolean)
    }))
    .filter((n) => n.चालक && n.ग्राहिणः.length > 0);

  global.window._मूलजेसन = { दत्तांश: json, सञ्चिकानाम: 'sample_pnr.json' };
  global.window.वर्तमानप्रकार = 'LFE5U-25F';
  global.window.वर्तमानअभिकल्प = { सञ्चिकानाम: 'sample_pnr.json', शीर्षमॉड्यूल: 'top', कोष्ठाः, गणना, जालानि };
}

अभिकल्पसज्जीकरणम्(sampleJson);

let उत्तीर्ण = 0;
function परीक्षणम्(नाम, fn) {
  fn();
  उत्तीर्ण++;
  console.log(`  PASS: ${नाम}`);
}

console.log('Running PIVOT Tessent-Style Tcl Console tests...');

परीक्षणम्('help & puts commands', () => {
  assert.ok(टीसीएलनिष्पादनम्('help').includes('get_modules'));
  assert.strictEqual(टीसीएलनिष्पादनम्('puts "hello pivot"'), 'hello pivot');
});

परीक्षणम्('get_modules, get_modules -top, get_modules -of_instances', () => {
  assert.strictEqual(टीसीएलनिष्पादनम्('get_modules -top'), 'top');
  assert.strictEqual(टीसीएलनिष्पादनम्('get_modules -of_instances count_lut_0'), 'LUT4');
  assert.strictEqual(टीसीएलनिष्पादनम्('get_modules -of_instances config_bram'), 'DP16KD');
  const allMods = टीसीएलनिष्पादनम्('get_modules');
  assert.ok(allMods.includes('LUT4') && allMods.includes('TRELLIS_FF') && allMods.includes('DP16KD'));
});

परीक्षणम्('report_module lists all instances of a module type', () => {
  const out = टीसीएलनिष्पादनम्('report_module DP16KD');
  assert.ok(out.includes('Module : DP16KD') && out.includes('config_bram'));
  assert.ok(!out.includes('(') && !out.includes(')'));
});

परीक्षणम्('get_ports with -direction and -of_nets (no parentheses)', () => {
  const ins = टीसीएलनिष्पादनम्('get_ports -direction input');
  assert.ok(ins.split('\n').includes('clk') && !ins.includes('led[0]') && !ins.includes('('));
  const outs = टीसीएलनिष्पादनम्('get_ports -direction output');
  assert.ok(outs.split('\n').includes('led[0]') && !outs.includes('clk') && !outs.includes('('));
  assert.strictEqual(टीसीएलनिष्पादनम्('get_ports -of_nets clk'), 'clk');
});

परीक्षणम्('get_instances with wildcard, -of_modules, -of_nets, -of_pins (no parentheses)', () => {
  const luts = टीसीएलनिष्पादनम्('get_instances count_lut_*');
  assert.ok(luts.split('\n').includes('count_lut_0') && !luts.includes('('));
  assert.strictEqual(टीसीएलनिष्पादनम्('get_instances -of_modules MULT18X18D'), 'mult_inst');
  assert.ok(टीसीएलनिष्पादनम्('get_instances -of_nets count_next[0]').split('\n').includes('count_lut_0'));
  assert.strictEqual(टीसीएलनिष्पादनम्('get_instances -of_pins count_lut_0/Z'), 'count_lut_0');
});

परीक्षणम्('get_pins with -of_instances, -direction, and -of_nets (no parentheses)', () => {
  const pins = टीसीएलनिष्पादनम्('get_pins -of_instances count_lut_0');
  assert.ok(pins.split('\n').includes('count_lut_0/A') && pins.split('\n').includes('count_lut_0/Z') && !pins.includes('('));
  assert.strictEqual(टीसीएलनिष्पादनम्('get_pins -of_instances count_lut_0 -direction output'), 'count_lut_0/Z');
  assert.ok(टीसीएलनिष्पादनम्('get_pins -of_nets count_next[0]').split('\n').includes('count_lut_0'));
});

परीक्षणम्('get_nets with wildcard, -of_instances, -of_pins, -of_ports', () => {
  assert.ok(टीसीएलनिष्पादनम्('get_nets count_next*').split('\n').includes('count_next[0]'));
  assert.ok(टीसीएलनिष्पादनम्('get_nets -of_instances count_lut_0').split('\n').includes('count_next[0]'));
  assert.ok(टीसीएलनिष्पादनम्('get_nets -of_pins count_lut_0/Z').split('\n').includes('count_next[0]'));
  assert.strictEqual(टीसीएलनिष्पादनम्('get_nets -of_ports clk'), 'clk');
});

परीक्षणम्('report_instance, report_net, report_gates (no parentheses)', () => {
  const ri = टीसीएलनिष्पादनम्('report_instance count_lut_0');
  assert.ok(ri.includes('Instance : count_lut_0') && ri.includes('X3/Y0/SLICEA_LUT0') && !ri.includes('('));
  const rn = टीसीएलनिष्पादनम्('report_net count_next[0]');
  assert.ok(rn.includes('Driver : count_lut_0') && rn.includes('Load   : count_ff_0') && !rn.includes('('));
  const rg = टीसीएलनिष्पादनम्('report_gates');
  assert.ok(rg.includes('LUT4: 12') && rg.includes('FF: 11') && rg.includes('BRAM: 1') && rg.includes('DSP: 1'));
});

परीक्षणम्('get_fanout & get_fanin netlist tracing (clean names only)', () => {
  assert.strictEqual(टीसीएलनिष्पादनम्('get_fanout count_lut_0'), 'count_ff_0');
  assert.ok(टीसीएलनिष्पादनम्('get_fanin count_ff_0').split('\n').includes('count_lut_0'));
});

परीक्षणम्('create_clock & समयविश्लेषणम् (STA timing report)', () => {
  const clkMsg = टीसीएलनिष्पादनम्('create_clock -period 8.0 [get_ports clk]');
  assert.ok(clkMsg.includes('8 ns') && clkMsg.includes('125.00 MHz'));
  const sta = समयविश्लेषणम्('7', 5);
  assert.strictEqual(sta.गति, '7');
  assert.strictEqual(sta.घटीअवधि, 8);
  assert.ok(sta.अधिकतम > 0 && sta.fmax > 0 && sta.शीर्ष.length === 5);
});

परीक्षणम्('Unknown command returns helpful error', () => {
  assert.ok(टीसीएलनिष्पादनम्('nonexistent_cmd').includes('Unknown Tcl command'));
});

console.log(`All ${उत्तीर्ण} Tcl console tests passed!`);
