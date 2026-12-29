/**
 * Bilingual (`zh` / `en`) Internationalization Dictionary & Architectural Translations
 * for GuanGou (观构) v1.1.0 — tailored for global woodworkers, architects, and 3D WebGL enthusiasts.
 */

export const SUPPORTED_LANGS = ['zh', 'en'];

export const UI_STRINGS = {
  zh: {
    pageTitle: '观构 GuanGou · 3D 古建木构「斗拱 · 榫卯 · 抗震」交互实验室',
    brandTitle: '观构 · 3D 古建木构交互实验室',
    brandSub: '',
    langBtn: '🌐 EN',
    immersiveOn: '⇄ 收起侧栏',
    immersiveOff: '⇄ 展开侧栏',
    soundOn: '🔊 音效',
    soundOff: '🔇 静音',
    snowBtn: '❄️ 落雪',
    snapBtn: '🧩 亲手拼装',
    snapExitBtn: '⏹ 退出拼装',
    quizBtn: '🏯 盲测',
    glossaryBtn: '📜 宋清表',
    contributeBtn: '➕ 贡献',
    starBtn: '⭐ Star',
    embedBtn: '🧩 组件',
    searchPlaceholder: '搜构件 / 榫卯 / 名殿…',
    qaStripLabel: '🔥 1秒实测：',
    collapseBtn: '✕',
    allCatalogTab: '全部',
    favOnlyOff: '☆ 收藏',
    favOnlyOn: '★ 全部',
    resultCountSearch: (n) => `${n} 项匹配`,
    resultCountFav: (n) => `${n} 项收藏`,
    resultCountAll: (n) => `${n} 项木构`,
    emptySearch: '无匹配，试试“下昂”、“燕尾榫”或“佛光寺”。',
    songPrefix: '宋',
    qingPrefix: '清',
    asm1Kicker: '总成壹',
    asm1Title: '五铺作双下昂斗拱',
    asm2Kicker: '总成贰',
    asm2Title: '五大屋顶与十神兽',
    asm3Kicker: '总成叁',
    asm3Title: '六大榫卯咬合台',
    playBuildStart: '▶ 逐层营造',
    playBuildStop: '⏹ 停止演示',
    buildStepBadge: (s, t) => `第 ${s}/${t} 层`,
    explodeLabel: '拆解',
    snap0: '0%',
    snap45: '45%',
    snap100: '100%',
    seismicLabel: '🌋 抗震实测',
    seismicIdle: '静止',
    seismicUnit: (m) => (m <= 0.05 ? '静止' : `${m.toFixed(1)}级`),
    rigidTelemetry: (m) =>
      m >= 6.8 ? '🔩 铁钉刚接: ⚠️ 剪切折断' : m > 0.2 ? `🔩 铁钉刚接: 应力 ${Math.round(m * 14)}%` : '🔩 铁钉刚接: 常态',
    dougongTelemetry: (m) =>
      m > 0.2
        ? `🪵 榫卯阻尼: 耗能 ${Math.min(86, Math.round(52 + m * 4))}% · 自复位`
        : '🪵 榫卯阻尼: 浮放隔震待命',
    loadLabel: '⚖️ 覆雪荷载',
    loadTelemetry: (l) => `外檐压重 ${(l * 8.2).toFixed(1)}t ⇄ 昂尾配重平衡`,
    matTimber: '楠木',
    matPalace: '琉璃',
    matInk: '墨线',
    matXray: '透视',
    viewIso: '轴测',
    viewWorm: '仰视',
    viewFront: '正视',
    viewSide: '侧剖',
    focusBtn: '⌖ 聚焦',
    labelsBtn: '标注',
    rotateBtn: '旋转',
    posterBtn: '📸 海报',
    objBtn: '⬇ 导出 OBJ',
    quizTag: '🏯 识构盲测',
    quizHintBtn: '💡 提示',
    quizNextBtn: '下一题 →',
    quizExitBtn: '退出',
    quizScore: (c, a, acc, s) => `${c}/${a} (${acc}) · 🔥${s}`,
    quizHoverTitle: '❓ 点击确认此木件',
    quizHoverSub: '盲测进行中',
    snapBannerTag: '🧩 亲手拼装 · 自下而上拍入卯口',
    snapPrompt: (s, t, name) => `第 ${s}/${t} 步：点击悬浮发光件【${name}】拍入卯槽！`,
    snapWrongOrder: (need) => `⚠️ 须自下而上承重！请先拍入【${need}】`,
    snapComplete: '🎉 合龙大吉！零铁钉严丝合缝 — 拉动下方 🌋 8.5级强震试试！',
    dossierFavOn: '★ 已藏',
    dossierFavOff: '☆ 收藏',
    dossierSongLabel: '宋《营造法式》',
    dossierQingLabel: '清《工程做法》',
    dossierCaiFenLabel: '📏 模数：',
    dossierSpottingTitle: '⚡ 一眼识构',
    dossierMechanicsTitle: '⚖️ 传力角色',
    dossierXrayBtn: '🔍 力学流向',
    dossierMortiseTitle: '🪚 榫卯节点',
    dossierDynastyTitle: '🏛️ 时代比例对比',
    sandboxCardTitle: '🎛️ 交互力学实验台',
    deepLoreSummary: '📜 展开《营造法式》详考与现场口诀',
    posterWatermarkSub: '观构 GuanGou · 宋《营造法式》三维古建木构爆炸图谱',
  },
  en: {
    pageTitle: 'GuanGou — Interactive 3D Ancient Timber, Dougong & Seismic Joinery Sandbox',
    brandTitle: 'GuanGou · 3D Timber & Seismic Joinery Lab',
    brandSub: '',
    langBtn: '🌐 中文',
    immersiveOn: '⇄ Full Stage',
    immersiveOff: '⇄ Panels',
    soundOn: '🔊 SFX',
    soundOff: '🔇 Mute',
    snowBtn: '❄️ Snow',
    snapBtn: '🧩 Snap-Build',
    snapExitBtn: '⏹ Exit Snap',
    quizBtn: '🏯 Quiz',
    glossaryBtn: '📜 Song/Qing',
    contributeBtn: '➕ Add Joint',
    starBtn: '⭐ Star',
    embedBtn: '🧩 Embed',
    searchPlaceholder: 'Search joints, brackets, roofs…',
    qaStripLabel: '🔥 1-Click Lab:',
    collapseBtn: '✕',
    allCatalogTab: 'All',
    favOnlyOff: '☆ Saved',
    favOnlyOn: '★ All',
    resultCountSearch: (n) => `${n} matches`,
    resultCountFav: (n) => `${n} saved`,
    resultCountAll: (n) => `${n} timber parts`,
    emptySearch: 'No match. Try "Xia\'ang", "Dovetail", or "Foguang".',
    songPrefix: 'Song',
    qingPrefix: 'Qing',
    asm1Kicker: 'Assembly I',
    asm1Title: 'Tang-Song Dougong',
    asm2Kicker: 'Assembly II',
    asm2Title: 'Roofs & 10 Beasts',
    asm3Kicker: 'Assembly III',
    asm3Title: 'Mortise-Tenon Lab',
    playBuildStart: '▶ Auto-Build',
    playBuildStop: '⏹ Stop',
    buildStepBadge: (s, t) => `Tier ${s}/${t}`,
    explodeLabel: 'Explode',
    snap0: '0%',
    snap45: '45%',
    snap100: '100%',
    seismicLabel: '🌋 Quake Test',
    seismicIdle: 'Calm',
    seismicUnit: (m) => (m <= 0.05 ? 'Calm' : `M${m.toFixed(1)}`),
    rigidTelemetry: (m) =>
      m >= 6.8 ? '🔩 Rigid Nails: ⚠️ SHEARED' : m > 0.2 ? `🔩 Rigid Nails: Stress ${Math.round(m * 14)}%` : '🔩 Rigid Nails: Idle',
    dougongTelemetry: (m) =>
      m > 0.2
        ? `🪵 Joinery Damping: -${Math.min(86, Math.round(52 + m * 4))}% Wave · Self-Reset`
        : '🪵 Joinery Damping: Base-Isolated',
    loadLabel: '⚖️ Roof Load',
    loadTelemetry: (l) => `Eave ${(l * 8.2).toFixed(1)}t ⇄ Lever Counterweight`,
    matTimber: 'Timber',
    matPalace: 'Glaze',
    matInk: 'Ink',
    matXray: 'X-Ray',
    viewIso: '3D Iso',
    viewWorm: 'Upward',
    viewFront: 'Front',
    viewSide: 'Side',
    focusBtn: '⌖ Focus',
    labelsBtn: 'Pins',
    rotateBtn: 'Orbit',
    posterBtn: '📸 Poster',
    objBtn: '⬇ Export OBJ',
    quizTag: '🏯 3D Joinery Quiz',
    quizHintBtn: '💡 Hint',
    quizNextBtn: 'Next →',
    quizExitBtn: 'Exit',
    quizScore: (c, a, acc, s) => `${c}/${a} (${acc}) · 🔥${s}`,
    quizHoverTitle: '❓ Click to submit part',
    quizHoverSub: '3D Quiz Active',
    snapBannerTag: '🧩 Snap-Build · Click Floating Parts Bottom-Up',
    snapPrompt: (s, t, name) => `Step ${s}/${t}: Click glowing [${name}] to snap into mortise!`,
    snapWrongOrder: (need) => `⚠️ Build bottom-up! Snap [${need}] first`,
    snapComplete: '🎉 Frame Locked with Zero Nails! Drag 🌋 Quake Slider to M8.5!',
    dossierFavOn: '★ Saved',
    dossierFavOff: '☆ Save',
    dossierSongLabel: 'Song (1103 AD)',
    dossierQingLabel: 'Qing (1734 AD)',
    dossierCaiFenLabel: '📏 Spec: ',
    dossierSpottingTitle: '⚡ Instant ID',
    dossierMechanicsTitle: '⚖️ Load Role',
    dossierXrayBtn: '🔍 Force Flow',
    dossierMortiseTitle: '🪚 Joinery',
    dossierDynastyTitle: '🏛️ Era Scale Ratio',
    sandboxCardTitle: '🎛️ Live Physics Sandbox',
    deepLoreSummary: '📜 Expand Yingzao Fashi Historical Notes',
    posterWatermarkSub: 'GuanGou · 3D Ancient Timber, Dougong & Mortise-Tenon Exploded Atlas',
  },
};

