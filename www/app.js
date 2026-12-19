/* ============================================================
   YOMI v5.0 — Japanese Psychological Horror Elevator
   - 100% Native Looping 480p Video Worlds (20 Scenes)
   - Waterproof 2D Layering (Zero Door/Panel Overlap)
   - Steerable 4-Direction / 4-Ending Dream Graph + Isekai Ritual
   - Real Interactive Emergency Lever Full Reset (非常用 · 非常復帰)
   ============================================================ */
(() => {
  "use strict";

  const SAVE_KEY = "yomi_v5_state";
  const RITUAL_SEQ = ["B4", "B2", "B10", "B5", "1F"];

  // ---------- 20 Native 480p Grok-Imagine Video Worlds ----------
  const SCENES = [
    // Calm / Upper / Dreamcore (A·静 & ▲)
    { id: "calm_lantern",     shaft: "A", tier: "upper",     kind: "calm",     video: "assets/video/vid_calm_lantern.mp4",      amb: "calm" },
    { id: "liminal_dream",    shaft: "A", tier: "upper",     kind: "calm",     video: "assets/video/vid_liminal_dream.mp4",     amb: "liminal" },
    { id: "torii_mist",       shaft: "A", tier: "upper",     kind: "calm",     video: "assets/video/vid_torii_mist.mp4",        amb: "calm" },
    { id: "dreamcore_pool",   shaft: "A", tier: "dreamcore", kind: "dream",    video: "assets/video/vid_dreamcore_pool.mp4",    amb: "liminal" },
    { id: "dreamcore_hotel",  shaft: "A", tier: "dreamcore", kind: "dream",    video: "assets/video/vid_dreamcore_hotel.mp4",   amb: "liminal" },
    { id: "dreamcore_sky",    shaft: "A", tier: "dreamcore", kind: "dream",    video: "assets/video/vid_dreamcore_sky.mp4",     amb: "liminal" },
    { id: "dreamcore_clouds", shaft: "A", tier: "dreamcore", kind: "dream",    video: "assets/video/vid_dreamcore_clouds.mp4",  amb: "liminal" },

    // Abyss / Deep Psycho-Horror (B·深)
    { id: "monster_sprint",   shaft: "B", tier: "abyss",     kind: "threat",   video: "assets/video/vid_monster_sprint.mp4",    amb: "dread" },
    { id: "impostor_smile",   shaft: "B", tier: "abyss",     kind: "threat",   video: "assets/video/vid_impostor_smile.mp4",    amb: "dread" },
    { id: "red_stairs",       shaft: "B", tier: "abyss",     kind: "ominous",  video: "assets/video/vid_red_stairs.mp4",        amb: "dread" },
    { id: "hospital_flicker", shaft: "B", tier: "abyss",     kind: "ominous",  video: "assets/video/vid_hospital_flicker.mp4",  amb: "dread" },
    { id: "crt_void",         shaft: "B", tier: "abyss",     kind: "ominous",  video: "assets/video/vid_crt_void.mp4",          amb: "dread" },
    { id: "static_crowd",     shaft: "B", tier: "abyss",     kind: "ominous",  video: "assets/video/vid_static_crowd.mp4",      amb: "dread" },

    // Mirror / Surreal Lateral (C·鏡)
    { id: "rain_alley",       shaft: "C", tier: "mirror",    kind: "calm",     video: "assets/video/vid_rain_alley.mp4",        amb: "calm" },
    { id: "school_dusk",      shaft: "C", tier: "mirror",    kind: "calm",     video: "assets/video/vid_school_dusk.mp4",       amb: "calm" },
    { id: "flooded_subway",   shaft: "C", tier: "mirror",    kind: "ominous",  video: "assets/video/vid_flooded_subway.mp4",    amb: "liminal" },
    { id: "side_door_emerge", shaft: "C", tier: "mirror",    kind: "guest",    video: "assets/video/vid_side_door_emerge.mp4",  amb: "dread" },
    { id: "slow_walker",      shaft: "C", tier: "mirror",    kind: "guest",    video: "assets/video/vid_slow_walker.mp4",       amb: "dread" },

    // Human Rescue / Return (D·帰 & Cross-Shafts)
    { id: "chase_woman",      shaft: "D", tier: "rescue",    kind: "rescue",   video: "assets/video/vid_chase_woman.mp4",       amb: "dread" },
    { id: "injured_man",      shaft: "D", tier: "rescue",    kind: "rescue",   video: "assets/video/vid_injured_man.mp4",       amb: "dread" },
  ];

  const RARE_DREAM_CLIPS = [
    "assets/video/dream_flash_1.mp4",
    "assets/video/dream_flash_2.mp4",
  ];

  const ENDINGS = {
    dreamcore: {
      id: "dreamcore",
      title: "境界・白昼夢",
      sub: "▲ ∞ · 夢の境界を越えた",
      video: "assets/video/vid_dreamcore_clouds.mp4",
      mood: "dreamcore",
      flash: "rgba(180, 236, 255, 0.9)",
    },
    abyss: {
      id: "abyss",
      title: "黄泉・深淵",
      sub: "B∞ · 底の無い暗闇へ沈んだ",
      video: "assets/video/vid_red_stairs.mp4",
      mood: "abyss",
      flash: "rgba(210, 32, 24, 0.9)",
    },
    mirror: {
      id: "mirror",
      title: "鏡界・横移動",
      sub: "C·鏡 · 隣り合うもう一つの階層",
      video: "assets/video/vid_school_dusk.mp4",
      mood: "mirror",
      flash: "rgba(255, 188, 86, 0.9)",
    },
    returnWorld: {
      id: "returnWorld",
      title: "帰還・現世",
      sub: "1F · 異世界の手順を抜け現実へ戻った",
      video: "assets/video/vid_dreamcore_sky.mp4",
      mood: "return",
      flash: "rgba(225, 255, 242, 0.95)",
    },
  };

  // ---------- DOM ----------
  const stageEl          = document.getElementById("stage");
  const cabinTrackEl     = document.getElementById("cabin-track");
  const titleScreenEl    = document.getElementById("title-screen");
  const titleVideoEl     = document.getElementById("title-video");
  const introAudioEl     = document.getElementById("intro-audio");

  const sceneVideoEl     = document.getElementById("scene-video");
  const preloadVideoEl   = document.getElementById("scene-video-preload");
  const corridorTintEl   = document.getElementById("corridor-tint");
  const shaftScrollEl    = document.getElementById("shaft-scroll");
  const shaftScrollHEl   = document.getElementById("shaft-scroll-h");
  const shaftVeilEl      = document.getElementById("shaft-veil");
  const doorLeftEl       = document.getElementById("door-left");
  const doorRightEl      = document.getElementById("door-right");
  const glassImpactEl    = document.getElementById("glass-impact");
  const glassFrostEl     = document.getElementById("glass-frost");
  const dreamcoreBloomEl = document.getElementById("dreamcore-bloom");
  const passbyVeilEl     = document.getElementById("passby-veil");
  const cabinPresenceEl  = document.getElementById("cabin-presence");

  const ledTransomEl     = document.getElementById("led-transom");
  const ledArrowEl       = document.getElementById("led-arrow");
  const ledFloorEl       = document.getElementById("led-floor");
  const statusLedEls     = Array.from(document.querySelectorAll("#panel-status-leds .status-led"));
  const floorBtnEls      = Array.from(document.querySelectorAll(".floor-btn"));
  const btnOpenEl        = document.getElementById("btn-open");
  const btnCloseEl       = document.getElementById("btn-close");

  const shaftCanvasEl    = document.getElementById("shaft-map-canvas");
  const plaqueRunEl      = document.getElementById("plaque-run");
  const ritualDotEls     = Array.from(document.querySelectorAll("#plaque-ritual-dots i"));

  const mirrorAnomalyEl  = document.getElementById("mirror-anomaly");
  const mirrorBreathEl   = document.getElementById("mirror-breath");
  const mirrorKanjiEl    = document.getElementById("mirror-kanji");
  const leverBtnEl       = document.getElementById("btn-emergency-lever");

  const ceilingOutageEl  = document.getElementById("ceiling-outage");
  const linkFlashEl      = document.getElementById("link-flash");
  const blackoutResetEl  = document.getElementById("blackout-reset");
  const dreamClipLayerEl = document.getElementById("dream-clip-layer");
  const dreamClipVideoEl = document.getElementById("dream-clip-video");
  const jumpscareLayerEl = document.getElementById("jumpscare-layer");
  const jumpscareImgEl   = document.getElementById("jumpscare-img");
  const endingOverlayEl  = document.getElementById("ending-overlay");
  const endingTitleEl    = document.getElementById("ending-title");
  const endingSubEl      = document.getElementById("ending-sub");

  // ---------- Central Timer Registry ----------
  const activeTimers = new Set();
  function after(ms, fn) {
    const id = setTimeout(() => {
      activeTimers.delete(id);
      fn();
    }, ms);
    activeTimers.add(id);
    return id;
  }
  function clearAllTimers() {
    for (const id of activeTimers) clearTimeout(id);
    activeTimers.clear();
  }

  // ---------- Persistent Game State ----------
  function freshState() {
    return {
      ride: 1,
      shaft: "A",           // A | B | C | D
      row: 3,               // 0=▲∞, 1=▲2F, 2=▲1F, 3=B1, 4=B2, 5=B4, 6=B5, 7=B10, 8=B∞
      floorLabel: "B1",
      dir: "▼",             // ▼ | ▲ | ◀ | ▶
      upper: 0,             // pulls toward 境界・白昼夢 (▲ ∞)
      calm: 0,              // rewards calm non-panic behavior
      abyss: 0,             // pulls toward 黄泉・深淵 (B∞)
      mirror: 0,            // pulls toward 鏡界・横移動 (C·鏡)
      lateralHops: 0,
      ritualStep: 0,        // 0..5 for B4 -> B2 -> B10 -> B5 -> 1F (帰還・現世)
      rescuedCount: 0,
      passengerAboard: false,
      lastClipRide: -99,
      lastSceneId: "",
      queuedFloor: null,
      endingsUnlocked: [],
      history: [{ shaft: "A", row: 3, label: "B1" }],
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return freshState();
      const parsed = JSON.parse(raw);
      return Object.assign(freshState(), parsed);
    } catch {
      return freshState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {}
  }

  let state = loadState();
  let phase = "TITLE"; // TITLE | RIDING | DOOR_OPENING | OPEN | DOOR_CLOSING | ENDING | RESETTING | DREAM_CLIP | SHOCK
  let currentWall = 1; // 0=left, 1=front, 2=right
  let currentScene = SCENES[0];
  let doorGap = 0; // 0..1
  let doorTarget = 0;
  let doorStyle = "normal"; // normal | rusty | ajar | bounce | dreamcore
  let bounceTriggered = false;
  let closePressCount = 0;
  let holdOpenRequested = false;
  let openElapsed = 0;
  let openLimit = 6200;
  let threatResolved = false;
  let shaftOffsetY = 0;
  let shaftOffsetX = 0;
  let shaftSpeed = 0;
  let shaftLateral = 0;
  let rafId = 0;
  let lastRafTs = 0;

  // ---------- Wall Swipe & Smooth Pan ----------
  let dragStartX = 0;
  let dragStartY = 0;
  let dragging = false;
  let dragDeltaX = 0;

  function setWall(idx, animate = true) {
    currentWall = Math.max(0, Math.min(2, idx));
    cabinTrackEl.classList.toggle("snapping", animate);
    const pct = -currentWall * 33.3333;
    cabinTrackEl.style.transform = `translate3d(${pct}%, 0, 0)`;
    if (currentWall === 0) drawShaftMap();
    if (currentWall === 2) updateMirrorVisuals();
  }

  function onSwipeStart(x, y, target) {
    if (phase === "TITLE" || phase === "RESETTING" || phase === "ENDING") return;
    if (target && target.closest && target.closest("button")) return;
    dragging = true;
    dragStartX = x;
    dragStartY = y;
    dragDeltaX = 0;
    cabinTrackEl.classList.remove("snapping");
  }

  function onSwipeMove(x, y) {
    if (!dragging) return;
    const dx = x - dragStartX;
    const dy = y - dragStartY;
    if (Math.abs(dy) > Math.abs(dx) * 1.4 && Math.abs(dx) < 16) return;
    dragDeltaX = dx;
    const w = stageEl.clientWidth || 412;
    const basePct = -currentWall * 33.3333;
    const deltaPct = (dx / w) * 33.3333;
    const clamped = Math.max(-66.6666, Math.min(0, basePct + deltaPct));
    cabinTrackEl.style.transform = `translate3d(${clamped}%, 0, 0)`;
  }

  function onSwipeEnd() {
    if (!dragging) return;
    dragging = false;
    const threshold = (stageEl.clientWidth || 412) * 0.16;
    if (dragDeltaX > threshold && currentWall > 0) {
      setWall(currentWall - 1, true);
    } else if (dragDeltaX < -threshold && currentWall < 2) {
      setWall(currentWall + 1, true);
    } else {
      setWall(currentWall, true);
    }
  }

  stageEl.addEventListener("touchstart", (e) => {
    if (e.touches.length === 1) onSwipeStart(e.touches[0].clientX, e.touches[0].clientY, e.target);
  }, { passive: true });
  stageEl.addEventListener("touchmove", (e) => {
    if (e.touches.length === 1) onSwipeMove(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  stageEl.addEventListener("touchend", onSwipeEnd, { passive: true });

  stageEl.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") onSwipeStart(e.clientX, e.clientY, e.target);
  });
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") onSwipeMove(e.clientX, e.clientY);
  });
  window.addEventListener("pointerup", (e) => {
    if (e.pointerType === "mouse") onSwipeEnd();
  });

  // ---------- Visual Helpers ----------
  function setLed(arrow, floorText, modeClass) {
    ledArrowEl.textContent = arrow;
    ledFloorEl.textContent = floorText;
    ledTransomEl.classList.remove("upward", "lateral", "return", "glitch-jp");
    if (modeClass) ledTransomEl.classList.add(modeClass);
  }

  function updatePanelLeds() {
    statusLedEls.forEach((el, i) => {
      el.classList.remove("on", "on-up");
      if (state.upper >= 4.2 && i < Math.min(3, Math.floor(state.upper - 2))) {
        el.classList.add("on-up");
      } else if (i < Math.min(3, state.rescuedCount)) {
        el.classList.add("on");
      }
    });
    ritualDotEls.forEach((dot, i) => {
      dot.classList.toggle("done", i < state.ritualStep);
    });
    plaqueRunEl.textContent = `運行 ${String(state.ride).padStart(2, "0")}`;
  }

  function updateFloorButtonGlows() {
    floorBtnEls.forEach((btn) => {
      const f = btn.dataset.floor;
      btn.classList.remove("lit", "lit-up", "lit-ritual");
      if (state.queuedFloor === f) {
        if (f === "1F" || f === "B1") btn.classList.add("lit-up");
        else btn.classList.add("lit");
      }
    });
  }

  function updateMood() {
    let mood = "normal";
    if (state.row <= 2 || state.upper >= 4.2) mood = "dreamcore";
    else if (state.shaft === "B" && state.abyss >= 3.0) mood = "abyss";
    else if (state.shaft === "C" && state.mirror >= 2.5) mood = "mirror";
    else if (state.ritualStep >= 3) mood = "return";
    stageEl.dataset.mood = mood;
  }

  function updateMirrorVisuals() {
    const showPresence = state.passengerAboard || state.abyss >= 3.2;
    mirrorAnomalyEl.classList.toggle("visible", showPresence);
    const showBreath = state.ride >= 3 && (state.passengerAboard || state.abyss >= 2.2 || state.mirror >= 2.2);
    mirrorBreathEl.classList.toggle("visible", showBreath);
    if (showBreath) {
      const words = ["後ろ", "開けるな", "帰れ", "見るな"];
      mirrorKanjiEl.textContent = words[state.ride % words.length];
    }
  }

  function triggerLinkFlash(color) {
    linkFlashEl.style.background = color;
    linkFlashEl.classList.add("show");
    after(240, () => linkFlashEl.classList.remove("show"));
  }

  function triggerCeilingOutage(ms = 900) {
    ceilingOutageEl.classList.add("on");
    if (window.YomiAudio && window.YomiAudio.playCeilingOutage) window.YomiAudio.playCeilingOutage();
    after(ms, () => ceilingOutageEl.classList.remove("on"));
  }

  function setDoorsPosition(gap01) {
    doorGap = Math.max(0, Math.min(1, gap01));
    const leftX = -doorGap * 100;
    const rightX = doorGap * 100;
    doorLeftEl.style.transform = `translate3d(${leftX}%, 0, 0)`;
    doorRightEl.style.transform = `translate3d(${rightX}%, 0, 0)`;
    if (window.YomiAudio && window.YomiAudio.setDoorGapAcoustics) {
      window.YomiAudio.setDoorGapAcoustics(doorGap);
    }
  }

  // ---------- Native Video Playback (100% Looping, Zero Still Frames) ----------
  function loadSceneVideo(src) {
    sceneVideoEl.classList.remove("video-ready");
    sceneVideoEl.loop = true;
    sceneVideoEl.muted = true;
    sceneVideoEl.playsInline = true;
    if (sceneVideoEl.getAttribute("src") !== src) {
      sceneVideoEl.src = src;
      sceneVideoEl.load();
    }
    const onReady = () => {
      sceneVideoEl.classList.add("video-ready");
      sceneVideoEl.removeEventListener("loadeddata", onReady);
      sceneVideoEl.removeEventListener("canplay", onReady);
    };
    sceneVideoEl.addEventListener("loadeddata", onReady);
    sceneVideoEl.addEventListener("canplay", onReady);
    const p = sceneVideoEl.play();
    if (p && p.catch) p.catch(() => {});
    if (sceneVideoEl.readyState >= 2) sceneVideoEl.classList.add("video-ready");
  }

  function preloadNextVideo(src) {
    if (!src || preloadVideoEl.getAttribute("src") === src) return;
    preloadVideoEl.src = src;
    preloadVideoEl.load();
  }

  // ---------- Steerable Direction & 4-Ending Brain ----------
  const FLOOR_TO_ROW = { "1F": 2, "B1": 3, "B2": 4, "B4": 5, "B5": 6, "B10": 7 };

  function handleFloorPress(floorKey) {
    if (phase === "TITLE" || phase === "RESETTING" || phase === "ENDING") return;
    if (window.YomiAudio && window.YomiAudio.playButtonClick) window.YomiAudio.playButtonClick();

    state.queuedFloor = floorKey;
    updateFloorButtonGlows();

    // Check Japanese Isekai Elevator Ritual progression: B4 -> B2 -> B10 -> B5 -> 1F
    const expected = RITUAL_SEQ[state.ritualStep];
    if (floorKey === expected) {
      state.ritualStep += 1;
      const btn = floorBtnEls.find((b) => b.dataset.floor === floorKey);
      if (btn) btn.classList.add("lit-ritual");
    } else if (floorKey === RITUAL_SEQ[0]) {
      state.ritualStep = 1;
    } else {
      // Only break ritual if they deliberately pick a different floor
      state.ritualStep = 0;
    }

    // Direct, learnable axis steering
    if (floorKey === "1F") {
      state.upper += 1.5;
      state.calm += 0.8;
      state.abyss = Math.max(0, state.abyss - 0.5);
    } else if (floorKey === "B1") {
      state.upper += 1.0;
      state.calm += 0.5;
    } else if (floorKey === "B2" || floorKey === "B4") {
      state.mirror += 1.3;
    } else if (floorKey === "B5") {
      state.abyss += 1.2;
      state.upper = Math.max(0, state.upper - 0.4);
    } else if (floorKey === "B10") {
      state.abyss += 1.6;
      state.upper = Math.max(0, state.upper - 0.6);
    }

    updatePanelLeds();
    updateMood();
    saveState();
    if (currentWall === 0) drawShaftMap();
  }

  function pickNextDestination() {
    const chosen = state.queuedFloor;
    state.queuedFloor = null;
    updateFloorButtonGlows();

    // 1) Check if any of the 4 Endings is reached!
    if (state.ritualStep >= 5) {
      return { ending: ENDINGS.returnWorld, shaft: "D", row: 2, label: "1F", dir: "▲", mode: "return" };
    }
    if (state.upper >= 4.5 && state.calm >= 2.2) {
      return { ending: ENDINGS.dreamcore, shaft: "A", row: 0, label: "∞", dir: "▲", mode: "upward" };
    }
    if (state.abyss >= 5.5) {
      return { ending: ENDINGS.abyss, shaft: "B", row: 8, label: "B∞", dir: "▼", mode: "" };
    }
    if (state.mirror >= 5.0 && state.lateralHops >= 2) {
      return { ending: ENDINGS.mirror, shaft: "C", row: 5, label: "鏡", dir: "▶", mode: "lateral" };
    }

    // 2) Otherwise compute next shaft, row, direction & scene cleanly from player's steering
    let nextShaft = state.shaft;
    let nextRow = state.row;
    let nextLabel = state.floorLabel;
    let nextDir = "▼";
    let modeClass = "";

    if (chosen === "1F" || chosen === "B1") {
      nextShaft = "A";
      if (state.upper >= 3.0) {
        nextRow = state.row > 1 ? 1 : 2;
        nextLabel = nextRow === 1 ? "2F" : "1F";
        nextDir = "▲";
        modeClass = "upward";
      } else {
        nextRow = FLOOR_TO_ROW[chosen];
        nextLabel = chosen;
        nextDir = nextRow < state.row ? "▲" : "▼";
        if (nextDir === "▲") modeClass = "upward";
      }
    } else if (chosen === "B2" || chosen === "B4") {
      const lateralMove = nextShaft !== "C" || Math.random() < 0.65;
      nextShaft = "C";
      nextRow = FLOOR_TO_ROW[chosen];
      nextLabel = chosen;
      if (lateralMove) {
        nextDir = state.shaft === "D" ? "◀" : "▶";
        modeClass = "lateral";
        state.lateralHops += 1;
      } else {
        nextDir = nextRow < state.row ? "▲" : "▼";
      }
    } else if (chosen === "B5" || chosen === "B10") {
      nextShaft = "B";
      nextRow = FLOOR_TO_ROW[chosen];
      nextLabel = chosen;
      nextDir = "▼";
    } else {
      // Natural drift if player didn't press a button
      if (state.upper >= 3.2) {
        nextShaft = "A";
        nextRow = Math.max(1, state.row - 1);
        nextLabel = nextRow === 1 ? "2F" : nextRow === 2 ? "1F" : "B1";
        nextDir = "▲";
        modeClass = "upward";
      } else if (state.mirror >= 2.6 && state.shaft !== "C") {
        nextShaft = "C";
        nextRow = 4 + (state.ride % 2);
        nextLabel = nextRow === 4 ? "B2" : "B4";
        nextDir = "▶";
        modeClass = "lateral";
        state.lateralHops += 1;
      } else {
        nextShaft = state.abyss >= 2.0 ? "B" : (state.ride % 3 === 0 ? "D" : "A");
        const rows = [3, 4, 5, 6, 7];
        nextRow = rows[(state.ride + Math.floor(Math.random() * 2)) % rows.length];
        nextLabel = ["∞", "2F", "1F", "B1", "B2", "B4", "B5", "B10", "B∞"][nextRow];
        nextDir = nextRow < state.row ? "▲" : "▼";
      }
    }

    // Ritual visual override on step 4 -> 5 (D shaft)
    if (state.ritualStep >= 3) {
      nextShaft = "D";
      modeClass = "return";
    }

    // Select matching 480p video world (never repeat same scene twice in a row)
    let pool = SCENES.filter((s) => s.id !== state.lastSceneId);
    if (nextRow <= 2) {
      pool = pool.filter((s) => s.tier === "dreamcore" || s.tier === "upper");
    } else if (nextShaft === "B") {
      pool = pool.filter((s) => s.tier === "abyss" || s.tier === "rescue");
    } else if (nextShaft === "C") {
      pool = pool.filter((s) => s.tier === "mirror" || s.tier === "upper");
    } else if (nextShaft === "D") {
      pool = pool.filter((s) => s.tier === "rescue" || s.tier === "upper");
    }
    if (!pool.length) pool = SCENES;
    const picked = pool[Math.floor(Math.random() * pool.length)];

    return { ending: null, shaft: nextShaft, row: nextRow, label: nextLabel, dir: nextDir, mode: modeClass, scene: picked };
  }

  // ---------- Core Ride Loop ----------
  function startRide(forceDurationMs) {
    clearAllTimers();
    phase = "RIDING";
    bounceTriggered = false;
    closePressCount = 0;
    holdOpenRequested = false;
    threatResolved = false;

    const dest = pickNextDestination();
    state.shaft = dest.shaft;
    state.row = dest.row;
    state.floorLabel = dest.label;
    state.dir = dest.dir;
    state.history.push({ shaft: dest.shaft, row: dest.row, label: dest.label });
    if (state.history.length > 28) state.history.shift();

    if (dest.ending) {
      currentScene = {
        id: "ending_" + dest.ending.id,
        shaft: dest.shaft,
        tier: dest.ending.id,
        kind: "ending",
        video: dest.ending.video,
        amb: dest.ending.id === "abyss" ? "dread" : "liminal",
      };
    } else {
      currentScene = dest.scene;
      state.lastSceneId = currentScene.id;
    }

    updateMood();
    updatePanelLeds();
    updateMirrorVisuals();
    saveState();
    if (currentWall === 0) drawShaftMap();

    // Preload & spin up native video while doors are shut
    loadSceneVideo(currentScene.video);
    setDoorsPosition(0);
    glassFrostEl.classList.remove("visible");
    dreamcoreBloomEl.classList.toggle("active", state.row <= 2);

    // Shaft scroll visuals (vertical vs surreal horizontal)
    const isLateral = dest.dir === "◀" || dest.dir === "▶";
    shaftScrollEl.classList.toggle("active", !isLateral);
    shaftScrollHEl.classList.toggle("active", isLateral);
    shaftVeilEl.classList.add("active");
    shaftSpeed = dest.dir === "▲" ? -185 : 210;
    shaftLateral = dest.dir === "◀" ? -240 : dest.dir === "▶" ? 240 : 0;

    setLed(dest.dir, state.floorLabel, dest.mode);

    if (window.YomiAudio) {
      if (isLateral && window.YomiAudio.playLateralRail) {
        window.YomiAudio.playLateralRail(dest.dir === "◀" ? -1 : 1);
      } else if (window.YomiAudio.playCabinGroan) {
        window.YomiAudio.playCabinGroan();
      }
      if (window.YomiAudio.setAmbience) {
        window.YomiAudio.setAmbience(currentScene.amb || "dread");
      }
    }

    // Random heavy ride duration: 4.5s - 14.5s (oppressive Ma!)
    const rideMs = typeof forceDurationMs === "number"
      ? forceDurationMs
      : Math.round(4500 + Math.random() * 10000);

    // Occasional irregular floor ticks during ride
    const tickCount = Math.max(2, Math.floor(rideMs / 1900));
    const tickFloors = dest.dir === "▲"
      ? ["B4", "B2", "B1", "1F", "2F", "9F"]
      : ["B1", "B2", "B3", "B4", "B5", "B7", "B9", "B10"];
    for (let i = 1; i < tickCount; i++) {
      const t = Math.round((rideMs / tickCount) * i * (0.85 + Math.random() * 0.28));
      if (t < rideMs - 650) {
        after(t, () => {
          if (phase !== "RIDING") return;
          // Rare Japanese LED micro-glitch on deep abyss rides
          if (state.abyss >= 3.0 && Math.random() < 0.22) {
            const words = ["誰かいる", "降りるな", "見るな"];
            setLed(dest.dir, words[Math.floor(Math.random() * words.length)], "glitch-jp");
            after(420, () => {
              if (phase === "RIDING") setLed(dest.dir, tickFloors[i % tickFloors.length], dest.mode);
            });
          } else {
            setLed(dest.dir, tickFloors[i % tickFloors.length], dest.mode);
          }
        });
      }
    }

    // Rare muffled Japanese PA announcement
    if (state.ride >= 2 && Math.random() < 0.24 && window.YomiAudio && window.YomiAudio.playJpPaMuffled) {
      after(Math.round(rideMs * 0.45), () => {
        if (phase === "RIDING") window.YomiAudio.playJpPaMuffled();
      });
    }

    // Rare ceiling flicker on abyss shaft
    if (state.shaft === "B" && Math.random() < 0.28) {
      after(Math.round(rideMs * 0.62), () => {
        if (phase === "RIDING") triggerCeilingOutage(650);
      });
    }

    after(rideMs, () => {
      if (phase !== "RIDING") return;
      // Arrive at floor
      shaftSpeed = 0;
      shaftLateral = 0;
      shaftScrollEl.classList.remove("active");
      shaftScrollHEl.classList.remove("active");
      shaftVeilEl.classList.remove("active");
      setLed(dest.dir, dest.label, dest.mode);

      // Extremely rare dream clip (min ride 8, 12-ride cooldown, <=5% chance)
      if (!dest.ending && state.ride >= 8 && (state.ride - state.lastClipRide) >= 12 && Math.random() < 0.05) {
        playRareDreamClip(() => arriveAtFloor(dest));
      } else {
        arriveAtFloor(dest);
      }
    });
  }

  function playRareDreamClip(onDone) {
    phase = "DREAM_CLIP";
    state.lastClipRide = state.ride;
    saveState();
    const clip = RARE_DREAM_CLIPS[Math.floor(Math.random() * RARE_DREAM_CLIPS.length)];
    dreamClipVideoEl.src = clip;
    dreamClipLayerEl.classList.remove("hidden");
    const p = dreamClipVideoEl.play();
    if (p && p.catch) p.catch(() => {});
    after(3200, () => {
      dreamClipVideoEl.pause();
      dreamClipLayerEl.classList.add("hidden");
      onDone();
    });
  }

  function arriveAtFloor(dest) {
    if (window.YomiAudio) {
      if (dest.row <= 2 && window.YomiAudio.playDreamcoreChime) window.YomiAudio.playDreamcoreChime();
      else if (window.YomiAudio.playChime) window.YomiAudio.playChime();
    }

    // Choose living door personality
    if (dest.row <= 2 || dest.ending) {
      doorStyle = "dreamcore";
    } else if (state.shaft === "B" && Math.random() < 0.45) {
      doorStyle = Math.random() < 0.5 ? "rusty" : "bounce";
    } else if (Math.random() < 0.25) {
      doorStyle = "ajar";
    } else {
      doorStyle = "normal";
    }

    // If destination is one of the 4 Endings -> open smoothly & play ending sequence!
    if (dest.ending) {
      openDoors(() => showEnding(dest.ending));
      return;
    }

    openDoors(() => enterOpenPhase());
  }

  function openDoors(onOpened) {
    phase = "DOOR_OPENING";
    if (window.YomiAudio) {
      if (doorStyle === "rusty" && window.YomiAudio.playDoorRustCreak) window.YomiAudio.playDoorRustCreak();
      else if (window.YomiAudio.playDoorSlide) window.YomiAudio.playDoorSlide(false);
    }

    if (doorStyle === "ajar") {
      // Stutters open slightly first, pauses, then opens fully
      doorTarget = 0.28;
      after(950, () => {
        if (phase !== "DOOR_OPENING") return;
        doorTarget = 1;
        after(850, onOpened);
      });
    } else {
      doorTarget = 1;
      const ms = doorStyle === "rusty" ? 1900 : doorStyle === "dreamcore" ? 1500 : 1050;
      after(ms, () => {
        if (phase === "DOOR_OPENING") onOpened();
      });
    }
  }

  function enterOpenPhase() {
    phase = "OPEN";
    openElapsed = 0;
    openLimit = currentScene.kind === "threat" ? 4800 : 7200;

    // Ensure native video is actively playing
    const p = sceneVideoEl.play();
    if (p && p.catch) p.catch(() => {});

    if (currentScene.kind === "threat" && window.YomiAudio && window.YomiAudio.playSprintSteps) {
      window.YomiAudio.playSprintSteps(0.85, 0);
    }

    after(openLimit, () => {
      if (phase !== "OPEN") return;
      if (holdOpenRequested && currentScene.kind !== "threat") {
        // Player deliberately held Open (開): grant extra calm Ma time
        holdOpenRequested = false;
        after(3600, () => {
          if (phase === "OPEN") resolveOpenOutcome(false);
        });
      } else {
        resolveOpenOutcome(false);
      }
    });
  }

  function resolveOpenOutcome(playerClosedEarly) {
    if (phase !== "OPEN") return;
    if (threatResolved) return;
    threatResolved = true;

    if (currentScene.kind === "threat" && !playerClosedEarly) {
      // Failed to close in time on hostile entity -> shock + plunge deeper into Abyss
      triggerThreatBreach();
      return;
    }

    if (currentScene.kind === "threat" && playerClosedEarly) {
      // Successfully locked out threat
      if (closePressCount >= 3) {
        state.abyss += 0.9;
      } else {
        state.calm += 0.6;
      }
      closeDoors(() => {
        // Outside slam & frosted handprint on glass!
        glassImpactEl.classList.add("hit");
        glassFrostEl.classList.add("visible");
        if (window.YomiAudio && window.YomiAudio.playOutsideSlam) window.YomiAudio.playOutsideSlam();
        after(420, () => glassImpactEl.classList.remove("hit"));
        after(1200, nextRideStep);
      });
      return;
    }

    if ((currentScene.kind === "rescue" || currentScene.kind === "guest") && !playerClosedEarly) {
      // Peaceful human / guest stepped aboard: cinematic shadow sweep + close breathing (0% 2D cutout PNG!)
      state.rescuedCount += 1;
      state.passengerAboard = true;
      state.upper += 1.2;
      state.calm += 1.0;
      state.mirror += 0.6;
      cabinPresenceEl.classList.add("active");
      passbyVeilEl.classList.remove("sweep-left", "sweep-right");
      void passbyVeilEl.offsetWidth;
      passbyVeilEl.classList.add(Math.random() < 0.5 ? "sweep-left" : "sweep-right");
      if (window.YomiAudio) {
        if (window.YomiAudio.playRescuePassBy) window.YomiAudio.playRescuePassBy(0);
        if (window.YomiAudio.playBehindBreath) {
          after(900, () => window.YomiAudio.playBehindBreath(0.35));
        }
      }
      updatePanelLeds();
      updateMirrorVisuals();
      closeDoors(() => nextRideStep());
      return;
    }

    // Calm / ominous room: gentle close
    if (!playerClosedEarly) state.calm += 0.4;
    closeDoors(() => nextRideStep());
  }

  function triggerThreatBreach() {
    phase = "SHOCK";
    clearAllTimers();
    state.abyss += 1.8;
    state.ritualStep = 0; // Hostile breach breaks the Isekai ritual!
    state.calm = Math.max(0, state.calm - 1.0);
    jumpscareImgEl.src = currentScene.id === "impostor_smile"
      ? "assets/cutouts/jumpscare_impostor.jpg"
      : "assets/cutouts/jumpscare_monster.jpg";
    jumpscareLayerEl.classList.remove("hidden");
    if (window.YomiAudio && window.YomiAudio.playJumpscareShock) window.YomiAudio.playJumpscareShock();
    after(780, () => {
      jumpscareLayerEl.classList.add("hidden");
      setDoorsPosition(0);
      nextRideStep();
    });
  }

  function closeDoors(onClosed) {
    phase = "DOOR_CLOSING";
    if (window.YomiAudio && window.YomiAudio.playDoorSlide) window.YomiAudio.playDoorSlide(true);
    doorTarget = 0;
    after(980, () => {
      if (phase === "DOOR_CLOSING") onClosed();
    });
  }

  function nextRideStep() {
    state.ride += 1;
    if (state.ride % 4 === 0 && state.passengerAboard) {
      state.passengerAboard = false;
      cabinPresenceEl.classList.remove("active");
    }
    saveState();
    startRide();
  }

  // ---------- 4 Reachable Endings Sequence ----------
  function showEnding(ending) {
    phase = "ENDING";
    clearAllTimers();
    if (!state.endingsUnlocked.includes(ending.id)) {
      state.endingsUnlocked.push(ending.id);
    }
    stageEl.dataset.mood = ending.mood;
    triggerLinkFlash(ending.flash);
    if (window.YomiAudio && window.YomiAudio.playDreamcoreChime) window.YomiAudio.playDreamcoreChime();
    saveState();

    // Let player drink in the open ending video world for 2.2s, then show crisp readable ending card
    after(2200, () => {
      if (phase !== "ENDING") return;
      endingTitleEl.textContent = ending.title;
      endingSubEl.textContent = ending.sub;
      endingOverlayEl.classList.remove("hidden");
    });
  }

  endingOverlayEl.addEventListener("click", () => {
    if (phase !== "ENDING") return;
    endingOverlayEl.classList.add("hidden");
    // Seamless endless dream continuation (keep unlocked endings on map, soften axes for next journey)
    state.upper = 0;
    state.abyss = 0;
    state.mirror = 0;
    state.lateralHops = 0;
    state.ritualStep = 0;
    state.calm = 0;
    state.ride += 1;
    saveState();
    closeDoors(() => startRide());
  });

  // ---------- Door Open (開) & Close (閉) Handlers ----------
  function pressOpenBtn() {
    if (phase === "TITLE" || phase === "RESETTING" || phase === "ENDING") return;
    btnOpenEl.classList.add("pressed");
    after(180, () => btnOpenEl.classList.remove("pressed"));
    if (window.YomiAudio && window.YomiAudio.playButtonClick) window.YomiAudio.playButtonClick();

    if (phase === "OPEN") {
      holdOpenRequested = true;
      state.calm += 0.4;
      saveState();
    } else if (phase === "DOOR_CLOSING") {
      // Re-open door cleanly!
      clearAllTimers();
      openDoors(() => enterOpenPhase());
    }
  }

  function pressCloseBtn() {
    if (phase === "TITLE" || phase === "RESETTING" || phase === "ENDING") return;
    btnCloseEl.classList.add("pressed");
    after(180, () => btnCloseEl.classList.remove("pressed"));
    if (window.YomiAudio && window.YomiAudio.playButtonClick) window.YomiAudio.playButtonClick();

    if (phase === "OPEN") {
      closePressCount += 1;
      // Living door sensor bounce once on "bounce" style doors -> requires second firm press!
      if (doorStyle === "bounce" && !bounceTriggered) {
        bounceTriggered = true;
        if (window.YomiAudio && window.YomiAudio.playSensorBounce) window.YomiAudio.playSensorBounce();
        doorTarget = 0.42;
        after(260, () => { doorTarget = 1; });
        return;
      }
      resolveOpenOutcome(true);
    }
  }

  btnOpenEl.addEventListener("click", pressOpenBtn);
  btnCloseEl.addEventListener("click", pressCloseBtn);

  floorBtnEls.forEach((btn) => {
    btn.addEventListener("click", () => handleFloorPress(btn.dataset.floor));
  });

  // ---------- EMERGENCY LEVER = 100% COMPLETE FULL RESET (非常用 · 非常復帰) ----------
  function triggerEmergencyFullReset() {
    if (phase === "RESETTING") return;
    phase = "RESETTING";
    clearAllTimers();

    leverBtnEl.classList.add("pulled");
    if (window.YomiAudio) {
      if (window.YomiAudio.playLeverClank) window.YomiAudio.playLeverClank();
      if (window.YomiAudio.playCeilingOutage) window.YomiAudio.playCeilingOutage();
      if (window.YomiAudio.stopAmbience) window.YomiAudio.stopAmbience();
    }

    after(320, () => {
      blackoutResetEl.classList.add("active");
    });

    after(1150, () => {
      // Wipe EVERYTHING completely back to initial fresh state
      try { localStorage.removeItem(SAVE_KEY); } catch {}
      state = freshState();
      saveState();

      leverBtnEl.classList.remove("pulled");
      endingOverlayEl.classList.add("hidden");
      jumpscareLayerEl.classList.add("hidden");
      dreamClipLayerEl.classList.add("hidden");
      cabinPresenceEl.classList.remove("active");
      glassFrostEl.classList.remove("visible");
      dreamcoreBloomEl.classList.remove("active");
      setDoorsPosition(0);
      updateMood();
      updatePanelLeds();
      updateFloorButtonGlows();
      updateMirrorVisuals();
      drawShaftMap();
      setWall(1, false);

      blackoutResetEl.classList.remove("active");
      startRide(4800);
    });
  }

  leverBtnEl.addEventListener("click", triggerEmergencyFullReset);

  // ---------- Left Wall High-DPI Orthogonal Japanese Shaft Map ----------
  function drawShaftMap() {
    const ctx = shaftCanvasEl.getContext("2d");
    if (!ctx) return;
    const W = shaftCanvasEl.width;
    const H = shaftCanvasEl.height;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#070b0d";
    ctx.fillRect(0, 0, W, H);

    // Subtle schematic grid
    ctx.strokeStyle = "rgba(110, 145, 138, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 40; x < W; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 40; y < H; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    const shafts = [
      { id: "A", label: "A·静", x: 118, color: "#7cc8dc" },
      { id: "B", label: "B·深", x: 246, color: "#d65242" },
      { id: "C", label: "C·鏡", x: 374, color: "#e5a64d" },
      { id: "D", label: "D·帰", x: 502, color: "#9ae8bd" },
    ];
    const rowLabels = ["▲∞", "▲2F", "▲1F", "B1", "B2", "B4", "B5", "B10", "B∞"];
    const rowY = (r) => 92 + r * 82;
    const shaftX = (id) => (shafts.find((s) => s.id === id) || shafts[0]).x;

    // Floor horizontal guide ticks & labels
    ctx.font = "600 17px 'Courier New', 'Noto Sans JP', monospace";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let r = 0; r < rowLabels.length; r++) {
      const y = rowY(r);
      ctx.strokeStyle = r === 2 ? "rgba(165, 225, 240, 0.22)" : "rgba(130, 155, 150, 0.12)";
      ctx.lineWidth = r === 2 ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(76, y);
      ctx.lineTo(W - 24, y);
      ctx.stroke();

      ctx.fillStyle = r <= 2 ? "rgba(175, 232, 248, 0.85)" : r === 8 ? "rgba(235, 92, 76, 0.9)" : "rgba(182, 200, 195, 0.72)";
      ctx.fillText(rowLabels[r], 66, y);
    }

    // Horizontal orthogonal cross-tunnels (for surreal lateral ◀ / ▶ rides)
    const crossRows = [3, 4, 5, 6];
    ctx.strokeStyle = "rgba(150, 175, 170, 0.22)";
    ctx.lineWidth = 3;
    for (const r of crossRows) {
      ctx.beginPath();
      ctx.moveTo(shaftX("A"), rowY(r));
      ctx.lineTo(shaftX("D"), rowY(r));
      ctx.stroke();
    }

    // Vertical shaft rails
    for (const s of shafts) {
      const topR = s.id === "A" ? 0 : s.id === "D" ? 2 : 3;
      const botR = s.id === "B" ? 8 : 7;
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(s.x, rowY(topR));
      ctx.lineTo(s.x, rowY(botR));
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Shaft header
      ctx.font = "700 18px 'Noto Sans JP', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = s.color;
      ctx.fillText(s.label, s.x, 42);
    }

    // LSD-style fading orthogonal route history (strictly 90° L-bends!)
    const hist = state.history || [];
    for (let i = 1; i < hist.length; i++) {
      const a = hist[i - 1];
      const b = hist[i];
      const age = i / hist.length;
      ctx.strokeStyle = `rgba(235, 245, 240, ${(0.14 + age * 0.62).toFixed(2)})`;
      ctx.lineWidth = 2 + age * 2.5;
      const x1 = shaftX(a.shaft), y1 = rowY(a.row);
      const x2 = shaftX(b.shaft), y2 = rowY(b.row);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      if (x1 !== x2 && y1 !== y2) {
        ctx.lineTo(x1, y2);
        ctx.lineTo(x2, y2);
      } else {
        ctx.lineTo(x2, y2);
      }
      ctx.stroke();
    }

    // 4 Reachable Destination / Ending Nodes with live progress rings
    const goals = [
      { id: "dreamcore",  name: "白昼夢", x: shaftX("A"), y: rowY(0), color: "#9ee8ff", prog: Math.min(1, state.upper / 4.5) },
      { id: "abyss",      name: "深淵",   x: shaftX("B"), y: rowY(8), color: "#ff5544", prog: Math.min(1, state.abyss / 5.5) },
      { id: "mirror",     name: "鏡界",   x: shaftX("C"), y: rowY(5), color: "#ffbe58", prog: Math.min(1, state.mirror / 5.0) },
      { id: "returnWorld",name: "現世",   x: shaftX("D"), y: rowY(2), color: "#a6ffd0", prog: Math.min(1, state.ritualStep / 5.0) },
    ];

    for (const g of goals) {
      const unlocked = state.endingsUnlocked.includes(g.id);
      // Outer progress arc
      ctx.beginPath();
      ctx.arc(g.x, g.y, 25, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.06, g.prog));
      ctx.strokeStyle = g.color;
      ctx.lineWidth = unlocked ? 4 : 3;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(g.x, g.y, 19, 0, Math.PI * 2);
      ctx.fillStyle = unlocked ? g.color : "#0d1417";
      ctx.fill();
      ctx.strokeStyle = g.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.font = "700 11px 'Noto Sans JP', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = unlocked ? "#071012" : g.color;
      ctx.fillText(unlocked ? "済" : g.name, g.x, g.y + 1);
    }

    // Current elevator car glowing beacon
    const cx = shaftX(state.shaft);
    const cy = rowY(state.row);
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 24);
    grad.addColorStop(0, "rgba(255, 92, 68, 0.95)");
    grad.addColorStop(1, "rgba(255, 92, 68, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = "#fff5eb";
    ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
  }

  // ---------- 60 FPS Animation Loop (Smooth Doors + Shaft Scroll) ----------
  function tick(ts) {
    const dt = lastRafTs ? Math.min(0.05, (ts - lastRafTs) / 1000) : 0.016;
    lastRafTs = ts;

    // Smooth door leaf interpolation
    if (Math.abs(doorTarget - doorGap) > 0.002) {
      const speed = doorStyle === "rusty" ? 0.85 : doorStyle === "dreamcore" ? 1.15 : 1.75;
      const step = Math.sign(doorTarget - doorGap) * Math.min(Math.abs(doorTarget - doorGap), dt * speed);
      setDoorsPosition(doorGap + step);
    }

    // Scrolling concrete shaft behind door glass
    if (phase === "RIDING") {
      if (shaftSpeed !== 0) {
        shaftOffsetY = (shaftOffsetY + shaftSpeed * dt) % 1024;
        shaftScrollEl.style.backgroundPosition = `0 ${shaftOffsetY.toFixed(1)}px`;
      }
      if (shaftLateral !== 0) {
        shaftOffsetX = (shaftOffsetX + shaftLateral * dt) % 1024;
        shaftScrollHEl.style.backgroundPosition = `${shaftOffsetX.toFixed(1)}px 0`;
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  // ---------- Start Screen Entry ----------
  function startGame() {
    if (phase !== "TITLE") return;
    titleScreenEl.classList.add("entering");
    if (introAudioEl) { try { introAudioEl.pause(); } catch {} }
    if (window.YomiAudio && window.YomiAudio.init) {
      try { window.YomiAudio.init(); } catch {}
    }
    after(760, () => {
      titleScreenEl.classList.add("hidden");
      setWall(1, false);
      updateMood();
      updatePanelLeds();
      updateFloorButtonGlows();
      updateMirrorVisuals();
      drawShaftMap();
      startRide(4800);
    });
  }

  titleScreenEl.addEventListener("click", startGame);
  if (titleVideoEl) {
    const p = titleVideoEl.play();
    if (p && p.catch) p.catch(() => {});
  }

  // Pause/resume cleanly on Android backgrounding
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (window.YomiAudio && window.YomiAudio.pauseAll) window.YomiAudio.pauseAll();
      sceneVideoEl.pause();
    } else {
      if (window.YomiAudio && window.YomiAudio.resumeAll) window.YomiAudio.resumeAll();
      if (phase === "OPEN" || phase === "DOOR_OPENING" || phase === "ENDING") {
        const p = sceneVideoEl.play();
        if (p && p.catch) p.catch(() => {});
      }
    }
  });

  // Start RAF loop
  rafId = requestAnimationFrame(tick);

  // Clean verification & inspection API
  window.__YOMI_V5__ = {
    getState: () => ({ ...state, phase, currentWall, doorGap, currentSceneId: currentScene.id, videoSrc: sceneVideoEl.getAttribute("src"), videoTime: sceneVideoEl.currentTime, videoPaused: sceneVideoEl.paused }),
    startGame,
    setWall: (w) => setWall(w, false),
    pressFloor: (f) => handleFloorPress(f),
    pressOpen: pressOpenBtn,
    pressClose: pressCloseBtn,
    pullEmergencyLever: triggerEmergencyFullReset,
    fastRide: (ms = 500) => startRide(ms),
    setDoorsForShot: (g) => { doorTarget = g; setDoorsPosition(g); },
    forceEnding: (id) => { if (ENDINGS[id]) { loadSceneVideo(ENDINGS[id].video); setDoorsPosition(1); showEnding(ENDINGS[id]); } },
  };
})();
