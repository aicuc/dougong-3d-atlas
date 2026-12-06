# Contributing to GuanGou (观构) · 参与开源贡献指南

Thank you for your interest in **GuanGou (`dougong-3d-atlas`)**! Whether you are a traditional woodworker (*Sunmao* / *Kigumi* / Timber Framing), an architectural historian, a Three.js shader artist, or a bilingual translator, we welcome your contributions!

感谢关注 **观构 (GuanGou)**！无论你是传统细木作/大木作匠人、古建爱好者、Three.js 开发者还是多语言译者，都非常欢迎提交 Issue 与 Pull Request！

---

## ⚡ 3 Ways to Contribute in Under 5 Minutes · 五分钟参与指南

### Track 1: Zero-Code Joinery / Landmark Contribution (无需写代码)
1. Open the live app and click **`➕ 贡献构件 / Add Joint`** in the top header.
2. Fill in the component / joint / historic temple fields (or click a preset like *Kanawa-Tsugi* or *Feiyun Pavilion*).
3. Click **`📝 一键提交 GitHub Issue`** (opens a pre-filled GitHub Issue with validated JSON) OR click **`🍴 Fork & 在线编辑数据`** to paste the JSON directly into `src/data/roofs-joints-landmarks.js`!

### Track 2: Add a New 3D Procedural Timber Joint (`r/woodworking` Favorite!)
Want to model a classic **Japanese Kigumi** joint (*Kanawa-Tsugi*, *Okkake-Daisen-Tsugi*, *Shihō-Kama-Tsugi*) or **European Timber Frame** joint (*Hammerbeam*, *Wedged Tusk Tenon*)?
1. Add your item metadata to `MORTISE_TENON_ITEMS` in `src/data/roofs-joints-landmarks.js` and English notes in `src/data/i18n.js`.
2. Add your variant entry to `JOINT_VARIANTS` and a procedural `ExtrudeGeometry` / `BoxGeometry` block inside `buildJointAssembly(variant)` in `src/scene/timber-assemblies.js` using `addJointMember(group, basePos, explodeVec, buildOrder, subLabel)`.
3. Run `npm run build:data && npm test` — our headless Three.js test suite automatically verifies your new joint's bounding boxes and schema!

### Track 3: Add Regional Dougong, Shader Modes, or Localization (`ja` / `ko` / `zh-TW` / `fr` / `de`)
- Extend `src/data/i18n.js` with Japanese (*組物 / 斗栱 / 木組み*) or Traditional Chinese architectural terminology.
- Contribute new Web Component framework wrappers in `examples/`.

---

## 🛠️ Zero-Dependency Local Workflow · 本地开发与校验命令

Requires Node.js `>= 20.0.0` (zero external `node_modules` needed!):

```bash
git clone https://github.com/aicuc/dougong-3d-atlas.git
cd dougong-3d-atlas

# 1. Start local dev server (http://127.0.0.1:4173/)
npm run dev

# 2. Rebuild deterministic JSON dataset (required whenever src/data/* changes!)
npm run build:data

# 3. Verify HTML links, importmaps, relative ESM imports, and JS syntax
npm run check

# 4. Run full dataset, i18n, and headless Three.js 3D geometry tests
npm test

# 5. Verify npm package tarball
npm pack --dry-run
```

---

## 📁 Architecture Map · 代码目录速查

| Path | Responsibility |
| --- | --- |
| `index.html`, `src/main.js`, `src/styles/main.css` | Standalone Song-Lacquer Museum Web App, EN/ZH toggle, Poster PNG exporter & Contributor Wizard |
| `src/scene/timber-assemblies.js` | Procedural Three.js 3D builders for 16-part Dougong, 5 Roofs + 12 Ridge Beasts, and 6 Mortise-Tenon Joints |
| `src/scene/dougong-scene.js` | Interactive WebGL stage engine (`mountDougongAtlas`), 4 render modes, snow particles, explode lines & quiz |
| `src/data/dougong-parts.js` & `roofs-joints-landmarks.js` | 48 curated Song *Yingzao Fashi* & Qing architectural items, glossary & field Q&A |
| `src/data/i18n.js` & `src/data/index.js` | Bilingual (`zh`/`en`) dictionary, search engine, and pure-JS SDK |
| `src/lib/dougong-viewer.js` & `index.d.ts` | Self-contained `<dougong-3d-atlas>` Web Component & TypeScript definitions |
| `data/dougong-atlas.json` | Generated standalone JSON dataset (`npm run build:data`) |
| `tests/atlas.test.mjs` | Automated `node:test` suite |
