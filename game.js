(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // HUD elements
  const hudWave = document.getElementById('hud-wave');
  const hudKills = document.getElementById('hud-kills');
  const hudGold = document.getElementById('hud-gold');
  const hudLevel = document.getElementById('hud-level');
  const xpBarFill = document.getElementById('xp-bar-fill');
  const hpBarFill = document.getElementById('hp-bar-fill');
  const hpText = document.getElementById('hp-text');
  const infBarFill = document.getElementById('inf-bar-fill');
  const infText = document.getElementById('inf-text');
  const btnGrenade = document.getElementById('btn-grenade');
  const grenadeFabLabel = document.getElementById('grenade-fab-label');
  const slotCure = document.getElementById('slot-cure');
  const aiStateText = document.getElementById('ai-state-text');
  const toastBanner = document.getElementById('toast-banner');
  const gameoverOverlay = document.getElementById('gameover-overlay');
  const gameoverReason = document.getElementById('gameover-reason');
  const btnGameoverRevive = document.getElementById('btn-gameover-revive');
  const btnGameoverHome = document.getElementById('btn-gameover-home');
  const bossBarContainer = document.getElementById('boss-bar-container');
  const bossBarFill = document.getElementById('boss-bar-fill');
  const bossHpText = document.getElementById('boss-hp-text');

  const statDmg = document.getElementById('stat-dmg');
  const statRate = document.getElementById('stat-rate');
  const statArmor = document.getElementById('stat-armor');
  const statSpd = document.getElementById('stat-spd');
  const fullStatsPanel = document.getElementById('full-stats-panel');
  const gearDetailsList = document.getElementById('gear-details-list');
  const upgradeListEl = document.getElementById('upgrade-list');
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabStatusEl = document.getElementById('tab-status');
  const tabItemsEl = document.getElementById('tab-items');
  const tabUpgradesEl = document.getElementById('tab-upgrades');
  let activeTab = 'status';

  const slotEls = {
    weapon: document.getElementById('slot-weapon'),
    helmet: document.getElementById('slot-helmet'),
    vest: document.getElementById('slot-vest'),
    boots: document.getElementById('slot-boots'),
  };
  const lootModal = document.getElementById('loot-modal');
  const gearTooltip = document.getElementById('gear-tooltip');
  const lootRarityBadge = document.getElementById('loot-rarity-badge');
  const lootNewName = document.getElementById('loot-new-name');
  const lootNewStats = document.getElementById('loot-new-stats');
  const lootCurStats = document.getElementById('loot-cur-stats');
  const btnLootEquip = document.getElementById('btn-loot-equip');
  const btnLootDiscard = document.getElementById('btn-loot-discard');

  const btnMode = document.getElementById('btn-mode');
  const btnMute = document.getElementById('btn-mute');
  const btnSpeed = document.getElementById('btn-speed');
  const btnPause = document.getElementById('btn-pause');
  const btnTogglePanel = document.getElementById('btn-toggle-panel');
  const btnClosePanel = document.getElementById('btn-close-panel');
  const upgradePanelEl = document.querySelector('.upgrade-panel');
  const virtualJoystick = document.getElementById('virtual-joystick');
  const joystickKnob = document.getElementById('joystick-knob');
  const btnReset = document.getElementById('btn-reset');
  const startScreen = document.getElementById('start-screen');
  const startBadge = document.getElementById('start-badge');
  const startTitle = document.getElementById('start-title');
  const startSubtitle = document.getElementById('start-subtitle');
  const startModeSelect = document.getElementById('start-mode-select');
  const startRecycleSelect = document.getElementById('start-recycle-select');
  const startAutoCureSelect = document.getElementById('start-autocure-select');
  const autoUpgradeSelect = document.getElementById('auto-upgrade-select');
  const startGearSummary = document.getElementById('start-gear-summary');
  const startDeathSummary = document.getElementById('start-death-summary');
  const playerNameInput = document.getElementById('player-name-input');
  const btnOpenRanking = document.getElementById('btn-open-ranking');
  const rankingModal = document.getElementById('ranking-modal');
  const rankingListEl = document.getElementById('ranking-list');
  const btnCloseRanking = document.getElementById('btn-close-ranking');
  const btnStartGame = document.getElementById('btn-start-game');
  const diffButtons = document.querySelectorAll('.diff-btn');
  const buyMultBtns = document.querySelectorAll('.buy-mult-btn');

  const SAVE_KEY = 'zumbi_idle_save_v1';
  const LAST_PLAYER_KEY = 'zumbi_idle_last_player';
  const RANKING_KEY = 'zumbi_idle_ranking_v1';

  let currentPlayerName = (localStorage.getItem(LAST_PLAYER_KEY) || 'Sobrevivente').trim() || 'Sobrevivente';
  let isTestWaveMode = false;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizePlayerKey(name) {
    const clean = (name || 'Sobrevivente').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_');
    return `zumbi_idle_player_${clean || 'sobrevivente'}`;
  }

  function updateRankingRecord() {
    if (isTestWaveMode) return;
    try {
      const raw = localStorage.getItem(RANKING_KEY);
      const list = raw ? JSON.parse(raw) : [];
      const bestWave = Math.max(state.wave || 1, (state.deathStats && state.deathStats.bestWave) || 1);
      const key = currentPlayerName.toLowerCase();
      const existing = list.find(e => e.name.toLowerCase() === key);
      if (existing) {
        existing.name = currentPlayerName;
        existing.bestWave = Math.max(existing.bestWave || 1, bestWave);
        existing.kills = Math.max(existing.kills || 0, state.kills || 0);
        existing.difficulty = getDiff().label;
      } else {
        list.push({
          name: currentPlayerName,
          bestWave,
          kills: state.kills || 0,
          difficulty: getDiff().label,
        });
      }
      list.sort((a, b) => (b.bestWave - a.bestWave) || (b.kills - a.kills));
      localStorage.setItem(RANKING_KEY, JSON.stringify(list.slice(0, 20)));
    } catch (_) {}
  }

  function renderRanking() {
    if (!rankingListEl) return;
    let list = [];
    try {
      const raw = localStorage.getItem(RANKING_KEY);
      list = raw ? JSON.parse(raw) : [];
    } catch (_) {}
    if (list.length === 0) {
      rankingListEl.innerHTML = '<div class="ranking-row"><span>Nenhum registro ainda. Jogue para entrar no ranking!</span></div>';
      return;
    }
    const medals = ['🥇', '🥈', '🥉'];
    rankingListEl.innerHTML = list
      .slice(0, 10)
      .map((entry, idx) => {
        const isMe = entry.name.toLowerCase() === currentPlayerName.toLowerCase();
        const pos = medals[idx] || `#${idx + 1}`;
        return `
          <div class="ranking-row ${isMe ? 'me' : ''}">
            <span class="ranking-pos">${pos}</span>
            <span class="ranking-name">${escapeHtml(entry.name)}</span>
            <span class="ranking-score">Onda ${entry.bestWave} <small style="color:#8b949e">(${escapeHtml(entry.difficulty || 'Normal')})</small></span>
          </div>
        `;
      })
      .join('');
  }

  const DIFFICULTIES = {
    normal: {
      label: 'Normal',
      hpMult: 1.15,
      dmgMult: 1.15,
      spdMult: 1.05,
      spawnMult: 1.0,
      costMult: 1.08,
    },
    hard: {
      label: 'Difícil',
      hpMult: 1.65,
      dmgMult: 1.5,
      spdMult: 1.18,
      spawnMult: 1.28,
      costMult: 1.25,
    },
    nightmare: {
      label: 'Pesadelo',
      hpMult: 2.45,
      dmgMult: 2.1,
      spdMult: 1.32,
      spawnMult: 1.55,
      costMult: 1.45,
    },
  };

  // Upgrade definitions (with tab category: attack / defense / special)
  const UPGRADES = [
    {
      id: 'damage',
      category: 'attack',
      icon: '🔫',
      name: 'Poder de Fogo',
      desc: '+4 de dano por tiro',
      baseCost: 15,
      costScale: 1.38,
      maxLevel: 999,
    },
    {
      id: 'fireRate',
      category: 'attack',
      icon: '⚡',
      name: 'Cadência de Tiro',
      desc: '+0.35 tiros/seg',
      baseCost: 20,
      costScale: 1.42,
      maxLevel: 40,
    },
    {
      id: 'crit',
      category: 'attack',
      icon: '🎯',
      name: 'Mira Crítica',
      desc: '+4% chance crítica (2.2x)',
      baseCost: 30,
      costScale: 1.48,
      maxLevel: 18,
    },
    {
      id: 'multishot',
      category: 'attack',
      icon: '🔥',
      name: 'Tiro Múltiplo',
      desc: '+1 projétil em leque',
      baseCost: 1000,
      costScale: 2.0,
      fixedCosts: [1000, 2000, 4000, 8000],
      maxLevel: 4,
    },
    {
      id: 'pierce',
      category: 'attack',
      icon: '☄️',
      name: 'Tiro Penetrante',
      desc: '+4% chance de tiro perfurante (150% dano)',
      baseCost: 140,
      costScale: 1.65,
      maxLevel: 15,
    },
    {
      id: 'maxHp',
      category: 'defense',
      icon: '❤️',
      name: 'Armadura / Vida',
      desc: '+35 HP máx. e cura',
      baseCost: 18,
      costScale: 1.36,
      maxLevel: 999,
    },
    {
      id: 'regen',
      category: 'defense',
      icon: '🩹',
      name: 'Regeneração',
      desc: '+1.5 HP por segundo',
      baseCost: 25,
      costScale: 1.45,
      maxLevel: 50,
    },
    {
      id: 'moveSpeed',
      category: 'defense',
      icon: '👟',
      name: 'Agilidade',
      desc: '+12 velocidade de esquiva',
      baseCost: 22,
      costScale: 1.4,
      maxLevel: 25,
    },
    {
      id: 'magnet',
      category: 'defense',
      icon: '🧲',
      name: 'Ímã de Sucata',
      desc: '+30 alcance de coleta',
      baseCost: 25,
      costScale: 1.45,
      maxLevel: 15,
    },
    {
      id: 'drones',
      category: 'special',
      icon: '🛸',
      name: 'Drone Orbital',
      desc: '+1 drone (fatia e atira 50% dano/cadência)',
      baseCost: 90,
      costScale: 2.1,
      maxLevel: 6,
    },
    {
      id: 'nova',
      category: 'special',
      icon: '💥',
      name: 'Onda de Choque',
      desc: 'Pulso elétrico que repele zumbis',
      baseCost: 110,
      costScale: 1.9,
      maxLevel: 10,
    },
  ];

  // Game State
  let state = createDefaultState();

  function createDefaultState() {
    const levels = {};
    UPGRADES.forEach(u => (levels[u.id] = 0));
    return {
      gold: 0,
      kills: 0,
      wave: 1,
      waveKills: 0,
      waveTarget: 12,
      level: 1,
      xp: 0,
      xpToNext: 30,
      upgrades: levels,
      equipment: { weapon: null, helmet: null, vest: null, boots: null },
      cures: 0,
      infection: 0,
      deathStats: { total: 0, combat: 0, infection: 0, bomber: 0, acid: 0, boss: 0, bestWave: 1 },
      unlockedDiffs: { normal: true, hard: false, nightmare: false },
      difficulty: 'normal',
      controlMode: 'auto',
      autoRecycleTier: 0,
      autoCureThreshold: 80,
      autoUpgrade: 'off',
      muted: false,
      speedMult: 1,
      paused: false,
    };
  }

  function loadState() {
    try {
      const playerKey = normalizePlayerKey(currentPlayerName);
      const raw = localStorage.getItem(playerKey) || localStorage.getItem(SAVE_KEY);
      if (!raw) {
        state = createDefaultState();
        return;
      }
      const parsed = JSON.parse(raw);
      // On page reload: always start fresh at Wave 1 / Level 1, keeping gear, cures, stats & settings!
      const fresh = createDefaultState();
      if (parsed.equipment) fresh.equipment = { ...fresh.equipment, ...parsed.equipment };
      if (typeof parsed.cures === 'number') fresh.cures = parsed.cures;
      if (parsed.deathStats) fresh.deathStats = { ...fresh.deathStats, ...parsed.deathStats };
      if (parsed.unlockedDiffs) fresh.unlockedDiffs = { ...fresh.unlockedDiffs, ...parsed.unlockedDiffs };
      if (parsed.difficulty && fresh.unlockedDiffs[parsed.difficulty]) fresh.difficulty = parsed.difficulty;
      if (parsed.controlMode) fresh.controlMode = parsed.controlMode;
      if (typeof parsed.autoRecycleTier === 'number') fresh.autoRecycleTier = parsed.autoRecycleTier;
      if (typeof parsed.autoCureThreshold === 'number') fresh.autoCureThreshold = parsed.autoCureThreshold;
      if (parsed.autoUpgrade) fresh.autoUpgrade = parsed.autoUpgrade;
      if (typeof parsed.muted === 'boolean') fresh.muted = parsed.muted;
      if (parsed.speedMult) fresh.speedMult = parsed.speedMult;
      state = fresh;
      state.paused = false;
    } catch (_) {
      state = createDefaultState();
    }
  }

  function saveState() {
    if (isTestWaveMode) return;
    try {
      state.infection = player.infection || 0;
      const playerKey = normalizePlayerKey(currentPlayerName);
      localStorage.setItem(playerKey, JSON.stringify(state));
      localStorage.setItem(LAST_PLAYER_KEY, currentPlayerName);
      updateRankingRecord();
    } catch (_) {}
  }
  window.addEventListener('beforeunload', saveState);

  // Computed Player Stats
  function getStats() {
    const u = state.upgrades;
    const eq = state.equipment || { weapon: null, helmet: null, vest: null, boots: null };
    let gearDmg = 0;
    let gearRate = 0;
    let gearHp = 0;
    let gearArmor = 0;
    let gearRegen = 0;
    let gearSpd = 0;
    let gearCrit = 0;
    let gearLifesteal = 0;
    let gearPierceDmg = 0;

    for (const key of ['weapon', 'helmet', 'vest', 'boots']) {
      const item = eq[key];
      if (!item) continue;
      gearDmg += item.damage || 0;
      gearRate += item.fireRate || 0;
      gearHp += item.hp || 0;
      gearArmor += item.armor || 0;
      gearRegen += item.regen || 0;
      gearSpd += item.speed || 0;
      gearCrit += item.crit || 0;
      gearLifesteal += item.lifesteal || 0;
      gearPierceDmg += item.pierceDmg || 0;
    }

    const lvlBonusDmg = (state.level - 1) * 4;
    const lvlBonusHp = (state.level - 1) * 18;
    const upgDmg = u.damage * 6 + Math.floor(u.damage / 5) * u.damage;
    return {
      damage: Math.round(12 + upgDmg + lvlBonusDmg + gearDmg),
      fireRate: +(2.0 + u.fireRate * 0.35 + gearRate).toFixed(2),
      maxHp: Math.round(100 + u.maxHp * 35 + lvlBonusHp + gearHp),
      armor: Math.min(75, Math.round(gearArmor)),
      regen: +(0.5 + u.regen * 1.5 + gearRegen).toFixed(1),
      moveSpeed: 135 + u.moveSpeed * 12 + gearSpd,
      critChance: Math.min(0.85, 0.05 + u.crit * 0.04 + gearCrit / 100),
      critMult: 2.2,
      lifesteal: gearLifesteal,
      multishot: 1 + u.multishot,
      pierceChance: Math.min(0.8, u.pierce * 0.04 + gearPierceDmg / 100),
      drones: u.drones,
      novaLevel: u.nova,
      magnetRadius: 85 + u.magnet * 30,
      gearBonus: {
        damage: gearDmg,
        fireRate: +gearRate.toFixed(2),
        hp: gearHp,
        armor: gearArmor,
        regen: +gearRegen.toFixed(1),
        speed: gearSpd,
        crit: gearCrit,
        lifesteal: gearLifesteal,
        pierceDmg: gearPierceDmg,
      },
    };
  }

  function getDiff() {
    return DIFFICULTIES[state.difficulty] || DIFFICULTIES.hard;
  }

  function getUpgradeCost(upg) {
    const lvl = state.upgrades[upg.id] || 0;
    if (upg.fixedCosts) return upg.fixedCosts[lvl] ?? upg.fixedCosts[upg.fixedCosts.length - 1];
    const diff = getDiff();
    return Math.floor(upg.baseCost * diff.costMult * Math.pow(upg.costScale + 0.06, lvl));
  }

  // Fixed logical arena size (never shrinks on smaller screens)
  const WORLD_W = 1200;
  const WORLD_H = 800;
  let width = WORLD_W;
  let height = WORLD_H;

  const player = {
    x: 400,
    y: 300,
    vx: 0,
    vy: 0,
    radius: 15,
    angle: 0,
    walkCycle: 0,
    hp: 100,
    infection: 0,
    fireCooldown: 0,
    droneFireCooldown: 0,
    pierceCooldown: 0,
    grenadeCooldown: 0,
    novaCooldown: 0,
    droneAngle: 0,
    hitFlash: 0,
    muzzleFlash: 0,
    wanderAngle: Math.random() * Math.PI * 2,
    wanderTimer: 0,
  };

  let zombies = [];
  let bullets = [];
  let enemyBullets = [];
  let drops = []; // { x, y, type: 'gold'|'xp', value, radius }
  let particles = [];
  let floatingTexts = [];
  let shockwaves = [];
  let grenades = []; // thrown decoy goats in flight
  let activeGoat = null; // live decoy goat running away from player for 10s
  let decals = []; // ground blood stains
  let ashMotes = []; // floating apocalyptic ash/embers
  let pendingGear = null;
  let gameStarted = false;
  let isDying = false;
  let deathTimer = 0;
  let pendingDeathReason = '';
  let revivedThisRun = false;

  // --- CrazyGames SDK v3 Helper (safe no-op outside CrazyGames) ---
  let cgReady = false;
  (async () => {
    try {
      if (window.CrazyGames && window.CrazyGames.SDK) {
        await window.CrazyGames.SDK.init();
        cgReady = true;
      }
    } catch (_) {}
  })();

  function cgGameplay(active) {
    try {
      if (!cgReady || !window.CrazyGames?.SDK?.game) return;
      if (active) window.CrazyGames.SDK.game.gameplayStart();
      else window.CrazyGames.SDK.game.gameplayStop();
    } catch (_) {}
  }

  function requestRewardedAd(onReward) {
    if (cgReady && window.CrazyGames?.SDK?.ad) {
      const wasMuted = state.muted;
      state.muted = true;
      cgGameplay(false);
      window.CrazyGames.SDK.ad.requestAd('rewarded', {
        adFinished: () => {
          state.muted = wasMuted;
          cgGameplay(true);
          onReward();
        },
        adError: () => {
          state.muted = wasMuted;
          showToast('⚠ Anúncio indisponível no momento.');
        },
      });
    } else {
      // Fallback outside CrazyGames (local / GitHub Pages / itch.io)
      onReward();
    }
  }
  let buyMult = 1; // 1, 5, or 'max'
  const keys = {};

  window.addEventListener('keydown', e => {
    keys[e.key.toLowerCase()] = true;
    if (pendingGear) {
      if (e.key === '1') btnLootEquip.click();
      else if (e.key === '2') btnLootDiscard.click();
    }
    if (e.code === 'Space' && gameStarted && !state.paused) {
      e.preventDefault();
      if ((state.cures || 0) > 0 && player.infection > 0 && slotCure) {
        slotCure.click();
      }
    }
    if (e.key.toLowerCase() === 'g' && gameStarted && !state.paused) {
      useGrenadeSpecial();
    }
  });
  window.addEventListener('keyup', e => {
    keys[e.key.toLowerCase()] = false;
  });
  window.addEventListener('blur', () => {
    for (const k in keys) keys[k] = false;
    touchTarget = null;
  });

  // Virtual Joystick (touch + pointer drag for mobile/APK manual mode)
  const joyVec = { x: 0, y: 0 };
  let joyActive = false;
  let joyTouchId = null;
  const JOY_MAX_R = 36;

  function updateJoystickFromPoint(clientX, clientY) {
    if (!virtualJoystick || !joystickKnob) return;
    const rect = virtualJoystick.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > JOY_MAX_R) {
      dx = (dx / dist) * JOY_MAX_R;
      dy = (dy / dist) * JOY_MAX_R;
    }
    joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    joyVec.x = dx / JOY_MAX_R;
    joyVec.y = dy / JOY_MAX_R;
  }

  function resetJoystick() {
    joyActive = false;
    joyTouchId = null;
    joyVec.x = 0;
    joyVec.y = 0;
    if (joystickKnob) joystickKnob.style.transform = 'translate(0px, 0px)';
  }

  if (virtualJoystick) {
    virtualJoystick.addEventListener('touchstart', e => {
      e.preventDefault();
      const t = e.changedTouches[0];
      if (!t) return;
      joyActive = true;
      joyTouchId = t.identifier;
      updateJoystickFromPoint(t.clientX, t.clientY);
    }, { passive: false });

    virtualJoystick.addEventListener('touchmove', e => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === joyTouchId) {
          updateJoystickFromPoint(t.clientX, t.clientY);
          break;
        }
      }
    }, { passive: false });

    virtualJoystick.addEventListener('touchend', e => {
      for (const t of e.changedTouches) {
        if (t.identifier === joyTouchId) {
          resetJoystick();
          break;
        }
      }
    });
    virtualJoystick.addEventListener('touchcancel', resetJoystick);

    // Also allow mouse drag on joystick for desktop testing
    virtualJoystick.addEventListener('mousedown', e => {
      joyActive = true;
      updateJoystickFromPoint(e.clientX, e.clientY);
    });
    window.addEventListener('mousemove', e => {
      if (joyActive && joyTouchId === null) updateJoystickFromPoint(e.clientX, e.clientY);
    });
    window.addEventListener('mouseup', () => {
      if (joyActive && joyTouchId === null) resetJoystick();
    });
  }

  // Touch / Pointer movement on canvas for mobile manual mode
  let touchTarget = null;
  function getCanvasWorldPos(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / WORLD_W, rect.height / WORLD_H);
    const drawW = WORLD_W * scale;
    const drawH = WORLD_H * scale;
    const offsetX = rect.left + (rect.width - drawW) / 2;
    const offsetY = rect.top + (rect.height - drawH) / 2;
    return {
      x: Math.min(Math.max((clientX - offsetX) / scale, 0), WORLD_W),
      y: Math.min(Math.max((clientY - offsetY) / scale, 0), WORLD_H),
    };
  }

  canvas.addEventListener('touchstart', e => {
    if (state.controlMode !== 'manual' || !gameStarted) return;
    e.preventDefault();
    const t = e.touches[0];
    if (t) touchTarget = getCanvasWorldPos(t.clientX, t.clientY);
  }, { passive: false });

  canvas.addEventListener('touchmove', e => {
    if (state.controlMode !== 'manual' || !gameStarted) return;
    e.preventDefault();
    const t = e.touches[0];
    if (t) touchTarget = getCanvasWorldPos(t.clientX, t.clientY);
  }, { passive: false });

  canvas.addEventListener('touchend', () => {
    touchTarget = null;
  });
  canvas.addEventListener('touchcancel', () => {
    touchTarget = null;
  });

  const GEAR_RARITIES = [
    { id: 'normal', tier: 1, label: 'Normal', color: '#9aa5b1', mult: 1.0, options: 1, recycle: 15 },
    { id: 'green', tier: 2, label: 'Verde', color: '#3fb950', mult: 1.35, options: 2, recycle: 35 },
    { id: 'blue', tier: 3, label: 'Azul', color: '#58a6ff', mult: 1.8, options: 3, recycle: 80 },
    { id: 'purple', tier: 4, label: 'Roxo', color: '#bc8cff', mult: 2.4, options: 4, recycle: 180 },
    { id: 'yellow', tier: 5, label: 'Amarelo', color: '#f0b429', mult: 3.2, options: 5, recycle: 400 },
  ];

  function getRecycleValue(item) {
    if (!item) return 0;
    const rar = GEAR_RARITIES.find(r => r.id === item.rarity) || GEAR_RARITIES[0];
    return Math.round(rar.recycle * (1 + (state.wave - 1) * 0.1));
  }

  function updateStartGearSummary() {
    const eq = state.equipment || {};
    const items = ['weapon', 'helmet', 'vest', 'boots'].map(k => eq[k]).filter(Boolean);
    if (items.length === 0) {
      startGearSummary.classList.add('hidden');
    } else {
      startGearSummary.classList.remove('hidden');
      startGearSummary.innerHTML =
        'Equipamentos mantidos: ' +
        items.map(it => `<strong style="color:${it.color}">${it.icon} ${it.name}</strong>`).join(' • ');
    }

    const ds = state.deathStats || { total: 0, combat: 0, infection: 0, bomber: 0, acid: 0, boss: 0, bestWave: 1 };
    if (ds.total > 0) {
      const reasons = [];
      if (ds.combat) reasons.push(`🧟 Zumbis: <strong>${ds.combat}</strong>`);
      if (ds.infection) reasons.push(`☣ Infecção: <strong>${ds.infection}</strong>`);
      if (ds.bomber) reasons.push(`💥 Explosivo: <strong>${ds.bomber}</strong>`);
      if (ds.acid) reasons.push(`🧪 Ácido: <strong>${ds.acid}</strong>`);
      if (ds.boss) reasons.push(`👹 Chefe: <strong>${ds.boss}</strong>`);
      startDeathSummary.classList.remove('hidden');
      startDeathSummary.innerHTML =
        `💀 Mortes: <strong>${ds.total}</strong> • 🏆 Melhor Onda: <strong>${ds.bestWave || 1}</strong><br>` +
        (reasons.length ? reasons.join(' &nbsp;|&nbsp; ') : '');
    } else {
      startDeathSummary.classList.add('hidden');
    }
  }

  const GEAR_SLOTS = {
    weapon: { icon: '🔫', names: ['Pistola Velha', 'Rifle Tático', 'Fuzil de Assalto', 'Canhão Gauss', 'Destruidor Solar'] },
    helmet: { icon: '⛑️', names: ['Capacete Improvisado', 'Capacete Verde', 'Elmo Balístico', 'Elmo Épico', 'Elmo Titã'] },
    vest: { icon: '🦺', names: ['Jaqueta Rasgada', 'Colete Leve', 'Colete Kevlar', 'Armadura Pesada', 'Exoesqueleto'] },
    boots: { icon: '🥾', names: ['Botas Gastas', 'Botas Táticas', 'Coturno Militar', 'Botas de Combate', 'Propulsores'] },
  };

  function rollGearItem(isBoss = false) {
    const r = Math.random();
    let rarityIdx = 0;
    if (isBoss) {
      if (r < 0.20) rarityIdx = 4;
      else if (r < 0.50) rarityIdx = 3;
      else if (r < 0.85) rarityIdx = 2;
      else rarityIdx = 1;
    } else {
      if (r < 0.03) rarityIdx = 4;      // Amarelo (5 opções)
      else if (r < 0.11) rarityIdx = 3; // Roxo (4 opções)
      else if (r < 0.27) rarityIdx = 2; // Azul (3 opções)
      else if (r < 0.55) rarityIdx = 1; // Verde (2 opções)
      else rarityIdx = 0;               // Normal (1 opção)
    }

    const rar = GEAR_RARITIES[rarityIdx];
    const slotKeys = ['weapon', 'helmet', 'vest', 'boots'];
    const slot = slotKeys[Math.floor(Math.random() * slotKeys.length)];
    const w = state.wave;
    // Wave Tier brackets + difficulty bonus:
    // Normal: starts T1 | Hard: starts T2/T3 | Nightmare: starts T3/T4
    const diffTierOffset = state.difficulty === 'nightmare' ? 2 : state.difficulty === 'hard' ? 1 : 0;
    const bonusTier = state.difficulty !== 'normal' && Math.random() < 0.35 ? 1 : 0;
    const waveTier = Math.floor((w - 1) / 10) + 1 + diffTierOffset + bonusTier;
    const tierMult = Math.pow(2.6, waveTier - 1);
    const inTierProgress = 1 + ((w - 1) % 10) * 0.06;
    const scale = tierMult * inTierProgress * rar.mult;

    // Tier caps so T1 (1-10) stays bounded, T2 (11-20) jumps higher, T3 (21-30) jumps higher...
    const capDmg = Math.round(28 * tierMult);
    const capHp = Math.round(140 * tierMult);
    const capRegen = +(6 * tierMult).toFixed(1);
    const capLifesteal = Math.max(2, Math.round(6 * tierMult));
    const capArmor = Math.min(35, 14 + (waveTier - 1) * 5);
    const capRate = +(Math.min(3.5, 0.9 + (waveTier - 1) * 0.45)).toFixed(2);
    const capSpeed = Math.min(35, 16 + (waveTier - 1) * 4);
    const capCrit = Math.min(35, 14 + (waveTier - 1) * 5);
    const capPierce = Math.min(30, 12 + (waveTier - 1) * 4);

    const item = {
      slot,
      icon: GEAR_SLOTS[slot].icon,
      name: GEAR_SLOTS[slot].names[rarityIdx],
      rarity: rar.id,
      rarityTier: rar.tier,
      waveTier,
      rarityLabel: `T${waveTier} ${rar.label} (${rar.options} op.)`,
      color: rar.color,
      damage: 0,
      fireRate: 0,
      armor: 0,
      hp: 0,
      regen: 0,
      speed: 0,
      crit: 0,
      lifesteal: 0,
      pierceDmg: 0,
    };

    // Primary stat + extra random options up to rar.options
    const pool =
      slot === 'weapon'
        ? ['damage', 'fireRate', 'crit', 'lifesteal', 'pierceDmg', 'speed']
        : slot === 'boots'
          ? ['speed', 'armor', 'hp', 'regen', 'crit', 'damage']
          : ['armor', 'hp', 'regen', 'speed', 'crit', 'damage'];

    const chosen = [pool[0]];
    const rest = pool.slice(1).sort(() => Math.random() - 0.5);
    while (chosen.length < rar.options && rest.length > 0) {
      chosen.push(rest.shift());
    }

    for (const stat of chosen) {
      if (stat === 'damage') item.damage = Math.min(capDmg, Math.max(3, Math.round(5.5 * scale)));
      else if (stat === 'fireRate') item.fireRate = +(Math.min(capRate, 0.22 * rar.mult * (1 + (waveTier - 1) * 0.35))).toFixed(2);
      else if (stat === 'armor') item.armor = Math.min(capArmor, Math.max(2, Math.round(3.5 * rar.mult * (1 + (waveTier - 1) * 0.28))));
      else if (stat === 'hp') item.hp = Math.min(capHp, Math.round(28 * scale));
      else if (stat === 'regen') item.regen = +(Math.min(capRegen, 0.9 * scale)).toFixed(1);
      else if (stat === 'speed') item.speed = Math.min(capSpeed, Math.max(4, Math.round(4.5 * rar.mult * (1 + (waveTier - 1) * 0.2))));
      else if (stat === 'crit') item.crit = Math.min(capCrit, Math.max(2, Math.round(3 * rar.mult * (1 + (waveTier - 1) * 0.25))));
      else if (stat === 'lifesteal') item.lifesteal = Math.min(capLifesteal, Math.max(1, Math.round(1.6 * scale)));
      else if (stat === 'pierceDmg') item.pierceDmg = Math.min(capPierce, Math.max(2, Math.round(3 * rar.mult * (1 + (waveTier - 1) * 0.25))));
    }

    return item;
  }

  function formatGearStats(item, compareTo = null) {
    if (!item) return '<span style="color:#8b949e">Slot vazio</span>';
    const lines = [`<strong style="color:${item.color}">${item.icon} ${item.name}</strong>`];
    const statDefs = [
      ['damage', '🔫', 'Dano', ''],
      ['fireRate', '⚡', 'Cadência', '/s'],
      ['armor', '🛡', 'Armadura', '%'],
      ['hp', '❤️', 'HP Máx', ''],
      ['regen', '🩹', 'HP/s', ''],
      ['speed', '👟', 'Vel.', ''],
      ['crit', '🎯', 'Crítico', '%'],
      ['lifesteal', '🩸', 'HP/abate', ''],
      ['pierceDmg', '☄️', 'Penetrante', '%'],
    ];
    for (const [key, icon, label, suffix] of statDefs) {
      const val = item[key] || 0;
      const oldVal = compareTo ? compareTo[key] || 0 : null;
      if (val > 0) {
        let diffHtml = '';
        if (compareTo !== null) {
          const delta = +(val - oldVal).toFixed(2);
          if (delta > 0) diffHtml = ` <span class="stat-up">(+${delta}${suffix})</span>`;
          else if (delta < 0) diffHtml = ` <span class="stat-down">(${delta}${suffix})</span>`;
        }
        lines.push(`${icon} +${val}${suffix} ${label}${diffHtml}`);
      } else if (compareTo !== null && oldVal > 0) {
        lines.push(`<span class="stat-down">${icon} -${oldVal}${suffix} ${label}</span>`);
      }
    }
    return lines.join('<br>');
  }

  function renderGearBar() {
    const eq = state.equipment || { weapon: null, helmet: null, vest: null, boots: null };
    for (const key of ['weapon', 'helmet', 'vest', 'boots']) {
      const el = slotEls[key];
      const item = eq[key];
      if (!el) continue;
      if (item) {
        el.style.borderColor = item.color;
        const shortLabel = key === 'weapon' ? `+${item.damage} Dmg` : `${item.armor || item.speed}${item.armor ? '% Arm' : ' Vel'}`;
        el.querySelector('.gear-label').textContent = shortLabel;
        el.querySelector('.gear-label').style.color = item.color;
        el.title = `${item.name} — ${item.rarityLabel}`;
      } else {
        el.style.borderColor = '';
        el.querySelector('.gear-label').textContent = 'Vazio';
        el.querySelector('.gear-label').style.color = '';
        el.title = 'Slot vazio';
      }
    }
    if (slotCure) {
      const c = state.cures || 0;
      slotCure.querySelector('.gear-label').textContent = `${c}`;
      slotCure.classList.toggle('has-cure', c > 0);
    }
    if (gearDetailsList) {
      const labels = { weapon: '🔫 Arma', helmet: '⛑️ Capacete', vest: '🦺 Colete', boots: '🥾 Botas' };
      gearDetailsList.innerHTML = ['weapon', 'helmet', 'vest', 'boots']
        .map(k => {
          const it = eq[k];
          if (!it) {
            return `<div class="gear-detail-card"><strong style="color:#8b949e">${labels[k]}:</strong> <span style="color:#8b949e">Vazio</span></div>`;
          }
          return `<div class="gear-detail-card" style="border-color:${it.color}"><span style="font-size:10px;font-weight:800;color:${it.color}">${it.rarityLabel}</span><br>${formatGearStats(it)}</div>`;
        })
        .join('');
    }
  }

  function openLootModal(item) {
    pendingGear = item;
    const cur = (state.equipment && state.equipment[item.slot]) || null;
    const newRecycle = getRecycleValue(item);
    const oldRecycle = getRecycleValue(cur);
    lootModal.style.borderColor = item.color;
    lootRarityBadge.textContent = item.rarityLabel;
    lootRarityBadge.style.background = item.color;
    lootRarityBadge.style.color = item.rarity === 'normal' ? '#fff' : '#0d1117';
    lootNewName.textContent = `${item.icon} ${item.name}`;
    lootNewStats.innerHTML = formatGearStats(item, cur);
    lootCurStats.innerHTML = formatGearStats(cur, null);
    btnLootEquip.textContent = cur ? `[1] Equipar (+${oldRecycle}⚙)` : '[1] Equipar';
    btnLootDiscard.textContent = `[2] Reciclar (+${newRecycle}⚙)`;
    lootModal.classList.remove('hidden');
  }

  function closeLootModal() {
    pendingGear = null;
    lootModal.classList.add('hidden');
  }

  // Offscreen cached apocalyptic city map
  const bgCanvas = document.createElement('canvas');
  const bgCtx = bgCanvas.getContext('2d');

  let spawnTimer = 0;
  let bossSpawnedInWave = false;
  let screenShake = 0;
  let toastTimeout = null;
  let worldTime = 0;

  function buildCityMap() {
    bgCanvas.width = width;
    bgCanvas.height = height;
    const c = bgCtx;

    // 1. Base cracked concrete / sidewalk tone
    c.fillStyle = '#25292e';
    c.fillRect(0, 0, width, height);

    // Sidewalk tile grid
    c.strokeStyle = 'rgba(0,0,0,0.22)';
    c.lineWidth = 1;
    const tile = 32;
    c.beginPath();
    for (let x = 0; x < width; x += tile) {
      c.moveTo(x, 0);
      c.lineTo(x, height);
    }
    for (let y = 0; y < height; y += tile) {
      c.moveTo(0, y);
      c.lineTo(width, y);
    }
    c.stroke();

    // 2. Crossroads Asphalt Streets
    const roadW = Math.min(200, Math.max(130, Math.floor(Math.min(width, height) * 0.34)));
    const cx = Math.floor(width / 2);
    const cy = Math.floor(height / 2);

    // Curb borders
    c.fillStyle = '#393f47';
    c.fillRect(cx - roadW / 2 - 8, 0, roadW + 16, height);
    c.fillRect(0, cy - roadW / 2 - 8, width, roadW + 16);

    // Dark worn asphalt
    c.fillStyle = '#181b1f';
    c.fillRect(cx - roadW / 2, 0, roadW, height);
    c.fillRect(0, cy - roadW / 2, width, roadW);

    // Asphalt noise/grime patches
    for (let i = 0; i < 90; i++) {
      const gx = Math.random() * width;
      const gy = Math.random() * height;
      const gr = 8 + Math.random() * 26;
      c.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.14)' : 'rgba(90,98,108,0.06)';
      c.beginPath();
      c.arc(gx, gy, gr, 0, Math.PI * 2);
      c.fill();
    }

    // 3. Faded Yellow Center Lane Markings
    c.fillStyle = 'rgba(210, 165, 45, 0.38)';
    for (let y = 10; y < height; y += 36) {
      if (Math.abs(y - cy) > roadW / 2 + 24) {
        c.fillRect(cx - 3, y, 6, 20);
      }
    }
    for (let x = 10; x < width; x += 36) {
      if (Math.abs(x - cx) > roadW / 2 + 24) {
        c.fillRect(x, cy - 3, 20, 6);
      }
    }

    // 4. Crosswalks around the intersection
    c.fillStyle = 'rgba(220, 224, 230, 0.22)';
    const stripeCount = 5;
    const stripeSpacing = (roadW - 24) / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
      const offset = -roadW / 2 + 16 + i * stripeSpacing;
      // Top & Bottom crosswalks
      c.fillRect(cx + offset, cy - roadW / 2 - 22, 12, 22);
      c.fillRect(cx + offset, cy + roadW / 2, 12, 22);
      // Left & Right crosswalks
      c.fillRect(cx - roadW / 2 - 22, cy + offset, 22, 12);
      c.fillRect(cx + roadW / 2, cy + offset, 22, 12);
    }

    // 5. Road Cracks
    c.strokeStyle = 'rgba(8, 10, 12, 0.7)';
    c.lineWidth = 1.5;
    for (let i = 0; i < 22; i++) {
      let rx = Math.random() * width;
      let ry = Math.random() * height;
      c.beginPath();
      c.moveTo(rx, ry);
      const segs = 3 + Math.floor(Math.random() * 4);
      for (let s = 0; s < segs; s++) {
        rx += (Math.random() - 0.5) * 34;
        ry += (Math.random() - 0.5) * 34;
        c.lineTo(rx, ry);
      }
      c.stroke();
    }

    // 6. Ruined Building Rooftops / Rubble in the 4 Corners
    const corners = [
      { x: 18, y: 18, w: cx - roadW / 2 - 42, h: cy - roadW / 2 - 42 },
      { x: cx + roadW / 2 + 24, y: 18, w: width - (cx + roadW / 2 + 42), h: cy - roadW / 2 - 42 },
      { x: 18, y: cy + roadW / 2 + 24, w: cx - roadW / 2 - 42, h: height - (cy + roadW / 2 + 42) },
      { x: cx + roadW / 2 + 24, y: cy + roadW / 2 + 24, w: width - (cx + roadW / 2 + 42), h: height - (cy + roadW / 2 + 42) },
    ];

    corners.forEach((b, idx) => {
      if (b.w < 45 || b.h < 45) return;
      // Rubble / debris scatter near corner
      for (let r = 0; r < 14; r++) {
        c.fillStyle = r % 2 === 0 ? '#3a3f46' : '#2a2e33';
        c.fillRect(
          b.x + Math.random() * b.w,
          b.y + Math.random() * b.h,
          4 + Math.random() * 8,
          4 + Math.random() * 8
        );
      }
      // Ruined concrete foundation slab
      const rw = Math.min(b.w * 0.65, 115);
      const rh = Math.min(b.h * 0.65, 85);
      const rx = idx % 2 === 0 ? b.x : b.x + b.w - rw;
      const ry = idx < 2 ? b.y : b.y + b.h - rh;

      c.fillStyle = 'rgba(0,0,0,0.45)';
      c.fillRect(rx + 5, ry + 6, rw, rh);
      c.fillStyle = '#2d3238';
      c.fillRect(rx, ry, rw, rh);
      c.strokeStyle = '#434a54';
      c.lineWidth = 3;
      c.strokeRect(rx, ry, rw, rh);

      // Broken roof detail / AC unit
      c.fillStyle = '#1f2328';
      c.fillRect(rx + 10, ry + 10, rw * 0.35, rh * 0.35);
    });

    // 7. Abandoned / Wrecked Cars on the edges of the roads
    const cars = [
      { x: cx - roadW * 0.28, y: Math.max(48, cy - roadW * 0.85), ang: 0.25, color: '#6e322c' },
      { x: cx + roadW * 0.28, y: Math.min(height - 48, cy + roadW * 0.85), ang: Math.PI - 0.18, color: '#394b59' },
      { x: Math.max(55, cx - roadW * 0.95), y: cy + roadW * 0.26, ang: -0.15, color: '#5c5338' },
    ];
    cars.forEach(car => {
      c.save();
      c.translate(car.x, car.y);
      c.rotate(car.ang);
      // Shadow
      c.fillStyle = 'rgba(0,0,0,0.45)';
      c.fillRect(-20, -10, 44, 24);
      // Chassis
      c.fillStyle = car.color;
      c.fillRect(-22, -12, 44, 24);
      c.strokeStyle = '#15181c';
      c.lineWidth = 1.5;
      c.strokeRect(-22, -12, 44, 24);
      // Broken windshield & rear glass
      c.fillStyle = '#14191f';
      c.fillRect(4, -9, 9, 18);
      c.fillRect(-15, -9, 7, 18);
      // Roof
      c.fillStyle = 'rgba(255,255,255,0.08)';
      c.fillRect(-7, -9, 10, 18);
      // Scorch mark on hood
      c.fillStyle = 'rgba(0,0,0,0.45)';
      c.beginPath();
      c.arc(16, 0, 7, 0, Math.PI * 2);
      c.fill();
      c.restore();
    });

    // 8. Manhole cover, Skid Marks, Puddles & "QUARENTENA" Street Stencil
    c.beginPath();
    c.arc(cx + 22, cy - 18, 9, 0, Math.PI * 2);
    c.fillStyle = '#2c3138';
    c.fill();
    c.strokeStyle = '#101316';
    c.lineWidth = 2;
    c.stroke();

    // Tire skid marks curving through intersection
    c.strokeStyle = 'rgba(5, 7, 9, 0.45)';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(cx - 180, cy + 28);
    c.quadraticCurveTo(cx - 20, cy + 25, cx + 35, cy + 165);
    c.moveTo(cx - 180, cy + 44);
    c.quadraticCurveTo(cx - 34, cy + 40, cx + 18, cy + 165);
    c.stroke();

    // Dark oil/rain puddles
    const puddles = [
      { x: cx - 70, y: cy - 160, rx: 28, ry: 16 },
      { x: cx + 190, y: cy + 52, rx: 32, ry: 18 },
      { x: cx - 220, y: cy - 30, rx: 24, ry: 14 },
    ];
    puddles.forEach(p => {
      c.fillStyle = 'rgba(10, 18, 28, 0.55)';
      c.beginPath();
      c.ellipse(p.x, p.y, p.rx, p.ry, 0.2, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(88, 166, 255, 0.12)';
      c.lineWidth = 1;
      c.stroke();
    });

    // Overgrown weeds/moss patches on sidewalk cracks
    for (let i = 0; i < 35; i++) {
      const wx = Math.random() * width;
      const wy = Math.random() * height;
      if (Math.abs(wx - cx) < roadW / 2 - 12 || Math.abs(wy - cy) < roadW / 2 - 12) continue;
      c.fillStyle = 'rgba(46, 105, 55, 0.35)';
      c.beginPath();
      c.arc(wx, wy, 4 + Math.random() * 8, 0, Math.PI * 2);
      c.fill();
    }

    // Faded road stencil "QUARENTENA"
    c.save();
    c.translate(cx - roadW * 0.95, cy - 12);
    c.font = '900 18px "Segoe UI", sans-serif';
    c.fillStyle = 'rgba(218, 54, 51, 0.28)';
    c.textAlign = 'center';
    c.fillText('QUARENTENA', 0, 0);
    c.restore();

    // Sandbag Barricades & Traffic Cones near corners
    const barricades = [
      { x: cx - roadW / 2 - 38, y: cy + roadW / 2 + 22, ang: 0.45 },
      { x: cx + roadW / 2 + 38, y: cy - roadW / 2 - 22, ang: 0.45 },
    ];
    barricades.forEach(b => {
      c.save();
      c.translate(b.x, b.y);
      c.rotate(b.ang);
      for (let s = -2; s <= 2; s++) {
        c.fillStyle = s % 2 === 0 ? '#7a6c53' : '#665a44';
        c.strokeStyle = '#1b1d20';
        c.lineWidth = 1.2;
        c.beginPath();
        c.roundRect(s * 12 - 6, -5, 13, 9, 4);
        c.fill();
        c.stroke();
      }
      c.restore();
    });

    // Orange Traffic Cones
    const cones = [
      { x: cx - roadW / 2 - 16, y: cy + roadW / 2 + 48 },
      { x: cx + roadW / 2 + 20, y: cy - roadW / 2 - 52 },
      { x: cx + roadW / 2 + 65, y: cy + roadW / 2 + 16 },
    ];
    cones.forEach(cn => {
      c.fillStyle = '#f0883e';
      c.beginPath();
      c.arc(cn.x, cn.y, 5, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#e6edf3';
      c.beginPath();
      c.arc(cn.x, cn.y, 2.2, 0, Math.PI * 2);
      c.fill();
    });

    // Headlight beam from the first wrecked car
    c.save();
    c.translate(cars[0].x, cars[0].y);
    c.rotate(cars[0].ang);
    const beam = c.createRadialGradient(24, -6, 2, 72, -6, 68);
    beam.addColorStop(0, 'rgba(255, 240, 180, 0.28)');
    beam.addColorStop(1, 'rgba(255, 240, 180, 0)');
    c.fillStyle = beam;
    c.beginPath();
    c.moveTo(22, -9);
    c.lineTo(105, -32);
    c.lineTo(105, 16);
    c.lineTo(22, -2);
    c.closePath();
    c.fill();
    c.restore();

    // 9. Warm Streetlamp Light Pools at the 4 intersection corners
    const lamps = [
      { x: cx - roadW / 2 - 12, y: cy - roadW / 2 - 12 },
      { x: cx + roadW / 2 + 12, y: cy + roadW / 2 + 12 },
    ];
    lamps.forEach(l => {
      const grad = c.createRadialGradient(l.x, l.y, 4, l.x, l.y, 95);
      grad.addColorStop(0, 'rgba(255, 190, 95, 0.22)');
      grad.addColorStop(1, 'rgba(255, 190, 95, 0)');
      c.fillStyle = grad;
      c.beginPath();
      c.arc(l.x, l.y, 95, 0, Math.PI * 2);
      c.fill();

      // Lamp post base
      c.beginPath();
      c.arc(l.x, l.y, 4, 0, Math.PI * 2);
      c.fillStyle = '#586069';
      c.fill();
    });

    // Init ash motes
    ashMotes = [];
    for (let i = 0; i < 36; i++) {
      ashMotes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 8 + Math.random() * 14,
        vy: 4 + Math.random() * 10,
        size: 1 + Math.random() * 2,
        ember: Math.random() < 0.22,
        alpha: 0.2 + Math.random() * 0.4,
      });
    }
  }

  // --- Procedural Web Audio SFX ---
  let audioCtx = null;
  let lastShootSfx = 0;

  function playSfx(type) {
    if (state.muted || !gameStarted) return;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;

      if (type === 'shoot') {
        if (now - lastShootSfx < 0.06) return;
        lastShootSfx = now;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.045);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === 'pierce') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.11);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === 'explosion') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(35, now + 0.22);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.24);
      } else if (type === 'pickup') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(740, now);
        osc.frequency.exponentialRampToValueAtTime(1120, now + 0.05);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.055);
      } else if (type === 'upgrade' || type === 'cure' || type === 'levelup') {
        const freqs = type === 'levelup' ? [523, 659, 784] : type === 'cure' ? [587, 880] : [480, 640];
        freqs.forEach((f, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          const t = now + idx * 0.055;
          osc.frequency.setValueAtTime(f, t);
          gain.gain.setValueAtTime(0.06, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
          osc.connect(gain).connect(audioCtx.destination);
          osc.start(t);
          osc.stop(t + 0.11);
        });
      } else if (type === 'goat') {
        // Synthesized goat bleat ("Beeeee!") with fast vibrato!
        const osc = audioCtx.createOscillator();
        const lfo = audioCtx.createOscillator();
        const lfoGain = audioCtx.createGain();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.linearRampToValueAtTime(290, now + 0.45);
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(17, now);
        lfoGain.gain.setValueAtTime(32, now);
        lfo.connect(lfoGain).connect(osc.frequency);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.09, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(now);
        lfo.start(now);
        osc.stop(now + 0.5);
        lfo.stop(now + 0.5);
      } else if (type === 'boss') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.linearRampToValueAtTime(120, now + 0.35);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.36);
      }
    } catch (_) {}
  }

  function showToast(msg) {
    toastBanner.textContent = msg;
    toastBanner.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastBanner.classList.add('hidden');
    }, 2400);
  }

  // Fixed arena resolution (scaled visually via CSS object-fit: contain)
  function resizeCanvas() {
    width = WORLD_W;
    height = WORLD_H;
    if (canvas.width !== WORLD_W || canvas.height !== WORLD_H) {
      canvas.width = WORLD_W;
      canvas.height = WORLD_H;
      buildCityMap();
    }
    player.x = Math.min(Math.max(player.x, 40), width - 40);
    player.y = Math.min(Math.max(player.y, 40), height - 40);
  }
  window.addEventListener('resize', resizeCanvas);

  // Build Upgrade UI (filtered by active tab category)
  function renderUpgrades() {
    upgradeListEl.innerHTML = '';
    const list =
      activeTab === 'attack' || activeTab === 'defense' || activeTab === 'special'
        ? UPGRADES.filter(u => u.category === activeTab)
        : UPGRADES;
    list.forEach(upg => {
      const lvl = state.upgrades[upg.id] || 0;
      const isMax = lvl >= upg.maxLevel;
      const cost = getUpgradeCost(upg);
      const canAfford = !isMax && state.gold >= cost;

      const btn = document.createElement('button');
      btn.className = 'upgrade-card';
      btn.disabled = !canAfford;
      btn.dataset.id = upg.id;
      btn.innerHTML = `
        <div class="upg-info">
          <div class="upg-title-row">
            <span class="upg-icon">${upg.icon}</span>
            <span class="upg-name">${upg.name}</span>
            <span class="upg-lvl">Nv ${lvl}${isMax ? ' (MAX)' : ''}</span>
          </div>
          <div class="upg-desc">${upg.desc}</div>
        </div>
        <div class="upg-cost">${isMax ? 'MAX' : formatNum(cost) + ' ⚙'}</div>
      `;
      btn.addEventListener('click', () => buyUpgrade(upg.id));
      upgradeListEl.appendChild(btn);
    });
  }

  function getUpgradeCostAt(upg, lvl) {
    if (upg.fixedCosts) return upg.fixedCosts[lvl] ?? upg.fixedCosts[upg.fixedCosts.length - 1];
    const diff = getDiff();
    return Math.floor(upg.baseCost * diff.costMult * Math.pow(upg.costScale + 0.06, lvl));
  }

  function getMultiBuyInfo(upg) {
    const curLvl = state.upgrades[upg.id] || 0;
    const remaining = upg.maxLevel - curLvl;
    if (remaining <= 0) return { count: 0, totalCost: 0, isMax: true };

    if (buyMult === 'max') {
      let count = 0;
      let totalCost = 0;
      while (count < remaining) {
        const nextCost = getUpgradeCostAt(upg, curLvl + count);
        if (totalCost + nextCost > state.gold) break;
        totalCost += nextCost;
        count++;
      }
      if (count === 0) {
        return { count: 1, totalCost: getUpgradeCostAt(upg, curLvl), isMax: false };
      }
      return { count, totalCost, isMax: false };
    }

    const want = Math.min(buyMult, remaining);
    let totalCost = 0;
    for (let i = 0; i < want; i++) {
      totalCost += getUpgradeCostAt(upg, curLvl + i);
    }
    return { count: want, totalCost, isMax: false };
  }

  function updateUpgradeButtons() {
    const buttons = upgradeListEl.querySelectorAll('.upgrade-card');
    buttons.forEach(btn => {
      const id = btn.dataset.id;
      const upg = UPGRADES.find(u => u.id === id);
      const lvl = state.upgrades[id] || 0;
      const info = getMultiBuyInfo(upg);
      btn.disabled = info.isMax || state.gold < info.totalCost;
      btn.querySelector('.upg-lvl').textContent = `Nv ${lvl}${info.isMax ? ' (MAX)' : info.count > 1 ? ` (+${info.count})` : ''}`;
      btn.querySelector('.upg-cost').textContent = info.isMax ? 'MAX' : `${formatNum(info.totalCost)} ⚙`;
    });
  }

  function buyUpgrade(id) {
    const upg = UPGRADES.find(u => u.id === id);
    if (!upg) return;
    const info = getMultiBuyInfo(upg);
    if (info.isMax || info.count <= 0 || state.gold < info.totalCost) return;

    state.gold -= info.totalCost;
    state.upgrades[id] = (state.upgrades[id] || 0) + info.count;

    if (id === 'maxHp') {
      player.hp = Math.min(getStats().maxHp, player.hp + 35 * info.count);
    }

    spawnBurst(player.x, player.y, '#f0b429', 12);
    playSfx('upgrade');
    addFloatingText(player.x, player.y - 24, `${upg.icon} +${info.count}`, '#f0b429', 14);
    updateHUD();
    updateUpgradeButtons();
    saveState();
  }

  function formatNum(n) {
    if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
    return Math.floor(n).toString();
  }

  // Spawning Zombies
  function spawnZombie(isBoss = false, forcedType = null, spawnX = null, spawnY = null) {
    const margin = 35;
    let x = spawnX;
    let y = spawnY;
    if (x === null || y === null) {
      const side = Math.floor(Math.random() * 4);
      if (side === 0) {
        x = Math.random() * width;
        y = -margin;
      } else if (side === 1) {
        x = width + margin;
        y = Math.random() * height;
      } else if (side === 2) {
        x = Math.random() * width;
        y = height + margin;
      } else {
        x = -margin;
        y = Math.random() * height;
      }
    }

    const w = state.wave;
    const diff = getDiff();
    const hpScale = Math.pow(1.16, w - 1) * diff.hpMult;

    let type = forcedType || 'walker';
    let radius = 13;
    let speed = (50 + Math.min(55, w * 2.1)) * diff.spdMult;
    let hp = Math.round(28 * hpScale);
    let damage = Math.round((10 + w * 2.8) * diff.dmgMult);
    let color = '#4caf50';
    let goldVal = Math.round(4 + w * 1.2);
    let xpVal = Math.round(6 + w * 1.6);

    if (isBoss) {
      type = 'boss';
      const bossTier = Math.max(1, Math.floor(w / 5));

      // Wave 100 (and every 100th wave): Mirror Soldier Boss with the player's own stats!
      if (w >= 100 && w % 100 === 0) {
        const pStats = getStats();
        zombies.push({
          x,
          y,
          radius: 30,
          speed: Math.min(240, pStats.moveSpeed * 0.85),
          hp: Math.max(1500, Math.round(pStats.maxHp * 14)),
          maxHp: Math.max(1500, Math.round(pStats.maxHp * 14)),
          damage: Math.max(18, Math.round(pStats.damage * 0.35)),
          color: '#ff3b30',
          type: 'boss',
          bossVariant: 'soldier',
          bossName: `🎖️ SOLDADO ESPELHO (ONDA ${w})`,
          bossTier,
          mirrorMultishot: pStats.multishot,
          mirrorFireRate: Math.min(3.2, Math.max(1.0, pStats.fireRate * 0.55)),
          goldVal: Math.round(400 + w * 25),
          xpVal: Math.round(400 + w * 20),
          angle: 0,
          walkCycle: 0,
          hitFlash: 0,
          hitCooldown: 0,
          droneHitCooldown: 0,
          shootCooldown: 0.9,
          chargeCooldown: 4.5,
          chargeTime: 0,
          chargeAngle: 0,
          summonCooldown: 7.0,
        });
        return;
      }

      const bossVariants = [
        { id: 'butcher', name: '👹 CARNICEIRO', color: '#da3633', radius: 30 },
        { id: 'toxic', name: '☣️ RAINHA TÓXICA', color: '#3fb950', radius: 32 },
        { id: 'infernal', name: '💥 DEMOLIDOR INFERNAL', color: '#f0883e', radius: 34 },
        { id: 'tyrant', name: '👑 TIRANO ABISSAL', color: '#bc8cff', radius: 36 },
      ];
      const variant = bossVariants[(bossTier - 1) % bossVariants.length];
      const tierHpMult = 1 + (bossTier - 1) * 0.325;
      const tierDmgMult = 1 + (bossTier - 1) * 0.16;
      const tierSpdMult = 1 + (bossTier - 1) * 0.055;
      const bossDiffHp = state.difficulty === 'nightmare' ? 2.1 : state.difficulty === 'hard' ? 1.45 : 1.0;
      const bossDiffDmg = state.difficulty === 'nightmare' ? 1.55 : state.difficulty === 'hard' ? 1.25 : 1.0;

      radius = Math.min(44, variant.radius + Math.floor((bossTier - 1) / 4) * 3);
      speed = (46 + Math.min(34, w * 1.15)) * diff.spdMult * tierSpdMult;
      hp = Math.round(375 * hpScale * tierHpMult * bossDiffHp);
      damage = Math.round((26 + w * 4.8) * diff.dmgMult * tierDmgMult * bossDiffDmg);
      color = variant.color;
      goldVal = Math.round((50 + w * 16) * (1 + (bossTier - 1) * 0.25));
      xpVal = Math.round((55 + w * 14) * (1 + (bossTier - 1) * 0.2));

      zombies.push({
        x,
        y,
        radius,
        speed,
        hp,
        maxHp: hp,
        damage,
        color,
        type,
        bossVariant: variant.id,
        bossName: `${variant.name} (Nv.${bossTier})`,
        bossTier,
        goldVal,
        xpVal,
        angle: 0,
        walkCycle: Math.random() * Math.PI * 2,
        hitFlash: 0,
        hitCooldown: 0,
        droneHitCooldown: 0,
        shootCooldown: Math.max(1.8, 3.2 - bossTier * 0.15),
        chargeCooldown: Math.max(3.2, 5.2 - bossTier * 0.2),
        chargeTime: 0,
        chargeAngle: 0,
        summonCooldown: Math.max(4.8, 7.5 - bossTier * 0.25),
      });
      return;
    } else if (!forcedType) {
      const r = Math.random();
      if (w >= 100 && r < 0.24) {
        type = 'rogue';
      } else if (w >= 2 && r < 0.22) {
        type = 'runner';
      } else if (w >= 2 && r < 0.36) {
        type = 'spitter';
      } else if (w >= 3 && r < 0.48) {
        type = 'bomber';
      } else if (w >= 3 && r < 0.60) {
        type = 'tank';
      }
    }

    if (type === 'rogue') {
      radius = 14;
      speed = (78 + Math.min(55, w * 0.6)) * diff.spdMult;
      hp = Math.round(45 * hpScale);
      damage = Math.round((14 + w * 2.4) * diff.dmgMult);
      color = '#ff5252';
      goldVal = Math.round(14 + w * 2.5);
      xpVal = Math.round(18 + w * 2.8);
    } else if (type === 'runner') {
      radius = 10;
      speed = (92 + Math.min(65, w * 2.5)) * diff.spdMult;
      hp = Math.round(16 * hpScale);
      damage = Math.round((8 + w * 2.2) * diff.dmgMult);
      color = '#f0883e';
      goldVal = Math.round(5 + w * 1.3);
    } else if (type === 'spitter') {
      radius = 12;
      speed = (52 + Math.min(35, w * 1.4)) * diff.spdMult;
      hp = Math.round(22 * hpScale);
      damage = Math.round((9 + w * 2.4) * diff.dmgMult);
      color = '#7ee787';
      goldVal = Math.round(7 + w * 1.6);
      xpVal = Math.round(9 + w * 2);
    } else if (type === 'bomber') {
      radius = 15;
      speed = (68 + Math.min(45, w * 1.8)) * diff.spdMult;
      hp = Math.round(24 * hpScale);
      damage = Math.round((20 + w * 4.2) * diff.dmgMult);
      color = '#ff7b72';
      goldVal = Math.round(8 + w * 1.8);
      xpVal = Math.round(10 + w * 2.2);
    } else if (type === 'tank') {
      radius = 20;
      speed = (35 + Math.min(24, w * 1.0)) * diff.spdMult;
      hp = Math.round(85 * hpScale);
      damage = Math.round((16 + w * 3.6) * diff.dmgMult);
      color = '#a371f7';
      goldVal = Math.round(10 + w * 2.2);
      xpVal = Math.round(14 + w * 3);
    }

    zombies.push({
      x,
      y,
      radius,
      speed,
      hp,
      maxHp: hp,
      damage,
      color,
      type,
      goldVal,
      xpVal,
      angle: 0,
      walkCycle: Math.random() * Math.PI * 2,
      hitFlash: 0,
      hitCooldown: 0,
      droneHitCooldown: 0,
      shootCooldown: 1.4 + Math.random() * 1.2,
      chargeCooldown: 5.5,
      chargeTime: 0,
      chargeAngle: 0,
      summonCooldown: 7.5,
    });
  }

  // Particles & Floating Text
  function spawnBurst(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 120;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        radius: 2 + Math.random() * 3,
        color,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
      });
    }
  }

  function addFloatingText(x, y, text, color = '#ffffff', size = 13) {
    floatingTexts.push({
      x: x + (Math.random() - 0.5) * 14,
      y,
      text,
      color,
      size,
      life: 0.75,
      maxLife: 0.75,
    });
  }

  function gainXp(amount) {
    state.xp += amount;
    while (state.xp >= state.xpToNext) {
      state.xp -= state.xpToNext;
      state.level += 1;
      state.xpToNext = Math.floor(30 * Math.pow(1.28, state.level - 1));
      const stats = getStats();
      player.hp = Math.min(stats.maxHp, player.hp + stats.maxHp * 0.3);
      spawnBurst(player.x, player.y, '#bc8cff', 18);
      showToast(`⭐ NÍVEL ${state.level}! +Dano e +HP Máximo`);
    }
  }

  function triggerPlayerDeath(reasonText, cause = 'combat') {
    if (isDying) return;
    isDying = true;
    deathTimer = 1.15;
    pendingDeathReason = reasonText;

    // Record death stats immediately & save
    const ds = state.deathStats || { total: 0, combat: 0, infection: 0, bomber: 0, acid: 0, boss: 0, bestWave: 1 };
    ds.total += 1;
    ds[cause] = (ds[cause] || 0) + 1;
    ds.bestWave = Math.max(ds.bestWave || 1, state.wave);
    state.deathStats = ds;
    saveState();

    closeLootModal();
    playSfx('explosion');
    screenShake = 14;

    // Disintegration pixel/ash/ember burst!
    const colors = ['#58a6ff', '#3d4c3d', '#d8b493', '#f85149', '#f0b429', '#e6edf3'];
    for (let i = 0; i < 48; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 140;
      particles.push({
        x: player.x + (Math.random() - 0.5) * 18,
        y: player.y + (Math.random() - 0.5) * 18,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        radius: 2 + Math.random() * 3.5,
        color: colors[i % colors.length],
        life: 0.7 + Math.random() * 0.6,
        maxLife: 1.3,
      });
    }
    shockwaves.push({
      x: player.x,
      y: player.y,
      radius: 10,
      maxRadius: 95,
      life: 0.5,
      maxLife: 0.5,
      color: '#f85149',
    });
  }

  function finishDeathToStartScreen() {
    const keptEquipment = state.equipment || { weapon: null, helmet: null, vest: null, boots: null };
    const keptCures = state.cures || 0;
    const ds = state.deathStats || { total: 0, combat: 0, infection: 0, bomber: 0, acid: 0, boss: 0, bestWave: 1 };
    const keptUnlocked = state.unlockedDiffs || { normal: true, hard: false, nightmare: false };

    const keptDiff = state.difficulty;
    const keptMode = state.controlMode;
    const keptRecycle = state.autoRecycleTier || 0;
    const keptAutoCure = state.autoCureThreshold ?? 80;
    const keptAutoUpgrade = state.autoUpgrade || 'off';
    const keptMuted = !!state.muted;
    const keptSpeed = state.speedMult;

    state = createDefaultState();
    state.equipment = keptEquipment;
    state.cures = keptCures;
    state.deathStats = ds;
    state.unlockedDiffs = keptUnlocked;
    state.difficulty = keptDiff;
    state.controlMode = keptMode;
    state.autoRecycleTier = keptRecycle;
    state.autoCureThreshold = keptAutoCure;
    state.autoUpgrade = keptAutoUpgrade;
    state.muted = keptMuted;
    state.speedMult = keptSpeed;

    zombies = [];
    bullets = [];
    enemyBullets = [];
    drops = [];
    grenades = [];
    bossSpawnedInWave = false;
    isDying = false;
    player.hp = getStats().maxHp;
    player.infection = 0;
    player.grenadeCooldown = 0;
    player.x = width / 2;
    player.y = height / 2;
    renderUpgrades();
    renderGearBar();
    updateHUD();
    saveState();

    // Return to Start Screen
    gameStarted = false;
    gameoverOverlay.classList.add('hidden');
    startBadge.textContent = pendingDeathReason || '💀 ABATIDO';
    startTitle.textContent = 'ZUMBI IDLE';
    startSubtitle.textContent = 'Seu progresso de onda e upgrades foi zerado, mas seus equipamentos conquistados foram mantidos!';
    btnStartGame.textContent = '▶ TENTAR NOVAMENTE (ONDA 1)';
    updateStartGearSummary();
    startScreen.classList.remove('hidden');
  }

  function damagePlayer(amount, isBite = false, cause = 'combat') {
    const stats = getStats();
    const reduced = Math.max(1, amount * (1 - stats.armor / 100));
    player.hp -= reduced;
    player.hitFlash = 0.18;
    screenShake = Math.max(screenShake, 5);
    addFloatingText(player.x, player.y - 20, `-${Math.round(reduced)}`, '#f85149', 14);

    if (isBite) {
      const wasHealthy = player.infection <= 0;
      player.infection = Math.min(100, player.infection + 5);
      addFloatingText(player.x, player.y - 34, '☣ +5%', '#7ee787', 12);
      if (wasHealthy) {
        showToast('☣ VOCÊ FOI MORDIDO! A infecção começou — encontre uma 💉 Cura!');
      }
      if (player.infection >= 100) {
        triggerPlayerDeath(`☣ MORREU DE INFECÇÃO NA ONDA ${state.wave}`, 'infection');
        return true;
      }
    }

    if (player.hp <= 0) {
      triggerPlayerDeath(`💀 ABATIDO NA ONDA ${state.wave}`, cause);
      return true;
    }
    return false;
  }

  function killZombie(z, index) {
    zombies.splice(index, 1);
    state.kills += 1;
    state.waveKills += 1;

    const stats = getStats();
    if (stats.lifesteal > 0 && player.hp < stats.maxHp) {
      player.hp = Math.min(stats.maxHp, player.hp + stats.lifesteal);
    }

    spawnBurst(z.x, z.y, z.color, z.type === 'boss' ? 28 : 10);

    // Bomber explodes on death!
    if (z.type === 'bomber') {
      const blastR = 76;
      shockwaves.push({
        x: z.x,
        y: z.y,
        radius: 10,
        maxRadius: blastR,
        life: 0.28,
        maxLife: 0.28,
        color: '#ff7b72',
      });
      spawnBurst(z.x, z.y, '#f0883e', 18);
      playSfx('explosion');
      screenShake = Math.max(screenShake, 7);
      if (Math.hypot(player.x - z.x, player.y - z.y) <= blastR) {
        damagePlayer(z.damage, false, 'bomber');
      }
    }

    // Leave blood splatter decal on the asphalt
    if (decals.length > 65) decals.shift();
    decals.push({
      x: z.x,
      y: z.y,
      radius: z.radius * (0.7 + Math.random() * 0.5),
      color: z.type === 'boss' ? 'rgba(130, 18, 28, 0.55)' : 'rgba(95, 18, 22, 0.42)',
      life: 18,
      maxLife: 18,
    });

    // Clamp drop coordinates inside reachable arena bounds
    const clampX = v => Math.min(Math.max(v, 36), width - 36);
    const clampY = v => Math.min(Math.max(v, 36), height - 36);

    // Drop Gold & XP
    drops.push({
      x: clampX(z.x + (Math.random() - 0.5) * 14),
      y: clampY(z.y + (Math.random() - 0.5) * 14),
      type: 'gold',
      value: z.goldVal,
      radius: z.type === 'boss' ? 9 : 6,
      age: 0,
    });
    drops.push({
      x: clampX(z.x + (Math.random() - 0.5) * 14),
      y: clampY(z.y + (Math.random() - 0.5) * 14),
      type: 'xp',
      value: z.xpVal,
      radius: 5.5,
      age: 0,
    });

    // Chance to drop Protective Gear (rare)
    const gearChance = z.type === 'boss' ? 0.65 : z.type === 'tank' ? 0.04 : 0.008;
    if (Math.random() < gearChance) {
      const item = rollGearItem(z.type === 'boss');
      drops.push({
        x: clampX(z.x),
        y: clampY(z.y),
        type: 'gear',
        item,
        radius: 9,
      });
    }

    // Ultra-rare Injection Cure drop
    const cureChance = z.type === 'boss' ? 0.10 : z.type === 'tank' ? 0.004 : 0.0008;
    if (Math.random() < cureChance) {
      drops.push({
        x: clampX(z.x + 8),
        y: clampY(z.y - 8),
        type: 'cure',
        radius: 9,
      });
    }

    // Medkit drop (instant HP heal on pickup — rare)
    const medkitChance = z.type === 'boss' ? 0.35 : z.type === 'tank' ? 0.04 : 0.008;
    if (Math.random() < medkitChance) {
      drops.push({
        x: clampX(z.x - 8),
        y: clampY(z.y + 8),
        type: 'medkit',
        radius: 8,
      });
    }

    if (z.type === 'boss') {
      screenShake = 10;
      showToast(`🏆 CHEFE DA ONDA ${state.wave} DERROTADO!`);
    }

    // Advance wave
    if (state.waveKills >= state.waveTarget) {
      const bossAlive = zombies.some(zb => zb.type === 'boss');
      if (!bossAlive) {
        state.wave += 1;
        state.waveKills = 0;
        state.waveTarget = Math.floor(10 + state.wave * 3.5);
        bossSpawnedInWave = false;
        if (!state.unlockedDiffs) state.unlockedDiffs = { normal: true, hard: false, nightmare: false };
        if (state.wave > 25 && state.difficulty === 'normal' && !state.unlockedDiffs.hard) {
          state.unlockedDiffs.hard = true;
          updateDifficultyButtons();
          showToast('🔓 DIFICULDADE DIFÍCIL DESBLOQUEADA!');
        } else if (state.wave > 25 && state.difficulty === 'hard' && !state.unlockedDiffs.nightmare) {
          state.unlockedDiffs.nightmare = true;
          updateDifficultyButtons();
          showToast('🔓 DIFICULDADE PESADELO DESBLOQUEADA!');
        } else {
          showToast(`🌊 ONDA ${state.wave} INICIADA!`);
        }
        saveState();
      }
    }
  }

  // Autonomous AI Movement & Combat
  function updatePlayerAI(dt, stats) {
    // 1. Regeneration & Disease Progression
    if (player.hp < stats.maxHp) {
      player.hp = Math.min(stats.maxHp, player.hp + stats.regen * dt);
    }
    if (player.infection > 0) {
      player.infection = Math.min(100, player.infection + 0.18 * dt);
      if (
        state.autoCureThreshold > 0 &&
        player.infection >= state.autoCureThreshold &&
        (state.cures || 0) > 0 &&
        slotCure
      ) {
        slotCure.click();
      }
      if (player.infection >= 100) {
        triggerPlayerDeath(`☣ MORREU DE INFECÇÃO NA ONDA ${state.wave}`, 'infection');
        return;
      }
    }

    // 2. Find nearest zombie & calculate danger repulsion
    let nearest = null;
    let nearestDist = Infinity;
    let repelX = 0;
    let repelY = 0;
    let dangerCount = 0;

    for (const z of zombies) {
      const dx = player.x - z.x;
      const dy = player.y - z.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = z;
      }
      const safeDist = 140 + z.radius;
      if (dist < safeDist) {
        const weight = Math.pow((safeDist - dist) / safeDist, 1.6);
        repelX += (dx / dist) * weight;
        repelY += (dy / dist) * weight;
        dangerCount++;
      }
    }

    // Dodge incoming acid projectiles
    for (const eb of enemyBullets) {
      const dx = player.x - eb.x;
      const dy = player.y - eb.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < 105) {
        const weight = ((105 - dist) / 105) * 1.8;
        repelX += (dx / dist) * weight;
        repelY += (dy / dist) * weight;
        dangerCount++;
      }
    }

    // 3. Look for nearby loot if not in immediate danger
    let lootX = 0;
    let lootY = 0;
    let targetDrop = null;
    let bestDropDist = 260;
    for (const d of drops) {
      const dist = Math.hypot(d.x - player.x, d.y - player.y);
      if (dist < bestDropDist) {
        bestDropDist = dist;
        targetDrop = d;
      }
    }
    if (targetDrop) {
      const dx = targetDrop.x - player.x;
      const dy = targetDrop.y - player.y;
      const dist = Math.hypot(dx, dy) || 1;
      lootX = dx / dist;
      lootY = dy / dist;
    }

    // 4. Soft wall avoidance (keep near center when kiting)
    const pad = 75;
    let wallX = 0;
    let wallY = 0;
    if (player.x < pad) wallX += (pad - player.x) / pad;
    if (player.x > width - pad) wallX -= (player.x - (width - pad)) / pad;
    if (player.y < pad) wallY += (pad - player.y) / pad;
    if (player.y > height - pad) wallY -= (player.y - (height - pad)) / pad;

    // Gentle pull to center if very close to edge while dodging
    const centerPullX = (width / 2 - player.x) / (width / 2);
    const centerPullY = (height / 2 - player.y) / (height / 2);

    let moveX = 0;
    let moveY = 0;

    if (state.controlMode === 'manual') {
      if (keys['w'] || keys['arrowup']) moveY -= 1;
      if (keys['s'] || keys['arrowdown']) moveY += 1;
      if (keys['a'] || keys['arrowleft']) moveX -= 1;
      if (keys['d'] || keys['arrowright']) moveX += 1;
      if (moveX === 0 && moveY === 0 && (Math.abs(joyVec.x) > 0.08 || Math.abs(joyVec.y) > 0.08)) {
        moveX = joyVec.x;
        moveY = joyVec.y;
      } else if (moveX === 0 && moveY === 0 && touchTarget) {
        const tdx = touchTarget.x - player.x;
        const tdy = touchTarget.y - player.y;
        const tdist = Math.hypot(tdx, tdy);
        if (tdist > 10) {
          moveX = tdx / tdist;
          moveY = tdy / tdist;
        }
      }
      aiStateText.textContent = 'Modo Manual (Joystick / WASD)';
    } else if (dangerCount > 0) {
      moveX = repelX * 2.2 + wallX * 1.8 + centerPullX * 0.35 + lootX * 0.25;
      moveY = repelY * 2.2 + wallY * 1.8 + centerPullY * 0.35 + lootY * 0.25;
      aiStateText.textContent = `IA Autônoma: Esquivando (${dangerCount} ameaças)`;
    } else if (targetDrop) {
      moveX = lootX + wallX;
      moveY = lootY + wallY;
      aiStateText.textContent = 'IA Autônoma: Coletando sucata';
    } else if (nearest && nearestDist > 260) {
      // Approach slightly to engage
      moveX = (nearest.x - player.x) / nearestDist + wallX;
      moveY = (nearest.y - player.y) / nearestDist + wallY;
      aiStateText.textContent = 'IA Autônoma: Caçando zumbis';
    } else {
      player.wanderTimer -= dt;
      if (player.wanderTimer <= 0) {
        player.wanderAngle = Math.random() * Math.PI * 2;
        player.wanderTimer = 1.5 + Math.random() * 1.5;
      }
      moveX = Math.cos(player.wanderAngle) * 0.5 + wallX * 1.5;
      moveY = Math.sin(player.wanderAngle) * 0.5 + wallY * 1.5;
      aiStateText.textContent = 'IA Autônoma: Patrulhando arena';
    }

    const mag = Math.hypot(moveX, moveY);
    if (mag > 0.05) {
      const targetVx = (moveX / mag) * stats.moveSpeed;
      const targetVy = (moveY / mag) * stats.moveSpeed;
      player.vx += (targetVx - player.vx) * Math.min(1, dt * 8);
      player.vy += (targetVy - player.vy) * Math.min(1, dt * 8);
    } else {
      player.vx *= 0.85;
      player.vy *= 0.85;
    }

    player.x = Math.min(Math.max(player.x + player.vx * dt, 24), width - 24);
    player.y = Math.min(Math.max(player.y + player.vy * dt, 24), height - 24);
    const speedMag = Math.hypot(player.vx, player.vy);
    if (speedMag > 8) {
      player.walkCycle += dt * (speedMag * 0.08);
    }

    // 5. Auto-Aim & Auto-Shoot
    player.fireCooldown -= dt;
    if (nearest) {
      player.angle = Math.atan2(nearest.y - player.y, nearest.x - player.x);
      if (player.fireCooldown <= 0 && nearestDist < 520) {
        fireWeapon(stats);
        player.fireCooldown = 1 / stats.fireRate;
      }
    } else if (Math.hypot(player.vx, player.vy) > 10) {
      player.angle = Math.atan2(player.vy, player.vx);
    }

    // 6. Orbiting Drones (Melee slice + Auto-Shoot at 50% damage & 50% fire rate)
    if (stats.drones > 0) {
      player.droneAngle += dt * 3.4;
      player.droneFireCooldown -= dt;
      const shouldDroneShoot = player.droneFireCooldown <= 0 && nearest && nearestDist < 480;
      if (shouldDroneShoot) {
        player.droneFireCooldown = 1 / Math.max(0.25, stats.fireRate * 0.5);
      }
      const orbitR = 54;
      for (let i = 0; i < stats.drones; i++) {
        const ang = player.droneAngle + (i * Math.PI * 2) / stats.drones;
        const dx = player.x + Math.cos(ang) * orbitR;
        const dy = player.y + Math.sin(ang) * orbitR;

        if (shouldDroneShoot) {
          const aimAng = Math.atan2(nearest.y - dy, nearest.x - dx);
          const droneDmg = Math.max(1, Math.round(stats.damage * 0.5));
          bullets.push({
            x: dx,
            y: dy,
            vx: Math.cos(aimAng) * 480,
            vy: Math.sin(aimAng) * 480,
            damage: droneDmg,
            isCrit: false,
            piercing: false,
            radius: 3,
            life: 1.0,
          });
        }

        for (let j = zombies.length - 1; j >= 0; j--) {
          const z = zombies[j];
          if (!z) continue;
          if (z.droneHitCooldown <= 0 && Math.hypot(z.x - dx, z.y - dy) < z.radius + 9) {
            const dmg = Math.round(stats.damage * 0.75);
            z.hp -= dmg;
            z.hitFlash = 0.12;
            z.droneHitCooldown = 0.25;
            addFloatingText(z.x, z.y - z.radius, dmg, '#58a6ff', 12);
            if (z.hp <= 0) killZombie(z, j);
          }
        }
      }
    }

    // 7. Shockwave Nova
    if (stats.novaLevel > 0) {
      player.novaCooldown -= dt;
      const cooldownTime = Math.max(2.2, 6.0 - stats.novaLevel * 0.35);
      if (player.novaCooldown <= 0 && nearest && nearestDist < 140) {
        player.novaCooldown = cooldownTime;
        const novaRadius = 115 + stats.novaLevel * 14;
        const novaDmg = Math.round(stats.damage * (1.2 + stats.novaLevel * 0.35));
        shockwaves.push({
          x: player.x,
          y: player.y,
          radius: 15,
          maxRadius: novaRadius,
          life: 0.35,
          maxLife: 0.35,
        });
        for (let j = zombies.length - 1; j >= 0; j--) {
          const z = zombies[j];
          if (!z) continue;
          const dist = Math.hypot(z.x - player.x, z.y - player.y) || 1;
          if (dist <= novaRadius) {
            z.hp -= novaDmg;
            z.hitFlash = 0.15;
            // Knockback
            const push = z.type === 'boss' ? 18 : 65;
            z.x += ((z.x - player.x) / dist) * push;
            z.y += ((z.y - player.y) / dist) * push;
            addFloatingText(z.x, z.y - z.radius, novaDmg, '#79c0ff', 14);
            if (z.hp <= 0) killZombie(z, j);
          }
        }
      }
    }

    if (player.hitFlash > 0) player.hitFlash -= dt;
    if (player.muzzleFlash > 0) player.muzzleFlash -= dt;
    if (player.grenadeCooldown > 0) player.grenadeCooldown = Math.max(0, player.grenadeCooldown - dt);
  }

  function useGrenadeSpecial() {
    if (!gameStarted || state.paused || player.grenadeCooldown > 0) return;
    player.grenadeCooldown = 60; // 1 minute cooldown

    // Throw the goat to the opposite side of the map (far from the player!)
    const tx = player.x < width / 2 ? width - 140 : 140;
    const ty = player.y < height / 2 ? height - 130 : 130;

    grenades.push({
      startX: player.x,
      startY: player.y,
      targetX: tx,
      targetY: ty,
      t: 0,
      duration: 0.55,
    });
    playSfx('goat');
    addFloatingText(player.x, player.y - 26, '🐐 BEEEEEE!', '#f0b429', 15);
    updateHUD();
  }

  function fireWeapon(stats) {
    const count = stats.multishot;
    const spread = 0.14;
    const startAngle = player.angle - ((count - 1) * spread) / 2;
    player.muzzleFlash = 0.06;

    for (let i = 0; i < count; i++) {
      const ang = startAngle + i * spread;
      const isCrit = Math.random() < stats.critChance;
      const isPiercing = Math.random() < stats.pierceChance;
      if (i === 0) playSfx(isPiercing ? 'pierce' : 'shoot');
      const dmg = Math.round(stats.damage * (isCrit ? stats.critMult : 1) * (isPiercing ? 1.5 : 1));
      const spd = isPiercing ? 720 : 520;
      bullets.push({
        x: player.x + Math.cos(ang) * 18,
        y: player.y + Math.sin(ang) * 18,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        damage: dmg,
        isCrit,
        piercing: isPiercing,
        hitSet: isPiercing ? new Set() : null,
        radius: isPiercing ? 6 : isCrit ? 4.5 : 3.5,
        life: isPiercing ? 1.6 : 1.2,
      });
    }
  }

  // Main Update
  function update(dt) {
    const stats = getStats();

    // Spawn logic
    const isBossWave = state.wave % 5 === 0;
    if (isBossWave && !bossSpawnedInWave && state.waveKills >= Math.floor(state.waveTarget * 0.5)) {
      bossSpawnedInWave = true;
      spawnZombie(true);
      playSfx('boss');
      showToast(`⚠ CHEFE APARECEU NA ONDA ${state.wave}!`);
    }

    spawnTimer -= dt;
    const diff = getDiff();
    const maxZombies = Math.min(75, Math.floor((12 + state.wave * 3.5) * diff.spawnMult));
    if (spawnTimer <= 0 && zombies.length < maxZombies) {
      spawnZombie(false);
      spawnTimer = Math.max(0.2, (1.15 - state.wave * 0.05) / diff.spawnMult);
    }

    updatePlayerAI(dt, stats);

    // Update Bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;

      if (b.life <= 0 || b.x < -20 || b.x > width + 20 || b.y < -20 || b.y > height + 20) {
        bullets.splice(i, 1);
        continue;
      }

      for (let j = zombies.length - 1; j >= 0; j--) {
        const z = zombies[j];
        if (!z) continue;
        if (b.piercing && b.hitSet.has(z)) continue;
        if (Math.hypot(b.x - z.x, b.y - z.y) < z.radius + b.radius) {
          z.hp -= b.damage;
          z.hitFlash = 0.1;
          spawnBurst(
            b.x,
            b.y,
            b.piercing ? '#ff2e93' : b.isCrit ? '#f0b429' : '#ff7b72',
            b.piercing ? 6 : 3
          );
          addFloatingText(
            z.x,
            z.y - z.radius,
            b.piercing ? `${b.damage}` : b.isCrit ? `${b.damage}!` : `${b.damage}`,
            b.piercing ? '#ff2e93' : b.isCrit ? '#f0b429' : '#ffffff',
            b.piercing ? 16 : b.isCrit ? 15 : 12
          );
          if (z.hp <= 0) killZombie(z, j);
          if (b.piercing) {
            b.hitSet.add(z);
          } else {
            bullets.splice(i, 1);
            break;
          }
        }
      }
    }

    // Update Zombies (chase active Goat decoy if alive, otherwise chase player!)
    for (let i = zombies.length - 1; i >= 0; i--) {
      const z = zombies[i];
      if (!z) continue;
      const targetX = activeGoat ? activeGoat.x : player.x;
      const targetY = activeGoat ? activeGoat.y : player.y;
      const dx = targetX - z.x;
      const dy = targetY - z.y;
      const dist = Math.hypot(dx, dy) || 1;
      const distToPlayer = Math.hypot(player.x - z.x, player.y - z.y) || 1;

      let curSpeed = z.speed;

      // Rogue Survivor (Wave 100+): keeps tactical range and fires rifle bullets!
      if (z.type === 'rogue') {
        z.shootCooldown -= dt;
        if (dist < 260) curSpeed = z.speed * 0.2;
        if (z.shootCooldown <= 0 && dist < 460) {
          z.shootCooldown = 1.45;
          const ang = Math.atan2(dy, dx);
          enemyBullets.push({
            x: z.x + Math.cos(ang) * 16,
            y: z.y + Math.sin(ang) * 16,
            vx: Math.cos(ang) * 340,
            vy: Math.sin(ang) * 340,
            damage: z.damage,
            radius: 4.5,
            color: '#ff5252',
            life: 2.0,
          });
        }
      }

      // Spitter keeps mid-range and shoots acid
      if (z.type === 'spitter') {
        z.shootCooldown -= dt;
        if (dist < 210) curSpeed = z.speed * 0.15;
        if (z.shootCooldown <= 0 && dist < 380) {
          z.shootCooldown = 2.4;
          const ang = Math.atan2(dy, dx);
          enemyBullets.push({
            x: z.x + Math.cos(ang) * 14,
            y: z.y + Math.sin(ang) * 14,
            vx: Math.cos(ang) * 235,
            vy: Math.sin(ang) * 235,
            damage: z.damage,
            radius: 5.5,
            life: 2.2,
          });
        }
      }

      // Boss special abilities per variant (scales harder every boss wave!)
      if (z.type === 'boss') {
        z.chargeCooldown -= dt;
        z.summonCooldown -= dt;
        z.shootCooldown -= dt;

        if (z.chargeTime > 0) {
          z.chargeTime -= dt;
          z.x += Math.cos(z.chargeAngle) * z.speed * 3.1 * dt;
          z.y += Math.sin(z.chargeAngle) * z.speed * 3.1 * dt;
          z.angle = z.chargeAngle;
          z.walkCycle += dt * 14;
        } else {
          // Variant-specific ranged / AOE attacks
          if (z.bossVariant === 'soldier' && z.shootCooldown <= 0 && dist < 520) {
            z.shootCooldown = 1 / (z.mirrorFireRate || 1.5);
            const baseAng = Math.atan2(dy, dx);
            const count = z.mirrorMultishot || 1;
            const spread = 0.14;
            const startAng = baseAng - ((count - 1) * spread) / 2;
            for (let k = 0; k < count; k++) {
              const ang = startAng + k * spread;
              enemyBullets.push({
                x: z.x + Math.cos(ang) * z.radius,
                y: z.y + Math.sin(ang) * z.radius,
                vx: Math.cos(ang) * 360,
                vy: Math.sin(ang) * 360,
                damage: z.damage,
                radius: 5,
                color: '#ff5252',
                life: 2.2,
              });
            }
          } else if (z.bossVariant === 'toxic' && z.shootCooldown <= 0 && dist < 440) {
            z.shootCooldown = Math.max(1.8, 3.0 - (z.bossTier || 1) * 0.12);
            const baseAng = Math.atan2(dy, dx);
            for (let k = -2; k <= 2; k++) {
              const ang = baseAng + k * 0.2;
              enemyBullets.push({
                x: z.x + Math.cos(ang) * z.radius,
                y: z.y + Math.sin(ang) * z.radius,
                vx: Math.cos(ang) * 255,
                vy: Math.sin(ang) * 255,
                damage: Math.round(z.damage * 0.7),
                radius: 6,
                life: 2.3,
              });
            }
            addFloatingText(z.x, z.y - z.radius - 10, '🧪 RAJADA ÁCIDA!', '#7ee787', 13);
          } else if (z.bossVariant === 'tyrant' && z.shootCooldown <= 0 && dist < 480) {
            z.shootCooldown = Math.max(2.2, 3.5 - (z.bossTier || 1) * 0.12);
            for (let k = 0; k < 8; k++) {
              const ang = (k * Math.PI * 2) / 8 + worldTime;
              enemyBullets.push({
                x: z.x + Math.cos(ang) * z.radius,
                y: z.y + Math.sin(ang) * z.radius,
                vx: Math.cos(ang) * 240,
                vy: Math.sin(ang) * 240,
                damage: Math.round(z.damage * 0.75),
                radius: 6.5,
                life: 2.5,
              });
            }
            addFloatingText(z.x, z.y - z.radius - 10, '👑 ANEL ABISSAL!', '#bc8cff', 14);
          } else if (z.bossVariant === 'infernal' && z.shootCooldown <= 0 && dist < 240) {
            z.shootCooldown = Math.max(2.6, 4.0 - (z.bossTier || 1) * 0.15);
            const blastR = 135;
            shockwaves.push({
              x: z.x,
              y: z.y,
              radius: z.radius,
              maxRadius: blastR,
              life: 0.35,
              maxLife: 0.35,
              color: '#f0883e',
            });
            playSfx('explosion');
            screenShake = Math.max(screenShake, 8);
            addFloatingText(z.x, z.y - z.radius - 10, '💥 ONDA INFERNAL!', '#f0883e', 14);
            if (dist <= blastR) {
              if (damagePlayer(Math.round(z.damage * 0.85), false, 'boss')) break;
            }
          }

          // Charge (Butcher, Infernal, Tyrant)
          if (z.bossVariant !== 'toxic' && z.chargeCooldown <= 0 && dist < 360) {
            z.chargeCooldown = Math.max(3.2, 5.4 - (z.bossTier || 1) * 0.2);
            z.chargeTime = 0.65;
            z.chargeAngle = Math.atan2(dy, dx);
            addFloatingText(z.x, z.y - z.radius - 10, '⚡ INVESTIDA!', '#ff7b72', 14);
          }

          // Summon minions (type matches boss!)
          if (z.summonCooldown <= 0 && zombies.length < 68) {
            z.summonCooldown = Math.max(4.8, 7.8 - (z.bossTier || 1) * 0.25);
            const minionType =
              z.bossVariant === 'soldier'
                ? 'rogue'
                : z.bossVariant === 'toxic'
                  ? 'spitter'
                  : z.bossVariant === 'infernal'
                    ? 'bomber'
                    : 'runner';
            const count = Math.min(4, 2 + Math.floor((z.bossTier || 1) / 3));
            for (let s = 0; s < count; s++) {
              const ang = Math.random() * Math.PI * 2;
              spawnZombie(false, minionType, z.x + Math.cos(ang) * 48, z.y + Math.sin(ang) * 48);
            }
            addFloatingText(z.x, z.y - z.radius - 10, '🧟 INVOCAÇÃO!', '#bc8cff', 13);
          }

          z.x += (dx / dist) * curSpeed * dt;
          z.y += (dy / dist) * curSpeed * dt;
          z.angle = Math.atan2(dy, dx);
          z.walkCycle += dt * (curSpeed * 0.11);
        }
      } else {
        z.x += (dx / dist) * curSpeed * dt;
        z.y += (dy / dist) * curSpeed * dt;
        z.angle = Math.atan2(dy, dx);
        z.walkCycle += dt * (curSpeed * 0.11);
      }

      if (z.hitFlash > 0) z.hitFlash -= dt;
      if (z.hitCooldown > 0) z.hitCooldown -= dt;
      if (z.droneHitCooldown > 0) z.droneHitCooldown -= dt;

      // Soft separation between zombies
      for (let j = i - 1; j >= 0; j--) {
        const other = zombies[j];
        const ox = z.x - other.x;
        const oy = z.y - other.y;
        const od = Math.hypot(ox, oy) || 1;
        const minDist = z.radius + other.radius;
        if (od < minDist) {
          const push = (minDist - od) * 0.5;
          z.x += (ox / od) * push;
          z.y += (oy / od) * push;
          other.x -= (ox / od) * push;
          other.y -= (oy / od) * push;
        }
      }

      // Damage player on contact
      if (distToPlayer < z.radius + player.radius && z.hitCooldown <= 0) {
        if (z.type === 'bomber') {
          killZombie(z, i);
          if (zombies.length === 0) break;
          continue;
        }
        z.hitCooldown = 0.65;
        if (damagePlayer(z.damage, true, z.type === 'boss' ? 'boss' : 'combat')) break;
      }
    }

    // Update Enemy Acid Bullets
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
      const eb = enemyBullets[i];
      eb.x += eb.vx * dt;
      eb.y += eb.vy * dt;
      eb.life -= dt;
      if (eb.life <= 0 || eb.x < -20 || eb.x > width + 20 || eb.y < -20 || eb.y > height + 20) {
        enemyBullets.splice(i, 1);
        continue;
      }
      if (Math.hypot(eb.x - player.x, eb.y - player.y) < player.radius + eb.radius) {
        spawnBurst(eb.x, eb.y, '#7ee787', 5);
        enemyBullets.splice(i, 1);
        if (damagePlayer(eb.damage, false, 'acid')) break;
      }
    }

    // Update Drops (Magnet only when close)
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      const dx = player.x - d.x;
      const dy = player.y - d.y;
      const dist = Math.hypot(dx, dy) || 1;

      if (d.type !== 'gear' && d.type !== 'cure' && d.type !== 'medkit' && dist < stats.magnetRadius) {
        const pull = 380 * dt;
        d.x += (dx / dist) * pull;
        d.y += (dy / dist) * pull;
      }

      if (dist < player.radius + d.radius + 6) {
        if (d.type === 'gold') {
          state.gold += d.value;
          addFloatingText(player.x, player.y - 26, `+${d.value}⚙`, '#f0b429', 11);
          drops.splice(i, 1);
        } else if (d.type === 'xp') {
          gainXp(d.value);
          drops.splice(i, 1);
        } else if (d.type === 'medkit') {
          const heal = Math.round(stats.maxHp * 0.35);
          player.hp = Math.min(stats.maxHp, player.hp + heal);
          spawnBurst(player.x, player.y, '#3fb950', 12);
          playSfx('cure');
          addFloatingText(player.x, player.y - 28, `✚ +${heal} HP`, '#3fb950', 14);
          drops.splice(i, 1);
        } else if (d.type === 'medkit') {
        ctx.fillStyle = 'rgba(63, 185, 80, 0.28)';
        ctx.beginPath();
        ctx.arc(0, 0, d.radius + 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#3fb950';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-8, -7, 16, 14, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#da3633';
        ctx.fillRect(-5, -1.8, 10, 3.6);
        ctx.fillRect(-1.8, -5, 3.6, 10);
      } else if (d.type === 'cure') {
          state.cures = (state.cures || 0) + 1;
          spawnBurst(player.x, player.y, '#00e5ff', 14);
          showToast('💉 Injeção de Cura coletada! Clique no slot 💉 para usar.');
          renderGearBar();
          saveState();
          drops.splice(i, 1);
        } else if (d.type === 'gear') {
          if (!state.equipment) state.equipment = { weapon: null, helmet: null, vest: null, boots: null };
          if (!state.equipment[d.item.slot]) {
            state.equipment[d.item.slot] = d.item;
            const stats = getStats();
            player.hp = Math.min(stats.maxHp, player.hp + (d.item.hp || 0));
            spawnBurst(player.x, player.y, d.item.color, 14);
            showToast(`${d.item.icon} ${d.item.name} equipado automaticamente!`);
            renderGearBar();
            updateHUD();
            saveState();
            drops.splice(i, 1);
          } else if (state.autoRecycleTier > 0 && (d.item.rarityTier || 1) <= state.autoRecycleTier) {
            const scrap = getRecycleValue(d.item);
            state.gold += scrap;
            addFloatingText(player.x, player.y - 26, `♻ +${scrap}⚙`, d.item.color, 12);
            drops.splice(i, 1);
          } else if (!pendingGear) {
            openLootModal(d.item);
            drops.splice(i, 1);
          }
        }
      }
    }

    // Update Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.92;
      p.vy *= 0.92;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Update Thrown Decoy Goats (landing spawns live Goat for 10s)
    for (let i = grenades.length - 1; i >= 0; i--) {
      const gr = grenades[i];
      gr.t += dt / gr.duration;
      if (gr.t >= 1) {
        grenades.splice(i, 1);
        activeGoat = {
          x: gr.targetX,
          y: gr.targetY,
          life: 10.0,
          bleatTimer: 3.2,
          hopPhase: 0,
        };
        shockwaves.push({
          x: activeGoat.x,
          y: activeGoat.y,
          radius: 14,
          maxRadius: 160,
          life: 0.4,
          maxLife: 0.4,
          color: '#f0b429',
        });
        playSfx('goat');
        addFloatingText(activeGoat.x, activeGoat.y - 24, '🐐 Beeeee!', '#f0b429', 15);
      }
    }

    // Update Live Decoy Goat (always runs away from the player!)
    if (activeGoat) {
      activeGoat.life -= dt;
      activeGoat.bleatTimer -= dt;
      activeGoat.hopPhase += dt * 14;

      const awayX = activeGoat.x - player.x;
      const awayY = activeGoat.y - player.y;
      const awayDist = Math.hypot(awayX, awayY) || 1;
      const pad = 70;
      let gx = awayX / awayDist;
      let gy = awayY / awayDist;
      if (activeGoat.x < pad) gx += 1.5;
      if (activeGoat.x > width - pad) gx -= 1.5;
      if (activeGoat.y < pad) gy += 1.5;
      if (activeGoat.y > height - pad) gy -= 1.5;
      const gmag = Math.hypot(gx, gy) || 1;
      const goatSpeed = 125;
      activeGoat.x = Math.min(Math.max(activeGoat.x + (gx / gmag) * goatSpeed * dt, 34), width - 34);
      activeGoat.y = Math.min(Math.max(activeGoat.y + (gy / gmag) * goatSpeed * dt, 34), height - 34);

      if (activeGoat.bleatTimer <= 0) {
        activeGoat.bleatTimer = 3.2;
        playSfx('goat');
        addFloatingText(activeGoat.x, activeGoat.y - 22, '🐐 Beeeee!', '#f0b429', 13);
      }

      if (activeGoat.life <= 0) {
        spawnBurst(activeGoat.x, activeGoat.y, '#e6edf3', 14);
        activeGoat = null;
      }
    }

    // Update Shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.life -= dt;
      const progress = 1 - s.life / s.maxLife;
      s.radius = 15 + (s.maxRadius - 15) * progress;
      if (s.life <= 0) shockwaves.splice(i, 1);
    }

    // Update Floating Texts
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y -= 28 * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    // Update Decals
    for (let i = decals.length - 1; i >= 0; i--) {
      decals[i].life -= dt;
      if (decals[i].life <= 0) decals.splice(i, 1);
    }

    // Update Ash Motes
    worldTime += dt;
    for (const m of ashMotes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.x > width + 5) m.x = -5;
      if (m.y > height + 5) m.y = -5;
    }

    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 25);
  }

  // --- Pixel Art Sprite Loader ---
  const SPRITE_FILES = {
    survivor: 'sprites/survivor.png',
    walker: 'sprites/zombie_walker.png',
    runner: 'sprites/zombie_runner.png',
    tank: 'sprites/zombie_tank.png',
    spitter: 'sprites/zombie_spitter.png',
    bomber: 'sprites/zombie_bomber.png',
    boss_butcher: 'sprites/boss_butcher.png',
    boss_toxic: 'sprites/boss_toxic.png',
    boss_infernal: 'sprites/boss_infernal.png',
    boss_tyrant: 'sprites/boss_tyrant.png',
  };
  const SPRITES = {};
  for (const [key, src] of Object.entries(SPRITE_FILES)) {
    const img = new Image();
    img.src = src;
    SPRITES[key] = img;
  }

  function isSpriteReady(key) {
    const img = SPRITES[key];
    return img && img.complete && img.naturalWidth > 0;
  }

  // --- Sprite Renderers ---
  function drawSurvivorSprite(p, stats) {
    ctx.save();
    ctx.translate(p.x, p.y);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(2, 8, p.radius * 1.0, p.radius * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();

    const bob = Math.sin(p.walkCycle) * 0.08;
    ctx.rotate(p.angle + bob);

    if (isSpriteReady('survivor')) {
      const sz = p.radius * 3.1;
      ctx.imageSmoothingEnabled = false;
      if (p.hitFlash > 0) ctx.filter = 'brightness(2.2) saturate(2) hue-rotate(-30deg)';
      ctx.drawImage(SPRITES.survivor, -sz / 2, -sz / 2, sz, sz);
      ctx.filter = 'none';

      // Muzzle flash cone
      if (p.muzzleFlash > 0) {
        ctx.fillStyle = '#ffdf6b';
        ctx.beginPath();
        ctx.moveTo(sz * 0.45, 2);
        ctx.lineTo(sz * 0.72, -5);
        ctx.lineTo(sz * 0.65, 2);
        ctx.lineTo(sz * 0.72, 9);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    const step = Math.sin(p.walkCycle) * 4.5;

    // Animated Boots / Legs
    ctx.fillStyle = '#1c2128';
    ctx.beginPath();
    ctx.roundRect(-6 + step, -11, 9, 5, 2);
    ctx.roundRect(-6 - step, 6, 9, 5, 2);
    ctx.fill();

    // Tactical Backpack
    ctx.fillStyle = '#4a3d2d';
    ctx.strokeStyle = '#161b22';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-15, -9, 8, 18, 3);
    ctx.fill();
    ctx.stroke();

    // Shoulders / Tactical Jacket
    ctx.fillStyle = p.hitFlash > 0 ? '#f85149' : '#2f5f8f';
    ctx.beginPath();
    ctx.roundRect(-9, -13, 15, 26, 6);
    ctx.fill();
    ctx.stroke();

    // Tactical Vest Straps
    ctx.fillStyle = '#1f2933';
    ctx.fillRect(-5, -10, 7, 20);

    // Arms gripping weapon
    ctx.fillStyle = p.hitFlash > 0 ? '#ff7b72' : '#d8b493';
    ctx.beginPath();
    ctx.arc(8, 7, 4, 0, Math.PI * 2);
    ctx.arc(12, -2, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Rifle / Shotgun (visually beefier with multishot/damage)
    const heavyGun = stats.multishot >= 3 || stats.damage >= 36;
    ctx.fillStyle = '#30363d';
    ctx.fillRect(4, -2, heavyGun ? 22 : 19, heavyGun ? 6 : 4.5);
    ctx.fillStyle = '#6e7681';
    ctx.fillRect(10, -1, heavyGun ? 15 : 12, 2);

    // Muzzle flash cone
    if (p.muzzleFlash > 0) {
      ctx.fillStyle = '#ffdf6b';
      ctx.beginPath();
      ctx.moveTo(heavyGun ? 26 : 23, 0.5);
      ctx.lineTo(heavyGun ? 39 : 34, -6);
      ctx.lineTo(heavyGun ? 36 : 31, 0.5);
      ctx.lineTo(heavyGun ? 39 : 34, 7);
      ctx.closePath();
      ctx.fill();
    }

    // Head + Tactical Helmet
    ctx.fillStyle = '#d8b493';
    ctx.beginPath();
    ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
    ctx.fill();

    // Helmet dome
    ctx.fillStyle = p.hitFlash > 0 ? '#f85149' : '#3d4c3d';
    ctx.beginPath();
    ctx.arc(-1, 0, 8.8, Math.PI * 0.45, Math.PI * 1.55);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#161b22';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Tactical Goggles / Visor
    ctx.fillStyle = '#58a6ff';
    ctx.fillRect(4, -5.5, 4, 11);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(5, -4, 1.5, 4);

    ctx.restore();
  }

  function drawBossSprite(z) {
    ctx.save();
    ctx.translate(z.x, z.y);

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.beginPath();
    ctx.ellipse(3, z.radius * 0.42, z.radius * 1.05, z.radius * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();

    const sway = Math.sin(z.walkCycle) * 0.1;
    ctx.rotate(z.angle + sway);

    const r = z.radius;
    const isHit = z.hitFlash > 0;
    const v = z.bossVariant || 'butcher';
    const pulse = 0.5 + 0.5 * Math.sin(worldTime * 6);

    // Outer Aura
    ctx.beginPath();
    ctx.arc(0, 0, r * (1.28 + pulse * 0.1), 0, Math.PI * 2);
    ctx.fillStyle =
      z.chargeTime > 0
        ? 'rgba(255, 60, 40, 0.4)'
        : v === 'toxic'
          ? 'rgba(63, 185, 80, 0.22)'
          : v === 'infernal'
            ? 'rgba(240, 136, 62, 0.25)'
            : v === 'tyrant'
              ? 'rgba(188, 140, 255, 0.26)'
              : 'rgba(218, 54, 51, 0.22)';
    ctx.fill();

    const bossSpriteKey = v === 'soldier' ? 'survivor' : `boss_${v}`;
    if (isSpriteReady(bossSpriteKey)) {
      const sz = r * 2.85;
      ctx.imageSmoothingEnabled = false;
      if (isHit) ctx.filter = 'brightness(2.8)';
      else if (v === 'soldier') ctx.filter = 'hue-rotate(150deg) saturate(1.8) contrast(1.15)';
      ctx.drawImage(SPRITES[bossSpriteKey], -sz / 2, -sz / 2, sz, sz);
      ctx.filter = 'none';
      ctx.restore();
      return;
    }

    ctx.strokeStyle = '#0d1117';
    ctx.lineWidth = 2;

    if (v === 'toxic') {
      // RAINHA TÓXICA: 4 tentáculos + sacos ácidos pulsantes + corpo orgânico
      ctx.strokeStyle = isHit ? '#fff' : '#2ea043';
      ctx.lineWidth = 5;
      for (let t = 0; t < 4; t++) {
        const side = t < 2 ? -1 : 1;
        const offset = (t % 2 === 0 ? -0.35 : 0.35) + Math.sin(worldTime * 5 + t) * 0.18;
        ctx.beginPath();
        ctx.moveTo(0, side * r * 0.5);
        ctx.quadraticCurveTo(r * 0.5, side * r * (1.2 + offset * 0.4), r * 1.2, side * r * (0.75 + offset * 0.3));
        ctx.stroke();
      }
      // Organic abdomen
      ctx.fillStyle = isHit ? '#ffffff' : '#1b4728';
      ctx.strokeStyle = '#0d1117';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-r * 0.2, 0, r * 0.95, r * 0.82, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glowing acid sacs on back
      if (!isHit) {
        ctx.fillStyle = '#7ee787';
        ctx.beginPath();
        ctx.arc(-r * 0.45, -r * 0.35, r * (0.24 + pulse * 0.05), 0, Math.PI * 2);
        ctx.arc(-r * 0.45, r * 0.35, r * (0.24 + pulse * 0.05), 0, Math.PI * 2);
        ctx.fill();
      }
      // Head
      ctx.fillStyle = isHit ? '#ffffff' : '#3fb950';
      ctx.beginPath();
      ctx.arc(r * 0.35, 0, r * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 3 Acid Eyes
      if (!isHit) {
        ctx.fillStyle = '#d2ff00';
        ctx.beginPath();
        ctx.arc(r * 0.62, -r * 0.18, 3.2, 0, Math.PI * 2);
        ctx.arc(r * 0.62, r * 0.18, 3.2, 0, Math.PI * 2);
        ctx.arc(r * 0.72, 0, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (v === 'infernal') {
      // DEMOLIDOR INFERNAL: Chassi hexagonal blindado + núcleo de magma + braços-canhão
      ctx.fillStyle = isHit ? '#ffffff' : '#3d241c';
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3;
        const px = Math.cos(ang) * r * 0.95;
        const py = Math.sin(ang) * r * 0.95;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Heavy Molten Arms
      ctx.fillStyle = isHit ? '#ffffff' : '#6e2c1a';
      ctx.beginPath();
      ctx.roundRect(r * 0.1, -r * 1.08, r * 0.95, r * 0.44, 5);
      ctx.roundRect(r * 0.1, r * 0.64, r * 0.95, r * 0.44, 5);
      ctx.fill();
      ctx.stroke();
      // Magma core
      if (!isHit) {
        ctx.fillStyle = '#ffdf6b';
        ctx.beginPath();
        ctx.arc(-r * 0.15, 0, r * (0.34 + pulse * 0.08), 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f0883e';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      // Armored Helmet Head
      ctx.fillStyle = isHit ? '#ffffff' : '#261714';
      ctx.strokeStyle = '#0d1117';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r * 0.28, 0, r * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (!isHit) {
        ctx.fillStyle = '#ff9800';
        ctx.fillRect(r * 0.46, -r * 0.24, 6, r * 0.48);
      }
    } else if (v === 'tyrant') {
      // TIRANO ABISSAL: Anel rúnico giratório + garras longas + chifres reais
      ctx.save();
      ctx.rotate(worldTime * 2);
      ctx.strokeStyle = 'rgba(188, 140, 255, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Long Abyssal Claws
      ctx.fillStyle = isHit ? '#ffffff' : '#4a286e';
      ctx.beginPath();
      ctx.roundRect(r * 0.1, -r * 1.1, r * 1.15, r * 0.38, 6);
      ctx.roundRect(r * 0.1, r * 0.72, r * 1.15, r * 0.38, 6);
      ctx.fill();
      ctx.stroke();
      // Cape / Torso
      ctx.fillStyle = isHit ? '#ffffff' : '#241438';
      ctx.beginPath();
      ctx.roundRect(-r * 0.9, -r * 0.92, r * 1.35, r * 1.84, r * 0.45);
      ctx.fill();
      ctx.stroke();
      // Horns
      ctx.fillStyle = isHit ? '#ffffff' : '#d2a8ff';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.5);
      ctx.lineTo(-r * 0.35, -r * 1.25);
      ctx.lineTo(r * 0.35, -r * 0.65);
      ctx.moveTo(0, r * 0.5);
      ctx.lineTo(-r * 0.35, r * 1.25);
      ctx.lineTo(r * 0.35, r * 0.65);
      ctx.fill();
      // Head
      ctx.fillStyle = isHit ? '#ffffff' : '#6e40c9';
      ctx.beginPath();
      ctx.arc(r * 0.2, 0, r * 0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (!isHit) {
        ctx.fillStyle = '#ff2e93';
        ctx.beginPath();
        ctx.arc(r * 0.5, -r * 0.2, 4, 0, Math.PI * 2);
        ctx.arc(r * 0.5, r * 0.2, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // CARNICEIRO (Onda 5): Braços gigantes + Cutelo metálico + Ombreiras com espinhos
      const armReach = Math.sin(z.walkCycle) * 3;
      ctx.fillStyle = isHit ? '#ffffff' : '#6e2c32';
      ctx.beginPath();
      ctx.roundRect(r * 0.1, -r * 1.02, r * 1.05 + armReach, r * 0.44, 5);
      ctx.roundRect(r * 0.1, r * 0.58, r * 1.05 - armReach, r * 0.44, 5);
      ctx.fill();
      ctx.stroke();
      // Giant Cleaver Blade in right hand
      if (!isHit) {
        ctx.fillStyle = '#9aa5b1';
        ctx.fillRect(r * 0.9, r * 0.65, r * 0.7, r * 0.3);
        ctx.fillStyle = '#da3633';
        ctx.fillRect(r * 1.3, r * 0.65, r * 0.3, r * 0.3);
      }
      // Broad Torso + Bloody Apron
      ctx.fillStyle = isHit ? '#ffffff' : '#2b161a';
      ctx.beginPath();
      ctx.roundRect(-r * 0.78, -r * 0.92, r * 1.25, r * 1.84, r * 0.4);
      ctx.fill();
      ctx.stroke();
      // Spiked Shoulder Pads
      if (!isHit) {
        ctx.fillStyle = '#8b949e';
        ctx.beginPath();
        ctx.moveTo(-6, -r * 0.9);
        ctx.lineTo(2, -r * 1.32);
        ctx.lineTo(10, -r * 0.85);
        ctx.moveTo(-6, r * 0.9);
        ctx.lineTo(2, r * 1.32);
        ctx.lineTo(10, r * 0.85);
        ctx.fill();
      }
      // Head
      ctx.fillStyle = isHit ? '#ffffff' : '#5e2328';
      ctx.beginPath();
      ctx.arc(r * 0.15, 0, r * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (!isHit) {
        ctx.fillStyle = '#ff3b30';
        ctx.beginPath();
        ctx.arc(r * 0.46, -r * 0.2, 3.8, 0, Math.PI * 2);
        ctx.arc(r * 0.46, r * 0.2, 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function drawZombieSprite(z) {
    if (z.type === 'boss') {
      drawBossSprite(z);
      return;
    }
    ctx.save();
    ctx.translate(z.x, z.y);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(2, z.radius * 0.38, z.radius * 0.9, z.radius * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();

    const sway = Math.sin(z.walkCycle) * 0.14;
    ctx.rotate(z.angle + sway);

    const r = z.radius;
    const isHit = z.hitFlash > 0;

    const spriteKey = z.type === 'rogue' ? 'survivor' : z.type;
    if (isSpriteReady(spriteKey)) {
      const sz = r * 3.1;
      ctx.imageSmoothingEnabled = false;
      if (isHit) ctx.filter = 'brightness(2.8)';
      else if (z.type === 'rogue') ctx.filter = 'hue-rotate(140deg) saturate(1.7)';
      ctx.drawImage(SPRITES[spriteKey], -sz / 2, -sz / 2, sz, sz);
      ctx.filter = 'none';
      ctx.restore();

      if (z.hp < z.maxHp) {
        const bw = z.radius * 2.1;
        const bx = z.x - bw / 2;
        const by = z.y - z.radius - 12;
        ctx.fillStyle = '#0d1117';
        ctx.fillRect(bx, by, bw, 4);
        ctx.fillStyle = '#f85149';
        ctx.fillRect(bx, by, bw * Math.max(0, z.hp / z.maxHp), 4);
      }
      return;
    }

    const armReach = Math.sin(z.walkCycle) * 2.5;

    // Palette per zombie type
    let skin = '#6f8f5e';
    let clothes = '#3b4a3e';
    let eyeColor = '#ffdf6b';
    if (z.type === 'runner') {
      skin = '#8ea868';
      clothes = '#a84f24';
      eyeColor = '#ff7b72';
    } else if (z.type === 'spitter') {
      skin = '#56d364';
      clothes = '#1f4d2c';
      eyeColor = '#d2ff00';
    } else if (z.type === 'bomber') {
      skin = '#d96b38';
      clothes = '#6e221b';
      eyeColor = '#ffdf6b';
    } else if (z.type === 'tank') {
      skin = '#5f6e5c';
      clothes = '#4f356e';
      eyeColor = '#bc8cff';
    } else if (z.type === 'boss') {
      skin = '#5e2328';
      clothes = '#261419';
      eyeColor = '#ff3b30';
    }

    if (isHit) {
      skin = '#ffffff';
      clothes = '#ffffff';
    }

    // Bomber pulsing volatile glow
    if (z.type === 'bomber' && !isHit) {
      const pulse = 0.16 + Math.abs(Math.sin(worldTime * 8)) * 0.18;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 100, 40, ${pulse})`;
      ctx.fill();
    }

    // Boss crimson aura (brighter when charging)
    if (z.type === 'boss') {
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.28, 0, Math.PI * 2);
      ctx.fillStyle = z.chargeTime > 0 ? 'rgba(255, 60, 40, 0.38)' : 'rgba(248, 81, 73, 0.18)';
      ctx.fill();
    }

    // Outstretched Zombie Arms
    ctx.fillStyle = skin;
    ctx.strokeStyle = '#12161a';
    ctx.lineWidth = 1.4;
    // Left arm
    ctx.beginPath();
    ctx.roundRect(r * 0.15, -r * 0.95, r * 1.05 + armReach, r * 0.42, 3);
    ctx.fill();
    ctx.stroke();
    // Right arm
    ctx.beginPath();
    ctx.roundRect(r * 0.15, r * 0.53, r * 1.05 - armReach, r * 0.42, 3);
    ctx.fill();
    ctx.stroke();

    // Torso / Tattered Clothes
    ctx.fillStyle = clothes;
    ctx.beginPath();
    ctx.roundRect(-r * 0.72, -r * 0.85, r * 1.15, r * 1.7, r * 0.4);
    ctx.fill();
    ctx.stroke();

    // Boss spikes on shoulders
    if (z.type === 'boss' && !isHit) {
      ctx.fillStyle = '#8b949e';
      ctx.beginPath();
      ctx.moveTo(-4, -r * 0.85);
      ctx.lineTo(2, -r * 1.2);
      ctx.lineTo(8, -r * 0.8);
      ctx.moveTo(-4, r * 0.85);
      ctx.lineTo(2, r * 1.2);
      ctx.lineTo(8, r * 0.8);
      ctx.fill();
    }

    // Zombie Head
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(r * 0.1, 0, r * 0.58, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing Eyes
    if (!isHit) {
      ctx.fillStyle = eyeColor;
      ctx.beginPath();
      ctx.arc(r * 0.42, -r * 0.2, Math.max(1.5, r * 0.12), 0, Math.PI * 2);
      ctx.arc(r * 0.42, r * 0.2, Math.max(1.5, r * 0.12), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Zombie HP bar if damaged
    if (z.hp < z.maxHp && z.type !== 'boss') {
      const bw = z.radius * 2.1;
      const bx = z.x - bw / 2;
      const by = z.y - z.radius - 10;
      ctx.fillStyle = '#0d1117';
      ctx.fillRect(bx, by, bw, 4);
      ctx.fillStyle = '#f85149';
      ctx.fillRect(bx, by, bw * Math.max(0, z.hp / z.maxHp), 4);
    }
  }

  // Rendering
  function draw() {
    ctx.save();
    if (screenShake > 0) {
      ctx.translate(
        (Math.random() - 0.5) * screenShake,
        (Math.random() - 0.5) * screenShake
      );
    }

    // 1. Apocalyptic City Map (cached)
    ctx.drawImage(bgCanvas, 0, 0);

    // 2. Ground Blood Decals
    for (const dec of decals) {
      ctx.globalAlpha = Math.min(1, dec.life / 4);
      ctx.fillStyle = dec.color;
      ctx.beginPath();
      ctx.arc(dec.x, dec.y, dec.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 3. Shockwaves
    for (const s of shockwaves) {
      const alpha = Math.max(0, s.life / s.maxLife);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      if (s.color) {
        ctx.strokeStyle = `rgba(255, 123, 114, ${alpha * 0.9})`;
        ctx.fillStyle = `rgba(240, 136, 62, ${alpha * 0.22})`;
      } else {
        ctx.strokeStyle = `rgba(88, 166, 255, ${alpha * 0.85})`;
        ctx.fillStyle = `rgba(88, 166, 255, ${alpha * 0.12})`;
      }
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fill();
    }

    // 4. Drops (Scrap Gears & XP Crystals)
    for (const d of drops) {
      ctx.save();
      ctx.translate(d.x, d.y);
      if (d.type === 'gold') {
        ctx.fillStyle = '#f0b429';
        ctx.beginPath();
        ctx.arc(0, 0, d.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#181b1f';
        ctx.beginPath();
        ctx.arc(0, 0, d.radius * 0.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.type === 'medkit') {
        ctx.fillStyle = 'rgba(63, 185, 80, 0.28)';
        ctx.beginPath();
        ctx.arc(0, 0, d.radius + 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#3fb950';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-8, -7, 16, 14, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#da3633';
        ctx.fillRect(-5, -1.8, 10, 3.6);
        ctx.fillRect(-1.8, -5, 3.6, 10);
      } else if (d.type === 'cure') {
        const pulse = 0.3 + Math.abs(Math.sin(worldTime * 6)) * 0.3;
        ctx.fillStyle = '#00e5ff';
        ctx.globalAlpha = pulse;
        ctx.beginPath();
        ctx.arc(0, 0, d.radius + 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#0d1117';
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-8, -8, 16, 16, 5);
        ctx.fill();
        ctx.stroke();
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('💉', 0, 1);
      } else if (d.type === 'gear') {
        const pulse = 0.25 + Math.abs(Math.sin(worldTime * 5)) * 0.25;
        ctx.fillStyle = d.item.color;
        ctx.globalAlpha = pulse;
        ctx.beginPath();
        ctx.arc(0, 0, d.radius + 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#161b22';
        ctx.strokeStyle = d.item.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-8, -8, 16, 16, 4);
        ctx.fill();
        ctx.stroke();
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(d.item.icon, 0, 1);
      } else {
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#bc8cff';
        ctx.fillRect(-d.radius * 0.8, -d.radius * 0.8, d.radius * 1.6, d.radius * 1.6);
      }
      ctx.restore();
    }

    // 5. Particles
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 6. Bullets (Tracer Streaks & Piercing Rail-Bolt)
    for (const b of bullets) {
      const ang = Math.atan2(b.vy, b.vx);
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(ang);
      if (b.piercing) {
        ctx.fillStyle = 'rgba(255, 46, 147, 0.38)';
        ctx.fillRect(-34, -7, 44, 14);
        ctx.fillStyle = '#ff2e93';
        ctx.fillRect(-28, -4, 38, 8);
        ctx.fillStyle = '#ffd1e8';
        ctx.fillRect(-16, -2, 26, 4);
      } else {
        ctx.fillStyle = b.isCrit ? '#f0b429' : '#79c0ff';
        ctx.fillRect(-10, -b.radius * 0.55, 14, b.radius * 1.1);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, -b.radius * 0.3, 5, b.radius * 0.6);
      }
      ctx.restore();
    }

    // 6b. Enemy Acid & Rifle Bullets
    for (const eb of enemyBullets) {
      const col = eb.color || '#7ee787';
      ctx.beginPath();
      ctx.arc(eb.x, eb.y, eb.radius + 2.5, 0, Math.PI * 2);
      ctx.fillStyle = eb.color ? 'rgba(255, 82, 82, 0.35)' : 'rgba(126, 231, 135, 0.3)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(eb.x, eb.y, eb.radius, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    }

    // 7. Zombies (Detailed Sprites)
    for (const z of zombies) {
      drawZombieSprite(z);
    }

    // 8. Orbiting Drones (Spinning Saw-Drones)
    const stats = getStats();
    if (stats.drones > 0) {
      const orbitR = 56;
      for (let i = 0; i < stats.drones; i++) {
        const ang = player.droneAngle + (i * Math.PI * 2) / stats.drones;
        const dx = player.x + Math.cos(ang) * orbitR;
        const dy = player.y + Math.sin(ang) * orbitR;
        ctx.save();
        ctx.translate(dx, dy);
        ctx.rotate(worldTime * 10);
        ctx.fillStyle = '#58a6ff';
        ctx.fillRect(-7, -2, 14, 4);
        ctx.fillRect(-2, -7, 4, 14);
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#e6edf3';
        ctx.fill();
        ctx.restore();
      }
    }

    // 9. Player (Detailed Autonomous Survivor Sprite — hidden when disintegrated)
    if (!isDying) {
      drawSurvivorSprite(player, stats);
    }

    // 9b. Thrown Goat (in-flight arc) & Live Decoy Goat
    for (const gr of grenades) {
      const gx = gr.startX + (gr.targetX - gr.startX) * gr.t;
      const gy = gr.startY + (gr.targetY - gr.startY) * gr.t;
      const arcZ = Math.sin(gr.t * Math.PI) * 65;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(gx, gy + 6, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🐐', gx, gy - arcZ);
    }

    if (activeGoat) {
      const hop = Math.abs(Math.sin(activeGoat.hopPhase)) * 7;
      // Taunt pulse ring
      const pulseR = 24 + (worldTime * 60) % 45;
      ctx.beginPath();
      ctx.arc(activeGoat.x, activeGoat.y, pulseR, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(240, 180, 41, 0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.ellipse(activeGoat.x, activeGoat.y + 8, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Goat
      ctx.font = '26px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🐐', activeGoat.x, activeGoat.y - hop);
      // Remaining seconds label
      ctx.font = '700 11px "Segoe UI", sans-serif';
      ctx.fillStyle = '#f0b429';
      ctx.fillText(`${Math.ceil(activeGoat.life)}s`, activeGoat.x, activeGoat.y - 22 - hop);
    }

    // 10. Floating Apocalyptic Ash & Embers
    for (const m of ashMotes) {
      ctx.fillStyle = m.ember
        ? `rgba(255, 130, 50, ${m.alpha})`
        : `rgba(200, 210, 220, ${m.alpha * 0.7})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // 10b. Live Burn Barrels (flickering warm firelight in 2 corners)
    const barrels = [
      { x: width * 0.22, y: height * 0.24 },
      { x: width * 0.78, y: height * 0.76 },
    ];
    for (let bi = 0; bi < barrels.length; bi++) {
      const b = barrels[bi];
      const flick = 0.85 + Math.sin(worldTime * 11 + bi * 2) * 0.15;
      const fireGrad = ctx.createRadialGradient(b.x, b.y, 4, b.x, b.y, 78 * flick);
      fireGrad.addColorStop(0, 'rgba(255, 150, 40, 0.34)');
      fireGrad.addColorStop(0.5, 'rgba(218, 54, 51, 0.14)');
      fireGrad.addColorStop(1, 'rgba(218, 54, 51, 0)');
      ctx.fillStyle = fireGrad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 78 * flick, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#2c3138';
      ctx.strokeStyle = '#0d1117';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffdf6b';
      ctx.beginPath();
      ctx.arc(b.x, b.y, 5.5 * flick, 0, Math.PI * 2);
      ctx.fill();
    }

    // 10c. Subtle Atmospheric Apocalyptic Vignette
    const vig = ctx.createRadialGradient(width / 2, height / 2, width * 0.32, width / 2, height / 2, width * 0.65);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(5, 7, 10, 0.42)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);

    // 11. Floating Combat Texts
    ctx.textAlign = 'center';
    for (const ft of floatingTexts) {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = `700 ${ft.size}px 'Segoe UI', sans-serif`;
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  // HUD Update
  function updateHUD() {
    const stats = getStats();
    const boss = zombies.find(z => z.type === 'boss');
    const shownKills = Math.min(state.waveKills, state.waveTarget);
    hudWave.textContent =
      boss && state.waveKills >= state.waveTarget
        ? `${state.wave} (CHEFE)`
        : `${state.wave} (${shownKills}/${state.waveTarget})`;
    hudKills.textContent = formatNum(state.kills);
    hudGold.textContent = formatNum(state.gold);
    hudLevel.textContent = state.level;

    xpBarFill.style.width = `${Math.min(100, (state.xp / state.xpToNext) * 100)}%`;

    const hpPct = Math.max(0, Math.min(100, (player.hp / stats.maxHp) * 100));
    hpBarFill.style.width = `${hpPct}%`;
    hpText.textContent = `${Math.max(0, Math.ceil(player.hp))} / ${stats.maxHp}`;

    const infPct = Math.max(0, Math.min(100, player.infection));
    infBarFill.style.width = `${infPct}%`;
    infText.textContent = `${Math.floor(infPct)}%`;

    if (btnGrenade) {
      const cd = Math.ceil(player.grenadeCooldown);
      const isReady = cd <= 0;
      btnGrenade.disabled = !isReady;
      btnGrenade.classList.toggle('ready', isReady);
      if (grenadeFabLabel) {
        grenadeFabLabel.textContent = isReady ? '[G]' : `${cd}s`;
      }
    }

    statDmg.textContent = stats.damage;
    statRate.textContent = `${stats.fireRate}/s`;
    statArmor.textContent = `${stats.armor}%`;
    statSpd.textContent = stats.moveSpeed;

    if (!fullStatsPanel.classList.contains('hidden')) {
      const g = stats.gearBonus;
      const fmt = (val, bonus, suffix = '') =>
        `<strong>${val}${suffix}</strong>${bonus > 0 ? ` <em>(+${bonus}${suffix})</em>` : ''}`;
      fullStatsPanel.innerHTML = `
        <div class="full-stat-row"><span>🔫 Dano</span><div>${fmt(stats.damage, g.damage)}</div></div>
        <div class="full-stat-row"><span>⚡ Cadência</span><div>${fmt(stats.fireRate, g.fireRate, '/s')}</div></div>
        <div class="full-stat-row"><span>❤️ HP Máx</span><div>${fmt(stats.maxHp, g.hp)}</div></div>
        <div class="full-stat-row"><span>🛡 Armadura</span><div>${fmt(stats.armor, g.armor, '%')}</div></div>
        <div class="full-stat-row"><span>🩹 Regen</span><div>${fmt(stats.regen, g.regen, '/s')}</div></div>
        <div class="full-stat-row"><span>👟 Velocidade</span><div>${fmt(stats.moveSpeed, g.speed)}</div></div>
        <div class="full-stat-row"><span>🎯 Crítico</span><div>${fmt(Math.round(stats.critChance * 100), g.crit, '%')}</div></div>
        <div class="full-stat-row"><span>🩸 HP/Abate</span><div>${fmt(stats.lifesteal, g.lifesteal)}</div></div>
        <div class="full-stat-row"><span>🔥 Tiros</span><div><strong>${stats.multishot}</strong></div></div>
        <div class="full-stat-row"><span>☄️ Penetrante</span><div>${fmt(Math.round(stats.pierceChance * 100), g.pierceDmg, '%')}</div></div>
        <div class="full-stat-row"><span>🛸 Drones</span><div><strong>${stats.drones}</strong></div></div>
        <div class="full-stat-row"><span>🧲 Ímã</span><div><strong>${stats.magnetRadius}</strong></div></div>
      `;
    }

    // Boss bar
    if (boss) {
      bossBarContainer.classList.remove('hidden');
      const labelSpan = bossBarContainer.querySelector('.boss-bar-label span');
      if (labelSpan) labelSpan.textContent = boss.bossName || '⚠ CHEFE DA ONDA';
      bossBarFill.style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
      bossHpText.textContent = `${Math.ceil(boss.hp)} / ${boss.maxHp}`;
    } else {
      bossBarContainer.classList.add('hidden');
    }
  }

  // Controls & Start Screen
  function updateDifficultyButtons() {
    const unl = state.unlockedDiffs || { normal: true, hard: false, nightmare: false };
    diffButtons.forEach(b => {
      const key = b.dataset.diff;
      const isUnlocked = !!unl[key];
      b.disabled = !isUnlocked;
      b.classList.toggle('active', key === state.difficulty);
      const span = b.querySelector('span');
      if (span) {
        if (!isUnlocked) {
          span.textContent = key === 'hard' ? '🔒 Passe Onda 25 (Normal)' : '🔒 Passe Onda 25 (Difícil)';
        } else {
          span.textContent =
            key === 'normal' ? 'Ritmo equilibrado' : key === 'hard' ? 'Hordas agressivas' : 'Sobrevivência extrema';
        }
      }
    });
  }

  function setDifficulty(diffKey) {
    if (!DIFFICULTIES[diffKey]) return;
    const unl = state.unlockedDiffs || { normal: true, hard: false, nightmare: false };
    if (!unl[diffKey]) return;
    state.difficulty = diffKey;
    updateDifficultyButtons();
    updateUpgradeButtons();
    saveState();
  }

  diffButtons.forEach(btn => {
    btn.addEventListener('click', () => setDifficulty(btn.dataset.diff));
  });

  if (btnGrenade) {
    btnGrenade.addEventListener('click', useGrenadeSpecial);
  }

  if (slotCure) {
    slotCure.addEventListener('click', () => {
      if ((state.cures || 0) <= 0) {
        showToast('💉 Nenhuma injeção de cura disponível!');
        return;
      }
      if (player.infection <= 0) {
        showToast('💉 Você não está infectado no momento.');
        return;
      }
      state.cures -= 1;
      player.infection = 0;
      const stats = getStats();
      player.hp = Math.min(stats.maxHp, player.hp + stats.maxHp * 0.25);
      spawnBurst(player.x, player.y, '#00e5ff', 18);
      playSfx('cure');
      showToast('💉 Curado! Infecção zerada e +25% HP!');
      renderGearBar();
      updateHUD();
      saveState();
    });
  }

  function switchTab(tab) {
    activeTab = tab;
    tabBtns.forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    tabStatusEl.classList.toggle('hidden', tab !== 'status');
    tabItemsEl.classList.toggle('hidden', tab !== 'items');
    tabUpgradesEl.classList.toggle('hidden', tab === 'status' || tab === 'items');
    if (tab === 'attack' || tab === 'defense' || tab === 'special') {
      renderUpgrades();
      updateUpgradeButtons();
    } else if (tab === 'items') {
      renderGearBar();
    } else {
      updateHUD();
    }
  }

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  function updateMuteBtn() {
    btnMute.textContent = state.muted ? '🔇' : '🔊';
    btnMute.classList.toggle('active', !!state.muted);
  }

  btnMute.addEventListener('click', () => {
    state.muted = !state.muted;
    updateMuteBtn();
    saveState();
  });

  startAutoCureSelect.addEventListener('change', e => {
    state.autoCureThreshold = Number(e.target.value) || 0;
    saveState();
  });

  autoUpgradeSelect.addEventListener('change', e => {
    state.autoUpgrade = e.target.value || 'off';
    saveState();
  });

  function runAutoUpgrade() {
    if (!state.autoUpgrade || state.autoUpgrade === 'off') return;
    const pools = {
      damage: ['damage', 'fireRate', 'crit', 'multishot', 'pierce', 'drones'],
      defense: ['maxHp', 'regen', 'moveSpeed', 'nova', 'magnet'],
      balanced: UPGRADES.map(u => u.id),
    };
    const allowed = pools[state.autoUpgrade] || pools.balanced;
    let best = null;
    let bestCost = Infinity;
    for (const id of allowed) {
      const upg = UPGRADES.find(u => u.id === id);
      if (!upg) continue;
      const lvl = state.upgrades[id] || 0;
      if (lvl >= upg.maxLevel) continue;
      const cost = getUpgradeCostAt(upg, lvl);
      if (cost <= state.gold && cost < bestCost) {
        best = upg;
        bestCost = cost;
      }
    }
    if (best) {
      state.gold -= bestCost;
      state.upgrades[best.id] = (state.upgrades[best.id] || 0) + 1;
      if (best.id === 'maxHp') player.hp = Math.min(getStats().maxHp, player.hp + 35);
      addFloatingText(player.x, player.y - 24, `${best.icon} +1`, '#f0b429', 12);
      playSfx('upgrade');
    }
  }

  btnGameoverHome.addEventListener('click', () => {
    cgGameplay(false);
    revivedThisRun = false;
    finishDeathToStartScreen();
  });

  if (btnGameoverRevive) {
    btnGameoverRevive.addEventListener('click', () => {
      if (revivedThisRun) return;
      requestRewardedAd(() => {
        revivedThisRun = true;
        isDying = false;
        gameoverOverlay.classList.add('hidden');
        const stats = getStats();
        player.hp = stats.maxHp;
        player.infection = 0;
        enemyBullets = [];
        for (const z of zombies) {
          const dx = z.x - player.x;
          const dy = z.y - player.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < 220) {
            z.x = Math.min(Math.max(player.x + (dx / d) * 240, 30), width - 30);
            z.y = Math.min(Math.max(player.y + (dy / d) * 240, 30), height - 30);
          }
        }
        spawnBurst(player.x, player.y, '#3fb950', 22);
        playSfx('cure');
        showToast('💚 REVIVIDO! Boa sorte na onda!');
        updateHUD();
      });
    });
  }

  function switchPlayerProfile(newName) {
    const clean = (newName || '').trim() || 'Sobrevivente';
    if (clean === currentPlayerName) return;
    currentPlayerName = clean;
    localStorage.setItem(LAST_PLAYER_KEY, currentPlayerName);
    loadState();
    updateDifficultyButtons();
    setDifficulty(state.difficulty || 'normal');
    updateModeBtn();
    updateMuteBtn();
    startModeSelect.value = state.controlMode || 'auto';
    startRecycleSelect.value = String(state.autoRecycleTier || 0);
    startAutoCureSelect.value = String(state.autoCureThreshold ?? 80);
    autoUpgradeSelect.value = state.autoUpgrade || 'off';
    updateStartGearSummary();
    renderUpgrades();
    renderGearBar();
    updateHUD();
  }

  if (playerNameInput) {
    playerNameInput.value = currentPlayerName;
    playerNameInput.addEventListener('change', () => switchPlayerProfile(playerNameInput.value));
  }

  if (btnOpenRanking && rankingModal) {
    btnOpenRanking.addEventListener('click', () => {
      updateRankingRecord();
      renderRanking();
      rankingModal.classList.remove('hidden');
    });
  }
  if (btnCloseRanking && rankingModal) {
    btnCloseRanking.addEventListener('click', () => rankingModal.classList.add('hidden'));
  }

  btnStartGame.addEventListener('click', () => {
    if (playerNameInput) switchPlayerProfile(playerNameInput.value);
    revivedThisRun = false;
    gameStarted = true;
    cgGameplay(true);
    startScreen.classList.add('hidden');
    // On mobile/touch or compact landscape screens, start with the Menu panel collapsed for full-screen gameplay!
    if (window.innerWidth <= 1024 || 'ontouchstart' in window) {
      setPanelOpen(false);
    }
    showToast(`⚔ Sobrevivência iniciada (${getDiff().label})!`);
  });

  btnLootEquip.addEventListener('click', () => {
    if (!pendingGear) return;
    if (!state.equipment) state.equipment = { weapon: null, helmet: null, vest: null, boots: null };
    const oldItem = state.equipment[pendingGear.slot];
    let recycled = 0;
    if (oldItem) {
      recycled = getRecycleValue(oldItem);
      state.gold += recycled;
    }
    state.equipment[pendingGear.slot] = pendingGear;
    const stats = getStats();
    player.hp = Math.min(stats.maxHp, player.hp + (pendingGear.hp || 0));
    spawnBurst(player.x, player.y, pendingGear.color, 14);
    showToast(
      oldItem
        ? `${pendingGear.icon} ${pendingGear.name} equipado! (+${recycled}⚙ reciclado)`
        : `${pendingGear.icon} ${pendingGear.name} equipado!`
    );
    closeLootModal();
    renderGearBar();
    updateHUD();
    updateUpgradeButtons();
    saveState();
  });

  btnLootDiscard.addEventListener('click', () => {
    if (!pendingGear) return;
    const recycled = getRecycleValue(pendingGear);
    state.gold += recycled;
    addFloatingText(player.x, player.y - 26, `♻ +${recycled}⚙`, '#f0b429', 13);
    closeLootModal();
    updateHUD();
    updateUpgradeButtons();
    saveState();
  });

  startModeSelect.addEventListener('change', e => {
    state.controlMode = e.target.value;
    updateModeBtn();
    saveState();
  });

  startRecycleSelect.addEventListener('change', e => {
    state.autoRecycleTier = Number(e.target.value) || 0;
    saveState();
  });

  buyMultBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.mult;
      buyMult = val === 'max' ? 'max' : Number(val);
      buyMultBtns.forEach(b => b.classList.toggle('active', b === btn));
      updateUpgradeButtons();
    });
  });

  // Hover tooltip for equipped gear slots
  for (const key of ['weapon', 'helmet', 'vest', 'boots']) {
    const el = slotEls[key];
    if (!el) continue;
    el.addEventListener('mouseenter', () => {
      const item = state.equipment && state.equipment[key];
      const rect = el.getBoundingClientRect();
      if (item) {
        gearTooltip.style.borderColor = item.color;
        const badgeColor = item.rarity === 'normal' ? '#fff' : '#0d1117';
        gearTooltip.innerHTML =
          `<span class="gear-tooltip-rarity" style="background:${item.color};color:${badgeColor}">${item.rarityLabel}</span><br>` +
          formatGearStats(item);
      } else {
        gearTooltip.style.borderColor = '#30363d';
        gearTooltip.innerHTML = `<span style="color:#8b949e">Slot vazio</span>`;
      }
      gearTooltip.classList.remove('hidden');
      const tipW = gearTooltip.offsetWidth || 200;
      const left = Math.max(8, Math.min(window.innerWidth - tipW - 8, rect.left + rect.width / 2 - tipW / 2));
      gearTooltip.style.left = `${left}px`;
      gearTooltip.style.top = `${rect.bottom + 8}px`;
    });
    el.addEventListener('mouseleave', () => {
      gearTooltip.classList.add('hidden');
    });
  }

  function updateModeBtn() {
    const isManual = state.controlMode === 'manual';
    btnMode.textContent = isManual ? '🎮 Manual' : '🤖 Auto';
    btnMode.classList.toggle('active', isManual);
    if (virtualJoystick) {
      virtualJoystick.classList.toggle('hidden', !isManual);
    }
    if (!isManual) resetJoystick();
  }

  function setPanelOpen(open) {
    if (!upgradePanelEl || !btnTogglePanel) return;
    upgradePanelEl.classList.toggle('collapsed', !open);
    btnTogglePanel.classList.toggle('active', open);
    btnTogglePanel.textContent = open ? '✕ Fechar' : '📋 Menu';
  }

  if (btnTogglePanel) {
    btnTogglePanel.addEventListener('click', () => {
      const isCurrentlyOpen = !upgradePanelEl.classList.contains('collapsed');
      setPanelOpen(!isCurrentlyOpen);
    });
  }
  if (btnClosePanel) {
    btnClosePanel.addEventListener('click', () => setPanelOpen(false));
  }

  btnMode.addEventListener('click', () => {
    state.controlMode = state.controlMode === 'auto' ? 'manual' : 'auto';
    updateModeBtn();
    saveState();
    showToast(
      state.controlMode === 'manual'
        ? '🎮 Modo Manual (WASD) — Tiro continua autônomo!'
        : '🤖 Modo Autônomo ativado!'
    );
  });

  btnSpeed.addEventListener('click', () => {
    state.speedMult = state.speedMult === 1 ? 2 : 1;
    btnSpeed.textContent = `${state.speedMult}x`;
    btnSpeed.classList.toggle('active', state.speedMult === 2);
  });

  btnPause.addEventListener('click', () => {
    state.paused = !state.paused;
    btnPause.textContent = state.paused ? '▶' : '⏸';
    btnPause.classList.toggle('active', state.paused);
  });

  btnReset.addEventListener('click', () => {
    if (!confirm('Reiniciar todo o progresso e upgrades?')) return;
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(normalizePlayerKey(currentPlayerName));
    state = createDefaultState();
    zombies = [];
    bullets = [];
    drops = [];
    particles = [];
    floatingTexts = [];
    bossSpawnedInWave = false;
    player.hp = getStats().maxHp;
    player.x = width / 2;
    player.y = height / 2;
    btnSpeed.textContent = '1x';
    btnSpeed.classList.remove('active');
    btnPause.textContent = '⏸';
    btnPause.classList.remove('active');
    renderUpgrades();
    renderGearBar();
    updateHUD();
    closeLootModal();
    updateStartGearSummary();
    btnStartGame.textContent = '▶ INICIAR SOBREVIVÊNCIA';
    showToast('🔄 Progresso reiniciado!');
  });

  // Loop
  let lastTime = performance.now();
  let uiTimer = 0;
  let saveTimer = 0;

  function loop(now) {
    requestAnimationFrame(loop);
    const rawDt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (gameStarted && !state.paused) {
      if (isDying) {
        // Animate disintegration particles & shockwaves in slow motion, then show Game Over
        const dt = rawDt * 0.65;
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 0.94;
          p.vy *= 0.94;
          p.life -= dt;
          if (p.life <= 0) particles.splice(i, 1);
        }
        for (let i = shockwaves.length - 1; i >= 0; i--) {
          const s = shockwaves[i];
          s.life -= dt;
          s.radius = 15 + (s.maxRadius - 15) * (1 - s.life / s.maxLife);
          if (s.life <= 0) shockwaves.splice(i, 1);
        }
        if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 20);
        if (deathTimer > 0) {
          deathTimer -= rawDt;
          if (deathTimer <= 0) {
            cgGameplay(false);
            gameoverReason.textContent = pendingDeathReason || `Abatido na Onda ${state.wave}`;
            if (btnGameoverRevive) {
              btnGameoverRevive.style.display = revivedThisRun ? 'none' : 'block';
            }
            gameoverOverlay.classList.remove('hidden');
          }
        }
      } else {
        const dt = rawDt * state.speedMult;
        update(dt);
      }
    }

    draw();

    uiTimer += rawDt;
    if (uiTimer >= 0.1) {
      uiTimer = 0;
      if (gameStarted && !state.paused) runAutoUpgrade();
      updateHUD();
      updateUpgradeButtons();
    }

    saveTimer += rawDt;
    if (saveTimer >= 5) {
      saveTimer = 0;
      saveState();
    }
  }

  // Init
  loadState();
  const isLocalDev = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  const urlParams = new URLSearchParams(window.location.search);
  const testWave = isLocalDev ? Number(urlParams.get('testWave')) : 0;
  if (testWave >= 1) {
    isTestWaveMode = true;
    state.wave = testWave;
    state.waveTarget = Math.floor(10 + state.wave * 3.5);
    state.waveKills = Math.floor(state.waveTarget * 0.52);
    state.level = Math.max(state.level, testWave);
    state.gold = Math.max(state.gold, 50000);
    state.upgrades.damage = Math.max(state.upgrades.damage, 30);
    state.upgrades.fireRate = Math.max(state.upgrades.fireRate, 15);
    state.upgrades.maxHp = Math.max(state.upgrades.maxHp, 30);
    state.upgrades.regen = Math.max(state.upgrades.regen, 15);
    state.upgrades.multishot = 4;
    state.upgrades.drones = 4;
    state.upgrades.pierce = 8;
  }
  updateDifficultyButtons();
  setDifficulty(state.difficulty || 'normal');
  updateModeBtn();
  updateMuteBtn();
  startModeSelect.value = state.controlMode || 'auto';
  startRecycleSelect.value = String(state.autoRecycleTier || 0);
  startAutoCureSelect.value = String(state.autoCureThreshold ?? 80);
  autoUpgradeSelect.value = state.autoUpgrade || 'off';
  updateStartGearSummary();
  if (state.kills > 0 || state.wave > 1) {
    btnStartGame.textContent = `▶ CONTINUAR (ONDA ${state.wave})`;
  }
  resizeCanvas();
  player.x = width / 2;
  player.y = height / 2;
  player.hp = getStats().maxHp;
  player.infection = state.infection || 0;
  renderUpgrades();
  renderGearBar();
  updateHUD();
  requestAnimationFrame(loop);
})();
