/**
 * Main Standalone Museum Application Controller for GuanGou (观构) v1.1.0.
 * Features live EN/ZH i18n (`?lang=en`), URL deep-link state (`?explode=45`),
 * Zero-Code Contributor Wizard, and 2x Studio Museum Poster PNG Exporter.
 */
import {
  categories,
  categoryById,
  atlasItems,
  landmarks,
  caiFenGrades,
  songQingGlossary,
  fieldQaPresets,
  searchAtlas,
  getQuizPool,
  UI_STRINGS,
  DOUGONG_QUICK_CHIPS,
  VARIANT_LABELS_EN,
  FIELD_QA_EN,
  localizeItem,
} from './data/index.js';
import {
  mountDougongAtlas,
  ASSEMBLY_MODES,
  MATERIAL_MODES,
  ROOF_VARIANTS,
  JOINT_VARIANTS,
} from './scene/dougong-scene.js';

const FAVORITES_STORAGE_KEY = 'guangou_favorites_v1';
const LANG_STORAGE_KEY = 'guangou_lang_v1';

// Parse URL query parameters (`?lang=en&explode=45&assembly=dougong&component=DG-XIAANG-1&material=timber`)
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
  return 0.38;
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
const initAssembly = ASSEMBLY_MODES.includes(urlParams.get('assembly')) ? urlParams.get('assembly') : 'dougong';
const initMaterial = MATERIAL_MODES.includes(urlParams.get('material')) ? urlParams.get('material') : 'timber';
const initComponent = urlParams.get('component') || 'DG-XIAANG-1';

const favoritesSet = loadFavorites();
let activeCategory = 'all';
let favOnly = false;
let searchQuery = '';
let labelsVisible = true;
let autoRotateActive = false;
let activeQaId = null;

// Quiz state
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

const stagePanelEl = el('stagePanel');
const canvasHostEl = el('canvasHost');
const searchInputEl = el('searchInput');
const clearSearchBtn = el('clearSearchBtn');
const qaChipsEl = el('qaChips');
const qaAnswerBoxEl = el('qaAnswerBox');
const qaQuestionTitleEl = el('qaQuestionTitle');
const qaAnswerTextEl = el('qaAnswerText');
const categoryTabsEl = el('categoryTabs');
const resultCountTextEl = el('resultCountText');
const favFilterBtn = el('favFilterBtn');
const catalogListEl = el('catalogList');
const subVariantBarEl = el('subVariantBar');
const dossierContentEl = el('dossierContent');

const explodeSliderEl = el('explodeSlider');
const explodeValueTextEl = el('explodeValueText');
const playBuildBtn = el('playBuildBtn');
const buildToastEl = el('buildToast');
const buildStepBadgeEl = el('buildStepBadge');
const buildPartTitleEl = el('buildPartTitle');
const buildPartDescEl = el('buildPartDesc');

const langToggleBtn = el('langToggleBtn');
const snowToggleBtn = el('snowToggleBtn');
const quizToggleBtn = el('quizToggleBtn');
const quizBannerEl = el('quizBanner');
const quizScoreTextEl = el('quizScoreText');
const quizPromptTextEl = el('quizPromptText');
const quizFeedbackTextEl = el('quizFeedbackText');

// Mount 3D Stage Engine (`let atlas` declared upfront so synchronous init callbacks never hit TDZ)
let atlas = null;
atlas = mountDougongAtlas(canvasHostEl, {
  assembly: initAssembly,
  componentId: initComponent,
  material: initMaterial,
  view: 'iso',
  explode: initExplode,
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
  onSnowChange: (enabled) => {
    snowToggleBtn.classList.toggle('active', enabled);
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
      currentLang === 'en' ? status.part?.enName || '' : status.subLabel || status.part?.name || '';
    buildPartDescEl.textContent = loc?.tierLabel || '';
    if (status.part) {
      renderDossier(status.part);
      highlightCatalogSelection(status.part.id);
    }
  },
  onQuizAttempt: ({ correct, clickedItem, targetItem }) => {
    quizState.attemptCount += 1;
    quizFeedbackTextEl.hidden = false;
    const locTarget = localizeItem(targetItem, currentLang);
    const locClicked = localizeItem(clickedItem, currentLang);
    if (correct) {
      quizState.correctCount += 1;
      quizState.streak += 1;
      quizFeedbackTextEl.className = 'quiz-feedback';
      quizFeedbackTextEl.textContent =
        currentLang === 'en'
          ? `✅ Spot on! [${targetItem?.enName}] — ${locTarget?.spottingTip.slice(0, 88)}…`
          : `✅ 慧眼识构！正是【${targetItem?.name}】——${targetItem?.spottingTip.slice(0, 56)}…`;
      if (targetItem) renderDossier(targetItem);
      updateQuizScoreUI();
      setTimeout(() => {
        if (quizState.active) pickNextQuizQuestion();
      }, 1600);
    } else {
      quizState.streak = 0;
      quizFeedbackTextEl.className = 'quiz-feedback wrong';
      quizFeedbackTextEl.textContent =
        currentLang === 'en'
          ? `❌ That was [${locClicked?.enName || 'another part'}]. Try finding [${targetItem?.enName}]! (Click Hint if needed)`
          : `❌ 刚才点到的是【${clickedItem?.name || '其他构件'}】，再仔细找找【${targetItem?.name}】！（可点右上角口诀提示）`;
      updateQuizScoreUI();
    }
  },
});

