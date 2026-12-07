import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  categories,
  caiFenGrades,
  dougongParts,
  roofItems,
  ridgeBeasts,
  mortiseJoints,
  landmarks,
  songQingGlossary,
  fieldQaPresets,
  atlasItems,
  itemsById,
  getComponent,
  searchAtlas,
  getSongQingMapping,
  getAssemblyItems,
  getQuizPool,
  UI_STRINGS,
  localizeItem,
  getVisualMetrics,
} from '../src/data/index.js';
import {
  buildDougongAssembly,
  buildRoofAssembly,
  buildJointAssembly,
  ROOF_VARIANTS,
  JOINT_VARIANTS,
  mountDougongAtlas,
  MATERIAL_MODES,
  ASSEMBLY_MODES,
  CAMERA_VIEWS,
  Dougong3DAtlasElement,
  registerDougongViewer,
  createTimberAudio,
} from '../src/lib/index.js';
import * as THREE from '../src/vendor/three.module.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('repository layout contains all required flagship project files', () => {
  for (const relPath of [
    'index.html',
    'package.json',
    'LICENSE',
    'README.md',
    'README.en.md',
    'CONTRIBUTING.md',
    'SECURITY.md',
    'CHANGELOG.md',
    '.nojekyll',
    '.gitignore',
    '.editorconfig',
    '.github/workflows/ci.yml',
    '.github/workflows/npm-publish.yml',
    '.github/PULL_REQUEST_TEMPLATE.md',
    '.github/ISSUE_TEMPLATE/add_component.md',
    '.github/ISSUE_TEMPLATE/bug_report.md',
    'assets/preview.svg',
    'assets/preview.png',
    'licenses/THREE-LICENSE.txt',
    'src/main.js',
    'src/styles/main.css',
    'src/vendor/three.module.js',
    'src/vendor/OrbitControls.js',
    'src/data/dougong-parts.js',
    'src/data/roofs-joints-landmarks.js',
    'src/data/i18n.js',
    'src/data/index.js',
    'src/scene/timber-assemblies.js',
    'src/scene/timber-audio.js',
    'src/scene/dougong-scene.js',
    'src/lib/dougong-viewer.js',
    'src/lib/index.js',
    'src/lib/index.d.ts',
    'data/dougong-atlas.json',
    'examples/embed-demo.html',
    'scripts/build-data.mjs',
    'scripts/check-integrity.mjs',
    'scripts/dev-server.mjs',
  ]) {
    assert.equal(fs.existsSync(path.join(ROOT_DIR, relPath)), true, `Expected ${relPath} to exist`);
  }
});

test('architectural dataset curates 48+ unique Song-Qing items across 5 categories', () => {
  assert.equal(categories.length, 5);
  assert.ok(atlasItems.length >= 42, `Expected at least 42 items, got ${atlasItems.length}`);
  assert.equal(atlasItems.length, 48);
  assert.equal(dougongParts.length, 16);
  assert.equal(roofItems.length, 7);
  assert.equal(ridgeBeasts.length, 12);
  assert.equal(mortiseJoints.length, 6);
  assert.equal(landmarks.length, 7);
  assert.ok(caiFenGrades.length >= 4);
  assert.ok(songQingGlossary.length >= 10);
  assert.ok(fieldQaPresets.length >= 8);

  const seenIds = new Set();
  for (const item of atlasItems) {
    assert.ok(item.id && item.name && item.enName && item.pinyin, `Missing identity fields on ${item.id}`);
    assert.equal(seenIds.has(item.id), false, `Duplicate item id ${item.id}`);
    seenIds.add(item.id);

    assert.ok(item.songTerm && item.qingTerm, `${item.id} must have Song and Qing terminology`);
    assert.ok(item.mechanicsRole.length > 15, `${item.id} must explain structural mechanics`);
    assert.ok(item.mortiseDetail.length > 10, `${item.id} must describe mortise-tenon detail`);
    assert.ok(item.spottingTip.length > 15, `${item.id} must include field spotting mnemonic`);

    assert.equal(Array.isArray(item.pos) && item.pos.length === 3, true, `${item.id}.pos must be [x,y,z]`);
    assert.equal(Array.isArray(item.explodeVec) && item.explodeVec.length === 3, true, `${item.id}.explodeVec must be [dx,dy,dz]`);
    for (const v of [...item.pos, ...item.explodeVec]) {
      assert.equal(Number.isFinite(v), true, `Non-finite vector value on ${item.id}`);
    }
  }
});

test('SDK lookup, Song-Qing terminology mapping, and colloquial Q&A search work accurately', () => {
  const ludou = getComponent('DG-LUDOU');
  assert.equal(ludou?.name, '栌斗');
  assert.ok(ludou?.qingTerm.includes('坐斗'));

  const byQingName = getComponent('十八斗');
  assert.equal(byQingName?.id, 'DG-JIAOHU');

  const mapping = getSongQingMapping('华栱');
  assert.ok(mapping);

  // Colloquial hot-search & tourist reverse queries
  for (const query of [
    '怎么分唐代和明清',
    '屋脊小动物',
    '不用铁钉怎么抗震',
    '什么是昂',
    '歇山顶和庑殿顶区别',
    '佛光寺',
    '应县木塔',
    '行什',
  ]) {
    const hits = searchAtlas(query);
    assert.ok(hits.length > 0, `Expected searchAtlas("${query}") to return matches`);
  }

  const roofOnly = getAssemblyItems('roof');
  assert.equal(roofOnly.length, 19); // 7 roof items + 12 ridge beasts
  const quizPool = getQuizPool('dougong');
  assert.equal(quizPool.length, 16);
});

