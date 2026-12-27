# ECP5 Full-Chip Fabric Viewer — Architecture Document

**Date:** 2026-12-25 (updated 2026-12-26)  
**Status:** In progress — chip-first rendering done (I/O ring, PLC2 with slices/muxes/wires, switch matrices), no JSON loading yet  
**Module:** fpga/ecp5

---

## 1. User Prompts

23. > "first, create a arch doc. what I want is full ECP5 in screen. if we load json we should know which loaded and how loaded. thats the expectation"
24. > "now proceed"
25. > "the gui is not as per my expectation. first we shall update arch docs for gui in ecp5_viewer_architecture.md"
26. > "first what are the blocks in fpga"
27. > "delete all the gui and place I/O blocks"
28. > "add toolbar, in it add for zoomin zoom out, add all the layer as per previous gui"
29. > "create the layers in side bar. also header in top bar same as homepage"
30. > "in the top create the toolbar for zoom out, zoom in , oom fit  with icons"
31. > "remove the wordings in the toolbar. only icons enough"
32. > "in IOB how many pins will be there?"
33. > "Per I/O Tile (PIC): Each PIC tile has 2 I/O pads/pins (PIOA and PIOB) — usable as 2 single-ended pins or 1 differential pair (e.g., LVDS). (On left/right edges, two adjacent PIC tiles are grouped as a 4-PIO pair: PIOA, PIOB, PIOC, PIOD, still 2 pins per tile.) - do this in gui first"
34. > "ctrl+scroll to zoom in and out, arrow keys to move the gui"
35. > "(On left/right edges, two adjacent PIC tiles are grouped as a 4-PIO pair: PIOA, PIOB, PIOC, PIOD, still 2 pins per tile.) - where is this pair?"
36. > "Inside one IOB primitive (TRELLIS_IO): 1 external pad (B) and 3 internal fabric ports: I (output data), T (tri-state enable), O (input data)."
37. > "create pins with spacing and make it legible"
38. > "increase the height of IO box for pins to be more legible. decrease the width of IO box"
39. > "top and bottom ok, but sides, make proper"
40. > "no, for side pio boxes, increase the height and decrease width first"
41. > "LFE5U-12F / LFE5U-25F: up to 197 user I/Os - create this as top-level dropdown. for different fpga, make this selectable. for now, keep this only one"
42. > "why there is space between two tiles in top and bottom ios?"
43. > "yes, remove that gap"
44. > "what is the next block?"
45. > "yes, next logic  blocks and switch matrices"
46. > "where are the pins? what are the types of switch matrix? detailed gui required"
47. > "yes"
48. > "all wires already connected right? we only can enable it right?"
49. > "dim fabric routing"
50. > "still connection within a block not shown"
51. > "LUT$ is always connected to FF through switch matrix right? where is it shown in gui?"
52. > "yes"
53. > "its not required to draw everything to fit the screen. whhile fitting we can remove these details, while zooming alone we can provide these. same for IO. we can make it small, with no pins if fit to screen/reduced size. it can be added upon zooming, but should be neat and legible"
54. > "why there is no detailed interconnect in logic blocks and switch matrices?"
55. > "yes"
56. > "can u take more space and make it more legible? there is no proper interconnect within these boxes."
57. > "why connection of LUT4 not proper? also only one mux?"
58. > "all muxes as per ECP5 legibly. take more area as well"
59. > "fix for all pins"
60. > "can u check yourself whether everything connected properly and work until it connected properly?"
61. > "but connections not proper"
62. > "is it as per ecp5? did u put all muxes?"
63. > "no, dont simplify."
64. > "connect properly"
65. > "no, create another layer for mux so that it would be neat and legible instead of same layer. both mux and LUT can overlap as both are in different layer"
66. > "within a PLC what are components that will be present?"
67. > "did we have all these drawn and properly connected in gui?"
68. > "add the Shared PFU Control Block and full inter-slice carry chain"
69. > "not properly visualised as per ECP5. all the DFF connect to same wire instead of mux. what is the issue u are facing in updating this?"
70. > "fix it. Its should be as per ECP5 arch, if u have any doubt in visualisation ask me"
71. > "first create another folder and we shall build this PLC2 seperately in another page. then we can fix that here"
72. > "can we draw 4 plc2?"
73. > "connect LUT4 input as well as ff Q pin"
74. > "why LUTs are all connected to same wire?"
75. > "where is ce0, ce1, clk and all will be connected? connect those as well"
76. > "if we click a wire, it should highlight upto previous gate"
77. > "M0 and M1 where will connect?"
78. > "wire them, also wires are getting overlapped, can we do in different way?"
79. > "connect CE0, CE1, clk0, clk1 as well"
80. > "make all wires connected, dont make any wire hanging"
81. > "there were some cross switches missing. can u update?"
82. > "create seperate crossbar for each line, instead of sharing"
83. > "make this plc2 as per ECP5 with detailed switches so that I shouldnot have any review comments"
84. > "is this correct? where is crossbar for carry chains?"
85. > "yes"
86. > "do CE and LS comes from LUT input?"
87. > "make this plc2 into ecp5"
88. > "its not as per plc2.html, it has seperate clock path, visual clarity etc"
89. > "what is asked is just replicate that 4 PLC2 as a top level in this. is it too much to ask? what issue are u facing?"
90. > "just expand it to match the fpga we had earlier"
91. > "nice, now commit and push"
92. > "now, like plc2, create a seperate gui for bram"
93. > "nice, now integrate this into top ecp5"
94. > "update the layers as well"
95. > "if we zoom in, then zoomed out, delete the details thats already loaded so that it will be uniform"
96. > "if we scroll down, load BRAM that is in focus"
97. > "now create dsp seperately as well"
98. > "now update the top level"
99. > "update inside IO as well"
100. > "add the top and bottom scrollbars as well"
101. > "but IO also have muxes right?"
102. > "yes, create standalone IO"
103. > "is the connection proper here? is there any mux/switchbox in ECP5?"
104. > "yes, fix"
105. > "make this proper"
106. > "why I T and O connect with only one wire and not via a switchbox?"
66. > "understand this environment first"
67. > "Fix the docs — Correct the stale status, file layout and tests sections in both architecture docs"
68. > "within PLC, create CIB and SW instead of mux and make it clear visualisation. update the docs as well"
69. > "its loading slow. can u arrange an arch so that it loads faster?"
70. > "make it 6 tier lazy rendering"
71. > "in PLC2 logic tiles, not showing the mux. show mux in top layer and all the muxes as well. it can overlap with bottom layer as well"
72. > "zoom into one PLC2 tile and check if all muxes are clear. also make wires in seperate layer. also wires layer selectable. connections also same as ECP5, dont simplify for visualisation"
73. > "can u check plc.html?"
74. > "is it as per ECP5? all wire shouldnot hang, each wire should have mux/crossbar like that"
75. > "now connect this to top" (integrate standalone `io/io.js` PIC / IOLOGIC + `CIB_PIC` 4:1 switchbox schematic into top-level `ecp5/ecp5.js`)
76. > "do pll seperately" (create standalone `pll/` viewer for ECP5 `EHXPLLL` sysCLOCK PLL + `CIB_PLL` switchboxes)
77. > "yes, add this in the top" (integrate corner `EHXPLLL` PLL blocks + `PLL (EHXPLLL)` sidebar layer into top-level `ecp5/ecp5.js`)
78. > "ok, we shall implement .json loading and design overlay" (add toolbar JSON upload, example loader, drag-and-drop, `स्तर-अभिकल्प` overlay layer, Manhattan net routing, and sidebar resource utilization summary)
79. > "remove the playbutton." (removed `#उदाहरणभारणम्` example play button from toolbar)
80. > "first build these three in next tab" (created standalone `netlist/` page opened in a new tab with searchable Cells/Nets/Ports browser, layered Gate-Level Schematic, and Post-PnR Verilog `.v` generator with Copy & Download)
81. > "did we add any tests to verify json is properly converted to netlist?" (added unit test suite `tests/netlist/netlist.test.js` verifying JSON parsing, BEL/parameter preservation, Verilog generation, and error handling)
82. > "create three tabs, first tab should be FPGA_viewer, second tab should be netlist viewer, third tab tcl console, 4th/5th tab created based on need to load timing reports" (added unified multi-tab IDE bar `#पटलपट्टिका` in `ecp5/ecp5.html` + `ecp5/ecp5_tabs.js` with `FPGA_viewer`, synced `Netlist Viewer`, `Tcl Console`, and dynamic closable `Timing #N` report tabs)
83. > "in the tcl console, show PIVOT> only that too at top." (simplified Tcl console to show only `PIVOT>` input prompt at the top)
84. > "can we trace the netlist, check timing report.,etc in this tcl? create docs as well at the very top toolbar on how to use this tcl in html" (added `report_cell`, `trace_net`, `trace_fanout`, `trace_fanin` Tcl commands and created `docs/tcl_docs.html` linked as `Tcl Docs` in top bar)
85. > "delete all these Verilog (.v) Copy .v Download .v in netlist viewer. also zoom button, just normal text copy alone as we cannot edit here. also what is diff between schematic and .v?" (removed Verilog/Copy/Download/Zoom buttons from `netlist/netlist.html` toolbar)
86. > "also create a + symbol near toolbar to open .txt,.rpt to view area and timing reports. make these top tooplbars interchangeable for ease of use" (added `+` button in `#पटलपट्टिका` to open `.txt`/`.rpt`/`.log` reports in new closable tabs, and made all tabs drag-and-drop reorderable)
87. > "give tab completion for command and options in tcl console. all options should start with -. if tab pressed, console should print all commands and move to next line without executing it" (added Tab completion for Tcl commands and `-options` in `ecp5/ecp5_tabs.js`)
88. > "console should behave like linux shell." (converted Tcl console into inline Linux-shell flow starting at top with `PIVOT>`, click-to-focus, `Enter` blank lines, `Tab` completion, `Ctrl+L` clear, `Ctrl+C` cancel with `^C`, `Ctrl+U` clear line, and `↑`/`↓` history)
89. > "the console should be like tessent shell with same netlist exploration commands." (upgraded Tcl console & `docs/tcl_docs.html` to Tessent Shell netlist exploration commands: `get_ports`, `get_instances`, `get_pins`, `get_nets`, `report_instance`, `report_net`, `report_gates`, `get_fanin`, `get_fanout`)
90. > "get_modules -of instances, get_instances -of_modules like that make it extensive. update in docs as well" (added extensive Tessent `-of_*` cross-object queries: `get_modules -of_instances/-top`, `get_instances -of_modules/-of_nets/-of_pins`, `get_pins -of_instances/-of_nets/-direction`, `get_nets -of_instances/-of_pins/-of_ports`, `report_module`, plus Tab completion and `docs/tcl_docs.html` updates)
91. > "create testcases to check all command work properly only" (added `tests/tcl/tcl_console.test.js` testing all 11 Tessent-style Tcl commands, `-of_*` options, and STA timing engine)
92. > "In netlist viewer, just remove side bar and give a textbox and search button to sarch. also put line numbers" (removed sidebar in `netlist/`, added toolbar search box + Search button with match counter, and numbered read-only netlist view)
93. > "only if we load a json, there should be netlist" (removed auto-load of `sample_pnr.json` in `netlist/netlist.js` so netlist stays empty until user loads a JSON)
94. > "why there is seperate upload button in netlist viewer? also create copy button to copy text in netlist viewer. only icon and not text" (removed separate upload button in `netlist/netlist.html`, made Search icon-only, and added icon-only Copy button)
88. > "console should behave like linux shell." (converted Tcl console into inline Linux-shell flow starting at top with `PIVOT>`, click-to-focus, `Enter` blank lines, `Tab` completion, `Ctrl+L` clear, `Ctrl+C` cancel with `^C`, `Ctrl+U` clear line, and `↑`/`↓` history)
89. > "the console should be like tessent shell with same netlist exploration commands." (upgraded Tcl console & `docs/tcl_docs.html` to Tessent Shell netlist exploration commands: `get_ports`, `get_instances`, `get_pins`, `get_nets`, `report_instance`, `report_net`, `report_gates`, `get_fanin`, `get_fanout`)
90. > "get_modules -of instances, get_instances -of_modules like that make it extensive. update in docs as well" (added extensive Tessent `-of_*` cross-object queries: `get_modules -of_instances/-top`, `get_instances -of_modules/-of_nets/-of_pins`, `get_pins -of_instances/-of_nets/-direction`, `get_nets -of_instances/-of_pins/-of_ports`, `report_module`, plus Tab completion and `docs/tcl_docs.html` updates)
91. > "create testcases to check all command work properly only" (added `tests/tcl/tcl_console.test.js` testing all 11 Tessent-style Tcl commands, `-of_*` options, and STA timing engine)
92. > "In netlist viewer, just remove side bar and give a textbox and search button to sarch. also put line numbers" (removed sidebar in `netlist/`, added toolbar search box + Search button with match counter, and numbered read-only netlist view)
93. > "only if we load a json, there should be netlist" (removed auto-load of `sample_pnr.json` in `netlist/netlist.js` so netlist stays empty until user loads a JSON)
94. > "why there is seperate upload button in netlist viewer? also create copy button to copy text in netlist viewer. only icon and not text" (removed separate upload button in `netlist/netlist.html`, made Search icon-only, and added icon-only Copy button)
95. > "in PLC2 logic tiles, not showing the mux. show mux in top layer and all the muxes as well. it can overlap with bottom layer as well" (made MUX elements visible at all zoom levels via CSS override for `#स्तर-मुक्स`)
96. > "zoom into one PLC2 tile and check if all muxes are clear. also make wires in seperate layer. also wires layer selectable. connections also same as ECP5, dont simplify for visualisation" (created separate `स्तर-तार` Wires layer with toggle in sidebar, moved internal routing wires from `जालिकास्तर` to `तारस्तर`)
97. > "can u check plc.html?" (opened and inspected PLC2 standalone viewer — confirmed 9 toggleable layers rendering correctly)
98. > "is it as per ECP5? all wire shouldnot hang, each wire should have mux/crossbar like that" (replaced all plain circle dots at wire-to-routing-channel junctions with crossbar PIP switch symbols `स्विचबिन्दुनिर्माणम्` — local bus endpoints, M0/M1 DI mux inputs, CE/CLK/LSR control bus taps, F8 bus taps)
99. > "in tool.html, we are going to create fpga.online ourself. create gui and tools there. also create a form saying 59/hour ok for user and whether they will use it" (rebuilt `tools/tools.html` as fpga.online landing page with hero, 6-card tools suite grid with status badges, embedded IDE, and pricing/interest survey form with $59/hr pricing card, 5 questions stored to localStorage)

