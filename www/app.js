/* YOMI v1.1 — Full Photorealistic Japanese Psycho-Horror Elevator Experience
 * All 8 real-phone upgrades implemented cleanly:
 * 1. Transparent human PNG cutouts stepping across threshold beside player (1.6s) then gliding behind
 * 2. Real 3.4-4.2s visible photorealistic elevator shaft descent behind closed door glass
 * 3. Oppressive silence + spatial SFX + occasional brief (4-6s) eerie Japanese psycho-music
 * 4. Real photorealistic jumpscares + hard cut to black + red emergency power outage + glass marks + cabin sag
 * 5. 100% photorealistic dark weathered brushed steel cabin surfaces & corners
 * 6. 100% instant 2D screen-space touch overlay (10/10 hit rate, never swallowed by swipe!)
 * 7. 60 FPS pre-rendered subway dream map (zero redraws during 3D drag, GPU-composited station dot)
 * 8. Zero 1ms play-icon flash on Android WebView (1x1 transparent poster + WebChromeClient + video-ready fade)
 */
(function () {
  "use strict";

  const STORAGE_KEY = "yomi_save_v11";

  const stage = document.getElementById("stage");
  const sceneImg = document.getElementById("scene-img");
  const sceneVideo = document.getElementById("scene-video");
  const corridorTint = document.getElementById("corridor-tint");
  const shaftScroll = document.getElementById("shaft-scroll");
  const shaftVeil = document.getElementById("shaft-veil");
  const doorLeft = document.getElementById("door-left");
  const doorRight = document.getElementById("door-right");
  const glassImpact = document.getElementById("glass-impact");
  const glassMarks = document.getElementById("glass-marks");
  const boardingWrap = document.getElementById("boarding-cutout-wrap");
  const boardingCutout = document.getElementById("boarding-cutout");
  const passbyVeil = document.getElementById("passby-veil");
  const cabinPresence = document.getElementById("cabin-presence");
  const elevatorFrame = document.getElementById("elevator-frame");
  const ledArrow = document.getElementById("led-arrow");
  const ledFloor = document.getElementById("led-floor");
  const closeGlow = document.getElementById("panel-close-glow");
  const rescueLeds = Array.from(document.querySelectorAll(".rescue-led"));
  const mirrorAnomalyEl = document.getElementById("mirror-anomaly");
  const leverAlertEl = document.getElementById("lever-visual-alert");
  const emergencyRed = document.getElementById("emergency-red");
  const jumpscareLayer = document.getElementById("jumpscare-layer");
  const jumpscareImg = document.getElementById("jumpscare-img");
  const peripheralShadow = document.getElementById("peripheral-shadow");
  const flashbackLayer = document.getElementById("flashback-layer");
  const flashbackImg = document.getElementById("flashback-img");
  const dreamClipLayer = document.getElementById("dream-clip-layer");
  const dreamClipVideo = document.getElementById("dream-clip-video");
  const whiteFlash = document.getElementById("white-flash");
  const flickerLayer = document.getElementById("flicker-layer");
  const titleScreen = document.getElementById("title-screen");
  const titleVideo = document.getElementById("title-video");
  const dreamScreen = document.getElementById("dream-screen");
  const dreamRunEl = document.getElementById("dream-run");
  const dreamCodeEl = document.getElementById("dream-code");
  const dreamCanvas = document.getElementById("dream-canvas");
  const mapCanvas = document.getElementById("map-canvas");
  const mapCurDot = document.getElementById("map-cur-dot");

  // 2D Screen-Space Touch Overlay Buttons (100% reliable, never swallowed by CSS 3D or swipe!)
  const hit2dClose = document.getElementById("hit2d-close");
  const hit2dFloors = Array.from(document.querySelectorAll(".hit2d-floor"));
  const hit2dLever = document.getElementById("hit2d-lever");
  const hit2dMirror = document.getElementById("hit2d-mirror");

  // Point 8: Reveal <video> ONLY after real first frame has decoded (0ms play-icon flash!)
  function wireZeroFlashVideo(vid) {
    if (!vid) return;
    const showReady = () => { if (vid.readyState >= 2) vid.classList.add("video-ready"); };
    vid.addEventListener("loadeddata", showReady);
    vid.addEventListener("playing", showReady);
    if (vid.readyState >= 2) vid.classList.add("video-ready");
  }
  wireZeroFlashVideo(titleVideo);
  wireZeroFlashVideo(sceneVideo);
  wireZeroFlashVideo(dreamClipVideo);

  const DREAM_CLIPS = [
    "assets/video/dream_flash_1.mp4",
    "assets/video/dream_flash_2.mp4",
  ];

  const SKIN_ASSETS = {
    normal: "assets/elevator_frame.png",
    kanji: "assets/elevator_skin_kanji.png",
    crimson: "assets/elevator_skin_crimson.png",
    surreal: "assets/elevator_mut_surreal.png",
  };

  const ENCOUNTERS = [
    {
      id: "vid_chase_woman",
      kind: "chase_rescue",
      video: "assets/video/vid_chase_woman.mp4",
      depth: "assets/depth/vid_chase_woman.jpg",
      cutout: "assets/cutouts/cutout_woman.png",
      jumpscare: "assets/cutouts/jumpscare_monster.jpg",
      ambience: "silence",
      durationMs: 6800,
      rescueAt: 0.36, // Woman steps across threshold beside you (1.6s), then pale pursuer charges!
      passSide: -1,
      closeMode: "jammed",
      tapsRequired: 7,
      threatStatic: 0.65,
      deltaRescue: { surreal: 0.04, mood: 0.24, liminal: -0.05 },
      deltaEarly: { surreal: 0.16, mood: -0.28, liminal: 0.08 },
    },
    {
      id: "vid_injured_man",
      kind: "rescue_human",
      video: "assets/video/vid_injured_man.mp4",
      depth: "assets/depth/vid_injured_man.jpg",
      cutout: "assets/cutouts/cutout_man.png",
      ambience: "silence",
      durationMs: 6800,
      rescueAt: 0.48,
      passSide: 1,
      closeMode: "normal",
      threatStatic: 0.15,
      deltaRescue: { surreal: -0.06, mood: 0.28, liminal: -0.06 },
      deltaEarly: { surreal: 0.15, mood: -0.26, liminal: 0.08 },
    },
    {
      id: "vid_impostor_smile",
      kind: "impostor_video",
      video: "assets/video/vid_impostor_smile.mp4",
      depth: "assets/depth/vid_impostor_smile.jpg",
      jumpscare: "assets/cutouts/jumpscare_impostor.jpg",
      ambience: "silence",
      durationMs: 6200,
      closeMode: "delayed",
      whisperWindow: true,
      soothingContrastChance: 0.45,
      threatStatic: 0.55,
      deltaAllow: { surreal: 0.30, mood: -0.34, liminal: 0.12 },
      deltaDeny: { surreal: 0.05, mood: 0.10, liminal: 0.03 },
    },
    {
      id: "vid_monster_sprint",
      kind: "monster_sprint",
      video: "assets/video/vid_monster_sprint.mp4",
      depth: "assets/depth/vid_monster_sprint.jpg",
      jumpscare: "assets/cutouts/jumpscare_monster.jpg",
      ambience: "silence",
      durationMs: 5800,
      closeMode: "jammed",
      tapsRequired: 8,
      whisperWindow: true,
      threatStatic: 0.85,
      deltaDeny: { surreal: 0.18, mood: -0.10, liminal: 0.08 },
    },
    {
      id: "mutant_sprinter",
      kind: "mutant_sprinter",
      video: "assets/video/vid_monster_sprint.mp4",
      depth: "assets/depth/vid_monster_sprint.jpg",
      jumpscare: "assets/cutouts/jumpscare_monster.jpg",
      ambience: "silence",
      durationMs: 6000,
      mutateAt: 0.42,
      closeMode: "jammed",
      tapsRequired: 7,
      threatStatic: 0.78,
      deltaDeny: { surreal: 0.22, mood: -0.08, liminal: 0.12 },
    },
    {
      id: "vid_liminal_dream",
      kind: "liminal",
      video: "assets/video/vid_liminal_dream.mp4",
      depth: "assets/depth/vid_liminal_dream.jpg",
      ambience: "liminal",
      durationMs: 6600,
      closeMode: "normal",
      tensionFakeoutChance: 0.50,
      threatStatic: 0.0,
      deltaAllow: { surreal: 0.20, mood: -0.04, liminal: 0.32 },
      deltaDeny: { surreal: 0.06, mood: -0.04, liminal: 0.14 },
    },
    {
      id: "vid_calm_lantern",
      kind: "pleasant",
      video: "assets/video/vid_calm_lantern.mp4",
      depth: "assets/depth/vid_calm_lantern.jpg",
      ambience: "pleasant",
      durationMs: 6800,
      closeMode: "normal",
      threatStatic: 0.0,
      deltaAllow: { surreal: 0.06, mood: 0.36, liminal: 0.06 },
      deltaDeny: { surreal: 0.06, mood: -0.10, liminal: 0.06 },
    },
    {
      id: "oldman_slow",
      kind: "slow_walker",
      image: "assets/scene_oldman_slow.png",
      depth: "assets/depth/scene_oldman_slow.jpg",
      cutout: "assets/cutouts/cutout_oldman.png",
      ambience: "silence",
      durationMs: 9000,
      rescueAt: 0.72,
      passSide: -1,
      closeMode: "normal",
      threatStatic: 0.10,
      deltaRescue: { surreal: -0.06, mood: 0.26, liminal: -0.04 },
      deltaEarly: { surreal: 0.14, mood: -0.24, liminal: 0.08 },
    },
    {
      id: "side_door_step",
      kind: "side_door_step",
      image: "assets/scene_worker_duo.png",
      depth: "assets/depth/scene_worker_duo.jpg",
      cutout: "assets/cutouts/cutout_man.png",
      ambience: "silence",
      durationMs: 7400,
      rescueAt: 0.56,
      passSide: 1,
      closeMode: "normal",
      threatStatic: 0.18,
      deltaRescue: { surreal: -0.04, mood: 0.22, liminal: -0.04 },
      deltaEarly: { surreal: 0.14, mood: -0.22, liminal: 0.08 },
    },
    {
      id: "normal_sprinter",
      kind: "normal_sprinter",
      image: "assets/scene_guard.png",
      depth: "assets/depth/scene_guard.jpg",
      cutout: "assets/cutouts/cutout_guard.png",
      ambience: "silence",
      durationMs: 6400,
      rescueAt: 0.52,
      passSide: -1,
      closeMode: "normal",
      threatStatic: 0.20,
      deltaRescue: { surreal: -0.06, mood: 0.24, liminal: -0.05 },
      deltaEarly: { surreal: 0.14, mood: -0.24, liminal: 0.08 },
    },
    {
      id: "wheelchair_empty",
      kind: "liminal",
      image: "assets/scene_wheelchair_empty.png",
      depth: "assets/depth/scene_wheelchair_empty.jpg",
      ambience: "liminal",
      durationMs: 7000,
      closeMode: "normal",
      tensionFakeoutChance: 0.55,
      threatStatic: 0.0,
      deltaAllow: { surreal: 0.18, mood: -0.06, liminal: 0.28 },
      deltaDeny: { surreal: 0.06, mood: -0.04, liminal: 0.12 },
    },
    {
      id: "impostor_guard",
      kind: "tricky",
      image: "assets/scene_impostor_guard.png",
      depth: "assets/depth/scene_impostor_guard.jpg",
      jumpscare: "assets/cutouts/jumpscare_impostor.jpg",
      ambience: "silence",
      durationMs: 6800,
      closeMode: "delayed",
      whisperWindow: true,
      soothingContrastChance: 0.45,
      threatStatic: 0.60,
      deltaAllow: { surreal: 0.28, mood: -0.32, liminal: 0.12 },
      deltaDeny: { surreal: 0.06, mood: 0.08, liminal: 0.04 },
    },
    {
      id: "white_ghost",
      kind: "threat_flicker",
      image: "assets/scene_white_ghost.png",
      depth: "assets/depth/scene_white_ghost.jpg",
      jumpscare: "assets/cutouts/jumpscare_monster.jpg",
      ambience: "silence",
      durationMs: 7800,
      closeMode: "jammed",
      tapsRequired: 9,
      needsPowerReset: true,
      whisperWindow: true,
      threatStatic: 0.82,
      deltaDeny: { surreal: 0.20, mood: -0.12, liminal: 0.12 },
    },
    {
      id: "grey_figure",
      kind: "memory_eraser",
      image: "assets/scene_grey_figure.png",
      depth: "assets/depth/scene_grey_figure.jpg",
      ambience: "silence",
      durationMs: 6800,
      closeMode: "delayed",
      rare: true,
      threatStatic: 0.0,
      deltaAllow: { surreal: 0.36, mood: -0.05, liminal: 0.35 },
      deltaDeny: { surreal: 0.14, mood: -0.08, liminal: 0.12 },
    },
  ];

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function defaultState() {
    return {
      run: 1,
      floor: 0,
      displayFloor: "B1",
      surreal: 0,
      mood: 0.05,
      liminal: 0.12,
      protection: 0,
      curse: 0,
      rescued: 0,
      lockedOut: 0,
      lastId: null,
      soundBank: 0,
      visits: [],
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return Object.assign(defaultState(), JSON.parse(raw));
    } catch (_) {
      return defaultState();
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }
  window.saveGame = saveState;

  let state = loadState();
  let phase = "title";
  let currentEncounter = null;
  let encounterProgress = 0;
  let doorOpenAmount = 0;
  let doorTarget = 0;
  let tapsNeeded = 1;
  let tapsDone = 0;
  let totalCloseTaps = 0; // QA metric for 10/10 button responsiveness
  let powerDown = false;
  let delayPending = false;
  let lastFlickerStep = 0;
  let humanBoarded = false;
  let cutoutStanding = false;
  let chaseSprintFired = false;
  let mutantFlipped = false;
  let calmStreak = 0;
  let floorJumpTimer = null;
  let lastFrameTs = 0;
  let mapDirty = true;
  let lastOutcome = null;

  // Visible elevator shaft descent physics (3.4-4.2s)
  let shaftPosY = 0;
  let shaftVelY = 0;
  let descentElapsed = 0;
  let descentTotalMs = 3600;
  let glassMarksActive = false;

  // Continuous 3D head-turning
  let yaw = 0;
  let yawTarget = 0;
  let yawVel = 0;
  let dragging = false;
  let dragLastX = 0;
  let dragLastTs = 0;
  let mirrorStareMs = 0;
  let mirrorAnomalyActive = false;
  let mirrorTriggeredThisTurn = false;
  let dreamClipPlaying = false;

  let passZoomBoost = 0;
  let passShiftX = 0;
  let shaderBlackout = 0;
  let shaderMutate = 0;

  function lookingAway() { return Math.abs(yaw) > 26; }

  // Point 6: Keep 2D screen-space touch overlay synced with current head-turn angle!
  function syncTouchOverlay() {
    const inGame = phase !== "title" && phase !== "entering" && phase !== "blackout_end" && phase !== "jumpscare";
    const frontActive = inGame && Math.abs(yaw) < 25;
    const rightActive = inGame && yaw > 45;
    hit2dClose.classList.toggle("hidden", !frontActive);
    hit2dFloors.forEach((b) => b.classList.toggle("hidden", !frontActive));
    hit2dLever.classList.toggle("hidden", !rightActive);
    hit2dMirror.classList.toggle("hidden", !rightActive);
  }

  function updateRescueLeds() {
    const litCount = Math.min(rescueLeds.length, state.rescued || 0);
    rescueLeds.forEach((led, idx) => led.classList.toggle("lit", idx < litCount));
  }

  function triggerCabinJolt() {
    stage.classList.remove("jolt");
    void stage.offsetWidth;
    stage.classList.add("jolt");
    if (navigator.vibrate) { try { navigator.vibrate([35, 30, 55]); } catch (_) {} }
    setTimeout(() => stage.classList.remove("jolt"), 400);
  }

  function triggerCabinSag() {
    stage.classList.remove("cabin-sag");
    void stage.offsetWidth;
    stage.classList.add("cabin-sag");
    window.YomiAudio.playCabinGroan();
    if (navigator.vibrate) { try { navigator.vibrate([50, 40, 70]); } catch (_) {} }
    setTimeout(() => stage.classList.remove("cabin-sag"), 580);
  }

  function triggerGlassImpact(mode) {
    if (!glassImpact) return;
    glassImpact.classList.remove("hit", "knock");
    void glassImpact.offsetWidth;
    glassImpact.classList.add(mode === "knock" ? "knock" : "hit");
    if (mode !== "knock") {
      // Monster slam leaves lingering grimy handprint / glass crack / condensation on the window!
      glassMarksActive = true;
      glassMarks.classList.add("visible");
    }
    setTimeout(() => glassImpact.classList.remove("hit", "knock"), mode === "knock" ? 1350 : 620);
  }

  // Point 1: Transparent human PNG cutout steps across threshold right beside you (1.6s), breathes, then glides behind you!
  function triggerCutoutBoarding(enc) {
    const side = (enc && enc.passSide) < 0 ? -1 : 1;
    const cutoutUrl = (enc && enc.cutout) || "assets/cutouts/cutout_woman.png";
    cutoutStanding = true;

    boardingCutout.src = cutoutUrl;
    boardingCutout.className = "boarding-cutout";
    boardingWrap.classList.add("active");
    void boardingCutout.offsetWidth;
    boardingCutout.classList.add(side < 0 ? "standing-left" : "standing-right");

    passZoomBoost = 0.08;
    passShiftX = side * 0.03;
    showPresencePass();
    window.YomiAudio.playRescuePassBy(side);
    if (navigator.vibrate) { try { navigator.vibrate(25); } catch (_) {} }

    // Stand visibly beside player for 1.6 seconds, then glide smoothly behind you!
    setTimeout(() => {
      if (!cutoutStanding) return;
      boardingCutout.classList.remove("standing-left", "standing-right");
      boardingCutout.classList.add(side < 0 ? "exiting-left" : "exiting-right");
      passZoomBoost = 0;
      passShiftX = 0;
      setTimeout(() => {
        boardingWrap.classList.remove("active");
        boardingCutout.className = "boarding-cutout";
        cutoutStanding = false;
      }, 600);
    }, 1600);
  }

  function clearCutoutImmediate() {
    cutoutStanding = false;
    boardingWrap.classList.remove("active");
    boardingCutout.className = "boarding-cutout";
    passZoomBoost = 0;
    passShiftX = 0;
  }

  // Exact eye-level ego framing matching Pete's screenshot
  function syncCabinGeometry() {
    const w = stage.clientWidth || window.innerWidth || 412;
    const h = stage.clientHeight || window.innerHeight || 915;
    const wallW = Math.round(w * 1.22);
    const wallH = Math.round(h * 1.18);
    const wallR = Math.round(wallW * 0.50);
    const camP = Math.round(w * 0.64);
    stage.style.setProperty("--wall-w", wallW + "px");
    stage.style.setProperty("--wall-h", wallH + "px");
    stage.style.setProperty("--wall-r", wallR + "px");
    stage.style.setProperty("--cam-p", camP + "px");
    mapDirty = true;
    drawFloorMapIfDirty();
  }

  function computeSkin() {
    const cycle = (state.run - 1 + Math.floor(state.floor / 4)) % 4;
    if (state.liminal >= 0.62 || cycle === 3) return "surreal";
    if (state.mood <= -0.30 || state.curse > 0 || cycle === 2) return "crimson";
    if (state.surreal >= 0.25 || cycle === 1) return "kanji";
    return "normal";
  }

  function updateElevatorSkin() {
    const skin = computeSkin();
    stage.setAttribute("data-skin", skin);
    const targetSrc = SKIN_ASSETS[skin] || SKIN_ASSETS.normal;
    if (!elevatorFrame.src.endsWith(targetSrc)) {
      elevatorFrame.src = targetSrc;
    }
    const dNorm = clamp(state.floor / 14 + Math.max(0, state.surreal) * 0.3, 0, 1);
    window.YomiAudio.setDepth(dNorm);
  }

  function updateCloseGlow() {
    const locked = phase !== "encounter" || powerDown;
    closeGlow.classList.toggle("locked", locked);
    const urgent =
      phase === "encounter" &&
      currentEncounter &&
      (currentEncounter.kind === "threat_flicker" ||
        currentEncounter.kind === "monster_sprint" ||
        currentEncounter.kind === "impostor_video" ||
        (currentEncounter.kind === "mutant_sprinter" && mutantFlipped) ||
        (currentEncounter.kind === "chase_rescue" && humanBoarded));
    closeGlow.classList.toggle("urgent", Boolean(urgent));
  }

  function showPresencePass() {
    cabinPresence.classList.add("pass");
    setTimeout(() => cabinPresence.classList.remove("pass"), 900);
  }

  function computeNextDisplayFloor(prev) {
    const m = /^B(d+)$/.exec(prev || "B1");
    const cur = m ? parseInt(m[1], 10) : Math.max(1, state.floor);
    const r = Math.random();
    if (state.floor >= 4 && r < 0.14) return "B?";
    if (state.floor >= 5 && r < 0.24) return "B44";
    if (state.floor >= 3 && r < 0.34) return "B13";
    if (cur > 2 && r < 0.44) return "B" + (cur - 1);
    if (r < 0.72) return "B" + (cur + 2 + Math.floor(Math.random() * 4));
    return "B" + (cur + 1);
  }

  function startFloorJumpSequence(finalLabel) {
    if (floorJumpTimer) { clearInterval(floorJumpTimer); floorJumpTimer = null; }
    const pool = ["B1", "B2", "B4", "B5", "B7", "B9", "B13", "B?", "B18", "B44", "B0"];
    let ticks = 0;
    floorJumpTimer = setInterval(() => {
      if (phase !== "descending") {
        clearInterval(floorJumpTimer);
        floorJumpTimer = null;
        return;
      }
      ticks++;
      if (ticks % 5 === 0 && Math.random() < 0.30) {
        ledArrow.textContent = "▲";
        ledFloor.textContent = pool[Math.floor(Math.random() * pool.length)];
      } else {
        ledArrow.textContent = "▼";
        ledFloor.textContent = ticks > 11 ? finalLabel : pool[Math.floor(Math.random() * pool.length)];
      }
    }, 260);
  }

  function triggerFlashback() {
    if (!state.visits || state.visits.length < 2) return;
    const past = state.visits[Math.floor(Math.random() * state.visits.length)];
    const enc = ENCOUNTERS.find((e) => e.id === past.id && e.image);
    if (!enc) return;
    flashbackImg.src = enc.image;
    flashbackLayer.classList.remove("hidden");
    window.YomiAudio.playFlickerSnap();
    setTimeout(() => flashbackLayer.classList.add("hidden"), 460);
  }

  function triggerDreamClip(idx) {
    if (dreamClipPlaying) return;
    dreamClipPlaying = true;
    const chosen = DREAM_CLIPS[(idx != null ? idx : Math.floor(Math.random() * DREAM_CLIPS.length)) % DREAM_CLIPS.length];
    dreamClipVideo.classList.remove("video-ready");
    dreamClipVideo.src = chosen;
    dreamClipVideo.currentTime = 0;
    dreamClipLayer.classList.remove("hidden");
    window.YomiAudio.deadSilence(4200);
    const done = () => {
      dreamClipLayer.classList.add("hidden");
      try { dreamClipVideo.pause(); } catch (_) {}
      dreamClipPlaying = false;
    };
    dreamClipVideo.onended = done;
    dreamClipVideo.onerror = done;
    const p = dreamClipVideo.play();
    if (p && p.catch) p.catch(done);
    setTimeout(() => { if (dreamClipPlaying) done(); }, 5400);
  }

  function pickEncounter() {
    const f = state.floor;
    const nightmareDrift = clamp(-state.mood + state.surreal * 0.4 + (state.run - 1) * 0.15, 0, 1.4);

    if (f === 1 && state.run === 1) return ENCOUNTERS.find((e) => e.id === "vid_chase_woman");
    if (f === 2 && state.run === 1) return ENCOUNTERS.find((e) => e.id === "vid_liminal_dream");
    if (f === 3 && state.run === 1) return ENCOUNTERS.find((e) => e.id === "vid_injured_man");

    if (f >= 4 && Math.random() < (0.09 + state.liminal * 0.08)) {
      return ENCOUNTERS.find((e) => e.id === "grey_figure");
    }

    const beat = f % 3;
    let pool = [];
    if (beat === 0) {
      pool = ENCOUNTERS.filter((e) =>
        e.id === "vid_liminal_dream" || e.id === "vid_calm_lantern" || e.id === "wheelchair_empty" || e.id === "oldman_slow"
      );
    } else if (beat === 1) {
      const mutateChance = clamp(0.18 + nightmareDrift * 0.34, 0.18, 0.65);
      if (Math.random() < mutateChance) {
        pool = ENCOUNTERS.filter((e) => e.id === "mutant_sprinter" || e.id === "vid_chase_woman");
      } else {
        pool = ENCOUNTERS.filter((e) =>
          e.id === "vid_chase_woman" || e.id === "vid_injured_man" || e.id === "side_door_step" || e.id === "normal_sprinter"
        );
      }
    } else {
      pool = ENCOUNTERS.filter((e) =>
        e.id === "vid_impostor_smile" || e.id === "vid_monster_sprint" || e.id === "mutant_sprinter" || e.id === "impostor_guard" || e.id === "white_ghost"
      );
    }

    const filtered = pool.filter((e) => e.id !== state.lastId);
    const list = filtered.length ? filtered : pool;
    return list[Math.floor(Math.random() * list.length)] || ENCOUNTERS[0];
  }

  function applySceneMedia(enc) {
    shaderBlackout = 0;
    shaderMutate = 0;

    if (enc.video) {
      sceneImg.classList.add("hidden");
      sceneVideo.classList.remove("hidden");
      if (!sceneVideo.src.endsWith(enc.video)) {
        sceneVideo.classList.remove("video-ready");
        sceneVideo.src = enc.video;
      }
      sceneVideo.loop = enc.kind === "liminal" || enc.kind === "pleasant";
      sceneVideo.muted = true;
      try { sceneVideo.currentTime = 0; } catch (_) {}
      const p = sceneVideo.play();
      if (p && p.catch) p.catch(() => {});
      if (window.YomiDepth) {
        window.YomiDepth.setSource(sceneVideo);
        window.YomiDepth.setDepth(enc.depth || "");
      }
    } else {
      try { sceneVideo.pause(); } catch (_) {}
      sceneVideo.classList.add("hidden");
      sceneImg.classList.remove("hidden");
      sceneImg.src = enc.image;
      if (window.YomiDepth) {
        window.YomiDepth.setSource(sceneImg);
        window.YomiDepth.setDepth(enc.depth || "");
      }
    }

    if (enc.kind === "pleasant") {
      corridorTint.style.background = "rgba(255, 196, 120, 0.12)";
      corridorTint.style.opacity = "0.55";
    } else if (enc.kind === "liminal") {
      corridorTint.style.background = "rgba(95, 165, 155, 0.15)";
      corridorTint.style.opacity = "0.45";
    } else if (enc.kind === "memory_eraser") {
      corridorTint.style.background = "rgba(150, 160, 162, 0.22)";
      corridorTint.style.opacity = "0.55";
    } else if (state.curse > 0) {
      corridorTint.style.background = "rgba(80, 18, 18, 0.25)";
      corridorTint.style.opacity = "0.55";
    } else {
      corridorTint.style.opacity = "0";
    }
  }

  // Point 2: Real 3.4-4.2s visible shaft descent behind the two vertical glass door windows!
  function beginDescent() {
    phase = "descending";
    doorTarget = 0;
    powerDown = false;
    delayPending = false;
    humanBoarded = false;
    chaseSprintFired = false;
    mutantFlipped = false;
    shaderBlackout = 0;
    shaderMutate = 0;
    clearCutoutImmediate();

    leverAlertEl.classList.remove("alert");
    emergencyRed.classList.remove("active");
    // Show scrolling photorealistic elevator shaft behind the closed door glass!
    shaftScroll.classList.add("active");
    shaftVeil.classList.remove("active");
    descentElapsed = 0;
    descentTotalMs = 3400 + Math.random() * 800;
    shaftVelY = 0;

    updateCloseGlow();
    updateRescueLeds();
    syncTouchOverlay();

    const nextBank = (state.run + Math.floor(state.floor / 3)) % 3;
    state.soundBank = nextBank;
    window.YomiAudio.setSoundBank(nextBank);
    window.YomiAudio.setThreatStatic(0);
    window.YomiAudio.setMotor(true);
    window.YomiAudio.setHeartbeat(0);

    state.floor += 1;
    const nextEnc = pickEncounter();
    state.lastId = nextEnc.id;
    currentEncounter = Object.assign({}, nextEnc);

    if (currentEncounter.kind === "slow_walker") {
      const dreadFactor = clamp(-state.mood + (state.run - 1) * 0.15, 0, 1);
      currentEncounter.durationMs = Math.round(9000 + dreadFactor * 2600);
    }

    const nextLabel = computeNextDisplayFloor(state.displayFloor);
    state.displayFloor = nextLabel;
    startFloorJumpSequence(nextLabel);
    updateElevatorSkin();
    mapDirty = true;
    drawFloorMapIfDirty();
    saveState();

    // Occasional sudden cabin sag with metallic cable groan during descent!
    if (state.floor >= 2 && Math.random() < 0.34) {
      setTimeout(() => { if (phase === "descending") triggerCabinSag(); }, 1350);
    }

    // Point 3: Quiet eerie Japanese psycho-music fades in ONLY occasionally (every 3rd-4th floor) for ~4.5s!
    if (state.floor % 3 === 0) {
      setTimeout(() => { if (phase === "descending" || phase === "encounter") window.YomiAudio.playBriefPsychoMusic(4600); }, 1100);
    }

    if (state.run >= 2 && Math.random() < 0.22) {
      setTimeout(() => { if (phase === "descending") triggerFlashback(); }, 1650);
    }

    setTimeout(() => {
      if (phase !== "descending") return;
      arriveAtFloor();
    }, descentTotalMs);
  }

  function arriveAtFloor() {
    if (floorJumpTimer) { clearInterval(floorJumpTimer); floorJumpTimer = null; }
    ledArrow.textContent = "▼";
    ledFloor.textContent = state.displayFloor;
    window.YomiAudio.setMotor(false);
    window.YomiAudio.playThud(); // Real mechanical braking stop!
    triggerCabinJolt();

    // Load next corridor video/image ONLY right when the lift stops!
    applySceneMedia(currentEncounter);
    shaftScroll.classList.remove("active");
    if (glassMarksActive && Math.random() < 0.55) {
      glassMarksActive = false;
      glassMarks.classList.remove("visible");
    }

    if (currentEncounter.kind !== "memory_eraser") {
      const unsettling = state.floor >= 3 || state.surreal > 0.2 || state.mood < -0.15;
      window.YomiAudio.playBing(unsettling);
    }
    if (currentEncounter.whisperWindow) {
      setTimeout(() => window.YomiAudio.playWhisperGlass(), 240);
    }

    setTimeout(() => {
      if (phase !== "descending") return;
      openEncounter();
    }, 580);
  }

  function openEncounter() {
    phase = "opening";
    encounterProgress = 0;
    humanBoarded = false;
    chaseSprintFired = false;
    mutantFlipped = false;
    tapsDone = 0;
    lastFlickerStep = 0;
    shaderBlackout = 0;
    shaderMutate = 0;

    let mode = currentEncounter.closeMode || "normal";
    const jamRelief = Math.min(3, (state.rescued || 0) * 1);
    if (state.curse > 0 && mode === "normal" && Math.random() < 0.40) mode = "delayed";
    currentEncounter._effectiveMode = mode;
    tapsNeeded = mode === "jammed" ? Math.max(4, (currentEncounter.tapsRequired || 8) - jamRelief) : 1;

    // Point 4: Power outage with pulsing red emergency light!
    powerDown = Boolean(currentEncounter.needsPowerReset);
    if (powerDown) {
      leverAlertEl.classList.add("alert");
      emergencyRed.classList.add("active");
      flickerLayer.style.opacity = "0.45";
      window.YomiAudio.playFlickerSnap();
    } else {
      leverAlertEl.classList.remove("alert");
      emergencyRed.classList.remove("active");
      flickerLayer.style.opacity = "0";
    }

    if (currentEncounter.video) {
      try {
        sceneVideo.currentTime = 0;
        const p = sceneVideo.play();
        if (p && p.catch) p.catch(() => {});
      } catch (_) {}
    }

    updateElevatorSkin();
    window.YomiAudio.setAmbience(currentEncounter.ambience || "silence");
    window.YomiAudio.setThreatStatic(currentEncounter.threatStatic || 0);
    if (currentEncounter.kind !== "memory_eraser") {
      window.YomiAudio.playDoorSlide(false);
    }
    doorTarget = 1;

    setTimeout(() => {
      if (phase !== "opening") return;
      phase = "encounter";
      updateCloseGlow();
      syncTouchOverlay();

      if (currentEncounter.soothingContrastChance && Math.random() < currentEncounter.soothingContrastChance) {
        window.YomiAudio.playSoothingContrast();
      } else if (currentEncounter.tensionFakeoutChance && Math.random() < currentEncounter.tensionFakeoutChance) {
        window.YomiAudio.playTensionFakeout();
      } else if (currentEncounter.kind === "monster_sprint") {
        window.YomiAudio.setThreatStatic(0);
        window.YomiAudio.deadSilence(1050);
        setTimeout(() => {
          if (phase === "encounter") {
            window.YomiAudio.playSprintSteps(1.18, 0);
            window.YomiAudio.setHeartbeat(128);
          }
        }, 1100);
      } else if (currentEncounter.kind === "chase_rescue" || currentEncounter.kind === "normal_sprinter" || currentEncounter.kind === "mutant_sprinter") {
        window.YomiAudio.playSprintSteps(0.88, 0);
        window.YomiAudio.setHeartbeat(98);
      } else if (currentEncounter.kind === "threat_flicker") {
        window.YomiAudio.setHeartbeat(92);
      } else if (currentEncounter.kind === "memory_eraser") {
        window.YomiAudio.deadSilence(4500);
      }
    }, 520);
  }

  function applyDelta(d) {
    if (!d) return;
    state.surreal = clamp(state.surreal + (d.surreal || 0), -1, 1);
    state.mood = clamp(state.mood + (d.mood || 0), -1, 1);
    state.liminal = clamp(state.liminal + (d.liminal || 0), 0, 1);
  }

  function recordVisit(enc, outcome) {
    if (!Array.isArray(state.visits)) state.visits = [];
    state.visits.push({
      run: state.run,
      floor: state.floor,
      id: enc ? enc.id : "unknown",
      kind: enc ? enc.kind : "unknown",
      outcome,
    });
    if (state.visits.length > 36) state.visits = state.visits.slice(-36);
    mapDirty = true;
  }

  function triggerGreyMemoryFlash() {
    whiteFlash.classList.add("bang");
    if (Array.isArray(state.visits) && state.visits.length > 2) {
      state.visits = state.visits.slice(-2);
    }
    mapDirty = true;
    saveState();
    drawFloorMapIfDirty();
    setTimeout(() => {
      whiteFlash.classList.remove("bang");
      triggerDreamClip(1);
    }, 520);
  }

  function isHumanRescueKind(kind) {
    return (
      kind === "chase_rescue" ||
      kind === "rescue_human" ||
      kind === "slow_walker" ||
      kind === "side_door_step" ||
      kind === "normal_sprinter"
    );
  }

  function closeDoorsAndResolve(closedByPlayer) {
    if (phase !== "encounter") return;
    phase = "closing";
    doorTarget = 0;
    delayPending = false;
    updateCloseGlow();
    syncTouchOverlay();
    window.YomiAudio.setHeartbeat(0);
    window.YomiAudio.setThreatStatic(0);
    window.YomiAudio.playDoorSlide(true);

    const enc = currentEncounter;
    let outcome = "closed";

    if (enc.kind === "chase_rescue") {
      calmStreak = 0;
      if (closedByPlayer) {
        if (humanBoarded) {
          outcome = "rescued";
          applyDelta(enc.deltaRescue);
          setTimeout(() => {
            window.YomiAudio.playGlassSlam();
            triggerCabinJolt();
            triggerGlassImpact("hit");
          }, 340);
        } else {
          outcome = "locked_out";
          state.lockedOut = (state.lockedOut || 0) + 1;
          state.curse = Math.min(3, state.curse + 1);
          applyDelta(enc.deltaEarly);
          setTimeout(() => {
            window.YomiAudio.playLockedOutKnock();
            triggerGlassImpact("knock");
          }, 320);
        }
      }
    } else if (isHumanRescueKind(enc.kind)) {
      if (closedByPlayer && !humanBoarded) {
        calmStreak = 0;
        outcome = "locked_out";
        state.lockedOut = (state.lockedOut || 0) + 1;
        state.curse = Math.min(3, state.curse + 1);
        applyDelta(enc.deltaEarly);
        setTimeout(() => {
          window.YomiAudio.playLockedOutKnock();
          triggerGlassImpact("knock");
        }, 320);
      } else {
        outcome = "rescued";
        applyDelta(enc.deltaRescue);
      }
    } else if (closedByPlayer) {
      calmStreak = 0;
      outcome = "denied";
      applyDelta(enc.deltaDeny);
      if (
        enc.kind === "threat_flicker" ||
        enc.kind === "monster_sprint" ||
        enc.kind === "mutant_sprinter" ||
        enc.kind === "impostor_video"
      ) {
        setTimeout(() => {
          window.YomiAudio.playGlassSlam();
          triggerCabinJolt();
          triggerGlassImpact("hit");
        }, 320);
      }
    } else {
      calmStreak += 1;
      outcome = "allowed";
      if (enc.kind === "memory_eraser") {
        triggerGreyMemoryFlash();
      } else if (enc.kind === "tricky" || enc.kind === "impostor_video") {
        // Point 1 & 4: Letting an impostor in triggers a real Jumpscare!
        triggerCaught();
        return;
      } else if (enc.kind === "liminal" || enc.kind === "pleasant") {
        applyDelta(enc.deltaAllow);
      }
      if (calmStreak >= 3 && enc.kind !== "memory_eraser") {
        calmStreak = 0;
        setTimeout(() => triggerDreamClip(0), 400);
      }
    }

    lastOutcome = outcome;
    recordVisit(enc, outcome);
    updateRescueLeds();
    saveState();

    setTimeout(() => {
      if (phase !== "closing") return;
      flickerLayer.style.opacity = "0";
      shaderBlackout = 0;
      shaderMutate = 0;
      beginDescent();
    }, 950);
  }

  // Point 4: Real photorealistic JUMPSCARE -> Hard Cut to BLACK -> Seamless Endless Next Run!
  function triggerCaught() {
    if (phase !== "encounter" && phase !== "closing") return;
    if (state.protection > 0) {
      state.protection -= 1;
      window.YomiAudio.playGlassSlam();
      triggerCabinJolt();
      triggerGlassImpact("hit");
      flickerLayer.style.opacity = "0.88";
      setTimeout(() => { flickerLayer.style.opacity = "0"; }, 180);
      phase = "encounter";
      closeDoorsAndResolve(true);
      return;
    }

    phase = "jumpscare";
    syncTouchOverlay();
    clearCutoutImmediate();
    window.YomiAudio.setHeartbeat(0);
    window.YomiAudio.setThreatStatic(0);
    window.YomiAudio.stopAmbience();
    window.YomiAudio.playJumpscareShock();
    if (navigator.vibrate) { try { navigator.vibrate([120, 40, 180]); } catch (_) {} }

    // 1) Explode photorealistic horror close-up + strobe + shake!
    jumpscareImg.src = (currentEncounter && currentEncounter.jumpscare) || "assets/cutouts/jumpscare_monster.jpg";
    jumpscareLayer.classList.remove("hidden");

    lastOutcome = "caught";
    recordVisit(currentEncounter, "caught");
    state.run += 1;
    state.floor = 0;
    state.curse = 0;
    state.surreal = clamp(state.surreal + 0.14, -1, 1);
    state.mood = clamp(state.mood - 0.14, -1, 1);
    saveState();

    // 2) HARD CUT TO PURE BLACK after 650ms!
    setTimeout(() => {
      jumpscareLayer.classList.add("hidden");
      phase = "blackout_end";
      flickerLayer.style.opacity = "1";
      shaderBlackout = 1;
      window.YomiAudio.deadSilence(1200);

      // 3) Seamless transition into next mutated run (NO Game Over!)
      setTimeout(() => {
        yaw = 0; yawTarget = 0; yawVel = 0;
        drawDreamScale();
        dreamRunEl.textContent = "FAHRT " + String(state.run).padStart(2, "0");
        const sCode = String(Math.round((state.surreal + 1) * 50)).padStart(2, "0");
        const mCode = String(Math.round((state.mood + 1) * 50)).padStart(2, "0");
        const lCode = String(Math.round(state.liminal * 100)).padStart(2, "0");
        dreamCodeEl.textContent = "S" + sCode + " · M" + mCode + " · L" + lCode;
        dreamScreen.classList.remove("hidden");

        setTimeout(() => {
          dreamScreen.classList.add("hidden");
          flickerLayer.style.opacity = "0";
          shaderBlackout = 0;
          doorOpenAmount = 0;
          doorTarget = 0;
          applyDoorPositions();
          beginDescent();
        }, 2200);
      }, 650);
    }, 650);
  }

  function drawDreamScale() {
    const c = dreamCanvas.getContext("2d");
    const w = dreamCanvas.width;
    const h = dreamCanvas.height;
    c.clearRect(0, 0, w, h);
    c.strokeStyle = "rgba(150, 165, 160, 0.12)";
    c.lineWidth = 1;
    for (let i = 1; i < 6; i++) {
      const p = (w / 6) * i;
      c.beginPath(); c.moveTo(p, 0); c.lineTo(p, h); c.stroke();
      c.beginPath(); c.moveTo(0, p); c.lineTo(w, p); c.stroke();
    }
    c.strokeStyle = "rgba(190, 205, 200, 0.28)";
    c.beginPath(); c.moveTo(w / 2, 10); c.lineTo(w / 2, h - 10); c.stroke();
    c.beginPath(); c.moveTo(10, h / 2); c.lineTo(w - 10, h / 2); c.stroke();
    const ringR = 24 + state.liminal * 82;
    c.strokeStyle = "rgba(110, 210, 215, 0.42)";
    c.setLineDash([4, 4]);
    c.beginPath(); c.arc(w / 2, h / 2, ringR, 0, Math.PI * 2); c.stroke();
    c.setLineDash([]);
    const px = w / 2 + state.surreal * (w * 0.38);
    const py = h / 2 - state.mood * (h * 0.38);
    c.strokeStyle = "rgba(255, 58, 50, 0.35)";
    c.beginPath(); c.moveTo(px, 0); c.lineTo(px, h); c.stroke();
    c.beginPath(); c.moveTo(0, py); c.lineTo(w, py); c.stroke();
    const grad = c.createRadialGradient(px, py, 1, px, py, 18);
    grad.addColorStop(0, "rgba(255, 55, 48, 1)");
    grad.addColorStop(1, "rgba(255, 55, 48, 0)");
    c.fillStyle = grad;
    c.beginPath(); c.arc(px, py, 18, 0, Math.PI * 2); c.fill();
  }

  // Point 6: 100% Instant 2D Screen-Space Button Handler (deduped touchstart + pointerdown, NEVER missed!)
  let lastCloseTapTs = 0;
  function handleClosePress(e) {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    const now = performance.now();
    if (now - lastCloseTapTs < 45) return;
    lastCloseTapTs = now;
    totalCloseTaps += 1;

    window.YomiAudio.ensure();
    window.YomiAudio.playButtonClick();
    if (navigator.vibrate) { try { navigator.vibrate(25); } catch (_) {} }

    closeGlow.classList.add("pressed");
    setTimeout(() => closeGlow.classList.remove("pressed"), 110);

    if (phase !== "encounter") return;
    if (powerDown) {
      leverAlertEl.classList.add("alert");
      return;
    }

    const mode = currentEncounter._effectiveMode || "normal";
    if (mode === "jammed") {
      tapsDone += 1;
      doorTarget = Math.max(0.18, 1 - (tapsDone / tapsNeeded) * 0.78);
      if (tapsDone >= tapsNeeded) {
        closeDoorsAndResolve(true);
      }
    } else if (mode === "delayed") {
      if (!delayPending) {
        delayPending = true;
        setTimeout(() => {
          if (phase === "encounter") closeDoorsAndResolve(true);
        }, 720);
      }
    } else {
      closeDoorsAndResolve(true);
    }
  }

  hit2dClose.addEventListener("touchstart", handleClosePress, { passive: false });
  hit2dClose.addEventListener("pointerdown", handleClosePress);

  hit2dFloors.forEach((btn) => {
    const onFloorTap = (e) => {
      e.stopPropagation();
      e.preventDefault();
      window.YomiAudio.ensure();
      window.YomiAudio.playButtonClick();
      if (navigator.vibrate) { try { navigator.vibrate(18); } catch (_) {} }
      if (phase === "encounter") state.surreal = clamp(state.surreal + 0.015, -1, 1);
    };
    btn.addEventListener("touchstart", onFloorTap, { passive: false });
    btn.addEventListener("pointerdown", onFloorTap);
  });

  let lastLeverTs = 0;
  function handleLeverPress(e) {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    const now = performance.now();
    if (now - lastLeverTs < 60) return;
    lastLeverTs = now;
    window.YomiAudio.ensure();
    window.YomiAudio.playLeverClank();
    triggerCabinJolt();
    if (powerDown) {
      powerDown = false;
      leverAlertEl.classList.remove("alert");
      emergencyRed.classList.remove("active");
      flickerLayer.style.opacity = "0";
      shaderBlackout = 0;
      updateCloseGlow();
    }
  }
  hit2dLever.addEventListener("touchstart", handleLeverPress, { passive: false });
  hit2dLever.addEventListener("pointerdown", handleLeverPress);

  const onMirrorTap = (e) => {
    e.stopPropagation();
    e.preventDefault();
    window.YomiAudio.ensure();
    showMirrorAnomaly(true);
  };
  hit2dMirror.addEventListener("touchstart", onMirrorTap, { passive: false });
  hit2dMirror.addEventListener("pointerdown", onMirrorTap);

  function showMirrorAnomaly(force = false) {
    if (!force && mirrorTriggeredThisTurn) return;
    mirrorTriggeredThisTurn = true;
    mirrorAnomalyActive = true;
    mirrorAnomalyEl.classList.add("visible");
    window.YomiAudio.playWhisperGlass();
  }

  function hideMirrorAnomaly() {
    mirrorAnomalyActive = false;
    mirrorAnomalyEl.classList.remove("visible");
  }

  function flashPeripheralShadow() {
    peripheralShadow.classList.add("flash");
    setTimeout(() => peripheralShadow.classList.remove("flash"), 340);
  }

  // Smooth 3D head-turn drag (never fires when touching a 2D overlay button because buttons stopPropagation!)
  function onDragStart(clientX) {
    if (phase === "title" || phase === "entering" || phase === "blackout_end" || phase === "jumpscare") return;
    dragging = true;
    dragLastX = clientX;
    dragLastTs = performance.now();
    yawVel = 0;
  }

  function onDragMove(clientX) {
    if (!dragging) return;
    const now = performance.now();
    const dx = clientX - dragLastX;
    const dt = Math.max(8, now - dragLastTs);
    dragLastX = clientX;
    dragLastTs = now;

    const w = stage.clientWidth || window.innerWidth || 412;
    const degDelta = (-dx / w) * 142;
    yaw = clamp(yaw + degDelta, -92, 92);
    yawTarget = yaw;
    yawVel = (degDelta / dt) * 1000;
    // Point 7: ZERO canvas redraws during drag -> silky 60 FPS!
  }

  function onDragEnd() {
    if (!dragging) return;
    dragging = false;
    const projected = yaw + clamp(yawVel * 0.14, -36, 36);
    if (projected < -34) {
      yawTarget = -90;
    } else if (projected > 34) {
      yawTarget = 90;
      if (Math.random() < 0.45) showMirrorAnomaly(false);
    } else {
      yawTarget = 0;
      if (mirrorAnomalyActive) {
        hideMirrorAnomaly();
        flashPeripheralShadow();
      }
      mirrorTriggeredThisTurn = false;
    }
  }

  stage.addEventListener("pointerdown", (e) => {
    if (e.target && e.target.closest && e.target.closest("#touch-overlay")) return;
    onDragStart(e.clientX);
  });
  window.addEventListener("pointermove", (e) => onDragMove(e.clientX));
  window.addEventListener("pointerup", () => onDragEnd());
  window.addEventListener("pointercancel", () => onDragEnd());

  window.addEventListener("load", () => {
    window.YomiAudio.startIntroTrack();
  });

  function startFromTitle() {
    if (phase !== "title") return;
    phase = "entering";
    window.YomiAudio.ensure();
    window.YomiAudio.playStartImpact();
    syncCabinGeometry();
    updateRescueLeds();
    titleScreen.classList.add("entering");
    flickerLayer.style.opacity = "0.42";
    setTimeout(() => { flickerLayer.style.opacity = "0"; }, 140);
    setTimeout(() => {
      titleScreen.classList.add("hidden");
      titleScreen.classList.remove("entering");
      try { titleVideo.pause(); } catch (_) {}
      beginDescent();
    }, 860);
  }
  titleScreen.addEventListener("click", startFromTitle);
  titleScreen.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") startFromTitle();
  });

  function applyDoorPositions() {
    const pct = doorOpenAmount * 96;
    doorLeft.style.transform = "translateX(" + (-pct).toFixed(2) + "%)";
    doorRight.style.transform = "translateX(" + pct.toFixed(2) + "%)";
    window.YomiAudio.setDoorOpen(doorOpenAmount > 0.12);
    if (glassMarks) glassMarks.style.visibility = doorOpenAmount > 0.08 ? "hidden" : "visible";
  }

  function tick(ts) {
    const dt = Math.min(0.05, (ts - (lastFrameTs || ts)) / 1000);
    lastFrameTs = ts;

    // 1) 3D head-turning with inertia
    if (!dragging) {
      const diff = yawTarget - yaw;
      yaw += diff * Math.min(1, dt * 11.5);
      if (Math.abs(diff) < 0.08) yaw = yawTarget;
    }

    const rideVib = phase === "descending" ? Math.sin(ts * 0.036) * 1.9 : 0;
    const breathY = Math.sin(ts * 0.0017) * 2.2 + rideVib;
    const breathPitch = Math.sin(ts * 0.0013) * 0.42;
    stage.style.setProperty("--yaw", yaw.toFixed(2) + "deg");
    stage.style.setProperty("--pitch", breathPitch.toFixed(2) + "deg");
    stage.style.setProperty("--breath-y", breathY.toFixed(2) + "px");
    syncTouchOverlay();

    if (window.YomiDepth) {
      const px = clamp(-yaw / 52, -1.2, 1.2) + Math.sin(ts * 0.0011) * 0.14;
      const py = Math.cos(ts * 0.00085) * 0.10 + (breathY / 28);
      window.YomiDepth.setMotion(px, py);
    }

    // 2) Point 2: Real smooth vertical elevator shaft scrolling UPWARD during descent!
    if (phase === "descending") {
      descentElapsed += dt * 1000;
      const p = clamp(descentElapsed / descentTotalMs, 0, 1);
      // Smooth accelerate -> fast cruise -> decelerate braking curve
      const speedCurve = p < 0.18 ? (p / 0.18) : p > 0.80 ? Math.max(0.05, (1 - p) / 0.20) : 1.0;
      shaftVelY = 760 * speedCurve;
      shaftPosY = (shaftPosY - shaftVelY * dt) % 1024;
      shaftScroll.style.backgroundPosition = "0px " + Math.round(shaftPosY) + "px";
    }

    // Mirror staring -> rare 480p dream clip
    if (phase !== "title" && phase !== "entering" && yaw > 68 && !dreamClipPlaying) {
      mirrorStareMs += dt * 1000;
      if (mirrorStareMs > 1800 && !mirrorAnomalyActive && Math.random() < 0.02) showMirrorAnomaly(false);
      if (mirrorStareMs > 3800) {
        mirrorStareMs = 0;
        hideMirrorAnomaly();
        triggerDreamClip(0);
      }
    } else {
      mirrorStareMs = 0;
      if (yaw < 22 && mirrorAnomalyActive) hideMirrorAnomaly();
    }

    // 3) Heavy mechanical doors
    const doorSpeed = phase === "closing" ? 3.1 : 2.2;
    if (Math.abs(doorTarget - doorOpenAmount) > 0.002) {
      const dir = Math.sign(doorTarget - doorOpenAmount);
      doorOpenAmount = clamp(doorOpenAmount + dir * doorSpeed * dt, 0, 1);
      if (dir > 0 && doorOpenAmount > doorTarget) doorOpenAmount = doorTarget;
      if (dir < 0 && doorOpenAmount < doorTarget) doorOpenAmount = doorTarget;
      applyDoorPositions();
    }

    // 4) Encounter progression
    if (phase === "encounter" && currentEncounter && !dreamClipPlaying) {
      const lookAwayMult = lookingAway() ? 1.85 : 1.0;
      const step = (dt * 1000 * lookAwayMult) / currentEncounter.durationMs;
      encounterProgress = clamp(encounterProgress + step, 0, 1);

      if (isHumanRescueKind(currentEncounter.kind)) {
        const rescueAt = currentEncounter.rescueAt || 0.45;
        if (!humanBoarded && encounterProgress >= rescueAt) {
          humanBoarded = true;
          state.rescued = (state.rescued || 0) + 1;
          state.protection = Math.min(2, (state.protection || 0) + 1);
          updateRescueLeds();
          triggerCutoutBoarding(currentEncounter);
          updateCloseGlow();
        }
        if (currentEncounter.kind === "chase_rescue" && humanBoarded && !chaseSprintFired && encounterProgress >= rescueAt + 0.08) {
          chaseSprintFired = true;
          window.YomiAudio.playSprintSteps(1.25, 0);
          window.YomiAudio.setHeartbeat(134);
          window.YomiAudio.setThreatStatic(0.92);
        }
      }

      if (currentEncounter.kind === "mutant_sprinter" && !mutantFlipped && encounterProgress >= (currentEncounter.mutateAt || 0.42)) {
        mutantFlipped = true;
        shaderMutate = 0.88;
        shaderBlackout = 0.85;
        flickerLayer.style.opacity = "0.88";
        window.YomiAudio.playMutationSnap();
        window.YomiAudio.setHeartbeat(138);
        window.YomiAudio.setThreatStatic(1.0);
        updateCloseGlow();
        setTimeout(() => {
          shaderBlackout = 0;
          flickerLayer.style.opacity = "0";
        }, 160);
      }

      if (currentEncounter.kind === "threat_flicker" && encounterProgress > 0.42 && lastFlickerStep < 1) {
        lastFlickerStep = 1;
        window.YomiAudio.playFlickerSnap();
        flickerLayer.style.opacity = "0.96";
        shaderBlackout = 0.96;
        setTimeout(() => {
          flickerLayer.style.opacity = powerDown ? "0.45" : "0";
          shaderBlackout = powerDown ? 0.35 : 0;
          window.YomiAudio.playWhisperGlass();
        }, 180);
      }

      if (!powerDown && !shaderBlackout && Math.random() < (state.curse > 0 ? 0.024 : 0.006)) {
        flickerLayer.style.opacity = "0.34";
        shaderBlackout = 0.32;
        setTimeout(() => {
          if (!powerDown && phase === "encounter") {
            flickerLayer.style.opacity = "0";
            shaderBlackout = 0;
          }
        }, 65);
      }

      let baseZoom = 1.03 + encounterProgress * (
        currentEncounter.kind === "monster_sprint" ||
        currentEncounter.kind === "mutant_sprinter" ||
        (currentEncounter.kind === "chase_rescue" && humanBoarded)
          ? 0.18
          : 0.08
      ) + passZoomBoost;
      let sideDrift = passShiftX;
      if (currentEncounter.kind === "side_door_step") {
        sideDrift += (1 - Math.min(1, encounterProgress * 1.6)) * 0.06;
      }

      if (window.YomiDepth) {
        window.YomiDepth.setEffect({
          zoom: baseZoom,
          shiftX: sideDrift,
          blackout: shaderBlackout,
          mutate: shaderMutate,
          strength: 0.058,
        });
      }

      if (encounterProgress >= 1) {
        const lethal =
          currentEncounter.kind === "threat_flicker" ||
          currentEncounter.kind === "monster_sprint" ||
          currentEncounter.kind === "mutant_sprinter" ||
          currentEncounter.kind === "impostor_video" ||
          currentEncounter.kind === "chase_rescue";
        if (lethal) triggerCaught();
        else closeDoorsAndResolve(false);
      }
    }

    requestAnimationFrame(tick);
  }

  function drawFloorMapIfDirty() {
    if (!mapDirty) return;
    mapDirty = false;
    drawFloorMap();
    // Position GPU-composited station dot on active floor!
    const wallEl = document.getElementById("wall-left");
    const rect = wallEl ? wallEl.getBoundingClientRect() : stage.getBoundingClientRect();
    const maxRows = 12;
    const currentDepth = clamp(state.floor || 1, 1, maxRows);
    const topPct = 13;
    const botPct = 86;
    const yPct = topPct + ((currentDepth - 1) / (maxRows - 1)) * (botPct - topPct);
    if (mapCurDot && rect.width > 0) {
      mapCurDot.style.left = "50%";
      mapCurDot.style.top = yPct.toFixed(2) + "%";
    }
  }

  // ---------- Linke 3D-Wand: Verblassende U-Bahn-Traumkarte nach unten ----------
  function mulberry32(a) {
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getMetalTexture() {
    const img = elevatorFrame;
    if (!img || !img.complete || !img.naturalWidth) return null;
    const cv = document.createElement("canvas");
    cv.width = 64; cv.height = 256;
    cv.getContext("2d").drawImage(img, 82, 240, 64, 512, 0, 0, 64, 256);
    return cv;
  }

  function drawFloorMap() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const wallEl = document.getElementById("wall-left");
    const rect = wallEl ? wallEl.getBoundingClientRect() : stage.getBoundingClientRect();
    const W = Math.max(360, Math.round((rect.width || 480) * dpr));
    const H = Math.max(760, Math.round((rect.height || 960) * dpr));
    if (mapCanvas.width !== W || mapCanvas.height !== H) {
      mapCanvas.width = W;
      mapCanvas.height = H;
    }
    // Hotfix 1.1: Software-2D-Kontext – kein GPU-Canvas-Verlust (weisse Wand) auf Android-WebView
    const c = mapCanvas.getContext("2d", { alpha: false, willReadFrequently: true });
    c.fillStyle = "#0b0e0f";
    c.fillRect(0, 0, W, H);

    const tex = getMetalTexture();
    if (tex) {
      c.fillStyle = c.createPattern(tex, "repeat");
      c.fillRect(0, 0, W, H);
      c.fillStyle = "rgba(6, 9, 10, 0.56)";
      c.fillRect(0, 0, W, H);
    } else {
      c.fillStyle = "#111517";
      c.fillRect(0, 0, W, H);
    }

    c.strokeStyle = "rgba(0, 0, 0, 0.68)";
    c.lineWidth = 2 * dpr;
    [W * 0.11, W * 0.89].forEach((x) => {
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke();
    });

    const lg = c.createLinearGradient(0, 0, 0, H);
    lg.addColorStop(0, "rgba(195, 215, 212, 0.14)");
    lg.addColorStop(0.28, "rgba(120, 140, 138, 0.03)");
    lg.addColorStop(1, "rgba(0, 0, 0, 0.62)");
    c.fillStyle = lg;
    c.fillRect(0, 0, W, H);

    const px = W * 0.16, py = H * 0.10, pw = W * 0.68, ph = H * 0.78;
    c.fillStyle = "rgba(0, 0, 0, 0.74)";
    c.fillRect(px - 5 * dpr, py - 5 * dpr, pw + 10 * dpr, ph + 10 * dpr);

    const plate = c.createLinearGradient(px, py, px + pw, py + ph);
    plate.addColorStop(0, "#14191b");
    plate.addColorStop(0.5, "#0d1113");
    plate.addColorStop(1, "#090c0e");
    c.fillStyle = plate;
    c.fillRect(px, py, pw, ph);

    c.strokeStyle = "rgba(148, 160, 158, 0.32)";
    c.lineWidth = 2 * dpr;
    c.strokeRect(px, py, pw, ph);

    [[px + 10 * dpr, py + 10 * dpr], [px + pw - 10 * dpr, py + 10 * dpr],
     [px + 10 * dpr, py + ph - 10 * dpr], [px + pw - 10 * dpr, py + ph - 10 * dpr]].forEach(([sx, sy]) => {
      const sg = c.createRadialGradient(sx - dpr, sy - dpr, 0.5, sx, sy, 4 * dpr);
      sg.addColorStop(0, "#8e9694");
      sg.addColorStop(1, "#1e2223");
      c.fillStyle = sg;
      c.beginPath(); c.arc(sx, sy, 4 * dpr, 0, Math.PI * 2); c.fill();
    });

    const visits = Array.isArray(state.visits) ? state.visits : [];
    const currentDepth = Math.max(1, state.floor || 1);
    const maxRows = 11;
    const topY = py + ph * 0.08;
    const botY = py + ph * 0.92;
    const stepY = (botY - topY) / (maxRows - 1);
    const cx = px + pw * 0.50;

    // Alte Markierungen verblassen über frühere Fahrten!
    function fadeOf(v) {
      if (!v) return 0;
      const age = Math.max(0, (state.run || 1) - (v.run || state.run));
      return Math.max(0.22, 1 - age * 0.28);
    }

    const COL_MAIN = "rgba(215, 224, 220, 0.72)";
    const COL_DIM = "rgba(150, 164, 162, 0.34)";

    function subwayBranch(x0, y0, x1, y1, rgb, alpha) {
      const dx = x1 - x0;
      const diag = Math.min(Math.abs(dx), (y1 - y0) * 0.45);
      const midY = y0 + diag;
      const col = alpha > 0 ? "rgba(" + rgb + "," + (0.82 * alpha).toFixed(2) + ")" : COL_DIM;
      c.save();
      c.strokeStyle = col;
      c.lineWidth = (alpha > 0 ? 3.2 : 1.7) * dpr;
      c.lineCap = "round";
      c.lineJoin = "round";
      if (alpha > 0.35) { c.shadowColor = col; c.shadowBlur = 7 * dpr; }
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x0 + Math.sign(dx) * diag, midY);
      c.lineTo(x1, midY);
      c.lineTo(x1, y1);
      c.stroke();
      c.restore();
    }

    function stationDot(x, y, rgb, alpha, isCurrent, label) {
      const r = (isCurrent ? 6.0 : alpha > 0 ? 4.4 : 3.0) * dpr;
      if (isCurrent) {
        const g = c.createRadialGradient(x, y, 0, x, y, r * 3.4);
        g.addColorStop(0, "rgba(255, 52, 44, 0.85)");
        g.addColorStop(1, "rgba(255, 52, 44, 0)");
        c.fillStyle = g;
        c.beginPath(); c.arc(x, y, r * 3.4, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = isCurrent ? "#ff3b30" : alpha > 0 ? "#0e1214" : "#151a1c";
      c.strokeStyle = isCurrent ? "#ffd2cc" : alpha > 0 ? "rgba(" + rgb + "," + (0.9 * alpha).toFixed(2) + ")" : "rgba(135, 148, 146, 0.28)";
      c.lineWidth = (alpha > 0 || isCurrent ? 2.1 : 1.2) * dpr;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.stroke();

      if (label) {
        c.font = "700 " + Math.round(9.2 * dpr) + 'px "Courier New", monospace';
        c.fillStyle = isCurrent ? "rgba(255, 110, 100, 0.95)" : alpha > 0 ? "rgba(208, 218, 214, " + (0.78 * alpha).toFixed(2) + ")" : "rgba(135, 148, 146, 0.26)";
        c.textAlign = "center";
        c.fillText(label, x, y - 8.5 * dpr);
      }
    }

    const visitByFloor = {};
    for (const v of visits) visitByFloor[v.floor] = v;

    for (let i = 0; i < maxRows - 1; i++) {
      const y0 = topY + i * stepY;
      const y1 = topY + (i + 1) * stepY;
      const lit = (i + 1) < currentDepth;
      c.save();
      c.strokeStyle = lit ? COL_MAIN : COL_DIM;
      c.lineWidth = (lit ? 3.2 : 1.9) * dpr;
      c.beginPath(); c.moveTo(cx, y0); c.lineTo(cx, y1); c.stroke();
      c.restore();
    }

    const rnd = mulberry32(4401 + state.run * 31);
    const branchNodes = [];

    for (let i = 0; i < maxRows - 1; i++) {
      const depth = i + 1;
      const y0 = topY + i * stepY;
      const y1 = topY + Math.min(maxRows - 1, i + 1.55) * stepY;
      const v = visitByFloor[depth];
      const f = fadeOf(v);

      if (i % 2 === 0 || (v && (v.kind === "helpful" || v.kind === "pleasant" || v.outcome === "rescued"))) {
        const lx = cx - pw * (0.20 + (i % 3) * 0.055);
        const aL = (v && (v.kind === "helpful" || v.kind === "pleasant" || v.outcome === "rescued")) ? f : 0;
        subwayBranch(cx, y0, lx, y1, "232,168,84", aL);
        branchNodes.push({ x: lx, y: y1, rgb: "232,168,84", a: aL });
        if (i >= 2 && i < maxRows - 3 && rnd() < 0.65) {
          const lx2 = Math.max(px + 20 * dpr, lx - pw * 0.10);
          const y2 = Math.min(botY, y1 + stepY * 1.25);
          const aL2 = aL > 0 && state.mood > 0.05 ? aL * 0.85 : 0;
          subwayBranch(lx, y1, lx2, y2, "232,168,84", aL2);
          branchNodes.push({ x: lx2, y: y2, rgb: "232,168,84", a: aL2 });
        }
      }

      if (i % 2 === 1 || (v && (v.kind === "liminal" || v.kind === "tricky" || v.kind === "threat_flicker" || v.kind === "threat_sprint" || v.kind === "memory_eraser"))) {
        const isLim = (v && (v.kind === "liminal" || v.kind === "memory_eraser")) || (!v && i % 4 === 1);
        const rx = cx + pw * (isLim ? 0.21 : 0.29);
        const rgbR = isLim ? "96,214,212" : "225,58,52";
        const aR = (v && (v.kind === "liminal" || v.kind === "tricky" || v.kind === "threat_flicker" || v.kind === "threat_sprint" || v.kind === "memory_eraser" || v.outcome === "caught")) ? f : 0;
        subwayBranch(cx, y0, rx, y1, rgbR, aR);
        branchNodes.push({ x: rx, y: y1, rgb: rgbR, a: aR });
        if (i >= 1 && i < maxRows - 3 && rnd() < 0.7) {
          const rx2 = Math.min(px + pw - 20 * dpr, rx + pw * 0.09);
          const y2 = Math.min(botY, y1 + stepY * 1.3);
          subwayBranch(rx, y1, rx2, y2, rgbR, aR);
          branchNodes.push({ x: rx2, y: y2, rgb: rgbR, a: aR });
        }
      }
    }

    for (const bn of branchNodes) stationDot(bn.x, bn.y, bn.rgb, bn.a, false, null);

    for (let i = 0; i < maxRows; i++) {
      const depth = i + 1;
      const y = topY + i * stepY;
      const isCur = depth === Math.min(currentDepth, maxRows);
      const a = depth <= currentDepth ? 1 : 0;
      const lbl = depth === maxRows ? "B?" : (depth === 1 || depth === currentDepth || depth % 3 === 0 ? "B" + depth : null);
      stationDot(cx, y, "215,224,220", a, isCur, lbl);
    }

    c.fillStyle = "rgba(255, 65, 58, 0.45)";
    c.beginPath();
    c.moveTo(cx - 6 * dpr, botY + 12 * dpr);
    c.lineTo(cx + 6 * dpr, botY + 12 * dpr);
    c.lineTo(cx, botY + 21 * dpr);
    c.closePath();
    c.fill();

    const gg = c.createLinearGradient(px, py, px + pw * 0.85, py + ph * 0.55);
    gg.addColorStop(0, "rgba(215, 232, 228, 0.09)");
    gg.addColorStop(0.35, "rgba(215, 232, 228, 0.02)");
    gg.addColorStop(1, "rgba(180, 200, 198, 0.05)");
    c.fillStyle = gg;
    c.fillRect(px, py, pw, ph);

    const vg = c.createRadialGradient(W / 2, H * 0.45, W * 0.25, W / 2, H * 0.5, H * 0.72);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,0.62)");
    c.fillStyle = vg;
    c.fillRect(0, 0, W, H);
  }

  window.addEventListener("resize", syncCabinGeometry);
  elevatorFrame.addEventListener("load", () => { mapDirty = true; drawFloorMapIfDirty(); });
  mapCanvas.addEventListener("contextlost", (e) => { e.preventDefault(); });
  mapCanvas.addEventListener("contextrestored", () => { mapDirty = true; drawFloorMapIfDirty(); });


  // Debug/QA Hooks for automated v1.1 verification
  window.__yomiDebug = {
    getState: () => ({
      phase,
      yaw,
      yawTarget,
      doorOpenAmount,
      encounterProgress,
      humanBoarded,
      cutoutStanding,
      cutoutVisible: boardingWrap.classList.contains("active"),
      shaftActive: shaftScroll.classList.contains("active"),
      jumpscareVisible: !jumpscareLayer.classList.contains("hidden"),
      totalCloseTaps,
      tapsDone,
      lastOutcome,
      litRescueLeds: rescueLeds.filter((l) => l.classList.contains("lit")).length,
      state,
    }),
    setYaw: (deg) => {
      yaw = clamp(deg, -92, 92);
      yawTarget = yaw;
      stage.style.setProperty("--yaw", yaw.toFixed(2) + "deg");
      syncTouchOverlay();
    },
    resetTapCount: () => { totalCloseTaps = 0; },
    forceEncounter: (id, openAmt = 1, displayLbl = null) => {
      const enc = ENCOUNTERS.find((e) => e.id === id);
      if (!enc) return false;
      titleScreen.classList.add("hidden");
      dreamScreen.classList.add("hidden");
      jumpscareLayer.classList.add("hidden");
      shaftScroll.classList.remove("active");
      shaftVeil.classList.remove("active");
      clearCutoutImmediate();
      currentEncounter = Object.assign({}, enc);
      currentEncounter._effectiveMode = enc.closeMode || "normal";
      tapsNeeded = currentEncounter._effectiveMode === "jammed" ? 12 : 1;
      tapsDone = 0;
      powerDown = false;
      humanBoarded = false;
      chaseSprintFired = false;
      mutantFlipped = false;
      applySceneMedia(currentEncounter);
      phase = "encounter";
      encounterProgress = 0.22;
      doorOpenAmount = openAmt;
      doorTarget = openAmt;
      applyDoorPositions();
      ledFloor.textContent = displayLbl || state.displayFloor || "B13";
      updateElevatorSkin();
      updateCloseGlow();
      updateRescueLeds();
      syncTouchOverlay();
      return true;
    },
    triggerCutoutNow: () => {
      if (!currentEncounter) return;
      humanBoarded = true;
      state.rescued = (state.rescued || 0) + 1;
      updateRescueLeds();
      triggerCutoutBoarding(currentEncounter);
    },
    forceDescentDemo: () => {
      titleScreen.classList.add("hidden");
      jumpscareLayer.classList.add("hidden");
      clearCutoutImmediate();
      phase = "descending";
      doorOpenAmount = 0;
      doorTarget = 0;
      applyDoorPositions();
      shaftScroll.classList.add("active");
      glassMarks.classList.add("visible");
      ledFloor.textContent = "B13";
      syncTouchOverlay();
    },
    triggerJumpscareDemo: () => {
      state.protection = 0;
      triggerCaught();
    },
  };

  syncCabinGeometry();
  updateRescueLeds();
  applyDoorPositions();
  syncTouchOverlay();
  requestAnimationFrame(tick);
})();
