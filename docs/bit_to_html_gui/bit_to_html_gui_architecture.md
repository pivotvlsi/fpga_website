# FPGA .json → Fabric Layout Viewer — Architecture Document

**Date:** 2026-12-24 (updated 2026-12-26)  
**Status:** Partially superseded — the ECP5 viewer was rebuilt as a standalone app in `ecp5/` (see `ecp5_viewer_architecture.md`). This document retains the original multi-board plan and shared-engine design, which may be revisited when adding other FPGA families.  
**Module:** fpga

---

## 1. User Prompts

1. > "If we load the FPGA .bit into an HTML page, it should create a GUI in HTML."
2. > "no, in lattice fpga, after pnr what is the output file?"
3. > "in opensource, is that .config/.asc/.fasm?"
4. > "ok, update the docs such that .json to visualise in html"
5. > "no, we need to visualise switch and LUTs"
6. > "I want only fabric layout to be viewed in html"
7. > "each should be shown in each layer as per innovus. we can enable/disable these"
8. > "Start Phase 1"
9. > "use pivotvlsi.in template for homepage, and show for one .json as example"
10. > "Start Phase 2"
11. > "Start Phase 3"
12. > "Start Phase 4"
13. > "create fpga_website in repo and push and commit"
14. > "create index.html in root to deploy from github.com"
15. > "make its template same as pivotvlsi.in"
16. > "create a home_page folder along with home_page.js and home_page.css like pivotvlsi.in"
17. > "why everything is in index.html itself? create seperate html for seperate fpga boards"
18. > "ECP5 only for now. Start with one ECP5 page, add more boards later"
19. > "is there only 4 ff in ecp5 fpga?" (wants realistic example)
20. > "Yes, larger example"
21. > "I want this visualisable. thats why we are doing this"
22. > "no, we need exact ecp5 gui, if we load json, those connections must be visualised"
23. > "first, create a arch doc. what I want is full ECP5 in screen. if we load json we should know which loaded and how loaded"
24. > "now proceed" (implement chip-first rendering)
25. > "update the home page as same as pivotvlsi.in"
26. > "for hero image, create a gif for fpga like embedded.pivotvlsi.in"
27. > "some other gifs similar to fpga?" → suggested ASIC Flow, RTL Synthesis, Timing Analysis, PCB Layout
28. > "FPGA LUT" — create LUT4 animated visualization
29. > "can u check the ECP5 gui currently?"
30. > "in PLC2 logic tiles, not showing the mux. show mux in top layer and all the muxes as well. it can overlap with bottom layer as well"
31. > "zoom into one PLC2 tile and check if all muxes are clear. also make wires in seperate layer. also wires layer selectable. connections also same as ECP5, dont simplify for visualisation"
32. > "understand this environment first"
33. > "Fix the docs — Correct the stale status, file layout and tests sections in both architecture docs"
34. > "within PLC, create CIB and SW instead of mux and make it clear visualisation. update the docs as well"
35. > "its loading slow. can u arrange an arch so that it loads faster?"

---

## 2. Overview

This system loads a post-PnR **`.json`** netlist (from `nextpnr --write` or Yosys `write_json`) in the browser and renders a **full-page FPGA fabric layout with Innovus-style layer visibility control**.

Each type of fabric element is rendered as a **separate layer** (SVG `<g>` group) that the user can **enable or disable** independently, just like metal/via/cell layers in Cadence Innovus. A compact layer panel floats at the edge of the canvas.

### Layers

| Layer Name | SVG Group | Contents | Default | Color |
|------------|-----------|----------|---------|-------|
| **LUT** | `<g id="स्तर-सारणी">` | LUT symbols with INIT labels | ON | Blue |
| **FF** | `<g id="स्तर-विलम्बक">` | Flip-flop symbols | ON | Green |
| **IOB** | `<g id="स्तर-पाद">` | I/O pad triangles at perimeter | ON | Orange |
| **Switch / SW** | `<g id="स्तर-स्विच">` | Crossbar symbols at tile intersections + intra-PLC2 SW blocks (F5/F6/F7/F8 switches) | ON | Cyan |
| **CIB** | `<g id="स्तर-सीआईबी">` | Common Interconnect Blocks inside PLC2 (DI mux, routes LUT↔FF, connects to global routing) | ON | Amber |
| **Nets** | `<g id="स्तर-जाल">` | Signal wires through fabric | ON | Multi-color |
| **Clock Nets** | `<g id="स्तर-घटिजाल">` | Clock net wires (separated from data nets) | ON | Red |
| **Labels** | `<g id="स्तर-नामपट्ट">` | Cell names, pin names, net names | OFF | White |
| **Grid** | `<g id="स्तर-जालिका">` | Tile grid lines / coordinate axes | ON | Light gray |
| **BRAM** | `<g id="स्तर-ब्राम">` | Block RAM tiles (larger blocks) | ON | Purple |
| **DSP** | `<g id="स्तर-डीएसपी">` | DSP/multiplier tiles | ON | Teal |