---

## 1A. Incremental GUI Rebuild Plan (Block-by-Block)

To ensure every visual element matches user expectations and fits the entire window cleanly, the GUI is being rebuilt from scratch one hardware block at a time:

| Step | Scope | Status |
|------|-------|--------|
| **Step 1** | Clear all previous GUI chrome; render **full-window canvas** with **I/O Blocks (`PIC` / `IOB`)** placed cleanly around all 4 perimeter edges (Top, Bottom, Left, Right) | **Done** |
| **Step 2** | Add **Toolbar** (Zoom Out, Zoom In, Zoom Fit) + pan/wheel-zoom, and restore the **Layers Panel** with all 11 layers (`Chip Tiles`, `Grid`, `Switch`, `BRAM`, `DSP`, `LUT`, `FF`, `IOB`, `Nets`, `Clock Nets`, `Labels`) | **Done** |
| **Step 3** | Add **Top Bar Header** (`#शीर्षपट्टिका`, matching homepage), **Top Toolbar** (`#उपकरणपट्ट`, below header with Zoom Out, Zoom In, Zoom Fit icons), and **Left Sidebar** (`#पार्श्वपट्टिका`) for Layers; fit canvas to remaining workspace | **Done** |
| **Step 4a** | Add interior **PLC2 logic tiles** with 4 slices (SLICEA–D), each containing 2 LUT4s + 2 FFs. Within each PLC2: **CIB** blocks (amber, on `स्तर-सीआईबी` layer) handle routing between PFU and global fabric (DI mux, control signals); **SW** blocks (cyan, on `स्तर-स्विच` layer) handle local switching (F5/F6/F7/F8 LUT-output combination). Wires layer (`स्तर-तार`) carries intra-tile routing | **Done** |
| **Step 4b** | Add **switch matrices** at routing channel intersections (CIB amber, logic switchbox cyan), dim fabric routing tracks (H and V) between adjacent switchboxes | **Done** |
| **Step 4c** | Add **zoom-dependent detail** (`data-lod` attribute on SVG): LOD 0 (fit-to-screen) hides fine detail, LOD 1 shows mid-detail, LOD 2 shows routing tracks, LOD 3 (deep zoom) shows all pins/CIB/SW/wires. **6-tier lazy rendering** (see §9A) | **Done** |
| **Step 5** | Add **EBR** and **DSP** tile rendering inside their column positions | Pending |
| **Step 6** | Add **PLL** tile rendering at corner positions | Pending |
| **Step 7** | Add **JSON loading** (file drop, Load Example button) and **design overlay** (light up used tiles, draw placed cells, draw nets) | Pending |

