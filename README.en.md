<div align="center">

# GuanGou (观构) — Interactive 3D Ancient Timber, Dougong Bracket & Mortise-Tenon Exploded Atlas

[**🇺🇸 English**](./README.en.md) · [**🇨🇳 简体中文**](./README.md) · [**🌐 Launch 3D English Live Demo**](https://aicuc.github.io/dougong-3d-atlas/?lang=en&explode=45) · [**🧩 Web Component Demo**](https://aicuc.github.io/dougong-3d-atlas/examples/embed-demo.html)

[![Live Demo](https://img.shields.io/badge/🌐_Live_3D_Atlas-English_Mode-c83e2b?style=for-the-badge)](https://aicuc.github.io/dougong-3d-atlas/?lang=en&explode=45)
[![GitHub Stars](https://img.shields.io/github/stars/aicuc/dougong-3d-atlas?style=for-the-badge&logo=github&color=dfb160)](https://github.com/aicuc/dougong-3d-atlas/stargazers)
[![Web Component](https://img.shields.io/badge/Web_Component-%3Cdougong--3d--atlas%3E-6ca89a?style=for-the-badge&logo=threedotjs&logoColor=white)](./examples/embed-demo.html)
[![CI](https://img.shields.io/github/actions/workflow/status/aicuc/dougong-3d-atlas/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/aicuc/dougong-3d-atlas/actions/workflows/ci.yml)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-2d7d6f?style=for-the-badge)](./package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-f3ead8?style=for-the-badge)](./LICENSE)

*How did 1,000-year-old Chinese timber halls cantilever 4-meter tile eaves and survive Magnitude 8 earthquakes without a single iron nail or drop of glue?*  
**GuanGou** is a zero-runtime-dependency **Three.js WebGL interactive exploded atlas & `<dougong-3d-atlas>` Web Component** modeling the structural joinery of the 1103 AD Song Dynasty manual *Yingzao Fashi* (《营造法式》).

</div>

---

## 📸 Live 3D WebGL Stage Preview

![GuanGou 3D Ancient Timber, Dougong Bracket & Mortise-Tenon Exploded Atlas](./assets/preview.png)

> **Try it right in your browser (no install, 60fps WebGL)**:  
> 👉 **[Open Interactive 3D Atlas in English (`?lang=en&explode=45`)](https://aicuc.github.io/dougong-3d-atlas/?lang=en&explode=45)**

---

## 🪵 What Can You Explore & Disassemble?

### 1. Three Switchable Procedural 3D Timber Assemblies (`src/scene/timber-assemblies.js`)
1. **Tang–Song Five-Puzuo Dougong Bracket Set (`dougong` — 16 Interlocking Parts)**
   - Disassemble a complete column-top cantilever cluster from the **Entasis Column (`Yanzhu`)** and **Concave-Bellied Cap Block (`Ludou`)** through orthogonal **Bow-Shaped Cantilever Arms (`Huagong`, `Nidaogong`, `Mangong`)**, **Cross-Slotted Bearing Blocks (`Jiaohudou`)**, **Twin Inclined Seesaw Levers (`Xia'ang`)** pinned under an interior counterweight tie-beam, **Locust-Head Nose (`Shuatou`)**, up to the **Eave Purlin & Upturned Flying Rafters (`Liaoyantuan`)**.
2. **Imperial Roof Hierarchy & 10 Glazed Ridge Beasts (`roof` — 5 Switchable Roofs)**
   - Compare **Double-Eave Hip (`Wudian`)**, **Nine-Ridge Hip-and-Gable (`Xieshan`)**, **Overhanging Gable (`Xuanshan`)**, **Flush Fireproof Gable (`Yingshan`)**, and **Pyramidal Pavilion (`Zanjian`)** roofs.
   - Slide the **Explode Slider** to lift the tiled shell off the **Song `Juzhe` concave timber truss**, inspect **Dragon-Fish `Chiwen` finials**, and click all **10 Imperial Corner Ridge Beasts** (which secretly function as waterproof caps sealing the iron pins that hold corner tiles against wind uplift!).
3. **Classic Mortise & Tenon Joinery Workbench (`joint` — 6 Precision Joints)**
   - Slide male tenons cleanly out of and back into female mortises:
     - **Flared Dovetail (`Yanweisun`)** — self-tightening perimeter column-ring tension lock
     - **Three-Way Miter (`Zongjiaosun`)** — X·Y·Z corner meeting along twin 45° shoulders with zero exposed end-grain
     - **Wedged Hooked Scarf (`Xiedingsun`)** — splices two logs into a continuous tension beam with a single tapered hardwood key
     - **Curved Shoulder Clasp (`Baojiansun`)** — scribes rectangular rails seamlessly onto round columns
     - **Sliding Dovetail Batten (`Chuandaisun`)** — keeps wide plank doors flat while allowing 3–5% seasonal wood movement
     - **Seismic Rocking Column Foot (`Guanjiaosun`)** — unbolted stub tenon on a carved lotus stone plinth demonstrating passive earthquake rocking isolation!

### 2. Four Architectural Render Modes + Palace Snowfall
- **Nanmu Timber (`timber`)** — Procedural golden Phoebe zhennan wood grain + Forbidden City cinnabar columns
- **Palace Glaze (`palace`)** — Imperial red lacquer, emerald beam accents, and specular yellow glazed roof tiles
- **Song Ink Scroll (`ink-line`)** — Transforms the live 3D stage into an 1103 AD *Yingzao Fashi* woodblock parchment blueprint with `EdgesGeometry` ink contours and cinnabar seal highlights
- **Seismic Load X-Ray (`load-xray`)** — Ghosted translucent timber revealing internal mortise sockets + **animated golden force-transfer streams** flowing from purlins through levers into the column plinth
- **❄️ Palace Snowfall Toggle** — 3D falling snow particle system, frost rim-lighting, and roof snow blankets

### 3. Hands-On Physics & Joinery Sandbox (New in v1.2.0!)
- **🌋 3D Seismic Shake Table (`Calm → M8.5 Quake`)** — Vibrates the stone foundation with multi-harmonic P/S seismic waves; watch floating `Guanjiao` column feet rock without snapping while interlocking `Dougong` blocks dissipate >80% of energy in glowing friction waves (with procedural Web Audio rumble & live Rigid-Nail vs. Dougong Damping telemetry)
- **⚖️ Roof Snow-Load Seesaw Lever (`1.0x → 3.0x`)** — Scrub eave weight to watch the inclined `Xia'ang` seesaw lever deflect elastically around its `Huagong` fulcrum while thickening golden force-transfer streams
- **🧩 5-Stage Hands-On Snap-Build Game** — Click floating timber tiers (`Ludou → Huagong → Jiaohudou → Xia'ang → Eave Purlin`) in bottom-up structural sequence to snap each piece home with a procedural hardwood mortise knock!
- **⇄ Full-Stage Immersive Mode & Visual Spec Chips** — Zero prose walls: visual parameter tiles, Tang-Song vs. Ming-Qing scale bars, **0%–100% Explode Slider**, **`▶ Auto-Build`**, **🏯 3D Quiz**, **📸 2x Poster PNG Exporter**, and **➕ Zero-Code Contributor Wizard**

---

## 🍴 Why Fork This Repo? (Add Kigumi or Timber Framing in 5 Minutes!)

Everything in `dougong-3d-atlas` is written in **clean, readable Vanilla ES Modules + procedural Three.js `BufferGeometry` / `ExtrudeGeometry`** with **zero build step and zero npm dependencies**:

- **Woodworkers**: Add Japanese *Kigumi* scarf joints (*Kanawa-Tsugi*, *Okkake-Daisen-Tsugi*) or European *Hammerbeam* / *Tusk Tenon* joints inside `buildJointAssembly()` in ~25 lines of JS.
- **Architectural Historians**: Add extant Tang, Song, Liao, Jin, or Japanese Asuka/Nara temples (like Hōryū-ji or Tōdai-ji) to `src/data/roofs-joints-landmarks.js`—or use the in-app **`➕ Add Joint / Fork`** wizard without writing code!
- **Educators & Museum Curators**: Drop `<dougong-3d-atlas>` into any courseware, blog post, or digital exhibition.

See **[CONTRIBUTING.md](./CONTRIBUTING.md)** for a 5-minute walkthrough.

---

## 📦 Embed `<dougong-3d-atlas>` Web Component or Data SDK

```bash
npm install github:aicuc/dougong-3d-atlas
```

### Drop-in Custom Element (HTML, React, Vue, Svelte, Astro, Next.js)

```html
<script type="module">
  import 'guangou-dougong-3d-atlas/viewer';
</script>

<dougong-3d-atlas
  assembly="dougong"
  component="DG-XIAANG-1"
  material="ink-line"
  explode="0.45"
  lang="en"
  controls="true"
  style="width: 100%; height: 640px;"
></dougong-3d-atlas>
```

### Pure-JS Architectural Dataset SDK (Zero DOM / WebGL Required)

```js
import { getComponent, searchAtlas, localizeItem } from 'guangou-dougong-3d-atlas/data';

const lever = localizeItem(getComponent('DG-XIAANG-1'), 'en');
console.log(lever.enName);        // "Lower Slanted Lever (1st Xia'ang)"
console.log(lever.mechanicsRole); // Inclined Class-1 seesaw lever mechanics...
console.log(searchAtlas('earthquake').map((i) => i.enName));
```

---

## 🚀 Zero-Setup Local Development

Requires only Node.js `>= 20` (uses built-in `node:http` and `node:test`, zero `npm install` wait time):

```bash
git clone https://github.com/aicuc/dougong-3d-atlas.git
cd dougong-3d-atlas

npm run dev          # Starts local server at http://127.0.0.1:4173/?lang=en
npm run build:data   # Regenerates deterministic data/dougong-atlas.json
npm run check        # Verifies HTML links, importmaps, relative ESM imports & syntax
npm test             # Runs headless Three.js 3D geometry & dataset test suite
```

---

## 🌌 Open Interactive 3D & Visual Atlas Ecosystem

Explore our sibling zero-dependency interactive open-source atlases:

| Project | Domain & Focus | Live Demo | GitHub Repository |
| --- | --- | --- | --- |
| **GuanGou (观构)** | 🏯 **3D Ancient Timber, Dougong Brackets, Mortise-Tenon Joinery & Imperial Roofs** | [Live Demo](https://aicuc.github.io/dougong-3d-atlas/?lang=en) | [aicuc/dougong-3d-atlas](https://github.com/aicuc/dougong-3d-atlas) |
| **GuanXue (观穴)** | 🪡 **3D Oriental Human Meridians, 361 Acupoints & Proportional Bone-Ruler Atlas** | [Live Demo](https://aicuc.github.io/3d-acupoint-atlas/) | [aicuc/3d-acupoint-atlas](https://github.com/aicuc/3d-acupoint-atlas) |
| **PoMen (破门)** | 🚗 **EV Power-Loss Mechanical Emergency Door Releases & Rescue Guide** | [Live Demo](https://aicuc.github.io/ev-escape-atlas/) | [aicuc/ev-escape-atlas](https://github.com/aicuc/ev-escape-atlas) |
| **TouBi (透壁)** | 🏠 **3D Residential In-Wall Plumbing, Wiring, Studs & Safe-Drilling X-Ray Lab** | [Live Demo](https://aicuc.github.io/home-xray-lab/) | [aicuc/home-xray-lab](https://github.com/aicuc/home-xray-lab) |
| **BianYao (辨药)** | 💊 **OTC Cold/Flu Duplicate Active-Ingredient Overdose & Interaction Radar** | [Live Demo](https://aicuc.github.io/otc-conflict-radar/) | [aicuc/otc-conflict-radar](https://github.com/aicuc/otc-conflict-radar) |

---

## 📄 License & Heritage Attribution

Released under the **[MIT License](./LICENSE)** (with bundled Three.js under [MIT](./licenses/THREE-LICENSE.txt)). Architectural proportions and terminology reference Li Jie’s *Yingzao Fashi* (1103 AD) and Liang Sicheng’s *A Pictorial History of Chinese Architecture* for educational visualization.

If you enjoy wood joinery, traditional architecture, or zero-dependency Three.js craftsmanship, please consider giving the repo a **⭐ Star**!