### Layout

```
┌──────────────────────────────────────────────────────────────┐
│ Browser Window                                                │
│                                                               │
│  ┌─────┐  ┌──────────────────────────────────────────────┐   │
│  │Layer │  │          SVG Fabric Layout (full page)       │   │
│  │Panel │  │                                              │   │
│  │      │  │  ▽IOB    ▽IOB    ▽IOB    ▽IOB    ▽IOB       │   │
│  │☑ LUT │  │                                              │   │
│  │☑ FF  │  │  ▷IOB  ┌──┐ ╋ ┌──┐ ╋ ┌──┐ ╋ ┌──┐  ◁IOB    │   │
│  │☑ IOB │  │        │LUT│   │LUT│   │LUT│   │LUT│         │   │
│  │☑ Swi │  │        └──┘ ╋ └──┘ ╋ └──┘ ╋ └──┘            │   │
│  │☑ Nets│  │                                              │   │
│  │☑ Clk │  │  ▷IOB  ┌──┐ ╋ ┌──┐ ╋ ┌──┐ ╋ ┌──┐  ◁IOB    │   │
│  │☐ Lbl │  │        │LUT│   │LUT│   │LUT│   │LUT│         │   │
│  │☑ Grid│  │        └──┘ ╋ └──┘ ╋ └──┘ ╋ └──┘            │   │
│  │☑ BRAM│  │                                              │   │
│  │☑ DSP │  │  △IOB    △IOB    △IOB    △IOB    △IOB       │   │
│  │      │  │                                              │   │
│  │[All] │  │  ╋ = Switch Matrix    ▷◁△▽ = IOB pads       │   │
│  │[None]│  └──────────────────────────────────────────────┘   │
│  └─────┘                                                      │
│  [Drop .json file here]                       [zoom] [pan]    │
└──────────────────────────────────────────────────────────────┘
```

---

## 3. Understanding of the `.json` Format

### 3.1 Lattice Open-Source PnR Flow

| Lattice Family | PnR Tool | Routed Netlist | Packer → Bitstream |
|----------------|----------|----------------|--------------------|
| **ECP5** | `nextpnr-ecp5` | **`.json`** (`--write`) | `ecppack` → `.bit` |
| **iCE40** | `nextpnr-ice40` | **`.json`** (`--write`) | `icepack` → `.bin` |
| **Nexus** | `nextpnr-nexus` | **`.json`** (`--write`) | `prjoxide pack` → `.bit` |

### 3.2 Key Fields Used for Fabric Layout

| JSON Field | What It Gives the Fabric Layout |
|------------|--------------------------------|
| `modules[top].cells` | Every LUT, FF, IOB — the tiles to draw |
| `cell.type` | Primitive type → symbol shape (LUT4 → trapezoid, FF → D-box, IO → triangle) |
| `cell.parameters.INIT` | LUT truth table content → drawn inside the LUT symbol |
| `cell.attributes.NEXTPNR_BEL` | Physical `(X, Y, BEL)` → where to place the symbol on the grid |
| `cell.connections` | Net IDs on each pin → wires to draw between tiles |
| `cell.port_directions` | Input vs output pins → wire direction arrows |
| `modules[top].netnames` | Human-readable net names → wire labels on hover |

### 3.3 What the Fabric Layout Does NOT Need

- `creator` / metadata → no summary panel
- `modules[top].ports` → ports are shown as IOB symbols on the grid, not in a table
- Any tabular or textual display — everything is spatial/visual

---

## 4. Architecture