### Step 1 — I/O Block Perimeter Specification
- **Viewport:** Full window (`100vw × 100vh`), zero scrollbars, no blocking overlays or extra panels.
- **I/O Ring (`पादवलयम्`):** Placed along the Top, Bottom, Left, and Right edges of the chip frame, scaled dynamically to fill the entire window.
- **Visuals:** Distinct I/O block rectangles along the 4 edges (amber/orange accent `#E67E22` on dark `#060b1a` background) with coordinate tooltips (`X{col}/Y{row}`) on hover.

---

## 2. Problem Statement

The current viewer draws only the cells present in the loaded JSON — it creates the grid dynamically from the placed cells. This means:

- You **cannot see the full chip** — only the cells that were placed
- You **cannot tell where free resources are** — empty tiles are invisible
- You **cannot tell which ECP5 variant** was targeted
- There is **no chip context** — no sense of "this design uses 10% of the fabric"

### What the User Wants

> "Full ECP5 in screen. If we load JSON we should know which loaded and how loaded."

This means:

1. **Show the complete ECP5 chip first** — all tile positions rendered as the chip floorplan, before any JSON is loaded
2. **When JSON is loaded, overlay the design** — placed cells light up on the chip, unused tiles stay dim
3. **The user should see**: which variant (LFE5U-25F), how much is used (utilization), where cells are placed, and how they are connected

