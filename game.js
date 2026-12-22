/* ════════════════════════════════════════════════════════════
   TYPE STORM · 指尖风暴
   Pure vanilla JS. No build step, no dependencies.
   ════════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  const SAVE_KEY = 'type-storm-save-v1';
  const TIMED_SECONDS = 60;
  const FLOW_TOTAL = 20;
  const DANGER_HEIGHT = 76;
  const MAX_LEVEL = 8;
  const LEVEL_STEP_SECONDS = 17;
  const PET_FEED_COST = 3;
  const PET_PAT_COOLDOWN = 2400;
  const PET_LEVEL_THRESHOLDS = [0, 60, 150, 280, 440, 640, 880, 1160];
  const PET_FINAL_GOAL = 1440;
  const PET_STAGE_NAMES = ['小墨团', '墨墨兽', '星纹兽', '风暴伙伴'];

  const MODE_META = {
    survival: { name: '生存模式', short: '生存', start: '开始生存挑战' },
    timed: { name: '60 秒冲刺', short: '60 秒', start: '开始 60 秒冲刺' },
    flow: { name: '连打模式', short: '连打', start: '开始连打挑战' },
  };

  const GRADE_IDS = [1, 2, 3, 4, 5, 6];
  const DEFAULT_GRADE = 3;
  const GRADE_META = {
    1: { name: '一年级', desc: '3–4 个字母 · 入门基础' },
    2: { name: '二年级', desc: '4–5 个字母 · 日常词汇' },
    3: { name: '三年级', desc: '5–6 个字母 · 常见词汇' },
    4: { name: '四年级', desc: '6–7 个字母 · 进阶词汇' },
    5: { name: '五年级', desc: '7–9 个字母 · 长词挑战' },
    6: { name: '六年级', desc: '9–15 个字母 · 综合挑战' },
  };

  const DIFFICULTY_ORDER = ['relaxed', 'standard', 'expert'];
  const DIFFICULTY_META = {
    relaxed: { name: '悠闲', desc: '下落更慢，适合热身', flowDesc: '换词更从容，适合慢慢打', fallSpeed: 0.82, spawnGap: 1.18, flowGap: 0.58 },
    standard: { name: '标准', desc: '标准节奏，推荐首选', flowDesc: '标准换词节奏，推荐首选', fallSpeed: 1, spawnGap: 1, flowGap: 0.34 },
    expert: { name: '极速', desc: '下落更快，单词更密', flowDesc: '换词更快，节奏更紧凑', fallSpeed: 1.28, spawnGap: 0.86, flowGap: 0.16 },
  };

  const PET_SPRITE_SVG = [
    '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">',
    '<ellipse cx="60" cy="110" rx="32" ry="5.5" fill="#0b152b" opacity=".18"/>',
    '<g class="pet-tail"><path d="M96 83 C112 81 115 95 105 103 C101 106 99 100 101 96" fill="none" stroke="#111a2e" stroke-width="4.2" stroke-linecap="round"/></g>',
    '<path d="M28 38 C18 31 11 16 17 11 C24 6 39 16 47 25 Z" fill="#79e4ca" stroke="#111a2e" stroke-width="3.5" stroke-linejoin="round"/>',
    '<path d="M92 38 C102 31 109 16 103 11 C96 6 81 16 73 25 Z" fill="#79e4ca" stroke="#111a2e" stroke-width="3.5" stroke-linejoin="round"/>',
    '<path d="M23 26 C19 21 18 17 21 16 C25 15 31 20 35 25 Z" fill="#ff8f78"/>',
    '<path d="M97 26 C101 21 102 17 99 16 C95 15 89 20 85 25 Z" fill="#ff8f78"/>',
    '<path d="M60 15 C86 15 104 34 104 61 C104 88 87 105 60 105 C33 105 16 88 16 61 C16 34 34 15 60 15 Z" fill="#79e4ca" stroke="#111a2e" stroke-width="3.5" stroke-linejoin="round"/>',
    '<ellipse cx="60" cy="82" rx="24" ry="17" fill="#c7fbec"/>',
    '<ellipse cx="31" cy="72" rx="6.5" ry="3.7" fill="#ff5c3e" opacity=".65"/>',
    '<ellipse cx="89" cy="72" rx="6.5" ry="3.7" fill="#ff5c3e" opacity=".65"/>',
    '<g class="pet-eye"><ellipse cx="45" cy="58" rx="5.6" ry="6.4" fill="#111a2e"/><circle cx="43" cy="55.5" r="1.9" fill="#fffaf0"/></g>',
    '<g class="pet-eye"><ellipse cx="75" cy="58" rx="5.6" ry="6.4" fill="#111a2e"/><circle cx="73" cy="55.5" r="1.9" fill="#fffaf0"/></g>',
    '<path d="M54 70 Q60 77 66 70" fill="none" stroke="#111a2e" stroke-width="2.6" stroke-linecap="round"/>',
    '<ellipse cx="43" cy="103" rx="10.5" ry="5.2" fill="#79e4ca" stroke="#111a2e" stroke-width="3.2"/>',
    '<ellipse cx="77" cy="103" rx="10.5" ry="5.2" fill="#79e4ca" stroke="#111a2e" stroke-width="3.2"/>',
    '<g class="pet-scarf"><path d="M25 86 Q60 100 95 86" fill="none" stroke="#ff5c3e" stroke-width="8" stroke-linecap="round"/><path d="M82 94 C87 101 92 108 90 114 C85 113 79 106 77 99 Z" fill="#ff5c3e" stroke="#111a2e" stroke-width="2.5" stroke-linejoin="round"/><path d="M27 86 Q60 99 93 86" fill="none" stroke="#111a2e" stroke-width="1.4" stroke-linecap="round" opacity=".35"/></g>',
    '<g class="pet-star"><path d="M60 69 L62.6 75 L69 75.8 L64.2 80 L65.5 86.4 L60 83 L54.5 86.4 L55.8 80 L51 75.8 L57.4 75 Z" fill="#ffd044" stroke="#111a2e" stroke-width="2" stroke-linejoin="round"/></g>',
    '<g class="pet-crown"><path d="M35 27 L39 9 L50 18 L60 4 L70 18 L81 9 L85 27 Z" fill="#ffd044" stroke="#111a2e" stroke-width="3.2" stroke-linejoin="round"/><circle cx="60" cy="18" r="3.2" fill="#ff5c3e" stroke="#111a2e" stroke-width="1.7"/></g>',
    '<g class="pet-sparkle" fill="#ffd044" stroke="#111a2e" stroke-width="1.3"><path d="M13 40 l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2 z"/><path d="M107 52 l1.5 3 3 1.5 -3 1.5 -1.5 3 -1.5 -3 -3 -1.5 3 -1.5 z"/></g>',
    '</svg>',
  ].join('');

  const WORDS_RAW = {
    easy: [
      ['cat', '猫'], ['dog', '狗'], ['sun', '太阳'], ['rain', '雨'], ['book', '书'],
      ['time', '时间'], ['blue', '蓝色'], ['bird', '鸟'], ['cake', '蛋糕'], ['moon', '月亮'],
      ['star', '星星'], ['wind', '风'], ['tree', '树'], ['fish', '鱼'], ['milk', '牛奶'],
      ['jump', '跳跃'], ['game', '游戏'], ['code', '代码'], ['type', '打字'], ['fast', '快速'],
      ['calm', '平静'], ['hope', '希望'], ['idea', '想法'], ['kind', '友善'], ['play', '玩耍'],
      ['snow', '雪'], ['leaf', '叶子'], ['fire', '火'], ['song', '歌曲'], ['note', '笔记'],
      ['open', '打开'], ['good', '好的'], ['mind', '头脑'], ['wave', '波浪'], ['glow', '发光'],
      ['echo', '回声'], ['root', '根'], ['sky', '天空'], ['sea', '海'], ['key', '钥匙'],
      ['dream', '梦想'], ['smile', '微笑'], ['light', '光'], ['music', '音乐'], ['ocean', '海洋'],
      ['plant', '植物'], ['piano', '钢琴'], ['sleep', '睡眠'], ['cloud', '云'], ['sweet', '甜蜜的'],
      ['brave', '勇敢的'], ['color', '颜色'], ['dance', '跳舞'], ['fresh', '新鲜的'], ['green', '绿色'],
      ['happy', '快乐的'], ['lucky', '幸运的'], ['magic', '魔法'], ['paper', '纸'], ['quiet', '安静的'],
      ['river', '河流'], ['space', '太空'], ['train', '火车'], ['world', '世界'], ['youth', '青春'],
      ['bread', '面包'], ['clock', '时钟'], ['earth', '地球'], ['flame', '火焰'], ['grape', '葡萄'],
      ['heart', '心'], ['lemon', '柠檬'], ['peach', '桃子'], ['stone', '石头'], ['tiger', '老虎'],
      ['voice', '声音'], ['water', '水'], ['whale', '鲸'], ['apple', '苹果'], ['beach', '海滩'],
      ['candy', '糖果'], ['chair', '椅子'], ['house', '房子'], ['mouse', '老鼠'], ['pizza', '披萨'],
      ['robot', '机器人'], ['shell', '贝壳'], ['sugar', '糖'], ['sunny', '晴朗的'],
    ],
    medium: [
      ['planet', '行星'], ['galaxy', '银河'], ['motion', '运动'], ['coffee', '咖啡'], ['garden', '花园'],
      ['pencil', '铅笔'], ['summer', '夏天'], ['winter', '冬天'], ['forest', '森林'], ['island', '岛屿'],
      ['silent', '安静的'], ['rhythm', '节奏'], ['bright', '明亮的'], ['beyond', '超越'], ['wonder', '奇迹'],
      ['future', '未来'], ['rocket', '火箭'], ['memory', '记忆'], ['breeze', '微风'], ['screen', '屏幕'],
      ['signal', '信号'], ['puzzle', '谜题'], ['danger', '危险'], ['courage', '勇气'], ['freedom', '自由'],
      ['journey', '旅程'], ['balance', '平衡'], ['machine', '机器'], ['pattern', '模式'], ['morning', '早晨'],
      ['thunder', '雷声'], ['whisper', '低语'], ['crystal', '水晶'], ['gravity', '重力'], ['harbor', '港口'],
      ['horizon', '地平线'], ['lantern', '灯笼'], ['mystery', '神秘'], ['painter', '画家'], ['station', '车站'],
      ['network', '网络'], ['digital', '数字的'], ['purpose', '目标'], ['flutter', '拍动'], ['sparkle', '闪耀'],
      ['sunrise', '日出'], ['compass', '指南针'], ['pixel', '像素'], ['voyage', '航行'], ['orchard', '果园'],
      ['velvet', '天鹅绒'], ['bamboo', '竹子'], ['canyon', '峡谷'], ['dolphin', '海豚'], ['eclipse', '日食'],
      ['feather', '羽毛'], ['glacier', '冰川'], ['harmony', '和谐'], ['jasmine', '茉莉'], ['kingdom', '王国'],
      ['library', '图书馆'], ['meadow', '草地'], ['nectar', '花蜜'], ['oasis', '绿洲'], ['pacific', '平静的'],
      ['quartz', '石英'], ['rainbow', '彩虹'], ['silver', '银色'], ['tunnel', '隧道'], ['umbrella', '雨伞'],
      ['violet', '紫罗兰'], ['whistle', '口哨'], ['zephyr', '和风'], ['battery', '电池'], ['captain', '船长'],
      ['diamond', '钻石'], ['emerald', '翡翠'], ['festival', '节日'], ['harvest', '收获'], ['invention', '发明'],
      ['journal', '日记'], ['kitten', '小猫'], ['legend', '传说'], ['magnet', '磁铁'], ['nostalgia', '怀旧'],
      ['optimist', '乐观主义者'], ['pioneer', '先锋'], ['quality', '质量'], ['shadow', '影子'], ['treasure', '宝藏'],
      ['unicorn', '独角兽'], ['village', '村庄'], ['wander', '漫游'], ['yellow', '黄色'], ['zodiac', '星座'],
      ['voyager', '航行者'], ['whimsy', '奇思妙想'], ['lanterns', '灯笼'], ['seashell', '海贝'],
    ],
    hard: [
      ['adventure', '冒险'], ['velocity', '速度'], ['starlight', '星光'], ['resonance', '共鸣'],
      ['moonlight', '月光'], ['daydream', '白日梦'], ['fearless', '无畏的'], ['momentum', '动力'],
      ['electricity', '电'], ['imagination', '想象力'], ['constellation', '星座'], ['extraordinary', '非凡的'],
      ['architecture', '建筑'], ['tranquility', '宁静'], ['accomplishment', '成就'], ['determination', '决心'],
      ['celebration', '庆祝'], ['opportunity', '机会'], ['revolution', '革命'], ['destination', '目的地'],
      ['illumination', '照明'], ['inspiration', '灵感'], ['perseverance', '毅力'], ['overwhelming', '压倒性的'],
      ['synchronization', '同步'], ['unbelievable', '难以置信的'], ['responsibility', '责任'],
      ['transformation', '转变'], ['championship', '冠军'], ['communication', '沟通'], ['entertainment', '娱乐'],
      ['understanding', '理解'], ['environment', '环境'], ['incredible', '难以置信的'], ['technology', '科技'],
      ['friendship', '友谊'], ['experience', '经历'], ['beautiful', '美丽的'], ['butterfly', '蝴蝶'],
      ['chocolate', '巧克力'], ['wonderful', '精彩的'], ['yesterday', '昨天'], ['knowledge', '知识'],
      ['landscape', '风景'], ['brilliant', '杰出的'], ['challenge', '挑战'], ['confident', '自信的'],
      ['wonderland', '仙境'], ['sandcastle', '沙堡'], ['basketball', '篮球'], ['watermelon', '西瓜'],
      ['strawberry', '草莓'], ['photograph', '照片'], ['adventurous', '爱冒险的'], ['comfortable', '舒适的'],
      ['discovery', '发现'], ['harmonious', '和谐的'], ['masterpiece', '杰作'], ['mountainous', '多山的'],
      ['serendipity', '意外之喜'], ['perspective', '视角'], ['playground', '游乐场'], ['snowflake', '雪花'],
      ['sunflower', '向日葵'], ['timekeeper', '计时员'], ['typewriter', '打字机'], ['wavelength', '波长'],
      ['wilderness', '荒野'], ['blueberry', '蓝莓'], ['fireworks', '烟花'], ['paperback', '平装书'],
      ['rainstorm', '暴风雨'], ['crossword', '填字游戏'], ['afterglow', '余晖'], ['nightfall', '黄昏'],
      ['silverware', '银器'], ['keyboard', '键盘'], ['typewriting', '打字'],
    ],
  };

  const GRADE_WORDS = {
    1: [
      'cat', 'dog', 'sun', 'sky', 'sea', 'key',
      'rain', 'book', 'time', 'blue', 'bird', 'cake', 'moon', 'star', 'wind', 'tree',
      'fish', 'milk', 'jump', 'game', 'play', 'snow', 'leaf', 'fire', 'song', 'good',
      'kind', 'open',
    ],
    2: [
      'code', 'type', 'fast', 'calm', 'hope', 'idea', 'note', 'glow', 'echo', 'root', 'mind', 'wave',
      'dream', 'smile', 'light', 'music', 'ocean', 'plant', 'piano', 'sleep', 'cloud', 'sweet',
      'brave', 'color', 'dance', 'fresh', 'green', 'happy', 'lucky', 'magic', 'paper', 'quiet',
      'river', 'space', 'train', 'world', 'bread', 'clock', 'water', 'apple',
    ],
    3: [
      'youth', 'earth', 'flame', 'grape', 'heart', 'lemon', 'peach', 'stone', 'tiger', 'voice',
      'whale', 'beach', 'candy', 'chair', 'house', 'mouse', 'pizza', 'robot', 'shell', 'sugar', 'sunny',
      'pixel', 'oasis',
      'planet', 'galaxy', 'motion', 'coffee', 'garden', 'pencil', 'summer', 'winter', 'forest',
      'island', 'silent', 'rhythm', 'bright', 'beyond', 'wonder', 'future', 'rocket', 'memory',
      'breeze', 'screen', 'signal', 'puzzle', 'danger', 'harbor', 'kitten', 'yellow', 'shadow',
    ],
    4: [
      'voyage', 'velvet', 'bamboo', 'canyon', 'meadow', 'nectar', 'quartz', 'silver', 'tunnel', 'violet',
      'zephyr', 'legend', 'magnet', 'wander', 'zodiac', 'whimsy',
      'courage', 'freedom', 'journey', 'balance', 'machine', 'pattern', 'morning', 'thunder',
      'whisper', 'crystal', 'gravity', 'horizon', 'lantern', 'mystery', 'painter', 'station',
      'network', 'digital', 'purpose', 'flutter', 'sparkle', 'sunrise', 'compass', 'orchard',
      'dolphin', 'eclipse', 'feather', 'glacier', 'harmony', 'jasmine',
    ],
    5: [
      'kingdom', 'library', 'pacific', 'rainbow', 'whistle', 'battery', 'captain', 'diamond',
      'emerald', 'harvest', 'journal', 'pioneer', 'quality', 'unicorn', 'village', 'voyager',
      'umbrella', 'festival', 'optimist', 'treasure', 'lanterns', 'seashell', 'invention', 'nostalgia',
      'velocity', 'daydream', 'fearless', 'momentum', 'keyboard',
      'adventure', 'starlight', 'resonance', 'moonlight', 'beautiful', 'butterfly', 'chocolate',
      'wonderful', 'knowledge', 'landscape', 'brilliant', 'challenge', 'confident', 'discovery',
      'snowflake', 'sunflower', 'blueberry', 'fireworks', 'rainstorm',
    ],
    6: [
      'yesterday', 'paperback', 'crossword', 'afterglow', 'nightfall',
      'revolution', 'incredible', 'technology', 'friendship', 'experience', 'wonderland', 'sandcastle',
      'basketball', 'watermelon', 'strawberry', 'photograph', 'harmonious', 'playground', 'timekeeper',
      'typewriter', 'wavelength', 'wilderness', 'silverware',
      'electricity', 'imagination', 'tranquility', 'celebration', 'opportunity', 'destination',
      'inspiration', 'environment', 'adventurous', 'comfortable', 'masterpiece', 'mountainous',
      'serendipity', 'perspective', 'typewriting',
      'architecture', 'illumination', 'perseverance', 'overwhelming', 'unbelievable', 'championship',
      'constellation', 'extraordinary', 'determination', 'communication', 'entertainment',
      'understanding', 'accomplishment', 'responsibility', 'transformation', 'synchronization',
    ],
  };

  const WORD_BANK = [];
  Object.keys(WORDS_RAW).forEach(tier => {
    WORDS_RAW[tier].forEach(([text, cn]) => {
      const word = { text, cn, tier };
      WORD_BANK.push(word);
    });
  });

  const WORD_BY_TEXT = new Map(WORD_BANK.map(word => [word.text, word]));
  const GRADE_POOLS = {};
  GRADE_IDS.forEach(grade => {
    GRADE_POOLS[grade] = (GRADE_WORDS[grade] || [])
      .map(text => WORD_BY_TEXT.get(text))
      .filter(Boolean);
  });

  const $ = (selector, root = document) => root.querySelector(selector);
  const modeButtons = Array.from(document.querySelectorAll('.mode-option'));
  const difficultyButtons = Array.from(document.querySelectorAll('.difficulty-option'));
  const gradeButtons = Array.from(document.querySelectorAll('.grade-option'));
  const ladderChips = Array.from(document.querySelectorAll('.ladder-chips span'));

  const els = {
    brandHome: $('#brandHome'),
    headerHint: $('#headerHint'),
    soundToggle: $('#soundToggle'),
    soundLabel: $('#soundLabel'),
    pauseBtn: $('#pauseBtn'),
    homeView: $('#homeView'),
    gameView: $('#gameView'),
    startBtn: $('#startBtn'),
    startLabel: $('#startLabel'),
    homeBest: $('#homeBest'),
    difficultyDesc: $('#difficultyDesc'),
    gradeDesc: $('#gradeDesc'),
    petStrip: $('#petStrip'),
    petPortrait: $('#petPortrait'),
    petStageName: $('#petStageName'),
    petLevel: $('#petLevel'),
    petSnacks: $('#petSnacks'),
    petXpTrack: $('#petXpTrack'),
    petXpFill: $('#petXpFill'),
    petXpText: $('#petXpText'),
    petFullTrack: $('#petFullTrack'),
    petFullFill: $('#petFullFill'),
    petHappyTrack: $('#petHappyTrack'),
    petHappyFill: $('#petHappyFill'),
    petSpeech: $('#petSpeech'),
    petFeedBtn: $('#petFeedBtn'),
    petPatBtn: $('#petPatBtn'),
    scoreDisp: $('#scoreDisp'),
    dashMode: $('#dashMode'),
    comboDisp: $('#comboDisp'),
    multDisp: $('#multDisp'),
    comboFill: $('#comboFill'),
    multCaption: $('#multCaption'),
    wpmDisp: $('#wpmDisp'),
    accDisp: $('#accDisp'),
    clearedDisp: $('#clearedDisp'),
    levelDisp: $('#levelDisp'),
    levelStatLabel: $('#levelStatLabel'),
    levelStatUnit: $('#levelStatUnit'),
    dashNoteOne: $('#dashNoteOne'),
    dashNoteTwo: $('#dashNoteTwo'),
    dashNoteThree: $('#dashNoteThree'),
    dashBestMode: $('#dashBestMode'),
    dashBestScore: $('#dashBestScore'),
    dashBestWpm: $('#dashBestWpm'),
    arena: $('#arena'),
    modeBadge: $('#modeBadge'),
    arenaTitle: $('#arenaTitle'),
    livesWrap: $('#livesWrap'),
    hearts: $('#hearts'),
    timeWrap: $('#timeWrap'),
    timeDisp: $('#timeDisp'),
    arenaLevel: $('#arenaLevel'),
    flowWrap: $('#flowWrap'),
    flowDone: $('#flowDone'),
    timerTrack: $('#timerTrack'),
    timerFill: $('#timerFill'),
    stage: $('#stage'),
    stageToast: $('#stageToast'),
    arenaPet: $('#arenaPet'),
    arenaPetBubble: $('#arenaPetBubble'),
    miniScore: $('#miniScore'),
    miniCombo: $('#miniCombo'),
    miniMult: $('#miniMult'),
    dock: $('#dock'),
    dockTarget: $('#dockTarget'),
    typeLine: $('#typeLine'),
    mobileInput: $('#mobileInput'),
    mobileDelete: $('#mobileDelete'),
    arenaOverlay: $('#arenaOverlay'),
    srStatus: $('#srStatus'),
  };

  const reducedMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  const emptyBest = () => ({ score: 0, wpm: 0, accuracy: 0, maxCombo: 0, cleared: 0 });
  const emptyPet = () => ({ xp: 0, fullness: 70, happiness: 70, snacks: 3, lastPetAt: 0 });
  const emptyGradeSet = () => Object.fromEntries(GRADE_IDS.map(grade => [grade, emptyBest()]));
  const emptyBestSet = () => Object.fromEntries(
    DIFFICULTY_ORDER.map(difficulty => [difficulty, emptyGradeSet()])
  );

  const state = {
    phase: 'idle',
    session: 0,
    mode: 'survival',
    difficulty: 'standard',
    grade: DEFAULT_GRADE,
    words: [],
    activeWord: null,
    typed: '',
    score: 0,
    combo: 0,
    maxCombo: 0,
    cleared: 0,
    missed: 0,
    correctKeys: 0,
    totalKeys: 0,
    elapsed: 0,
    timeLeft: TIMED_SECONDS,
    lives: 3,
    level: 1,
    spawnTimer: 0,
    hudTimer: 0,
    countdownTimer: 0,
    toastTimer: 0,
    wrongTimer: 0,
    hitTimer: 0,
    seenRecent: [],
    laneLastSpawn: [],
    finalAcc: 0,
    finalWpm: 0,
    isNewRecord: false,
    petXpRun: 0,
    petSnacksRun: 0,
    petCelebration: '',
  };

  let selectedMode = 'survival';
  let selectedDifficulty = 'standard';
  let selectedGrade = DEFAULT_GRADE;
  let savedBest = Object.fromEntries(Object.keys(MODE_META).map(mode => [mode, emptyBestSet()]));
  let savedPet = emptyPet();
  let muted = false;
  let audioCtx = null;
  let lastFrame = performance.now();
  let wordSeq = 0;
  let suppressDeleteClick = false;
  let petSpeechTimer = 0;
  let arenaPetTimer = 0;
  let lastArenaCheer = 0;

  /* ───────────────────────── Small helpers ───────────────────────── */

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const pad2 = value => String(value).padStart(2, '0');
  const fmtScore = value => Math.round(value).toLocaleString('en-US');
  const multFor = combo => Math.min(5, 1 + Math.floor(combo / 5));
  const stageSize = () => ({ w: els.stage.clientWidth, h: els.stage.clientHeight });
  const isInteractive = target => (
    target instanceof Element &&
    !!target.closest('button, a, input, select, textarea, [contenteditable="true"]')
  );

  function releaseFocus() {
    const active = document.activeElement;
    if (active instanceof HTMLElement && active !== document.body) active.blur();
  }

  /* ───────────────────────── Save data ───────────────────────── */

  function sanitizeBest(raw) {
    const best = emptyBest();
    if (!raw || typeof raw !== 'object') return best;
    Object.keys(best).forEach(key => {
      const value = Number(raw[key]);
      best[key] = Number.isFinite(value) && value > 0 ? value : 0;
    });
    return best;
  }

  function isFlatBest(raw) {
    return 'score' in raw || 'wpm' in raw || 'accuracy' in raw || 'maxCombo' in raw || 'cleared' in raw;
  }

  function sanitizeGradeSet(raw) {
    const set = emptyGradeSet();
    if (!raw || typeof raw !== 'object') return set;

    // Records made before grade selection existed belong to the default grade.
    if (isFlatBest(raw)) {
      set[DEFAULT_GRADE] = sanitizeBest(raw);
      return set;
    }

    GRADE_IDS.forEach(grade => {
      set[grade] = sanitizeBest(raw[grade]);
    });
    return set;
  }

  function sanitizeBestSet(raw) {
    const set = emptyBestSet();
    if (!raw || typeof raw !== 'object') return set;

    // Migrate the original flat record into standard rhythm + default grade.
    if (isFlatBest(raw)) {
      set.standard[DEFAULT_GRADE] = sanitizeBest(raw);
      return set;
    }

    DIFFICULTY_ORDER.forEach(difficulty => {
      set[difficulty] = sanitizeGradeSet(raw[difficulty]);
    });
    return set;
  }

  function sanitizePet(raw) {
    const pet = emptyPet();
    if (!raw || typeof raw !== 'object') return pet;

    const xp = Number(raw.xp);
    const fullness = Number(raw.fullness);
    const happiness = Number(raw.happiness);
    const snacks = Number(raw.snacks);
    const lastPetAt = Number(raw.lastPetAt);

    if (Number.isFinite(xp) && xp > 0) pet.xp = Math.min(99999, Math.round(xp));
    if (Number.isFinite(fullness)) pet.fullness = clamp(fullness, 0, 100);
    if (Number.isFinite(happiness)) pet.happiness = clamp(happiness, 0, 100);
    if (Number.isFinite(snacks) && snacks >= 0) pet.snacks = Math.min(9999, Math.floor(snacks));
    if (Number.isFinite(lastPetAt) && lastPetAt > 0) pet.lastPetAt = lastPetAt;
    return pet;
  }

  function loadSave() {
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data && typeof data === 'object') {
        muted = Boolean(data.muted);
        if (data.best && typeof data.best === 'object') {
          Object.keys(MODE_META).forEach(mode => {
            savedBest[mode] = sanitizeBestSet(data.best[mode]);
          });
        }
        if (MODE_META[data.lastMode]) selectedMode = data.lastMode;
        if (DIFFICULTY_META[data.lastDifficulty]) selectedDifficulty = data.lastDifficulty;
        if (GRADE_META[Number(data.lastGrade)]) selectedGrade = Number(data.lastGrade);
        savedPet = sanitizePet(data.pet);
      }
    } catch (error) {
      // Storage may be unavailable (private mode, file:// restrictions, etc.).
    }
  }

  function persist() {
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify({
        best: savedBest,
        pet: savedPet,
        muted,
        lastMode: selectedMode,
        lastDifficulty: selectedDifficulty,
        lastGrade: selectedGrade,
      }));
    } catch (error) {
      // The game still works without localStorage.
    }
  }

  /* ───────────────────────── Audio ───────────────────────── */

  function unlockAudio() {
    if (muted) return null;
    try {
      if (!audioCtx) {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return null;
        audioCtx = new AudioCtor();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch (error) {
      return null;
    }
  }

  function tone(freq, options = {}) {
    if (muted) return;
    const ctx = unlockAudio();
    if (!ctx) return;

    const {
      duration = 0.06,
      type = 'sine',
      volume = 0.025,
      delay = 0,
      endFreq = null,
    } = options;

    try {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
      }
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + Math.min(0.012, duration / 3));
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.035);
    } catch (error) {
      // Audio is a nice-to-have; never let it interrupt gameplay.
    }
  }

  function playKeySound(progress = 0) {
    tone(520 + Math.min(progress, 12) * 20, { duration: 0.027, type: 'triangle', volume: 0.014 });
  }

  function playErrorSound() {
    tone(170, { duration: 0.09, type: 'sawtooth', volume: 0.026, endFreq: 92 });
  }

  function playClearSound(combo, mult, upgraded) {
    if (upgraded) {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
        tone(freq * (1 + (mult - 2) * 0.02), {
          duration: 0.14,
          type: 'triangle',
          volume: 0.028,
          delay: index * 0.055,
        });
      });
    } else {
      const base = 520 + Math.min(combo % 10, 9) * 11;
      tone(base, { duration: 0.06, type: 'triangle', volume: 0.026 });
      tone(base * 1.5, { duration: 0.11, type: 'triangle', volume: 0.023, delay: 0.055 });
    }
  }

  function playMissSound() {
    tone(122, { duration: 0.2, type: 'sawtooth', volume: 0.035, endFreq: 54 });
  }

  function playCountSound(isGo) {
    if (isGo) {
      tone(523.25, { duration: 0.1, type: 'triangle', volume: 0.03 });
      tone(783.99, { duration: 0.17, type: 'triangle', volume: 0.028, delay: 0.09 });
    } else {
      tone(329.63, { duration: 0.065, type: 'triangle', volume: 0.022 });
    }
  }

  function playEndSound() {
    [440, 392, 329.63].forEach((freq, index) => {
      tone(freq, { duration: 0.16, type: 'triangle', volume: 0.03, delay: index * 0.105 });
    });
  }

  function toggleSound() {
    muted = !muted;
    updateSoundUI();
    persist();
    if (!muted) {
      unlockAudio();
      tone(620, { duration: 0.06, type: 'triangle', volume: 0.024 });
    }
  }

  function updateSoundUI() {
    els.soundToggle.setAttribute('aria-pressed', String(!muted));
    els.soundLabel.textContent = muted ? '声音 关' : '声音 开';
  }

  /* ───────────────────────── Electronic companion ───────────────────────── */

  function petLevelForXp(xp) {
    let level = 1;
    for (let index = 1; index < PET_LEVEL_THRESHOLDS.length; index += 1) {
      if (xp >= PET_LEVEL_THRESHOLDS[index]) level = index + 1;
    }
    return level;
  }

  function petStageForLevel(level) {
    return Math.min(4, Math.ceil(level / 2));
  }

  function petProgress() {
    const level = petLevelForXp(savedPet.xp);
    const base = PET_LEVEL_THRESHOLDS[level - 1];
    const next = level < PET_LEVEL_THRESHOLDS.length ? PET_LEVEL_THRESHOLDS[level] : PET_FINAL_GOAL;
    const span = Math.max(1, next - base);
    const maxed = level === PET_LEVEL_THRESHOLDS.length && savedPet.xp >= PET_FINAL_GOAL;
    return {
      level,
      ratio: clamp((savedPet.xp - base) / span, 0, 1),
      maxed,
      label: maxed ? 'MAX' : `${Math.max(0, Math.floor(savedPet.xp - base))} / ${span}`,
    };
  }

  function syncPetStage() {
    const stage = String(petStageForLevel(petLevelForXp(savedPet.xp)));
    document.querySelectorAll('[data-pet-sprite]').forEach(sprite => {
      if (sprite.dataset.petMounted === '1') sprite.dataset.petStage = stage;
    });
  }

  function hydratePetSprites(root = document) {
    root.querySelectorAll('[data-pet-sprite]').forEach(sprite => {
      if (sprite.dataset.petMounted !== '1') {
        sprite.innerHTML = PET_SPRITE_SVG;
        sprite.dataset.petMounted = '1';
      }
    });
    syncPetStage();
  }

  function updatePetUI() {
    hydratePetSprites();
    const progress = petProgress();
    const stage = petStageForLevel(progress.level);
    const stageName = PET_STAGE_NAMES[stage - 1];
    const feedBlocked = savedPet.snacks < PET_FEED_COST || savedPet.fullness >= 96;

    els.petStageName.textContent = stageName;
    els.petLevel.textContent = `Lv.${progress.level}`;
    els.petSnacks.textContent = String(savedPet.snacks);
    els.petXpFill.style.width = `${Math.round(progress.ratio * 100)}%`;
    els.petXpText.textContent = progress.label;
    els.petFullFill.style.width = `${Math.round(savedPet.fullness)}%`;
    els.petHappyFill.style.width = `${Math.round(savedPet.happiness)}%`;
    els.petXpTrack.setAttribute('aria-valuenow', String(Math.round(progress.ratio * 100)));
    els.petXpTrack.title = `累计默契 ${savedPet.xp}`;
    els.petFullTrack.setAttribute('aria-valuenow', String(Math.round(savedPet.fullness)));
    els.petHappyTrack.setAttribute('aria-valuenow', String(Math.round(savedPet.happiness)));
    els.petFeedBtn.classList.toggle('is-unavailable', feedBlocked);
    els.petFeedBtn.setAttribute('aria-disabled', String(feedBlocked));
    els.petFeedBtn.title = savedPet.snacks < PET_FEED_COST
      ? '星糖不足，去击落单词吧'
      : savedPet.fullness >= 96 ? '墨墨已经吃饱啦' : '消耗 3 颗星糖，恢复饱食和心情';
    els.petPortrait.setAttribute('aria-label', `摸摸墨墨（${stageName}，Lv.${progress.level}）`);
  }

  function petDefaultSpeech() {
    if (savedPet.fullness < 30) return '肚子有点咕咕叫…可以喂我一颗星糖吗？';
    if (savedPet.happiness < 40) return '陪我玩一会儿嘛，摸摸头也可以！';
    if (savedPet.snacks < PET_FEED_COST) return '星糖吃光啦，击落单词就能再赚到！';
    return '看到单词直接敲，剩下的交给我！';
  }

  function setPetSpeech(text, duration = 3600) {
    window.clearTimeout(petSpeechTimer);
    els.petSpeech.textContent = text;
    if (duration > 0) {
      petSpeechTimer = window.setTimeout(() => {
        if (state.phase === 'idle') els.petSpeech.textContent = petDefaultSpeech();
      }, duration);
    }
  }

  function bouncePet(kind) {
    els.petPortrait.classList.remove('is-feeding', 'is-petting');
    void els.petPortrait.offsetWidth;
    els.petPortrait.classList.add(kind === 'feed' ? 'is-feeding' : 'is-petting');
    window.setTimeout(() => {
      els.petPortrait.classList.remove('is-feeding', 'is-petting');
    }, 780);
  }

  function celebratePetEvolution() {
    els.petStrip.classList.remove('is-evolving');
    void els.petStrip.offsetWidth;
    els.petStrip.classList.add('is-evolving');
    window.setTimeout(() => els.petStrip.classList.remove('is-evolving'), 1150);
  }

  function playPetTone(kind) {
    if (kind === 'feed') {
      tone(523.25, { duration: 0.06, type: 'triangle', volume: 0.022 });
      tone(659.25, { duration: 0.11, type: 'triangle', volume: 0.022, delay: 0.06 });
    } else {
      tone(660, { duration: 0.055, type: 'triangle', volume: 0.02 });
      tone(880, { duration: 0.09, type: 'triangle', volume: 0.019, delay: 0.055 });
    }
  }

  function feedPet() {
    if (savedPet.snacks < PET_FEED_COST) {
      setPetSpeech('星糖不够啦，去击落几个单词赚一点吧！', 2400);
      tone(180, { duration: 0.08, type: 'sawtooth', volume: 0.02, endFreq: 120 });
      return;
    }
    if (savedPet.fullness >= 96) {
      setPetSpeech('吃得太饱啦，等会儿再喂我吧～', 2400);
      tone(300, { duration: 0.06, type: 'triangle', volume: 0.02 });
      return;
    }

    const oldLevel = petLevelForXp(savedPet.xp);
    const oldStage = petStageForLevel(oldLevel);
    savedPet.snacks -= PET_FEED_COST;
    savedPet.fullness = Math.min(100, savedPet.fullness + 20);
    savedPet.happiness = Math.min(100, savedPet.happiness + 6);
    savedPet.xp += 10;
    const newLevel = petLevelForXp(savedPet.xp);
    const newStage = petStageForLevel(newLevel);

    persist();
    updatePetUI();
    bouncePet('feed');
    playPetTone('feed');

    let line = '啊呜！星糖脆脆的，谢谢你～';
    if (newStage > oldStage) {
      line = `哇！我进化成「${PET_STAGE_NAMES[newStage - 1]}」啦！`;
      celebratePetEvolution();
    } else if (newLevel > oldLevel) {
      line = `好好吃！我升到 Lv.${newLevel} 啦！`;
    }
    setPetSpeech(line, 4200);
  }

  function patPet() {
    const now = Date.now();
    const elapsed = now - savedPet.lastPetAt;
    if (elapsed < PET_PAT_COOLDOWN) {
      const wait = Math.max(1, Math.ceil((PET_PAT_COOLDOWN - elapsed) / 1000));
      setPetSpeech(`蹭蹭～让我歇 ${wait} 秒再摸嘛。`, 1800);
      return;
    }

    savedPet.lastPetAt = now;
    savedPet.happiness = Math.min(100, savedPet.happiness + 6);
    persist();
    updatePetUI();
    bouncePet('pat');
    playPetTone('pat');
    setPetSpeech('嘿嘿，最喜欢你摸摸头了！', 3600);
  }

  function feedPetWord(word, multiplier, combo) {
    const beforeLevel = petLevelForXp(savedPet.xp);
    const beforeStage = petStageForLevel(beforeLevel);
    const xpGain = Math.max(2, Math.round(word.text.length * 1.2)) * multiplier;
    const snackGain = 1 + (combo % 5 === 0 ? 1 : 0);

    savedPet.xp += xpGain;
    savedPet.snacks = Math.min(9999, savedPet.snacks + snackGain);
    savedPet.fullness = Math.max(0, savedPet.fullness - 1);
    savedPet.happiness = Math.min(100, savedPet.happiness + 1);
    state.petXpRun += xpGain;
    state.petSnacksRun += snackGain;

    const afterLevel = petLevelForXp(savedPet.xp);
    const afterStage = petStageForLevel(afterLevel);
    let event = '';
    if (afterStage > beforeStage) {
      event = 'evolve';
      state.petCelebration = `墨墨进化成「${PET_STAGE_NAMES[afterStage - 1]}」啦！`;
      celebratePetEvolution();
    } else if (afterLevel > beforeLevel) {
      event = 'level';
      state.petCelebration = `墨墨升到了 Lv.${afterLevel}！`;
    }

    persist();
    updatePetUI();
    return { xpGain, snackGain, event, level: afterLevel };
  }

  function adjustPetMood(amount) {
    savedPet.happiness = clamp(savedPet.happiness + amount, 0, 100);
    persist();
    updatePetUI();
  }

  function arenaPetCheer(text, force = false) {
    const now = performance.now();
    if (!force && now - lastArenaCheer < 1700) return;
    lastArenaCheer = now;
    els.arenaPetBubble.textContent = text;
    els.arenaPetBubble.classList.add('is-show');
    els.arenaPet.classList.add('is-cheering');
    window.clearTimeout(arenaPetTimer);
    arenaPetTimer = window.setTimeout(() => {
      els.arenaPetBubble.classList.remove('is-show');
      els.arenaPet.classList.remove('is-cheering');
    }, 1650);
  }

  /* ───────────────────────── Phase & chrome ───────────────────────── */

  function setPhase(next) {
    state.phase = next;
    const hints = {
      idle: 'ENTER 开始',
      countdown: 'READY?',
      playing: 'ESC 暂停',
      paused: 'PAUSED',
      over: 'ENTER 再来',
    };
    els.headerHint.textContent = hints[next] || '';
    els.pauseBtn.hidden = next !== 'playing';
    document.body.classList.toggle('is-game', next !== 'idle');
  }

  function updateModeUI() {
    modeButtons.forEach(button => {
      const selected = button.dataset.mode === selectedMode;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-checked', String(selected));
    });
    difficultyButtons.forEach(button => {
      const selected = button.dataset.difficulty === selectedDifficulty;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-checked', String(selected));
    });
    gradeButtons.forEach(button => {
      const selected = Number(button.dataset.grade) === selectedGrade;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-checked', String(selected));
    });
    els.difficultyDesc.textContent = selectedMode === 'flow'
      ? DIFFICULTY_META[selectedDifficulty].flowDesc
      : DIFFICULTY_META[selectedDifficulty].desc;
    els.gradeDesc.textContent = GRADE_META[selectedGrade].desc;
    els.startLabel.textContent = MODE_META[selectedMode].start;
    renderHomeBest();
  }

  function renderHomeBest() {
    const best = savedBest[selectedMode][selectedDifficulty][selectedGrade];
    const name = `${MODE_META[selectedMode].name} · ${DIFFICULTY_META[selectedDifficulty].name} · ${GRADE_META[selectedGrade].name}`;
    if (best.score > 0) {
      const wpmText = best.wpm > 0 ? ` · ${Math.round(best.wpm)} WPM` : '';
      els.homeBest.innerHTML = `<span class="best-title">个人最佳 · ${name}</span><span class="best-score"><strong>${fmtScore(best.score)} 分</strong>${wpmText}</span>`;
    } else {
      els.homeBest.innerHTML = `<span class="best-title">${name} · 暂无记录</span><span class="best-score">第一条纪录，等你来写。</span>`;
    }
  }

  function selectMode(mode) {
    if (!MODE_META[mode] || mode === selectedMode) return;
    selectedMode = mode;
    persist();
    updateModeUI();
    tone(430, { duration: 0.04, type: 'triangle', volume: 0.016 });
  }

  function selectDifficulty(difficulty) {
    if (!DIFFICULTY_META[difficulty] || difficulty === selectedDifficulty) return;
    selectedDifficulty = difficulty;
    persist();
    updateModeUI();
    tone(510, { duration: 0.04, type: 'triangle', volume: 0.016 });
  }

  function selectGrade(grade) {
    const nextGrade = Number(grade);
    if (!GRADE_META[nextGrade] || nextGrade === selectedGrade) return;
    selectedGrade = nextGrade;
    persist();
    updateModeUI();
    tone(420 + nextGrade * 28, { duration: 0.04, type: 'triangle', volume: 0.016 });
  }

  function focusStartButton() {
    try { els.startBtn.focus({ preventScroll: true }); } catch (error) { els.startBtn.focus(); }
  }

  /* ───────────────────────── Overlays ───────────────────────── */

  function showOverlay(kind, html, options = {}) {
    const { dialog = true, autofocus = null } = options;
    els.arenaOverlay.hidden = false;
    els.arenaOverlay.className = `arena-overlay kind-${kind}`;
    els.arenaOverlay.innerHTML = html;

    if (dialog) {
      els.arenaOverlay.setAttribute('role', 'dialog');
      els.arenaOverlay.setAttribute('aria-modal', 'true');
      els.arenaOverlay.setAttribute('aria-labelledby', 'overlayTitle');
      els.arenaOverlay.removeAttribute('aria-live');
    } else {
      els.arenaOverlay.setAttribute('role', 'status');
      els.arenaOverlay.removeAttribute('aria-modal');
      els.arenaOverlay.removeAttribute('aria-labelledby');
    }

    if (autofocus) {
      window.setTimeout(() => {
        if (els.arenaOverlay.hidden) return;
        const target = els.arenaOverlay.querySelector(autofocus);
        if (target && target.isConnected) {
          try { target.focus({ preventScroll: true }); } catch (error) { target.focus(); }
        }
      }, 30);
    }
  }

  function hideOverlay() {
    const active = document.activeElement;
    if (active instanceof HTMLElement && els.arenaOverlay.contains(active)) active.blur();
    els.arenaOverlay.hidden = true;
    els.arenaOverlay.innerHTML = '';
    els.arenaOverlay.className = 'arena-overlay';
    els.arenaOverlay.removeAttribute('role');
    els.arenaOverlay.removeAttribute('aria-modal');
    els.arenaOverlay.removeAttribute('aria-labelledby');
    els.arenaOverlay.removeAttribute('aria-live');
  }

  function trapFocus(event) {
    const focusables = Array.from(els.arenaOverlay.querySelectorAll(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(node => node.offsetParent !== null);

    if (!focusables.length) {
      event.preventDefault();
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;

    if (event.shiftKey) {
      if (active === first || !els.arenaOverlay.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !els.arenaOverlay.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ───────────────────────── HUD & typing line ───────────────────────── */

  function currentAccuracy() {
    return state.totalKeys > 0 ? (state.correctKeys / state.totalKeys) * 100 : 100;
  }

  function currentWpm() {
    if (state.elapsed <= 0.35) return 0;
    return (state.correctKeys / 5) / (state.elapsed / 60);
  }

  function updateHud() {
    const mult = multFor(state.combo);
    const scoreText = fmtScore(state.score);

    els.scoreDisp.textContent = scoreText;
    els.miniScore.textContent = scoreText;
    els.comboDisp.textContent = String(state.combo);
    els.miniCombo.textContent = String(state.combo);
    els.multDisp.textContent = `×${mult}`;
    els.miniMult.textContent = `×${mult}`;
    els.comboFill.style.width = (mult >= 5 ? 100 : ((state.combo % 5) / 5) * 100) + '%';
    els.multCaption.textContent = mult >= 5
      ? '最高倍率 ×5 · 保持手感'
      : `再连击 ${5 - (state.combo % 5)} 次 → ×${mult + 1}`;

    ladderChips.forEach(chip => {
      const value = Number(chip.dataset.mult);
      chip.classList.toggle('is-reached', value < mult);
      chip.classList.toggle('is-current', value === mult);
    });

    els.wpmDisp.textContent = String(Math.round(currentWpm()));
    els.accDisp.textContent = String(Math.round(currentAccuracy()));
    els.clearedDisp.textContent = String(state.cleared);

    const isFlow = state.mode === 'flow';
    const levelText = isFlow ? pad2(Math.min(state.cleared, FLOW_TOTAL)) : pad2(state.level);
    els.levelDisp.textContent = levelText;
    els.arenaLevel.textContent = pad2(state.level);

    if (state.mode === 'timed') {
      els.timeDisp.textContent = state.timeLeft.toFixed(1);
      els.timeWrap.classList.toggle('is-low', state.timeLeft <= 10);
      const ratio = clamp(state.timeLeft / TIMED_SECONDS, 0, 1);
      els.timerFill.style.transform = `scaleX(${ratio})`;
    } else if (isFlow) {
      const done = Math.min(state.cleared, FLOW_TOTAL);
      els.flowDone.textContent = pad2(done);
      els.timerFill.style.transform = `scaleX(${clamp(done / FLOW_TOTAL, 0, 1)})`;
    }
  }

  function updateLives(animate = false) {
    const hearts = Array.from(els.hearts.querySelectorAll('span'));
    hearts.forEach((heart, index) => heart.classList.toggle('is-lost', index >= state.lives));
    els.hearts.setAttribute('aria-label', `剩余 ${state.lives} 条命`);
    if (animate) {
      els.hearts.classList.remove('is-shaking');
      void els.hearts.offsetWidth;
      els.hearts.classList.add('is-shaking');
    }
  }

  function updateDashBest() {
    const best = savedBest[state.mode][state.difficulty][state.grade];
    els.dashBestMode.textContent = `${MODE_META[state.mode].short} · ${DIFFICULTY_META[state.difficulty].name} · ${GRADE_META[state.grade].name}`;
    if (best.score > 0) {
      els.dashBestScore.textContent = `${fmtScore(best.score)} 分`;
      els.dashBestWpm.textContent = best.wpm > 0 ? `${Math.round(best.wpm)} WPM` : '';
    } else {
      els.dashBestScore.textContent = '—';
      els.dashBestWpm.textContent = '等待第一条纪录';
    }
  }

  function renderTypeLine() {
    if (!state.activeWord) {
      if (state.mode === 'flow') {
        els.typeLine.innerHTML = '<span class="type-placeholder"><span class="placeholder-key" aria-hidden="true">1→</span>下一个单词马上出现</span>';
        els.dockTarget.textContent = `已完成 ${Math.min(state.cleared, FLOW_TOTAL)} / ${FLOW_TOTAL}`;
      } else {
        els.typeLine.innerHTML = '<span class="type-placeholder"><span class="placeholder-key" aria-hidden="true">Aa</span>按下第一个字母，锁定下落的单词</span>';
        els.dockTarget.textContent = '';
      }
      return;
    }

    const text = state.activeWord.text;
    els.typeLine.innerHTML = '';

    const typed = document.createElement('span');
    typed.className = 'type-typed';
    typed.textContent = text.slice(0, state.typed.length);

    const caret = document.createElement('i');
    caret.className = 'type-caret';
    caret.setAttribute('aria-hidden', 'true');

    const rest = document.createElement('span');
    rest.className = 'type-rest';
    rest.textContent = text.slice(state.typed.length);

    els.typeLine.append(typed, caret, rest);
    els.dockTarget.textContent = `「${state.activeWord.cn}」 · ${state.typed.length} / ${text.length}`;
  }

  function renderActiveWord() {
    state.words.forEach(word => {
      const active = word === state.activeWord;
      word.el.classList.toggle('active', active);
      word.chars.forEach((char, index) => {
        char.classList.toggle('is-typed', active && index < state.typed.length);
      });
    });
    renderTypeLine();
  }

  /* ───────────────────────── Stage effects ───────────────────────── */

  function showToast(text, toneName = '') {
    window.clearTimeout(state.toastTimer);
    els.stageToast.textContent = text;
    els.stageToast.classList.toggle('is-bad', toneName === 'bad');
    els.stageToast.classList.add('is-show');
    state.toastTimer = window.setTimeout(() => {
      els.stageToast.classList.remove('is-show');
    }, 1550);
  }

  function hideToast() {
    window.clearTimeout(state.toastTimer);
    els.stageToast.classList.remove('is-show', 'is-bad');
    els.stageToast.textContent = '';
  }

  function clearDynamicStage() {
    els.stage.querySelectorAll('.word, .score-pop, .miss-mark, .confetti-bit').forEach(node => node.remove());
    els.stage.classList.remove('is-hit');
  }

  function bumpScore() {
    els.scoreDisp.classList.remove('is-bump');
    void els.scoreDisp.offsetWidth;
    els.scoreDisp.classList.add('is-bump');
  }

  function triggerHitFlash() {
    els.stage.classList.remove('is-hit');
    void els.stage.offsetWidth;
    els.stage.classList.add('is-hit');
    window.clearTimeout(state.hitTimer);
    state.hitTimer = window.setTimeout(() => els.stage.classList.remove('is-hit'), 470);
  }

  function spawnScorePop(word, points, mult, upgraded) {
    const { w: stageW, h: stageH } = stageSize();
    const pop = document.createElement('div');
    pop.className = `score-pop${upgraded ? ' is-up' : ''}`;
    pop.textContent = `+${points}`;
    if (mult > 1) {
      const small = document.createElement('small');
      small.textContent = `×${mult}`;
      pop.append(small);
    }
    pop.style.left = clamp(word.x + word.w / 2, 62, Math.max(62, stageW - 62)) + 'px';
    pop.style.top = clamp(word.y + word.h / 2 - 8, 42, Math.max(42, stageH - 96)) + 'px';
    els.stage.append(pop);
    window.setTimeout(() => pop.remove(), 830);
  }

  function spawnMissMark(word) {
    const { w: stageW, h: stageH } = stageSize();
    const mark = document.createElement('div');
    mark.className = 'miss-mark';
    mark.textContent = state.mode === 'timed' ? '连击中断' : '−1 ♥';
    mark.style.left = clamp(word.x + word.w / 2, 48, Math.max(48, stageW - 48)) + 'px';
    mark.style.top = clamp(word.y + word.h / 2, 36, Math.max(36, stageH - 88)) + 'px';
    els.stage.append(mark);
    window.setTimeout(() => mark.remove(), 720);
  }

  function spawnParticles(word) {
    if (reducedMotion.matches) return;
    const { w: stageW, h: stageH } = stageSize();
    const centerX = clamp(word.x + word.w / 2, 10, Math.max(10, stageW - 10));
    const centerY = clamp(word.y + word.h / 2, 10, Math.max(10, stageH - 82));
    const colors = ['var(--yellow)', 'var(--coral)', 'var(--mint)', '#fffaf0', '#7b9aff'];

    for (let index = 0; index < 8; index += 1) {
      const bit = document.createElement('i');
      bit.className = 'confetti-bit';
      bit.style.left = (centerX - 3.5) + 'px';
      bit.style.top = (centerY - 3.5) + 'px';
      bit.style.setProperty('--c', colors[index % colors.length]);
      bit.style.setProperty('--dx', (Math.random() * 110 - 55).toFixed(1) + 'px');
      bit.style.setProperty('--dy', (-22 - Math.random() * 62).toFixed(1) + 'px');
      bit.style.setProperty('--rot', Math.round(Math.random() * 360 - 180) + 'deg');
      bit.style.animationDelay = (Math.random() * 0.07).toFixed(2) + 's';
      els.stage.append(bit);
      window.setTimeout(() => bit.remove(), 790);
    }
  }

  /* ───────────────────────── Word selection & spawning ───────────────────────── */

  function pickWord() {
    const pool = GRADE_POOLS[state.grade] || GRADE_POOLS[DEFAULT_GRADE] || WORD_BANK;
    const recent = new Set(state.seenRecent);
    const onBoard = new Set(state.words.map(word => word.text));
    let candidates = pool.filter(word => !recent.has(word.text) && !onBoard.has(word.text));

    if (!candidates.length) {
      candidates = pool.filter(word => !onBoard.has(word.text));
    }
    if (!candidates.length) {
      candidates = pool;
    }

    return candidates[Math.floor(Math.random() * candidates.length)] || null;
  }

  function spawnInterval(level) {
    const progress = (level - 1) / (MAX_LEVEL - 1);
    return 1.72 + (1.02 - 1.72) * progress;
  }

  function createWordElement(config, options = {}) {
    const { flow = false, fontSize: customFontSize = null } = options;
    const wordEl = document.createElement('div');
    wordEl.className = flow ? 'word flow-word' : 'word';

    const cardEl = document.createElement('div');
    cardEl.className = 'word-card';

    const textEl = document.createElement('div');
    textEl.className = 'word-text';
    const chars = [];
    for (const character of config.text) {
      const span = document.createElement('span');
      span.textContent = character;
      textEl.append(span);
      chars.push(span);
    }

    const meaningEl = document.createElement('span');
    meaningEl.className = 'word-meaning';
    meaningEl.textContent = config.cn;

    cardEl.append(textEl, meaningEl);
    wordEl.append(cardEl);

    const length = config.text.length;
    const fontSize = customFontSize === null
      ? Math.max(17, 25 - Math.max(0, length - 6) * 0.72)
      : customFontSize;
    cardEl.style.fontSize = fontSize.toFixed(1) + 'px';

    els.stage.append(wordEl);
    return {
      wordEl,
      cardEl,
      chars,
      width: wordEl.offsetWidth,
      height: wordEl.offsetHeight,
    };
  }

  function spawnWord() {
    const { w: stageW, h: stageH } = stageSize();
    if (stageW < 80 || stageH < 120) return null;

    const config = pickWord();
    if (!config) return null;
    const { wordEl, cardEl, chars, width, height } = createWordElement(config);
    const length = config.text.length;

    const laneCount = Math.max(1, Math.min(5, Math.floor(stageW / 230)));
    while (state.laneLastSpawn.length < laneCount) state.laneLastSpawn.push(-100);
    if (state.laneLastSpawn.length > laneCount) state.laneLastSpawn.length = laneCount;

    let lane = 0;
    for (let index = 1; index < laneCount; index += 1) {
      if (state.laneLastSpawn[index] < state.laneLastSpawn[lane] - 0.001) lane = index;
    }
    state.laneLastSpawn[lane] = state.elapsed;

    const laneWidth = stageW / laneCount;
    let x;
    if (width + 18 <= laneWidth) {
      x = lane * laneWidth + (laneWidth - width) * (0.12 + Math.random() * 0.76);
    } else {
      x = 6 + Math.random() * Math.max(0, stageW - width - 12);
    }
    x = clamp(x, 6, Math.max(6, stageW - width - 6));

    const progress = (state.level - 1) / (MAX_LEVEL - 1);
    const difficulty = DIFFICULTY_META[state.difficulty] || DIFFICULTY_META.standard;
    const fallTime = (9.6 - 4.2 * progress) * (0.9 + Math.min(length, 14) * 0.022) * (0.95 + Math.random() * 0.1) / difficulty.fallSpeed;
    const startY = -height - 8;
    const hitY = stageH - DANGER_HEIGHT;
    const speed = Math.max(24, (hitY - startY) / fallTime);

    const word = {
      id: ++wordSeq,
      text: config.text,
      cn: config.cn,
      tier: config.tier,
      el: wordEl,
      card: cardEl,
      chars,
      w: width,
      h: height,
      x,
      y: startY,
      speed,
      dead: false,
    };

    wordEl.style.transform = `translate3d(${x}px, ${startY}px, 0)`;
    state.words.push(word);
    state.seenRecent.push(config.text);
    if (state.seenRecent.length > 18) state.seenRecent.shift();
    return word;
  }

  function spawnFlowWord() {
    const { w: stageW, h: stageH } = stageSize();
    if (stageW < 80 || stageH < 100) return null;

    const config = pickWord();
    if (!config) return null;

    const usable = Math.min(stageW - 32, 760);
    const fontSize = Math.min(64, Math.max(20, Math.floor((usable - 70) / Math.max(1, config.text.length * 0.66))));
    const { wordEl, cardEl, chars, width, height } = createWordElement(config, { flow: true, fontSize });
    const x = clamp((stageW - width) / 2, 8, Math.max(8, stageW - width - 8));
    const y = clamp((stageH - height) * 0.42, 22, Math.max(22, stageH - height - 44));

    const word = {
      id: ++wordSeq,
      text: config.text,
      cn: config.cn,
      tier: config.tier,
      el: wordEl,
      card: cardEl,
      chars,
      w: width,
      h: height,
      x,
      y,
      speed: 0,
      dead: false,
      flow: true,
    };

    wordEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    state.words.push(word);
    state.seenRecent.push(config.text);
    if (state.seenRecent.length > 18) state.seenRecent.shift();

    if (!reducedMotion.matches && cardEl.animate) {
      cardEl.animate([
        { opacity: 0, transform: 'translateY(22px) scale(.92) rotate(1.5deg)' },
        { opacity: 1, transform: 'translateY(0) scale(1) rotate(0deg)' },
      ], {
        duration: 300,
        easing: 'cubic-bezier(.2, .85, .25, 1.12)',
      });
    }

    return word;
  }

  /* ───────────────────────── Input handling ───────────────────────── */

  function registerError() {
    state.combo = 0;
    playErrorSound();
    adjustPetMood(-1);

    els.dock.classList.remove('is-error');
    void els.dock.offsetWidth;
    els.dock.classList.add('is-error');
    window.clearTimeout(state.wrongTimer);
    state.wrongTimer = window.setTimeout(() => els.dock.classList.remove('is-error'), 270);

    els.srStatus.textContent = '输入错误，连击中断';
    updateHud();
  }

  function completeActiveWord() {
    const word = state.activeWord;
    if (!word) return;

    const previousMult = multFor(state.combo);
    state.words = state.words.filter(item => item !== word);

    state.combo += 1;
    state.maxCombo = Math.max(state.maxCombo, state.combo);
    state.cleared += 1;

    const newMult = multFor(state.combo);
    const gained = word.text.length * 10 * newMult;
    state.score += gained;
    word.dead = true;
    const petResult = feedPetWord(word, newMult, state.combo);

    word.el.classList.remove('active');
    word.el.classList.add('cleared');
    word.chars.forEach(character => character.classList.add('is-typed'));

    state.activeWord = null;
    state.typed = '';
    renderActiveWord();

    spawnScorePop(word, gained, newMult, newMult > previousMult);
    spawnParticles(word);
    bumpScore();
    playClearSound(state.combo, newMult, newMult > previousMult);

    if (newMult > previousMult) {
      showToast(`连击 ×${newMult} 倍率解锁！`);
    }

    if (petResult.event === 'evolve') {
      arenaPetCheer(`我进化成「${PET_STAGE_NAMES[petStageForLevel(petResult.level) - 1]}」啦！`, true);
    } else if (petResult.event === 'level') {
      arenaPetCheer(`升级啦！Lv.${petResult.level}！`, true);
    } else if (state.combo > 0 && state.combo % 5 === 0) {
      arenaPetCheer(`连击 ×${newMult}，太厉害了！`);
    }

    window.setTimeout(() => word.el.remove(), state.mode === 'flow' ? 190 : 380);
    updateHud();

    if (state.mode === 'flow') {
      if (state.cleared >= FLOW_TOTAL) {
        endGame('flow');
        return;
      }
      const difficulty = DIFFICULTY_META[state.difficulty] || DIFFICULTY_META.standard;
      state.spawnTimer = difficulty.flowGap;
    }
  }

  function handleChar(character) {
    if (state.phase !== 'playing') return;
    if (state.mode === 'flow' && !state.activeWord) return;
    if (state.activeWord && !state.words.includes(state.activeWord)) {
      state.activeWord = null;
      state.typed = '';
    }

    state.totalKeys += 1;

    if (!state.activeWord) {
      const candidates = state.words.filter(word => !word.dead && word.text[0] === character);
      if (!candidates.length) {
        registerError();
        return;
      }

      // When several words share a first letter, lock the one closest to the danger line.
      candidates.sort((a, b) => (b.y - a.y) || (b.text.length - a.text.length));
      state.activeWord = candidates[0];
      state.typed = character;
      state.correctKeys += 1;

      if (state.typed.length === state.activeWord.text.length) {
        completeActiveWord();
        return;
      }

      renderActiveWord();
      playKeySound(state.typed.length);
      updateHud();
      return;
    }

    const nextTyped = state.typed + character;
    if (!state.activeWord.text.startsWith(nextTyped)) {
      registerError();
      return;
    }

    state.typed = nextTyped;
    state.correctKeys += 1;

    if (state.typed.length === state.activeWord.text.length) {
      completeActiveWord();
      return;
    }

    renderActiveWord();
    playKeySound(state.typed.length);
    updateHud();
  }

  function handleBackspace() {
    if (state.phase !== 'playing' || !state.activeWord) return;
    state.typed = state.typed.slice(0, -1);
    if (!state.typed.length && state.mode !== 'flow') state.activeWord = null;
    renderActiveWord();
    tone(280, { duration: 0.028, type: 'triangle', volume: 0.012 });
  }

  function onMobileInput() {
    const raw = els.mobileInput.value;
    els.mobileInput.value = '';
    if (state.phase !== 'playing') return;

    for (const character of raw) {
      if (/^[a-zA-Z]$/.test(character)) handleChar(character.toLowerCase());
    }
  }

  function focusMobileInput() {
    if (state.phase !== 'playing') return;
    try { els.mobileInput.focus({ preventScroll: true }); } catch (error) { els.mobileInput.focus(); }
  }

  function onStagePointerDown(event) {
    if (event.target instanceof Element && event.target.closest('button, input')) return;
    if (event.pointerType === 'touch' || event.pointerType === 'pen') focusMobileInput();
  }

  /* ───────────────────────── Round lifecycle ───────────────────────── */

  function resetRound(mode, difficulty, grade) {
    state.mode = mode;
    state.difficulty = difficulty;
    state.grade = grade;
    state.words = [];
    state.activeWord = null;
    state.typed = '';
    state.score = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.cleared = 0;
    state.missed = 0;
    state.correctKeys = 0;
    state.totalKeys = 0;
    state.elapsed = 0;
    state.timeLeft = TIMED_SECONDS;
    state.lives = 3;
    state.level = 1;
    state.spawnTimer = mode === 'flow' ? 0.12 : 0.06;
    state.hudTimer = 0;
    state.seenRecent = [];
    state.laneLastSpawn = [];
    state.finalAcc = 0;
    state.finalWpm = 0;
    state.isNewRecord = false;
    state.petXpRun = 0;
    state.petSnacksRun = 0;
    state.petCelebration = '';

    window.clearTimeout(state.countdownTimer);
    window.clearTimeout(state.wrongTimer);
    window.clearTimeout(state.hitTimer);
    window.clearTimeout(state.toastTimer);
    window.clearTimeout(arenaPetTimer);
    els.arenaPetBubble.classList.remove('is-show');
    els.arenaPet.classList.remove('is-cheering');
    window.clearTimeout(arenaPetTimer);
    lastArenaCheer = 0;
    els.arenaPetBubble.classList.remove('is-show');
    els.arenaPet.classList.remove('is-cheering');

    clearDynamicStage();
    hideToast();
    hideOverlay();
    els.dock.classList.remove('is-error');
    els.mobileInput.value = '';

    const isTimed = mode === 'timed';
    const isFlow = mode === 'flow';
    els.modeBadge.textContent = `${MODE_META[mode].name} · ${DIFFICULTY_META[difficulty].name} · ${GRADE_META[grade].name}`;
    els.modeBadge.dataset.mode = mode;
    els.dashMode.textContent = `${MODE_META[mode].short} · ${DIFFICULTY_META[difficulty].name} · ${GRADE_META[grade].name}`;
    els.stage.classList.toggle('is-flow', isFlow);
    els.arenaTitle.textContent = isFlow ? 'ONE BY ONE / 20' : isTimed ? '60 SEC RUSH' : 'DROP ZONE / 01';
    els.dashNoteOne.textContent = isFlow ? '直接敲字母，打完自动出现下一个' : '直接敲字母，打完自动击落';
    els.dashNoteTwo.textContent = isFlow ? '20 个单词，一个接一个' : '首字母相同时，先锁定最低的单词';
    els.dashNoteThree.textContent = isFlow ? '打错字母，连击会归零' : '打错或漏词，连击会归零';

    els.livesWrap.hidden = isTimed || isFlow;
    els.timeWrap.hidden = !isTimed;
    els.flowWrap.hidden = !isFlow;
    els.timerTrack.hidden = !isTimed && !isFlow;
    els.timerTrack.classList.toggle('is-flow', isFlow);
    els.levelStatLabel.textContent = isFlow ? '本局进度' : '当前等级';
    els.levelStatUnit.textContent = isFlow ? `/ ${FLOW_TOTAL}` : '/ 08';
    els.arenaLevel.parentElement.hidden = isFlow;
    els.flowDone.textContent = '00';
    els.timeDisp.textContent = TIMED_SECONDS.toFixed(1);
    els.timerFill.style.transform = isFlow ? 'scaleX(0)' : 'scaleX(1)';

    els.srStatus.textContent = '';
    updatePetUI();
    updateLives(false);
    updateDashBest();
    updateHud();
    renderActiveWord();
  }

  function renderCountdown(number) {
    const isGo = number === 0;
    const isFlow = state.mode === 'flow';
    const sub = isGo
      ? (isFlow ? '手指就位，开始连打！' : '手指就位，开始击落！')
      : (isFlow ? '单词会一个一个出现，逐个击破' : '用键盘敲出下落的单词');
    const html = isGo
      ? `<div class="countdown"><span class="countdown-label">GO! / 开始</span><strong class="countdown-value is-go">GO!</strong><span class="countdown-sub">${sub}</span></div>`
      : `<div class="countdown"><span class="countdown-label">GET READY / 准备</span><strong class="countdown-value">${number}</strong><span class="countdown-sub">${sub}</span></div>`;
    showOverlay('countdown', html, { dialog: false });
    els.arenaOverlay.setAttribute('aria-live', 'assertive');
  }

  function beginCountdown(mySession, number) {
    if (mySession !== state.session || state.phase !== 'countdown') return;

    renderCountdown(number);
    playCountSound(number === 0);

    const delay = number === 0 ? 420 : 640;
    state.countdownTimer = window.setTimeout(() => {
      if (mySession !== state.session || state.phase !== 'countdown') return;

      if (number > 0) {
        beginCountdown(mySession, number - 1);
        return;
      }

      hideOverlay();
      setPhase('playing');
      state.spawnTimer = state.mode === 'flow' ? 0.12 : 0.06;
      state.hudTimer = 0;
      lastFrame = performance.now();
      updateHud();
      arenaPetCheer(state.mode === 'flow' ? '一个接一个，我们一起搞定！' : '一起上吧！', true);
    }, delay);
  }

  function startGame(mode = selectedMode, difficulty = selectedDifficulty, grade = selectedGrade) {
    if (!MODE_META[mode]) mode = 'survival';
    if (!DIFFICULTY_META[difficulty]) difficulty = 'standard';
    if (!GRADE_META[Number(grade)]) grade = DEFAULT_GRADE;
    selectedMode = mode;
    selectedDifficulty = difficulty;
    selectedGrade = Number(grade);
    persist();
    unlockAudio();

    state.session += 1;
    const mySession = state.session;

    resetRound(mode, difficulty, selectedGrade);
    els.homeView.hidden = true;
    els.gameView.hidden = false;
    setPhase('countdown');
    releaseFocus();
    updateModeUI();
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });

    beginCountdown(mySession, 3);
  }

  function renderPauseOverlay() {
    const pauseCopy = state.mode === 'flow'
      ? '单词和节奏都已经暂停。准备好后，回来继续下一个。'
      : '计时和单词都已经暂停。准备好后，回来继续把它们击落。';
    const html = `
      <div class="overlay-card pause-card">
        <div class="overlay-kicker">
          <span>GAME PAUSED / 稍作停顿</span>
          <span>${MODE_META[state.mode].name} · ${DIFFICULTY_META[state.difficulty].name} · ${GRADE_META[state.grade].name}</span>
        </div>
        <h2 class="overlay-title" id="overlayTitle">先喘口气。</h2>
        <p class="overlay-copy">${pauseCopy}</p>
        <div class="pause-facts">
          <span>当前得分 <strong>${fmtScore(state.score)}</strong></span>
          <span>连击 <strong>${state.combo}</strong></span>
          <span>已击落 <strong>${state.cleared}</strong></span>
        </div>
        <div class="overlay-actions">
          <button class="btn btn-primary overlay-primary" type="button" data-action="resume" data-autofocus>继续游戏 <kbd>Esc</kbd></button>
          <button class="btn btn-secondary" type="button" data-action="restart">重新开始</button>
          <button class="btn btn-tertiary" type="button" data-action="home">退出本局</button>
        </div>
      </div>`;
    showOverlay('pause', html, { dialog: true, autofocus: '[data-autofocus]' });
  }

  function pauseGame() {
    if (state.phase !== 'playing') return;
    setPhase('paused');
    els.mobileInput.blur();
    renderPauseOverlay();
  }

  function resumeGame() {
    if (state.phase !== 'paused') return;
    hideOverlay();
    setPhase('playing');
    lastFrame = performance.now();
  }

  function renderResultOverlay(reason, isNewRecord) {
    const best = savedBest[state.mode][state.difficulty][state.grade];
    const isTimed = state.mode === 'timed';
    const isFlow = state.mode === 'flow';
    const title = isFlow ? '全部击落！' : isTimed ? '时间到！' : '差一点点！';
    const copy = isFlow
      ? `${FLOW_TOTAL} 个单词，一个接一个，全部搞定。`
      : isTimed
        ? '60 秒到点，手指还没过热。'
        : '三条命都用完了，但手感已经记住了。';
    const kickerRight = isFlow
      ? `${MODE_META[state.mode].name} · ${DIFFICULTY_META[state.difficulty].name} · ${GRADE_META[state.grade].name} · ${FLOW_TOTAL} 词`
      : `${MODE_META[state.mode].name} · ${DIFFICULTY_META[state.difficulty].name} · ${GRADE_META[state.grade].name} · LV.${pad2(state.level)}`;

    let bestLine;
    if (isNewRecord) {
      bestLine = '这条成绩已经写进你的个人最佳。';
    } else if (best.score > 0) {
      bestLine = `个人最佳 ${fmtScore(best.score)} 分 · ${Math.round(best.wpm)} WPM · ${Math.round(best.accuracy)}% 准确率`;
    } else {
      bestLine = '第一条纪录还没写下，再来一次吧。';
    }

    const badge = isNewRecord
      ? '<span class="new-record">✦ NEW BEST · 新纪录</span>'
      : '';

    const petSummary = `
      <div class="result-pet">
        <span class="pet-sprite result-pet-icon" data-pet-sprite data-pet-stage="1" aria-hidden="true"></span>
        <div class="result-pet-copy">
          <span>墨墨的收获</span>
          <strong>+${state.petXpRun} 默契 · +${state.petSnacksRun} 星糖</strong>
          ${state.petCelebration ? `<em>${state.petCelebration}</em>` : ''}
        </div>
      </div>`;

    const html = `
      <div class="overlay-card result-card">
        <div class="overlay-kicker">
          <span>RUN COMPLETE / 本局结算</span>
          <span>${kickerRight}</span>
        </div>
        <div class="result-topline">
          <h2 class="overlay-title" id="overlayTitle">${title}</h2>
          ${badge}
        </div>
        <div class="result-scoreline"><strong>${fmtScore(state.score)}</strong><span>分</span></div>
        <p class="result-best">${bestLine}</p>
        ${petSummary}
        <div class="result-stats">
          <div class="result-stat"><span>击落单词</span><strong>${state.cleared}<small>词</small></strong></div>
          <div class="result-stat"><span>最高连击</span><strong>${state.maxCombo}<small>连</small></strong></div>
          <div class="result-stat"><span>手速</span><strong>${Math.round(state.finalWpm)}<small>WPM</small></strong></div>
          <div class="result-stat"><span>准确率</span><strong>${Math.round(state.finalAcc)}<small>%</small></strong></div>
        </div>
        <div class="overlay-actions">
          <button class="btn btn-primary overlay-primary" type="button" data-action="restart" data-autofocus>再来一局 <kbd>Enter</kbd></button>
          <button class="btn btn-secondary" type="button" data-action="home">返回首页 <kbd>Esc</kbd></button>
        </div>
      </div>`;

    showOverlay('over', html, { dialog: true, autofocus: '[data-autofocus]' });
    hydratePetSprites(els.arenaOverlay);
  }

  function endGame(reason) {
    if (state.phase !== 'playing') return;

    if (reason === 'time') {
      state.elapsed = TIMED_SECONDS;
      state.timeLeft = 0;
    }

    state.finalAcc = state.totalKeys > 0 ? clamp(currentAccuracy(), 0, 100) : 0;
    state.finalWpm = Math.max(0, currentWpm());

    const bestSet = savedBest[state.mode];
    const gradeSet = bestSet[state.difficulty] || emptyGradeSet();
    const previous = gradeSet[state.grade] || emptyBest();
    const isNewRecord = state.score > previous.score;
    state.isNewRecord = isNewRecord;

    if (isNewRecord) {
      gradeSet[state.grade] = {
        score: Math.round(state.score),
        wpm: state.finalWpm,
        accuracy: state.finalAcc,
        maxCombo: state.maxCombo,
        cleared: state.cleared,
      };
      persist();
    }

    setPhase('over');
    if (document.activeElement === els.mobileInput) els.mobileInput.blur();
    els.dock.classList.remove('is-error');
    updateHud();
    updateDashBest();
    renderResultOverlay(reason, isNewRecord);
    playEndSound();

    els.srStatus.textContent = reason === 'flow'
      ? `${FLOW_TOTAL} 个单词全部击破，本局得分 ${fmtScore(state.score)} 分`
      : reason === 'time'
        ? `时间到，本局得分 ${fmtScore(state.score)} 分`
        : `游戏结束，本局得分 ${fmtScore(state.score)} 分`;
  }

  function goHome() {
    state.session += 1;
    window.clearTimeout(state.countdownTimer);
    window.clearTimeout(state.wrongTimer);
    window.clearTimeout(state.hitTimer);
    window.clearTimeout(state.toastTimer);

    state.words = [];
    state.activeWord = null;
    state.typed = '';
    state.laneLastSpawn = [];
    state.seenRecent = [];

    hideOverlay();
    clearDynamicStage();
    hideToast();
    els.dock.classList.remove('is-error');
    els.mobileInput.blur();

    els.homeView.hidden = false;
    els.gameView.hidden = true;
    setPhase('idle');
    releaseFocus();
    updateModeUI();
    setPetSpeech(petDefaultSpeech(), 0);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    els.srStatus.textContent = '';
  }

  function missWord(word) {
    if (word.dead) return;
    word.dead = true;

    state.words = state.words.filter(item => item !== word);
    if (state.activeWord === word) {
      state.activeWord = null;
      state.typed = '';
      renderActiveWord();
    }

    word.el.classList.remove('active');
    word.el.classList.add('missed');
    window.setTimeout(() => word.el.remove(), 320);

    state.missed += 1;
    state.combo = 0;
    adjustPetMood(-3);
    arenaPetCheer('没关系，下一词再来！');

    if (state.mode === 'survival') {
      state.lives = Math.max(0, state.lives - 1);
      updateLives(true);
    }

    spawnMissMark(word);
    triggerHitFlash();
    playMissSound();
    updateHud();

    els.srStatus.textContent = state.mode === 'survival'
      ? `漏掉一个单词，还剩 ${state.lives} 条生命`
      : '漏掉一个单词，连击中断';

    if (state.mode === 'survival' && state.lives <= 0) {
      endGame('lives');
    }
  }

  function onLevelUp() {
    if (state.phase !== 'playing') return;
    showToast(`LEVEL ${pad2(state.level)} · 下落加速！`);
    tone(620, { duration: 0.07, type: 'triangle', volume: 0.026 });
    tone(780, { duration: 0.11, type: 'triangle', volume: 0.024, delay: 0.07 });
    updateHud();
  }

  /* ───────────────────────── Game loop ───────────────────────── */

  function step(delta) {
    state.elapsed += delta;
    state.hudTimer += delta;

    if (state.mode === 'flow') {
      if (!state.activeWord && state.cleared < FLOW_TOTAL) {
        state.spawnTimer -= delta;
        if (state.spawnTimer <= 0) {
          const word = spawnFlowWord();
          if (word) {
            state.activeWord = word;
            renderActiveWord();
          } else {
            state.spawnTimer = 0.2;
          }
        }
      }

      if (state.hudTimer >= 0.12) {
        state.hudTimer = 0;
        updateHud();
      }
      return;
    }

    if (state.mode === 'timed') {
      state.timeLeft = Math.max(0, TIMED_SECONDS - state.elapsed);
      if (state.timeLeft <= 0) {
        state.elapsed = TIMED_SECONDS;
        state.timeLeft = 0;
        updateHud();
        endGame('time');
        return;
      }
    }

    const nextLevel = Math.min(MAX_LEVEL, 1 + Math.floor(state.elapsed / LEVEL_STEP_SECONDS));
    if (nextLevel > state.level) {
      state.level = nextLevel;
      onLevelUp();
    }

    state.spawnTimer -= delta;
    if (state.spawnTimer <= 0) {
      const maxWords = state.level < 3 ? 5 : state.level < 6 ? 7 : 8;
      if (state.words.length < maxWords) {
        const word = spawnWord();
        if (word) {
          const difficulty = DIFFICULTY_META[state.difficulty] || DIFFICULTY_META.standard;
          state.spawnTimer = spawnInterval(state.level) * difficulty.spawnGap * (0.86 + Math.random() * 0.28);
        } else {
          state.spawnTimer = 0.25;
        }
      } else {
        state.spawnTimer = 0.25;
      }
    }

    const { w: stageW, h: stageH } = stageSize();
    const hitLine = stageH - DANGER_HEIGHT;

    for (let index = state.words.length - 1; index >= 0; index -= 1) {
      const word = state.words[index];
      if (!word || word.dead) continue;

      word.y += word.speed * delta;
      if (word.x + word.w > stageW - 6) {
        word.x = Math.max(6, stageW - word.w - 6);
      }
      word.el.style.transform = `translate3d(${word.x}px, ${word.y}px, 0)`;

      if (word.y + word.h >= hitLine) {
        missWord(word);
        if (state.phase !== 'playing') return;
      }
    }

    if (state.hudTimer >= 0.12) {
      state.hudTimer = 0;
      updateHud();
    }
  }

  function frame(now) {
    window.requestAnimationFrame(frame);

    if (state.phase !== 'playing') {
      lastFrame = now;
      return;
    }

    let delta = (now - lastFrame) / 1000;
    lastFrame = now;
    if (!Number.isFinite(delta) || delta <= 0) return;

    delta = Math.min(delta, 0.05);
    step(delta);
  }

  /* ───────────────────────── Keyboard & pointer events ───────────────────────── */

  function onKeyDown(event) {
    if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    const key = event.key;

    if ((state.phase === 'paused' || state.phase === 'over') && key === 'Tab') {
      trapFocus(event);
      return;
    }

    if (key === 'Escape') {
      if (state.phase === 'idle') return;
      event.preventDefault();
      if (state.phase === 'playing') pauseGame();
      else if (state.phase === 'paused') resumeGame();
      else if (state.phase === 'over' || state.phase === 'countdown') goHome();
      return;
    }

    if (state.phase === 'idle') {
      const modeOption = event.target instanceof Element ? event.target.closest('.mode-option') : null;
      const difficultyOption = event.target instanceof Element ? event.target.closest('.difficulty-option') : null;
      const gradeOption = event.target instanceof Element ? event.target.closest('.grade-option') : null;
      const arrowKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
      if (modeOption && arrowKeys.includes(key)) {
        event.preventDefault();
        const modeOrder = Object.keys(MODE_META);
        const step = key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 1;
        const index = modeOrder.indexOf(selectedMode);
        const nextMode = modeOrder[(index + step + modeOrder.length) % modeOrder.length];
        selectMode(nextMode);
        const nextButton = modeButtons.find(button => button.dataset.mode === nextMode);
        if (nextButton) nextButton.focus();
        return;
      }
      if (difficultyOption && arrowKeys.includes(key)) {
        event.preventDefault();
        const step = key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 1;
        const index = DIFFICULTY_ORDER.indexOf(selectedDifficulty);
        const nextDifficulty = DIFFICULTY_ORDER[(index + step + DIFFICULTY_ORDER.length) % DIFFICULTY_ORDER.length];
        selectDifficulty(nextDifficulty);
        const nextButton = difficultyButtons.find(button => button.dataset.difficulty === nextDifficulty);
        if (nextButton) nextButton.focus();
        return;
      }
      if (gradeOption && arrowKeys.includes(key)) {
        event.preventDefault();
        const step = key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 1;
        const index = GRADE_IDS.indexOf(selectedGrade);
        const nextGrade = GRADE_IDS[(index + step + GRADE_IDS.length) % GRADE_IDS.length];
        selectGrade(nextGrade);
        const nextButton = gradeButtons.find(button => Number(button.dataset.grade) === nextGrade);
        if (nextButton) nextButton.focus();
        return;
      }
      if (key === 'Enter' && !isInteractive(event.target)) {
        event.preventDefault();
        startGame(selectedMode);
      }
      return;
    }

    if (state.phase === 'paused') {
      if (key === 'Enter' && !isInteractive(event.target)) {
        event.preventDefault();
        resumeGame();
      }
      return;
    }

    if (state.phase === 'over') {
      if (key === 'Enter' && !isInteractive(event.target)) {
        event.preventDefault();
        startGame(state.mode, state.difficulty, state.grade);
      }
      return;
    }

    if (state.phase !== 'playing') return;

    // On touch devices, letter input is delivered through the hidden input's
    // `input` event. Desktop keydown and mobile input never process one key twice.
    if (event.target === els.mobileInput && key !== 'Backspace') return;

    if (key === 'Backspace') {
      event.preventDefault();
      handleBackspace();
      return;
    }

    if (key.length === 1 && /^[a-zA-Z]$/.test(key)) {
      event.preventDefault();
      if (!event.repeat) handleChar(key.toLowerCase());
    }
  }

  function onOverlayClick(event) {
    const button = event.target instanceof Element ? event.target.closest('[data-action]') : null;
    if (!button) return;

    const action = button.dataset.action;
    if (action === 'resume') {
      tone(470, { duration: 0.04, type: 'triangle', volume: 0.016 });
      resumeGame();
    } else if (action === 'restart') {
      tone(520, { duration: 0.05, type: 'triangle', volume: 0.018 });
      startGame(state.mode, state.difficulty, state.grade);
    } else if (action === 'home') {
      tone(360, { duration: 0.05, type: 'triangle', volume: 0.016 });
      goHome();
    }
  }

  function onBrandClick(event) {
    event.preventDefault();
    if (state.phase === 'idle') {
      if (event.detail > 0) els.brandHome.blur();
      return;
    }
    if (state.phase === 'playing') {
      pauseGame();
    } else {
      goHome();
    }
  }

  function init() {
    loadSave();
    updateSoundUI();
    updatePetUI();
    setPetSpeech(petDefaultSpeech(), 0);
    updateModeUI();
    updateLives(false);
    updateDashBest();
    setPhase('idle');
    renderTypeLine();

    modeButtons.forEach(button => {
      button.addEventListener('click', event => {
        selectMode(button.dataset.mode);
        // Pointer users should be able to hit Enter next, as the header hint promises.
        if (event.detail > 0) {
          focusStartButton();
        }
      });
    });

    difficultyButtons.forEach(button => {
      button.addEventListener('click', event => {
        selectDifficulty(button.dataset.difficulty);
        if (event.detail > 0) focusStartButton();
      });
    });

    gradeButtons.forEach(button => {
      button.addEventListener('click', event => {
        selectGrade(Number(button.dataset.grade));
        if (event.detail > 0) focusStartButton();
      });
    });

    els.petFeedBtn.addEventListener('click', event => {
      feedPet();
      if (event.detail > 0) els.petFeedBtn.blur();
    });
    els.petPatBtn.addEventListener('click', event => {
      patPet();
      if (event.detail > 0) els.petPatBtn.blur();
    });
    els.petPortrait.addEventListener('click', event => {
      patPet();
      if (event.detail > 0) els.petPortrait.blur();
    });

    els.startBtn.addEventListener('click', () => startGame(selectedMode));
    els.soundToggle.addEventListener('click', event => {
      toggleSound();
      if (event.detail > 0) els.soundToggle.blur();
    });
    els.pauseBtn.addEventListener('click', pauseGame);
    els.brandHome.addEventListener('click', onBrandClick);
    els.arenaOverlay.addEventListener('click', onOverlayClick);

    els.mobileInput.addEventListener('input', onMobileInput);
    els.stage.addEventListener('pointerdown', onStagePointerDown);
    els.dock.addEventListener('pointerdown', onStagePointerDown);

    els.mobileDelete.addEventListener('pointerdown', event => {
      event.preventDefault();
      handleBackspace();
      suppressDeleteClick = true;
      window.setTimeout(() => { suppressDeleteClick = false; }, 450);
    });
    els.mobileDelete.addEventListener('click', event => {
      event.preventDefault();
      if (suppressDeleteClick) {
        suppressDeleteClick = false;
        return;
      }
      if (state.phase === 'playing') {
        handleBackspace();
        if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) focusMobileInput();
      }
    });

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.phase === 'playing') pauseGame();
    });
    window.addEventListener('blur', () => {
      if (state.phase === 'playing') pauseGame();
    });

    window.requestAnimationFrame(frame);
  }

  init();
})();