### 4.1 High-Level Architecture

```
.json file
    │
    ▼
┌──────────┐     ┌──────────────┐     ┌─────────────────────────┐
│ फलकचयनक  │────▶│ जेसनविश्लेषक  │────▶│ तन्त्रचित्रक              │
│ (File     │     │ (JSON Parser)│     │ (Fabric Renderer)       │
│ Drop)     │     │              │     │                         │
└──────────┘     └──────────────┘     │  Each renderer → its own │
                                      │  SVG <g> layer:          │
                                      │                         │
                                      │  स्तर-सारणी   (LUT)      │
                                      │  स्तर-विलम्बक (FF)       │
                                      │  स्तर-पाद     (IOB)      │
                                      │  स्तर-स्विच   (Switch)   │
                                      │  स्तर-जाल     (Nets)     │
                                      │  स्तर-घटिजाल  (Clk Nets) │
                                      │  स्तर-नामपट्ट  (Labels)   │
                                      │  स्तर-जालिका  (Grid)     │
                                      │  स्तर-ब्राम   (BRAM)     │
                                      │  स्तर-डीएसपी  (DSP)      │
                                      └────────────┬────────────┘
                                                   │
                        ┌──────────────┐           │
                        │ स्तरनियन्त्रक  │           ▼
                        │ (Layer       │◀───▶ Full-page SVG
                        │  Controller) │     (zoom / pan / click)
                        │              │
                        │ Toggles      │
                        │ visibility   │
                        │ of each <g>  │
                        └──────────────┘
```

### 4.2 Components

#### 4.2.1 फलकचयनक (File Drop Zone)
- Full-page drag-and-drop overlay + a small file-picker button
- On drop: reads file as text, passes to parser
- Disappears once a file is loaded (fabric takes over the full page)

#### 4.2.2 जेसनविश्लेषक (JSON Parser)
- `JSON.parse()` → validate `modules` exists
- Extract all cells, categorize by type:
  - **सारणी (LUT):** types matching `LUT4`, `SB_LUT4`, `OXIDE_COMB`, etc. → extract `INIT`
  - **विलम्बक (FF):** types matching `TRELLIS_FF`, `SB_DFF`, `OXIDE_FF`, etc.
  - **पाद (IOB):** types matching `TRELLIS_IO`, `SB_IO`, `OXIDE_BUFIO`, etc.
- Parse `NEXTPNR_BEL` → `(x, y, bel)` for placement
- Build net adjacency: for each numeric bit ID, track which cell pins drive it and which sink it
- Infer switch matrix positions and active routes from net paths between placed cells
- Compute grid bounds `(maxX, maxY)` for the SVG viewBox

#### 4.2.3 तन्त्रचित्रक (Fabric Renderer)
Renders the entire fabric as a single SVG element filling the page. Five sub-renderers draw into it:

**सारणीचित्रक (LUT Symbol Renderer)**
```
     ┌────────────┐
I0 ──┤            │
I1 ──┤   LUT4     ├── O
I2 ──┤  INIT=6996 │
I3 ──┤            │
     └────────────┘
```
- Trapezoid or rectangle at the cell's `(x, y)` grid position
- Input pin stubs on the left, output on the right
- `INIT` value shown as small text inside
- On click: overlay pops up the full decoded truth table at that spot (not a side panel — a floating card anchored to the LUT)

**विलम्बकचित्रक (FF Symbol Renderer)**
```
     ┌───┐
D ───┤   ├── Q
     │ ▷ │
CLK ─┤   │
     └───┘
```
- Small D-flip-flop box drawn adjacent to its driving LUT (same tile)
- Triangle inside for clock edge

**पादचित्रक (IOB Symbol Renderer)**
```
  Input:  ▷──    (triangle pointing into chip)
  Output: ──▷    (triangle pointing out of chip)
  Bidir:  ◇──    (diamond)
```
- Placed along the perimeter of the grid at their `(x, y)` positions
- Pin name shown as a label

**स्विचचित्रक (Switch Matrix Renderer)**
```
        N
        │
   W ───╋─── E
        │
        S
```
- Drawn at every tile intersection on the grid
- Each switch matrix is a small crossbar symbol
- **Active crosspoints** (routes used by design nets) → filled colored dots
- **Inactive** → faint gray dots or omitted for clarity
- On click: floating card shows which nets pass through, with their directions