---

## 3. ECP5 Chip Architecture

### 3.1 ECP5 Variants

| Variant | LUTs | FFs | EBR (18Kb) | sysDSP (18x18) | PLLs | Grid (approx) |
|---------|------|-----|------------|-----------------|------|---------------|
| LFE5U-12F | 12,000 | 12,000 | 32 | 28 | 2 | ~46 x 71 |
| LFE5U-25F | 24,000 | 24,000 | 56 | 28 | 2 | ~82 x 71 |
| LFE5U-45F | 44,000 | 44,000 | 108 | 72 | 4 | ~126 x 95 |
| LFE5U-85F | 84,000 | 84,000 | 208 | 152 | 4 | ~174 x 127 |

(Grid dimensions are approximate — actual row/column counts come from the nextpnr chipdb or Project Trellis device database.)

### 3.2 Tile Types (from Project Trellis)

| Tile Type | Description | Contents per Tile |
|-----------|-------------|-------------------|
| **PLC2** | Logic tile (Programmable Logic Cell) | 4 slices × (2 LUT4s + 2 FFs + carry) = 8 LUTs, 8 FFs. Each PLC2 contains: **CIB** (Common Interconnect Block — routes between PFU and global fabric, handles DI mux and control signals) and **SW** (local switches — F5/F6/F7/F8 that combine LUT outputs into wider functions) |
| **PIC** | Programmable I/O Cell | PIOA/PIOB pads, I/O buffers, TRELLIS_IO primitives |
| **EBR** (MIB_EBR) | Embedded Block RAM | DP16KD (18 Kbit dual-port RAM) |
| **DSP** (MIB_DSP) | DSP block | MULT18X18D, ALU54B |
| **CIB** | Common Interconnect Block | Routing-only (connects non-logic tiles to fabric routing) |
| **PLL** (CIB_PLL) | Phase-Locked Loop | EHXPLLL |
| **DCU** (CIB_DCU) | Dual-Channel SERDES | DCUA |

### 3.3 Chip Floorplan

```
     C0    C1    C2    C3    C4   ...   Cn-2  Cn-1   Cn
   ┌──────────────────────────────────────────────────────┐
R0 │ PIC   PIC   PIC   PIC   PIC  ...  PIC   PIC   PIC  │  ← Top I/O row
   │───────────────────────────────────────────────────── │
R1 │ PIC │ PLC2│ PLC2│ EBR │ PLC2│ ... │DSP  │ PLC2│ PIC│
   │     │     │     │     │     │     │     │     │     │
R2 │ PIC │ PLC2│ PLC2│ EBR │ PLC2│ ... │DSP  │ PLC2│ PIC│
   │     │     │     │     │     │     │     │     │     │
R3 │ PIC │ PLC2│ PLC2│ EBR │ PLC2│ ... │DSP  │ PLC2│ PIC│
   │     │     │     │     │     │     │     │     │     │
   │ ... │ ... │ ... │ ... │ ... │ ... │ ... │ ... │ ... │
   │     │     │     │     │     │     │     │     │     │
Rm │ PIC │ PLC2│ PLC2│ EBR │ PLC2│ ... │DSP  │ PLC2│ PIC│
   │───────────────────────────────────────────────────── │
Rn │ PIC   PIC   PIC   PIC   PIC  ...  PIC   PIC   PIC  │  ← Bottom I/O row
   └──────────────────────────────────────────────────────┘
     ↑                 ↑                 ↑              ↑
   Left I/O         EBR columns       DSP columns   Right I/O

   PLL blocks at corners / edges
```

**Key layout rules:**
- **PIC tiles** form the perimeter (top, bottom, left, right edges)
- **PLC2 tiles** fill the interior — the bulk of the fabric
- **EBR columns** are vertical stripes at fixed column positions
- **DSP columns** are vertical stripes at different fixed column positions
- **PLL/DCU** blocks sit at specific edge positions
- **CIB tiles** sit adjacent to EBR/DSP/PLL tiles to connect them to routing

### 3.4 Tile Naming Convention (Project Trellis)

```
MIB_R{row}C{col}:{tile_type}

Examples:
  MIB_R13C6:PLC2       → Logic tile at row 13, column 6
  MIB_R5C20:MIB_EBR0   → EBR tile at row 5, column 20
  MIB_R8C45:MIB_DSP0   → DSP tile at row 8, column 45
  PICL_R10C0:PICL0      → Left I/O tile at row 10, column 0
  PIOT_R0C15:PIOT0      → Top I/O tile at row 0, column 15
```

### 3.5 BEL Naming in nextpnr JSON

Cells placed by nextpnr carry a `NEXTPNR_BEL` attribute:

```
X{col}/Y{row}/{bel_name}

Examples:
  X3/Y7/SLICEA_LUT0    → LUT in slice A, position 0, at column 3, row 7
  X3/Y7/SLICEA_FF0     → FF in slice A, position 0, at column 3, row 7
  X0/Y5/PIOA           → I/O pad A at column 0, row 5
  X20/Y5/BRAM0         → Block RAM at column 20, row 5
  X45/Y8/DSP0          → DSP block at column 45, row 8
```

---

## 4. Architecture — Full-Chip Viewer

