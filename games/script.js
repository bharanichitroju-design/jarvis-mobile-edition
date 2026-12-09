/* ==========================================================================
   SHOOT & HIDE - Core Game Engine & Web Audio Synthesizer (game.js)
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "shoot_and_hide_state_v1";

  /* ------------------------------------------------------------------------
     1. NATURAL SOUND ENGINE (Web Audio API)
     ------------------------------------------------------------------------ */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    unlock() {
      if (this.muted) return;
      try {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            this.ctx = new AudioCtx();
          }
        }
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
      } catch (_) {}
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
    }

    createNoiseBuffer(duration = 0.25) {
      if (!this.ctx) return null;
      const sampleRate = this.ctx.sampleRate;
      const length = Math.max(1, Math.floor(sampleRate * duration));
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    playUiClick() {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
      } catch (_) {}
    }

    playSniperShot() {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;

        const noise = this.ctx.createBufferSource();
        noise.buffer = this.createNoiseBuffer(0.28);
        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1600, now);
        filter.frequency.exponentialRampToValueAtTime(260, now + 0.26);
        filter.Q.value = 0.9;

        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.45, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);

        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.ctx.destination);
        noise.start(now);
        noise.stop(now + 0.28);

        const osc = this.ctx.createOscillator();
        const oGain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(165, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.19);
        oGain.gain.setValueAtTime(0.4, now);
        oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(oGain);
        oGain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.21);

        setTimeout(() => this.playBoltCycle(), 240);
      } catch (_) {}
    }

    playBoltCycle() {
      if (this.muted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        [1150, 1680].forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          const t = now + idx * 0.065;
          osc.type = "square";
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.05, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(t);
          osc.stop(t + 0.05);
        });
      } catch (_) {}
    }

    playExplosion() {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.createNoiseBuffer(0.65);
        const lp = this.ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(680, now);
        lp.frequency.exponentialRampToValueAtTime(75, now + 0.62);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.55, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.64);

        noise.connect(lp);
        lp.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
        noise.stop(now + 0.65);
      } catch (_) {}
    }

    playBrickBreak() {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.createNoiseBuffer(0.22);
        const bp = this.ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(920, now);
        bp.Q.value = 1.6;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

        noise.connect(bp);
        bp.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
        noise.stop(now + 0.23);
      } catch (_) {}
    }

    playPlayerHit() {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(62, now + 0.18);
        gain.gain.setValueAtTime(0.26, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
      } catch (_) {}
    }

    playPickup() {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        [587.33, 880].forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          const t = now + i * 0.07;
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.12, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(t);
          osc.stop(t + 0.13);
        });
      } catch (_) {}
    }

    playVictory(isWin = true) {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const notes = isWin ? [523.25, 659.25, 783.99, 1046.5] : [392.0, 349.23, 311.13, 261.63];
        notes.forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          const t = now + idx * 0.11;
          osc.type = isWin ? "triangle" : "sawtooth";
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.14, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(t);
          osc.stop(t + 0.24);
        });
      } catch (_) {}
    }
  }

  /* ------------------------------------------------------------------------
     2. GAME CATALOGS & PROGRESSION / COST SCALING FORMULAS
     ------------------------------------------------------------------------ */
  const AREAS = [
    { id: "area_1", code: "AREA 1", name: "Beach", enemyScale: 1.0, rewardCash: 159, rewardTrophies: 102 },
    { id: "area_2", code: "AREA 2", name: "Snow Outpost", enemyScale: 1.25, rewardCash: 240, rewardTrophies: 125 },
    { id: "area_3", code: "AREA 3", name: "Coastal Ruins", enemyScale: 1.55, rewardCash: 360, rewardTrophies: 150 }
  ];

  const SKINS_CATALOG = [
    { id: "skin_man", name: "Man", emoji: "🧑", rarity: "common", baseUnlockCash: 0 },
    { id: "skin_scout", name: "Scout", emoji: "🧑‍🚀", rarity: "common", baseUnlockCash: 1200 },
    { id: "skin_striker", name: "Striker", emoji: "🧔", rarity: "rare", baseUnlockCash: 3000 },
    { id: "skin_santa", name: "Santa Ops", emoji: "🎅", rarity: "rare", baseUnlockCash: 5500 },
    { id: "skin_viper", name: "Viper", emoji: "🥷", rarity: "rare", baseUnlockCash: 9000 },
    { id: "skin_ghost", name: "Ghost", emoji: "👻", rarity: "epic", baseUnlockCash: 14000 },
    { id: "skin_titan", name: "Titan", emoji: "🤖", rarity: "epic", baseUnlockCash: 21000 },
    { id: "skin_ace", name: "Ace", emoji: "🕵️", rarity: "epic", baseUnlockCash: 30000 }
  ];

  const INITIAL_GEAR = [
    { id: "gear_rifle_1", slot: "weapon", name: "Marksman Rifle", emoji: "🔫", rarity: "common", level: 1, maxLevel: 20, atk: 25, hp: 0 },
    { id: "gear_shorts_1", slot: "pants", name: "Field Shorts", emoji: "🩳", rarity: "common", level: 2, maxLevel: 20, atk: 0, hp: 7 },
    { id: "gear_vest_1", slot: "vest", name: "Tactical Vest", emoji: "🦺", rarity: "common", level: 1, maxLevel: 20, atk: 0, hp: 100 },
    { id: "gear_helm_1", slot: "helmet", name: "Recon Cap", emoji: "⛑️", rarity: "common", level: 1, maxLevel: 20, atk: 0, hp: 0 },
    { id: "gear_gloves_1", slot: "gloves", name: "Grip Gloves", emoji: "🧤", rarity: "common", level: 1, maxLevel: 20, atk: 0, hp: 0 },
    { id: "gear_boots_1", slot: "boots", name: "Sand Boots", emoji: "🥾", rarity: "common", level: 1, maxLevel: 20, atk: 0, hp: 0 }
  ];

  const RARITY_MULTIPLIER = {
    common: 1.0,
    rare: 1.75,
    epic: 2.8
  };

  const CASH_EXCHANGE_PACKS = [
    { cash: 10500, gems: 30 },
    { cash: 52000, gems: 130 },
    { cash: 114000, gems: 240 },
    { cash: 238000, gems: 460 },
    { cash: 455000, gems: 860 },
    { cash: 827500, gems: 1300 }
  ];

  const GEM_PACKS = [
    { gems: 40, inr: 220 },
    { gems: 160, inr: 750 },
    { gems: 300, inr: 1400 },
    { gems: 600, inr: 2700 },
    { gems: 1800, inr: 7600 },
    { gems: 3000, inr: 11100 }
  ];

  function getSkinUnlockCost(skin, index) {
    if (skin.baseUnlockCash <= 0) return 0;
    const rarityMult = RARITY_MULTIPLIER[skin.rarity] || 1;
    const stepGrowth = Math.pow(1.22, Math.max(0, index - 1));
    return Math.round((skin.baseUnlockCash * rarityMult * stepGrowth) / 50) * 50;
  }

  function getGearUpgradeCost(item) {
    const base = item.slot === "weapon" ? 200 : 250;
    const rarityMult = RARITY_MULTIPLIER[item.rarity] || 1;
    return Math.round((base * Math.pow(1.35, item.level - 1) * rarityMult) / 10) * 10;
  }

  function formatCompactNumber(num) {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1).replace(/\.0$/, "")}k`;
    return String(Math.floor(num));
  }

  function createDefaultState() {
    return {
      playerName: "Player_8375",
      trophies: 367,
      cash: 2000,
      gems: 0,
      areaIndex: 0,
      selectedSkinId: "skin_man",
      unlockedSkinIds: ["skin_man"],
      previewSkinId: "skin_man",
      activeGearSlot: "pants",
      selectedGearId: "gear_shorts_1",
      rarityFilter: "all",
      noAdsOwned: false,
      matchesCompleted: 5,
      gear: JSON.parse(JSON.stringify(INITIAL_GEAR)),
      equipped: {
        weapon: "gear_rifle_1",
        pants: "gear_shorts_1",
        vest: "gear_vest_1",
        helmet: "gear_helm_1",
        gloves: "gear_gloves_1",
        boots: "gear_boots_1"
      }
    };
  }

  /* ------------------------------------------------------------------------
     3. MAIN GAME CONTROLLER
     ------------------------------------------------------------------------ */
  class ShootAndHideGame {
    constructor() {
      this.sound = new SoundEngine();
      this.state = this.loadState();
      this.matchTimer = null;
      this.animFrameId = null;
      this.lastTimestamp = 0;
      this.toastTimer = null;
      this.battle = null;
      this.menuEntered = false;

      this.cacheDom();
      this.bindEvents();
      this.renderShopGrids();
      this.runLoadingSequence();
    }

    loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return createDefaultState();
        const parsed = JSON.parse(raw);
        const def = createDefaultState();
        return {
          ...def,
          ...parsed,
          gear: Array.isArray(parsed.gear) && parsed.gear.length ? parsed.gear : def.gear,
          equipped: parsed.equipped && typeof parsed.equipped === "object" ? { ...def.equipped, ...parsed.equipped } : def.equipped,
          unlockedSkinIds: Array.isArray(parsed.unlockedSkinIds) && parsed.unlockedSkinIds.length ? parsed.unlockedSkinIds : def.unlockedSkinIds
        };
      } catch (_) {
        return createDefaultState();
      }
    }

    saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (_) {}
    }

    cacheDom() {
      this.screens = {
        loading: document.getElementById("loadingScreen"),
        menu: document.getElementById("mainMenuScreen"),
        matchmaking: document.getElementById("matchmakingScreen"),
        gameplay: document.getElementById("gameplayScreen"),
        result: document.getElementById("resultScreen")
      };

      this.loadingBarFill = document.getElementById("loadingBarFill");
      this.loadingStatusText = document.getElementById("loadingStatusText");
      this.soundToggleBtn = document.getElementById("soundToggleBtn");
      this.toastBanner = document.getElementById("toastBanner");

      this.hudTrophies = document.getElementById("hudTrophies");
      this.hudCash = document.getElementById("hudCash");
      this.hudGems = document.getElementById("hudGems");

      this.menuPlayerAvatar = document.getElementById("menuPlayerAvatar");
      this.milestoneCurrent = document.getElementById("milestoneCurrent");
      this.milestoneTarget = document.getElementById("milestoneTarget");
      this.milestoneFill = document.getElementById("milestoneFill");
      this.rankName = document.getElementById("rankName");
      this.areaCodeLabel = document.getElementById("areaCodeLabel");
      this.areaNameLabel = document.getElementById("areaNameLabel");
      this.equippedGunLevel = document.getElementById("equippedGunLevel");
      this.equippedGunName = document.getElementById("equippedGunName");
      this.upgradeCurrentDmg = document.getElementById("upgradeCurrentDmg");
      this.upgradeGainDmg = document.getElementById("upgradeGainDmg");
      this.upgradeGunCost = document.getElementById("upgradeGunCost");
      this.upgradeGunBtn = document.getElementById("upgradeGunBtn");
      this.startMatchBtn = document.getElementById("startMatchBtn");
      this.nextAreaBtn = document.getElementById("nextAreaBtn");

      this.cashExchangeGrid = document.getElementById("cashExchangeGrid");
      this.gemPacksGrid = document.getElementById("gemPacksGrid");
      this.noAdsStatusText = document.getElementById("noAdsStatusText");
      this.buyNoAdsBtn = document.getElementById("buyNoAdsBtn");

      this.gearVisualPreview = document.getElementById("gearVisualPreview");
      this.gearOverrideNote = document.getElementById("gearOverrideNote");
      this.gearTotalAtk = document.getElementById("gearTotalAtk");
      this.gearTotalHp = document.getElementById("gearTotalHp");
      this.filterRarityBtn = document.getElementById("filterRarityBtn");
      this.mergeSelectedGearBtn = document.getElementById("mergeSelectedGearBtn");
      this.selectedGearTitle = document.getElementById("selectedGearTitle");
      this.selectedGearStat = document.getElementById("selectedGearStat");
      this.selectedGearCost = document.getElementById("selectedGearCost");
      this.upgradeSelectedGearBtn = document.getElementById("upgradeSelectedGearBtn");
      this.gearInventoryList = document.getElementById("gearInventoryList");
      this.gearBadgeCount = document.getElementById("gearBadgeCount");

      this.skinPreviewTag = document.getElementById("skinPreviewTag");
      this.skinVisualStage = document.getElementById("skinVisualStage");
      this.skinPreviewName = document.getElementById("skinPreviewName");
      this.skinActionBtn = document.getElementById("skinActionBtn");
      this.skinsGrid = document.getElementById("skinsGrid");

      this.findingBox = document.getElementById("findingBox");
      this.vsBox = document.getElementById("vsBox");
      this.cancelMatchmakingBtn = document.getElementById("cancelMatchmakingBtn");
      this.vsPlayerAvatar = document.getElementById("vsPlayerAvatar");
      this.vsPlayerName = document.getElementById("vsPlayerName");
      this.vsPlayerTrophies = document.getElementById("vsPlayerTrophies");
      this.vsPlayerAtk = document.getElementById("vsPlayerAtk");
      this.vsPlayerHp = document.getElementById("vsPlayerHp");
      this.vsEnemyAvatar = document.getElementById("vsEnemyAvatar");
      this.vsEnemyName = document.getElementById("vsEnemyName");
      this.vsEnemyTrophies = document.getElementById("vsEnemyTrophies");
      this.vsEnemyAtk = document.getElementById("vsEnemyAtk");
      this.vsEnemyHp = document.getElementById("vsEnemyHp");

      this.canvas = document.getElementById("gameCanvas");
      this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
      this.hudPlayerAvatar = document.getElementById("hudPlayerAvatar");
      this.hudPlayerName = document.getElementById("hudPlayerName");
      this.playerHpFill = document.getElementById("playerHpFill");
      this.playerHpText = document.getElementById("playerHpText");
      this.ammoIndicatorRow = document.getElementById("ammoIndicatorRow");
      this.hudEnemyName = document.getElementById("hudEnemyName");
      this.hudEnemyAvatar = document.getElementById("hudEnemyAvatar");
      this.enemyHpFill = document.getElementById("enemyHpFill");
      this.enemyHpText = document.getElementById("enemyHpText");
      this.roundBadge = document.getElementById("roundBadge");
      this.phaseBanner = document.getElementById("phaseBanner");
      this.countdownBubble = document.getElementById("countdownBubble");
      this.shotCalloutBanner = document.getElementById("shotCalloutBanner");
      this.shootingControls = document.getElementById("shootingControls");
      this.fireShotBtn = document.getElementById("fireShotBtn");
      this.hidingControls = document.getElementById("hidingControls");
      this.joystickZone = document.getElementById("joystickZone");
      this.joystickKnob = document.getElementById("joystickKnob");
      this.quitMatchBtn = document.getElementById("quitMatchBtn");

      this.resultCelebrationArt = document.getElementById("resultCelebrationArt");
      this.resultTitle = document.getElementById("resultTitle");
      this.resultSubtitle = document.getElementById("resultSubtitle");
      this.rewardCashText = document.getElementById("rewardCashText");
      this.rewardTrophyText = document.getElementById("rewardTrophyText");
      this.totalCashAfter = document.getElementById("totalCashAfter");
      this.totalTrophiesAfter = document.getElementById("totalTrophiesAfter");
      this.collectRewardBtn = document.getElementById("collectRewardBtn");
    }

    showToast(msg) {
      if (!this.toastBanner) return;
      this.toastBanner.textContent = msg;
      this.toastBanner.classList.remove("hidden");
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        this.toastBanner.classList.add("hidden");
      }, 2100);
    }

    showScreen(name) {
      Object.values(this.screens).forEach((el) => {
        if (el) el.classList.remove("active");
      });
      if (this.screens[name]) {
        this.screens[name].classList.add("active");
      }
    }

    enterMainMenuOnce() {
      if (this.menuEntered) return;
      this.menuEntered = true;
      try {
        this.syncAllUi();
      } catch (_) {}
      this.showScreen("menu");
    }

    runLoadingSequence() {
      const steps = [
        { pct: 25, text: "LOADING BEACH ARENA..." },
        { pct: 55, text: "CALIBRATING SNIPER SCOPE..." },
        { pct: 82, text: "SYNTHESIZING AUDIO ENGINE..." },
        { pct: 100, text: "READY!" }
      ];
      let idx = 0;

      // Safety fallback so loading never hangs
      const fallbackTimer = setTimeout(() => this.enterMainMenuOnce(), 1800);

      const tick = () => {
        if (idx >= steps.length) {
          clearTimeout(fallbackTimer);
          this.enterMainMenuOnce();
          return;
        }
        const s = steps[idx++];
        if (this.loadingBarFill) this.loadingBarFill.style.width = `${s.pct}%`;
        if (this.loadingStatusText) this.loadingStatusText.textContent = s.text;
        setTimeout(tick, 220);
      };
      setTimeout(tick, 140);
    }

    /* ----------------------------------------------------------------------
       4. STATS & GEAR OVERRIDE CALCULATIONS
       ---------------------------------------------------------------------- */
    getEquippedItem(slot) {
      const id = this.state.equipped[slot];
      return this.state.gear.find((g) => g.id === id) || null;
    }

    getPlayerStats() {
      let atk = 0;
      let hp = 100;
      Object.values(this.state.equipped).forEach((itemId) => {
        const item = this.state.gear.find((g) => g.id === itemId);
        if (!item) return;
        atk += item.atk || 0;
        hp += item.hp || 0;
      });
      return {
        atk: Math.max(10, atk),
        hp: Math.max(80, hp)
      };
    }

    getSelectedSkin() {
      return SKINS_CATALOG.find((s) => s.id === this.state.selectedSkinId) || SKINS_CATALOG[0];
    }

    getVisualAvatarComposite() {
      const skin = this.getSelectedSkin();
      const helmet = this.getEquippedItem("helmet");
      const vest = this.getEquippedItem("vest");
      const pants = this.getEquippedItem("pants");
      const hasGearOverlay = Boolean(
        (helmet && helmet.level > 1) ||
          (vest && vest.level > 1) ||
          (pants && pants.level > 2)
      );
      return {
        emoji: skin.emoji,
        skinName: skin.name,
        hasGearOverlay,
        note: hasGearOverlay
          ? `Gear stats active over ${skin.name} skin`
          : `${skin.name} skin equipped`
      };
    }

    /* ----------------------------------------------------------------------
       5. UI SYNC (BATTLE, SHOP, GEAR, SKINS)
       ---------------------------------------------------------------------- */
    syncAllUi() {
      if (this.hudTrophies) this.hudTrophies.textContent = String(this.state.trophies);
      if (this.hudCash) this.hudCash.textContent = formatCompactNumber(this.state.cash);
      if (this.hudGems) this.hudGems.textContent = String(this.state.gems);

      const avatar = this.getVisualAvatarComposite();
      if (this.menuPlayerAvatar) this.menuPlayerAvatar.textContent = avatar.emoji;

      const target = Math.ceil((this.state.trophies + 1) / 500) * 500;
      const prevFloor = Math.max(0, target - 500);
      const pct = Math.min(100, Math.max(8, ((this.state.trophies - prevFloor) / (target - prevFloor)) * 100));
      if (this.milestoneCurrent) this.milestoneCurrent.textContent = String(this.state.trophies);
      if (this.milestoneTarget) this.milestoneTarget.textContent = String(target);
      if (this.milestoneFill) this.milestoneFill.style.width = `${pct}%`;
      if (this.rankName) this.rankName.textContent = this.state.trophies >= 1000 ? "VETERAN" : "ROOKIE I";

      const area = AREAS[this.state.areaIndex % AREAS.length];
      if (this.areaCodeLabel) this.areaCodeLabel.textContent = `📍 ${area.code}`;
      if (this.areaNameLabel) this.areaNameLabel.textContent = area.name;

      const gun = this.getEquippedItem("weapon");
      if (gun) {
        const gain = 6 + Math.floor(gun.level * 1.5);
        const cost = getGearUpgradeCost(gun);
        if (this.equippedGunLevel) this.equippedGunLevel.textContent = `LV ${gun.level}`;
        if (this.equippedGunName) this.equippedGunName.textContent = gun.name;
        if (this.upgradeCurrentDmg) this.upgradeCurrentDmg.textContent = String(gun.atk);
        if (this.upgradeGainDmg) this.upgradeGainDmg.textContent = `+${gain}`;
        if (this.upgradeGunCost) this.upgradeGunCost.textContent = String(cost);
      }

      if (this.state.noAdsOwned) {
        if (this.noAdsStatusText) this.noAdsStatusText.textContent = "Purchased — Forced ads removed!";
        if (this.buyNoAdsBtn) this.buyNoAdsBtn.textContent = "OWNED";
      }

      this.renderGearTab();
      this.renderSkinsTab();
      this.saveState();
    }

    renderShopGrids() {
      if (this.cashExchangeGrid) {
        this.cashExchangeGrid.innerHTML = "";
        CASH_EXCHANGE_PACKS.forEach((pack) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "shop-tile";
          btn.innerHTML = `
            <div class="tile-art">💵</div>
            <div class="tile-title">${pack.cash}</div>
            <div class="tile-cta">💎 ${pack.gems}</div>
          `;
          btn.addEventListener("click", () => {
            this.sound.playUiClick();
            if (this.state.gems < pack.gems) {
              this.showToast("Not enough Gems!");
              return;
            }
            this.state.gems -= pack.gems;
            this.state.cash += pack.cash;
            this.sound.playPickup();
            this.showToast(`Exchanged +${pack.cash} Cash!`);
            this.syncAllUi();
          });
          this.cashExchangeGrid.appendChild(btn);
        });
      }

      if (this.gemPacksGrid) {
        this.gemPacksGrid.innerHTML = "";
        GEM_PACKS.forEach((pack) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "shop-tile";
          btn.innerHTML = `
            <div class="tile-art">💎</div>
            <div class="tile-title">${pack.gems}</div>
            <div class="tile-cta">${pack.inr} INR</div>
          `;
          btn.addEventListener("click", () => {
            this.sound.playUiClick();
            this.state.gems += pack.gems;
            this.sound.playPickup();
            this.showToast(`Added +${pack.gems} Gems (Demo Pack)`);
            this.syncAllUi();
          });
          this.gemPacksGrid.appendChild(btn);
        });
      }
    }

    openChest(tier) {
      this.sound.playUiClick();
      const cashBonus = tier === "commando" ? 950 : tier === "elite" ? 550 : 300;
      const gemBonus = tier === "commando" ? 12 : tier === "elite" ? 5 : 2;
      this.state.cash += cashBonus;
      this.state.gems += gemBonus;

      const slots = Object.keys(this.state.equipped);
      const pickedSlot = slots[Math.floor(Math.random() * slots.length)];
      const item = this.getEquippedItem(pickedSlot);
      if (item && item.level < item.maxLevel) {
        item.level += 1;
        if (item.atk > 0) item.atk += 4;
        if (item.hp > 0) item.hp += 4;
      }

      this.sound.playPickup();
      this.showToast(`${tier.toUpperCase()} Chest: +${cashBonus} Cash & +${gemBonus} Gems!`);
      this.syncAllUi();
    }

    buyBundle(bundleId) {
      this.sound.playUiClick();
      if (bundleId === "santa") {
        this.state.cash += 3500;
        this.state.gems += 25;
        if (!this.state.unlockedSkinIds.includes("skin_santa")) {
          this.state.unlockedSkinIds.push("skin_santa");
        }
        const gun = this.getEquippedItem("weapon");
        if (gun) {
          gun.atk += 12;
          gun.level += 1;
        }
        this.showToast("SANTA BUNDLE unlocked + Rifle boosted!");
      } else if (bundleId === "starter") {
        this.state.cash += 15000;
        this.state.gems += 20;
        this.showToast("STARTER PACK: +15k Cash & +20 Gems!");
      } else if (bundleId === "weapon") {
        this.state.cash += 4000;
        const gun = this.getEquippedItem("weapon");
        if (gun) {
          gun.atk += 18;
          gun.rarity = "rare";
        }
        this.showToast("WEAPON PACK: Rifle upgraded to Rare!");
      } else if (bundleId === "noads") {
        this.state.noAdsOwned = true;
        this.state.gems += 15;
        this.showToast("NO ADS PACK activated!");
      }
      this.sound.playPickup();
      this.syncAllUi();
    }

    renderGearTab() {
      const stats = this.getPlayerStats();
      const comp = this.getVisualAvatarComposite();
      if (this.gearVisualPreview) this.gearVisualPreview.textContent = comp.emoji;
      if (this.gearOverrideNote) this.gearOverrideNote.textContent = comp.note;
      if (this.gearTotalAtk) this.gearTotalAtk.textContent = String(stats.atk);
      if (this.gearTotalHp) this.gearTotalHp.textContent = String(stats.hp);
      if (this.gearBadgeCount) this.gearBadgeCount.textContent = String(this.state.gear.length);

      document.querySelectorAll(".gear-slot").forEach((btn) => {
        btn.classList.toggle("active-slot", btn.dataset.slot === this.state.activeGearSlot);
      });

      const filtered = this.state.gear.filter((item) => {
        const slotMatch = item.slot === this.state.activeGearSlot;
        const rarityMatch = this.state.rarityFilter === "all" || item.rarity === this.state.rarityFilter;
        return slotMatch && rarityMatch;
      });

      const selected =
        this.state.gear.find((g) => g.id === this.state.selectedGearId) ||
        filtered[0] ||
        this.getEquippedItem(this.state.activeGearSlot);

      if (selected) {
        this.state.selectedGearId = selected.id;
        const gain = selected.atk > 0 ? `ATK ${selected.atk} → +${6 + selected.level}` : `HP ${selected.hp} → +4`;
        if (this.selectedGearTitle) this.selectedGearTitle.textContent = `${selected.name} (LV ${selected.level}/${selected.maxLevel})`;
        if (this.selectedGearStat) this.selectedGearStat.textContent = gain;
        if (this.selectedGearCost) this.selectedGearCost.textContent = String(getGearUpgradeCost(selected));
      }

      if (!this.gearInventoryList) return;
      this.gearInventoryList.innerHTML = "";
      filtered.forEach((item) => {
        const isEquipped = this.state.equipped[item.slot] === item.id;
        const isSelected = selected && selected.id === item.id;
        const row = document.createElement("div");
        row.className = `inv-item ${isSelected ? "selected" : ""}`;
        row.innerHTML = `
          <div class="inv-left">
            <span class="inv-ico">${item.emoji}</span>
            <div>
              <div class="inv-name">${item.name} ${isEquipped ? "✅" : ""}</div>
              <div class="inv-meta">LV ${item.level} • ATK +${item.atk} • HP +${item.hp}</div>
            </div>
          </div>
          <span class="rarity-pill rarity-${item.rarity}">${item.rarity}</span>
        `;
        row.addEventListener("click", () => {
          this.sound.playUiClick();
          this.state.selectedGearId = item.id;
          this.state.equipped[item.slot] = item.id;
          this.syncAllUi();
        });
        this.gearInventoryList.appendChild(row);
      });
    }

    renderSkinsTab() {
      const previewIndex = Math.max(
        0,
        SKINS_CATALOG.findIndex((s) => s.id === this.state.previewSkinId)
      );
      const skin = SKINS_CATALOG[previewIndex];
      const isUnlocked = this.state.unlockedSkinIds.includes(skin.id);
      const isEquipped = this.state.selectedSkinId === skin.id;
      const unlockCost = getSkinUnlockCost(skin, previewIndex);

      if (this.skinPreviewTag) this.skinPreviewTag.textContent = skin.rarity.toUpperCase();
      if (this.skinVisualStage) this.skinVisualStage.textContent = skin.emoji;
      if (this.skinPreviewName) this.skinPreviewName.textContent = skin.name;

      if (this.skinActionBtn) {
        this.skinActionBtn.classList.remove("is-selected");
        if (isEquipped) {
          this.skinActionBtn.textContent = "SELECTED";
          this.skinActionBtn.classList.add("is-selected");
        } else if (isUnlocked) {
          this.skinActionBtn.textContent = "EQUIP SKIN";
        } else {
          this.skinActionBtn.textContent = `UNLOCK • 💵 ${formatCompactNumber(unlockCost)}`;
        }
      }

      if (!this.skinsGrid) return;
      this.skinsGrid.innerHTML = "";
      SKINS_CATALOG.forEach((s, idx) => {
        const unlocked = this.state.unlockedSkinIds.includes(s.id);
        const active = this.state.selectedSkinId === s.id;
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = `skin-tile ${active ? "active" : ""} ${!unlocked ? "locked" : ""}`;
        tile.innerHTML = `
          ${!unlocked ? '<span class="skin-lock-badge">🔒</span>' : ""}
          <span class="skin-tile-art">${s.emoji}</span>
          <span class="skin-tile-name">${s.name}</span>
        `;
        tile.addEventListener("click", () => {
          this.sound.playUiClick();
          this.state.previewSkinId = s.id;
          if (unlocked) {
            this.state.selectedSkinId = s.id;
          }
          this.syncAllUi();
        });
        this.skinsGrid.appendChild(tile);
      });
    }

    handleSkinAction() {
      this.sound.playUiClick();
      const idx = Math.max(
        0,
        SKINS_CATALOG.findIndex((s) => s.id === this.state.previewSkinId)
      );
      const skin = SKINS_CATALOG[idx];
      const isUnlocked = this.state.unlockedSkinIds.includes(skin.id);

      if (isUnlocked) {
        this.state.selectedSkinId = skin.id;
        this.showToast(`${skin.name} skin equipped!`);
        this.syncAllUi();
        return;
      }

      const cost = getSkinUnlockCost(skin, idx);
      if (this.state.cash < cost) {
        this.showToast(`Need ${cost} Cash to unlock ${skin.name}!`);
        return;
      }

      this.state.cash -= cost;
      this.state.unlockedSkinIds.push(skin.id);
      this.state.selectedSkinId = skin.id;
      this.sound.playPickup();
      this.showToast(`Unlocked & equipped ${skin.name}!`);
      this.syncAllUi();
    }

    /* ----------------------------------------------------------------------
       6. MATCHMAKING & GAMEPLAY ENGINE
       ---------------------------------------------------------------------- */
    startMatchmaking() {
      this.sound.playUiClick();
      this.showScreen("matchmaking");
      if (this.findingBox) this.findingBox.classList.remove("hidden");
      if (this.vsBox) this.vsBox.classList.add("hidden");

      const stats = this.getPlayerStats();
      const comp = this.getVisualAvatarComposite();
      const area = AREAS[this.state.areaIndex % AREAS.length];

      const rivals = [
        { name: "Mandla Rage", avatar: "😎", trophies: 295, atk: 60, hp: 150 },
        { name: "CoastalViper", avatar: "🥷", trophies: 410, atk: 42, hp: 130 },
        { name: "FrostSniper", avatar: "🧑‍🚀", trophies: 340, atk: 50, hp: 140 }
      ];
      const rival = rivals[Math.floor(Math.random() * rivals.length)];
      const enemyHp = Math.round(rival.hp * area.enemyScale);
      const enemyAtk = Math.round(rival.atk * area.enemyScale);

      if (this.vsPlayerAvatar) this.vsPlayerAvatar.textContent = comp.emoji;
      if (this.vsPlayerName) this.vsPlayerName.textContent = this.state.playerName;
      if (this.vsPlayerTrophies) this.vsPlayerTrophies.textContent = String(this.state.trophies);
      if (this.vsPlayerAtk) this.vsPlayerAtk.textContent = String(stats.atk);
      if (this.vsPlayerHp) this.vsPlayerHp.textContent = String(stats.hp);

      if (this.vsEnemyAvatar) this.vsEnemyAvatar.textContent = rival.avatar;
      if (this.vsEnemyName) this.vsEnemyName.textContent = rival.name;
      if (this.vsEnemyTrophies) this.vsEnemyTrophies.textContent = String(rival.trophies);
      if (this.vsEnemyAtk) this.vsEnemyAtk.textContent = String(enemyAtk);
      if (this.vsEnemyHp) this.vsEnemyHp.textContent = String(enemyHp);

      clearTimeout(this.matchTimer);
      this.matchTimer = setTimeout(() => {
        if (this.findingBox) this.findingBox.classList.add("hidden");
        if (this.vsBox) this.vsBox.classList.remove("hidden");
        this.matchTimer = setTimeout(() => {
          this.beginGameplay({
            area,
            playerStats: stats,
            playerAvatar: comp.emoji,
            enemyName: rival.name,
            enemyAvatar: rival.avatar,
            enemyAtk,
            enemyHp
          });
        }, 1450);
      }, 1350);
    }

    beginGameplay(config) {
      this.resizeCanvas();
      this.showScreen("gameplay");

      const w = this.canvas ? this.canvas.width : 390;
      const h = this.canvas ? this.canvas.height : 680;

      this.battle = {
        area: config.area,
        round: 1,
        phase: "PLAYER_SHOOT",
        phaseTimer: 0,
        playerName: this.state.playerName,
        playerAvatar: config.playerAvatar,
        playerMaxHp: config.playerStats.hp,
        playerHp: config.playerStats.hp,
        playerAtk: config.playerStats.atk,
        enemyName: config.enemyName,
        enemyAvatar: config.enemyAvatar,
        enemyMaxHp: config.enemyHp,
        enemyHp: config.enemyHp,
        enemyAtk: config.enemyAtk,
        ammo: 3,
        maxAmmo: 3,
        scopeX: 0.5,
        scopeY: 0.48,
        draggingScope: false,
        lastPointerX: 0,
        lastPointerY: 0,
        recoilOffset: 0,
        enemyTargetX: 0.5,
        enemyTargetY: 0.44,
        enemyMoveDir: 1,
        playerX: w * 0.5,
        playerY: h * 0.72,
        joyDx: 0,
        joyDy: 0,
        enemyFireCooldown: 0.65,
        enemyHesitateTimer: 0,
        covers: [
          { x: w * 0.22, y: h * 0.56, width: w * 0.18, height: 34, hp: 60, maxHp: 60 },
          { x: w * 0.5, y: h * 0.56, width: w * 0.18, height: 34, hp: 60, maxHp: 60 },
          { x: w * 0.78, y: h * 0.56, width: w * 0.18, height: 34, hp: 60, maxHp: 60 }
        ],
        barrel: { x: 0.68, y: 0.52, intact: true },
        pickups: [
          { id: "p_cash", type: "cash", x: w * 0.24, y: h * 0.78, value: 85, collected: false },
          { id: "p_med", type: "medkit", x: w * 0.76, y: h * 0.78, value: 28, collected: false }
        ],
        collectedCash: 0,
        particles: [],
        tracers: []
      };

      if (this.hudPlayerAvatar) this.hudPlayerAvatar.textContent = this.battle.playerAvatar;
      if (this.hudPlayerName) this.hudPlayerName.textContent = this.battle.playerName;
      if (this.hudEnemyAvatar) this.hudEnemyAvatar.textContent = this.battle.enemyAvatar;
      if (this.hudEnemyName) this.hudEnemyName.textContent = this.battle.enemyName;

      this.setPhase("PLAYER_SHOOT");
      this.syncBattleHud();

      cancelAnimationFrame(this.animFrameId);
      this.lastTimestamp = performance.now();
      const loop = (now) => {
        const dt = Math.min(0.05, (now - this.lastTimestamp) / 1000);
        this.lastTimestamp = now;
        this.updateBattle(dt);
        this.renderBattle();
        if (this.battle && this.battle.phase !== "ENDED") {
          this.animFrameId = requestAnimationFrame(loop);
        }
      };
      this.animFrameId = requestAnimationFrame(loop);
    }

    setPhase(newPhase) {
      if (!this.battle) return;
      this.battle.phase = newPhase;
      this.battle.phaseTimer = 0;

      if (newPhase === "PLAYER_SHOOT") {
        this.battle.ammo = this.battle.maxAmmo;
        if (this.phaseBanner) this.phaseBanner.textContent = "ENEMY IS HIDING — AIM & SHOOT";
        if (this.shootingControls) this.shootingControls.classList.remove("hidden");
        if (this.hidingControls) this.hidingControls.classList.add("hidden");
      } else if (newPhase === "ENEMY_SHOOT") {
        if (this.phaseBanner) this.phaseBanner.textContent = "ENEMY IS SHOOTING — HIDE!";
        if (this.shootingControls) this.shootingControls.classList.add("hidden");
        if (this.hidingControls) this.hidingControls.classList.remove("hidden");
        this.battle.enemyFireCooldown = 0.55;
        this.battle.enemyHesitateTimer = Math.random() < 0.35 ? 0.65 : 0;
      }
      this.syncBattleHud();
    }

    showShotCallout(text) {
      if (!this.shotCalloutBanner) return;
      this.shotCalloutBanner.textContent = text;
      this.shotCalloutBanner.classList.remove("hidden");
      setTimeout(() => {
        if (this.shotCalloutBanner) this.shotCalloutBanner.classList.add("hidden");
      }, 950);
    }

    spawnParticles(x, y, color, count = 10) {
      if (!this.battle) return;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 50 + Math.random() * 170;
        this.battle.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          life: 0.45 + Math.random() * 0.35,
          color,
          size: 4 + Math.random() * 5
        });
      }
    }

    firePlayerShot() {
      const b = this.battle;
      if (!b || b.phase !== "PLAYER_SHOOT" || b.ammo <= 0) return;

      b.ammo -= 1;
      b.recoilOffset = 14;
      this.sound.playSniperShot();

      const dx = Math.abs(b.scopeX - b.enemyTargetX);
      const dy = Math.abs(b.scopeY - b.enemyTargetY);
      const hitEnemy = dx < 0.085 && dy < 0.095;

      const bdx = Math.abs(b.scopeX - b.barrel.x);
      const bdy = Math.abs(b.scopeY - b.barrel.y);
      const hitBarrel = b.barrel.intact && bdx < 0.085 && bdy < 0.085;

      if (hitBarrel) {
        b.barrel.intact = false;
        const dmg = Math.round(b.playerAtk * 1.65);
        b.enemyHp = Math.max(0, b.enemyHp - dmg);
        this.sound.playExplosion();
        this.spawnParticles(this.canvas.width * b.barrel.x, this.canvas.height * b.barrel.y, "#ff5722", 22);
        this.showShotCallout(`BARREL SHOT! -${dmg}`);
      } else if (hitEnemy) {
        const isCrit = dy < 0.035;
        const dmg = isCrit ? Math.round(b.playerAtk * 1.4) : b.playerAtk;
        b.enemyHp = Math.max(0, b.enemyHp - dmg);
        this.spawnParticles(this.canvas.width * b.scopeX, this.canvas.height * b.scopeY, "#ffeb3b", 14);
        this.showShotCallout(`${isCrit ? "HEAD/BODY SHOT" : "BODY SHOT"}! -${dmg}`);
      } else {
        this.spawnParticles(this.canvas.width * b.scopeX, this.canvas.height * b.scopeY, "#eceff1", 7);
        this.showShotCallout("MISS!");
      }

      this.syncBattleHud();

      if (b.enemyHp <= 0) {
        this.finishMatch(true);
        return;
      }

      if (b.ammo <= 0) {
        setTimeout(() => {
          if (this.battle && this.battle.phase === "PLAYER_SHOOT") {
            this.setPhase("ENEMY_SHOOT");
          }
        }, 650);
      }
    }

    updateBattle(dt) {
      const b = this.battle;
      if (!b || b.phase === "ENDED") return;

      b.phaseTimer += dt;
      b.recoilOffset = Math.max(0, b.recoilOffset - dt * 65);

      b.particles.forEach((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 320 * dt;
        p.life -= dt;
      });
      b.particles = b.particles.filter((p) => p.life > 0);

      if (b.phase === "PLAYER_SHOOT") {
        b.enemyTargetX += b.enemyMoveDir * 0.09 * dt;
        if (b.enemyTargetX > 0.68) {
          b.enemyTargetX = 0.68;
          b.enemyMoveDir = -1;
        } else if (b.enemyTargetX < 0.32) {
          b.enemyTargetX = 0.32;
          b.enemyMoveDir = 1;
        }

        if (b.phaseTimer > 9.5) {
          this.setPhase("ENEMY_SHOOT");
        }
      } else if (b.phase === "ENEMY_SHOOT") {
        const speed = 175;
        const nextX = Math.max(36, Math.min(this.canvas.width - 36, b.playerX + b.joyDx * speed * dt));
        const nextY = Math.max(this.canvas.height * 0.42, Math.min(this.canvas.height - 140, b.playerY + b.joyDy * speed * dt));

        const blocked = b.covers.some((c) => {
          if (c.hp <= 0) return false;
          return (
            nextX > c.x - c.width / 2 - 14 &&
            nextX < c.x + c.width / 2 + 14 &&
            nextY > c.y - c.height / 2 - 14 &&
            nextY < c.y + c.height / 2 + 14
          );
        });
        if (!blocked) {
          b.playerX = nextX;
          b.playerY = nextY;
        }

        b.pickups.forEach((pk) => {
          if (pk.collected) return;
          const dist = Math.hypot(b.playerX - pk.x, b.playerY - pk.y);
          if (dist < 34) {
            pk.collected = true;
            this.sound.playPickup();
            if (pk.type === "cash") {
              b.collectedCash += pk.value;
              this.showShotCallout(`+${pk.value} CASH!`);
            } else {
              b.playerHp = Math.min(b.playerMaxHp, b.playerHp + pk.value);
              this.showShotCallout(`+${pk.value} HP!`);
              this.syncBattleHud();
            }
          }
        });

        if (b.enemyHesitateTimer > 0) {
          b.enemyHesitateTimer -= dt;
        } else {
          b.enemyFireCooldown -= dt;
          if (b.enemyFireCooldown <= 0) {
            b.enemyFireCooldown = 1.25;
            const originX = this.canvas.width * 0.5;
            const originY = this.canvas.height * 0.24;
            const targetX = b.playerX + (Math.random() - 0.5) * 44;
            const targetY = b.playerY;

            b.tracers.push({ x1: originX, y1: originY, x2: targetX, y2: targetY, alpha: 1 });

            const hitCover = b.covers.find(
              (c) =>
                c.hp > 0 &&
                targetX > c.x - c.width / 2 &&
                targetX < c.x + c.width / 2 &&
                targetY >= c.y - 12
            );

            if (hitCover) {
              hitCover.hp = Math.max(0, hitCover.hp - 24);
              this.sound.playBrickBreak();
              this.spawnParticles(targetX, hitCover.y, "#90a4ae", 8);
              if (hitCover.hp === 0) {
                this.showShotCallout("COVER DESTROYED!");
              }
            } else {
              const dmg = Math.max(6, Math.round(b.enemyAtk * 0.35));
              b.playerHp = Math.max(0, b.playerHp - dmg);
              this.sound.playPlayerHit();
              this.spawnParticles(b.playerX, b.playerY, "#ff5252", 10);
              this.showShotCallout(`HIT! -${dmg} HP`);
              this.syncBattleHud();

              if (b.playerHp <= 0) {
                this.finishMatch(false);
                return;
              }
            }
          }
        }

        if (b.phaseTimer > 6.5) {
          b.round += 1;
          this.setPhase("PLAYER_SHOOT");
        }
      }

      b.tracers.forEach((tr) => {
        tr.alpha -= dt * 3.5;
      });
      b.tracers = b.tracers.filter((tr) => tr.alpha > 0);
    }

    renderBattle() {
      const b = this.battle;
      const ctx = this.ctx;
      const w = this.canvas ? this.canvas.width : 390;
      const h = this.canvas ? this.canvas.height : 680;
      if (!b || !ctx) return;

      ctx.clearRect(0, 0, w, h);

      if (b.phase === "PLAYER_SHOOT") {
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.55);
        skyGrad.addColorStop(0, "#29b6f6");
        skyGrad.addColorStop(1, "#b3e5fc");
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h * 0.55);

        ctx.fillStyle = "#0288d1";
        ctx.fillRect(0, h * 0.45, w, h * 0.12);

        const sandGrad = ctx.createLinearGradient(0, h * 0.55, 0, h);
        sandGrad.addColorStop(0, "#f5d79f");
        sandGrad.addColorStop(1, "#d9ad68");
        ctx.fillStyle = sandGrad;
        ctx.fillRect(0, h * 0.55, w, h * 0.45);

        const ex = b.enemyTargetX * w;
        const ey = b.enemyTargetY * h;
        ctx.font = "34px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(b.enemyAvatar, ex, ey);

        if (b.barrel.intact) {
          const bx = b.barrel.x * w;
          const by = b.barrel.y * h;
          ctx.fillStyle = "#c62828";
          ctx.fillRect(bx - 16, by - 22, 32, 44);
          ctx.fillStyle = "#ffeb3b";
          ctx.font = "bold 12px sans-serif";
          ctx.fillText("TNT", bx, by + 2);
        }

        const cx = w * 0.5;
        const cy = h * 0.48 + b.recoilOffset;
        const radius = Math.min(w, h) * 0.36;

        ctx.save();
        ctx.fillStyle = "rgba(5, 8, 12, 0.86)";
        ctx.beginPath();
        ctx.rect(0, 0, w, h);
        ctx.arc(cx, cy, radius, 0, Math.PI * 2, true);
        ctx.fill();

        ctx.strokeStyle = "#111820";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.moveTo(cx - radius, cy);
        ctx.lineTo(cx + radius, cy);
        ctx.moveTo(cx, cy - radius);
        ctx.lineTo(cx, cy + radius);
        ctx.stroke();

        ctx.fillStyle = "#ff1744";
        ctx.beginPath();
        ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        const sky = ctx.createLinearGradient(0, 0, 0, h * 0.36);
        sky.addColorStop(0, "#29b6f6");
        sky.addColorStop(1, "#b3e5fc");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h * 0.36);

        ctx.fillStyle = "#0277bd";
        ctx.fillRect(0, h * 0.28, w, h * 0.11);

        const sand = ctx.createLinearGradient(0, h * 0.39, 0, h);
        sand.addColorStop(0, "#f5d79f");
        sand.addColorStop(1, "#d9ad68");
        ctx.fillStyle = sand;
        ctx.fillRect(0, h * 0.39, w, h * 0.61);

        ctx.font = "28px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(b.enemyAvatar, w * 0.5, h * 0.24);

        b.pickups.forEach((pk) => {
          if (pk.collected) return;
          ctx.font = "24px sans-serif";
          ctx.fillText(pk.type === "cash" ? "💵" : "🩺", pk.x, pk.y);
        });

        b.covers.forEach((c) => {
          if (c.hp <= 0) return;
          ctx.fillStyle = "#78909c";
          ctx.fillRect(c.x - c.width / 2, c.y - c.height / 2, c.width, c.height);
          ctx.strokeStyle = "#37474f";
          ctx.lineWidth = 2;
          ctx.strokeRect(c.x - c.width / 2, c.y - c.height / 2, c.width, c.height);
        });

        ctx.font = "34px sans-serif";
        ctx.fillText(b.playerAvatar, b.playerX, b.playerY);

        b.tracers.forEach((tr) => {
          ctx.save();
          ctx.strokeStyle = `rgba(255, 23, 68, ${Math.max(0, tr.alpha)})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(tr.x1, tr.y1);
          ctx.lineTo(tr.x2, tr.y2);
          ctx.stroke();
          ctx.restore();
        });
      }

      b.particles.forEach((p) => {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      });
    }

    syncBattleHud() {
      const b = this.battle;
      if (!b) return;
      const pPct = Math.max(0, Math.min(100, (b.playerHp / b.playerMaxHp) * 100));
      const ePct = Math.max(0, Math.min(100, (b.enemyHp / b.enemyMaxHp) * 100));

      if (this.playerHpFill) this.playerHpFill.style.width = `${pPct}%`;
      if (this.playerHpText) this.playerHpText.textContent = String(b.playerHp);
      if (this.enemyHpFill) this.enemyHpFill.style.width = `${ePct}%`;
      if (this.enemyHpText) this.enemyHpText.textContent = String(b.enemyHp);
      if (this.roundBadge) this.roundBadge.textContent = `ROUND ${b.round}`;

      if (this.ammoIndicatorRow) {
        this.ammoIndicatorRow.innerHTML = "";
        for (let i = 0; i < b.maxAmmo; i++) {
          const pip = document.createElement("span");
          pip.className = `bullet-pip ${i >= b.ammo ? "spent" : ""}`;
          this.ammoIndicatorRow.appendChild(pip);
        }
      }
    }

    finishMatch(won) {
      const b = this.battle;
      if (!b || b.phase === "ENDED") return;
      b.phase = "ENDED";
      cancelAnimationFrame(this.animFrameId);

      const cashEarned = (won ? b.area.rewardCash : 35) + b.collectedCash;
      const trophyDelta = won ? b.area.rewardTrophies : -15;

      this.state.cash += cashEarned;
      this.state.trophies = Math.max(0, this.state.trophies + trophyDelta);
      this.state.matchesCompleted += 1;

      this.sound.playVictory(won);
      this.syncAllUi();

      if (this.resultCelebrationArt) this.resultCelebrationArt.textContent = won ? "🏆🔫" : "💥";
      if (this.resultTitle) {
        this.resultTitle.textContent = won ? "VICTORY!" : "DEFEAT!";
        this.resultTitle.classList.toggle("defeat", !won);
      }
      if (this.resultSubtitle) {
        this.resultSubtitle.textContent = won
          ? `${b.enemyName} eliminated in ${b.area.name}!`
          : `Outgunned by ${b.enemyName}. Upgrade gear & try again!`;
      }

      if (this.rewardCashText) this.rewardCashText.textContent = `+${cashEarned}`;
      if (this.rewardTrophyText) this.rewardTrophyText.textContent = trophyDelta >= 0 ? `+${trophyDelta}` : String(trophyDelta);
      if (this.totalCashAfter) this.totalCashAfter.textContent = formatCompactNumber(this.state.cash);
      if (this.totalTrophiesAfter) this.totalTrophiesAfter.textContent = String(this.state.trophies);

      this.showScreen("result");
    }

    resizeCanvas() {
      if (!this.canvas || !this.canvas.parentElement) return;
      const rect = this.canvas.parentElement.getBoundingClientRect();
      this.canvas.width = Math.max(300, Math.floor(rect.width || 390));
      this.canvas.height = Math.max(460, Math.floor(rect.height || 680));
    }

    /* ----------------------------------------------------------------------
       7. EVENT BINDINGS
       ---------------------------------------------------------------------- */
    bindEvents() {
      if (this.soundToggleBtn) {
        this.soundToggleBtn.addEventListener("click", () => {
          const nextMuted = !this.sound.muted;
          this.sound.setMuted(nextMuted);
          this.soundToggleBtn.textContent = nextMuted ? "🔇" : "🔊";
          if (!nextMuted) {
            this.sound.unlock();
            this.sound.playUiClick();
          }
        });
      }

      document.querySelectorAll(".nav-btn[data-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.sound.playUiClick();
          const targetTab = btn.dataset.tab;
          document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          document.querySelectorAll(".tab-panel").forEach((p) => {
            p.classList.toggle("active", p.id === targetTab);
          });
          this.syncAllUi();
        });
      });

      const squadBtn = document.getElementById("lockedSquadTabBtn");
      if (squadBtn) {
        squadBtn.addEventListener("click", () => {
          this.sound.playUiClick();
          this.showToast("Squad mode locked!");
        });
      }

      if (this.nextAreaBtn) {
        this.nextAreaBtn.addEventListener("click", () => {
          this.sound.playUiClick();
          this.state.areaIndex = (this.state.areaIndex + 1) % AREAS.length;
          this.syncAllUi();
        });
      }

      if (this.upgradeGunBtn) {
        this.upgradeGunBtn.addEventListener("click", () => {
          this.sound.playUiClick();
          const gun = this.getEquippedItem("weapon");
          if (!gun) return;
          const cost = getGearUpgradeCost(gun);
          if (this.state.cash < cost) {
            this.showToast(`Need ${cost} Cash to upgrade!`);
            return;
          }
          this.state.cash -= cost;
          gun.level = Math.min(gun.maxLevel, gun.level + 1);
          gun.atk += 6 + Math.floor(gun.level * 1.5);
          this.sound.playPickup();
          this.showToast(`${gun.name} upgraded to LV ${gun.level}!`);
          this.syncAllUi();
        });
      }

      if (this.startMatchBtn) {
        this.startMatchBtn.addEventListener("click", () => this.startMatchmaking());
      }

      const qCash = document.getElementById("quickFreeCashBtn");
      if (qCash) {
        qCash.addEventListener("click", () => {
          this.sound.playPickup();
          this.state.cash += 150;
          this.showToast("+150 Free Cash!");
          this.syncAllUi();
        });
      }

      const qGift = document.getElementById("quickFreeGiftBtn");
      if (qGift) {
        qGift.addEventListener("click", () => this.openChest("militar"));
      }

      ["quickSantaBtn", "quickStarterBtn", "quickNoAdsBtn"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
          el.addEventListener("click", () => {
            const tabBtn = document.querySelector('.nav-btn[data-tab="tabShop"]');
            if (tabBtn) tabBtn.click();
          });
        }
      });

      const sCash = document.getElementById("shopFreeCashBtn");
      if (sCash) {
        sCash.addEventListener("click", () => {
          this.sound.playPickup();
          this.state.cash += 150;
          this.showToast("+150 Free Cash!");
          this.syncAllUi();
        });
      }

      const sGems = document.getElementById("shopFreeGemsBtn");
      if (sGems) {
        sGems.addEventListener("click", () => {
          this.sound.playPickup();
          this.state.gems += 2;
          this.showToast("+2 Free Gems!");
          this.syncAllUi();
        });
      }

      const sGift = document.getElementById("shopFreeGiftBtn");
      if (sGift) {
        sGift.addEventListener("click", () => this.openChest("militar"));
      }

      document.querySelectorAll("[data-open-chest]").forEach((btn) => {
        btn.addEventListener("click", () => this.openChest(btn.dataset.openChest));
      });

      document.querySelectorAll("[data-buy-bundle]").forEach((btn) => {
        btn.addEventListener("click", () => this.buyBundle(btn.dataset.buyBundle));
      });

      document.querySelectorAll(".gear-slot").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.sound.playUiClick();
          this.state.activeGearSlot = btn.dataset.slot;
          const eq = this.getEquippedItem(btn.dataset.slot);
          if (eq) this.state.selectedGearId = eq.id;
          this.renderGearTab();
        });
      });

      if (this.filterRarityBtn) {
        this.filterRarityBtn.addEventListener("click", () => {
          this.sound.playUiClick();
          const order = ["all", "common", "rare", "epic"];
          const next = order[(order.indexOf(this.state.rarityFilter) + 1) % order.length];
          this.state.rarityFilter = next;
          this.filterRarityBtn.textContent = `▼ by RARITY: ${next.toUpperCase()}`;
          this.renderGearTab();
        });
      }

      if (this.upgradeSelectedGearBtn) {
        this.upgradeSelectedGearBtn.addEventListener("click", () => {
          this.sound.playUiClick();
          const item = this.state.gear.find((g) => g.id === this.state.selectedGearId);
          if (!item) return;
          const cost = getGearUpgradeCost(item);
          if (this.state.cash < cost) {
            this.showToast(`Need ${cost} Cash!`);
            return;
          }
          this.state.cash -= cost;
          item.level = Math.min(item.maxLevel, item.level + 1);
          if (item.atk > 0) item.atk += 6;
          if (item.hp > 0) item.hp += 4;
          this.sound.playPickup();
          this.showToast(`${item.name} → LV ${item.level}!`);
          this.syncAllUi();
        });
      }

      if (this.mergeSelectedGearBtn) {
        this.mergeSelectedGearBtn.addEventListener("click", () => {
          this.sound.playUiClick();
          const item = this.state.gear.find((g) => g.id === this.state.selectedGearId);
          if (!item) return;
          const mergeCost = 500;
          if (this.state.cash < mergeCost) {
            this.showToast(`Need ${mergeCost} Cash to Merge!`);
            return;
          }
          this.state.cash -= mergeCost;
          item.level = Math.min(item.maxLevel, item.level + 2);
          if (item.atk > 0) item.atk += 10;
          if (item.hp > 0) item.hp += 8;
          if (item.rarity === "common") item.rarity = "rare";
          else if (item.rarity === "rare") item.rarity = "epic";
          this.sound.playPickup();
          this.showToast(`Merged ${item.name} (${item.rarity.toUpperCase()})!`);
          this.syncAllUi();
        });
      }

      if (this.skinActionBtn) {
        this.skinActionBtn.addEventListener("click", () => this.handleSkinAction());
      }

      if (this.cancelMatchmakingBtn) {
        this.cancelMatchmakingBtn.addEventListener("click", () => {
          clearTimeout(this.matchTimer);
          this.showScreen("menu");
        });
      }

      if (this.quitMatchBtn) {
        this.quitMatchBtn.addEventListener("click", () => {
          if (this.battle) this.battle.phase = "ENDED";
          cancelAnimationFrame(this.animFrameId);
          this.showScreen("menu");
        });
      }

      if (this.fireShotBtn) {
        this.fireShotBtn.addEventListener("click", () => this.firePlayerShot());
      }

      if (this.canvas) {
        this.canvas.addEventListener("pointerdown", (e) => {
          const b = this.battle;
          if (!b || b.phase !== "PLAYER_SHOOT") return;
          this.sound.unlock();
          b.draggingScope = true;
          b.lastPointerX = e.clientX;
          b.lastPointerY = e.clientY;
        });
      }

      window.addEventListener("pointermove", (e) => {
        const b = this.battle;
        if (!b || !b.draggingScope || b.phase !== "PLAYER_SHOOT" || !this.canvas) return;
        const dx = (e.clientX - b.lastPointerX) / Math.max(1, this.canvas.clientWidth);
        const dy = (e.clientY - b.lastPointerY) / Math.max(1, this.canvas.clientHeight);
        b.lastPointerX = e.clientX;
        b.lastPointerY = e.clientY;
        b.scopeX = Math.max(0.12, Math.min(0.88, b.scopeX + dx * 1.35));
        b.scopeY = Math.max(0.18, Math.min(0.82, b.scopeY + dy * 1.35));
      });

      window.addEventListener("pointerup", () => {
        if (this.battle) this.battle.draggingScope = false;
      });

      let joyActive = false;
      const maxJoyRadius = 34;

      const updateJoystick = (clientX, clientY) => {
        if (!this.joystickZone || !this.joystickKnob) return;
        const rect = this.joystickZone.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxJoyRadius) {
          dx = (dx / dist) * maxJoyRadius;
          dy = (dy / dist) * maxJoyRadius;
        }
        this.joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
        if (this.battle) {
          this.battle.joyDx = dx / maxJoyRadius;
          this.battle.joyDy = dy / maxJoyRadius;
        }
      };

      const resetJoystick = () => {
        joyActive = false;
        if (this.joystickKnob) this.joystickKnob.style.transform = "translate(0px, 0px)";
        if (this.battle) {
          this.battle.joyDx = 0;
          this.battle.joyDy = 0;
        }
      };

      if (this.joystickZone) {
        this.joystickZone.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          this.sound.unlock();
          joyActive = true;
          this.joystickZone.setPointerCapture(e.pointerId);
          updateJoystick(e.clientX, e.clientY);
        });

        this.joystickZone.addEventListener("pointermove", (e) => {
          if (!joyActive) return;
          e.stopPropagation();
          updateJoystick(e.clientX, e.clientY);
        });

        this.joystickZone.addEventListener("pointerup", (e) => {
          e.stopPropagation();
          resetJoystick();
        });

        this.joystickZone.addEventListener("pointercancel", resetJoystick);
      }

      if (this.collectRewardBtn) {
        this.collectRewardBtn.addEventListener("click", () => {
          this.sound.playUiClick();
          this.showScreen("menu");
          this.syncAllUi();
        });
      }

      window.addEventListener("resize", () => {
        if (this.screens.gameplay && this.screens.gameplay.classList.contains("active")) {
          this.resizeCanvas();
        }
      });
    }
  }

  function bootGame() {
    if (window.__shootAndHideBooted) return;
    window.__shootAndHideBooted = true;
    new ShootAndHideGame();
  }

  if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", bootGame);
  } else {
    bootGame();
  }
})();
