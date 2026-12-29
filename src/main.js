/**
 * Main Standalone Interactive Controller for GuanGou (观构) v1.2.0.
 * Low-text, high-interactivity edition:
 * - 3D Seismic Shake Table (`0.0 -> 8.5M`) with Rigid-Nail vs Dougong Damping telemetry
 * - Roof Snow Load Seesaw Lever (`1.0x -> 3.0x`)
 * - 5-Stage Hands-On Snap-Build Joinery Game + Procedural Hardwood Web Audio
 * - Expandable Full-Stage Toggle (`⇄ 收起侧栏`) + Visual Spec Chips & Dynasty Mini-Bars
 */
import {
  categories,
  categoryById,
  atlasItems,
  landmarks,
  caiFenGrades,
  songQingGlossary,
  searchAtlas,
  getQuizPool,
  UI_STRINGS,
  DOUGONG_QUICK_CHIPS,
  VARIANT_LABELS_EN,
  QUICK_LAB_PRESETS,
  localizeItem,
  getVisualMetrics,
} from './data/index.js';
import {
  mountDougongAtlas,
  ASSEMBLY_MODES,
  MATERIAL_MODES,
  ROOF_VARIANTS,
  JOINT_VARIANTS,
} from './scene/dougong-scene.js';
import { exportMeshesToOBJ } from './export/obj-exporter.js';

const FAVORITES_STORAGE_KEY = 'guangou_favorites_v1';
const LANG_STORAGE_KEY = 'guangou_lang_v1';

const urlParams = new URLSearchParams(globalThis.location?.search || '');

function resolveInitialLang() {
  const paramLang = urlParams.get('lang')?.toLowerCase();
  if (paramLang === 'en' || paramLang === 'zh') return paramLang;
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {
    // Ignore storage read issues
  }
  return 'zh';
}

function resolveInitialExplode() {
  const raw = urlParams.get('explode');
  if (raw !== null && raw !== '') {
    const n = Number(raw);
    if (Number.isFinite(n)) {
      return n > 1 ? Math.min(1, Math.max(0, n / 100)) : Math.min(1, Math.max(0, n));
    }
  }
  return 0.42;
}

function resolveInitialSeismic() {
  const raw = urlParams.get('seismic');
  if (raw !== null && raw !== '') {
    const n = Number(raw);
    if (Number.isFinite(n)) return Math.min(8.5, Math.max(0, n));
  }
  return 0;
}

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    const parsed = raw
      ? JSON.parse(raw)
      : ['DG-XIAANG-1', 'DG-LUDOU', 'RF-WUDIAN', 'RB-XINGSHI', 'MT-YANWEI', 'LM-FOGUANG'];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set(['DG-XIAANG-1', 'DG-LUDOU']);
  }
}

function saveFavorites(set) {
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    // Ignore storage quota errors
  }
}

let currentLang = resolveInitialLang();
const initExplode = resolveInitialExplode();
const initSeismic = resolveInitialSeismic();
const initAssembly = ASSEMBLY_MODES.includes(urlParams.get('assembly')) ? urlParams.get('assembly') : 'dougong';
const initMaterial = MATERIAL_MODES.includes(urlParams.get('material')) ? urlParams.get('material') : 'timber';
const initComponent = urlParams.get('component') || 'DG-XIAANG-1';

const favoritesSet = loadFavorites();
let activeCategory = 'all';
let favOnly = false;
let searchQuery = '';
let labelsVisible = true;
let autoRotateActive = false;
let immersiveActive = urlParams.get('immersive') === 'true';
let activePresetId = null;

const quizState = {
  active: false,
  pool: [],
  current: null,
  correctCount: 0,
  attemptCount: 0,
  streak: 0,
};

const el = (id) => document.getElementById(id);
const t = () => UI_STRINGS[currentLang] || UI_STRINGS.zh;

const workspaceGridEl = el('workspaceGrid');
const stagePanelEl = el('stagePanel');
const canvasHostEl = el('canvasHost');
const searchInputEl = el('searchInput');
const clearSearchBtn = el('clearSearchBtn');
const qaChipsEl = el('qaChips');
const qaAnswerBoxEl = el('qaAnswerBox');
const qaAnswerTextEl = el('qaAnswerText');
const categoryTabsEl = el('categoryTabs');
const resultCountTextEl = el('resultCountText');
const favFilterBtn = el('favFilterBtn');
const catalogListEl = el('catalogList');
const subVariantBarEl = el('subVariantBar');
const dossierContentEl = el('dossierContent');

const explodeSliderEl = el('explodeSlider');
const explodeValueTextEl = el('explodeValueText');
const seismicSliderEl = el('seismicSlider');
const seismicValueTextEl = el('seismicValueText');
const quakeBurstBtn = el('quakeBurstBtn');
const roofLoadSliderEl = el('roofLoadSlider');
const roofLoadValueTextEl = el('roofLoadValueText');
const liveTelemetryStripEl = el('liveTelemetryStrip');
const rigidTelemetryBadgeEl = el('rigidTelemetryBadge');
const dougongTelemetryBadgeEl = el('dougongTelemetryBadge');

const playBuildBtn = el('playBuildBtn');
const buildToastEl = el('buildToast');
const buildStepBadgeEl = el('buildStepBadge');
const buildPartTitleEl = el('buildPartTitle');
const buildPartDescEl = el('buildPartDesc');

const immersiveToggleBtn = el('immersiveToggleBtn');
const soundToggleBtn = el('soundToggleBtn');
const langToggleBtn = el('langToggleBtn');
const snowToggleBtn = el('snowToggleBtn');
const snapBuildToggleBtn = el('snapBuildToggleBtn');
const snapBannerEl = el('snapBanner');
const snapProgressDotsEl = el('snapProgressDots');
const snapPromptTextEl = el('snapPromptText');

const quizToggleBtn = el('quizToggleBtn');
const quizBannerEl = el('quizBanner');
const quizScoreTextEl = el('quizScoreText');
const quizPromptTextEl = el('quizPromptText');
const quizFeedbackTextEl = el('quizFeedbackText');

