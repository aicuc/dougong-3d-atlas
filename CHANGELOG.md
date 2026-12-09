# Changelog

All notable changes to **GuanGou (`guangou-dougong-3d-atlas`)** are documented in this file.

## [Unreleased]

### Added
- **🔪 7th Mortise-Tenon Variant: Kanawa-tsugi Sickle Splice (金轮继ぎ 镰形对接)**: New splice joint for end-to-end beam lengthening — two stagger-cut *kama* shoulders interlock vertically to block shear slip-out, then a tapered hardwood side wedge (込栓) pre-compresses the splice into a continuous beam. Includes a procedural 3-member 3D assembly with explode offsets, bilingual ZH/EN dossier, and optional structured fields (`loadPath`, `restraint`, `historicExample`).
- Dataset grows to **49 items** (Mortise-Tenon joints 6 → 7); `data/dougong-atlas.json` regenerated.

### Changed
- `tests/atlas.test.mjs` now asserts 49 atlas items, 7 mortise-tenon joints, and 7 joint assemblies.

## [1.2.0] - 2026-12-07

### Added
- **🌋 3D Seismic Shake Table (`0.0 → 8.5M`)**: Interactive earthquake simulator vibrating the stone plinth while demonstrating floating `Guanjiao` column-foot rocking, tiered `Dougong` Coulomb friction slip, glowing stress-dissipation waves, procedural Web Audio ground rumble, and live **Rigid Nails vs. Dougong Damping** HUD telemetry.
- **⚖️ Roof Snow Load Seesaw Lever (`1.0x → 3.0x`)**: Scrubs eave load to elastically pivot the `Xia'ang` diagonal seesaw levers around their `Huagong` fulcrum while scaling golden force-transfer pulses and roof snow accumulation.
- **🧩 5-Stage Hands-On Snap-Build Joinery Game**: Explodes key structural tiers (`栌斗 → 华栱 → 交互斗 → 下昂 → 橑檐槫`) and lets users click floating pieces in bottom-up order to snap them into mortise slots with procedural Web Audio aged-nanmu knocks (`src/scene/timber-audio.js`).
- **⇄ Full-Stage Immersive Toggle & Low-Text Visual Specs**: Slashed default frontend prose density by >70%, replacing long stacked paragraphs with 1-line punchy takeaway badges, 3-tile visual spec metrics, Tang-Song vs. Ming-Qing proportion mini-bars, and a collapsible `<details>` scholarly drawer.

## [1.1.0] - 2026-12-07

### Added
- **Live Bilingual `中文 / EN` Toggle (`?lang=en` / `?lang=zh`)**: Instant internationalization across all UI chrome, 3D SVG callout pins, hover tooltips, quiz prompts, quick Q&A presets, and idiomatic English architectural mechanics & field-spotting notes for all 48 items (`src/data/i18n.js`).
- **URL Deep-Linking**: Support for `?lang=en|zh`, `?explode=0..100`, `?assembly=dougong|roof|joint`, `?component=...`, `?material=...`, and `?snow=true`.
- **2x Studio Museum Poster Exporter (`📸 导出古建海报 PNG`)**: Composites the live WebGL 3D stage with a Song Dynasty cinnabar chop seal, bilingual component header, Song vs Qing terminology, and field-spotting plaque into a 1920×1200 PNG download.
- **Zero-Code Contributor Wizard (`➕ 贡献构件 / Fork`)**: Interactive modal with *Kanawa-Tsugi* (Kigumi) and *Feiyun Pavilion* presets that live-generates validated JSON schemas, 1-click Copy, 1-click Fork & Edit on GitHub, and pre-populated GitHub Issues.
- **Global OSS Documentation & Templates**: Added `README.en.md`, `CONTRIBUTING.md`, `SECURITY.md`, `assets/preview.png` (2x Retina WebGL capture), OpenGraph/Twitter social cards, GitHub Issue/PR templates, and `npm-publish.yml` workflow.
- **Web Component `lang` Attribute**: `<dougong-3d-atlas lang="en">` now switches internal HUD controls and 3D callouts dynamically.

## [1.0.0] - 2026-12-07

### Added
- Initial release of **GuanGou (观构)** standalone Song-Lacquer Museum Web App and `<dougong-3d-atlas>` Web Component.
- Three procedural Three.js 3D timber assemblies:
  1. 16-part Tang–Song Five-Puzuo Double-Chao Double-Xia'ang Dougong Bracket Set
  2. 5 Imperial Roof Types (`Wudian`, `Xieshan`, `Xuanshan`, `Yingshan`, `Zanjian`) + `Juzhe` truss + `Chiwen` & 10 Ridge Beasts
  3. 6 Interlocking Mortise & Tenon Workbench Joints (`Yanwei`, `Zongjiao`, `Xieding`, `Baojian`, `Chuandai`, `Guanjiao`)
- Four shader/render modes (`timber`, `palace`, `ink-line`, `load-xray`), `❄️ 瑞雪落檐` 3D snowfall toggle, `0%–100%` Explode Slider, `▶ 逐层营造演示` step-by-step build player, and `🏯 营造大匠识构测验` 3D quiz.
- Curated 48-item Song *Yingzao Fashi* & Qing dataset (`data/dougong-atlas.json`) + zero-dependency Node.js dev server, integrity checker, and `node:test` suite.