### 4.1 Concept: Chip-First, Design-Overlaid

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  STEP 1: Render Full Chip                                       │
│  ═══════════════════════                                        │
│                                                                 │
│  ┌─────────────────────────────────────┐                        │
│  │ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○ │  ← All PIC tiles (dim)│
│  │ ○ □ □ □ ▤ □ □ □ □ □ ▥ □ □ □ □ □ ○ │  ← PLC2=□ EBR=▤ DSP=▥ │
│  │ ○ □ □ □ ▤ □ □ □ □ □ ▥ □ □ □ □ □ ○ │     All tiles shown   │
│  │ ○ □ □ □ ▤ □ □ □ □ □ ▥ □ □ □ □ □ ○ │     dimly as the      │
│  │ ○ □ □ □ ▤ □ □ □ □ □ ▥ □ □ □ □ □ ○ │     chip floorplan    │
│  │ ○ □ □ □ ▤ □ □ □ □ □ ▥ □ □ □ □ □ ○ │                        │
│  │ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○ ○ │                        │
│  └─────────────────────────────────────┘                        │
│  Chip: LFE5U-25F  |  Drop JSON to load design                  │
│                                                                 │
│  STEP 2: Load JSON → Overlay Design                             │
│  ═══════════════════════════════════                             │
│                                                                 │
│  ┌─────────────────────────────────────┐                        │
│  │ ○ ○ ○ ● ○ ○ ○ ○ ○ ○ ○ ○ ● ○ ○ ○ ○ │  ← ● = used IOB      │
│  │ ○ □ □ □ ▤ □ □ □ □ □ ▥ □ □ □ □ □ ○ │                        │
│  │ ● □ ■ ■ ▤ □ □ □ □ □ ▥ □ □ □ □ □ ○ │  ← ■ = used PLC2      │
│  │ ● □ ■ ■ ▤ □ □ ■ □ □ ▥ □ □ □ □ □ ○ │     (LUT/FF placed)   │
│  │ ○ □ ■ ■ ▤ □ □ ■ □ □ ▥ □ □ □ □ □ ● │                        │
│  │ ○ □ ■ ■ ▣ □ □ ■ □ □ ▥ □ □ □ □ □ ● │  ← ▣ = used EBR       │
│  │ ○ ○ ○ ○ ○ ○ ● ○ ● ○ ○ ○ ○ ○ ○ ○ ○ │                        │
│  └─────────────────────────────────────┘                        │
│  Design: top (nextpnr-ecp5 v0.7) on LFE5U-25F                  │
│  Utilization: 12/24000 LUTs (0.05%)  11/24000 FFs  1/56 EBR    │
│  Nets: 40  |  Clock: clk                                        │
│                                                                 │
│  Connections drawn as routed wires over the chip                 │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 4.2 High-Level Architecture

```
                                ┌──────────────────────────┐
                                │  ECP5 Chip Database      │
                                │  (चिपदत्तांशकोषः)         │
                                │                          │
                                │  Per-variant tile grid:  │
                                │  - tile positions (R,C)  │
                                │  - tile types            │
                                │  - EBR/DSP column indices│
                                │  - PIC perimeter layout  │
                                └────────────┬─────────────┘
                                             │
                 ┌───────────────────────────▼──────────────────────────┐
                 │          चिपचित्रणम् (Chip Renderer)                  │
                 │                                                      │
  Variant ──────▶│  1. Renders full chip grid as SVG                    │
  selector       │     - Every tile drawn at its (R,C) position         │
                 │     - PLC2 = small rect, EBR = tall rect, etc.       │
                 │     - All tiles dim/ghost color (empty chip)         │
                 │                                                      │
                 │  2. Chip info bar: variant, total resources           │
                 └──────────────────────┬───────────────────────────────┘
                                        │
                                        ▼
                 ┌──────────────────────────────────────────────────────┐
                 │          नियोजनचित्रणम् (Design Overlay Renderer)    │
                 │                                                      │
  .json file ───▶│  1. Parse JSON (existing जेसनविश्लेषणम्)              │
                 │  2. Map NEXTPNR_BEL → chip tile position             │
                 │  3. Light up used tiles (bright color)                │
                 │  4. Draw cell symbols (LUT trapezoid, FF box, etc.)  │
                 │  5. Draw net wires between placed cells               │
                 │  6. Update info bar: design name, utilization %       │
                 └──────────────────────────────────────────────────────┘
```

### 4.3 Two-Phase Rendering

#### Phase A: Chip Floorplan (before JSON load)

Rendered on page load, or when user selects a variant.

| Element | Rendering | Color |
|---------|-----------|-------|
| PLC2 tile | Small filled rect at grid (R,C) | `#1a1a2e` (very dark blue, ghost) |
| EBR tile | Tall rect (spans 2 rows) at EBR column | `#1a0a2e` (dark purple, ghost) |
| DSP tile | Tall rect (spans 2 rows) at DSP column | `#0a1a1e` (dark teal, ghost) |
| PIC tile | Small triangle/rect on perimeter | `#1a1a0e` (dark orange, ghost) |
| PLL tile | Special rect at corner | `#1a1a1a` (dark gray, ghost) |
| Grid lines | Faint grid showing tile boundaries | `#111122` |
| Chip outline | Border around entire chip | `#333355` |

**Result:** A dim full-chip floorplan. User can see the chip shape, where EBR columns are, where DSP columns are, the I/O ring.

#### Phase B: Design Overlay (after JSON load)

When user drops a `.json` file or clicks "Load Example":

| Element | Before (Phase A) | After (Phase B) |
|---------|-------------------|------------------|
| Used PLC2 tile | Ghost `#1a1a2e` | Bright `#4A90D9` with LUT/FF symbols drawn inside |
| Unused PLC2 tile | Ghost `#1a1a2e` | Stays ghost (unchanged) |
| Used EBR tile | Ghost `#1a0a2e` | Bright `#9B59B6` with BRAM label |
| Unused EBR tile | Ghost `#1a0a2e` | Stays ghost |
| Used PIC tile | Ghost `#1a1a0e` | Bright `#E67E22` with IOB direction triangle |
| Unused PIC tile | Ghost `#1a1a0e` | Stays ghost |
| Used DSP tile | Ghost `#0a1a1e` | Bright `#1ABC9C` with DSP label |
| Net wires | Not present | Drawn as Manhattan-routed paths between used tiles |
| Clock nets | Not present | Drawn as dashed red lines |