// Sync initial slider UI
explodeSliderEl.value = String(Math.round(initExplode * 100));
explodeValueTextEl.textContent = `${Math.round(initExplode * 100)}%`;

// Apply UI Chrome Translations (`zh` <-> `en`)
function applyLanguageChrome() {
  const ui = t();
  document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-CN';
  document.title = ui.pageTitle;

  el('brandTitleEl').textContent = ui.brandTitle;
  el('brandSubEl').textContent = ui.brandSub;
  langToggleBtn.textContent = ui.langBtn;
  snowToggleBtn.textContent = ui.snowBtn;
  quizToggleBtn.textContent = ui.quizBtn;
  el('glossaryModalBtn').textContent = ui.glossaryBtn;
  el('contributeModalBtn').textContent = ui.contributeBtn;
  el('githubStarLink').textContent = ui.starBtn;
  el('embedLinkBtn').textContent = ui.embedBtn;

  searchInputEl.placeholder = ui.searchPlaceholder;
  el('qaStripLabel').textContent = ui.qaStripLabel;
  el('closeQaBtn').textContent = ui.collapseBtn;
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

  el('quizTagEl').textContent = ui.quizTag;
  el('quizHintBtn').textContent = ui.quizHintBtn;
  el('quizNextBtn').textContent = ui.quizNextBtn;
  el('quizExitBtn').textContent = ui.quizExitBtn;

  atlas.setLanguage(currentLang);
  renderQaPresets();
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

  const allTabs = [
    { id: 'all', name: ui.allCatalogTab, count: counts.all },
    ...categories.map((c) => ({
      id: c.id,
      name: currentLang === 'en' ? enShortCat[c.id] || c.enName : c.name,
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

// Render Hot Field Q&A Presets
function renderQaPresets() {
  qaChipsEl.innerHTML = '';
  for (const qa of fieldQaPresets.slice(0, 6)) {
    const qaEn = FIELD_QA_EN[qa.id];
    const label = currentLang === 'en' && qaEn ? qaEn.shortLabel : qa.shortLabel;
    const question = currentLang === 'en' && qaEn ? qaEn.question : qa.question;
    const answer = currentLang === 'en' && qaEn ? qaEn.answer : qa.answer;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `qa-chip${activeQaId === qa.id ? ' active' : ''}`;
    btn.textContent = label;
    btn.onclick = () => {
      activeQaId = qa.id;
      document.querySelectorAll('.qa-chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      qaAnswerBoxEl.hidden = false;
      qaQuestionTitleEl.textContent = question;
      qaAnswerTextEl.textContent = answer;
      atlas.selectComponent(qa.targetId, { focus: true });
      if (qa.id === 'qa-seismic' || qa.id === 'qa-ang') {
        atlas.setExplode(0.45);
      }
    };
    qaChipsEl.appendChild(btn);

    if (activeQaId === qa.id && !qaAnswerBoxEl.hidden) {
      qaQuestionTitleEl.textContent = question;
      qaAnswerTextEl.textContent = answer;
    }
  }
}

el('closeQaBtn').onclick = () => {
  activeQaId = null;
  qaAnswerBoxEl.hidden = true;
  document.querySelectorAll('.qa-chip').forEach((b) => b.classList.remove('active'));
};

// Render Scrollable Left Catalog List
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
    empty.style.cssText = 'padding:18px 10px;text-align:center;color:var(--text-dim);font-size:12px;';
    empty.textContent = ui.emptySearch;
    catalogListEl.appendChild(empty);
    return;
  }

  for (const item of results) {
    const loc = localizeItem(item, currentLang);
    const card = document.createElement('div');
    card.className = `catalog-card${item.id === selectedId ? ' selected' : ''}`;
    card.dataset.itemId = item.id;
    card.setAttribute('role', 'option');

    const catObj = categoryById[item.category];
    const catName = currentLang === 'en' ? catObj?.enName.split(' ')[0] || item.category : catObj?.name || item.category;
    const isFav = favoritesSet.has(item.id);
    const mainTitle = currentLang === 'en' ? item.enName.split('(')[0].trim() : item.name;
    const subLine =
      currentLang === 'en'
        ? `${item.name} · ${loc.songTerm.split('(')[0].trim()}`
        : `宋·${item.songTerm.split(/[（·]/)[0].trim()} ｜ 清·${item.qingTerm.split(/[（·]/)[0].trim()}`;

    card.innerHTML = `
      <div class="card-order-badge">${String(item.buildOrder).padStart(2, '0')}</div>
      <div class="card-main">
        <div class="card-title-row">
          <strong>${mainTitle}</strong>
          <span class="card-cat-pill">${catName}</span>
        </div>
        <div class="card-sub-row">${subLine}</div>
      </div>
      <button class="fav-star-btn${isFav ? ' favorited' : ''}" type="button" title="Bookmark" aria-label="Bookmark">
        ${isFav ? '★' : '☆'}
      </button>
    `;

    card.onclick = (ev) => {
      if (ev.target.closest('.fav-star-btn')) return;
      atlas.selectComponent(item.id, { focus: false });
    };

    const starBtn = card.querySelector('.fav-star-btn');
    starBtn.onclick = (ev) => {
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
      const text = currentLang === 'en' && enLab ? `${enLab.name} · ${enLab.badge}` : `${rv.name} · ${rv.badge}`;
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
      const text = currentLang === 'en' && enLab ? `${enLab.name} · ${enLab.badge}` : `${jv.name} · ${jv.badge}`;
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

// Render Right Structural Mechanics & Song-Qing Dossier
function renderDossier(rawItem) {
  if (!rawItem) return;
  const ui = t();
  const item = localizeItem(rawItem, currentLang);
  const cat = categoryById[rawItem.category];
  const catTitle = currentLang === 'en' ? cat?.enName || 'Timber Architecture' : cat?.name || '营造构件';
  const isFav = favoritesSet.has(rawItem.id);

  const relatedLandmarks =
    rawItem.category === 'landmark'
      ? landmarks.filter((l) => l.id !== rawItem.id).slice(0, 4)
      : landmarks.filter((l) => l.assembly === rawItem.assembly || l.linkedPartId === rawItem.id).slice(0, 4);

  const headingTitle = currentLang === 'en' ? rawItem.enName : rawItem.name;
  const headingSub = currentLang === 'en' ? `${rawItem.name} · ${rawItem.pinyin}` : `${rawItem.pinyin} · ${rawItem.enName}`;

  dossierContentEl.innerHTML = `
    <div class="dossier-top-meta">
      <span class="dossier-seal-tag">${catTitle} · ${item.tierLabel}</span>
      <button id="dossierFavBtn" class="dossier-fav-btn" type="button">
        ${isFav ? ui.dossierFavOn : ui.dossierFavOff}
      </button>
    </div>

    <div class="dossier-title-block">
      <h2>${headingTitle}</h2>
      <div class="dossier-pinyin">${headingSub}</div>
    </div>

    <div class="song-qing-box">
      <div class="sq-col song">
        <span>${ui.dossierSongLabel}</span>
        <strong>${item.songTerm}</strong>
      </div>
      <div class="sq-col qing">
        <span>${ui.dossierQingLabel}</span>
        <strong>${item.qingTerm}</strong>
      </div>
      <div class="caifen-bar">
        <strong>${ui.dossierCaiFenLabel}</strong>${item.caiFenSpec}
      </div>
    </div>

    <div class="spotting-callout">
      <div class="callout-title">${ui.dossierSpottingTitle}</div>
      <p>${item.spottingTip}</p>
    </div>

    <div class="dossier-card">
      <h3>
        <span>${ui.dossierMechanicsTitle}</span>
        <button id="dossierXrayBtn" class="xray-jump-btn" type="button">${ui.dossierXrayBtn}</button>
      </h3>
      <p>${item.mechanicsRole}</p>
    </div>

    <div class="dossier-card">
      <h3><span>${ui.dossierMortiseTitle}</span></h3>
      <p>${item.mortiseDetail}</p>
    </div>

    <div class="dossier-card">
      <h3><span>${ui.dossierDynastyTitle}</span></h3>
      <p>${item.dynastyNote}</p>
      <div class="landmark-links">
        ${relatedLandmarks
          .map((lm) => {
            const lmLabel = currentLang === 'en' ? lm.enName.split('(')[0].trim() : lm.name.split('（')[0];
            return `<button class="landmark-jump-chip" type="button" data-lm="${lm.id}">🏯 ${lmLabel}</button>`;
          })
          .join('')}
      </div>
    </div>
  `;

  const favBtn = el('dossierFavBtn');
  if (favBtn) favBtn.onclick = () => toggleFavorite(rawItem.id);

  const xrayBtn = el('dossierXrayBtn');
  if (xrayBtn) {
    xrayBtn.onclick = () => {
      const next = atlas.getMaterialMode() === 'load-xray' ? 'timber' : 'load-xray';
      atlas.setMaterialMode(next);
    };
  }

  dossierContentEl.querySelectorAll('[data-lm]').forEach((btn) => {
    btn.onclick = () => atlas.selectComponent(btn.dataset.lm, { focus: true });
  });
}

// Quiz Engine Controls (`🏯 营造大匠识构测验`)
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
  quizState.active = !quizState.active;
  quizToggleBtn.classList.toggle('active', quizState.active);
  quizBannerEl.hidden = !quizState.active;

  if (quizState.active) {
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

// Stage HUD Bindings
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
  atlas.setExplode(pct / 100);
};

document.querySelectorAll('[data-snap]').forEach((btn) => {
  btn.onclick = () => {
    const pct = Number(btn.dataset.snap) || 0;
    if (atlas.isAssemblyPlaying()) atlas.stopAssemblyPlay();
    atlas.setExplode(pct / 100);
  };
});

playBuildBtn.onclick = () => {
  if (quizState.active) toggleQuizMode();
  if (atlas.isAssemblyPlaying()) {
    atlas.stopAssemblyPlay();
  } else {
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

// Studio Poster Snapshot Exporter (`📸 导出古建海报 PNG`)
function exportStudioPoster() {
  const glCanvas = atlas.renderFrameToCanvas();
  if (!glCanvas) return;

  const rawItem = atlas.getSelected() || atlasItems[0];
  const loc = localizeItem(rawItem, currentLang);
  const ui = t();
  const isInk = atlas.getMaterialMode() === 'ink-line';

  const W = 1920;
  const H = 1200;
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d');
  if (!ctx) return;

  // 1. Museum Lacquer or Song Parchment Backdrop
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

  // 2. Composite Live 3D WebGL Frame Preserving Aspect Ratio
  const srcRatio = glCanvas.width / Math.max(1, glCanvas.height);
  const dstRatio = W / H;
  let drawW = W;
  let drawH = H;
  if (srcRatio > dstRatio) {
    drawH = W / srcRatio;
  } else {
    drawW = H * srcRatio;
  }
  const dx = (W - drawW) * 0.5;
  const dy = (H - drawH) * 0.45;
  ctx.drawImage(glCanvas, dx, dy, drawW, drawH);

  // 3. Double Architectural Border Frame
  ctx.strokeStyle = isInk ? 'rgba(92, 58, 32, 0.55)' : 'rgba(223, 177, 96, 0.48)';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, W - 64, H - 64);
  ctx.lineWidth = 1;
  ctx.strokeRect(42, 42, W - 84, H - 84);

  // 4. Top-Left Cinnabar Chop Seal (`观构`) + Header Title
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
    `宋《营造法式》：${rawItem.songTerm}   ｜   清《工程做法》：${rawItem.qingTerm}   ｜   拆解 ${Math.round(atlas.getExplode() * 100)}%`,
    162,
    134
  );

  // 5. Bottom Museum Plaque with 3-Second Field Spotting Tip & Open-Source URL
  ctx.fillStyle = isInk ? 'rgba(244, 235, 218, 0.9)' : 'rgba(20, 14, 10, 0.86)';
  ctx.fillRect(64, H - 178, W - 128, 116);
  ctx.strokeStyle = '#dfb160';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(64, H - 178, W - 128, 116);

  ctx.fillStyle = isInk ? '#9e2b1c' : '#f4cc80';
  ctx.font = 'bold 20px "PingFang SC", sans-serif';
  ctx.fillText(ui.dossierSpottingTitle, 90, H - 140);

  ctx.fillStyle = isInk ? '#261a12' : '#efe4d0';
  ctx.font = '19px "PingFang SC", sans-serif';
  const tipClean = loc.spottingTip.length > 92 ? `${loc.spottingTip.slice(0, 92)}…` : loc.spottingTip;
  ctx.fillText(tipClean, 90, H - 106);

  ctx.fillStyle = isInk ? '#5e4937' : '#9de0d4';
  ctx.font = '17px "SF Mono", Menlo, monospace';
  ctx.textAlign = 'right';
  ctx.fillText('https://aicuc.github.io/dougong-3d-atlas/  ·  github.com/aicuc/dougong-3d-atlas', W - 88, H - 76);

  const link = document.createElement('a');
  link.download = `guangou-${rawItem.id.toLowerCase()}-poster.png`;
  link.href = out.toDataURL('image/png');
  link.click();
}

el('posterExportBtn').onclick = exportStudioPoster;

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
  const grid = el('caiFenGrid');
  grid.innerHTML = caiFenGrades
    .map(
      (g) => `
      <div class="caifen-card">
        <strong>${g.grade}</strong>
        <div class="ratio">${g.ratio}</div>
        <p>${g.usage}</p>
        <p>${g.fenNote}</p>
      </div>
    `
    )
    .join('');

  const tbody = el('glossaryTableBody');
  tbody.innerHTML = songQingGlossary
    .map(
      (row) => `
      <tr>
        <td><strong>${row.aspect}</strong></td>
        <td>${row.song}</td>
        <td>${row.qing}</td>
        <td>${row.insight}</td>
      </tr>
    `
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

// Zero-Code Contributor Wizard Modal (`➕ 贡献构件 / Fork`)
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
    `- **ID**: \`${record.id}\``,
    `- **Category**: \`${record.category}\``,
    `- **Target Data File**: \`${targetFile}\``,
    ``,
    `### Generated GuanGou JSON Schema`,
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
  contribFields.song.value = '宋代钩头楔钉续木法（东渡日本演化为金轮继）';
  contribFields.qing.value = '金轮继 / Keyed Tension Beam Splice';
  contribFields.mechanics.value =
    '两根完全同形的T字暗榫木柱/大梁对接后敲入中央栓木，可同时承受双向弯矩、扭转与强轴向拉力。';
  contribFields.spotting.value =
    '四面仅见一道十字折线与一枚中央小木楔，拔出木楔即可无损替换腐朽柱根！';
  updateContribWizardPreview();
};

el('presetFeiyunBtn').onclick = () => {
  contribFields.cat.value = 'landmark';
  contribFields.id.value = 'LM-FEIYUN';
  contribFields.pinyin.value = 'Wànróng Fēiyúnlóu';
  contribFields.name.value = '山西万荣东岳庙飞云楼（明）';
  contribFields.enName.value = 'Wanrong Feiyun Timber Pavilion (Ming Dynasty)';
  contribFields.song.value = '三层四出抱厦十字九脊顶 · 345组云朵斗拱';
  contribFields.qing.value = '纯木无钉十字歇山顶楼阁（与应县木塔并称“南楼北塔”）';
  contribFields.mechanics.value =
    '通高23.19米，四根通天大木柱直贯三层，外围345组密集斗拱与十字歇山32只翼角相互拉结平衡风振。';
  contribFields.spotting.value =
    '谚语“万荣有个飞云楼，半截插在云里头”！32个飞檐翼角像千手观音般向四面八方凌空展翅！';
  updateContribWizardPreview();
};

el('copyContribJsonBtn').onclick = async () => {
  try {
    await navigator.clipboard.writeText(contribJsonPreviewEl.textContent || '');
    const toast = el('copyToast');
    toast.hidden = false;
    setTimeout(() => {
      toast.hidden = true;
    }, 2200);
  } catch {
    // Fallback selection if clipboard API is restricted
    const range = document.createRange();
    range.selectNodeContents(contribJsonPreviewEl);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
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