// Mount 3D Stage Engine
let atlas = null;
atlas = mountDougongAtlas(canvasHostEl, {
  assembly: initAssembly,
  componentId: initComponent,
  material: initMaterial,
  view: 'iso',
  explode: initExplode,
  seismic: initSeismic,
  roofLoad: 1.0,
  lang: currentLang,
  snow: urlParams.get('snow') === 'true',
  showLabels: true,
  showLines: true,
  overlays: {
    leaderSvgEl: el('leaderSvg'),
    labelsEl: el('labelsLayer'),
    hoverTipEl: el('hoverTip'),
  },
  onSelect: (item) => {
    if (!atlas) return;
    renderDossier(item);
    highlightCatalogSelection(item.id);
    syncAssemblyTabs();
    renderSubVariantBar();
  },
  onAssemblyChange: ({ assembly }) => {
    if (!atlas) return;
    syncAssemblyTabs(assembly);
    renderSubVariantBar();
  },
  onMaterialChange: (mode) => {
    stagePanelEl.dataset.shader = mode;
    document.querySelectorAll('[data-mat]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mat === mode);
    });
  },
  onViewChange: (view) => {
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });
  },
  onExplodeChange: (val) => {
    const pct = Math.round(val * 100);
    explodeSliderEl.value = String(pct);
    explodeValueTextEl.textContent = `${pct}%`;
  },
  onSeismicChange: (mag) => {
    syncSeismicUI(mag);
  },
  onRoofLoadChange: (load) => {
    syncRoofLoadUI(load);
  },
  onSnowChange: (enabled) => {
    snowToggleBtn.classList.toggle('active', enabled);
  },
  onSnapBuildChange: (status) => {
    const ui = t();
    snapBuildToggleBtn.classList.toggle('active', status.active);
    snapBuildToggleBtn.textContent = status.active ? ui.snapExitBtn : ui.snapBtn;
    snapBannerEl.hidden = !status.active;
    if (!status.active) return;

    // Render progress dots
    const total = status.total || 5;
    const doneCount = status.completed ? total : Math.max(0, (status.step || 1) - 1);
    snapProgressDotsEl.innerHTML = Array.from({ length: total }, (_, idx) => {
      const cls = idx < doneCount ? 'done' : idx === doneCount && !status.completed ? 'current' : '';
      return `<span class="snap-dot ${cls}"></span>`;
    }).join('');

    if (status.completed) {
      snapPromptTextEl.textContent = ui.snapComplete;
    } else if (status.wrongOrder) {
      snapPromptTextEl.textContent = ui.snapWrongOrder(status.targetName);
    } else {
      snapPromptTextEl.textContent = ui.snapPrompt(status.step, status.total, status.targetName);
    }
    if (atlas) renderDossier(atlas.getSelected());
  },
  onBuildStep: (status) => {
    const ui = t();
    if (!status.active) {
      buildToastEl.hidden = true;
      playBuildBtn.classList.remove('playing');
      playBuildBtn.textContent = ui.playBuildStart;
      return;
    }
    playBuildBtn.classList.add('playing');
    playBuildBtn.textContent = ui.playBuildStop;
    buildToastEl.hidden = false;
    buildStepBadgeEl.textContent = ui.buildStepBadge(status.step, status.total);
    const loc = status.part ? localizeItem(status.part, currentLang) : null;
    buildPartTitleEl.textContent =
      currentLang === 'en' ? status.part?.enName.split('(')[0].trim() || '' : status.subLabel || status.part?.name || '';
    buildPartDescEl.textContent = loc?.tierLabel || '';
    if (status.part) {
      renderDossier(status.part);
      highlightCatalogSelection(status.part.id);
    }
  },
  onQuizAttempt: ({ correct, clickedItem, targetItem }) => {
    quizState.attemptCount += 1;
    quizFeedbackTextEl.hidden = false;
    const locClicked = localizeItem(clickedItem, currentLang);
    if (correct) {
      quizState.correctCount += 1;
      quizState.streak += 1;
      quizFeedbackTextEl.className = 'quiz-feedback';
      quizFeedbackTextEl.textContent =
        currentLang === 'en' ? `✅ [${targetItem?.enName}]!` : `✅ 正是【${targetItem?.name}】！`;
      if (targetItem) renderDossier(targetItem);
      updateQuizScoreUI();
      setTimeout(() => {
        if (quizState.active) pickNextQuizQuestion();
      }, 1300);
    } else {
      quizState.streak = 0;
      quizFeedbackTextEl.className = 'quiz-feedback wrong';
      quizFeedbackTextEl.textContent =
        currentLang === 'en'
          ? `❌ Clicked [${locClicked?.enName || 'other'}] — find [${targetItem?.enName}]`
          : `❌ 点到了【${clickedItem?.name || '其他'}】，请找【${targetItem?.name}】`;
      updateQuizScoreUI();
    }
  },
});

function syncSeismicUI(mag) {
  const ui = t();
  seismicSliderEl.value = String(Math.round(mag * 10));
  seismicValueTextEl.textContent = ui.seismicUnit(mag);
  quakeBurstBtn.classList.toggle('active', mag >= 7.5);
  quakeBurstBtn.textContent = currentLang === 'en' ? 'M8.0' : '8.0级';

  const load = atlas ? atlas.getRoofLoad() : 1;
  liveTelemetryStripEl.hidden = mag < 0.08 && load < 1.12;
  if (mag >= 0.08) {
    rigidTelemetryBadgeEl.hidden = false;
    rigidTelemetryBadgeEl.textContent = ui.rigidTelemetry(mag);
    dougongTelemetryBadgeEl.textContent = ui.dougongTelemetry(mag);
  } else if (load >= 1.12) {
    rigidTelemetryBadgeEl.hidden = true;
    dougongTelemetryBadgeEl.textContent = ui.loadTelemetry(load);
  }

  // Update right-panel sandbox readout if mounted
  const sbStatus = el('sandboxLiveReadout');
  if (sbStatus) {
    sbStatus.textContent = mag >= 0.08 ? ui.dougongTelemetry(mag) : ui.loadTelemetry(load);
  }
  document.querySelectorAll('[data-quake-preset]').forEach((b) => {
    const target = Number(b.dataset.quakePreset);
    b.classList.toggle('active', Math.abs(mag - target) < 0.35 && (target > 0 || mag < 0.1));
  });
}

function syncRoofLoadUI(load) {
  const ui = t();
  roofLoadSliderEl.value = String(Math.round(load * 10));
  roofLoadValueTextEl.textContent = `${load.toFixed(1)}x`;
  const mag = atlas ? atlas.getSeismicMagnitude() : 0;
  liveTelemetryStripEl.hidden = mag < 0.08 && load < 1.12;
  if (mag < 0.08 && load >= 1.12) {
    rigidTelemetryBadgeEl.hidden = true;
    dougongTelemetryBadgeEl.textContent = ui.loadTelemetry(load);
  }
  const sbStatus = el('sandboxLiveReadout');
  if (sbStatus && mag < 0.08) {
    sbStatus.textContent = ui.loadTelemetry(load);
  }
  document.querySelectorAll('[data-load-preset]').forEach((b) => {
    b.classList.toggle('active', Math.abs(load - Number(b.dataset.loadPreset)) < 0.18);
  });
}