export const DOUGONG_QUICK_CHIPS = {
  zh: [
    { id: 'DG-LUDOU', label: '栌斗底座' },
    { id: 'DG-HUAGONG-1', label: '双抄华栱' },
    { id: 'DG-XIAANG-1', label: '下昂杠杆' },
    { id: 'DG-SHUATOU', label: '蚂蚱耍头' },
    { id: 'DG-LIAOYAN', label: '橑檐槫飞椽' },
  ],
  en: [
    { id: 'DG-LUDOU', label: 'Ludou Cap Block' },
    { id: 'DG-HUAGONG-1', label: 'Huagong Cantilever' },
    { id: 'DG-XIAANG-1', label: "Xia'ang Seesaw Lever" },
    { id: 'DG-SHUATOU', label: 'Shuatou Nose' },
    { id: 'DG-LIAOYAN', label: 'Eave Purlin & Rafters' },
  ],
};

export const VARIANT_LABELS_EN = {
  wudian: { name: 'Wudian Hip Roof', badge: 'Supreme 5-Ridge' },
  xieshan: { name: 'Xieshan Hip-Gable', badge: '9-Ridge Classic' },
  xuanshan: { name: 'Xuanshan Overhang', badge: 'Cantilever Gable' },
  yingshan: { name: 'Yingshan Flush Gable', badge: 'Fireproof Wall' },
  zanjian: { name: 'Zanjian Pavilion', badge: 'Pyramidal Finial' },
  yanwei: { name: 'Dovetail (Yanwei)', badge: 'Tension-Lock' },
  zongjiao: { name: '3-Way Miter (Zongjiao)', badge: 'Hidden End-Grain' },
  xieding: { name: 'Wedged Scarf (Xieding)', badge: 'Beam Splice' },
  baojian: { name: 'Shoulder Clasp (Baojian)', badge: 'Round-Column Fit' },
  chuandai: { name: 'Sliding Batten (Chuandai)', badge: 'Seasonal Expansion' },
  guanjiao: { name: 'Column Foot (Guanjiao)', badge: 'Seismic Rocking' },
};

export const FIELD_QA_EN = {
  'qa-dynasty': {
    shortLabel: 'Tang-Song vs Ming-Qing in 3s',
    question: 'How do you tell a 1,000-year-old Tang/Song hall from a Ming/Qing hall in 3 seconds?',
    answer:
      'Look straight at the Dougong brackets atop the columns: (1) Scale — Tang/Liao/Song brackets are massive structural cantilevers up to 1/2 the column height with only 1–2 sets per bay; Ming/Qing brackets shrink to 1/5 the column height in dense decorative friezes of 6–8 per bay. (2) Lever Beak — Tang/Song Xia\'ang are true diagonal seesaw levers piercing up into interior beams; Ming/Qing use curved decorative false beaks. (3) Roof Curve — Tang/Song eaves sweep gently far outward; Ming/Qing roofs pitch steeply.',
  },
  'qa-seismic': {
    shortLabel: 'Nail-Free M8 Seismic Secret',
    question: 'How do Chinese timber halls survive Magnitude 8 earthquakes without a single iron nail?',
    answer:
      'Three passive base-isolation & damping layers: (1) Floating Column Feet (Guanjiaosun) rest unbolted on stone plinths, allowing the entire hall to micro-slide and rock during shear waves; (2) Dovetail Architraves (Yanweisun) lock column tops into an unbreakable tension ring; (3) Hundreds of interlocking Dougong blocks rub together via Coulomb friction like automotive shock absorbers, dissipating seismic energy before roof dead-weight resets the frame!',
  },
  'qa-ang': {
    shortLabel: "Xia'ang Seesaw Lever",
    question: 'What is "Xia\'ang" and why is it a 1,000-year-old structural seesaw lever?',
    answer:
      'Xia\'ang is the long diagonal timber piercing through a Dougong set at ~32°. Pivoting on the column-top Huagong fulcrum, its outer sliced-bamboo beak props up tons of overhanging eave tiles 4 meters out, while its long inner tail is pinned down by heavy interior tie-beams—using interior roof weight as a counterweight to effortlessly cantilever sweeping flying eaves!',
  },
  'qa-roof-diff': {
    shortLabel: 'Wudian vs Xieshan Roofs',
    question: 'How do you instantly distinguish a Wudian Hip Roof from a Xieshan Nine-Ridge Roof?',
    answer:
      'Walk to the side (gable end) of the building: if four continuous tiled slopes sweep all the way down with no triangular gable wall exposed (5 ridges total), it is the supreme imperial Wudian Hip Roof (e.g., Hall of Supreme Harmony). If the roof drops halfway, reveals a carved triangular wooden gable ("Sanhua"), and flares out into a lower skirt eave (9 ridges total), it is the iconic Xieshan Hip-and-Gable Roof!',
  },
  'qa-beasts': {
    shortLabel: '10 Ridge Beasts & Xingshi',
    question: 'Why are mythical figurines lined up on palace roof corners, and what is Xingshi?',
    answer:
      'Led by the Immortal Riding a Phoenix (covering the critical iron bolt at the corner beam tip), odd-numbered glazed beasts (1, 3, 5, 7, 9) serve as waterproof caps sealing the iron nails that pin ridge tiles against wind uplift! Only the Hall of Supreme Harmony in the Forbidden City has a 10th beast: Xingshi, a winged thunder-god monkey holding a vajra staff to guard against lightning fires.',
  },
  'qa-curve': {
    shortLabel: 'Why Concave Curved Roofs?',
    question: 'Why are Chinese ancient roofs concave curves ("Juzhe") instead of straight triangles?',
    answer:
      'Codified as "Juzhe" in the 1103 Song Yingzao Fashi: a steep upper pitch accelerates rain and melting snow rapidly downward, while the gentle flared lower eave launches water meters clear of the wooden columns and foundation like a ski jump—while simultaneously letting low winter sunlight reach deep inside the hall!',
  },
  'qa-yingxian': {
    shortLabel: '67m Yingxian Timber Pagoda',
    question: 'How has the 67-meter nail-free Yingxian Timber Pagoda stood since 1056 AD?',
    answer:
      'Built in 1056 AD with 3,000 m³ of pine and zero nails, it pioneered the modern "tube-in-tube + alternating stiff/flexible stories" skyscraper concept: 5 visible flexible colonnade stories with 54 types of energy-dissipating Dougong alternate with 4 hidden mezzanine rings braced with diagonal timber trusses ("Ming-Wu An-Si"), surviving 7-day Magnitude 6.5+ earthquakes and artillery hits!',
  },
  'qa-sunmao': {
    shortLabel: 'Dovetail vs 3-Way Miter',
    question: 'What makes the Yanwei Dovetail and Zongjiao 3-Way Miter joints mechanical marvels?',
    answer:
      'The Yanwei Dovetail flares wider at its tip so horizontal seismic pull only wedges it tighter into the column head—once capped by a Ludou block above, it cannot escape in any axis. The Zongjiao 3-Way Miter brings X, Y, and Z rails together along twin 45° beveled shoulders hiding staggered internal tenons, leaving zero exposed end-grain on all three faces!',
  },
};

/**
 * Idiomatic English architectural metadata generator / lookup for any of the 48 items.
 */