**तन्तुचित्रक (Wire/Net Renderer)**
- Draws colored SVG `<path>` elements for each net
- Path: source cell output pin → local switch matrix → through intermediate switch matrices → destination cell input pin
- Each net gets an auto-assigned color from a palette
- On click/hover on any wire segment: entire net path highlights, net name shown as floating label
- Multi-fanout: wires branch at switch matrix nodes

#### 4.2.4 स्तरनियन्त्रक (Layer Controller)
A floating panel (like Innovus layer visibility window) docked to the left edge of the canvas:

- **One row per layer:** colored swatch + label + checkbox
- **Toggle:** clicking the checkbox or the swatch sets `display: none` / `display: inline` on that layer's SVG `<g>` element
- **All On / All Off** buttons at the bottom
- **Solo mode:** Shift+click a layer → show only that layer, hide all others
- **Opacity slider** (per layer): adjusts the `<g>` element's `opacity` (0.0–1.0) so layers can be dimmed without fully hiding
- **Layer order** in the SVG determines draw order (back to front): Grid → Switch → BRAM → DSP → LUT → FF → IOB → Nets → Clock Nets → Labels
- The panel is draggable and collapsible (click header to minimize to a thin strip)

```
┌─── Layers ──────────┐
│ ■ Grid        ☑ ━━━ │   ← opacity slider
│ ■ Switch      ☑ ━━━ │
│ ■ BRAM        ☑ ━━━ │
│ ■ DSP         ☑ ━━━ │
│ ■ LUT         ☑ ━━━ │
│ ■ FF          ☑ ━━━ │
│ ■ IOB         ☑ ━━━ │
│ ■ Nets        ☑ ━━━ │
│ ■ Clock Nets  ☑ ━━━ │
│ ■ Labels      ☐ ━━━ │
│                      │
│  [All]  [None] [Solo]│
└──────────────────────┘
```

**Implementation:** Each layer's `<g>` has a consistent `id` (e.g., `स्तर-सारणी`). The controller reads the layer list from a config array and generates the panel HTML. Toggle actions are instant CSS changes — no re-rendering.

#### 4.2.5 Interaction (built into the SVG)
All interaction happens directly on the fabric canvas:

| Action | Result |
|--------|--------|
| **Scroll wheel** | Zoom in/out (SVG `viewBox` transform) |
| **Click + drag background** | Pan the fabric |
| **Click LUT** | Floating truth table card at that LUT's position |
| **Click Switch Matrix** | Floating crossbar detail card at that position |
| **Click / hover wire** | Highlight full net path, show net name |
| **Escape / click elsewhere** | Dismiss floating cards |
| **Double-click LUT** | Zoom-to-fit that tile |

---

## 5. Data Flow

```
.json file
    │
    ▼
JSON.parse() + validate
    │
    ▼
Cell extraction & categorization
    ├── LUTs with decoded INIT truth tables
    ├── FFs with clock/data/output nets
    └── IOBs with direction and pin name
    │
    ▼
Placement: NEXTPNR_BEL → (x, y) grid
    │
    ▼
Net graph: bit IDs → driver/sink cell+port pairs
    │
    ▼
Switch inference: net paths → active switch matrix crosspoints
    │
    ▼
SVG render: one <svg> filling the page, each element type in its own <g> layer
    ├── <g id="स्तर-जालिका">    Grid lines / axes               (toggleable)
    ├── <g id="स्तर-स्विच">     Switch matrix crossbars          (toggleable)
    ├── <g id="स्तर-ब्राम">     BRAM tiles                       (toggleable)
    ├── <g id="स्तर-डीएसपी">    DSP tiles                        (toggleable)
    ├── <g id="स्तर-सारणी">     LUT symbols                      (toggleable)
    ├── <g id="स्तर-विलम्बक">   FF symbols                       (toggleable)
    ├── <g id="स्तर-पाद">       IOB pad symbols                  (toggleable)
    ├── <g id="स्तर-जाल">       Data net wires                   (toggleable)
    ├── <g id="स्तर-घटिजाल">    Clock net wires                  (toggleable)
    └── <g id="स्तर-नामपट्ट">    Labels (cell/net/pin names)      (toggleable)
    │
    ▼
स्तरनियन्त्रक (Layer Controller) ← floating panel toggles <g> visibility
```