**Result:** The design "lights up" on the chip. Used tiles glow, connections are drawn, unused tiles stay dim. At a glance you see: how much of the chip is used, where the design sits, and how signals route.

### 4.4 Components

#### 4.4.1 चिपदत्तांशकोषः (Chip Database)

A JS object containing the tile grid for each ECP5 variant.

```javascript
const चिपदत्तांशकोषः = {
  'LFE5U-12F': {
    पङ्क्तयः: 71,   // rows
    स्तम्भाः: 46,   // columns
    सारणीसङ्ख्या: 12000,  // total LUTs
    विलम्बकसङ्ख्या: 12000, // total FFs
    ब्रामसङ्ख्या: 32,     // total EBRs
    डीएसपीसङ्ख्या: 28,    // total DSPs
    ब्रामस्तम्भाः: [4, 10, 16, ...],  // EBR column indices
    डीएसपीस्तम्भाः: [22, 30, ...],     // DSP column indices
    // Tile type at each (row, col) — could be computed from column rules
    फलकप्रकारः: function(पङ्क्ति, स्तम्भ) {
      if (पङ्क्ति === 0 || पङ्क्ति === this.पङ्क्तयः - 1) return 'PIC';
      if (स्तम्भ === 0 || स्तम्भ === this.स्तम्भाः - 1) return 'PIC';
      if (this.ब्रामस्तम्भाः.includes(स्तम्भ)) return 'EBR';
      if (this.डीएसपीस्तम्भाः.includes(स्तम्भ)) return 'DSP';
      return 'PLC2';
    }
  },
  'LFE5U-25F': { ... },
  'LFE5U-45F': { ... },
  'LFE5U-85F': { ... },
};
```

**Source of truth for tile positions:** The actual row/column counts and EBR/DSP column positions should be extracted from the Project Trellis device database (`prjtrellis/database/ECP5/`), where each device has a `tilegrid.json` listing every tile. These can be pre-processed into the compact format above.

#### 4.4.2 चिपचित्रणम् (Chip Renderer)

Renders the full chip grid as SVG.

```
Input:  Chip variant (e.g. 'LFE5U-25F')
Output: SVG with ghost tiles at every grid position

For each (row, col) in the chip:
  type = चिपदत्तांशकोषः[variant].फलकप्रकारः(row, col)
  Draw ghost tile rect at SVG position (col * tileSize, row * tileSize)
  Color by type (PLC2=dark blue, EBR=dark purple, DSP=dark teal, PIC=dark orange)
```

#### 4.4.3 नियोजनचित्रणम् (Design Overlay Renderer)

Overlays the loaded design onto the chip.

```
Input:  Parsed JSON (existing जेसनविश्लेषणम् output)
Output: Updates SVG — lights up used tiles, draws symbols and nets

For each placed cell in the JSON:
  Parse NEXTPNR_BEL → (X, Y, BEL)
  Find the ghost tile rect at (X, Y)
  Change its color to the bright variant
  Draw the cell symbol (LUT trapezoid, FF box, etc.) inside the tile
  
For each net:
  Draw Manhattan-routed wire from driver tile to sink tiles
  
Update info bar:
  Show design name, utilization (used/total for each resource type)
```

#### 4.4.4 Auto-Detect Variant

When JSON is loaded, auto-detect the chip variant from the max BEL coordinates:

```
maxX, maxY = max of all NEXTPNR_BEL X/Y values
Match to closest variant grid dimensions
Display: "Detected: LFE5U-25F"
```

Or read from the `creator` field: `nextpnr-ecp5` → ECP5 family, then grid size → variant.

### 4.5 UI Layout

```
┌──────────────────────────────────────────────────────────────────────┐
│ ┌─ Glass Nav ──────────────────────────────────────────────────────┐ │
│ │ PIVOT VLSI  ECP5 Fabric Viewer  │  LFE5U-25F ▼  │  pivotvlsi.in │ │
│ └──────────────────────────────────────────────────────────────────┘ │
│                                                                      │
│ ┌── Chip Canvas (SVG, full page) ─────────────────────────────────┐ │
│ │                                                                  │ │
│ │  Full chip floorplan rendered here                               │ │
│ │  Ghost tiles → Design overlay when JSON loaded                   │ │
│ │                                                                  │ │
│ │  ┌─ Layer Panel ──┐                                              │ │
│ │  │ ☑ Chip Grid    │                                              │ │
│ │  │ ☑ Used Tiles   │                                              │ │
│ │  │ ☑ LUT/FF       │                                              │ │
│ │  │ ☑ IOB          │                                              │ │
│ │  │ ☑ EBR          │                                              │ │
│ │  │ ☑ DSP          │                                              │ │
│ │  │ ☑ Nets         │                                              │ │
│ │  │ ☑ Clock Nets   │                                              │ │
│ │  │ ☐ Labels       │                                              │ │
│ │  └────────────────┘                                              │ │
│ │                                                                  │ │
│ └──────────────────────────────────────────────────────────────────┘ │
│                                                                      │
│ ┌── Info Bar ─────────────────────────────────────────────────────┐  │
│ │ LFE5U-25F │ LUTs: 12/24000 (0.05%) │ FFs: 11/24000 │          │  │
│ │ EBR: 1/56 │ DSP: 1/28 │ IOB: 14/197 │ Nets: 40 │ Clk: clk   │  │
│ └─────────────────────────────────────────────────────────────────┘  │
│                                                                      │
│ ┌── Toolbar ──────────────────────────────────────────────────────┐  │
│ │ [Fit] [SVG] [PNG] │ Drop .json or [Choose File]                │  │
│ └─────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────┘
```