const ITEM_EN_OVERRIDES = {
  'DG-COL': {
    tierLabel: 'Tier 1 · Entasis Column & Plinth',
    songTerm: 'Yanzhu (Entasis Taper & Inward Tilt)',
    qingTerm: 'Yanzhu (Straight Cylindrical Column)',
    caiFenSpec: 'Diameter 42–45 fen (2–3 cai), subtle 1% inward column tilt (Cejiao) for stability',
    mechanicsRole:
      'Transfers tens of tons of roof dead-load from the Ludou cap block to the stone plinth. Song columns tilt ~1% inward (Cejiao) and rise toward the corners (Shengqi), locking the frame inward and self-centering after seismic sway.',
    mortiseDetail:
      'Top crowned with a central stub tenon seating the Ludou cap block; sides mortised for dovetail architraves; foot rests via a short Guanjiao tenon on the carved lotus plinth.',
    spottingTip:
      'Sight along the corner colonnade of a Tang or Song hall in Shanxi: the columns are not rigidly vertical—their tops taper gracefully (Juansha) and lean subtly toward the hall center!',
    dynastyNote:
      'Tang/Liao/Song halls feature pronounced entasis taper and inward Cejiao tilt; Ming/Qing standardized straight vertical cylinders.',
  },
  'DG-LUDOU': {
    tierLabel: 'Tier 2 · Master Bearing Cap Block',
    songTerm: 'Ludou (Concave-Curved Base Block)',
    qingTerm: 'Zuodou / Dadou (Straight-Chamfered Seat)',
    caiFenSpec: '32 × 32 fen square, 20 fen high (8-fen ears, 4-fen waist, 8-fen concave base)',
    mechanicsRole:
      'The master load-collecting hub at the base of the entire Dougong cluster! Every cantilever arm, transverse Gong, and diagonal Xia\'ang channels roof gravity and shear forces down into this single block.',
    mortiseDetail:
      'Cross-shaped mortise channels (8 fen deep) cut across the top face to lock orthogonal Huagong and Nidaogong arms; recessed bottom socket grips the column top tenon.',
    spottingTip:
      'Find the largest square wooden bowl sitting directly atop the column. Pro tip: check its lower sloped belly—a scooped inward curve signals Tang/Song heritage; a flat 45° bevel indicates Ming/Qing!',
    dynastyNote:
      'Massive and sculptural in Tang/Song halls (Ludou); markedly smaller with flat straight chamfers in Ming/Qing (Zuodou).',
  },
  'DG-HUAGONG-1': {
    tierLabel: 'Tier 3 · 1st Longitudinal Cantilever',
    songTerm: '1st Jump Huagong / Chaogong (Full-Cai)',
    qingTerm: 'Touqiao (1st Qiao Arm)',
    caiFenSpec: 'Length 60 fen (projects 30 fen = 1 jump forward & back), full-cai section 21 × 10 fen',
    mechanicsRole:
      'First double-ended cantilever beam projecting perpendicular to the wall plane ("One Chao"). Shifts the roof support outward by one modular jump (30 fen) while halving interior beam bending span.',
    mortiseDetail:
      'Half-lapped bottom slot seats into the Ludou longitudinal mortise; top half-lap interlocks at 90° with the transverse Nidaogong.',
    spottingTip:
      'Stand facing the hall facade: every bow-shaped short timber jutting straight toward your nose is a Song "Huagong" (or Qing "Qiao"). Count how many tiers jut forward to read the bracket rank!',
    dynastyNote:
      'Song Yingzao Fashi mandates full-cai height (21 fen) with stiffener strip to resist high cantilever shear.',
  },
  'DG-XIAANG-1': {
    tierLabel: 'Tier 6 · Diagonal Seesaw Cantilever Lever',
    songTerm: "Xia'ang (True Sliced-Bamboo Lever)",
    qingTerm: "Tou'ang (Often Decorative Elephant-Trunk Beak)",
    caiFenSpec: 'Length >180 fen, tilted ~32°, full-cai 21 × 10 fen, sliced-bamboo front beak',
    mechanicsRole:
      'The crown jewel of Chinese timber mechanics: an inclined Class-1 seesaw lever! Pivoting over the Huagong jump tip, its downward front beak props up heavy outer eaves while its long upward inner tail is pinned beneath interior beams as a counterweight.',
    mortiseDetail:
      'Pierces diagonally through cross-slotted Jiaohudou blocks; tail anchored under the interior Caofu tie-beam.',
    spottingTip:
      '3-second authenticity test: look at the pointed diagonal beak jutting from the bracket! A crisp sliced-bamboo wedge continuing diagonally up into the ceiling is a true Tang/Song lever; a curled elephant-nose tip cut flat inside is a Ming/Qing decorative false Ang!',
    dynastyNote:
      'True structural Xia\'ang define Foguang Temple (857 AD), Yingxian Pagoda (1056 AD), and Jinci (1023 AD); largely replaced by horizontal pseudo-Ang in Ming/Qing.',
  },
  'MT-YANWEI': {
    tierLabel: 'Tension King · Self-Tightening Trapezoid',
    songTerm: 'Yindingsun / Dovetail Socket',
    qingTerm: 'Yanweisun (Architrave Tie-Beam Lock)',
    caiFenSpec: 'Flared trapezoidal tenon head (neck-to-tail ~1:1.28) dropped vertically into column top',
    mechanicsRole:
      'Inserted strictly from above; under horizontal earthquake pull or foundation settlement, the flared trapezoidal cheeks wedge ever tighter into the column mortise, tying the perimeter columns into a continuous tension ring.',
    mortiseDetail:
      'Male flared dovetail seats into a blind undercut column-head pocket, then sealed vertically once the Ludou cap block sits on top.',
    spottingTip:
      'Drag the Explode Slider: because the tail inside the post is wider than the neck, outward pull is mechanically impossible—and the Ludou block above locks the vertical exit!',
    dynastyNote:
      'Evolved from Song silver-ingot double-dovetail keys into the standard Ming/Qing perimeter tie-beam lock.',
  },
  'MT-ZONGJIAO': {
    tierLabel: 'Master Joinery · 3-Axis Hidden Miter',
    songTerm: 'Three-Way Flush Blind Tenon',
    qingTerm: 'Zongjiaosun (Rice-Dumpling Corner Miter)',
    caiFenSpec: 'Orthogonal X·Y·Z members each cut with twin 45° mitered shoulders & staggered blind tenons',
    mechanicsRole:
      'Distributes torsional and corner shear loads equally across six mating 45° shoulder planes while concealing 100% of vulnerable end-grain from moisture.',
    mortiseDetail:
      'Vertical post carries stepped twin tenons threading through overlapping mortises in the X and Z rails.',
    spottingTip:
      'Named after a triangular wrapped Zongzi dumpling: when assembled, all three outer faces meet at crisp 45° lines with zero visible end-grain!',
    dynastyNote:
      'Hallmark of Song coffered ceilings (Zaojing), temple shrines, and classic Ming hardwood cabinetry.',
  },
  'MT-GUANJIAO': {
    tierLabel: 'Base Isolation · Seismic Rocking Plinth',
    songTerm: 'Guanjiaosun & Carved Lotus Plinth',
    qingTerm: 'Guanjiaosun & Drum Stone Base',
    caiFenSpec: 'Short central stub tenon (1/4–1/3 column dia.) resting unbolted in stone plinth socket',
    mechanicsRole:
      'The ultimate secret behind "walls may collapse, the timber frame stands" (墙倒屋不塌): columns are never embedded in soil. During Magnitude 8 quakes, column feet rock and micro-slip on stone plinths, isolating >80% of ground shear before gravity restores alignment!',
    mortiseDetail:
      'Blunt stub tenon prevents extreme lateral walk-off while allowing controlled rocking uplift.',
    spottingTip:
      'Look down at column bases in the Forbidden City or Shanxi temples: multi-ton wooden columns simply sit on round carved stones above ground—ancient seismic base isolation!',
    dynastyNote:
      'Tang/Song plinths feature lush carved lotus petals (Fupen); Ming/Qing favor smooth drum stones or flat friction pads.',
  },
  'MT-KANAWA': {
    tierLabel: 'Splice Lock · Twin Sickle Bite + Side Wedge',
    songTerm: 'Dazhangsun (Palm-Clasp Scarf)',
    qingTerm: 'Kanawa-tsugi (Japanese Beam Splice)',
    caiFenSpec: 'Both beam ends cut with staggered sickle (kama) shoulders, dropped together, then a tapered hardwood wedge driven sideways through the eye',
    mechanicsRole:
      'Solves the "the beam is shorter than the hall" problem: staggered sickle shoulders drop together to block shear slip-out, then a tapered side wedge is driven in to pre-compress the splice, turning two short members into one continuous beam that carries moment, shear and tension at full depth.',
    mortiseDetail:
      'Two-tier kama shoulders bear vertically against each other; a through eye takes a tapered hardwood wedge that closes the grainwise gap under preload.',
    spottingTip:
      'On the great beams of Japanese shrines or castles, look mid-span: two members hook like sickles and a small wooden wedge sits in the flank—no iron at all!',
    dynastyNote:
      'Shares ancestry with the Song Dazhang scarf; carried east and refined in medieval Japanese shrine and castle carpentry.',
  },
  'DG-NIDAO': {
    tierLabel: 'Tier 3 · Wall-Plane Transverse Lock',
    songTerm: 'Nidaogong (Wall-Plane Gong)',
    qingTerm: 'Zhengxin Guagong (Axis Short Gong)',
    caiFenSpec: 'Length 62 fen, single-cai 15 × 10 fen, curved 4-petal Juansha ends',
    mechanicsRole:
      'Spans horizontally along the wall axis inside the Ludou cap block, locking at 90° with the 1st Huagong cantilever to prevent lateral roll while supporting upper wall beams.',
    mortiseDetail:
      'Bottom half-lap rides orthogonally over the 1st Huagong arm; stepped tips seat terminal Sandou blocks.',
    spottingTip:
      'Look right above the Ludou cap block flush with the wall plane: the first horizontal bow-shaped arm stretching left and right is the Nidaogong!',
    dynastyNote: 'Called Nidaogong in Song; renamed Zhengxin Guagong along the column centerline in Qing.',
  },
  'DG-JIAOHU': {
    tierLabel: 'Tier 4 · Cross-Slotted Cantilever Hub',
    songTerm: 'Jiaohudou (Cross-Intersection Block)',
    qingTerm: 'Shibadou (1.8-Doukou Block)',
    caiFenSpec: '18 × 18 fen square, 10 fen high, four-way cross mortise slots',
    mechanicsRole:
      'Perched on the projecting tips of Huagong and Xia\'ang arms to cradle two orthogonal timbers simultaneously. During seismic sway, friction across dozens of Jiaohudou sockets dissipates kinetic energy.',
    mortiseDetail:
      'Bottom dowel pin locks onto the Gong tip; top cross-grooves clamp longitudinal and transverse arms.',
    spottingTip:
      'Whenever a small bearing block out on a cantilever tip holds TWO timbers crossing at 90°, it is a Jiaohudou (Qing: Shibadou)!',
    dynastyNote: 'Named functionally in Song ("intersection block") and dimensionally in Qing ("18-part block").',
  },
  'DG-MANGONG': {
    tierLabel: 'Tier 4 · Wide-Span Load Spreader',
    songTerm: 'Mangong (Long Span Gong)',
    qingTerm: 'Wangong (Wide Span Gong)',
    caiFenSpec: 'Length 92 fen (longest horizontal Gong arm), single-cai 15 × 10 fen',
    mechanicsRole:
      'The widest-spanning horizontal Gong in the bracket set, spreading concentrated beam and purlin loads evenly across lower Sandou blocks like a balanced shoulder yoke.',
    mortiseDetail: 'Twin underside notches lock onto lower Sandou blocks; top carries three bearing blocks.',
    spottingTip:
      'Find the longest horizontal bow-timber spreading out like eagle wings across the bracket tier—that is the Song Mangong (Qing: Wangong)!',
    dynastyNote: 'Early Tang halls often omit Mangong ("Touxinzao" bare-heart style); Song/Qing favor full Mangong tiers.',
  },
  'DG-HUAGONG-2': {
    tierLabel: 'Tier 5 · 2nd Stepped Cantilever ("Double Chao")',
    songTerm: '2nd Jump Huagong (Double Chao)',
    qingTerm: 'Erqiao (2nd Qiao Arm)',
    caiFenSpec: 'Length 90 fen, projecting a second 30-fen jump outward (total 60 fen)',
    mechanicsRole:
      'Steps outward a second modular jump atop the 1st Huagong, forming a progressive stepped cantilever corbel that smooths bending moment back into the column axis.',
    mortiseDetail: 'Seats into the 1st-jump Jiaohudou longitudinal groove; tip supports outer Guazigong and Xia\'ang.',
    spottingTip: 'Count the second horizontal bow-arm jutting forward beneath the diagonal lever beaks—that completes "Double Chao"!',
    dynastyNote: 'Paired with single or double Xia\'ang levers in high-ranking Tang and Song halls.',
  },
  'DG-GUAZI': {
    tierLabel: 'Tier 5 · Outer Jump Transverse Brace',
    songTerm: 'Guazigong (Melon-Seed Short Gong)',
    qingTerm: 'Waizhuai Guagong (Outer Short Gong)',
    caiFenSpec: 'Compact 62-fen span, single-cai 15 × 10 fen',
    mechanicsRole:
      'Stabilizes the outer cantilever jump laterally and cradles the wider outer Mangong above, preventing torsional twist in deep overhanging eaves.',
    mortiseDetail: 'Half-laps with the 2nd Huagong inside the jump-head Jiaohudou.',
    spottingTip: 'Out on the overhanging jump plane, you see a short horizontal bar under a long bar: the short lower one is Guazigong!',
    dynastyNote: 'Song "Guazigong" became Qing "Guagong".',
  },
  'DG-SANDOU': {
    tierLabel: 'Tier 5 · Terminal Single-Slot Blocks',
    songTerm: 'Sandou (Distributed Terminal Block)',
    qingTerm: 'Sancaisheng (Single-Groove Sheng)',
    caiFenSpec: '14 × 16 fen, 10 fen high, single transverse mortise groove + hidden dowel',
    mechanicsRole:
      'Arrayed at left and right tips of every horizontal Gong arm, transferring loads tier-by-tier while providing dozens of micro-slip damping pads under earthquake vibration.',
    mortiseDetail: 'Single-axis top groove (not cross-cut) pinned from below with concealed wooden dowels (Anxiao).',
    spottingTip: 'The numerous small blocks standing like soldiers on both ends of every horizontal Gong are Sandou!',
    dynastyNote: 'Song calls all bearing blocks "Dou"; Qing calls single-slot blocks "Sheng" (Sancaisheng).',
  },
  'DG-XIAANG-2': {
    tierLabel: 'Tier 7 · Upper Parallel Cantilever Lever',
    songTerm: "2nd Xia'ang (Parallel Double-Lever)",
    qingTerm: "Er'ang (Upper Ang)",
    caiFenSpec: 'Stacked parallel above 1st Xia\'ang, pushing cantilever reach to 4 jumps (120 fen ≈ 4m)',
    mechanicsRole:
      'Doubles the seesaw lever capacity and forms an inclined triangulated space-truss in cross-section, dramatically boosting wind-uplift and seismic shear stiffness.',
    mortiseDetail: 'Rides diagonally above the 1st Xia\'ang; tail anchored under the interior Caofu counterweight beam.',
    spottingTip: 'Look for twin parallel diagonal sword-like beaks jutting beneath the eave—the hallmark of top-tier Tang/Song halls like Foguang Temple!',
    dynastyNote: 'Iconic in 857 AD Foguang Temple East Hall ("Seven-Puzuo Double-Chao Double-Xia\'ang").',
  },
  'DG-SHUATOU': {
    tierLabel: 'Tier 8 · Locust-Head Tenon Nose',
    songTerm: 'Shuatou (Sliced-Bamboo / Locust Nose)',
    qingTerm: 'Shuatou (Bawang Fist / Dragon Nose)',
    caiFenSpec: 'Projects horizontally above the top Xia\'ang beak, intersecting outermost Linggong',
    mechanicsRole:
      'Horizontal tie-beam extension clamping down over the inclined Xia\'ang levers so they cannot kick upward under eave load, tying the outer bracket back into interior beams.',
    mortiseDetail: 'Half-laps at 90° with the outermost Linggong inside the eave-tip Jiaohudou.',
    spottingTip: 'Right above the pointed diagonal Xia\'ang beaks, spot a horizontal nose carved like a locust head—that is the Shuatou!',
    dynastyNote: 'Crisp beveled profiles in Tang/Song; ornate carved fists or dragon heads in Ming/Qing.',
  },
  'DG-LINGGONG': {
    tierLabel: 'Tier 8 · Outermost Eave Cradle Gong',
    songTerm: 'Linggong (Single Outermost Gong)',
    qingTerm: 'Xianggong (Eave Box Gong)',
    caiFenSpec: 'Length 72 fen, single-cai 15 × 10 fen, stationed at outermost cantilever tip',
    mechanicsRole:
      'Frontline transverse bar riding the tip of the outer Xia\'ang lever, directly catching the Timu pad and heavy eave purlin load.',
    mortiseDetail: 'Cross-locked with Shuatou; carries left/right Sandou and a central Qixindou.',
    spottingTip: 'The very last single horizontal Gong directly underneath the round outer eave purlin is the Linggong (Qing: Xianggong)!',
    dynastyNote: 'Always used as a single unstacked Gong directly under purlins in Song Yingzao Fashi.',
  },
  'DG-QIXINDOU': {
    tierLabel: 'Tier 9 · Centerline Alignment Block',
    songTerm: 'Qixindou (Heart-Aligned Center Block)',
    qingTerm: 'Caoshengzi (Center Groove Sheng)',
    caiFenSpec: '16 fen wide, 10 fen high, centered dead-on the bracket axis',
    mechanicsRole:
      'Forms a three-point support ("One Gong, Three Dou") with flanking Sandou blocks so the Timu pad timber cannot sag directly beneath the heavy eave purlin.',
    mortiseDetail: 'Dowelled into the center of Linggong; top groove cradles the Timu pad.',
    spottingTip: 'Spot three small blocks in a row atop the outermost Gong: left, right, and dead-center—the middle one is Qixindou!',
    dynastyNote: 'Standard in Song; often omitted on outer Xianggong in Qing.',
  },
  'DG-TIMU': {
    tierLabel: 'Tier 9 · Purlin Shear-Relief Pad',
    songTerm: 'Timu (Sacrificial Bearing Pad)',
    qingTerm: 'Timu / Bearing Plate',
    caiFenSpec: 'Span 120–140 fen, height 8–10 fen, beveled Juansha ends',
    mechanicsRole:
      'Flat bearing plank seated beneath the round eave purlin to reduce clear purlin span, prevent crushing shear, and provide a splice seat where two purlin logs meet end-to-end.',
    mortiseDetail: 'Underside notched over Qixindou & Sandou; concave top cradle hugs the cylindrical purlin.',
    spottingTip: 'Look directly beneath the round horizontal roof purlin: the flat beveled wooden tray cradling the round log is Timu!',
    dynastyNote: 'Essential in Han–Tang–Song halls; gradually merged into heavy architrave plates in Ming/Qing.',
  },
  'DG-LIAOYAN': {
    tierLabel: 'Tier 10 · Eave Purlin & Upturned Flying Rafters',
    songTerm: 'Liaoyantuan + Round Rafters + Feizi',
    qingTerm: 'Tiaoyanlin + Eave Rafters + Feichuan',
    caiFenSpec: 'Purlin dia. 18–22 fen; round rafters topped by wedge-shaped square flying rafters',
    mechanicsRole:
      'The ultimate payload carried by the Dougong! Round rafters pitch down over the eave purlin, while wedge-shaped square "Flying Rafters" flip the eave edge gracefully skyward to hurl rain and snow clear of the columns.',
    mortiseDetail: 'Purlins scarf-spliced over Timu; round and square rafters locked into carved rafter-bowls (Chuanwan).',
    spottingTip: 'Look up at the very rim of any palace roof: a lower row of ROUND timber ends (eave rafters) topped by an upper row of SQUARE timber ends (flying rafters)!',
    dynastyNote: 'Song calls purlins "Tuan" and flying rafters "Feizi"; Qing calls them "Lin" and "Feichuan".',
  },
  'RF-WUDIAN': {
    tierLabel: 'Rank #1 Supreme Imperial · 4 Slopes & 5 Ridges',
    songTerm: 'Si-E Roof (Double-Eave Four-Slope Hall)',
    qingTerm: 'Chongyan Wudian (Double-Eave Hip Roof)',
    caiFenSpec: '1 main ridge + 4 corner hip ridges (+ 4 lower skirt ridges), reserved for Emperors & main Buddha halls',
    mechanicsRole:
      'Four continuous aerodynamic hipped slopes deflect typhoon winds smoothly in every direction without flat windward gable walls; the lower perimeter skirt roof shields tall columns from driving rain.',
    mortiseDetail: 'Corner hip rafters (Dajiaoliang & Zijiaoliang) radiate from interior golden columns.',
    spottingTip: 'Check the left/right ends of the roof: if all four sides slope continuously down with NO triangular gable wall visible, it is the supreme Wudian Hip Roof!',
    dynastyNote: 'Seen in Tang Foguang Temple (single-eave) and Forbidden City Hall of Supreme Harmony (double-eave).',
  },
  'RF-XIESHAN': {
    tierLabel: 'Rank #2 Grand Classic · 9-Ridge Hip-and-Gable',
    songTerm: 'Jiuji Nine-Ridge Hall (Xialiangtou)',
    qingTerm: 'Xieshan Roof (Single / Double Eave)',
    caiFenSpec: '1 main ridge + 4 upper垂脊 + 4 lower戗脊 = 9 ridges; exposes carved triangular Sanhua gables',
    mechanicsRole:
      'Combines an airy two-slope upper gable for daylight/ventilation with a four-sided lower hipped skirt roof that protects all four facades from rain.',
    mortiseDetail: 'Stepped Caibujin purlin-beams span across the gable end to carry the lower corner hip rafters.',
    spottingTip: '3-second ID: on the side of the building, the roof slopes halfway down, pauses at a triangular carved wooden gable, then flares out again—9 ridges total = Xieshan!',
    dynastyNote: 'Codified as "Nine-Ridge Hall" in Song Yingzao Fashi; seen at Tian\'anmen and Jinci Shengmu Hall.',
  },
  'RF-XUANSHAN': {
    tierLabel: 'Overhanging Gable · Rain-Shielded Purlin Tips',
    songTerm: 'Buxialiangtou (Overhanging Two-Slope)',
    qingTerm: 'Xuanshan (Cantilevered Gable Roof)',
    caiFenSpec: '1 main ridge + 4 barge ridges; horizontal purlins cantilever past both gable walls',
    mechanicsRole: 'Projects roof purlins and tiles well beyond the side walls to shield timber or rammed-earth gables from rain erosion.',
    mortiseDetail: 'Five or seven purlins pierce through the end-frame trusses and carry protective Bofeng bargeboards.',
    spottingTip: 'Look at the side wall: if the tiled roof overhangs past the wall like a cap visor showing purlin ends, it is Xuanshan!',
    dynastyNote: 'Popular across rainy southern China and northern temple side halls.',
  },
  'RF-YINGSHAN': {
    tierLabel: 'Flush Brick Gable · Fireproof Enclosure',
    songTerm: 'Flush Two-Slope Brick-Sealed Roof',
    qingTerm: 'Yingshan (Flush Gable Roof)',
    caiFenSpec: 'Two tiled slopes terminate flush against thick masonry side walls; zero exposed timber ends',
    mechanicsRole: 'Masonry gable walls rise flush to or above the roof tiles as firewalls, blocking urban fire spread and icy northern winds.',
    mortiseDetail: 'Purlin ends seat directly into masonry wall pockets.',
    spottingTip: 'Classic Beijing Siheyuan courtyards: brick side walls seal flush right up to the roof edge hiding all wood—Yingshan!',
    dynastyNote: 'Expanded rapidly in Ming and Qing dynasties as fired brick became ubiquitous.',
  },
  'RF-ZANJIAN': {
    tierLabel: 'Converging Ridges · Crowned Pavilion Dome',
    songTerm: 'Doujian / Octagonal Pointed Pavilion',
    qingTerm: 'Zanjian (Square, Octagonal, or Circular Pyramidal Roof)',
    caiFenSpec: 'Zero horizontal main ridge; all hip ridges converge upward into a central golden Baoding finial',
    mechanicsRole: 'Acts as a radial 3D compression umbrella shell converging around a suspended central king-post (Leigongzhu), spanning open pavilions without heavy longitudinal beams.',
    mortiseDetail: 'Radial hip rafters tenon into a suspended central Leigongzhu post crowned by a gilded finial.',
    spottingTip: 'No horizontal top ridge—all roof ribs meet at a single round treasure ball on top (like Temple of Heaven Qiniandian)!',
    dynastyNote: 'Iconic in ceremonial altars (Temple of Heaven) and classical scholar gardens.',
  },
  'RF-JUZHE': {
    tierLabel: 'Concave Roof Truss · Song Juzhe Curve',
    songTerm: 'Juzhe Method (Top-Down Fractional Deflection)',
    qingTerm: 'Jujia Method (Bottom-Up Stepped Pitch)',
    caiFenSpec: 'Each purlin drops by 1/10, 1/20, 1/40 of ridge rise to sculpt a catenary-like concave roof',
    mechanicsRole: 'Steep upper slope accelerates rain and snow runoff; flared lower eave launches water far clear of column bases while admitting low winter sun deep into the hall.',
    mortiseDetail: 'Tiered tie-beams (Sichuanfu -> Rufu -> Pingliang) stacked via dwarf posts (Shuzhu) and camel-hump pads.',
    spottingTip: 'Explode the roof to peek inside: tiered horizontal tie-beams and dwarf posts step inward like a wedding cake to sculpt the curved roof!',
    dynastyNote: 'Gentle ~26° sweep in Tang/Song; steeper ~35°+ imperial pitch in Ming/Qing.',
  },
  'RF-BOFENG': {
    tierLabel: 'Gable Weather-Shield · Bargeboard & Hanging Fish',
    songTerm: 'Bofengban & Xuanyu (Hanging Fish)',
    qingTerm: 'Bofengban & Cloud/Fish Pendant',
    caiFenSpec: 'Curved timber fascia shielding exposed purlin end-grain, centered with carved water-talisman fish',
    mechanicsRole: 'Protects vulnerable porous purlin end-grain from rot while sealing the ridge-purlin iron bolt under a carved wooden fish ("water conquers fire").',
    mortiseDetail: 'Mortised along overhanging purlin tips and pinned with concealed wooden pegs.',
    spottingTip: 'Under the pointed apex of Xieshan or Xuanshan gable ends hangs a carved fish or cloud—ancient water-over-fire talisman!',
    dynastyNote: 'Realistic twin fish in Tang/Liao/Song; stylized Ruyi clouds in Ming/Qing.',
  },
  'RB-CHIWEN': {
    tierLabel: 'Main Ridge Finial · Dragon-Fish Waterproof Lock',
    songTerm: 'Chiwei / Chiwen (Ridge-Swallowing Dragon-Fish)',
    qingTerm: 'Zhengwen / Dawen (Pierced by Iron Jianba Sword)',
    caiFenSpec: 'Monumental glazed terracotta finial (up to 3.4m / 4.3 tons at Taihedian; 4.5m at Datong Huayan Temple!)',
    mechanicsRole: 'Seals the vulnerable 3-way junction where the main ridge meets end slopes against leaks, anchored into the ridge purlin by an iron sword-shaft (Jianba) that doubles as a lightning rod.',
    mortiseDetail: 'Multi-piece hollow glazed segments interlocked with tongue-and-groove joints around an iron tie rod.',
    spottingTip: 'At both ends of the highest roof ridge, giant dragon jaws swallow the ridge with a fish tail curling skyward—Chiwen!',
    dynastyNote: 'Inward-curling tail in Tang (Chiwei); open-jawed dragon-fish with sword hilt from Liao/Song to Qing.',
  },
  'RB-XIANREN': {
    tierLabel: 'Corner Ridge Captain · Nail-Sealing Vanguard',
    songTerm: 'Kalavinka / Immortal Vanguard',
    qingTerm: 'Qifeng Xianren (Immortal Riding Phoenix)',
    caiFenSpec: 'Perched at the very tip of the corner hip beam ahead of the numbered beasts',
    mechanicsRole: 'Hollow glazed base caps and waterproofs the large iron bolt pinning the outermost eave corner tile against gale-force uplift!',
    mortiseDetail: 'Socketed glazed base cemented with lime-hemp mortar directly over the corner-beam iron pin.',
    spottingTip: 'Standing first at the eave tip is the Immortal Riding a Phoenix—he leads the parade and is NOT counted in the 1–10 beast rank!',
    dynastyNote: 'Human-headed Kalavinka bird in Song/Liao; Immortal on Phoenix in Ming/Qing.',
  },
  'RB-XINGSHI': {
    tierLabel: '10th Ridge Beast · Unique to Forbidden City Taihedian',
    songTerm: 'None (Added in 1695 Kangxi Reconstruction)',
    qingTerm: '10th Beast: Xingshi (Winged Thunder-God Monkey)',
    caiFenSpec: 'Literally "Ranked Tenth" (Xingshi)—winged monkey holding a lightning-warding vajra staff',
    mechanicsRole: 'Caps the 10th ridge-tile iron pin on the extra-long corner ridge of the Hall of Supreme Harmony while symbolically warding off lightning fires.',
    mortiseDetail: 'Imperial yellow glazed saddle tile locked tight against the front lip of the great Chuishou beast.',
    spottingTip: 'Across ALL of China, ONLY the Hall of Supreme Harmony in the Forbidden City has 10 beasts behind the Immortal—#10 is Xingshi!',
    dynastyNote: 'Created in 1695 AD during Emperor Kangxi’s reconstruction of Taihedian.',
  },
  'MT-XIEDING': {
    tierLabel: 'Beam-Splicing Lock · Hooked Scarf & Tapered Wedge',
    songTerm: 'Hook-Palm Through-Tenon with Wedge Key',
    qingTerm: 'Xiedingsun (Wedged Hooked Scarf Joint)',
    caiFenSpec: 'Interlocking stepped hook-halves locked under tension by a central tapered hardwood wedge pin',
    mechanicsRole: 'Splices two timber logs end-to-end into a continuous tension-and-bending tie-beam spanning multi-bay halls without iron bolts.',
    mortiseDetail: 'Opposing stepped hooks prevent axial pull-apart; driving the central tapered wedge eliminates all play.',
    spottingTip: 'Two beams clasp like hooked fingers with a tiny wooden wedge driven through the middle—one tap locks it for a millennium!',
    dynastyNote: 'Used from Warring States timber bridges to Song/Qing perimeter tie-beams.',
  },
  'MT-BAOJIAN': {
    tierLabel: 'Curved-Shoulder Clasp · Round-Column Joinery',
    songTerm: 'Column-Clasping Forked Shoulder Joint',
    qingTerm: 'Baojiansun (Curved Shoulder + Hanging Key)',
    caiFenSpec: 'Concave cylindrical shoulder scribed to hug round columns + concealed dovetail hanging pin',
    mechanicsRole: 'Connects rectangular beams or decorative brackets cleanly onto round columns, spreading bearing stress without cutting deep weakening slots into the column core.',
    mortiseDetail: 'Shallow column keyway engages an upward-hooked hanging pin (Guaxiao) as the concave shoulder slides down.',
    spottingTip: 'Where flat beams or carved Queti brackets meet a round column, curved wooden cheeks hug the cylinder seamlessly!',
    dynastyNote: 'Standard across Song dwarf-post brackets and Ming/Qing veranda friezes.',
  },
  'MT-CHUANDAI': {
    tierLabel: 'Seasonal Wood Movement · Sliding Dovetail Batten',
    songTerm: 'Transverse Dovetail Batten (Chuanqi)',
    qingTerm: 'Chuandaisun (Tapered Sliding Batten)',
    caiFenSpec: 'Slightly tapered trapezoidal hardwood batten driven glue-free across plank-back dovetail housing',
    mechanicsRole: 'Prevents wide multi-plank temple doors and panels from cupping while allowing 3–5% seasonal cross-grain humidity expansion without splitting!',
    mortiseDetail: 'Undercut tapered dovetail groove across plank backs; hardwood batten slides tight without glue or nails.',
    spottingTip: 'Check the back of 800-year-old temple plank doors: tapered cross-battens keep wide boards dead-flat through humid summers and dry winters!',
    dynastyNote: 'Codified in Song Yingzao Fashi joinery for doors, coffered ceilings, and gable boards.',
  },
  'LM-FOGUANG': {
    tierLabel: 'Tang Dynasty (857 AD) · #1 National Treasure Timber Hall',
    songTerm: '7-Puzuo Double-Chao Double-Xia\'ang · Single-Eave Hip Roof',
    qingTerm: 'Equivalent to Qing 9-Cai Bracket Rank',
    caiFenSpec: 'Grade-1 giant timber (30 × 20 cm); Dougong height equals 1/2 column height; 3.96m eave overhang!',
    mechanicsRole: 'Grandest surviving Tang Dynasty timber hall! Monumental twin Xia\'ang levers cantilever nearly 4 meters outward, standing unshaken for 1,170+ years.',
    mortiseDetail: 'True sliced-bamboo Xia\'ang tails anchor beneath interior Caofu tie-beams; textbook entasis & inward tilt.',
    spottingTip: 'Rediscovered in 1937 by Liang Sicheng & Lin Huiyin in Wutai Mountain, shattering claims that no Tang timber buildings survived in China!',
    dynastyNote: 'Built in 857 AD; preserves Tang timberwork, Tang sculptures, Tang murals, and Tang calligraphy together.',
  },
  'LM-NANCS': {
    tierLabel: 'Tang Dynasty (782 AD) · Oldest Extant Timber Hall in Asia',
    songTerm: '5-Puzuo Double-Chao Bare-Heart Style (Touxinzao)',
    qingTerm: '3-Bay Nine-Ridge Xieshan Hall',
    caiFenSpec: 'Column-free interior spanned by continuous 4-rafter tie-beams; unornamented Touxinzao brackets',
    mechanicsRole: 'Pure early-Tang "Touxinzao" (no transverse Gong on cantilever jump tips) channels loads directly through bold longitudinal Huagong arms.',
    mortiseDetail: 'Deeply scooped Ludou concave curves and ink-brush construction date of 782 AD on beam underside.',
    spottingTip: '75 years older than Foguang Temple! Notice how the projecting bracket jumps skip cross-bars—raw, muscular early-Tang simplicity.',
    dynastyNote: 'Survived the 845 AD persecution tucked away in a quiet Shanxi mountain village.',
  },
  'LM-YINGXIAN': {
    tierLabel: 'Liao Dynasty (1056 AD) · World’s Tallest Ancient All-Timber Pagoda',
    songTerm: '54 Distinct Dougong Types · 5 Visible + 4 Hidden Mezzanine Stories',
    qingTerm: 'Hailed as the "Museum of Dougong"',
    caiFenSpec: 'Height 67.31 m (~22 stories), 3,000 m³ red pine, ~7,400 tons, ZERO iron nails!',
    mechanicsRole: 'Pioneered the modern skyscraper "tube-in-tube + stiff/flexible story" system: 5 flexible colonnade tiers with 480 Dougong sets alternate with 4 rigid diagonal-braced hidden mezzanine rings!',
    mortiseDetail: 'Hidden tiers packed with diagonal shear braces; visible tiers dissipate seismic energy via forked column joints.',
    spottingTip: 'Looks like 5 stories outside, actually 9 structural stories inside! Survived 7-day Magnitude 6.5+ quakes and 20th-century shell hits.',
    dynastyNote: 'Built in 1056 AD in Shuozhou, Shanxi.',
  },
  'LM-JINCI': {
    tierLabel: 'Northern Song (1023–1032 AD) · Living Prototype of Yingzao Fashi',
    songTerm: 'Double-Eave 9-Ridge Xieshan Hall · Carved Dragon Columns',
    qingTerm: 'Veranda-Corridor Palace Hall',
    caiFenSpec: 'Combines true structural Xia\'ang over columns with decorative pseudo-Ang on intercolumnar sets!',
    mechanicsRole: 'Uses column-elimination ("Jianzhuzao") to open a spacious worship veranda, showcasing graceful Song Juzhe roof curves and dramatic corner rise (Shengqi).',
    mortiseDetail: 'Eight front veranda columns carved from solid timber into coiling dragons.',
    spottingTip: 'Built 70 years before the Yingzao Fashi manual: admire China’s earliest wooden dragon columns and sweeping Song upturned corners!',
    dynastyNote: 'Crown jewel of Taiyuan Jinci Temple, Shanxi.',
  },
  'LM-SHANHUA': {
    tierLabel: 'Liao-Jin (11th C.) · Datong Snowfall Icon & 45° Diagonal Gong',
    songTerm: 'Single-Eave Hip Hall with 45°/60° Fan-Shaped Diagonal Brackets',
    qingTerm: '7-Bay Hip Hall with Ruyi Diagonal Dougong',
    caiFenSpec: 'Omits 8 interior columns; intercolumnar brackets bloom radially at 45° & 60° like wooden lotus flowers!',
    mechanicsRole: 'Diagonal 45°/60° Gong arms create a 3D space-truss web between columns, stiffening long architrave spans across wide column-free bays.',
    mortiseDetail: 'Multi-axis radial mortises cut into a single Ludou cap block.',
    spottingTip: 'Spot bracket arms radiating diagonally like a blooming wooden chrysanthemum between columns—classic bold Liao/Jin engineering!',
    dynastyNote: 'Best-preserved Liao-Jin monastery layout in Datong Ancient City.',
  },
  'LM-HUAYAN': {
    tierLabel: 'Liao (1038) & Jin (1140) · 4.5m Giant Chiwen & Miniature Timber Pavilions',
    songTerm: '9-Bay Hip Hall + Liao Miniature "Heavenly Palace" Dougong Cabinets',
    qingTerm: 'Largest Extant Liao-Jin Buddhist Hall (East-Facing Khitan Rite)',
    caiFenSpec: '4.5-meter glazed Chiwen ridge finials; 38 bays of millimeter-precision Liao miniature Dougong shrines!',
    mechanicsRole: '53.75m wide hall eliminates 12 front interior columns via shifted-column framing; Bhagavat Sutra Hall houses an aerial miniature timber bridge and pavilions.',
    mortiseDetail: 'Miniature Liao shrines replicate 4-to-6-Puzuo brackets, Xieshan roofs, and arched bridges at 1:10 scale.',
    spottingTip: 'Two jaw-droppers in Datong: 4.5m tall glazed roof dragon-fish outside, and Liang Sicheng’s favorite 1038 AD miniature wooden "Heavenly Palace" inside!',
    dynastyNote: 'Oriented west-to-east following Khitan sun-worship tradition.',
  },
  'LM-TAIHE': {
    tierLabel: 'Ming-Qing (1420 / 1695 AD) · Pinnacle of Imperial Palace Hierarchy',
    songTerm: '11-Bay Double-Eave Four-Slope Imperial Throne Hall',
    qingTerm: '11-Bay Chongyan Wudian · 11-Cai Liujin Dougong · 10 Ridge Beasts',
    caiFenSpec: '63.96m wide, 72 giant columns on 3-tier marble Sumeru terrace, sole building with all 10 ridge beasts!',
    mechanicsRole: 'Showcases Qing "Liujin Dougong" whose rear tails slope upward like steelyard levers under interior purlins, while 72 floating columns on marble plinths weather major regional earthquakes.',
    mortiseDetail: 'Perimeter tie-beams locked by dovetail tenons and protected by gold-dragon Hexi lacquer polychromy.',
    spottingTip: 'Notice how Ming/Qing Dougong line the eaves like a dense jeweled necklace (1/5 column height)—then count all 10 beasts ending in winged Xingshi!',
    dynastyNote: 'Built under Yongle (1420), reconstructed under Kangxi (1695) at the heart of the Forbidden City.',
  },
};