---

## 6. Key Data Structures

```
विश्लेषणफलम् (ParseResult) {
    
    सारणीकोष्ठिकाः (lutCells): [{
        नाम (name): string,
        प्रकार (type): string,              // 'LUT4', 'SB_LUT4', etc.
        आरम्भमूल्यम् (initValue): string,    // INIT hex, e.g. "0x6996"
        सत्यसारणी (truthTable): boolean[],   // decoded: index = input combo, value = output
        स्थानम् (placement): { क्ष: number, य: number, बेल: string },
        निवेशजालाः (inputNets): number[],
        निर्गमजालः (outputNet): number,
        विलम्बकः (attachedFF): string | null
    }],
    
    विलम्बकाः (ffCells): [{
        नाम (name): string,
        स्थानम् (placement): { क्ष, य, बेल },
        आँकडाजालः (dataNet): number,
        घटिजालः (clockNet): number,
        निर्गमजालः (outputNet): number
    }],
    
    पादकोष्ठिकाः (ioCells): [{
        नाम (name): string,
        दिशा (direction): 'input' | 'output' | 'inout',
        पादनाम (pinName): string,
        स्थानम् (placement): { क्ष, य, बेल },
        जालः (net): number
    }],
    
    जालानि (nets): [{
        सङ्ख्या (bitId): number,
        नाम (name): string,
        चालकः (driver): { कोष्ठिका: string, द्वारम्: string },
        ग्राहकाः (sinks): [{ कोष्ठिका: string, द्वारम्: string }],
        वर्णः (color): string              // auto-assigned from palette
    }],
    
    स्विचमातृकाः (switchMatrices): [{
        स्थानम् (position): { क्ष: number, य: number },
        सक्रियमार्गाः (activeRoutes): [{
            जालसङ्ख्या (netId): number,
            आगमः (from): 'N' | 'S' | 'E' | 'W' | 'LOCAL',
            गमनम् (to): 'N' | 'S' | 'E' | 'W' | 'LOCAL'
        }]
    }],
    
    जालसीमा (gridBounds): { अधिकतमक्ष: number, अधिकतमय: number }
}

स्तरविन्यासः (LayerConfig) = [{
    नाम (id): string,                // e.g. 'स्तर-सारणी'
    शीर्षकम् (label): string,         // English display label, e.g. 'LUT'
    वर्णः (color): string,            // swatch color, e.g. '#4A90D9'
    दृश्यम् (visible): boolean,       // default ON/OFF
    अपारदर्शिता (opacity): number,    // 0.0–1.0, default 1.0
    क्रमः (zOrder): number            // draw order (lower = further back)
}]
```

### 6.1 LUT INIT Decoding

The `INIT` parameter is a bitmask. For a LUT4, it is 16 bits:

```
Bit index = I3·8 + I2·4 + I1·2 + I0
Output    = (INIT >> index) & 1

Example: INIT = 0x6996
  0000 → 0    0100 → 1    1000 → 1    1100 → 0
  0001 → 1    0101 → 0    1001 → 0    1101 → 1
  0010 → 1    0110 → 0    1010 → 0    1110 → 1
  0011 → 0    0111 → 1    1011 → 1    1111 → 0
  
  → XOR of all 4 inputs
```

The decoded `truthTable` is stored as a flat `boolean[]` of length `2^N` where index = input combination.

### 6.2 Switch Matrix Inference

`nextpnr --write` JSON does not list switch states. The fabric layout infers them:

1. For each net, get driver `(x₁, y₁)` and each sink `(x₂, y₂)`
2. Route Manhattan: horizontal first, then vertical (or shortest path)
3. At each tile boundary crossed, place an active crosspoint in the switch matrix at that intersection
4. Direction pair: relative position determines `from`/`to` (e.g., cell at `(2,3)` driving cell at `(5,3)` → switches at `(3,3)` and `(4,3)` with `W→E` active)

---

## 7. Technology Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Rendering | SVG (inline in HTML) | Scalable, clickable elements, CSS-styleable, no library needed |
| Parsing | Native `JSON.parse()` | Zero dependencies |
| Interaction | SVG mouse events + `viewBox` transforms | Built-in zoom/pan without a library |
| Styling | External CSS (`viewer.css`) | Shared across board pages |