// Sync initial UI state
explodeSliderEl.value = String(Math.round(initExplode * 100));
explodeValueTextEl.textContent = `${Math.round(initExplode * 100)}%`;
if (immersiveActive) workspaceGridEl.classList.add('immersive');

// Apply UI Chrome Translations (`zh` <-> `en`)
function applyLanguageChrome() {
  const ui = t();
  document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-CN';
  document.title = ui.pageTitle;

  el('brandTitleEl').textContent = ui.brandTitle;
  immersiveToggleBtn.textContent = immersiveActive ? ui.immersiveOff : ui.immersiveOn;
  immersiveToggleBtn.classList.toggle('active', immersiveActive);
  soundToggleBtn.textContent = atlas.isAudioMuted() ? ui.soundOff : ui.soundOn;
  langToggleBtn.textContent = ui.langBtn;
  snowToggleBtn.textContent = ui.snowBtn;
  snapBuildToggleBtn.textContent = atlas.isSnapBuildActive() ? ui.snapExitBtn : ui.snapBtn;
  el('snapBannerTagEl').textContent = ui.snapBannerTag;
  quizToggleBtn.textContent = ui.quizBtn;
  el('glossaryModalBtn').textContent = ui.glossaryBtn;
  el('contributeModalBtn').textContent = ui.contributeBtn;
  el('githubStarLink').textContent = ui.starBtn;
  el('embedLinkBtn').textContent = ui.embedBtn;

  searchInputEl.placeholder = ui.searchPlaceholder;
  el('qaStripLabel').textContent = ui.qaStripLabel;
  favFilterBtn.textContent = favOnly ? ui.favOnlyOn : ui.favOnlyOff;

  el('asm1Kicker').textContent = ui.asm1Kicker;
  el('asm1Title').textContent = ui.asm1Title;
  el('asm2Kicker').textContent = ui.asm2Kicker;
  el('asm2Title').textContent = ui.asm2Title;
  el('asm3Kicker').textContent = ui.asm3Kicker;
  el('asm3Title').textContent = ui.asm3Title;

  playBuildBtn.textContent = atlas.isAssemblyPlaying() ? ui.playBuildStop : ui.playBuildStart;
  el('explodeLabelText').textContent = ui.explodeLabel;
  el('snap0Btn').textContent = ui.snap0;
  el('snap45Btn').textContent = ui.snap45;
  el('snap100Btn').textContent = ui.snap100;
  el('seismicLabelText').textContent = ui.seismicLabel;
  el('loadLabelText').textContent = ui.loadLabel;

  el('matTimberBtn').textContent = ui.matTimber;
  el('matPalaceBtn').textContent = ui.matPalace;
  el('matInkBtn').textContent = ui.matInk;
  el('matXrayBtn').textContent = ui.matXray;

  el('viewIsoBtn').textContent = ui.viewIso;
  el('viewWormBtn').textContent = ui.viewWorm;
  el('viewFrontBtn').textContent = ui.viewFront;
  el('viewSideBtn').textContent = ui.viewSide;
  el('focusPartBtn').textContent = ui.focusBtn;
  el('toggleLabelsBtn').textContent = ui.labelsBtn;
  el('toggleRotateBtn').textContent = ui.rotateBtn;
  el('posterExportBtn').textContent = ui.posterBtn;
  el('exportObjBtn').textContent = ui.objBtn;

  el('quizTagEl').textContent = ui.quizTag;
  el('quizHintBtn').textContent = ui.quizHintBtn;
  el('quizNextBtn').textContent = ui.quizNextBtn;
  el('quizExitBtn').textContent = ui.quizExitBtn;

  atlas.setLanguage(currentLang);
  syncSeismicUI(atlas.getSeismicMagnitude());
  syncRoofLoadUI(atlas.getRoofLoad());
  renderQuickLabChips();
  renderCategoryTabs();
  renderCatalogList();
  renderSubVariantBar();
  renderDossier(atlas.getSelected());

  if (quizState.active) {
    quizState.pool = getQuizPool(atlas.getAssembly(), currentLang);
    if (quizState.current) {
      const updated = quizState.pool.find((q) => q.id === quizState.current.id);
      if (updated) {
        quizState.current = updated;
        quizPromptTextEl.textContent = updated.prompt;
      }
    }
    updateQuizScoreUI();
  }
}

function setAppLanguage(nextLang) {
  currentLang = nextLang === 'en' ? 'en' : 'zh';
  try {
    localStorage.setItem(LANG_STORAGE_KEY, currentLang);
  } catch {
    // Ignore storage issues
  }
  if (globalThis.history?.replaceState) {
    const u = new URL(globalThis.location.href);
    u.searchParams.set('lang', currentLang);
    globalThis.history.replaceState(null, '', u.toString());
  }
  applyLanguageChrome();
}

langToggleBtn.onclick = () => {
  setAppLanguage(currentLang === 'en' ? 'zh' : 'en');
};

// Immersive Full-Stage Sidebar Toggle (`⇄ 收起侧栏`)
immersiveToggleBtn.onclick = () => {
  immersiveActive = !immersiveActive;
  workspaceGridEl.classList.toggle('immersive', immersiveActive);
  const ui = t();
  immersiveToggleBtn.textContent = immersiveActive ? ui.immersiveOff : ui.immersiveOn;
  immersiveToggleBtn.classList.toggle('active', immersiveActive);
};

// Procedural Web Audio Toggle (`🔊 音效`)
soundToggleBtn.onclick = () => {
  const nextMuted = !atlas.isAudioMuted();
  atlas.setAudioMuted(nextMuted);
  soundToggleBtn.classList.toggle('active', !nextMuted);
  soundToggleBtn.textContent = nextMuted ? t().soundOff : t().soundOn;
};

