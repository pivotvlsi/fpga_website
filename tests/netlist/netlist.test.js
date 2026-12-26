'use strict';

// ============================================================
// Unit Tests: JSON -> Netlist Parser (जेसनविश्लेषणम्) & Verilog Generator (वेरिलॉगनिर्माणम्)
// Run with: node tests/netlist/netlist.test.js
// ============================================================

const assert = require('assert');
const fs = require('fs');
const path = require('path');

// Provide minimal browser stub so netlist.js loads cleanly in Node
global.document = { addEventListener: () => {} };

const { जेसनविश्लेषणम्, वेरिलॉगनिर्माणम् } = require('../../netlist/netlist.js');

const samplePath = path.join(__dirname, '..', 'sample_pnr.json');
const sampleJson = JSON.parse(fs.readFileSync(samplePath, 'utf8'));

let उत्तीर्ण = 0;
function परीक्षणम्(नाम, fn) {
  fn();
  उत्तीर्ण++;
  console.log(`  PASS: ${नाम}`);
}

console.log('Running ECP5 JSON -> Netlist tests...');

परीक्षणम्('Parses top module, ports, cells, and nets from sample_pnr.json', () => {
  const अभिकल्प = जेसनविश्लेषणम्(sampleJson, 'sample_pnr.json');
  assert.strictEqual(अभिकल्प.शीर्षनाम, 'top');
  assert.strictEqual(अभिकल्प.द्वारसूची.length, 14, 'Expected 14 top-level ports');
  assert.strictEqual(अभिकल्प.कोष्ठसूची.length, 39, 'Expected 39 placed cells');
  assert.ok(अभिकल्प.जालसूची.length > 0, 'Expected non-empty net list');
  assert.ok(अभिकल्प.जालसम्पर्क.length > 0, 'Expected connected nets');
});

परीक्षणम्('Preserves NEXTPNR_BEL and cell parameters', () => {
  const अभिकल्प = जेसनविश्लेषणम्(sampleJson, 'sample_pnr.json');
  const lut0 = अभिकल्प.कोष्ठसूची.find((c) => c.नाम === 'count_lut_0');
  assert.ok(lut0, 'count_lut_0 should exist');
  assert.strictEqual(lut0.प्रकार, 'LUT4');
  assert.strictEqual(lut0.bel, 'X3/Y0/SLICEA_LUT0');
  assert.strictEqual(lut0.parameters.INIT, '0101010101010101');
});

परीक्षणम्('Generates valid Verilog module header, ports, wires, and endmodule', () => {
  const अभिकल्प = जेसनविश्लेषणम्(sampleJson, 'sample_pnr.json');
  const verilog = वेरिलॉगनिर्माणम्(अभिकल्प);
  assert.ok(verilog.includes('module top ('), 'Missing module header');
  assert.ok(verilog.includes('input clk;'), 'Missing input clk');
  assert.ok(verilog.includes('input rst;'), 'Missing input rst');
  assert.ok(verilog.includes('output \\led[0] ;'), 'Missing escaped bus port led[0]');
  assert.ok(verilog.includes('wire \\count_next[0] ;'), 'Missing internal wire declaration');
  assert.ok(verilog.trim().endsWith('endmodule'), 'Missing endmodule');
});

परीक्षणम्('Generates primitive instances with BEL attributes, parameters, and port connections', () => {
  const अभिकल्प = जेसनविश्लेषणम्(sampleJson, 'sample_pnr.json');
  const verilog = वेरिलॉगनिर्माणम्(अभिकल्प);
  assert.ok(verilog.includes('(* BEL = "X3/Y0/SLICEA_LUT0" *)'), 'Missing BEL attribute for LUT4');
  assert.ok(verilog.includes('LUT4 #(.INIT("0101010101010101")) count_lut_0 ('), 'Missing LUT4 instance');
  assert.ok(verilog.includes('.Z(\\count_next[0] )'), 'Missing LUT4 Z port connection');
  assert.ok(verilog.includes('DP16KD #(') && verilog.includes('config_bram ('), 'Missing DP16KD BRAM instance');
  assert.ok(verilog.includes('MULT18X18D #(') && verilog.includes('mult_inst ('), 'Missing MULT18X18D DSP instance');
});

परीक्षणम्('Throws clear error when JSON has no modules', () => {
  assert.throws(() => जेसनविश्लेषणम्({}, 'empty.json'), /No top module found/);
});

console.log(`All ${उत्तीर्ण} tests passed!`);