**Multi-file, per-board architecture.** The viewer engine (JS + CSS) is shared across boards. Each FPGA board gets its own HTML page with board-specific example data. A board selector page serves as the entry point. No build step, no dependencies.

---

## 8. Phased Implementation Plan

### Phase 1 — Layered Fabric Grid
- File drop zone → parse `.json` → extract LUTs, FFs, IOBs, BRAMs, DSPs with `(x, y)` placement
- Render each element type into its own SVG `<g>` layer
- Layer panel with checkbox + opacity slider per layer
- Grid layer as background tile coordinates
- Zoom/pan via scroll wheel and drag

### Phase 2 — Switch Matrices & Net Wires (as layers)
- Infer switch matrix positions → render into `स्तर-स्विच` layer
- Draw data net wires into `स्तर-जाल` layer
- Separate clock nets into `स्तर-घटिजाल` layer (detected by net name or clock-cell connectivity)
- Labels layer (`स्तर-नामपट्ट`) for cell/net/pin names, default OFF

### Phase 3 — Click Interaction
- Click LUT → floating truth table card
- Click switch → floating crossbar detail card
- Click/hover wire → highlight full net path
- Escape to dismiss
- Solo mode: Shift+click a layer to isolate it

### Phase 4 — Polish
- Auto-assign distinct net colors from palette
- Collapsible/draggable layer panel
- Double-click to zoom-to-fit a tile
- Export visible layers as SVG/PNG
- Keyboard shortcuts: `1`–`0` toggle layers by position

---

## 9. File Organization

```
fpga/
├── index.html                                  ← root landing page (pivotvlsi.in-styled)
├── home_page/
│   ├── home_page.css                           ← landing page styles (glass-nav, hero, tool cards)
│   ├── home_page.js                            ← landing page JS (IntersectionObserver, smooth scroll)
│   ├── fpga_animation.html                     ← hero iframe: animated FPGA fabric
│   └── lut_animation.html                      ← standalone LUT4 animation (not linked yet)
├── ecp5/                                       ← ⚡ ECP5 viewer (rebuilt as standalone, see ecp5_viewer_architecture.md)
│   ├── ecp5.html                               ← viewer page (header, toolbar, sidebar, canvas)
│   ├── ecp5.css                                ← viewer styles (LOD rules, layer panel, toolbar)
│   ├── ecp5.js                                 ← viewer JS engine (~1055 lines)
│   └── ecp5_chipdb.js                          ← chip database (4 variants, tile type/color lookups)
├── fpga_website/
│   └── index.html                              ← board selector page (links to ecp5/ecp5.html)
├── docs/
│   └── bit_to_html_gui/
│       ├── bit_to_html_gui_architecture.md     ← this document (original multi-board plan)
│       └── ecp5_viewer_architecture.md         ← ECP5 chip-first viewer architecture
├── tests/
│   └── bit_to_html/
│       └── test_data/
│           └── sample_pnr.json                 ← 39-cell nextpnr-ecp5 example
├── .claude/
│   └── launch.json                             ← dev server config
├── AGENTS.md
└── CNAME
```

> **Note:** The shared `viewer.js`/`viewer.css` files described in §9.1 were never created. The ECP5 viewer was instead built as a self-contained app in `ecp5/`. The planned test files (`जेसनविश्लेषक.test.js`, `स्विचनिर्माता.test.js`, `तन्त्रचित्रक.test.js`) do not exist yet — no test runner has been set up.

### 9.1 Multi-Board Architecture (planned, not yet implemented)

The original plan was to split the viewer into a **shared engine** and **per-board pages**. In practice, the ECP5 viewer was built as a standalone app in `ecp5/` with its own `ecp5.js`, `ecp5.css`, and `ecp5_chipdb.js`. When adding a second FPGA family, the shared parts can be extracted from `ecp5.js` into a common `viewer.js`.

**To add a new board** (e.g., iCE40):
1. Extract shared rendering/zoom/layer code from `ecp5.js` into `fpga_website/viewer.js`
2. Create `ice40/` with board-specific chipdb and page
3. Add a board card in `fpga_website/index.html` linking to it