// Render 1-Click Compact Lab Presets (Replaces Verbose Q&A Paragraphs!)
function renderQuickLabChips() {
  qaChipsEl.innerHTML = '';
  for (const preset of QUICK_LAB_PRESETS) {
    const chipText = currentLang === 'en' ? preset.enChip : preset.zhChip;
    const oneLiner = currentLang === 'en' ? preset.enOneLiner : preset.zhOneLiner;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `qa-chip${activePresetId === preset.id ? ' active' : ''}`;
    btn.textContent = chipText;
    btn.onclick = () => {
      activePresetId = preset.id;
      document.querySelectorAll('.qa-chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      qaAnswerBoxEl.hidden = false;
      qaAnswerTextEl.textContent = oneLiner;

      if (atlas.isSnapBuildActive()) atlas.stopSnapBuild();
      atlas.selectComponent(preset.targetId, { focus: preset.effect === 'focus' });
      if (preset.effect === 'quake') {
        atlas.setExplode(0.15);
        atlas.setSeismicMagnitude(7.8);
      } else if (preset.effect === 'lever') {
        atlas.setSeismicMagnitude(0);
        atlas.setExplode(0.22);
        atlas.setRoofLoad(2.4);
      } else if (preset.effect === 'joint') {
        atlas.setSeismicMagnitude(0);
        atlas.setExplode(0.55);
      } else {
        atlas.setSeismicMagnitude(0);
        atlas.setExplode(0.45);
      }
    };
    qaChipsEl.appendChild(btn);

    if (activePresetId === preset.id && !qaAnswerBoxEl.hidden) {
      qaAnswerTextEl.textContent = oneLiner;
    }
  }
}

el('closeQaBtn').onclick = () => {
  activePresetId = null;
  qaAnswerBoxEl.hidden = true;
  document.querySelectorAll('.qa-chip').forEach((b) => b.classList.remove('active'));
};

// Render Category Tabs
function renderCategoryTabs() {
  const ui = t();
  const counts = { all: atlasItems.length };
  for (const cat of categories) {
    counts[cat.id] = atlasItems.filter((i) => i.category === cat.id).length;
  }

  const enShortCat = {
    dougong: 'Dougong',
    roof: 'Roofs',
    beast: 'Beasts',
    joint: 'Joinery',
    landmark: 'Temples',
  };
  const zhShortCat = {
    dougong: '斗拱',
    roof: '屋顶',
    beast: '瑞兽',
    joint: '榫卯',
    landmark: '名殿',
  };

  const allTabs = [
    { id: 'all', name: ui.allCatalogTab, count: counts.all },
    ...categories.map((c) => ({
      id: c.id,
      name: currentLang === 'en' ? enShortCat[c.id] || c.enName : zhShortCat[c.id] || c.name,
      count: counts[c.id],
    })),
  ];

  categoryTabsEl.innerHTML = '';
  for (const tab of allTabs) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cat-tab${activeCategory === tab.id ? ' active' : ''}`;
    btn.innerHTML = `<span>${tab.name}</span><small>${tab.count}</small>`;
    btn.onclick = () => {
      activeCategory = tab.id;
      renderCategoryTabs();
      renderCatalogList();
      if (tab.id !== 'all') {
        const catMeta = categoryById[tab.id];
        if (catMeta?.assembly && catMeta.assembly !== atlas.getAssembly() && tab.id !== 'landmark') {
          atlas.setAssembly(catMeta.assembly);
        }
      }
    };
    categoryTabsEl.appendChild(btn);
  }
}

// Render Compact Left Catalog List
function renderCatalogList() {
  const ui = t();
  const results = searchAtlas(searchQuery, {
    category: activeCategory,
    favoritesSet: favOnly ? favoritesSet : null,
  });

  resultCountTextEl.textContent = searchQuery
    ? ui.resultCountSearch(results.length)
    : favOnly
    ? ui.resultCountFav(results.length)
    : ui.resultCountAll(results.length);

  catalogListEl.innerHTML = '';
  const selectedId = atlas.getSelected()?.id;

  if (results.length === 0) {
    const empty = document.createElement('div');
    empty.style.cssText = 'padding:16px 8px;text-align:center;color:var(--text-dim);font-size:11.5px;';
    empty.textContent = ui.emptySearch;
    catalogListEl.appendChild(empty);
    return;
  }

  for (const item of results) {
    const card = document.createElement('div');
    card.className = `catalog-card${item.id === selectedId ? ' selected' : ''}`;
    card.dataset.itemId = item.id;
    card.setAttribute('role', 'option');

    const isFav = favoritesSet.has(item.id);
    const mainTitle = currentLang === 'en' ? item.enName.split('(')[0].trim() : item.name.split('（')[0];
    const subLine =
      currentLang === 'en'
        ? `${item.name.split('（')[0]} · ${item.pinyin}`
        : `宋·${item.songTerm.split(/[（·]/)[0].trim()} | 清·${item.qingTerm.split(/[（·]/)[0].trim()}`;

    card.innerHTML = `
      <div class="card-order-badge">${String(item.buildOrder).padStart(2, '0')}</div>
      <div class="card-main">
        <div class="card-title-row"><strong>${mainTitle}</strong></div>
        <div class="card-sub-row">${subLine}</div>
      </div>
      <button class="fav-star-btn${isFav ? ' favorited' : ''}" type="button" aria-label="Save">
        ${isFav ? '★' : '☆'}
      </button>
    `;

    card.onclick = (ev) => {
      if (ev.target.closest('.fav-star-btn')) return;
      atlas.selectComponent(item.id, { focus: false });
    };

    card.querySelector('.fav-star-btn').onclick = (ev) => {
      ev.stopPropagation();
      toggleFavorite(item.id);
    };

    catalogListEl.appendChild(card);
  }
}

function highlightCatalogSelection(itemId) {
  catalogListEl.querySelectorAll('.catalog-card').forEach((card) => {
    card.classList.toggle('selected', card.dataset.itemId === itemId);
  });
}

function toggleFavorite(itemId) {
  if (favoritesSet.has(itemId)) favoritesSet.delete(itemId);
  else favoritesSet.add(itemId);
  saveFavorites(favoritesSet);
  renderCatalogList();
  const current = atlas.getSelected();
  if (current && current.id === itemId) renderDossier(current);
}

// Render Contextual Sub-Variant Bar on Stage HUD
function renderSubVariantBar() {
  const mode = atlas.getAssembly();
  const selected = atlas.getSelected();
  subVariantBarEl.innerHTML = '';

  if (mode === 'dougong') {
    const quickIds = DOUGONG_QUICK_CHIPS[currentLang] || DOUGONG_QUICK_CHIPS.zh;
    for (const q of quickIds) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `variant-chip${selected?.id === q.id ? ' active' : ''}`;
      btn.textContent = q.label;
      btn.onclick = () => atlas.selectComponent(q.id, { focus: true });
      subVariantBarEl.appendChild(btn);
    }
  } else if (mode === 'roof') {
    for (const rv of ROOF_VARIANTS) {
      const enLab = VARIANT_LABELS_EN[rv.id];
      const text = currentLang === 'en' && enLab ? enLab.name : rv.name;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `variant-chip${selected?.subVariant === rv.id || selected?.id === rv.itemId ? ' active' : ''}`;
      btn.textContent = text;
      btn.onclick = () => atlas.setRoofVariant(rv.id);
      subVariantBarEl.appendChild(btn);
    }
  } else if (mode === 'joint') {
    for (const jv of JOINT_VARIANTS) {
      const enLab = VARIANT_LABELS_EN[jv.id];
      const text = currentLang === 'en' && enLab ? enLab.name : jv.name;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `variant-chip${selected?.id === jv.itemId ? ' active' : ''}`;
      btn.textContent = text;
      btn.onclick = () => {
        atlas.setJointVariant(jv.id);
        if (atlas.getExplode() < 0.25) atlas.setExplode(0.45);
      };
      subVariantBarEl.appendChild(btn);
    }
  }
}

function syncAssemblyTabs(mode = atlas.getAssembly()) {
  document.querySelectorAll('.assembly-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.assembly === mode);
  });
}

// Render Low-Text Visual Right Panel (Spec Tiles + Dynasty Mini-Bars + Live Physics Sandbox + Collapsed Lore)
function renderDossier(rawItem) {
  if (!rawItem) return;
  const ui = t();
  const item = localizeItem(rawItem, currentLang);
  const metrics = getVisualMetrics(rawItem, currentLang);
  const cat = categoryById[rawItem.category];
  const catTitle = currentLang === 'en' ? cat?.enName.split(' ')[0] || 'Timber' : cat?.name || '木构';
  const isFav = favoritesSet.has(rawItem.id);
  const mag = atlas ? atlas.getSeismicMagnitude() : 0;
  const load = atlas ? atlas.getRoofLoad() : 1;

  const relatedLandmarks =
    rawItem.category === 'landmark'
      ? landmarks.filter((l) => l.id !== rawItem.id).slice(0, 3)
      : landmarks.filter((l) => l.assembly === rawItem.assembly || l.linkedPartId === rawItem.id).slice(0, 3);

  const headingTitle = currentLang === 'en' ? rawItem.enName.split('(')[0].trim() : rawItem.name;
  const headingSub = currentLang === 'en' ? `${rawItem.name} · ${rawItem.pinyin}` : `${rawItem.pinyin} · ${rawItem.enName.split('(')[0].trim()}`;

  dossierContentEl.innerHTML = `
    <div class="dossier-top-meta">
      <span class="dossier-seal-tag">${catTitle} · #${String(rawItem.buildOrder).padStart(2, '0')}</span>
      <button id="dossierFavBtn" class="dossier-fav-btn" type="button">
        ${isFav ? ui.dossierFavOn : ui.dossierFavOff}
      </button>
    </div>

    <div class="dossier-title-block">
      <h2>${headingTitle}</h2>
      <div class="dossier-pinyin">${headingSub}</div>
    </div>

    <div class="takeaway-pill">${metrics.takeaway}</div>

    <div class="song-qing-box">
      <div class="sq-col song">
        <span>${ui.dossierSongLabel}</span>
        <strong title="${item.songTerm}">${item.songTerm.split('（')[0]}</strong>
      </div>
      <div class="sq-col qing">
        <span>${ui.dossierQingLabel}</span>
        <strong title="${item.qingTerm}">${item.qingTerm.split('（')[0]}</strong>
      </div>
    </div>

    <div class="spec-metrics-grid">
      ${metrics.chips
        .map(
          (c) => `
        <div class="spec-tile">
          <span>${c.label}</span>
          <strong>${c.value}</strong>
        </div>`
        )
        .join('')}
    </div>

    <div class="dynasty-bars-card">
      <div class="card-mini-head">
        <span>${ui.dossierDynastyTitle}</span>
        <button id="dossierXrayBtn" class="mini-btn" type="button">${ui.dossierXrayBtn}</button>
      </div>
      ${metrics.bars
        .map(
          (b, idx) => `
        <div class="bar-row${idx === 1 ? ' secondary' : ''}">
          <div class="bar-label-line">
            <span>${b.label}</span>
            <small>${b.pct}%</small>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${b.pct}%"></div></div>
        </div>`
        )
        .join('')}
    </div>

    <div class="sandbox-card">
      <div class="card-mini-head">
        <span>${ui.sandboxCardTitle}</span>
        <button id="panelSnapBtn" class="mini-btn" type="button">${
          atlas?.isSnapBuildActive() ? ui.snapExitBtn : ui.snapBtn
        }</button>
      </div>

      <div class="sandbox-btns-row">
        <button class="sandbox-act-btn${mag < 0.1 ? ' active' : ''}" type="button" data-quake-preset="0">
          ${currentLang === 'en' ? '🌋 Calm' : '🌋 静止'}
        </button>
        <button class="sandbox-act-btn${Math.abs(mag - 6.0) < 0.4 ? ' active' : ''}" type="button" data-quake-preset="6.0">
          ${currentLang === 'en' ? '🌋 M6.0' : '🌋 6.0级'}
        </button>
        <button class="sandbox-act-btn${mag >= 7.6 ? ' active' : ''}" type="button" data-quake-preset="8.2">
          ${currentLang === 'en' ? '🌋 M8.2 Max' : '🌋 8.2级强震'}
        </button>
      </div>

      <div class="sandbox-btns-row">
        <button class="sandbox-act-btn${Math.abs(load - 1) < 0.18 ? ' active' : ''}" type="button" data-load-preset="1.0">
          ${currentLang === 'en' ? '⚖️ 1x Load' : '⚖️ 1x 常态'}
        </button>
        <button class="sandbox-act-btn${Math.abs(load - 2) < 0.18 ? ' active' : ''}" type="button" data-load-preset="2.0">
          ${currentLang === 'en' ? '⚖️ 2x Snow' : '⚖️ 2x 积雪'}
        </button>
        <button class="sandbox-act-btn${load >= 2.7 ? ' active' : ''}" type="button" data-load-preset="3.0">
          ${currentLang === 'en' ? '⚖️ 3x Blizzard' : '⚖️ 3x 千钧暴雪'}
        </button>
      </div>

      <div id="sandboxLiveReadout" class="sandbox-status-line">
        ${mag >= 0.08 ? ui.dougongTelemetry(mag) : ui.loadTelemetry(load)}
      </div>

      <div class="landmark-links">
        ${relatedLandmarks
          .map((lm) => {
            const lmLabel = currentLang === 'en' ? lm.enName.split('(')[0].trim() : lm.name.split('（')[0];
            return `<button class="landmark-jump-chip" type="button" data-lm="${lm.id}">🏯 ${lmLabel}</button>`;
          })
          .join('')}
      </div>
    </div>

    <details class="deep-lore">
      <summary>${ui.deepLoreSummary}</summary>
      <div class="deep-lore-body">
        <div><strong>${ui.dossierSpottingTitle}：</strong>${item.spottingTip}</div>
        <div><strong>${ui.dossierMechanicsTitle}：</strong>${item.mechanicsRole}</div>
        <div><strong>${ui.dossierMortiseTitle}：</strong>${item.mortiseDetail}</div>
        <div><strong>${ui.dossierCaiFenLabel}</strong>${item.caiFenSpec} · ${item.dynastyNote}</div>
      </div>
    </details>
  `;

  el('dossierFavBtn')?.addEventListener('click', () => toggleFavorite(rawItem.id));

  el('dossierXrayBtn')?.addEventListener('click', () => {
    const next = atlas.getMaterialMode() === 'load-xray' ? 'timber' : 'load-xray';
    atlas.setMaterialMode(next);
  });

  el('panelSnapBtn')?.addEventListener('click', toggleSnapBuildGame);

  dossierContentEl.querySelectorAll('[data-quake-preset]').forEach((btn) => {
    btn.onclick = () => {
      const v = Number(btn.dataset.quakePreset) || 0;
      if (v > 0 && atlas.getExplode() > 0.3) atlas.setExplode(0.12);
      atlas.setSeismicMagnitude(v);
    };
  });

  dossierContentEl.querySelectorAll('[data-load-preset]').forEach((btn) => {
    btn.onclick = () => {
      const v = Number(btn.dataset.loadPreset) || 1;
      if (v > 1.2 && atlas.getExplode() > 0.3) atlas.setExplode(0.15);
      atlas.setRoofLoad(v);
    };
  });

  dossierContentEl.querySelectorAll('[data-lm]').forEach((btn) => {
    btn.onclick = () => atlas.selectComponent(btn.dataset.lm, { focus: true });
  });
}

// Hands-On Snap-Build Game Toggle (`🧩 亲手拼装`)
function toggleSnapBuildGame() {
  if (quizState.active) toggleQuizMode();
  if (atlas.isSnapBuildActive()) {
    atlas.stopSnapBuild();
    atlas.setExplode(0.38);
  } else {
    atlas.setSeismicMagnitude(0);
    atlas.startSnapBuild();
  }
}

snapBuildToggleBtn.onclick = toggleSnapBuildGame;
el('snapRestartBtn').onclick = () => atlas.startSnapBuild();
el('snapExitBtn').onclick = () => {
  atlas.stopSnapBuild();
  atlas.setExplode(0.38);
};

// Quiz Engine Controls (`🏯 盲测`)
function updateQuizScoreUI() {
  const ui = t();
  const acc =
    quizState.attemptCount > 0 ? `${Math.round((quizState.correctCount / quizState.attemptCount) * 100)}%` : '—';
  quizScoreTextEl.textContent = ui.quizScore(quizState.correctCount, quizState.attemptCount, acc, quizState.streak);
}

function pickNextQuizQuestion() {
  if (quizState.pool.length === 0) {
    quizState.pool = getQuizPool('all', currentLang);
  }
  const candidates = quizState.pool.filter((q) => q.id !== quizState.current?.id);
  const picked = candidates[Math.floor(Math.random() * candidates.length)] || quizState.pool[0];
  quizState.current = picked;
  quizPromptTextEl.textContent = picked.prompt;
  quizFeedbackTextEl.hidden = true;
  atlas.startQuizQuestion(picked.id);
}

function toggleQuizMode() {
  if (atlas.isSnapBuildActive()) atlas.stopSnapBuild();
  quizState.active = !quizState.active;
  quizToggleBtn.classList.toggle('active', quizState.active);
  quizBannerEl.hidden = !quizState.active;

  if (quizState.active) {
    atlas.setSeismicMagnitude(0);
    quizState.pool = getQuizPool(atlas.getAssembly(), currentLang);
    if (quizState.pool.length < 4) quizState.pool = getQuizPool('all', currentLang);
    updateQuizScoreUI();
    pickNextQuizQuestion();
  } else {
    atlas.clearQuiz();
  }
}

quizToggleBtn.onclick = toggleQuizMode;
el('quizExitBtn').onclick = () => {
  if (quizState.active) toggleQuizMode();
};
el('quizNextBtn').onclick = () => pickNextQuizQuestion();
el('quizHintBtn').onclick = () => {
  if (!quizState.current) return;
  quizFeedbackTextEl.hidden = false;
  quizFeedbackTextEl.className = 'quiz-feedback';
  quizFeedbackTextEl.textContent = `💡 ${quizState.current.hint}`;
};

// Stage HUD Sliders & Buttons
document.querySelectorAll('.assembly-tab').forEach((btn) => {
  btn.onclick = () => {
    if (quizState.active) toggleQuizMode();
    atlas.setAssembly(btn.dataset.assembly);
    if (btn.dataset.assembly === 'joint') {
      atlas.setExplode(0.45);
    } else if (btn.dataset.assembly === 'dougong') {
      atlas.setExplode(0.38);
    } else {
      atlas.setExplode(0.22);
    }
  };
});

explodeSliderEl.oninput = () => {
  const pct = Number(explodeSliderEl.value) || 0;
  explodeValueTextEl.textContent = `${pct}%`;
  if (atlas.isAssemblyPlaying()) atlas.stopAssemblyPlay();
  if (atlas.isSnapBuildActive()) atlas.stopSnapBuild();
  atlas.setExplode(pct / 100);
};

document.querySelectorAll('[data-snap]').forEach((btn) => {
  btn.onclick = () => {
    const pct = Number(btn.dataset.snap) || 0;
    if (atlas.isAssemblyPlaying()) atlas.stopAssemblyPlay();
    if (atlas.isSnapBuildActive()) atlas.stopSnapBuild();
    atlas.setExplode(pct / 100);
  };
});

seismicSliderEl.oninput = () => {
  const mag = (Number(seismicSliderEl.value) || 0) / 10;
  if (mag > 0.2 && atlas.isSnapBuildActive()) atlas.stopSnapBuild();
  atlas.setSeismicMagnitude(mag);
};

quakeBurstBtn.onclick = () => {
  if (atlas.getSeismicMagnitude() >= 7.5) {
    atlas.setSeismicMagnitude(0);
  } else {
    if (atlas.isSnapBuildActive()) atlas.stopSnapBuild();
    if (atlas.getExplode() > 0.35) atlas.setExplode(0.14);
    atlas.setSeismicMagnitude(8.0);
  }
};

roofLoadSliderEl.oninput = () => {
  const mult = (Number(roofLoadSliderEl.value) || 10) / 10;
  atlas.setRoofLoad(mult);
};

playBuildBtn.onclick = () => {
  if (quizState.active) toggleQuizMode();
  if (atlas.isSnapBuildActive()) atlas.stopSnapBuild();
  if (atlas.isAssemblyPlaying()) {
    atlas.stopAssemblyPlay();
  } else {
    atlas.setSeismicMagnitude(0);
    atlas.startAssemblyPlay();
  }
};

document.querySelectorAll('[data-mat]').forEach((btn) => {
  btn.onclick = () => atlas.setMaterialMode(btn.dataset.mat);
});

document.querySelectorAll('[data-view]').forEach((btn) => {
  btn.onclick = () => atlas.setView(btn.dataset.view);
});

el('focusPartBtn').onclick = () => atlas.focusSelectedPart();

el('toggleLabelsBtn').onclick = (ev) => {
  labelsVisible = !labelsVisible;
  ev.currentTarget.classList.toggle('active', labelsVisible);
  atlas.setShowLabels(labelsVisible);
  atlas.setShowLines(labelsVisible);
};

el('toggleRotateBtn').onclick = (ev) => {
  autoRotateActive = !autoRotateActive;
  ev.currentTarget.classList.toggle('active', autoRotateActive);
  atlas.setAutoRotate(autoRotateActive);
};

snowToggleBtn.onclick = () => {
  atlas.setSnowEnabled(!atlas.isSnowEnabled());
};

// Studio Poster Snapshot Exporter (`📸 海报 PNG`)
function exportStudioPoster() {
  const glCanvas = atlas.renderFrameToCanvas();
  if (!glCanvas) return;

  const rawItem = atlas.getSelected() || atlasItems[0];
  const metrics = getVisualMetrics(rawItem, currentLang);
  const isInk = atlas.getMaterialMode() === 'ink-line';

  const W = 1920;
  const H = 1200;
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createRadialGradient(W * 0.5, H * 0.44, 80, W * 0.5, H * 0.48, W * 0.65);
  if (isInk) {
    grad.addColorStop(0, '#efe3cc');
    grad.addColorStop(0.7, '#d9c6a4');
    grad.addColorStop(1, '#bda680');
  } else {
    grad.addColorStop(0, '#2e1e15');
    grad.addColorStop(0.65, '#17100c');
    grad.addColorStop(1, '#0d0806');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const srcRatio = glCanvas.width / Math.max(1, glCanvas.height);
  const dstRatio = W / H;
  let drawW = W;
  let drawH = H;
  if (srcRatio > dstRatio) drawH = W / srcRatio;
  else drawW = H * srcRatio;
  ctx.drawImage(glCanvas, (W - drawW) * 0.5, (H - drawH) * 0.45, drawW, drawH);

  ctx.strokeStyle = isInk ? 'rgba(92, 58, 32, 0.55)' : 'rgba(223, 177, 96, 0.48)';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, W - 64, H - 64);
  ctx.lineWidth = 1;
  ctx.strokeRect(42, 42, W - 84, H - 84);

  ctx.fillStyle = '#c83e2b';
  ctx.fillRect(68, 66, 74, 74);
  ctx.strokeStyle = '#f4cc80';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(68, 66, 74, 74);
  ctx.fillStyle = '#fff8eb';
  ctx.font = 'bold 30px "Songti SC", "Noto Serif SC", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('观构', 105, 113);

  ctx.textAlign = 'left';
  ctx.fillStyle = isInk ? '#241810' : '#f3ead8';
  ctx.font = 'bold 34px "Songti SC", "Noto Serif SC", Georgia, serif';
  ctx.fillText(`${rawItem.name} · ${rawItem.enName}`, 162, 100);

  ctx.fillStyle = isInk ? '#8c291b' : '#dfb160';
  ctx.font = '21px "PingFang SC", "Noto Sans SC", sans-serif';
  ctx.fillText(
    `宋：${rawItem.songTerm}  ｜  清：${rawItem.qingTerm}  ｜  拆解 ${Math.round(atlas.getExplode() * 100)}%`,
    162,
    134
  );

  ctx.fillStyle = isInk ? 'rgba(244, 235, 218, 0.9)' : 'rgba(20, 14, 10, 0.86)';
  ctx.fillRect(64, H - 156, W - 128, 96);
  ctx.strokeStyle = '#dfb160';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(64, H - 156, W - 128, 96);

  ctx.fillStyle = isInk ? '#9e2b1c' : '#f4cc80';
  ctx.font = 'bold 22px "PingFang SC", sans-serif';
  ctx.fillText(metrics.takeaway, 90, H - 104);

  ctx.fillStyle = isInk ? '#5e4937' : '#9de0d4';
  ctx.font = '17px "SF Mono", Menlo, monospace';
  ctx.textAlign = 'right';
  ctx.fillText('guangou.hicuc.com', W - 88, H - 104);

  const link = document.createElement('a');
  link.download = `guangou-${rawItem.id.toLowerCase()}-poster.png`;
  link.href = out.toDataURL('image/png');
  link.click();
}

el('posterExportBtn').onclick = exportStudioPoster;

// One-Click Wavefront OBJ Exporter (`⬇ 导出 OBJ`)
function exportAssemblyOBJ() {
  const root = atlas.getExportRoot?.();
  if (!root) return;

  const objText = exportMeshesToOBJ(root, { assembly: atlas.getAssembly() });
  const blob = new Blob([objText], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = `guangou-${atlas.getAssembly()}-atlas.obj`;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

el('exportObjBtn').onclick = exportAssemblyOBJ;

// Search & Favorites Bindings
searchInputEl.oninput = () => {
  searchQuery = searchInputEl.value;
  clearSearchBtn.hidden = !searchQuery;
  renderCatalogList();
};

clearSearchBtn.onclick = () => {
  searchInputEl.value = '';
  searchQuery = '';
  clearSearchBtn.hidden = true;
  renderCatalogList();
};

favFilterBtn.onclick = () => {
  const ui = t();
  favOnly = !favOnly;
  favFilterBtn.classList.toggle('active', favOnly);
  favFilterBtn.textContent = favOnly ? ui.favOnlyOn : ui.favOnlyOff;
  renderCatalogList();
};

// Song-Qing Glossary Modal
function populateGlossaryModal() {
  el('caiFenGrid').innerHTML = caiFenGrades
    .map(
      (g) => `
      <div class="caifen-card">
        <strong>${g.grade}</strong>
        <div class="ratio">${g.ratio}</div>
        <p>${g.usage}</p>
        <p>${g.fenNote}</p>
      </div>`
    )
    .join('');

  el('glossaryTableBody').innerHTML = songQingGlossary
    .map(
      (row) => `
      <tr>
        <td><strong>${row.aspect}</strong></td>
        <td>${row.song}</td>
        <td>${row.qing}</td>
        <td>${row.insight}</td>
      </tr>`
    )
    .join('');
}

const glossaryModalEl = el('glossaryModal');
el('glossaryModalBtn').onclick = () => {
  glossaryModalEl.hidden = false;
};
el('closeGlossaryBtn').onclick = () => {
  glossaryModalEl.hidden = true;
};
glossaryModalEl.onclick = (ev) => {
  if (ev.target === glossaryModalEl) glossaryModalEl.hidden = true;
};

// Zero-Code Contributor Wizard Modal
const contributeModalEl = el('contributeModal');
const contribFields = {
  cat: el('contribCat'),
  id: el('contribId'),
  pinyin: el('contribPinyin'),
  name: el('contribName'),
  enName: el('contribEnName'),
  song: el('contribSong'),
  qing: el('contribQing'),
  mechanics: el('contribMechanics'),
  spotting: el('contribSpotting'),
};
const contribJsonPreviewEl = el('contribJsonPreview');
const submitIssueGithubLinkEl = el('submitIssueGithubLink');
const forkEditGithubLinkEl = el('forkEditGithubLink');

function buildContribRecord() {
  const category = contribFields.cat.value || 'joint';
  const assemblyMap = { dougong: 'dougong', roof: 'roof', joint: 'joint', landmark: 'dougong' };
  return {
    id: (contribFields.id.value || 'MT-CUSTOM').trim().toUpperCase(),
    name: contribFields.name.value.trim(),
    enName: contribFields.enName.value.trim(),
    pinyin: contribFields.pinyin.value.trim(),
    category,
    assembly: assemblyMap[category] || 'joint',
    subVariant: category === 'joint' ? 'xieding' : category === 'roof' ? 'xieshan' : 'five-puzuo',
    buildOrder: 3,
    tierLabel: `${category.toUpperCase()} · Community Contribution`,
    songTerm: contribFields.song.value.trim(),
    qingTerm: contribFields.qing.value.trim(),
    caiFenSpec: 'Community architectural / joinery specification',
    pos: [0, 0.2, 0],
    explodeVec: [0, 1.25, 0],
    mechanicsRole: contribFields.mechanics.value.trim(),
    mortiseDetail: 'Interlocking mortise-and-tenon joinery without iron fasteners.',
    spottingTip: contribFields.spotting.value.trim(),
    dynastyNote: 'Contributed via GuanGou Open-Source Timber Joinery Wizard.',
    keywords: [contribFields.name.value.trim(), contribFields.enName.value.trim()].filter(Boolean),
  };
}

function updateContribWizardPreview() {
  const record = buildContribRecord();
  const jsonText = JSON.stringify(record, null, 2);
  contribJsonPreviewEl.textContent = jsonText;

  const targetFile =
    record.category === 'dougong' ? 'src/data/dougong-parts.js' : 'src/data/roofs-joints-landmarks.js';
  forkEditGithubLinkEl.href = `https://github.com/aicuc/dougong-3d-atlas/edit/main/${targetFile}`;

  const issueTitle = `[Add ${record.category}] ${record.name} (${record.enName})`;
  const issueBody = [
    `### Proposed Timber Component / Joinery / Landmark`,
    `- **ID**: \`${record.id}\` | **Category**: \`${record.category}\``,
    '',
    '```json',
    jsonText,
    '```',
  ].join('\n');

  submitIssueGithubLinkEl.href = `https://github.com/aicuc/dougong-3d-atlas/issues/new?labels=enhancement,good+first+issue&title=${encodeURIComponent(
    issueTitle
  )}&body=${encodeURIComponent(issueBody)}`;
}

Object.values(contribFields).forEach((input) => {
  input.addEventListener('input', updateContribWizardPreview);
  input.addEventListener('change', updateContribWizardPreview);
});

el('presetKigumiBtn').onclick = () => {
  contribFields.cat.value = 'joint';
  contribFields.id.value = 'MT-KANAWA';
  contribFields.pinyin.value = 'Jīnlúnjì / Kanawa-tsugi';
  contribFields.name.value = '金轮继（四方镰继）';
  contribFields.enName.value = 'Kanawa-Tsugi Keyed Scarf Joint';
  contribFields.song.value = '钩头楔钉续木法';
  contribFields.qing.value = '金轮继 / Keyed Tension Scarf';
  contribFields.mechanics.value = '两根同形T字暗榫木梁对接后敲入中央栓木，可承受双向弯矩、扭转与强拉力。';
  contribFields.spotting.value = '四面仅见十字折线与一枚中央小木楔，拔出木楔即可无损替换柱根！';
  updateContribWizardPreview();
};

el('presetFeiyunBtn').onclick = () => {
  contribFields.cat.value = 'landmark';
  contribFields.id.value = 'LM-FEIYUN';
  contribFields.pinyin.value = 'Wànróng Fēiyúnlóu';
  contribFields.name.value = '山西万荣飞云楼（明）';
  contribFields.enName.value = 'Wanrong Feiyun Timber Pavilion';
  contribFields.song.value = '三层四出抱厦十字九脊顶 · 345组斗拱';
  contribFields.qing.value = '纯木无钉十字歇山楼阁（南楼北塔）';
  contribFields.mechanics.value = '四根通天木柱直贯三层，345组密集斗拱与32只翼角相互拉结平衡风振。';
  contribFields.spotting.value = '32个飞檐翼角像千手观音般凌空展翅，“半截插在云里头”！';
  updateContribWizardPreview();
};

el('copyContribJsonBtn').onclick = async () => {
  try {
    await navigator.clipboard.writeText(contribJsonPreviewEl.textContent || '');
    const toast = el('copyToast');
    toast.hidden = false;
    setTimeout(() => {
      toast.hidden = true;
    }, 2000);
  } catch {
    const range = document.createRange();
    range.selectNodeContents(contribJsonPreviewEl);
    window.getSelection()?.removeAllRanges();
    window.getSelection()?.addRange(range);
  }
};

el('contributeModalBtn').onclick = () => {
  updateContribWizardPreview();
  contributeModalEl.hidden = false;
};
el('closeContributeBtn').onclick = () => {
  contributeModalEl.hidden = true;
};
contributeModalEl.onclick = (ev) => {
  if (ev.target === contributeModalEl) contributeModalEl.hidden = true;
};

window.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    glossaryModalEl.hidden = true;
    contributeModalEl.hidden = true;
  }
});

// Boot UI
populateGlossaryModal();
updateContribWizardPreview();
applyLanguageChrome();