const BEAST_EN_MAP = {
  'RB-LONG': ['1st Beast · Imperial Dragon', 'Leads all numbered ridge beasts; caps the 1st垂脊 iron tile-pin with twin dragon horns.'],
  'RB-FENG': ['2nd Beast · Sacred Phoenix', 'Second in rank; seals the 2nd ridge-tile nail while breaking corner wind vortices.'],
  'RB-SHIZI': ['3rd Beast · Guardian Lion', 'Third in rank (terminal beast on minor 3-beast halls); curled mane lion capping the 3rd iron pin.'],
  'RB-TIANMA': ['4th Beast · Celestial Winged Horse', 'Fourth in rank; winged steed sealing the 4th ridge pin along the upturned corner eave.'],
  'RB-HAIMA': ['5th Beast · Sea Horse', 'Fifth in rank (terminal beast on 5-beast palace halls); water-spirit steed warding off fire.'],
  'RB-SUANNI': ['6th Beast · Suanni Mythical Lion', 'Sixth in rank; smoke-eating dragon offspring guarding ancient timber roofs from fire.'],
  'RB-YAYU': ['7th Beast · Yayu Rain-Calling Sea Beast', 'Seventh in rank (terminal beast on 7-beast courtyard palaces); fish-tailed rain bringer.'],
  'RB-XIEZHI': ['8th Beast · Xiezhi Justice Unicorn', 'Eighth in rank; single-horned mythical beast of justice sealing the upper ridge pin.'],
  'RB-DOUNIU': ['9th Beast · Douniu Cloud-Swallowing Bull', 'Ninth in rank (highest beast on Qianqinggong & Tian\'anmen!); curved bull horns & dragon scales.'],
};