The Devanagari naming convention applies to all JavaScript functions, classes, and variables. English is used for all user-facing UI text.

---

## 10. Test Strategy

| Test | Description |
|------|-------------|
| JSON parsing | Accept valid `nextpnr`/Yosys `.json`; reject invalid files with English error |
| LUT INIT decode | `0x6996` → 16-entry truth table matching 4-input XOR |
| LUT4 vs LUT6 | Correctly size truth table from INIT parameter width |
| BEL placement | Parse `X12/Y8/SLICEA` → `(12, 8, "SLICEA")` |
| Grid bounds | `maxX` and `maxY` match the outermost placed cell |
| SVG LUT symbol | Correct position, input/output pins, INIT label |
| SVG FF symbol | Drawn adjacent to driving LUT in same tile |
| SVG IOB symbol | Triangle at perimeter, correct direction |
| Switch inference | Cells at `(2,3)` and `(5,3)` → switches at `(3,3)`, `(4,3)` with `W→E` |
| Net wires | Path from driver through switches to all sinks is continuous |
| Multi-fanout | Net with 3 sinks branches at correct switch boxes |
| Click LUT | Floating card shows decoded truth table |
| Click wire | Entire net path highlights |
| Zoom/pan | `viewBox` updates correctly on scroll and drag |
| Layer toggle | Unchecking LUT layer hides all LUT symbols, re-checking restores them |
| Layer opacity | Setting LUT layer to 0.5 applies `opacity: 0.5` to `<g id="स्तर-सारणी">` |
| All On / All Off | All layers visible / all hidden respectively |
| Solo mode | Shift+click LUT → only LUT layer visible, others hidden |
| Clock net separation | Clock nets appear in `स्तर-घटिजाल`, data nets in `स्तर-जाल` |
| Layer draw order | Grid renders behind switches behind cells behind wires behind labels |
| Large design | 1000+ LUT fabric renders within 2 seconds |
| Corrupt file | English error overlay, file drop zone re-appears |

---

## 11. Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| **Full-page fabric layout only** | The user wants to see the chip as a spatial diagram, not data in tables. The fabric IS the UI |
| **Innovus-style layer panel** | Each element type (LUT, FF, IOB, switches, nets, clocks, labels, grid, BRAM, DSP) is a separate toggleable SVG `<g>` layer with checkbox + opacity slider, like Innovus layer visibility. Users can isolate what they care about |
| **Layers via CSS `display`/`opacity`** | Toggling a layer is a single CSS property change on a `<g>` — no re-render, instant, works on thousands of elements |
| **Clock nets as a separate layer** | Clock trees are visually distinct from data nets; having them on their own layer lets the user hide data-net clutter and see only the clock distribution, or vice versa |
| **Multi-file per-board** | Originally planned as shared `viewer.js`/`viewer.css` with per-board HTML pages. In practice the ECP5 viewer was built standalone in `ecp5/`; shared code can be extracted when a second board is added |
| **SVG, not Canvas** | Each LUT/switch/wire is a DOM element → clickable, hoverable, styleable without hit-testing code |
| **Floating cards, not side panels** | Information appears at the clicked element's position, keeping the fabric layout as the only view |
| **Infer switch routes from net connectivity** | `nextpnr` JSON has placement and nets but not explicit switch states; Manhattan inference is a reasonable visual approximation |
| **Devanagari variable/function/class names** | Per project convention (`AGENTS.md`) |
| **English UI text** | Per project convention (`AGENTS.md`) |
| **Post-PnR `.json` input** | Self-describing, cross-family (ECP5/iCE40/Nexus), no reverse-engineering DB needed |

---

## 12. References

- `nextpnr` documentation (`--write` JSON output): https://github.com/YosysHQ/nextpnr
- Yosys JSON Netlist Format (`write_json`): https://yosyshq.readthedocs.io/projects/yosys/en/latest/cmd/write_json.html
- Project Trellis (ECP5): https://github.com/YosysHQ/prjtrellis
- Project IceStorm (iCE40): https://github.com/YosysHQ/icestorm
- Project Oxide (Nexus): https://github.com/gatecat/prjoxide
- FPGA island-style architecture (switch matrix / CLB / IOB topology): Betz, Rose & Marquardt, "Architecture and CAD for Deep-Submicron FPGAs"
