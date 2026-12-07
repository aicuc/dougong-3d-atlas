/**
 * Unified Pure-JS Data SDK for GuanGou (观构) 3D Ancient Timber & Dougong Atlas.
 * Zero DOM or WebGL dependencies — safe to import in Node.js, edge workers, CLI scripts, or browsers.
 */
import { CATEGORIES, CAI_FEN_GRADES, DOUGONG_COMPONENTS } from './dougong-parts.js';
import {
  ROOF_ITEMS,
  RIDGE_BEAST_ITEMS,
  MORTISE_TENON_ITEMS,
  LANDMARK_ITEMS,
  SONG_QING_GLOSSARY,
  FIELD_QA_PRESETS,
} from './roofs-joints-landmarks.js';
import {
  SUPPORTED_LANGS,
  UI_STRINGS,
  DOUGONG_QUICK_CHIPS,
  VARIANT_LABELS_EN,
  FIELD_QA_EN,
  QUICK_LAB_PRESETS,
  localizeItem,
  getVisualMetrics,
} from './i18n.js';

export {
  SUPPORTED_LANGS,
  UI_STRINGS,
  DOUGONG_QUICK_CHIPS,
  VARIANT_LABELS_EN,
  FIELD_QA_EN,
  QUICK_LAB_PRESETS,
  localizeItem,
  getVisualMetrics,
};

export const categories = CATEGORIES;
export const caiFenGrades = CAI_FEN_GRADES;
export const dougongParts = DOUGONG_COMPONENTS;
export const roofItems = ROOF_ITEMS;
export const ridgeBeasts = RIDGE_BEAST_ITEMS;
export const mortiseJoints = MORTISE_TENON_ITEMS;
export const landmarks = LANDMARK_ITEMS;
export const songQingGlossary = SONG_QING_GLOSSARY;
export const fieldQaPresets = FIELD_QA_PRESETS;

export const atlasItems = [
  ...DOUGONG_COMPONENTS,
  ...ROOF_ITEMS,
  ...RIDGE_BEAST_ITEMS,
  ...MORTISE_TENON_ITEMS,
  ...LANDMARK_ITEMS,
];

export const itemsById = Object.fromEntries(atlasItems.map((item) => [item.id, item]));

export const categoryById = Object.fromEntries(categories.map((cat) => [cat.id, cat]));

function normalizeText(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '');
}

/**
 * Look up a component, roof type, ridge beast, mortise-tenon joint, or landmark by ID or exact/partial name.
 * @param {string} idOrQuery
 */
export function getComponent(idOrQuery) {
  if (!idOrQuery) return null;
  const raw = String(idOrQuery).trim();
  if (itemsById[raw]) return itemsById[raw];
  const upper = raw.toUpperCase();
  if (itemsById[upper]) return itemsById[upper];

  const q = normalizeText(raw);
  if (!q) return null;

  return (
    atlasItems.find(
      (item) =>
        normalizeText(item.id) === q ||
        normalizeText(item.name) === q ||
        normalizeText(item.songTerm) === q ||
        normalizeText(item.qingTerm) === q
    ) ||
    atlasItems.find(
      (item) =>
        normalizeText(item.name).includes(q) ||
        normalizeText(item.songTerm).includes(q) ||
        normalizeText(item.qingTerm).includes(q) ||
        normalizeText(item.enName).includes(q)
    ) ||
    null
  );
}

/**
 * Rank an item against a normalized query (2 = primary title/term hit, 1 = deep mechanics/tip/Q&A hit, 0 = miss).
 */