export function localizeItem(item, lang = 'zh') {
  if (!item || lang !== 'en') return item;
  const ov = ITEM_EN_OVERRIDES[item.id];
  if (ov) {
    return {
      ...item,
      displayName: item.enName,
      displaySub: `${item.name} · ${item.pinyin}`,
      tierLabel: ov.tierLabel,
      songTerm: ov.songTerm,
      qingTerm: ov.qingTerm,
      caiFenSpec: ov.caiFenSpec,
      mechanicsRole: ov.mechanicsRole,
      mortiseDetail: ov.mortiseDetail,
      spottingTip: ov.spottingTip,
      dynastyNote: ov.dynastyNote,
    };
  }

  if (BEAST_EN_MAP[item.id]) {
    const [tier, role] = BEAST_EN_MAP[item.id];
    return {
      ...item,
      displayName: item.enName,
      displaySub: `${item.name} · ${item.pinyin}`,
      tierLabel: tier,
      songTerm: `Song Glazed Ridge Guardian (${item.pinyin})`,
      qingTerm: `Qing Imperial Ridge Beast (${item.name})`,
      caiFenSpec: 'Hollow glazed terracotta saddle-tile figurine seated along the corner hip ridge',
      mechanicsRole: `${role} Acts as an aerodynamic ballast and waterproof cap over the iron nail pinning the ridge tile.`,
      mortiseDetail: 'Hollow underside socket cemented with lime-hemp mortar over the iron ridge bolt; interlocking tile lips block rain.',
      spottingTip: `Count backward from the Immortal Riding a Phoenix at the eave tip: "${item.enName}" sits in strict imperial odd-number order!`,
      dynastyNote: 'Standardized in Qing imperial regulations (1, 3, 5, 7, 9 beasts by hall rank; 10 solely on Taihedian).',
    };
  }

  return {
    ...item,
    displayName: item.enName,
    displaySub: `${item.name} (${item.pinyin})`,
  };
}