### 4.6 Variant Selector

The nav bar includes a variant dropdown:

```
LFE5U-12F
LFE5U-25F  ← default (most common dev board)
LFE5U-45F
LFE5U-85F
```

Changing the variant re-renders the chip grid. If a design is loaded and doesn't fit the new variant, show a warning.

---

## 5. Data Flow

```
Page load
    │
    ▼
Render empty chip (default: LFE5U-25F)
    │ User selects variant from dropdown → re-render chip
    │
    ▼
User drops .json file (or clicks "Load Example")
    │
    ▼
जेसनविश्लेषणम् (JSON Parser)
    │  - Extract cells, categorize (LUT/FF/IOB/EBR/DSP)
    │  - Parse NEXTPNR_BEL → (X, Y, BEL) placement
    │  - Build net graph (bit IDs → driver/sink pairs)
    │  - Auto-detect variant from max X/Y
    │
    ▼
नियोजनचित्रणम् (Design Overlay)
    │  - Light up used tiles on the chip grid
    │  - Draw cell symbols inside used tiles
    │  - Draw net wires (Manhattan routing)
    │  - Draw clock tree (dashed red)
    │
    ▼
Update info bar:
    │  - Design name (from JSON "creator" field)
    │  - Utilization: used/total for LUTs, FFs, EBR, DSP, IOBs
    │  - Net count, clock net names
    │
    ▼
Interactive:
    - Click tile → detail card (truth table, parameters, connections)
    - Click net → highlight full path
    - Zoom/pan to explore
    - Toggle layers
    - Export SVG/PNG
```

---

## 6. Key Differences from Current Viewer

| Aspect | Current Viewer | Full-Chip Viewer |
|--------|---------------|------------------|
| **Initial view** | Empty drop zone, no chip shown | Full ECP5 chip floorplan rendered |
| **Grid** | Dynamic — created from placed cells only | Static — full chip grid from chipdb |
| **Unused tiles** | Not shown | Shown as ghost/dim tiles |
| **Utilization** | Only counts: "LUTs 12" | Percentage: "LUTs 12/24000 (0.05%)" |
| **Variant** | Not known | Selectable (LFE5U-12/25/45/85F), auto-detected |
| **Context** | Cannot tell if design is small or large relative to chip | Immediately visible — small design = few lit tiles on a large chip |
| **EBR/DSP columns** | Placed wherever BEL says | Fixed column positions matching real chip layout |
| **I/O ring** | IOBs placed by BEL coordinates | Full perimeter shown, used IOBs highlighted |

---

## 7. Chip Database Source

### 7.1 Extracting from Project Trellis

Each ECP5 variant has a `tilegrid.json` in the Project Trellis database:

```
prjtrellis/database/ECP5/
├── LFE5U-12F/
│   └── tilegrid.json     ← tile name, type, row, col for every tile
├── LFE5U-25F/
│   └── tilegrid.json
├── LFE5U-45F/
│   └── tilegrid.json
└── LFE5U-85F/
    └── tilegrid.json
```

A one-time extraction script reads each `tilegrid.json` and produces a compact JS object listing:
- Grid dimensions (max row, max col)
- EBR column indices
- DSP column indices
- PLL/DCU positions
- Total resource counts

This avoids shipping the full tilegrid (~MBs) in the browser.

### 7.2 Fallback: Infer from BEL Coordinates

If the chip database is not available, the viewer can infer the grid from the loaded JSON:
- `maxX`, `maxY` from all `NEXTPNR_BEL` values → grid size
- Columns containing `BRAM0` BELs → EBR columns
- Columns containing `DSP0` BELs → DSP columns
- Rows/columns with `PIO` BELs → I/O perimeter

This is the **current behavior** and serves as the fallback.

---

## 8. Implementation Plan

