/**
 * Exports a deterministic structured JSON dataset (`data/dougong-atlas.json`)
 * combining 48 Song《营造法式》& Qing《工程做法则例》components, roof types,
 * ridge beasts, mortise-tenon joints, extant landmarks, Cai-Fen modular grades,
 * Song-Qing terminology mappings, and field Q&A presets.
 */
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
  localizeItem,
} from '../src/data/index.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_PATH = path.join(ROOT_DIR, 'data', 'dougong-atlas.json');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));

const payload = {
  schema: 'https://aicuc.github.io/dougong-3d-atlas/schema/v1',
  name: pkg.name,
  version: pkg.version,
  heritageNote:
    'Educational architectural heritage & structural visualization based on Li Jie’s Song Dynasty Yingzao Fashi (1103 AD) and Qing Gongcheng Zuofa Zeli (1734 AD). Not for structural engineering construction blueprints.',
  counts: {
    categories: categories.length,
    totalItems: atlasItems.length,
    dougongParts: dougongParts.length,
    roofItems: roofItems.length,
    ridgeBeasts: ridgeBeasts.length,
    mortiseJoints: mortiseJoints.length,
    landmarks: landmarks.length,
    songQingGlossary: songQingGlossary.length,
    fieldQaPresets: fieldQaPresets.length,
  },
  categories,
  caiFenGrades,
  songQingGlossary,
  fieldQaPresets,
  items: atlasItems.map((item) => {
    const enLoc = localizeItem(item, 'en');
    return {
      id: item.id,
      name: item.name,
      enName: item.enName,
      pinyin: item.pinyin,
      category: item.category,
      assembly: item.assembly,
      subVariant: item.subVariant,
      preferredMaterial: item.preferredMaterial || null,
      linkedPartId: item.linkedPartId || null,
      buildOrder: item.buildOrder,
      tierLabel: item.tierLabel,
      songTerm: item.songTerm,
      qingTerm: item.qingTerm,
      caiFenSpec: item.caiFenSpec,
      pos: item.pos,
      explodeVec: item.explodeVec,
      mechanicsRole: item.mechanicsRole,
      mortiseDetail: item.mortiseDetail,
      spottingTip: item.spottingTip,
      dynastyNote: item.dynastyNote,
      en: {
        tierLabel: enLoc.tierLabel,
        songTerm: enLoc.songTerm,
        qingTerm: enLoc.qingTerm,
        mechanicsRole: enLoc.mechanicsRole,
        spottingTip: enLoc.spottingTip,
      },
      keywords: item.keywords,
    };
  }),
};

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');

console.log(
  `Generated ${path.relative(ROOT_DIR, OUT_PATH)} (${payload.counts.totalItems} items across ${payload.counts.categories} architectural categories).`
);