export const QUICK_LAB_PRESETS = [
  {
    id: 'qa-seismic',
    zhChip: '🌋 8级强震',
    enChip: '🌋 M8 Quake',
    zhOneLiner: '柱脚浮放微摆 + 万千斗拱摩擦 = 卸掉 80%+ 地震横波',
    enOneLiner: 'Floating column feet + Dougong friction = -80% seismic shear',
    targetId: 'DG-LUDOU',
    effect: 'quake',
  },
  {
    id: 'qa-ang',
    zhChip: '⚖️ 下昂杠杆',
    enChip: '⚖️ Seesaw Lever',
    zhOneLiner: '32°斜插跷跷板：内梁压昂尾，轻松撬起 4 米飞檐',
    enOneLiner: '32° seesaw lever: interior beam weight cantilevers 4m eaves',
    targetId: 'DG-XIAANG-1',
    effect: 'lever',
  },
  {
    id: 'qa-dynasty',
    zhChip: '🏯 唐宋vs明清',
    enChip: '🏯 Tang vs Qing',
    zhOneLiner: '大如巨伞(占柱高1/2)＝唐宋；小如项链(一排8朵)＝明清',
    enOneLiner: '1/2 column height = Tang/Song; 1/5 height frieze = Ming/Qing',
    targetId: 'LM-FOGUANG',
    effect: 'explode',
  },
  {
    id: 'qa-roof-diff',
    zhChip: '🐉 庑殿vs歇山',
    enChip: '🐉 Hip vs Gable',
    zhOneLiner: '侧面斜坡到底＝五脊庑殿；半坡露三角山花＝九脊歇山',
    enOneLiner: '4 full slopes = Wudian Hip; half-slope triangle = 9-Ridge Xieshan',
    targetId: 'RF-XIESHAN',
    effect: 'explode',
  },
  {
    id: 'qa-beasts',
    zhChip: '🦁 太和十兽',
    enChip: '🦁 10 Beasts',
    zhOneLiner: '每尊神兽底下都罩着防漏瓦钉；唯太和殿独有第十兽「行什」',
    enOneLiner: 'Each beast caps a waterproof roof nail; #10 Xingshi is unique to Taihedian',
    targetId: 'RB-XINGSHI',
    effect: 'focus',
  },
  {
    id: 'qa-sunmao',
    zhChip: '🪵 燕尾自锁',
    enChip: '🪵 Dovetail',
    zhOneLiner: '梯形前宽后窄水平拉不脱，顶压栌斗垂直跳不出',
    enOneLiner: 'Flared trapezoid locks tension; Ludou cap seals vertical exit',
    targetId: 'MT-YANWEI',
    effect: 'joint',
  },
];