export function matchAtlasItemRank(item, rawQuery) {
  const q = normalizeText(rawQuery);
  if (!q) return 2;

  const primaryFields = [item.id, item.name, item.enName, item.pinyin, item.songTerm, item.qingTerm, item.tierLabel];
  for (const field of primaryFields) {
    if (normalizeText(field).includes(q)) return 2;
  }

  if (Array.isArray(item.keywords)) {
    for (const kw of item.keywords) {
      const nkw = normalizeText(kw);
      if (nkw.includes(q) || (q.length >= 2 && q.includes(nkw))) return 2;
    }
  }

  // Natural-language reverse Q&A token matching (Chinese + English queries like "earthquake", "dovetail", "seesaw")
  const enLoc = localizeItem(item, 'en');
  const fullCorpus = normalizeText(
    [
      item.mechanicsRole,
      item.mortiseDetail,
      item.spottingTip,
      item.dynastyNote,
      item.caiFenSpec,
      enLoc?.mechanicsRole || '',
      enLoc?.spottingTip || '',
      ...(item.keywords || []),
    ].join(' ')
  );

  if (fullCorpus.includes(q)) return 1;

  // Tokenized fallback for colloquial questions
  const cleaned = q.replace(/[？?！!，,。、的了呢吗是什么怎么如何为什么区别和与在去]/g, ' ').trim();
  const tokens = cleaned.split(/\s+/).filter((t) => t.length >= 2);
  if (tokens.length > 0) {
    let hits = 0;
    const allText = normalizeText([item.name, item.songTerm, item.qingTerm, fullCorpus].join(' '));
    for (const tok of tokens) {
      if (allText.includes(tok)) hits += 1;
    }
    if (hits >= Math.ceil(tokens.length * 0.6)) return 1;
  }

  return 0;
}

/**
 * Search across all 48 components, roof types, ridge beasts, joints, and landmarks.
 * @param {string} [query='']
 * @param {{ category?: string, assembly?: string, favoritesSet?: Set<string> | null }} [options]
 */
export function searchAtlas(query = '', options = {}) {
  const { category = 'all', assembly = 'all', favoritesSet = null } = options;
  const trimmed = String(query || '').trim();

  const scored = [];
  for (const item of atlasItems) {
    if (category && category !== 'all' && item.category !== category) continue;
    if (assembly && assembly !== 'all' && item.assembly !== assembly) continue;
    if (favoritesSet && !favoritesSet.has(item.id)) continue;

    const rank = matchAtlasItemRank(item, trimmed);
    if (rank > 0) {
      scored.push({ item, rank });
    }
  }

  scored.sort((a, b) => b.rank - a.rank || a.item.buildOrder - b.item.buildOrder);
  return scored.map((entry) => entry.item);
}

/**
 * Find matching Song vs Qing terminology comparisons for a term or component ID.
 * @param {string} termOrId
 */
export function getSongQingMapping(termOrId) {
  const comp = getComponent(termOrId);
  if (comp) {
    return {
      id: comp.id,
      name: comp.name,
      songTerm: comp.songTerm,
      qingTerm: comp.qingTerm,
      caiFenSpec: comp.caiFenSpec,
      dynastyNote: comp.dynastyNote,
    };
  }
  const q = normalizeText(termOrId);
  if (!q) return null;
  const gloss = songQingGlossary.find(
    (g) => normalizeText(g.aspect).includes(q) || normalizeText(g.song).includes(q) || normalizeText(g.qing).includes(q)
  );
  return gloss || null;
}

/**
 * Return direct structural 3D items belonging to a specific 3D stage assembly ('dougong' | 'roof' | 'joint').
 * Excludes landmark presets unless includeLandmarks is true.
 */
export function getAssemblyItems(assemblyName = 'dougong', { includeLandmarks = false } = {}) {
  return atlasItems.filter(
    (item) => item.assembly === assemblyName && (includeLandmarks || item.category !== 'landmark')
  );
}

/**
 * Build a curated quiz question pool for the 3D stage.
 */
export function getQuizPool(assemblyName = 'all', lang = 'zh') {
  const pool = atlasItems.filter(
    (item) => item.category !== 'landmark' && (assemblyName === 'all' || item.assembly === assemblyName)
  );
  return pool.map((item) => {
    const loc = localizeItem(item, lang);
    return {
      id: item.id,
      name: lang === 'en' ? item.enName : item.name,
      assembly: item.assembly,
      subVariant: item.subVariant,
      prompt: buildQuizPrompt(item, lang),
      hint: loc.spottingTip,
    };
  });
}