### Phase 1 — Chip Database & Full-Chip Rendering ✅
- ✅ Create चिपदत्तांशकोषः with tile positions and types (`ecp5_chipdb.js`)
- ✅ Render full chip floorplan as SVG — I/O ring, PLC2 logic tiles with 4 slices (LUT4s, FFs, all muxes), switch matrices, dim routing tracks
- ✅ Add variant selector dropdown (currently LFE5U-12F/25F only)
- ✅ 13 toggleable layers: Chip Tiles, Grid, Switch, BRAM, DSP, LUT, FF, CIB, Wires, IOB, Nets, Clock Nets, Labels
- ✅ Zoom-dependent detail (LOD 0/1/2/3 via 4-level LOD thresholds at zoom ratios 2.2, 3.2, 4.5)
- ✅ **6-tier lazy rendering** (prompt #70): initial load creates only tile outlines (~1.1k elements); IOB deferred to idle callback; switch rects at LOD 1; grid tracks + switch internals at LOD 2; PLC2 coarse (LUT/FF rects) per-tile at LOD 1; PLC2 fine (pins/CIB/SW/wires) per-tile at LOD 3. Reduces initial DOM from ~228k to ~1.1k elements (200x improvement)
- ⬜ Grid dimensions are estimates, not extracted from Project Trellis `tilegrid.json`
- ⬜ EBR and DSP tile interiors not rendered yet (columns reserved but empty)
- ⬜ PLL tile interiors not rendered yet

### Phase 2 — Design Overlay (not started)
- ⬜ File drop zone and "Load Example" button
- ⬜ JSON parser (the old `जेसनविश्लेषणम्` from `src/bit_to_html/index.html` was removed; code is in git at commit `1938ee1`)
- ⬜ Map `NEXTPNR_BEL` to chip tile positions
- ⬜ Light up used tiles (change fill from ghost to bright)
- ⬜ Draw cell symbols inside used tiles
- ⬜ Draw nets
- ⬜ Auto-detect variant from BEL coordinates (function `प्रकारवैभवम्` exists in `ecp5_chipdb.js`)
- ⬜ Show utilization percentages in info bar

### Phase 3 — Heatmap & Analytics (not started)
- ⬜ Color tiles by utilization density (how full each PLC2 slice is)
- ⬜ Highlight critical path (longest net)
- ⬜ Show resource utilization histogram
- ⬜ Click on empty tile to see what could be placed there

---

## 9. Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| **Chip-first rendering** | The user wants to see the full FPGA on screen before any design is loaded — the chip IS the canvas, not a dynamically-sized grid |
| **Ghost tiles for unused** | Dim tiles show the chip shape and resource distribution without cluttering the view |
| **Pre-computed chip database** | Shipping full `tilegrid.json` is too large; extract only positions and types into a compact JS object |
| **Auto-detect variant** | Most users won't know/care to select the variant — detect from max BEL coordinates in the JSON |
| **Utilization in info bar** | "12/24000 LUTs (0.05%)" gives instant context that just "12 LUTs" does not |
| **Variant selector** | Let users switch variants to see the same design on a different chip size |
| **Two-phase rendering** | Chip floorplan is static (rendered once), design overlay is dynamic (re-rendered on each JSON load) |
| **6-tier lazy rendering** | Splitting ~228k potential elements across 6 creation tiers ensures sub-second initial paint (~1.1k elements) while progressively loading detail on zoom/viewport |

---

## 9A. 6-Tier Lazy Rendering Architecture (Prompt #70)

The viewer splits element creation into 6 tiers to minimise initial load time:

| Tier | Trigger | What is created | Elements | Key functions |
|------|---------|----------------|----------|---------------|
| **0** | Instant (DOMContentLoaded) | Tile outline rects only | ~1.1k | `पादवलयचित्रणम्` (main) |
| **1** | `requestIdleCallback` after first paint | IOB perimeter (PIC tiles, PIO pads, pins) | ~3.4k | `पादनिर्माणकर्ता` (closure) |
| **2** | LOD ≥ 1 (zoom ratio ≥ 2.2), once | External switch matrix rects + labels | ~2.7k | `स्विचरूपनिर्माणकर्ता` |
| **3** | LOD ≥ 2 (zoom ratio ≥ 3.2), once | Grid routing tracks (H+V) + switch internal detail (through-lines, diagonals, PIP dots) | ~4.7k | `अवसंरचनानिर्माणकर्ता` |
| **4** | LOD ≥ 1, per-tile in viewport | PLC2 coarse: LUT rects + labels, FF rects + labels (5 sub-groups per tile) | ~150/tile | `स्थूलनिर्माणकर्ता` |
| **5** | LOD ≥ 3 (zoom ratio ≥ 4.5), per-tile in viewport | PLC2 fine: pins, CIB blocks, SW blocks (F5-F8 mux tree), fabric wires, carry chains, control lanes | ~180/tile | `सूक्ष्मनिर्माणकर्ता` |

**LOD thresholds** (4 levels):
- LOD 0: zoom ratio < 2.2 (fit-to-screen overview)
- LOD 1: 2.2 ≤ ratio < 3.2 (medium detail — switch rects, PLC2 coarse)
- LOD 2: 3.2 ≤ ratio < 4.5 (routing tracks + switch internals)
- LOD 3: ratio ≥ 4.5 (full fine detail — pins, CIB, SW, wires)

**Viewport management** (`दृश्यफलकअद्यतनम्`):
- Tiers 0–3 are global (created once, never removed)
- Tiers 4–5 are per-tile: added when tile enters viewport at the required LOD, removed when tile leaves viewport or LOD drops below threshold
- `स्थूलितफलकाः` / `सूक्ष्मितफलकाः` Sets track which tiles have coarse/fine detail
- Shared geometry calculator `फलकज्यामिति` avoids duplication between Tier 4 and Tier 5

---

## 10. File Organization (Updated)

```
fpga/
├── ecp5/
│   ├── ecp5.html          ← ECP5 viewer page (header, toolbar, sidebar, canvas)
│   ├── ecp5.css           ← Viewer styles (303 lines: header, toolbar, sidebar, LOD rules)
│   ├── ecp5.js            ← Viewer JS engine (~1055 lines: chip renderer, LOD, zoom/pan, layers)
│   └── ecp5_chipdb.js     ← ECP5 chip database (tile grids for 4 variants, type/color lookups)
├── fpga_website/
│   └── index.html         ← Board selector page (links to ecp5/ecp5.html)
├── docs/
│   └── bit_to_html_gui/
│       ├── bit_to_html_gui_architecture.md   ← original viewer architecture (multi-board plan)
│       └── ecp5_viewer_architecture.md       ← THIS DOCUMENT (chip-first ECP5 viewer)
├── home_page/
│   ├── home_page.css      ← Landing page styles (glass-nav, hero, tool cards, animations)
│   ├── home_page.js       ← Landing page JS (IntersectionObserver, smooth scroll, nav shadow)
│   ├── fpga_animation.html ← Hero iframe: animated FPGA fabric
│   └── lut_animation.html  ← Standalone LUT4 animation (not linked yet)
├── index.html             ← Root landing page (pivotvlsi.in-styled, links to ECP5 viewer)
├── tests/
│   └── bit_to_html/
│       └── test_data/
│           └── sample_pnr.json  ← 39-cell nextpnr-ecp5 example (12 LUT4, 11 FF, 14 IO, 1 EBR, 1 DSP)
├── .claude/
│   └── launch.json        ← Dev server config (python -m http.server 8081)
├── AGENTS.md
└── CNAME                  ← fpga.pivotvlsi.in
```

**Note:** No test runner or test files exist yet. The test files listed in the original architecture doc (`जेसनविश्लेषक.test.js`, etc.) were planned but never created.

---

## 11. References

- Project Trellis documentation: https://prjtrellis.readthedocs.io/en/latest/
- Project Trellis tile types: https://prjtrellis.readthedocs.io/en/latest/architecture/tiles.html
- Project Trellis device database: https://github.com/YosysHQ/prjtrellis/tree/master/database/ECP5
- nextpnr-ecp5 source: https://github.com/YosysHQ/nextpnr
- ECP5 Family Data Sheet (DS1009): https://www.latticesemi.com/view_document?document_id=50461