/**
 * Generates concise visual metrics (1-line takeaway, 3 spec pills, 2 dynasty comparison bars)
 * so the Right Panel communicates mechanics visually instead of walls of prose.
 */
export function getVisualMetrics(rawItem, lang = 'zh') {
  if (!rawItem) return null;
  const isEn = lang === 'en';
  const id = rawItem.id;

  const customSpecs = {
    'DG-XIAANG-1': {
      zhTakeaway: '⚡ 竹片尖嘴斜插内梁 = 唐宋真昂大杠杆',
      enTakeaway: '⚡ Sliced-bamboo beak piercing ceiling = True Tang-Song lever',
      zhChips: [['斜置倾角', '32°'], ['省力杠杆', '2.4 : 1'], ['断面模数', '足材 21×10分']],
      enChips: [['Tilt Angle', '32°'], ['Lever Ratio', '2.4 : 1'], ['Section', '21×10 fen']],
      bars: [
        { zh: '唐辽宋 · 真昂承重杠杆', en: 'Tang-Song · True Load Lever', pct: 95 },
        { zh: '明清 · 象鼻装饰假昂', en: 'Ming-Qing · Decorative Beak', pct: 28 },
      ],
    },
    'DG-XIAANG-2': {
      zhTakeaway: '⚡ 双剑并列斜挑 4 米深檐 · 三角斜撑抗风剪',
      enTakeaway: '⚡ Twin parallel levers cantilever 4m eaves & brace wind shear',
      zhChips: [['总出跳深', '4跳 (120分)'], ['挑檐跨度', '~3.96 m'], ['抗剪刚度', '+165%']],
      enChips: [['Outreach', '4 Jumps'], ['Eave Span', '~3.96 m'], ['Shear Rigidity', '+165%']],
      bars: [
        { zh: '唐佛光寺 · 七铺作双昂', en: 'Tang Foguang · Twin Ang', pct: 96 },
        { zh: '清官式 · 溜金挑杆化', en: 'Qing Palace · Liujin Tail', pct: 42 },
      ],
    },
    'DG-LUDOU': {
      zhTakeaway: '⚡ 斗腹内凹弧线 = 唐宋古制；平直切角 = 明清',
      enTakeaway: '⚡ Scooped concave belly = Tang/Song; flat bevel = Ming/Qing',
      zhChips: [['方广尺寸', '32 × 32分'], ['十字卯深', '8 分'], ['荷载汇集', '100% 总枢']],
      enChips: [['Width', '32 × 32 fen'], ['Cross Slot', '8 fen'], ['Load Hub', '100% Base']],
      bars: [
        { zh: '唐宋栌斗 · 占柱高 1/2', en: 'Tang-Song · 50% Col Height', pct: 92 },
        { zh: '明清坐斗 · 占柱高 1/5', en: 'Ming-Qing · 20% Col Height', pct: 34 },
      ],
    },
    'DG-COL': {
      zhTakeaway: '⚡ 柱头微收(卷杀) + 向内微倾1%(侧脚) = 千年不散架',
      enTakeaway: '⚡ Entasis taper + 1% inward tilt = Self-centering frame',
      zhChips: [['侧脚内倾', '1.0%'], ['柱径模数', '42～45分'], ['柱根节点', '浮放隔震']],
      enChips: [['Inward Tilt', '1.0%'], ['Diameter', '42–45 fen'], ['Base', 'Floating Plinth']],
      bars: [
        { zh: '唐宋 · 梭柱侧脚生起', en: 'Tang-Song · Entasis & Tilt', pct: 90 },
        { zh: '明清 · 等径直立圆柱', en: 'Ming-Qing · Straight Vertical', pct: 40 },
      ],
    },
    'MT-YANWEI': {
      zhTakeaway: '⚡ 前宽后窄越拉越紧 + 栌斗封顶 = 三维全锁死',
      enTakeaway: '⚡ Flared tail wedges tighter under pull + Ludou seals top',
      zhChips: [['燕尾锥比', '1 : 1.28'], ['抗拔锁定', '水平自锁'], ['装配方向', '垂直落槽']],
      enChips: [['Flare Ratio', '1 : 1.28'], ['Tension Lock', 'Self-Wedging'], ['Insert Axis', 'Top-Down']],
      bars: [
        { zh: '榫卯柔箍 · 大震不断裂', en: 'Dovetail Ring · Ductile Lock', pct: 94 },
        { zh: '刚性铁钉 · 锈蚀易剪断', en: 'Iron Spikes · Brittle Shear', pct: 25 },
      ],
    },
    'MT-GUANJIAO': {
      zhTakeaway: '⚡ 大木柱不埋入土、浮站石础 = 墙倒屋不塌',
      enTakeaway: '⚡ Unbolted column foot rocks on stone = Base isolation',
      zhChips: [['榫长比例', '柱径 1/4'], ['隔震减波', '> 80%'], ['震后复位', '自重回正']],
      enChips: [['Tenon Stub', '1/4 Dia.'], ['Wave Cut', '> 80%'], ['Reset', 'Gravity Self-Right']],
      bars: [
        { zh: '浮放摇摆 · 8级强震完好', en: 'Floating Plinth · Survives M8', pct: 96 },
        { zh: '深埋浇死 · 柱根易折断', en: 'Rigid Buried · Base Snap', pct: 22 },
      ],
    },
  };

  const preset = customSpecs[id];
  if (preset) {
    return {
      takeaway: isEn ? preset.enTakeaway : preset.zhTakeaway,
      chips: (isEn ? preset.enChips : preset.zhChips).map(([label, value]) => ({ label, value })),
      bars: preset.bars.map((b) => ({ label: isEn ? b.en : b.zh, pct: b.pct })),
    };
  }

  // Category-smart compact visual fallback for all remaining 42 items
  const loc = localizeItem(rawItem, lang);
  const firstSentence = loc.spottingTip.replace(/^\[Field Guide\]\s*/, '').split(/[！!。；;]/)[0];
  const takeaway = `⚡ ${firstSentence.length > 44 ? `${firstSentence.slice(0, 44)}…` : firstSentence}`;

  if (rawItem.category === 'dougong') {
    return {
      takeaway,
      chips: isEn
        ? [
            { label: 'Tier Step', value: `#${rawItem.buildOrder} / 16` },
            { label: 'Module', value: '15×10 fen' },
            { label: 'Damping', value: 'Friction Slip' },
          ]
        : [
            { label: '营造层序', value: `第 ${rawItem.buildOrder}/16 步` },
            { label: '材分断面', value: '15×10 分' },
            { label: '抗震机制', value: '摩擦耗能' },
          ],
      bars: [
        { label: isEn ? 'Tang-Song · Structural Scale' : '唐辽宋 · 结构承重雄大', pct: 88 },
        { label: isEn ? 'Ming-Qing · Compact Frieze' : '明清 · 纤巧繁密垫层', pct: 36 },
      ],
    };
  }

  if (rawItem.category === 'roof' || rawItem.category === 'beast') {
    const isBeast = rawItem.category === 'beast';
    return {
      takeaway,
      chips: isEn
        ? [
            { label: isBeast ? 'Hidden Role' : 'Curve Rule', value: isBeast ? 'Seals Nail' : 'Song Juzhe' },
            { label: 'Runoff', value: 'Ski-Jump Eave' },
            { label: 'Rank', value: `Tier #${rawItem.buildOrder}` },
          ]
        : [
            { label: isBeast ? '暗藏机能' : '曲面算法', value: isBeast ? '罩护瓦钉防漏' : '宋代举折' },
            { label: '排水飞檐', value: '吐水疾而霤远' },
            { label: '礼制序列', value: `第 ${rawItem.buildOrder} 阶` },
          ],
      bars: [
        { label: isEn ? 'Tang-Song · Gentle Deep Eave (26°)' : '唐宋 · 平缓深出檐 (~26°)', pct: 86 },
        { label: isEn ? 'Ming-Qing · Steep Pitch (35°+)' : '明清 · 高耸陡屋面 (35°+)', pct: 58 },
      ],
    };
  }

  if (rawItem.category === 'joint') {
    return {
      takeaway,
      chips: isEn
        ? [
            { label: 'Fasteners', value: '0 Nails / Glue' },
            { label: 'Tolerance', value: '±0.2 mm' },
            { label: 'Wood Move', value: '3–5% Flex' },
          ]
        : [
            { label: '铁钉胶水', value: '0 钉 0 胶' },
            { label: '阴阳咬合', value: '半刚性自锁' },
            { label: '顺应胀缩', value: '3%～5% 呼吸' },
          ],
      bars: [
        { label: isEn ? 'Mortise-Tenon · Cyclic Ductility' : '传统榫卯 · 往复柔韧耗能', pct: 93 },
        { label: isEn ? 'Metal Bolts · Wood Splitting' : '铁钉死接 · 干缩劈裂隐患', pct: 26 },
      ],
    };
  }

  // Landmark
  return {
    takeaway,
    chips: isEn
      ? [
          { label: 'Fasteners', value: '100% Nail-Free' },
          { label: 'Seismic Record', value: '900–1200 Yrs' },
          { label: 'Dougong Ratio', value: id === 'LM-TAIHE' ? '1/5 Column' : '1/2 Column' },
        ]
      : [
          { label: '营造方式', value: '纯木无钉' },
          { label: '屹立年限', value: id === 'LM-TAIHE' ? '600+ 年' : '970～1240 年' },
          { label: '斗拱柱高比', value: id === 'LM-TAIHE' ? '约 1 / 5' : '约 1 / 2' },
        ],
    bars: [
      { label: isEn ? 'Bracket-to-Column Scale' : '本殿斗拱雄大指数', pct: id === 'LM-TAIHE' ? 42 : 95 },
      { label: isEn ? 'Seismic Survival Record' : '历次强震存续表现', pct: 98 },
    ],
  };
}