function buildQuizPrompt(item, lang = 'zh') {
  if (lang === 'en') {
    const enPrompts = {
      'DG-LUDOU': 'Click the master load-bearing cap block at the base of the Dougong: [Cap Block / Ludou]!',
      'DG-XIAANG-1': 'Click the inclined Class-1 seesaw cantilever lever: [1st Slanted Lever / Xia\'ang]!',
      'DG-XIAANG-2': 'Click the upper parallel diagonal lever propping up 4m eaves: [2nd Xia\'ang]!',
      'DG-HUAGONG-1': 'Click the 1st longitudinal bow-shaped cantilever jutting out of Ludou: [1st Huagong]!',
      'DG-MANGONG': 'Click the widest eagle-wing horizontal spreader beam: [Mangong / Wangong]!',
      'DG-SHUATOU': 'Click the locust-head horizontal nose clamping above the Xia\'ang beaks: [Shuatou]!',
      'DG-LIAOYAN': 'Click the outermost round eave purlin & upturned flying rafters: [Liaoyantuan]!',
      'RB-CHIWEN': 'Click the giant dragon-fish finial swallowing the ends of the main ridge: [Chiwen]!',
      'RB-XIANREN': 'Click the vanguard figurine sealing the corner-tip iron bolt: [Immortal Riding Phoenix]!',
      'RB-XINGSHI': 'Click the 10th winged thunder-monkey unique to Forbidden City Taihedian: [Xingshi]!',
      'MT-YANWEI': 'Click the self-tightening flared trapezoidal tension tenon: [Dovetail / Yanweisun]!',
      'MT-ZONGJIAO': 'Click the 3-way 45° corner joint hiding all end-grain: [Zongjiao Miter]!',
      'MT-GUANJIAO': 'Click the seismic rocking column-foot stub tenon: [Guanjiaosun]!',
    };
    if (enPrompts[item.id]) return enPrompts[item.id];
    return `Locate and click [${item.enName}] (${item.name}) on the exploded 3D timber assembly!`;
  }
  const customPrompts = {
    'DG-LUDOU': '请点击整朵斗拱最底部的万钧受力总枢纽【栌斗（清称坐斗）】！',
    'DG-XIAANG-1': '请点击起斜向跷跷板杠杆挑檐作用的【第一层下昂】！',
    'DG-XIAANG-2': '请点击平行叠架于首昂之上、挑出四米深檐的【第二层下昂】！',
    'DG-HUAGONG-1': '请点击从栌斗十字口垂直向外捅出第一跳的【第一跳华栱（清称头翘）】！',
    'DG-NIDAO': '请点击紧贴柱头墙面左右横展、与华栱十字咬合的【泥道栱】！',
    'DG-MANGONG': '请点击斗拱中左右伸展最修长如大鹏展翅的横木【慢栱（清称万栱）】！',
    'DG-SHUATOU': '请点击位于下昂尖嘴正上方、前端雕成蚂蚱头压住昂身的【耍头】！',
    'DG-LINGGONG': '请点击站在悬挑最前线、直接承托替木与挑檐檩的【令栱（清称厢栱）】！',
    'DG-TIMU': '请点击垫在圆形屋檩正下方、替屋檩分担剪力的扁长垫木【替木】！',
    'DG-LIAOYAN': '请点击斗拱托举的最外圈圆形屋檩与飞檐瓦口【橑檐槫与飞椽】！',
    'DG-COL': '请点击带有柱头卷杀与侧脚生起、承接全殿荷载的【檐柱】！',
    'RB-CHIWEN': '请点击正脊两端张口吞脊、背插宝剑镇火防水的【正脊鸱吻】！',
    'RB-XIANREN': '请点击垂脊最前端领路、罩住角梁端头大铁钉的【骑凤仙人】！',
    'RB-XINGSHI': '请点击天下唯故宫太和殿独享的第十尊带翼防雷神兽【行什】！',
    'RB-XIEZHI': '请点击垂脊第八位、额生独角明辨忠奸的司法瑞兽【獬豸】！',
    'MT-YANWEI': '请点击前宽后窄呈梯形、水平越拉越紧的【燕尾榫】阳榫构件！',
    'MT-ZONGJIAO': '请点击三面45°格肩暗榫交汇、外表不见端纹的【粽角榫】构件！',
    'MT-GUANJIAO': '请点击柱根浮放于石础之上、实现大震摇摆隔震的【管脚榫】！',
  };
  if (customPrompts[item.id]) return customPrompts[item.id];
  return `请在 3D 木构模型中找出并点击【${item.name}】（宋称：${item.songTerm.split('（')[0]}）！`;
}
