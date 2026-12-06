# Changelog

All notable changes to **GuanGou (`guangou-dougong-3d-atlas`)** are documented in this file.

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