test('data/dougong-atlas.json matches live SDK counts and item IDs', () => {
  const raw = fs.readFileSync(path.join(ROOT_DIR, 'data', 'dougong-atlas.json'), 'utf8');
  const json = JSON.parse(raw);
  assert.equal(json.name, 'guangou-dougong-3d-atlas');
  assert.equal(json.counts.totalItems, atlasItems.length);
  assert.equal(json.items.length, atlasItems.length);
  assert.deepEqual(
    json.items.map((i) => i.id),
    atlasItems.map((i) => i.id)
  );
});

test('Three.js procedural Dougong, 5 Roofs, and 6 Mortise-Tenon assemblies build valid 3D geometry', () => {
  // 1. Five-Puzuo Dougong Assembly
  const dg = buildDougongAssembly();
  assert.equal(dg.parts.length, 16);
  assert.ok(dg.loadCurves.length >= 4);
  for (const part of dg.parts) {
    assert.ok(itemsById[part.id], `Unknown partId ${part.id} in Dougong 3D assembly`);
    assert.ok(part.meshes.length > 0, `Part ${part.id} generated zero meshes`);
    const box = new THREE.Box3().setFromObject(part.group);
    assert.equal(box.isEmpty(), false, `Bounding box empty for ${part.id}`);
    assert.equal(Number.isFinite(box.min.x) && Number.isFinite(box.max.y), true);
  }

  // 2. All 5 Imperial Roof Hierarchy Variants + 12 Ridge Beasts
  assert.equal(ROOF_VARIANTS.length, 5);
  for (const rv of ROOF_VARIANTS) {
    const roofBundle = buildRoofAssembly(rv.id);
    assert.equal(roofBundle.variant, rv.id);
    // 1 Juzhe + 1 active roof + 1 Bofeng + 1 Chiwen + 11 Xianren/Beasts = 15 parts
    assert.equal(roofBundle.parts.length, 15);
    const box = new THREE.Box3().setFromObject(roofBundle.root);
    assert.equal(box.isEmpty(), false);
  }

  // 3. All 6 Classic Mortise-Tenon Interlock Variants
  assert.equal(JOINT_VARIANTS.length, 6);
  for (const jv of JOINT_VARIANTS) {
    const jointBundle = buildJointAssembly(jv.id);
    assert.equal(jointBundle.variant, jv.id);
    assert.ok(jointBundle.parts.length >= 2, `Joint ${jv.id} must have >=2 interlocking members`);
    const box = new THREE.Box3().setFromObject(jointBundle.root);
    assert.equal(box.isEmpty(), false);
  }
});

test('public library entry exports SSR-safe Web Component and scene constants', () => {
  assert.deepEqual(MATERIAL_MODES, ['timber', 'palace', 'ink-line', 'load-xray']);
  assert.deepEqual(ASSEMBLY_MODES, ['dougong', 'roof', 'joint']);
  assert.ok(CAMERA_VIEWS.includes('worm'));
  assert.equal(typeof mountDougongAtlas, 'function');
  assert.equal(typeof Dougong3DAtlasElement, 'function');
  assert.equal(registerDougongViewer('dougong-3d-atlas'), 'dougong-3d-atlas');
});

test('v1.2.0 bilingual EN/ZH i18n, visual metrics, seismic/snap-build UI, audio synth, and preview.png are valid', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  assert.equal(pkg.version, '1.2.0');

  const previewStat = fs.statSync(path.join(ROOT_DIR, 'assets', 'preview.png'));
  assert.ok(previewStat.size > 80000, `Expected assets/preview.png > 80KB, got ${previewStat.size}`);

  const html = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  assert.match(html, /property="og:image"\s+content="https:\/\/aicuc\.github\.io\/dougong-3d-atlas\/assets\/preview\.png"/);
  assert.match(html, /name="twitter:card"\s+content="summary_large_image"/);
  assert.match(html, /id="seismicSlider"/);
  assert.match(html, /id="roofLoadSlider"/);
  assert.match(html, /id="snapBuildToggleBtn"/);
  assert.match(html, /id="immersiveToggleBtn"/);

  // SSR-safe procedural Web Audio synthesizer check
  const audio = createTimberAudio();
  assert.equal(typeof audio.playMortiseSnap, 'function');
  assert.equal(typeof audio.setSeismicRumble, 'function');
  audio.playMortiseSnap(1.0);
  audio.setSeismicRumble(7.5);
  audio.setMuted(true);
  assert.equal(audio.isMuted(), true);
  audio.destroy();

  assert.ok(UI_STRINGS.zh && UI_STRINGS.en);
  for (const item of atlasItems) {
    const enItem = localizeItem(item, 'en');
    assert.ok(enItem.mechanicsRole.length > 20, `Missing English mechanicsRole on ${item.id}`);
    assert.ok(enItem.spottingTip.length > 20, `Missing English spottingTip on ${item.id}`);

    for (const lang of ['zh', 'en']) {
      const vm = getVisualMetrics(item, lang);
      assert.ok(vm && vm.takeaway.startsWith('⚡'), `Expected visual takeaway on ${item.id} (${lang})`);
      assert.equal(vm.chips.length, 3, `Expected 3 visual spec chips on ${item.id}`);
      assert.equal(vm.bars.length, 2, `Expected 2 dynasty mini-bars on ${item.id}`);
    }
  }

  for (const enQuery of ['earthquake', 'dovetail', 'seesaw', 'pagoda']) {
    const hits = searchAtlas(enQuery);
    assert.ok(hits.length > 0, `Expected English searchAtlas("${enQuery}") to find matches`);
  }

  const enQuiz = getQuizPool('dougong', 'en');
  assert.equal(enQuiz.length, 16);
  assert.match(enQuiz[0].prompt, /Click|Locate/);
});
