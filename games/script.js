/* ==========================================================================
   SHOOT & HIDE 3D - Three.js + Dying.fbx Character Engine (script.js)
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "shoot_and_hide_3d_state_v1";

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
          if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
      } catch (_) {}
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
    }

    noise(duration = 0.25) {
      if (!this.ctx) return null;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      return buf;
    }

    playUiClick() {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.exponentialRampToValueAtTime(310, now + 0.045);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.connect(g);
        g.connect(this.ctx.destination);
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
        const src = this.ctx.createBufferSource();
        src.buffer = this.noise(0.28);
        const bp = this.ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(1750, now);
        bp.frequency.exponentialRampToValueAtTime(240, now + 0.26);
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.45, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
        src.connect(bp);
        bp.connect(ng);
        ng.connect(this.ctx.destination);
        src.start(now);
        src.stop(now + 0.28);

        const osc = this.ctx.createOscillator();
        const og = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(36, now + 0.2);
        og.gain.setValueAtTime(0.42, now);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
        osc.connect(og);
        og.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.22);

        setTimeout(() => this.playBoltCycle(), 230);
      } catch (_) {}
    }

    playBoltCycle() {
      if (this.muted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        [1200, 1750].forEach((f, idx) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          const t = now + idx * 0.06;
          osc.type = "square";
          osc.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0.05, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
          osc.connect(g);
          g.connect(this.ctx.destination);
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
        const src = this.ctx.createBufferSource();
        src.buffer = this.noise(0.65);
        const lp = this.ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(720, now);
        lp.frequency.exponentialRampToValueAtTime(70, now + 0.62);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.58, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.64);
        src.connect(lp);
        lp.connect(g);
        g.connect(this.ctx.destination);
        src.start(now);
        src.stop(now + 0.65);
      } catch (_) {}
    }

    playBrickBreak() {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noise(0.22);
        const bp = this.ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(940, now);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.25, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.ctx.destination);
        src.start(now);
        src.stop(now + 0.23);
      } catch (_) {}
    }

    playPlayerHit() {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(195, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.18);
        g.gain.setValueAtTime(0.26, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
        osc.connect(g);
        g.connect(this.ctx.destination);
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
        [587.33, 880].forEach((f, i) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          const t = now + i * 0.07;
          osc.type = "sine";
          osc.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0.12, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
          osc.connect(g);
          g.connect(this.ctx.destination);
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
        notes.forEach((f, idx) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          const t = now + idx * 0.11;
          osc.type = isWin ? "triangle" : "sawtooth";
          osc.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0.14, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
          osc.connect(g);
          g.connect(this.ctx.destination);
          osc.start(t);
          osc.stop(t + 0.24);
        });
      } catch (_) {}
    }
  }

  const AREAS = [
    { id: "area_1", code: "AREA 1", name: "Beach", enemyScale: 1.0, rewardCash: 159, rewardTrophies: 102, skyColor: 0x6ec6ff },
    { id: "area_2", code: "AREA 2", name: "Snow Outpost", enemyScale: 1.25, rewardCash: 240, rewardTrophies: 125, skyColor: 0x90caf9 },
    { id: "area_3", code: "AREA 3", name: "Coastal Ruins", enemyScale: 1.55, rewardCash: 360, rewardTrophies: 150, skyColor: 0x4fc3f7 }
  ];

  const SKINS_CATALOG = [
    { id: "skin_man", name: "Man", emoji: "🧑", rarity: "common", baseUnlockCash: 0, shirt: 0x1e293b, pants: 0x4b5563 },
    { id: "skin_scout", name: "Scout", emoji: "🧑‍🚀", rarity: "common", baseUnlockCash: 1200, shirt: 0x0f766e, pants: 0x334155 },
    { id: "skin_striker", name: "Striker", emoji: "🧔", rarity: "rare", baseUnlockCash: 3000, shirt: 0x991b1b, pants: 0x27272a },
    { id: "skin_santa", name: "Santa Ops", emoji: "🎅", rarity: "rare", baseUnlockCash: 5500, shirt: 0xdc2626, pants: 0x111827 },
    { id: "skin_viper", name: "Viper", emoji: "🥷", rarity: "rare", baseUnlockCash: 9000, shirt: 0x18181b, pants: 0x1f2937 },
    { id: "skin_ghost", name: "Ghost", emoji: "👻", rarity: "epic", baseUnlockCash: 14000, shirt: 0xe2e8f0, pants: 0x475569 },
    { id: "skin_titan", name: "Titan", emoji: "🤖", rarity: "epic", baseUnlockCash: 21000, shirt: 0x0284c7, pants: 0x1e293b },
    { id: "skin_ace", name: "Ace", emoji: "🕵️", rarity: "epic", baseUnlockCash: 30000, shirt: 0x374151, pants: 0x111827 }
  ];

  const INITIAL_GEAR = [
    { id: "gear_rifle_1", slot: "weapon", name: "Marksman Rifle", emoji: "🔫", rarity: "common", level: 1, maxLevel: 20, atk: 25, hp: 0 },
    { id: "gear_shorts_1", slot: "pants", name: "Field Shorts", emoji: "🩳", rarity: "common", level: 2, maxLevel: 20, atk: 0, hp: 7 },
    { id: "gear_vest_1", slot: "vest", name: "Tactical Vest", emoji: "🦺", rarity: "common", level: 1, maxLevel: 20, atk: 0, hp: 100 },
    { id: "gear_helm_1", slot: "helmet", name: "Recon Cap", emoji: "⛑️", rarity: "common", level: 1, maxLevel: 20, atk: 0, hp: 0 },
    { id: "gear_gloves_1", slot: "gloves", name: "Grip Gloves", emoji: "🧤", rarity: "common", level: 1, maxLevel: 20, atk: 0, hp: 0 },
    { id: "gear_boots_1", slot: "boots", name: "Sand Boots", emoji: "🥾", rarity: "common", level: 1, maxLevel: 20, atk: 0, hp: 0 }
  ];

  const RARITY_MULTIPLIER = { common: 1.0, rare: 1.75, epic: 2.8 };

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

  class ShootAndHide3DGame {
    constructor() {
      this.sound = new SoundEngine();
      this.state = this.loadState();
      this.matchTimer = null;
      this.animFrameId = null;
      this.lastTimestamp = 0;
      this.toastTimer = null;
      this.menuEntered = false;
      this.battle = null;

      // Three.js objects
      this.scene = null;
      this.camera = null;
      this.renderer = null;

      // Preloaded Dying.fbx template & clip
      this.cachedFbxModel = null;
      this.cachedFbxClip = null;
      this.fbxLoadPromise = null;

      this.cacheDom();
      this.bindEvents();
      this.renderShopGrids();
      this.preloadDyingFbx();
      this.runLoadingSequence();
    }

    preloadDyingFbx() {
      if (this.fbxLoadPromise) return this.fbxLoadPromise;
      this.fbxLoadPromise = new Promise((resolve) => {
        if (!window.THREE || !THREE.FBXLoader) {
          resolve(null);
          return;
        }
        const loader = new THREE.FBXLoader();
        loader.load(
          "Dying.fbx",
          (fbx) => {
            // Normalize scale so Mixamo character fits ~2.1 units tall in scene
            const box = new THREE.Box3().setFromObject(fbx);
            const size = new THREE.Vector3();
            box.getSize(size);
            const targetHeight = 2.15;
            const scaleFactor = size.y > 0 ? targetHeight / size.y : 0.012;
            fbx.scale.setScalar(scaleFactor);

            // Recompute bounding box after scaling to align feet to y = 0
            const scaledBox = new THREE.Box3().setFromObject(fbx);
            fbx.position.y = -scaledBox.min.y;

            // Face away from camera toward enemy island (-Z)
            fbx.rotation.y = Math.PI;

            fbx.traverse((child) => {
              if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
              }
            });

            this.cachedFbxModel = fbx;
            this.cachedFbxClip = fbx.animations && fbx.animations.length > 0 ? fbx.animations[0] : null;
            resolve({ fbx, clip: this.cachedFbxClip });
          },
          undefined,
          () => {
            resolve(null);
          }
        );
      });
      return this.fbxLoadPromise;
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

      this.threeHost = document.getElementById("threeCanvasHost");
      this.scopeOverlay3D = document.getElementById("scopeOverlay3D");
      this.scopeRing3D = document.getElementById("scopeRing3D");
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
      if (name !== "gameplay" && this.scopeOverlay3D) {
        this.scopeOverlay3D.style.display = "none";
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
        { pct: 30, text: "INITIALIZING THREE.JS 3D..." },
        { pct: 65, text: "LOADING DYING.FBX CHARACTER..." },
        { pct: 100, text: "READY!" }
      ];
      let idx = 0;
      const fallback = setTimeout(() => this.enterMainMenuOnce(), 1500);
      const tick = () => {
        if (idx >= steps.length) {
          clearTimeout(fallback);
          this.enterMainMenuOnce();
          return;
        }
        const s = steps[idx++];
        if (this.loadingBarFill) this.loadingBarFill.style.width = `${s.pct}%`;
        if (this.loadingStatusText) this.loadingStatusText.textContent = s.text;
        setTimeout(tick, 180);
      };
      setTimeout(tick, 120);
    }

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
      return { atk: Math.max(10, atk), hp: Math.max(80, hp) };
    }

    getSelectedSkin() {
      return SKINS_CATALOG.find((s) => s.id === this.state.selectedSkinId) || SKINS_CATALOG[0];
    }

    syncAllUi() {
      if (this.hudTrophies) this.hudTrophies.textContent = String(this.state.trophies);
      if (this.hudCash) this.hudCash.textContent = formatCompactNumber(this.state.cash);
      if (this.hudGems) this.hudGems.textContent = String(this.state.gems);

      const skin = this.getSelectedSkin();
      if (this.menuPlayerAvatar) this.menuPlayerAvatar.textContent = skin.emoji;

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
        if (this.equippedGunLevel) this.equippedGunLevel.textContent = `LV ${gun.level}`;
        if (this.equippedGunName) this.equippedGunName.textContent = gun.name;
        if (this.upgradeCurrentDmg) this.upgradeCurrentDmg.textContent = String(gun.atk);
        if (this.upgradeGainDmg) this.upgradeGainDmg.textContent = `+${gain}`;
        if (this.upgradeGunCost) this.upgradeGunCost.textContent = String(getGearUpgradeCost(gun));
      }

      if (this.state.noAdsOwned && this.noAdsStatusText && this.buyNoAdsBtn) {
        this.noAdsStatusText.textContent = "Purchased — Forced ads removed!";
        this.buyNoAdsBtn.textContent = "OWNED";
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
          btn.innerHTML = `<div class="tile-art">💵</div><div class="tile-title">${pack.cash}</div><div class="tile-cta">💎 ${pack.gems}</div>`;
          btn.addEventListener("click", () => {
            this.sound.playUiClick();
            if (this.state.gems < pack.gems) return this.showToast("Not enough Gems!");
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
          btn.innerHTML = `<div class="tile-art">💎</div><div class="tile-title">${pack.gems}</div><div class="tile-cta">${pack.inr} INR</div>`;
          btn.addEventListener("click", () => {
            this.sound.playUiClick();
            this.state.gems += pack.gems;
            this.sound.playPickup();
            this.showToast(`Added +${pack.gems} Gems!`);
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
      this.sound.playPickup();
      this.showToast(`${tier.toUpperCase()} Chest: +${cashBonus} Cash & +${gemBonus} Gems!`);
      this.syncAllUi();
    }

    buyBundle(bundleId) {
      this.sound.playUiClick();
      if (bundleId === "santa") {
        this.state.cash += 3500;
        this.state.gems += 25;
        if (!this.state.unlockedSkinIds.includes("skin_santa")) this.state.unlockedSkinIds.push("skin_santa");
        const gun = this.getEquippedItem("weapon");
        if (gun) { gun.atk += 12; gun.level += 1; }
        this.showToast("SANTA BUNDLE unlocked!");
      } else if (bundleId === "starter") {
        this.state.cash += 15000;
        this.state.gems += 20;
        this.showToast("STARTER PACK added!");
      } else if (bundleId === "weapon") {
        this.state.cash += 4000;
        const gun = this.getEquippedItem("weapon");
        if (gun) { gun.atk += 18; gun.rarity = "rare"; }
        this.showToast("WEAPON PACK upgraded rifle!");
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
      const skin = this.getSelectedSkin();
      if (this.gearVisualPreview) this.gearVisualPreview.textContent = skin.emoji;
      if (this.gearOverrideNote) this.gearOverrideNote.textContent = `${skin.name} skin • 3D Dying.fbx Active`;
      if (this.gearTotalAtk) this.gearTotalAtk.textContent = String(stats.atk);
      if (this.gearTotalHp) this.gearTotalHp.textContent = String(stats.hp);
      if (this.gearBadgeCount) this.gearBadgeCount.textContent = String(this.state.gear.length);

      document.querySelectorAll(".gear-slot").forEach((btn) => {
        btn.classList.toggle("active-slot", btn.dataset.slot === this.state.activeGearSlot);
      });

      const filtered = this.state.gear.filter((item) => {
        const sOk = item.slot === this.state.activeGearSlot;
        const rOk = this.state.rarityFilter === "all" || item.rarity === this.state.rarityFilter;
        return sOk && rOk;
      });

      const selected = this.state.gear.find((g) => g.id === this.state.selectedGearId) || filtered[0];
      if (selected) {
        this.state.selectedGearId = selected.id;
        if (this.selectedGearTitle) this.selectedGearTitle.textContent = `${selected.name} (LV ${selected.level}/${selected.maxLevel})`;
        if (this.selectedGearStat) this.selectedGearStat.textContent = selected.atk > 0 ? `ATK ${selected.atk} → +6` : `HP ${selected.hp} → +4`;
        if (this.selectedGearCost) this.selectedGearCost.textContent = String(getGearUpgradeCost(selected));
      }

      if (!this.gearInventoryList) return;
      this.gearInventoryList.innerHTML = "";
      filtered.forEach((item) => {
        const isEq = this.state.equipped[item.slot] === item.id;
        const row = document.createElement("div");
        row.className = `inv-item ${selected && selected.id === item.id ? "selected" : ""}`;
        row.innerHTML = `
          <div class="inv-left">
            <span class="inv-ico">${item.emoji}</span>
            <div>
              <div class="inv-name">${item.name} ${isEq ? "✅" : ""}</div>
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
      const idx = Math.max(0, SKINS_CATALOG.findIndex((s) => s.id === this.state.previewSkinId));
      const skin = SKINS_CATALOG[idx];
      const unlocked = this.state.unlockedSkinIds.includes(skin.id);
      const equipped = this.state.selectedSkinId === skin.id;
      const cost = getSkinUnlockCost(skin, idx);

      if (this.skinPreviewTag) this.skinPreviewTag.textContent = skin.rarity.toUpperCase();
      if (this.skinVisualStage) this.skinVisualStage.textContent = skin.emoji;
      if (this.skinPreviewName) this.skinPreviewName.textContent = skin.name;

      if (this.skinActionBtn) {
        this.skinActionBtn.classList.remove("is-selected");
        if (equipped) {
          this.skinActionBtn.textContent = "SELECTED";
          this.skinActionBtn.classList.add("is-selected");
        } else if (unlocked) {
          this.skinActionBtn.textContent = "EQUIP SKIN";
        } else {
          this.skinActionBtn.textContent = `UNLOCK • 💵 ${formatCompactNumber(cost)}`;
        }
      }

      if (!this.skinsGrid) return;
      this.skinsGrid.innerHTML = "";
      SKINS_CATALOG.forEach((s) => {
        const isUnl = this.state.unlockedSkinIds.includes(s.id);
        const isAct = this.state.selectedSkinId === s.id;
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = `skin-tile ${isAct ? "active" : ""} ${!isUnl ? "locked" : ""}`;
        tile.innerHTML = `${!isUnl ? '<span class="skin-lock-badge">🔒</span>' : ""}<span class="skin-tile-art">${s.emoji}</span><span class="skin-tile-name">${s.name}</span>`;
        tile.addEventListener("click", () => {
          this.sound.playUiClick();
          this.state.previewSkinId = s.id;
          if (isUnl) this.state.selectedSkinId = s.id;
          this.syncAllUi();
        });
        this.skinsGrid.appendChild(tile);
      });
    }

    handleSkinAction() {
      this.sound.playUiClick();
      const idx = Math.max(0, SKINS_CATALOG.findIndex((s) => s.id === this.state.previewSkinId));
      const skin = SKINS_CATALOG[idx];
      if (this.state.unlockedSkinIds.includes(skin.id)) {
        this.state.selectedSkinId = skin.id;
        this.showToast(`${skin.name} equipped!`);
        this.syncAllUi();
        return;
      }
      const cost = getSkinUnlockCost(skin, idx);
      if (this.state.cash < cost) return this.showToast(`Need ${cost} Cash!`);
      this.state.cash -= cost;
      this.state.unlockedSkinIds.push(skin.id);
      this.state.selectedSkinId = skin.id;
      this.sound.playPickup();
      this.showToast(`Unlocked ${skin.name}!`);
      this.syncAllUi();
    }

    startMatchmaking() {
      this.sound.playUiClick();
      this.showScreen("matchmaking");
      if (this.findingBox) this.findingBox.classList.remove("hidden");
      if (this.vsBox) this.vsBox.classList.add("hidden");

      const stats = this.getPlayerStats();
      const skin = this.getSelectedSkin();
      const area = AREAS[this.state.areaIndex % AREAS.length];
      const rivals = [
        { name: "Mandla Rage", avatar: "😎", trophies: 295, atk: 60, hp: 150 },
        { name: "CoastalViper", avatar: "🥷", trophies: 410, atk: 42, hp: 130 },
        { name: "FrostSniper", avatar: "🧑‍🚀", trophies: 340, atk: 50, hp: 140 }
      ];
      const rival = rivals[Math.floor(Math.random() * rivals.length)];
      const enemyHp = Math.round(rival.hp * area.enemyScale);
      const enemyAtk = Math.round(rival.atk * area.enemyScale);

      if (this.vsPlayerAvatar) this.vsPlayerAvatar.textContent = skin.emoji;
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
          this.begin3DGameplay({ area, stats, skin, rival, enemyHp, enemyAtk });
        }, 1250);
      }, 1150);
    }

    initThreeScene(area) {
      if (!window.THREE || !this.threeHost) return null;
      this.threeHost.innerHTML = "";

      const width = Math.max(300, this.threeHost.clientWidth || window.innerWidth);
      const height = Math.max(460, this.threeHost.clientHeight || window.innerHeight);

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(area.skyColor);
      this.scene.fog = new THREE.Fog(area.skyColor, 18, 52);

      this.camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
      this.camera.position.set(0, 5.5, 11);
      this.camera.lookAt(0, 1, -3);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      this.renderer.setSize(width, height);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.threeHost.appendChild(this.renderer.domElement);

      // Lighting
      const hemi = new THREE.HemisphereLight(0xffffff, 0xd4a373, 1.0);
      this.scene.add(hemi);
      const dir = new THREE.DirectionalLight(0xfff5e4, 1.15);
      dir.position.set(8, 14, 10);
      dir.castShadow = true;
      this.scene.add(dir);

      // Sea
      const sea = new THREE.Mesh(
        new THREE.PlaneGeometry(80, 60),
        new THREE.MeshStandardMaterial({ color: 0x0288d1, roughness: 0.35 })
      );
      sea.rotation.x = -Math.PI / 2;
      sea.position.set(0, -0.2, -14);
      this.scene.add(sea);

      // Beach Sand
      const sand = new THREE.Mesh(
        new THREE.BoxGeometry(22, 0.6, 16),
        new THREE.MeshStandardMaterial({ color: 0xf4d58d, roughness: 0.9 })
      );
      sand.position.set(0, -0.3, 2);
      sand.receiveShadow = true;
      this.scene.add(sand);

      // Distant Island + Palm Trees
      const island = new THREE.Mesh(
        new THREE.CylinderGeometry(3.2, 4.5, 1.2, 16),
        new THREE.MeshStandardMaterial({ color: 0xe9c46a })
      );
      island.position.set(0, -0.2, -16);
      this.scene.add(island);

      const palmTrunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.28, 3.2, 8),
        new THREE.MeshStandardMaterial({ color: 0x6d4c41 })
      );
      palmTrunk.position.set(1.2, 1.2, -16);
      this.scene.add(palmTrunk);

      const palmCrown = new THREE.Mesh(
        new THREE.ConeGeometry(1.6, 1.4, 7),
        new THREE.MeshStandardMaterial({ color: 0x2e7d32 })
      );
      palmCrown.position.set(1.2, 3.1, -16);
      this.scene.add(palmCrown);

      // Player Root Group (Hosts Dying.fbx)
      const playerGroup = new THREE.Group();
      playerGroup.position.set(0, 0, 4.5);
      this.scene.add(playerGroup);

      const g3d = {
        playerGroup,
        playerMixer: null,
        dyingAction: null,
        dyingAnimPlaying: false,
        enemyGroup: null,
        covers3D: [],
        barrelMesh: null,
        barrelIntact: true,
        laserLine: null,
        cashMesh: null,
        cashCollected: false,
        medMesh: null,
        medCollected: false,
        debris: []
      };

      const attachPlayerFbx = (fbxModel, clip) => {
        if (!fbxModel) return;
        playerGroup.clear();
        playerGroup.add(fbxModel);

        if (clip) {
          const mixer = new THREE.AnimationMixer(fbxModel);
          const action = mixer.clipAction(clip);
          action.setLoop(THREE.LoopOnce, 1);
          action.clampWhenFinished = true;
          // Show standing starting pose of Dying.fbx at frame 0
          action.reset();
          action.play();
          mixer.update(0.01);
          action.paused = true;

          g3d.playerMixer = mixer;
          g3d.dyingAction = action;
        }
      };

      if (this.cachedFbxModel) {
        attachPlayerFbx(this.cachedFbxModel, this.cachedFbxClip);
      } else {
        this.preloadDyingFbx().then((res) => {
          if (res && res.fbx && this.battle && this.battle.g3d === g3d) {
            attachPlayerFbx(res.fbx, res.clip);
          }
        });
      }

      // Enemy Character on Island
      const enemyGroup = new THREE.Group();
      const eBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 1.3, 0.6),
        new THREE.MeshStandardMaterial({ color: 0x37474f })
      );
      eBody.position.y = 0.95;
      enemyGroup.add(eBody);

      const eHead = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.65, 0.65),
        new THREE.MeshStandardMaterial({ color: 0xf5cba7 })
      );
      eHead.position.y = 1.9;
      enemyGroup.add(eHead);

      enemyGroup.position.set(0, 0.4, -15.5);
      this.scene.add(enemyGroup);
      g3d.enemyGroup = enemyGroup;

      // Destructible 3D Brick Covers
      const brickMat = new THREE.MeshStandardMaterial({ color: 0x8d99ae, roughness: 0.8 });
      g3d.covers3D = [-4.2, 0, 4.2].map((xPos) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.3, 0.7), brickMat.clone());
        mesh.position.set(xPos, 0.65, 1.5);
        mesh.castShadow = true;
        this.scene.add(mesh);
        return { mesh, hp: 60 };
      });

      // Explosive Red TNT Barrel on Island
      const barrelMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.55, 1.35, 14),
        new THREE.MeshStandardMaterial({ color: 0xd32f2f })
      );
      barrelMesh.position.set(2.4, 1.0, -15.2);
      this.scene.add(barrelMesh);
      g3d.barrelMesh = barrelMesh;

      // Enemy Red Laser Line
      const laserGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 1.8, -15.5),
        new THREE.Vector3(0, 1.1, 4.5)
      ]);
      const laserMat = new THREE.LineBasicMaterial({ color: 0xff1744 });
      const laserLine = new THREE.Line(laserGeo, laserMat);
      laserLine.visible = false;
      this.scene.add(laserLine);
      g3d.laserLine = laserLine;

      // Cash & Medkit Pickups in 3D
      const cashMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.35, 0.45),
        new THREE.MeshStandardMaterial({ color: 0x2e7d32, emissive: 0x1b5e20 })
      );
      cashMesh.position.set(-2.5, 0.25, 3.2);
      this.scene.add(cashMesh);
      g3d.cashMesh = cashMesh;

      const medMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.45, 0.6),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x455a64 })
      );
      medMesh.position.set(2.5, 0.25, 3.2);
      this.scene.add(medMesh);
      g3d.medMesh = medMesh;

      return g3d;
    }

    resetPlayerToStandingPose() {
      const b = this.battle;
      if (!b || !b.g3d) return;
      b.g3d.dyingAnimPlaying = false;
      b.playerStunned = false;
      if (b.g3d.dyingAction && b.g3d.playerMixer) {
        b.g3d.dyingAction.stop();
        b.g3d.dyingAction.reset();
        b.g3d.dyingAction.play();
        b.g3d.playerMixer.update(0.01);
        b.g3d.dyingAction.paused = true;
      }
    }

    triggerPlayerDyingAnimation(isFinalDeath = false) {
      const b = this.battle;
      if (!b || !b.g3d) return;

      // Screen red hit pulse
      if (this.screens.gameplay) {
        this.screens.gameplay.classList.remove("hit-flash");
        void this.screens.gameplay.offsetWidth;
        this.screens.gameplay.classList.add("hit-flash");
      }

      if (b.g3d.dyingAction && b.g3d.playerMixer) {
        b.g3d.dyingAnimPlaying = true;
        const action = b.g3d.dyingAction;
        action.stop();
        action.reset();
        action.setLoop(THREE.LoopOnce, 1);
        action.clampWhenFinished = true;
        // Play faster on round hit so player falls down before next turn; normal speed on final death
        action.timeScale = isFinalDeath ? 1.15 : 1.75;
        action.paused = false;
        action.play();
      }
    }

    spawn3DDebris(pos, colorHex) {
      if (!this.scene || !this.battle || !this.battle.g3d) return;
      for (let i = 0; i < 10; i++) {
        const piece = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.28, 0.28),
          new THREE.MeshStandardMaterial({ color: colorHex })
        );
        piece.position.copy(pos);
        this.scene.add(piece);
        this.battle.g3d.debris.push({
          mesh: piece,
          vx: (Math.random() - 0.5) * 8,
          vy: 2 + Math.random() * 6,
          vz: (Math.random() - 0.5) * 8,
          life: 0.75
        });
      }
    }

    begin3DGameplay({ area, stats, skin, rival, enemyHp, enemyAtk }) {
      this.showScreen("gameplay");
      const g3d = this.initThreeScene(area);

      this.battle = {
        area,
        round: 1,
        phase: "PLAYER_SHOOT",
        phaseTimer: 0,
        playerHp: stats.hp,
        playerMaxHp: stats.hp,
        playerAtk: stats.atk,
        playerStunned: false,
        enemyHp,
        enemyMaxHp: enemyHp,
        enemyAtk,
        enemyName: rival.name,
        ammo: 3,
        maxAmmo: 3,
        aimYaw: 0,
        aimPitch: 0,
        draggingAim: false,
        lastX: 0,
        lastY: 0,
        enemyX: 0,
        enemyDir: 1,
        joyDx: 0,
        joyDy: 0,
        enemyCooldown: 0.7,
        collectedCash: 0,
        g3d
      };

      if (this.hudPlayerAvatar) this.hudPlayerAvatar.textContent = skin.emoji;
      if (this.hudPlayerName) this.hudPlayerName.textContent = this.state.playerName;
      if (this.hudEnemyAvatar) this.hudEnemyAvatar.textContent = rival.avatar;
      if (this.hudEnemyName) this.hudEnemyName.textContent = rival.name;

      this.setPhase("PLAYER_SHOOT");
      this.syncBattleHud();

      cancelAnimationFrame(this.animFrameId);
      this.lastTimestamp = performance.now();
      const loop = (now) => {
        const dt = Math.min(0.05, (now - this.lastTimestamp) / 1000);
        this.lastTimestamp = now;
        this.update3DBattle(dt);
        if (this.renderer && this.scene && this.camera) {
          this.renderer.render(this.scene, this.camera);
        }
        if (this.battle && this.battle.phase !== "ENDED" && this.battle.phase !== "FINAL_DYING") {
          this.animFrameId = requestAnimationFrame(loop);
        } else if (this.battle && this.battle.phase === "FINAL_DYING") {
          this.animFrameId = requestAnimationFrame(loop);
        }
      };
      this.animFrameId = requestAnimationFrame(loop);
    }

    setPhase(newPhase) {
      const b = this.battle;
      if (!b) return;
      b.phase = newPhase;
      b.phaseTimer = 0;

      if (newPhase === "PLAYER_SHOOT") {
        // Restore player to standing position when new turn begins
        this.resetPlayerToStandingPose();
        b.ammo = b.maxAmmo;
        b.aimYaw = 0;
        b.aimPitch = 0;
        if (this.phaseBanner) this.phaseBanner.textContent = "ENEMY IS HIDING — AIM & SHOOT";
        if (this.shootingControls) this.shootingControls.classList.remove("hidden");
        if (this.hidingControls) this.hidingControls.classList.add("hidden");
        if (this.scopeOverlay3D) this.scopeOverlay3D.style.display = "block";
        if (b.g3d && b.g3d.laserLine) b.g3d.laserLine.visible = false;
      } else if (newPhase === "ENEMY_SHOOT") {
        this.resetPlayerToStandingPose();
        if (this.phaseBanner) this.phaseBanner.textContent = "ENEMY IS SHOOTING — HIDE!";
        if (this.shootingControls) this.shootingControls.classList.add("hidden");
        if (this.hidingControls) this.hidingControls.classList.remove("hidden");
        if (this.scopeOverlay3D) this.scopeOverlay3D.style.display = "none";
        if (b.g3d && b.g3d.laserLine) b.g3d.laserLine.visible = true;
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

    firePlayerShot() {
      const b = this.battle;
      if (!b || b.phase !== "PLAYER_SHOOT" || b.ammo <= 0 || !b.g3d) return;
      b.ammo -= 1;
      this.sound.playSniperShot();

      const ex = b.g3d.enemyGroup.position.x;
      const targetYaw = -ex * 0.055;
      const hitEnemy = Math.abs(b.aimYaw - targetYaw) < 0.055 && Math.abs(b.aimPitch) < 0.09;

      const barrelYaw = -b.g3d.barrelMesh.position.x * 0.055;
      const hitBarrel = b.g3d.barrelIntact && Math.abs(b.aimYaw - barrelYaw) < 0.055 && Math.abs(b.aimPitch) < 0.09;

      if (hitBarrel) {
        b.g3d.barrelIntact = false;
        b.g3d.barrelMesh.visible = false;
        const dmg = Math.round(b.playerAtk * 1.65);
        b.enemyHp = Math.max(0, b.enemyHp - dmg);
        this.sound.playExplosion();
        this.spawn3DDebris(b.g3d.barrelMesh.position, 0xff5722);
        this.showShotCallout(`BARREL SHOT! -${dmg}`);
      } else if (hitEnemy) {
        const isHead = b.aimPitch > 0.025;
        const dmg = isHead ? Math.round(b.playerAtk * 1.4) : b.playerAtk;
        b.enemyHp = Math.max(0, b.enemyHp - dmg);
        this.spawn3DDebris(b.g3d.enemyGroup.position, 0xffeb3b);
        this.showShotCallout(`${isHead ? "HEADSHOT" : "BODY SHOT"}! -${dmg}`);
      } else {
        this.showShotCallout("MISS!");
      }

      this.syncBattleHud();
      if (b.enemyHp <= 0) return this.finishMatch(true);
      if (b.ammo <= 0) {
        setTimeout(() => {
          if (this.battle && this.battle.phase === "PLAYER_SHOOT") this.setPhase("ENEMY_SHOOT");
        }, 650);
      }
    }

    update3DBattle(dt) {
      const b = this.battle;
      if (!b || b.phase === "ENDED" || !b.g3d || !this.camera) return;
      b.phaseTimer += dt;

      // Advance Dying.fbx AnimationMixer every frame when active
      if (b.g3d.playerMixer && b.g3d.dyingAnimPlaying) {
        b.g3d.playerMixer.update(dt);
      }

      // Update 3D debris
      b.g3d.debris.forEach((d) => {
        d.mesh.position.x += d.vx * dt;
        d.mesh.position.y += d.vy * dt;
        d.mesh.position.z += d.vz * dt;
        d.vy -= 14 * dt;
        d.life -= dt;
      });
      b.g3d.debris = b.g3d.debris.filter((d) => {
        if (d.life <= 0) {
          this.scene.remove(d.mesh);
          return false;
        }
        return true;
      });

      // Final Death Sequence: let Dying.fbx fall finish before Defeat modal
      if (b.phase === "FINAL_DYING") {
        this.camera.position.set(0, 4.4, 9.2);
        this.camera.lookAt(b.g3d.playerGroup.position.x, 0.7, b.g3d.playerGroup.position.z);
        if (b.phaseTimer >= 1.9) {
          this.finishMatch(false);
        }
        return;
      }

      // Enemy strafes on distant island
      b.enemyX += b.enemyDir * 2.2 * dt;
      if (b.enemyX > 3.2) { b.enemyX = 3.2; b.enemyDir = -1; }
      if (b.enemyX < -3.2) { b.enemyX = -3.2; b.enemyDir = 1; }
      b.g3d.enemyGroup.position.x = b.enemyX;

      if (b.phase === "PLAYER_SHOOT") {
        this.camera.position.set(0, 2.3, 6.2);
        this.camera.lookAt(b.aimYaw * 36, 1.5 + b.aimPitch * 24, -15.5);
        if (b.phaseTimer > 9.5) this.setPhase("ENEMY_SHOOT");
      } else if (b.phase === "ENEMY_SHOOT") {
        this.camera.position.set(0, 6.2, 11.2);
        this.camera.lookAt(0, 1.0, -2.5);

        const pPos = b.g3d.playerGroup.position;

        // Allow movement only when player is not knocked down by a bullet hit
        if (!b.playerStunned) {
          pPos.x = Math.max(-6.5, Math.min(6.5, pPos.x + b.joyDx * 5.2 * dt));
          pPos.z = Math.max(-1.0, Math.min(6.5, pPos.z - b.joyDy * 5.2 * dt));
        }

        // Pickups
        if (!b.g3d.cashCollected && pPos.distanceTo(b.g3d.cashMesh.position) < 1.5) {
          b.g3d.cashCollected = true;
          b.g3d.cashMesh.visible = false;
          b.collectedCash += 85;
          this.sound.playPickup();
          this.showShotCallout("+85 CASH!");
        }
        if (!b.g3d.medCollected && pPos.distanceTo(b.g3d.medMesh.position) < 1.5) {
          b.g3d.medCollected = true;
          b.g3d.medMesh.visible = false;
          b.playerHp = Math.min(b.playerMaxHp, b.playerHp + 28);
          this.sound.playPickup();
          this.showShotCallout("+28 HP!");
          this.syncBattleHud();
        }

        // Update red laser line toward player
        const posAttr = b.g3d.laserLine.geometry.getAttribute("position");
        posAttr.setXYZ(0, b.g3d.enemyGroup.position.x, 1.7, -15.5);
        posAttr.setXYZ(1, pPos.x, 1.1, pPos.z);
        posAttr.needsUpdate = true;

        b.enemyCooldown -= dt;
        if (b.enemyCooldown <= 0 && !b.playerStunned) {
          b.enemyCooldown = 1.65;
          const blockedByWall = b.g3d.covers3D.find(
            (c) => c.hp > 0 && Math.abs(c.mesh.position.x - pPos.x) < 1.35 && pPos.z > c.mesh.position.z
          );
          if (blockedByWall) {
            blockedByWall.hp = Math.max(0, blockedByWall.hp - 24);
            this.sound.playBrickBreak();
            this.spawn3DDebris(blockedByWall.mesh.position, 0x90a4ae);
            if (blockedByWall.hp <= 0) {
              blockedByWall.mesh.visible = false;
              this.showShotCallout("3D COVER DESTROYED!");
            }
          } else {
            // Bullet hit! Reduce HP and trigger Dying.fbx fall animation every hit
            const dmg = Math.max(6, Math.round(b.enemyAtk * 0.35));
            b.playerHp = Math.max(0, b.playerHp - dmg);
            this.sound.playPlayerHit();
            this.spawn3DDebris(pPos, 0xff5252);
            this.showShotCallout(`HIT! -${dmg} HP`);
            this.syncBattleHud();

            if (b.playerHp <= 0) {
              // Final death: play full Dying.fbx animation and clamp on last frame
              b.playerStunned = true;
              b.phase = "FINAL_DYING";
              b.phaseTimer = 0;
              if (b.g3d.laserLine) b.g3d.laserLine.visible = false;
              if (this.hidingControls) this.hidingControls.classList.add("hidden");
              if (this.phaseBanner) this.phaseBanner.textContent = "ELIMINATED!";
              this.triggerPlayerDyingAnimation(true);
              return;
            } else {
              // Round hit: play Dying.fbx fall, then end turn & start player's next round
              b.playerStunned = true;
              this.triggerPlayerDyingAnimation(false);
              setTimeout(() => {
                if (this.battle === b && b.phase === "ENEMY_SHOOT" && b.playerHp > 0) {
                  b.round += 1;
                  this.setPhase("PLAYER_SHOOT");
                }
              }, 1350);
            }
          }
        }

        if (!b.playerStunned && b.phaseTimer > 6.5) {
          b.round += 1;
          this.setPhase("PLAYER_SHOOT");
        }
      }
    }

    syncBattleHud() {
      const b = this.battle;
      if (!b) return;
      if (this.playerHpFill) this.playerHpFill.style.width = `${Math.max(0, Math.min(100, (b.playerHp / b.playerMaxHp) * 100))}%`;
      if (this.playerHpText) this.playerHpText.textContent = String(b.playerHp);
      if (this.enemyHpFill) this.enemyHpFill.style.width = `${Math.max(0, Math.min(100, (b.enemyHp / b.enemyMaxHp) * 100))}%`;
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
      if (this.scopeOverlay3D) this.scopeOverlay3D.style.display = "none";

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

    bindEvents() {
      if (this.soundToggleBtn) {
        this.soundToggleBtn.addEventListener("click", () => {
          const next = !this.sound.muted;
          this.sound.setMuted(next);
          this.soundToggleBtn.textContent = next ? "🔇" : "🔊";
          if (!next) { this.sound.unlock(); this.sound.playUiClick(); }
        });
      }

      document.querySelectorAll(".nav-btn[data-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.sound.playUiClick();
          const tab = btn.dataset.tab;
          document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === tab));
          this.syncAllUi();
        });
      });

      const squadBtn = document.getElementById("lockedSquadTabBtn");
      if (squadBtn) squadBtn.addEventListener("click", () => { this.sound.playUiClick(); this.showToast("Squad mode locked!"); });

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
          if (this.state.cash < cost) return this.showToast(`Need ${cost} Cash!`);
          this.state.cash -= cost;
          gun.level = Math.min(gun.maxLevel, gun.level + 1);
          gun.atk += 6 + Math.floor(gun.level * 1.5);
          this.sound.playPickup();
          this.showToast(`${gun.name} → LV ${gun.level}!`);
          this.syncAllUi();
        });
      }

      if (this.startMatchBtn) this.startMatchBtn.addEventListener("click", () => this.startMatchmaking());

      const qCash = document.getElementById("quickFreeCashBtn");
      if (qCash) qCash.addEventListener("click", () => { this.sound.playPickup(); this.state.cash += 150; this.showToast("+150 Free Cash!"); this.syncAllUi(); });

      const qGift = document.getElementById("quickFreeGiftBtn");
      if (qGift) qGift.addEventListener("click", () => this.openChest("militar"));

      ["quickSantaBtn", "quickStarterBtn", "quickNoAdsBtn"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener("click", () => { const t = document.querySelector('.nav-btn[data-tab="tabShop"]'); if (t) t.click(); });
      });

      const sCash = document.getElementById("shopFreeCashBtn");
      if (sCash) sCash.addEventListener("click", () => { this.sound.playPickup(); this.state.cash += 150; this.showToast("+150 Free Cash!"); this.syncAllUi(); });

      const sGems = document.getElementById("shopFreeGemsBtn");
      if (sGems) sGems.addEventListener("click", () => { this.sound.playPickup(); this.state.gems += 2; this.showToast("+2 Free Gems!"); this.syncAllUi(); });

      const sGift = document.getElementById("shopFreeGiftBtn");
      if (sGift) sGift.addEventListener("click", () => this.openChest("militar"));

      document.querySelectorAll("[data-open-chest]").forEach((btn) => btn.addEventListener("click", () => this.openChest(btn.dataset.openChest)));
      document.querySelectorAll("[data-buy-bundle]").forEach((btn) => btn.addEventListener("click", () => this.buyBundle(btn.dataset.buyBundle)));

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
          this.state.rarityFilter = order[(order.indexOf(this.state.rarityFilter) + 1) % order.length];
          this.filterRarityBtn.textContent = `▼ by RARITY: ${this.state.rarityFilter.toUpperCase()}`;
          this.renderGearTab();
        });
      }

      if (this.upgradeSelectedGearBtn) {
        this.upgradeSelectedGearBtn.addEventListener("click", () => {
          this.sound.playUiClick();
          const item = this.state.gear.find((g) => g.id === this.state.selectedGearId);
          if (!item) return;
          const cost = getGearUpgradeCost(item);
          if (this.state.cash < cost) return this.showToast(`Need ${cost} Cash!`);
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
          if (this.state.cash < 500) return this.showToast("Need 500 Cash to Merge!");
          this.state.cash -= 500;
          item.level = Math.min(item.maxLevel, item.level + 2);
          if (item.atk > 0) item.atk += 10;
          if (item.hp > 0) item.hp += 8;
          if (item.rarity === "common") item.rarity = "rare";
          else if (item.rarity === "rare") item.rarity = "epic";
          this.sound.playPickup();
          this.showToast(`Merged ${item.name}!`);
          this.syncAllUi();
        });
      }

      if (this.skinActionBtn) this.skinActionBtn.addEventListener("click", () => this.handleSkinAction());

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

      if (this.fireShotBtn) this.fireShotBtn.addEventListener("click", () => this.firePlayerShot());

      if (this.threeHost) {
        this.threeHost.addEventListener("pointerdown", (e) => {
          const b = this.battle;
          if (!b || b.phase !== "PLAYER_SHOOT") return;
          this.sound.unlock();
          b.draggingAim = true;
          b.lastX = e.clientX;
          b.lastY = e.clientY;
        });
      }

      window.addEventListener("pointermove", (e) => {
        const b = this.battle;
        if (!b || !b.draggingAim || b.phase !== "PLAYER_SHOOT") return;
        const dx = (e.clientX - b.lastX) / 260;
        const dy = (e.clientY - b.lastY) / 260;
        b.lastX = e.clientX;
        b.lastY = e.clientY;
        b.aimYaw = Math.max(-0.26, Math.min(0.26, b.aimYaw - dx * 0.35));
        b.aimPitch = Math.max(-0.15, Math.min(0.18, b.aimPitch - dy * 0.25));
      });

      window.addEventListener("pointerup", () => {
        if (this.battle) this.battle.draggingAim = false;
      });

      let joyActive = false;
      const maxJoy = 34;

      const updateJoy = (cx, cy) => {
        if (!this.joystickZone || !this.joystickKnob) return;
        const r = this.joystickZone.getBoundingClientRect();
        let dx = cx - (r.left + r.width / 2);
        let dy = cy - (r.top + r.height / 2);
        const dist = Math.hypot(dx, dy);
        if (dist > maxJoy) { dx = (dx / dist) * maxJoy; dy = (dy / dist) * maxJoy; }
        this.joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
        if (this.battle) { this.battle.joyDx = dx / maxJoy; this.battle.joyDy = dy / maxJoy; }
      };

      const resetJoy = () => {
        joyActive = false;
        if (this.joystickKnob) this.joystickKnob.style.transform = "translate(0px, 0px)";
        if (this.battle) { this.battle.joyDx = 0; this.battle.joyDy = 0; }
      };

      if (this.joystickZone) {
        this.joystickZone.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          this.sound.unlock();
          joyActive = true;
          this.joystickZone.setPointerCapture(e.pointerId);
          updateJoy(e.clientX, e.clientY);
        });
        this.joystickZone.addEventListener("pointermove", (e) => { if (joyActive) { e.stopPropagation(); updateJoy(e.clientX, e.clientY); } });
        this.joystickZone.addEventListener("pointerup", (e) => { e.stopPropagation(); resetJoy(); });
        this.joystickZone.addEventListener("pointercancel", resetJoy);
      }

      if (this.collectRewardBtn) {
        this.collectRewardBtn.addEventListener("click", () => {
          this.sound.playUiClick();
          this.showScreen("menu");
          this.syncAllUi();
        });
      }

      window.addEventListener("resize", () => {
        if (this.renderer && this.camera && this.threeHost && this.screens.gameplay && this.screens.gameplay.classList.contains("active")) {
          const w = Math.max(300, this.threeHost.clientWidth || window.innerWidth);
          const h = Math.max(460, this.threeHost.clientHeight || window.innerHeight);
          this.camera.aspect = w / h;
          this.camera.updateProjectionMatrix();
          this.renderer.setSize(w, h);
        }
      });
    }
  }

  function boot() {
    if (window.__shootAndHide3DBooted) return;
    window.__shootAndHide3DBooted = true;
    new ShootAndHide3DGame();
  }

  if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
