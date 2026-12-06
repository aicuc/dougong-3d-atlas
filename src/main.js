/**
 * Main Standalone Museum Application Controller for GuanGou (观构).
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
} from './data/index.js';
import {
  mountDougongAtlas,
  ROOF_VARIANTS,
  JOINT_VARIANTS,
} from './scene/dougong-scene.js';

const FAVORITES_STORAGE_KEY = 'guangou_favorites_v1';

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : ['DG-XIAANG-1', 'DG-LUDOU', 'RF-WUDIAN', 'RB-XINGSHI', 'MT-YANWEI', 'LM-FOGUANG'];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set(['DG-XIAANG-1', 'DG-LUDOU']);
  }
}

function saveFavorites(set) {
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    // Ignore storage quota / private browsing errors
  }
}

const favoritesSet = loadFavorites();
let activeCategory = 'all';
let favOnly = false;
let searchQuery = '';
let labelsVisible = true;
let autoRotateActive = false;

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

const snowToggleBtn = el('snowToggleBtn');
const quizToggleBtn = el('quizToggleBtn');
const quizBannerEl = el('quizBanner');
const quizScoreTextEl = el('quizScoreText');
const quizPromptTextEl = el('quizPromptText');
const quizFeedbackTextEl = el('quizFeedbackText');

// Mount 3D Stage Engine
const atlas = mountDougongAtlas(canvasHostEl, {
  assembly: 'dougong',
  componentId: 'DG-XIAANG-1',
  material: 'timber',
  view: 'iso',
  explode: 0.28,
  showLabels: true,
  showLines: true,
  overlays: {
    leaderSvgEl: el('leaderSvg'),
    labelsEl: el('labelsLayer'),
    hoverTipEl: el('hoverTip'),
  },
  onSelect: (item) => {
    renderDossier(item);
    highlightCatalogSelection(item.id);
    syncAssemblyTabs();
    renderSubVariantBar();
  },
  onAssemblyChange: ({ assembly }) => {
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
    if (!status.active) {
      buildToastEl.hidden = true;
      playBuildBtn.classList.remove('playing');
      playBuildBtn.textContent = '▶ 逐层营造演示';
      return;
    }
    playBuildBtn.classList.add('playing');
    playBuildBtn.textContent = '⏹ 停止营造演示';
    buildToastEl.hidden = false;
    buildStepBadgeEl.textContent = `营造第 ${status.step} / ${status.total} 步`;
    buildPartTitleEl.textContent = status.subLabel || status.part?.name || '';
    buildPartDescEl.textContent = status.part?.tierLabel || '';
    if (status.part) {
      renderDossier(status.part);
      highlightCatalogSelection(status.part.id);
    }
  },
  onQuizAttempt: ({ correct, clickedItem, targetItem }) => {
    quizState.attemptCount += 1;
    quizFeedbackTextEl.hidden = false;
    if (correct) {
      quizState.correctCount += 1;
      quizState.streak += 1;
      quizFeedbackTextEl.className = 'quiz-feedback';
      quizFeedbackTextEl.textContent = `✅ 慧眼识构！正是【${targetItem?.name}】——${targetItem?.spottingTip.slice(0, 56)}…`;
      if (targetItem) renderDossier(targetItem);
      updateQuizScoreUI();
      setTimeout(() => {
        if (quizState.active) pickNextQuizQuestion();
      }, 1600);
    } else {
      quizState.streak = 0;
      quizFeedbackTextEl.className = 'quiz-feedback wrong';
      quizFeedbackTextEl.textContent = `❌ 刚才点到的是【${clickedItem?.name || '其他构件'}】，再仔细找找【${targetItem?.name}】！（可点右上角口诀提示）`;
      updateQuizScoreUI();
    }
  },
});

// Render Category Tabs
function renderCategoryTabs() {
  const counts = { all: atlasItems.length };
  for (const cat of categories) {
    counts[cat.id] = atlasItems.filter((i) => i.category === cat.id).length;
  }

  const allTabs = [
    { id: 'all', name: '全部典藏', count: counts.all },
    ...categories.map((c) => ({ id: c.id, name: c.name, count: counts[c.id] })),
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
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'qa-chip';
    btn.textContent = qa.shortLabel;
    btn.onclick = () => {
      document.querySelectorAll('.qa-chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      qaAnswerBoxEl.hidden = false;
      qaQuestionTitleEl.textContent = qa.question;
      qaAnswerTextEl.textContent = qa.answer;
      atlas.selectComponent(qa.targetId, { focus: true });
      if (qa.id === 'qa-seismic' || qa.id === 'qa-ang') {
        atlas.setExplode(0.42);
      }
    };
    qaChipsEl.appendChild(btn);
  }
}

el('closeQaBtn').onclick = () => {
  qaAnswerBoxEl.hidden = true;
  document.querySelectorAll('.qa-chip').forEach((b) => b.classList.remove('active'));
};

// Render Scrollable Left Catalog List
function renderCatalogList() {
  const results = searchAtlas(searchQuery, {
    category: activeCategory,
    favoritesSet: favOnly ? favoritesSet : null,
  });

  resultCountTextEl.textContent = searchQuery
    ? `检索到 ${results.length} 项匹配规制`
    : favOnly
    ? `已收藏 ${results.length} 项重点构件`
    : `共 ${results.length} 项古建规制典藏`;

  catalogListEl.innerHTML = '';
  const selectedId = atlas.getSelected()?.id;

  if (results.length === 0) {
    const empty = document.createElement('div');
    empty.style.cssText = 'padding:18px 10px;text-align:center;color:var(--text-dim);font-size:12px;';
    empty.textContent = '未找到匹配构件，试试搜“下昂”、“鸱吻”、“燕尾榫”或“佛光寺”。';
    catalogListEl.appendChild(empty);
    return;
  }

  for (const item of results) {
    const card = document.createElement('div');
    card.className = `catalog-card${item.id === selectedId ? ' selected' : ''}`;
    card.dataset.itemId = item.id;
    card.setAttribute('role', 'option');

    const catName = categoryById[item.category]?.name || item.category;
    const isFav = favoritesSet.has(item.id);
    const shortSong = item.songTerm.split(/[（·]/)[0].trim();
    const shortQing = item.qingTerm.split(/[（·]/)[0].trim();

    card.innerHTML = `
      <div class="card-order-badge">${String(item.buildOrder).padStart(2, '0')}</div>
      <div class="card-main">
        <div class="card-title-row">
          <strong>${item.name}</strong>
          <span class="card-cat-pill">${catName}</span>
        </div>
        <div class="card-sub-row">宋·${shortSong} ｜ 清·${shortQing}</div>
      </div>
      <button class="fav-star-btn${isFav ? ' favorited' : ''}" type="button" title="收藏此构件" aria-label="收藏">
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
    const match = card.dataset.itemId === itemId;
    card.classList.toggle('selected', match);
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
    const quickIds = [
      { id: 'DG-LUDOU', label: '栌斗底座' },
      { id: 'DG-HUAGONG-1', label: '双抄华栱' },
      { id: 'DG-XIAANG-1', label: '下昂杠杆' },
      { id: 'DG-SHUATOU', label: '蚂蚱耍头' },
      { id: 'DG-LIAOYAN', label: '橑檐槫飞椽' },
    ];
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
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `variant-chip${selected?.subVariant === rv.id || selected?.id === rv.itemId ? ' active' : ''}`;
      btn.textContent = `${rv.name} · ${rv.badge}`;
      btn.onclick = () => atlas.setRoofVariant(rv.id);
      subVariantBarEl.appendChild(btn);
    }
  } else if (mode === 'joint') {
    for (const jv of JOINT_VARIANTS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `variant-chip${selected?.id === jv.itemId ? ' active' : ''}`;
      btn.textContent = `${jv.name} · ${jv.badge}`;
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
function renderDossier(item) {
  if (!item) return;
  const cat = categoryById[item.category];
  const isFav = favoritesSet.has(item.id);

  // Suggest related extant landmarks
  const relatedLandmarks =
    item.category === 'landmark'
      ? landmarks.filter((l) => l.id !== item.id).slice(0, 4)
      : landmarks.filter((l) => l.assembly === item.assembly || l.linkedPartId === item.id).slice(0, 4);

  dossierContentEl.innerHTML = `
    <div class="dossier-top-meta">
      <span class="dossier-seal-tag">${cat?.name || '营造构件'} · ${item.tierLabel}</span>
      <button id="dossierFavBtn" class="dossier-fav-btn" type="button">
        ${isFav ? '★ 已入典藏' : '☆ 收入典藏'}
      </button>
    </div>

    <div class="dossier-title-block">
      <h2>${item.name}</h2>
      <div class="dossier-pinyin">${item.pinyin} · ${item.enName}</div>
    </div>

    <div class="song-qing-box">
      <div class="sq-col song">
        <span>宋《营造法式》定名</span>
        <strong>${item.songTerm}</strong>
      </div>
      <div class="sq-col qing">
        <span>清《工程做法》对照</span>
        <strong>${item.qingTerm}</strong>
      </div>
      <div class="caifen-bar">
        <strong>📏 材分规制：</strong>${item.caiFenSpec}
      </div>
    </div>

    <div class="spotting-callout">
      <div class="callout-title">⚡ 去山西 / 故宫现场一眼认出口诀</div>
      <p>${item.spottingTip}</p>
    </div>

    <div class="dossier-card">
      <h3>
        <span>⚖️ 结构力学与无钉抗震传力</span>
        <button id="dossierXrayBtn" class="xray-jump-btn" type="button">🔍 切换力学透视</button>
      </h3>
      <p>${item.mechanicsRole}</p>
    </div>

    <div class="dossier-card">
      <h3><span>🪚 榫卯暗口与节点咬合</span></h3>
      <p>${item.mortiseDetail}</p>
    </div>

    <div class="dossier-card">
      <h3><span>🏛️ 唐辽宋金 vs 明清演变与实证名殿</span></h3>
      <p>${item.dynastyNote}</p>
      <div class="landmark-links">
        ${relatedLandmarks
          .map(
            (lm) =>
              `<button class="landmark-jump-chip" type="button" data-lm="${lm.id}">🏯 ${lm.name.split('（')[0]}</button>`
          )
          .join('')}
      </div>
    </div>
  `;

  const favBtn = el('dossierFavBtn');
  if (favBtn) favBtn.onclick = () => toggleFavorite(item.id);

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
  const acc =
    quizState.attemptCount > 0 ? `${Math.round((quizState.correctCount / quizState.attemptCount) * 100)}%` : '—';
  quizScoreTextEl.textContent = `答对 ${quizState.correctCount}/${quizState.attemptCount} (${acc}) · 连对 🔥 ${quizState.streak}`;
}

function pickNextQuizQuestion() {
  if (quizState.pool.length === 0) {
    quizState.pool = getQuizPool('all');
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
    quizState.pool = getQuizPool(atlas.getAssembly());
    if (quizState.pool.length < 4) quizState.pool = getQuizPool('all');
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
  quizFeedbackTextEl.textContent = `💡 识构口诀：${quizState.current.hint}`;
};

// Stage HUD Bindings
document.querySelectorAll('.assembly-tab').forEach((btn) => {
  btn.onclick = () => {
    if (quizState.active) toggleQuizMode();
    atlas.setAssembly(btn.dataset.assembly);
    if (btn.dataset.assembly === 'joint') {
      atlas.setExplode(0.45);
    } else if (btn.dataset.assembly === 'dougong') {
      atlas.setExplode(0.28);
    } else {
      atlas.setExplode(0.18);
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
  favOnly = !favOnly;
  favFilterBtn.classList.toggle('active', favOnly);
  favFilterBtn.textContent = favOnly ? '★ 全部典藏' : '☆ 仅看收藏';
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

window.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && !glossaryModalEl.hidden) {
    glossaryModalEl.hidden = true;
  }
});

// Boot UI
populateGlossaryModal();
renderQaPresets();
renderCategoryTabs();
renderCatalogList();
renderSubVariantBar();
renderDossier(atlas.getSelected());
