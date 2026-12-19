/* YOMI v4.0 — Japanese Psychological Horror Endless Dream Elevator
 * Clean ground-up architecture:
 * - Single deterministic State Machine: TITLE -> RIDING -> ARRIVING -> DOOR_OPEN -> DOOR_CLOSING -> RIDING
 * - Central phase timer registry (clearAllPhaseTimers on every transition -> zero race conditions)
 * - 100% native hardware-decoded 480p looping <video> on all 20 floors (zero WebGL video freeze, zero static fallbacks)
 * - Heavy, random ride durations (4.5s - 15.5s) across all 4 surreal directions (▼, ▲, ◀, ▶) via normal 6-button panel
 * - Ultra-rare Dream Clips: NEVER before ride 8, hard >= 12 ride cooldown, <= 5.5% chance
 * - Zero 2D boarding PNG cutouts: cinematic doorway light-dip, shadow sweep, spatial breathing & spectral mirror reflection
 * - Zero clutter: no capacity/weight plaque, no hectic diary text popups, strictly 90-degree orthogonal 4-shaft map
 */
(function () {
  "use strict";

  const STORAGE_KEY = "yomi_save_v40";

  // DOM References
  const stage = document.getElementById("stage");
  const sceneVideo = document.getElementById("scene-video");
  const sceneVideoPreload = document.getElementById("scene-video-preload");
  const corridorTint = document.getElementById("corridor-tint");
  const shaftScroll = document.getElementById("shaft-scroll");
  const shaftScrollH = document.getElementById("shaft-scroll-h");
  const shaftVeil = document.getElementById("shaft-veil");
  const doorLeft = document.getElementById("door-left");
  const doorRight = document.getElementById("door-right");
  const glassImpact = document.getElementById("glass-impact");
  const glassMarks = document.getElementById("glass-marks");
  const glassFrost = document.getElementById("glass-frost");
  const dreamcoreBloom = document.getElementById("dreamcore-bloom");
  const ceilingBlackout = document.getElementById("ceiling-blackout");
  const mirrorBreath = document.getElementById("mirror-breath");
  const mirrorKanji = document.getElementById("mirror-kanji");
  const thresholdFlicker = document.getElementById("threshold-flicker");
  const passbyVeil = document.getElementById("passby-veil");
  const cabinPresence = document.getElementById("cabin-presence");
  const elevatorFrame = document.getElementById("elevator-frame");
  const ledPanel = document.getElementById("led-panel");
  const ledArrow = document.getElementById("led-arrow");
  const ledFloor = document.getElementById("led-floor");
  const closeGlow = document.getElementById("panel-close-glow");
  const rescueLeds = Array.from(document.querySelectorAll(".rescue-led"));
  const floorGlows = Array.from(document.querySelectorAll(".panel-floor-glow"));
  const mirrorAnomalyEl = document.getElementById("mirror-anomaly");
  const leverAlertEl = document.getElementById("lever-visual-alert");
  const emergencyRed = document.getElementById("emergency-red");
  const linkFlash = document.getElementById("link-flash");
  const jumpscareLayer = document.getElementById("jumpscare-layer");
  const jumpscareImg = document.getElementById("jumpscare-img");
  const peripheralShadow = document.getElementById("peripheral-shadow");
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

  // 2D Screen-Space Touch Overlay Buttons
  const hit2dClose = document.getElementById("hit2d-close");
  const hit2dFloors = Array.from(document.querySelectorAll(".hit2d-floor"));
  const hit2dLever = document.getElementById("hit2d-lever");
  const hit2dMirror = document.getElementById("hit2d-mirror");

  // Constants
  const PHASES = ["A1", "B1", "A2", "B2", "A3", "B3"];
  const RING_LABELS = ["B1", "B3", "B7", "B13", "B24", "B44"];
  const MIRROR_KANJI_WORDS = ["後ろ", "開けるな", "見るな"];
  const LED_GLITCH_WORDS = ["見るな", "降りるな", "誰かいる"];

  const SHAFTS = [
    { code: "A", kanji: "静", color: "#7cc8c4" },
    { code: "B", kanji: "深", color: "#d65a5a" },
    { code: "C", kanji: "鏡", color: "#d8a86a" },
    { code: "D", kanji: "歪", color: "#9e82d4" },
  ];
  const TIER_LABELS = ["B1", "B3", "B7", "B13", "B24", "B44", "B?"];
  const CROSS_TUNNELS = [
    { s0: 0, t0: 1, s1: 1, t1: 1 },
    { s0: 1, t0: 2, s1: 2, t1: 2 },
    { s0: 2, t0: 2, s1: 3, t1: 2 },
    { s0: 0, t0: 3, s1: 1, t1: 3 },
    { s0: 1, t0: 3, s1: 2, t1: 3 },
    { s0: 2, t0: 4, s1: 3, t1: 4 },
    { s0: 0, t0: 5, s1: 1, t1: 5 },
    { s0: 1, t0: 5, s1: 2, t1: 5 },
    { s0: 2, t0: 5, s1: 3, t1: 5 },
    { s0: 0, t0: 6, s1: 3, t1: 6 },
  ];

  // 20 Real 480p Video Encounters (16 subterranean horror/liminal + 4 secret upper Dreamcore Space)
  const ENCOUNTERS = [
    {
      id: "vid_chase_woman",
      kind: "chase_rescue",
      video: "assets/video/vid_chase_woman.mp4",
      jumpscare: "assets/cutouts/jumpscare_monster.jpg",
      shaftPref: [1, 0],
      ambience: "silence",
      durationMs: 7400,
      rescueAt: 0.44,
      dangerAt: 0.78,
      passSide: 1,
      closeMode: "normal",
      threatStatic: 0.34,
    },
    {
      id: "vid_injured_man",
      kind: "rescue_human",
      video: "assets/video/vid_injured_man.mp4",
      shaftPref: [0, 2],
      ambience: "silence",
      durationMs: 7600,
      rescueAt: 0.56,
      passSide: -1,
      closeMode: "normal",
      threatStatic: 0.14,
    },
    {
      id: "vid_slow_walker",
      kind: "slow_walker",
      video: "assets/video/vid_slow_walker.mp4",
      shaftPref: [0, 3],
      ambience: "silence",
      durationMs: 8800,
      rescueAt: 0.68,
      passSide: -1,
      closeMode: "normal",
      threatStatic: 0.10,
    },
    {
      id: "vid_side_door_emerge",
      kind: "side_door_step",
      video: "assets/video/vid_side_door_emerge.mp4",
      shaftPref: [2, 1],
      ambience: "silence",
      durationMs: 7400,
      rescueAt: 0.54,
      passSide: 1,
      closeMode: "normal",
      threatStatic: 0.18,
    },
    {
      id: "vid_impostor_smile",
      kind: "impostor_video",
      video: "assets/video/vid_impostor_smile.mp4",
      jumpscare: "assets/cutouts/jumpscare_impostor.jpg",
      shaftPref: [2, 3],
      ambience: "silence",
      durationMs: 6800,
      closeMode: "delayed",
      whisperWindow: true,
      soothingContrastChance: 0.40,
      threatStatic: 0.56,
    },
    {
      id: "vid_monster_sprint",
      kind: "monster_sprint",
      video: "assets/video/vid_monster_sprint.mp4",
      jumpscare: "assets/cutouts/jumpscare_monster.jpg",
      shaftPref: [1, 3],
      ambience: "silence",
      durationMs: 6400,
      closeMode: "jammed",
      tapsRequired: 6,
      mutateAt: 0.34,
      whisperWindow: true,
      threatStatic: 0.84,
    },
    {
      id: "vid_liminal_dream",
      kind: "liminal",
      video: "assets/video/vid_liminal_dream.mp4",
      shaftPref: [0, 3],
      ambience: "liminal",
      durationMs: 7600,
      closeMode: "normal",
      tensionFakeoutChance: 0.42,
      threatStatic: 0.0,
    },
    {
      id: "vid_calm_lantern",
      kind: "pleasant",
      video: "assets/video/vid_calm_lantern.mp4",
      shaftPref: [0, 2],
      ambience: "pleasant",
      durationMs: 7400,
      closeMode: "normal",
      threatStatic: 0.0,
    },
    {
      id: "vid_torii_mist",
      kind: "liminal",
      video: "assets/video/vid_torii_mist.mp4",
      shaftPref: [0, 3],
      ambience: "liminal",
      durationMs: 7800,
      closeMode: "normal",
      preferredDoorMode: "ajar_jam",
      threatStatic: 0.06,
    },
    {
      id: "vid_flooded_subway",
      kind: "liminal",
      video: "assets/video/vid_flooded_subway.mp4",
      shaftPref: [1, 3],
      ambience: "liminal",
      durationMs: 8000,
      closeMode: "delayed",
      preferredDoorMode: "slow_rust",
      whisperWindow: true,
      threatStatic: 0.28,
    },
    {
      id: "vid_crt_void",
      kind: "liminal",
      video: "assets/video/vid_crt_void.mp4",
      shaftPref: [2, 3],
      ambience: "silence",
      durationMs: 7600,
      closeMode: "normal",
      preferredDoorMode: "sensor_bounce",
      tensionFakeoutChance: 0.55,
      threatStatic: 0.32,
    },
    {
      id: "vid_red_stairs",
      kind: "liminal",
      video: "assets/video/vid_red_stairs.mp4",
      shaftPref: [1, 2],
      ambience: "silence",
      durationMs: 7600,
      closeMode: "delayed",
      preferredDoorMode: "slow_rust",
      whisperWindow: true,
      threatStatic: 0.38,
    },
    {
      id: "vid_school_dusk",
      kind: "pleasant",
      video: "assets/video/vid_school_dusk.mp4",
      shaftPref: [0, 3],
      ambience: "liminal",
      durationMs: 7800,
      closeMode: "normal",
      preferredDoorMode: "standard",
      threatStatic: 0.04,
    },
    {
      id: "vid_hospital_flicker",
      kind: "liminal",
      video: "assets/video/vid_hospital_flicker.mp4",
      shaftPref: [1, 0],
      ambience: "silence",
      durationMs: 7800,
      closeMode: "normal",
      preferredDoorMode: "ajar_jam",
      tensionFakeoutChance: 0.48,
      threatStatic: 0.26,
    },
    {
      id: "vid_rain_alley",
      kind: "liminal",
      video: "assets/video/vid_rain_alley.mp4",
      shaftPref: [3, 0],
      ambience: "liminal",
      durationMs: 7800,
      closeMode: "normal",
      preferredDoorMode: "sensor_bounce",
      threatStatic: 0.14,
    },
    {
      id: "vid_static_crowd",
      kind: "impostor_video",
      video: "assets/video/vid_static_crowd.mp4",
      jumpscare: "assets/cutouts/jumpscare_impostor.jpg",
      shaftPref: [2, 1],
      ambience: "silence",
      durationMs: 7000,
      closeMode: "delayed",
      preferredDoorMode: "slow_rust",
      whisperWindow: true,
      threatStatic: 0.62,
    },
    // Secret Upper Liminal Dreamcore Space (ONLY reachable via ▲ 1F / ▲ 2F / ▲ ∞)
    {
      id: "vid_dreamcore_hotel",
      kind: "dreamcore_upper",
      upperOnly: true,
      video: "assets/video/vid_dreamcore_hotel.mp4",
      shaftPref: [0, 3],
      ambience: "dreamcore",
      durationMs: 8400,
      closeMode: "normal",
      preferredDoorMode: "dreamcore_glide",
      threatStatic: 0.0,
    },
    {
      id: "vid_dreamcore_clouds",
      kind: "dreamcore_upper",
      upperOnly: true,
      video: "assets/video/vid_dreamcore_clouds.mp4",
      shaftPref: [0, 3],
      ambience: "dreamcore",
      durationMs: 8600,
      closeMode: "normal",
      preferredDoorMode: "dreamcore_glide",
      threatStatic: 0.0,
    },
    {
      id: "vid_dreamcore_pool",
      kind: "dreamcore_upper",
      upperOnly: true,
      video: "assets/video/vid_dreamcore_pool.mp4",
      shaftPref: [0, 3],
      ambience: "dreamcore",
      durationMs: 8400,
      closeMode: "normal",
      preferredDoorMode: "dreamcore_glide",
      threatStatic: 0.0,
    },
    {
      id: "vid_dreamcore_sky",
      kind: "dreamcore_upper",
      upperOnly: true,
      video: "assets/video/vid_dreamcore_sky.mp4",
      shaftPref: [0, 3],
      ambience: "dreamcore",
      durationMs: 8400,
      closeMode: "normal",
      preferredDoorMode: "dreamcore_glide",
      threatStatic: 0.0,
    },
  ];

  const DREAM_CLIPS = [
    "assets/video/dream_flash_1.mp4",
    "assets/video/dream_flash_2.mp4",
  ];

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  // ---------- Persistent State ----------
  function defaultState() {
    return {
      run: 1,
      floor: 0,
      totalFloors: 0,
      phaseIdx: 0,
      displayFloor: "B1",
      ring: 0,
      strand: 0, // 0..3 -> Shaft A..D
      upperDepth: 0,
      upperUnlocked: false,
      upperCharge: 0,
      rescueStreak: 0,
      protection: 0,
      curse: 0,
      rescued: 0,
      lockedOut: 0,
      lastId: null,
      soundBank: 0,
      lastDreamClipFloor: -999,
      dreamClipCount: 0,
      pendingRingBias: 0,
      pendingStrandBias: 0,
      selectedFloorBtn: -1,
      visits: [
        { ring: 0, strand: 0, upperDepth: 0, label: "B1", dir: "down", outcome: "start", link: null },
      ],
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed);
    } catch (_) {
      return defaultState();
    }
  }

  let state = loadState();
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  // ---------- Central Phase Timer Registry (Zero Race Conditions!) ----------
  const phaseTimeouts = new Set();
  const phaseIntervals = new Set();
  let stateGen = 0;

  function clearAllPhaseTimers() {
    phaseTimeouts.forEach((id) => clearTimeout(id));
    phaseTimeouts.clear();
    phaseIntervals.forEach((id) => clearInterval(id));
    phaseIntervals.clear();
  }

  function schedulePhase(fn, ms) {
    const gen = stateGen;
    const id = setTimeout(() => {
      phaseTimeouts.delete(id);
      if (stateGen !== gen) return;
      fn();
    }, ms);
    phaseTimeouts.add(id);
    return id;
  }

  function schedulePhaseInterval(fn, ms) {
    const gen = stateGen;
    const id = setInterval(() => {
      if (stateGen !== gen) {
        clearInterval(id);
        phaseIntervals.delete(id);
        return;
      }
      fn();
    }, ms);
    phaseIntervals.add(id);
    return id;
  }

  // ---------- Deterministic Single State Machine ----------
  // Valid states: TITLE | RIDING | ARRIVING | DOOR_OPEN | DOOR_CLOSING | JUMPSCARE | DREAM_TRANSITION
  let smState = "TITLE";

  function setMachineState(next) {
    clearAllPhaseTimers();
    stateGen += 1;
    smState = next;
    updateCloseGlow();
    syncTouchOverlay();
  }

  // Runtime variables
  let currentEncounter = null;
  let encounterProgress = 0;
  let doorOpenAmount = 0;
  let doorLeftOpen = 0;
  let doorRightOpen = 0;
  let doorLeftTarget = 0;
  let doorRightTarget = 0;
  let activeDoorMode = "standard";
  let sensorBounceArmed = false;
  let sensorBounceTriggered = false;
  let tapsNeeded = 1;
  let tapsDone = 0;
  let powerDown = false;
  let delayPending = false;
  let humanBoarded = false;
  let passengerBehind = false;
  let chaseSprintFired = false;
  let mutantFlipped = false;
  let activeTravelDir = "down"; // "down" | "up" | "left" | "right"
  let glassMarksActive = false;

  // Shaft motion & ride duration
  let shaftOffsetY = 0;
  let shaftOffsetX = 0;
  let travelElapsed = 0;
  let travelTotalMs = 8000;
  let lastRideDurationMs = 0;
  let dreamClipPlaying = false;

  // 3D Head-turn camera
  let yaw = 0;
  let yawTarget = 0;
  let yawVel = 0;
  let dragging = false;
  let dragLastX = 0;
  let dragLastTs = 0;
  let mirrorAnomalyActive = false;
  let mirrorTriggeredThisTurn = false;
  let peripheralFired = false;
  let mapDirty = true;

  // Preloaded metal texture for left steel wall
  const cabinMetalImg = new Image();
  cabinMetalImg.src = "assets/cabin_metal.jpg";
  cabinMetalImg.onload = () => { mapDirty = true; drawFloorMapIfDirty(); };

  function syncCabinGeometry() {
    const w = stage.clientWidth || window.innerWidth || 412;
    const h = stage.clientHeight || window.innerHeight || 915;
    const wallW = Math.round(w * 1.18);
    const wallH = Math.round(h * 1.12);
    const wallR = Math.round(wallW / 2);
    const camP = Math.round(wallR * 1.02);
    stage.style.setProperty("--wall-w", wallW + "px");
    stage.style.setProperty("--wall-h", wallH + "px");
    stage.style.setProperty("--wall-r", wallR + "px");
    stage.style.setProperty("--cam-p", camP + "px");
    mapDirty = true;
    drawFloorMapIfDirty();
  }
  window.addEventListener("resize", syncCabinGeometry);

  function syncTouchOverlay() {
    const inGame = smState === "RIDING" || smState === "ARRIVING" || smState === "DOOR_OPEN" || smState === "DOOR_CLOSING";
    const frontActive = inGame && Math.abs(yaw) < 25;
    const rightActive = inGame && yaw > 45;
    hit2dClose.classList.toggle("hidden", !frontActive);
    hit2dFloors.forEach((b) => b.classList.toggle("hidden", !frontActive));
    hit2dLever.classList.toggle("hidden", !rightActive);
    hit2dMirror.classList.toggle("hidden", !rightActive);
  }

  function updateRescueLeds() {
    const litCount = Math.min(rescueLeds.length, state.rescueStreak || 0);
    rescueLeds.forEach((el, idx) => {
      el.classList.toggle("lit", idx < litCount);
      el.classList.toggle("upper-ready", Boolean(state.upperUnlocked || state.upperDepth > 0));
    });
  }

  function updateFloorButtonGlows() {
    floorGlows.forEach((el, idx) => {
      const isSelected = state.selectedFloorBtn === idx;
      el.classList.toggle("lit", isSelected && idx >= 2);
      el.classList.toggle("lit-up", isSelected && idx < 2);
    });
  }

  function updateCloseGlow() {
    const openAndActive = smState === "DOOR_OPEN";
    closeGlow.classList.toggle("locked", !openAndActive);
    closeGlow.classList.toggle("jammed", openAndActive && (powerDown || (currentEncounter && currentEncounter._effectiveMode === "jammed")));
    closeGlow.classList.toggle("ready", openAndActive && !powerDown && (!currentEncounter || currentEncounter._effectiveMode !== "jammed"));
  }

  function applyDoorPositions() {
    const shiftL = doorLeftOpen * 94;
    const shiftR = doorRightOpen * 94;
    doorLeft.style.transform = `translate3d(${-shiftL.toFixed(2)}%, 0, 0)`;
    doorRight.style.transform = `translate3d(${shiftR.toFixed(2)}%, 0, 0)`;
    const gap = Math.max(doorLeftOpen, doorRightOpen);
    doorOpenAmount = gap;
    if (window.YomiAudio) {
      window.YomiAudio.setDoorOpen(gap > 0.20);
      if (window.YomiAudio.setDoorGapAcoustics) window.YomiAudio.setDoorGapAcoustics(gap);
    }
  }

  function setBothDoorsTarget(v) {
    doorLeftTarget = v;
    doorRightTarget = v;
  }

  function setBothDoorsImmediate(v) {
    doorOpenAmount = v;
    doorLeftOpen = v;
    doorRightOpen = v;
    doorLeftTarget = v;
    doorRightTarget = v;
    applyDoorPositions();
  }

  // ---------- Visual & Atmospheric FX ----------
  function triggerCabinJolt(dir = null) {
    stage.classList.remove("jolt", "jolt-left", "jolt-right");
    void stage.offsetWidth;
    const cls = dir === "left" ? "jolt-left" : dir === "right" ? "jolt-right" : "jolt";
    stage.classList.add(cls);
    setTimeout(() => stage.classList.remove(cls), 460);
  }

  function triggerCabinSag() {
    stage.classList.remove("sag");
    void stage.offsetWidth;
    stage.classList.add("sag");
    if (window.YomiAudio) window.YomiAudio.playCabinGroan();
    setTimeout(() => stage.classList.remove("sag"), 680);
  }

  function triggerGlassImpact(mode) {
    glassImpact.classList.remove("knock", "hit");
    void glassImpact.offsetWidth;
    glassImpact.classList.add(mode);
    glassMarksActive = true;
    glassMarks.classList.add("visible");
    setTimeout(() => glassImpact.classList.remove(mode), 520);
  }

  function triggerLinkFlash(kind) {
    if (!linkFlash) return;
    linkFlash.className = "link-flash " + kind;
    if (window.YomiAudio) window.YomiAudio.playLinkPulse(kind);
    setTimeout(() => { linkFlash.className = "link-flash"; }, 340);
  }

  function triggerOutsideSlam() {
    if (!glassFrost || smState !== "RIDING") return;
    glassFrost.classList.add("active");
    schedulePhase(() => {
      if (window.YomiAudio) window.YomiAudio.playOutsideSlam();
      triggerCabinJolt();
      glassFrost.classList.add("handprint");
      schedulePhase(() => {
        glassFrost.classList.remove("handprint");
        schedulePhase(() => glassFrost.classList.remove("active"), 1600);
      }, 2600);
    }, 450);
  }

  function triggerLedMicroGlitch() {
    const prev = ledFloor.textContent;
    const word = LED_GLITCH_WORDS[Math.floor(Math.random() * LED_GLITCH_WORDS.length)];
    ledPanel.classList.add("glitch-jp");
    ledFloor.textContent = word;
    if (window.YomiAudio) window.YomiAudio.playFlickerSnap();
    schedulePhase(() => {
      ledPanel.classList.remove("glitch-jp");
      if (ledFloor.textContent === word) ledFloor.textContent = prev;
    }, 480);
  }

  function triggerCeilingBlackout() {
    if (!ceilingBlackout) return;
    ceilingBlackout.classList.add("active");
    if (window.YomiAudio) window.YomiAudio.playCeilingOutage();
    schedulePhase(() => ceilingBlackout.classList.remove("active"), 1200);
  }

  function updateElevatorSkin() {
    if (state.upperDepth > 0) {
      stage.dataset.skin = "dreamcore";
      elevatorFrame.src = "assets/elevator_frame.png";
      return;
    }
    const phaseName = PHASES[state.phaseIdx % PHASES.length];
    const skinIdx = (state.run - 1 + Math.floor(state.floor / 4)) % 4;
    if (skinIdx === 1 || (state.strand === 0 && phaseName.startsWith("B"))) {
      stage.dataset.skin = "kanji";
      elevatorFrame.src = "assets/elevator_skin_kanji.png";
    } else if (skinIdx === 2 || state.curse >= 2 || state.strand === 1) {
      stage.dataset.skin = "crimson";
      elevatorFrame.src = "assets/elevator_skin_crimson.png";
    } else if (skinIdx === 3 || state.strand === 3) {
      stage.dataset.skin = "surreal";
      elevatorFrame.src = "assets/elevator_mut_surreal.png";
    } else {
      stage.dataset.skin = "normal";
      elevatorFrame.src = "assets/elevator_frame.png";
    }
  }

  // ---------- Cinematic Threshold Boarding (0% 2D PNG Cutout!) ----------
  function triggerCinematicBoarding(enc) {
    const side = enc.passSide || (Math.random() < 0.5 ? -1 : 1);
    passengerBehind = true;

    // 1) Brief realistic fluorescent light dip at the doorway threshold
    if (thresholdFlicker) {
      thresholdFlicker.classList.add("dip");
      schedulePhase(() => thresholdFlicker.classList.remove("dip"), 190);
    }

    // 2) Dark lateral shadow sweep across the open doorway edge as they slip past you
    if (passbyVeil) {
      passbyVeil.classList.remove("sweep-left", "sweep-right");
      void passbyVeil.offsetWidth;
      passbyVeil.classList.add(side < 0 ? "sweep-left" : "sweep-right");
      schedulePhase(() => passbyVeil.classList.remove("sweep-left", "sweep-right"), 1000);
    }

    // 3) Subtle camera recoil + elevator cable sag from added weight
    const recoilCls = side < 0 ? "recoil-left" : "recoil-right";
    stage.classList.remove("recoil-left", "recoil-right");
    void stage.offsetWidth;
    stage.classList.add(recoilCls);
    setTimeout(() => stage.classList.remove(recoilCls), 740);
    triggerCabinSag();

    // 4) Persistent subtle dark cabin presence + spatial pass-by & close breathing behind you
    if (cabinPresence) cabinPresence.classList.add("active");
    if (window.YomiAudio) {
      window.YomiAudio.playRescuePassBy(side);
      schedulePhase(() => {
        if (window.YomiAudio.playBehindBreath) window.YomiAudio.playBehindBreath(0.28);
      }, 420);
    }
  }

  // ---------- Ultra-Rare Dream Clips (HARD GATE: NEVER before ride 8, >= 12 rides cooldown, <= 5.5% chance) ----------
  function canTriggerDreamClip() {
    if (state.totalFloors < 8) return false;
    return (state.totalFloors - (state.lastDreamClipFloor || -999)) >= 12;
  }

  function triggerRareDreamClip() {
    if (!canTriggerDreamClip() || dreamClipPlaying) return false;
    state.lastDreamClipFloor = state.totalFloors;
    state.dreamClipCount = (state.dreamClipCount || 0) + 1;
    saveState();

    dreamClipPlaying = true;
    const clip = DREAM_CLIPS[Math.floor(Math.random() * DREAM_CLIPS.length)];
    dreamClipVideo.src = clip;
    dreamClipVideo.muted = true;
    dreamClipVideo.loop = false;
    dreamClipVideo.currentTime = 0;
    dreamClipLayer.classList.remove("hidden");
    const p = dreamClipVideo.play();
    if (p && p.catch) p.catch(() => {});
    if (window.YomiAudio) window.YomiAudio.playFlickerSnap();
    triggerLinkFlash("rose");

    setTimeout(() => {
      try { dreamClipVideo.pause(); } catch (_) {}
      dreamClipLayer.classList.add("hidden");
      dreamClipPlaying = false;
    }, 2600);
    return true;
  }

  // ---------- Native Hardware <video> Playback Engine (Guaranteed Playing, Zero Freeze!) ----------
  let videoPlayAttemptId = 0;

  function preloadEncounterVideo(enc) {
    if (!enc || !enc.video || !sceneVideoPreload) return;
    if (!sceneVideoPreload.src || !sceneVideoPreload.src.endsWith(enc.video)) {
      sceneVideoPreload.src = enc.video;
      sceneVideoPreload.muted = true;
      sceneVideoPreload.loop = true;
      try { sceneVideoPreload.load(); } catch (_) {}
    }
  }

  function startFloorVideo(enc) {
    const attempt = ++videoPlayAttemptId;
    sceneVideo.muted = true;
    sceneVideo.loop = true;
    sceneVideo.playsInline = true;

    const needsSrcChange = !sceneVideo.src || !sceneVideo.src.endsWith(enc.video);
    if (needsSrcChange) {
      sceneVideo.src = enc.video;
      try { sceneVideo.load(); } catch (_) {}
    } else {
      try { sceneVideo.currentTime = 0; } catch (_) {}
    }

    const tryPlay = () => {
      if (attempt !== videoPlayAttemptId) return;
      const p = sceneVideo.play();
      if (p && p.catch) p.catch(() => {});
    };

    sceneVideo.oncanplay = () => {
      if (attempt === videoPlayAttemptId && sceneVideo.paused) tryPlay();
    };
    tryPlay();

    // Subtle atmospheric corridor tint
    if (enc.kind === "dreamcore_upper") {
      corridorTint.style.background = "rgba(175, 238, 255, 0.14)";
      corridorTint.style.opacity = "0.48";
    } else if (enc.kind === "pleasant") {
      corridorTint.style.background = "rgba(255, 196, 120, 0.10)";
      corridorTint.style.opacity = "0.42";
    } else if (enc.kind === "liminal") {
      corridorTint.style.background = "rgba(95, 165, 155, 0.12)";
      corridorTint.style.opacity = "0.40";
    } else if (state.curse > 0) {
      corridorTint.style.background = "rgba(85, 16, 16, 0.22)";
      corridorTint.style.opacity = "0.52";
    } else {
      corridorTint.style.opacity = "0";
    }
  }

  // ---------- 4-Shaft Network Navigation & Random Ride Duration (4.5s - 15.5s) ----------
  function pickRideDurationMs(dir) {
    // Weighted random duration strictly in [4500, 15500] ms
    const r = Math.random();
    if (dir === "up") {
      return Math.round(7500 + Math.random() * 4500); // 7.5s - 12.0s serene ascent
    }
    if (r < 0.25) {
      return Math.round(4500 + Math.random() * 2000); // 4.5s - 6.5s unsettlingly quick
    }
    if (r < 0.75) {
      return Math.round(7000 + Math.random() * 4800); // 7.0s - 11.8s heavy oppressive ride
    }
    return Math.round(12000 + Math.random() * 3500); // 12.0s - 15.5s agonizing silent descent
  }

  function computeNextStep() {
    const prevRing = state.ring;
    const prevStrand = ((state.strand % 4) + 4) % 4;
    const prevUpper = state.upperDepth;

    // Secret Way Up unlock: >= 3 consecutive rescues + upper metal buttons charged >= 3
    if (state.rescueStreak >= 3 && state.upperCharge >= 3 && !state.upperUnlocked) {
      state.upperUnlocked = true;
    }

    let nextRing = prevRing;
    let nextStrand = prevStrand;
    let nextUpper = prevUpper;
    let dir = "down";
    let label = "B1";

    if (state.upperDepth > 0) {
      if (state.pendingRingBias > 0) {
        nextUpper = 0;
        nextRing = 0;
        dir = "down";
        label = "B1";
      } else {
        nextUpper = Math.min(3, prevUpper + 1);
        dir = "up";
        label = nextUpper === 1 ? "1F" : nextUpper === 2 ? "2F" : "∞";
      }
    } else if (state.upperUnlocked && (state.pendingRingBias < 0 || state.rescueStreak >= 3)) {
      nextUpper = 1;
      nextRing = 0;
      nextStrand = 0;
      dir = "up";
      label = "1F";
      triggerLinkFlash("upper");
    } else {
      const wantLateral = state.pendingStrandBias !== 0 || (state.floor >= 2 && Math.random() < 0.28);
      if (wantLateral) {
        const step = state.pendingStrandBias !== 0 ? state.pendingStrandBias : (Math.random() < 0.5 ? -1 : 1);
        nextStrand = (prevStrand + step + 4) % 4;
        nextRing = clamp(prevRing + (state.pendingRingBias > 0 ? 1 : 0), 0, RING_LABELS.length - 1);
        dir = step < 0 ? "left" : "right";
        label = Math.random() < 0.16 ? "B?" : RING_LABELS[nextRing];
      } else {
        const ringDelta = state.pendingRingBias < 0 ? -1 : 1;
        nextRing = clamp(prevRing + ringDelta, 0, RING_LABELS.length - 1);
        if (nextRing === prevRing && prevRing === RING_LABELS.length - 1) {
          nextStrand = (prevStrand + 2) % 4;
          nextRing = 1;
          dir = "left";
        } else {
          dir = "down";
        }
        const weirdPool = ["B2", "B4", "B5", "B8", "B11", "B13", "B19", "B24", "B33", "B44", "B?"];
        label = Math.random() < 0.42
          ? weirdPool[Math.min(weirdPool.length - 1, nextRing * 2 + Math.floor(Math.random() * 2))]
          : RING_LABELS[nextRing];
      }
    }

    state.pendingRingBias = 0;
    state.pendingStrandBias = 0;
    state.selectedFloorBtn = -1;
    updateFloorButtonGlows();

    return { nextRing, nextStrand, nextUpper, dir, label };
  }

  function pickEncounterForNode(strand, upperDepth) {
    if (upperDepth > 0) {
      const uppers = ENCOUNTERS.filter((e) => e.upperOnly);
      const filtered = uppers.filter((e) => e.id !== state.lastId);
      const pool = filtered.length ? filtered : uppers;
      return Object.assign({}, pool[Math.floor(Math.random() * pool.length)]);
    }

    const subPool = ENCOUNTERS.filter((e) => !e.upperOnly);
    if (state.totalFloors <= 1) {
      return Object.assign({}, subPool.find((e) => e.id === "vid_chase_woman"));
    }

    const shaftMatches = subPool.filter((e) => e.id !== state.lastId && e.shaftPref && e.shaftPref.includes(strand % 4));
    const pool = shaftMatches.length > 0 && Math.random() < 0.68
      ? shaftMatches
      : subPool.filter((e) => e.id !== state.lastId);
    const enc = Object.assign({}, pool[Math.floor(Math.random() * pool.length)]);

    if (enc.id === "vid_monster_sprint" && state.ring >= 2 && Math.random() < 0.42) {
      enc.needsPowerReset = true;
    }
    return enc;
  }

  function pickDoorBehavior(enc) {
    if (enc.upperOnly || state.upperDepth > 0) return "dreamcore_glide";
    if (enc.preferredDoorMode && Math.random() < 0.55) return enc.preferredDoorMode;
    const r = Math.random();
    if (r < 0.18) return "ajar_jam";
    if (r < 0.34) return "slow_rust";
    if (r < 0.50) return "sensor_bounce";
    return "standard";
  }

  function isHumanRescueKind(kind) {
    return kind === "chase_rescue" || kind === "rescue_human" || kind === "slow_walker" || kind === "side_door_step";
  }

  // ---------- STATE 1: RIDING ----------
  function enterRiding() {
    setMachineState("RIDING");
    setBothDoorsTarget(0);
    sensorBounceArmed = false;
    sensorBounceTriggered = false;
    powerDown = false;
    delayPending = false;
    humanBoarded = false;
    chaseSprintFired = false;
    mutantFlipped = false;
    stage.dataset.mutate = "0";
    if (dreamcoreBloom) dreamcoreBloom.classList.remove("active");
    if (glassFrost) glassFrost.classList.remove("active", "handprint");
    if (mirrorBreath) mirrorBreath.classList.remove("visible");
    if (ceilingBlackout) ceilingBlackout.classList.remove("active");
    leverAlertEl.classList.remove("alert");
    emergencyRed.classList.remove("active");
    flickerLayer.style.opacity = "0";

    // Passenger from previous rescue fades quietly during deep travel, or stays briefly
    if (passengerBehind && Math.random() < 0.65) {
      passengerBehind = false;
      if (cabinPresence) cabinPresence.classList.remove("active");
    }

    state.floor += 1;
    state.totalFloors += 1;
    state.phaseIdx = (state.phaseIdx + 1) % PHASES.length;

    const step = computeNextStep();
    state.ring = step.nextRing;
    state.strand = step.nextStrand;
    state.upperDepth = step.nextUpper;
    state.displayFloor = step.label;
    activeTravelDir = step.dir;

    const nextEnc = pickEncounterForNode(state.strand, state.upperDepth);
    state.lastId = nextEnc.id;
    currentEncounter = nextEnc;
    preloadEncounterVideo(currentEncounter);

    // Shaft visuals for all 4 directions
    const isLateral = activeTravelDir === "left" || activeTravelDir === "right";
    shaftScroll.classList.toggle("active", !isLateral);
    shaftScrollH.classList.toggle("active", isLateral);
    shaftVeil.classList.remove("active");

    travelElapsed = 0;
    travelTotalMs = pickRideDurationMs(activeTravelDir);
    lastRideDurationMs = travelTotalMs;

    // LED arrow + irregular floor ticks paced to the ride length
    const arrowChar = activeTravelDir === "up" ? "▲" : activeTravelDir === "left" ? "◀" : activeTravelDir === "right" ? "▶" : "▼";
    ledPanel.classList.toggle("upward", activeTravelDir === "up");
    ledPanel.classList.toggle("lateral", isLateral);
    ledArrow.textContent = arrowChar;

    const subPool = ["B1", "B2", "B3", "B5", "B4", "B7", "B9", "B13", "B12", "B24", "B?"];
    const upPool = ["B1", "G", "1F", "2F", "∞"];
    const pool = activeTravelDir === "up" ? upPool : subPool;
    const tickInterval = clamp(Math.round(travelTotalMs / 7), 620, 1650);
    let tickCount = 0;
    schedulePhaseInterval(() => {
      tickCount += 1;
      if (travelElapsed >= travelTotalMs * 0.82) {
        ledFloor.textContent = state.displayFloor;
      } else {
        ledFloor.textContent = pool[Math.floor(Math.random() * pool.length)];
      }
    }, tickInterval);

    if (isLateral) {
      triggerCabinJolt(activeTravelDir);
      if (window.YomiAudio) window.YomiAudio.playLateralRail(activeTravelDir);
      triggerLinkFlash("lateral");
    } else if (activeTravelDir === "up") {
      if (window.YomiAudio) window.YomiAudio.playDreamcoreChime();
    }

    updateRescueLeds();
    updateElevatorSkin();
    mapDirty = true;
    drawFloorMapIfDirty();
    saveState();

    const nextBank = (state.run + Math.floor(state.totalFloors / 3)) % 3;
    state.soundBank = nextBank;
    if (window.YomiAudio) {
      window.YomiAudio.setSoundBank(nextBank);
      window.YomiAudio.setThreatStatic(0);
      window.YomiAudio.setMotor(true);
      window.YomiAudio.setHeartbeat(0);
    }

    // Mid-ride Japanese psycho-horror beats (tastefully sparse, never spammy!)
    if (activeTravelDir !== "up") {
      // Heavy steel cable groan / sag on long rides (> 9s)
      if (travelTotalMs >= 9000 && Math.random() < 0.45) {
        schedulePhase(() => triggerCabinSag(), Math.round(travelTotalMs * 0.48));
      }
      // Rare outside slam + frosted glass handprint while sealed (14% chance, ride >= 3)
      if (state.totalFloors >= 3 && Math.random() < 0.14) {
        schedulePhase(() => triggerOutsideSlam(), Math.round(travelTotalMs * 0.32));
      }
      // Rare muffled Japanese PA whisper only on deep shafts (ring >= 3, 12% chance)
      if (state.ring >= 3 && Math.random() < 0.12) {
        schedulePhase(() => {
          if (window.YomiAudio && window.YomiAudio.playJpPaMuffled) window.YomiAudio.playJpPaMuffled();
        }, Math.round(travelTotalMs * 0.42));
      }
      // Single ultra-rare Dream Clip gate: NEVER before ride 8, >= 12 ride cooldown, <= 5.5% chance!
      if (canTriggerDreamClip() && Math.random() < 0.055) {
        schedulePhase(() => triggerRareDreamClip(), Math.round(travelTotalMs * 0.40));
      }
    }

    // Schedule deterministic arrival
    schedulePhase(() => enterArriving(), travelTotalMs);
  }

  // ---------- STATE 2: ARRIVING ----------
  function enterArriving() {
    setMachineState("ARRIVING");
    const arrowChar = activeTravelDir === "up" ? "▲" : activeTravelDir === "left" ? "◀" : activeTravelDir === "right" ? "▶" : "▼";
    ledArrow.textContent = arrowChar;
    ledFloor.textContent = state.displayFloor;

    if (window.YomiAudio) {
      window.YomiAudio.setMotor(false);
      window.YomiAudio.playThud();
    }
    triggerCabinJolt(activeTravelDir === "left" || activeTravelDir === "right" ? activeTravelDir : null);

    // Start the native hardware <video> NOW while doors are still shut so frame 1+ is already playing when doors part!
    startFloorVideo(currentEncounter);
    shaftScroll.classList.remove("active");
    shaftScrollH.classList.remove("active");

    if (glassMarksActive && Math.random() < 0.55) {
      glassMarksActive = false;
      glassMarks.classList.remove("visible");
    }

    if (window.YomiAudio) {
      if (activeTravelDir === "up") {
        window.YomiAudio.playDreamcoreChime();
      } else {
        const unsettling = state.floor >= 3 || state.ring >= 2 || state.curse > 0;
        window.YomiAudio.playBing(unsettling);
      }
      if (currentEncounter.whisperWindow) {
        schedulePhase(() => window.YomiAudio.playWhisperGlass(), 240);
      }
    }

    schedulePhase(() => enterDoorOpen(), 620);
  }

  // ---------- STATE 3: DOOR_OPEN ----------
  function enterDoorOpen() {
    setMachineState("DOOR_OPEN");
    encounterProgress = 0;
    humanBoarded = false;
    chaseSprintFired = false;
    mutantFlipped = false;
    tapsDone = 0;
    stage.dataset.mutate = "0";

    let mode = currentEncounter.closeMode || "normal";
    const jamRelief = Math.min(2, state.rescueStreak || 0);
    if (state.curse > 0 && mode === "normal" && Math.random() < 0.30) mode = "delayed";
    currentEncounter._effectiveMode = mode;
    tapsNeeded = mode === "jammed" ? Math.max(4, (currentEncounter.tapsRequired || 6) - jamRelief) : 1;

    powerDown = Boolean(currentEncounter.needsPowerReset);
    if (powerDown) {
      leverAlertEl.classList.add("alert");
      emergencyRed.classList.add("active");
      flickerLayer.style.opacity = "0.40";
      if (window.YomiAudio) window.YomiAudio.playFlickerSnap();
    } else {
      leverAlertEl.classList.remove("alert");
      emergencyRed.classList.remove("active");
      flickerLayer.style.opacity = "0";
    }

    // Ensure video is actively playing (never stuck paused!)
    if (sceneVideo.paused) {
      const p = sceneVideo.play();
      if (p && p.catch) p.catch(() => {});
    }

    updateCloseGlow();
    if (window.YomiAudio) {
      window.YomiAudio.setAmbience(currentEncounter.ambience || "silence");
      window.YomiAudio.setThreatStatic(currentEncounter.threatStatic || 0);
    }

    // Living door physics
    activeDoorMode = pickDoorBehavior(currentEncounter);
    sensorBounceArmed = activeDoorMode === "sensor_bounce" || (state.upperDepth === 0 && Math.random() < 0.14);
    sensorBounceTriggered = false;

    if (activeDoorMode === "dreamcore_glide") {
      if (dreamcoreBloom) dreamcoreBloom.classList.add("active");
      setBothDoorsTarget(1);
    } else if (activeDoorMode === "ajar_jam") {
      if (window.YomiAudio) window.YomiAudio.playDoorRustCreak();
      doorLeftTarget = 0.24;
      doorRightTarget = 0.0;
      schedulePhase(() => {
        if (window.YomiAudio) window.YomiAudio.playDoorSlide(false);
        setBothDoorsTarget(1);
      }, 1350);
    } else if (activeDoorMode === "slow_rust") {
      if (window.YomiAudio) window.YomiAudio.playDoorRustCreak();
      setBothDoorsTarget(1);
    } else {
      if (window.YomiAudio) window.YomiAudio.playDoorSlide(false);
      setBothDoorsTarget(1);
    }

    // Subtle rare ceiling outage or Japanese LED micro-glitch
    if (state.upperDepth === 0 && state.floor >= 2 && Math.random() < 0.16) {
      schedulePhase(() => triggerCeilingBlackout(), 260);
    }
    if (state.upperDepth === 0 && state.floor >= 3 && Math.random() < 0.14) {
      schedulePhase(() => triggerLedMicroGlitch(), 1100);
    }

    // Encounter audio cues once doors part
    schedulePhase(() => {
      if (!window.YomiAudio || !currentEncounter) return;
      if (currentEncounter.soothingContrastChance && Math.random() < currentEncounter.soothingContrastChance) {
        window.YomiAudio.playSoothingContrast();
      } else if (currentEncounter.tensionFakeoutChance && Math.random() < currentEncounter.tensionFakeoutChance) {
        window.YomiAudio.playTensionFakeout();
      } else if (currentEncounter.kind === "monster_sprint") {
        window.YomiAudio.setThreatStatic(0);
        window.YomiAudio.deadSilence(900);
        schedulePhase(() => {
          window.YomiAudio.playSprintSteps(1.18, 0);
          window.YomiAudio.setHeartbeat(128);
        }, 950);
      } else if (currentEncounter.kind === "chase_rescue" || currentEncounter.kind === "side_door_step") {
        window.YomiAudio.playSprintSteps(0.86, 0);
        window.YomiAudio.setHeartbeat(94);
      }
    }, 480);
  }

  // ---------- STATE 4: DOOR_CLOSING ----------
  function enterDoorClosing(closedByPlayer) {
    if (smState !== "DOOR_OPEN") return;
    setMachineState("DOOR_CLOSING");
    setBothDoorsTarget(0);
    delayPending = false;
    if (window.YomiAudio) {
      window.YomiAudio.setHeartbeat(0);
      window.YomiAudio.setThreatStatic(0);
      window.YomiAudio.playDoorSlide(true);
    }

    const enc = currentEncounter;
    let outcome = "closed";

    if (enc.kind === "dreamcore_upper") {
      if (closedByPlayer) {
        outcome = "dream_broken";
        state.upperDepth = 0;
        state.upperUnlocked = false;
        state.rescueStreak = 0;
        state.upperCharge = 0;
        triggerLinkFlash("crimson");
      } else {
        outcome = "dreamcore_calm";
      }
    } else if (isHumanRescueKind(enc.kind)) {
      if (closedByPlayer && !humanBoarded) {
        outcome = "locked_out";
        state.lockedOut = (state.lockedOut || 0) + 1;
        state.rescueStreak = 0;
        state.upperCharge = Math.max(0, state.upperCharge - 2);
        state.curse = Math.min(3, state.curse + 1);
        triggerLinkFlash("crimson");
        schedulePhase(() => {
          if (window.YomiAudio) window.YomiAudio.playLockedOutKnock();
          triggerGlassImpact("knock");
        }, 320);
      } else {
        outcome = "rescued";
        state.rescueStreak = Math.min(6, (state.rescueStreak || 0) + 1);
        state.rescued = (state.rescued || 0) + 1;
        state.protection = Math.min(2, (state.protection || 0) + 1);
        state.curse = Math.max(0, state.curse - 1);
        if (enc.kind === "chase_rescue" && closedByPlayer) {
          schedulePhase(() => {
            if (window.YomiAudio) window.YomiAudio.playGlassSlam();
            triggerCabinJolt();
            triggerGlassImpact("hit");
          }, 340);
        }
      }
    } else if (closedByPlayer) {
      outcome = "denied";
      if (enc.kind === "monster_sprint" || enc.kind === "impostor_video") {
        schedulePhase(() => {
          if (window.YomiAudio) window.YomiAudio.playGlassSlam();
          triggerCabinJolt();
          triggerGlassImpact("hit");
        }, 320);
      }
    } else {
      outcome = "allowed";
      if (enc.kind === "impostor_video") {
        enterJumpscare();
        return;
      }
    }

    recordVisit(outcome);
    updateRescueLeds();
    saveState();

    schedulePhase(() => {
      flickerLayer.style.opacity = "0";
      stage.dataset.mutate = "0";
      enterRiding();
    }, 960);
  }

  // ---------- STATE 5: JUMPSCARE -> DREAM_TRANSITION -> RIDING ----------
  function enterJumpscare() {
    if (smState !== "DOOR_OPEN" && smState !== "DOOR_CLOSING") return;

    // Rescued-human protection absorbs one fatal mistake
    if (state.protection > 0) {
      state.protection -= 1;
      if (window.YomiAudio) window.YomiAudio.playGlassSlam();
      triggerCabinJolt();
      triggerGlassImpact("hit");
      flickerLayer.style.opacity = "0.86";
      setTimeout(() => { flickerLayer.style.opacity = "0"; }, 180);
      smState = "DOOR_OPEN";
      enterDoorClosing(true);
      return;
    }

    setMachineState("JUMPSCARE");
    if (window.YomiAudio) {
      window.YomiAudio.setHeartbeat(0);
      window.YomiAudio.setThreatStatic(0);
      window.YomiAudio.stopAmbience();
      window.YomiAudio.playJumpscareShock();
    }
    if (navigator.vibrate) { try { navigator.vibrate([120, 40, 180]); } catch (_) {} }

    jumpscareImg.src = (currentEncounter && currentEncounter.jumpscare) || "assets/cutouts/jumpscare_monster.jpg";
    jumpscareLayer.classList.remove("hidden");

    recordVisit("caught");
    state.run += 1;
    state.floor = 0;
    state.curse = 0;
    state.rescueStreak = 0;
    state.upperDepth = 0;
    state.upperUnlocked = false;
    state.upperCharge = 0;
    state.ring = Math.min(RING_LABELS.length - 1, state.ring + 1);
    saveState();

    schedulePhase(() => {
      jumpscareLayer.classList.add("hidden");
      setMachineState("DREAM_TRANSITION");
      flickerLayer.style.opacity = "1";
      if (window.YomiAudio) window.YomiAudio.deadSilence(1050);

      schedulePhase(() => {
        yaw = 0; yawTarget = 0; yawVel = 0;
        drawDreamPreview();
        const ph = PHASES[state.phaseIdx % PHASES.length];
        const sh = SHAFTS[((state.strand % 4) + 4) % 4];
        dreamRunEl.textContent = "FAHRT " + String(state.run).padStart(2, "0");
        dreamCodeEl.textContent = ph + " · " + state.displayFloor + " · " + sh.kanji;
        dreamScreen.classList.remove("hidden");

        schedulePhase(() => {
          dreamScreen.classList.add("hidden");
          flickerLayer.style.opacity = "0";
          setBothDoorsImmediate(0);
          enterRiding();
        }, 2000);
      }, 600);
    }, 620);
  }

  function recordVisit(outcome) {
    if (!Array.isArray(state.visits)) state.visits = [];
    const prev = state.visits[state.visits.length - 1];
    const isCrossLink = prev && ((prev.strand % 4) !== (state.strand % 4)) && state.upperDepth === 0;
    state.visits.push({
      ring: state.ring,
      strand: state.strand % 4,
      upperDepth: state.upperDepth,
      label: state.displayFloor,
      dir: activeTravelDir,
      outcome,
      link: isCrossLink ? "lateral" : state.upperDepth > 0 ? "upper" : null,
    });
    if (state.visits.length > 44) state.visits = state.visits.slice(-44);
    mapDirty = true;
    drawFloorMapIfDirty();
  }

  function drawDreamPreview() {
    const c = dreamCanvas.getContext("2d");
    const w = dreamCanvas.width, h = dreamCanvas.height;
    c.clearRect(0, 0, w, h);
    c.strokeStyle = "rgba(165, 190, 188, 0.22)";
    c.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      const x = 44 + i * 56;
      c.beginPath(); c.moveTo(x, 30); c.lineTo(x, h - 30); c.stroke();
    }
    for (let r = 0; r < 5; r++) {
      const y = 44 + r * 44;
      c.beginPath(); c.moveTo(32, y); c.lineTo(w - 32, y); c.stroke();
    }
    const cx = 44 + (((state.strand % 4) + 4) % 4) * 56;
    const cy = 44 + clamp(state.ring, 0, 4) * 44;
    c.fillStyle = "#ff4e4e";
    c.beginPath(); c.arc(cx, cy, 6, 0, Math.PI * 2); c.fill();
  }

  // ---------- 2D Touch Handlers (Normal Japanese 6-Button Panel + Door Close + Lever + Mirror) ----------
  let lastCloseTs = 0;
  function handleClosePress(e) {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    const now = performance.now();
    if (now - lastCloseTs < 65) return;
    lastCloseTs = now;

    if (window.YomiAudio) {
      window.YomiAudio.ensure();
      window.YomiAudio.playButtonClick();
    }
    if (navigator.vibrate) { try { navigator.vibrate(24); } catch (_) {} }
    closeGlow.classList.add("pressed");
    setTimeout(() => closeGlow.classList.remove("pressed"), 110);

    if (smState !== "DOOR_OPEN") return;
    if (powerDown) {
      leverAlertEl.classList.add("alert");
      return;
    }

    // Living Door: sensor_bounce — doors rebound off something invisible at 14% gap! Requires 2nd firm press!
    if (sensorBounceArmed && !sensorBounceTriggered && currentEncounter._effectiveMode !== "jammed") {
      sensorBounceTriggered = true;
      setBothDoorsTarget(0.14);
      schedulePhase(() => {
        if (window.YomiAudio) window.YomiAudio.playSensorBounce();
        triggerCabinJolt();
        setBothDoorsTarget(0.48);
      }, 340);
      return;
    }

    const mode = currentEncounter._effectiveMode || "normal";
    if (mode === "jammed") {
      tapsDone += 1;
      setBothDoorsTarget(Math.max(0.18, 1 - (tapsDone / tapsNeeded) * 0.78));
      if (tapsDone >= tapsNeeded) enterDoorClosing(true);
    } else if (mode === "delayed") {
      if (!delayPending) {
        delayPending = true;
        schedulePhase(() => enterDoorClosing(true), 680);
      }
    } else {
      enterDoorClosing(true);
    }
  }
  hit2dClose.addEventListener("touchstart", handleClosePress, { passive: false });
  hit2dClose.addEventListener("pointerdown", handleClosePress);

  const lastFloorBtnTs = [0, 0, 0, 0, 0, 0];
  function handleFloorBtnPress(idx, e) {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    const now = performance.now();
    if (now - lastFloorBtnTs[idx] < 75) return;
    lastFloorBtnTs[idx] = now;

    if (window.YomiAudio) {
      window.YomiAudio.ensure();
      window.YomiAudio.playButtonClick();
    }
    if (navigator.vibrate) { try { navigator.vibrate(18); } catch (_) {} }

    state.selectedFloorBtn = idx;
    if (idx === 0 || idx === 1) {
      state.pendingRingBias = -1;
      state.pendingStrandBias = 0;
      state.upperCharge = Math.min(4, (state.upperCharge || 0) + 1);
    } else if (idx === 2) {
      state.pendingStrandBias = -1;
      state.pendingRingBias = 0;
    } else if (idx === 3) {
      state.pendingStrandBias = 1;
      state.pendingRingBias = 0;
    } else if (idx === 4) {
      state.pendingRingBias = 1;
      state.pendingStrandBias = 0;
      state.upperCharge = Math.max(0, (state.upperCharge || 0) - 1);
    } else if (idx === 5) {
      state.pendingRingBias = 1;
      state.pendingStrandBias = 1;
      state.upperCharge = Math.max(0, (state.upperCharge || 0) - 1);
    }
    updateFloorButtonGlows();
    saveState();
  }

  hit2dFloors.forEach((btn) => {
    const idx = parseInt(btn.dataset.floor || "0", 10);
    btn.addEventListener("touchstart", (e) => handleFloorBtnPress(idx, e), { passive: false });
    btn.addEventListener("pointerdown", (e) => handleFloorBtnPress(idx, e));
  });

  let lastLeverTs = 0;
  function handleLeverPress(e) {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    const now = performance.now();
    if (now - lastLeverTs < 70) return;
    lastLeverTs = now;

    if (window.YomiAudio) {
      window.YomiAudio.ensure();
      window.YomiAudio.playLeverClank();
    }
    triggerCabinJolt();
    if (powerDown) {
      powerDown = false;
      leverAlertEl.classList.remove("alert");
      emergencyRed.classList.remove("active");
      flickerLayer.style.opacity = "0";
      updateCloseGlow();
    }
  }
  hit2dLever.addEventListener("touchstart", handleLeverPress, { passive: false });
  hit2dLever.addEventListener("pointerdown", handleLeverPress);

  // Spectral Mirror Presence (pure CSS shadow + fogged breath kanji + behind breathing, 0% PNG cutout!)
  function showMirrorAnomaly(force = false, mode = "auto") {
    if (!force && mirrorTriggeredThisTurn) return;
    mirrorTriggeredThisTurn = true;
    mirrorAnomalyActive = true;
    if (window.YomiAudio) {
      window.YomiAudio.playWhisperGlass();
      if (window.YomiAudio.playBehindBreath) window.YomiAudio.playBehindBreath(0.36);
    }
    const useBreath = mode === "breath" || (mode === "auto" && (passengerBehind || Math.random() < 0.52));
    mirrorAnomalyEl.classList.add("visible");
    if (useBreath && mirrorBreath && mirrorKanji) {
      mirrorKanji.textContent = MIRROR_KANJI_WORDS[Math.floor(Math.random() * MIRROR_KANJI_WORDS.length)];
      mirrorBreath.classList.add("visible");
    }
    if (!force) {
      setTimeout(() => { mirrorAnomalyEl.classList.remove("visible"); }, 1250);
      setTimeout(() => { if (mirrorBreath) mirrorBreath.classList.remove("visible"); }, 3400);
    }
  }

  function hideMirrorAnomaly() {
    mirrorAnomalyActive = false;
    mirrorAnomalyEl.classList.remove("visible");
    if (mirrorBreath) mirrorBreath.classList.remove("visible");
  }

  const onMirrorTap = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (window.YomiAudio) window.YomiAudio.ensure();
    showMirrorAnomaly(true, "breath");
  };
  hit2dMirror.addEventListener("touchstart", onMirrorTap, { passive: false });
  hit2dMirror.addEventListener("pointerdown", onMirrorTap);

  function flashPeripheralShadow() {
    peripheralShadow.classList.add("flash");
    setTimeout(() => peripheralShadow.classList.remove("flash"), 340);
  }

  // Smooth 3D Head-Turn Drag
  function onDragStart(clientX) {
    if (smState === "TITLE" || smState === "JUMPSCARE" || smState === "DREAM_TRANSITION") return;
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
  }
  function onDragEnd() {
    if (!dragging) return;
    dragging = false;
    const projected = yaw + clamp(yawVel * 0.14, -36, 36);
    if (projected < -34) yawTarget = -90;
    else if (projected > 34) yawTarget = 90;
    else yawTarget = 0;

    if (yawTarget === 0) {
      if (mirrorAnomalyActive) { hideMirrorAnomaly(); flashPeripheralShadow(); }
      mirrorTriggeredThisTurn = false;
    }
    if (yawTarget === 90 && (passengerBehind || state.ring >= 1 || state.curse > 0 || Math.random() < 0.36)) {
      setTimeout(() => { if (yaw > 55) showMirrorAnomaly(false); }, 360);
    }
  }

  stage.addEventListener("touchstart", (e) => { if (e.touches.length === 1) onDragStart(e.touches[0].clientX); }, { passive: true });
  stage.addEventListener("touchmove", (e) => { if (dragging && e.touches.length === 1) onDragMove(e.touches[0].clientX); }, { passive: true });
  stage.addEventListener("touchend", () => onDragEnd(), { passive: true });
  stage.addEventListener("touchcancel", () => onDragEnd(), { passive: true });
  stage.addEventListener("mousedown", (e) => onDragStart(e.clientX));
  window.addEventListener("mousemove", (e) => { if (dragging) onDragMove(e.clientX); });
  window.addEventListener("mouseup", () => onDragEnd());

  // ---------- Left Wall: Strictly 90-Degree Orthogonal Japanese 4-Shaft Underground Network Map ----------
  function shaftNodeXY(ring, strand, upperDepth, px, py, pw, ph) {
    const shaftLeft = px + pw * 0.21;
    const shaftSpan = pw * 0.66;
    const shaftIdx = ((strand % 4) + 4) % 4;
    const sx = (idx) => shaftLeft + (shaftSpan / 3) * idx;
    const topTierY = py + ph * 0.29;
    const botTierY = py + ph * 0.87;
    const ty = (t) => topTierY + ((botTierY - topTierY) / (TIER_LABELS.length - 1)) * clamp(t, 0, TIER_LABELS.length - 1);

    if (upperDepth > 0) {
      const ux = sx(0) + (sx(1) - sx(0)) * 0.5;
      const uy = topTierY - (0.065 + (clamp(upperDepth, 1, 3) - 1) * 0.055) * ph;
      return { x: ux, y: uy };
    }
    return { x: sx(shaftIdx), y: ty(ring) };
  }

  function drawFloorMap() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const sw = stage.clientWidth || window.innerWidth || 412;
    const sh = stage.clientHeight || window.innerHeight || 915;
    const W = Math.max(420, Math.round(sw * 1.18 * dpr));
    const H = Math.max(880, Math.round(sh * 1.12 * dpr));
    if (mapCanvas.width !== W || mapCanvas.height !== H) {
      mapCanvas.width = W;
      mapCanvas.height = H;
    }

    const c = mapCanvas.getContext("2d", { alpha: false, willReadFrequently: true });
    c.fillStyle = "#090c0d";
    c.fillRect(0, 0, W, H);

    if (cabinMetalImg.complete && cabinMetalImg.naturalWidth > 0) {
      c.save();
      c.globalAlpha = 0.42;
      c.drawImage(cabinMetalImg, 0, 0, W, H);
      c.restore();
      c.fillStyle = "rgba(6, 9, 10, 0.66)";
      c.fillRect(0, 0, W, H);
    }

    c.strokeStyle = "rgba(0, 0, 0, 0.72)";
    c.lineWidth = 2 * dpr;
    [W * 0.10, W * 0.90].forEach((x) => {
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke();
    });

    const px = W * 0.11, py = H * 0.08, pw = W * 0.78, ph = H * 0.82;
    c.fillStyle = "rgba(0, 0, 0, 0.84)";
    c.fillRect(px - 5 * dpr, py - 5 * dpr, pw + 10 * dpr, ph + 10 * dpr);

    const plateGrad = c.createLinearGradient(px, py, px + pw, py + ph);
    plateGrad.addColorStop(0, "#101618");
    plateGrad.addColorStop(0.5, "#0a0e10");
    plateGrad.addColorStop(1, "#070a0b");
    c.fillStyle = plateGrad;
    c.fillRect(px, py, pw, ph);

    c.strokeStyle = "rgba(148, 170, 168, 0.25)";
    c.lineWidth = 1.6 * dpr;
    c.strokeRect(px, py, pw, ph);

    // Corner rivets
    c.fillStyle = "rgba(155, 175, 172, 0.34)";
    [[px + 10 * dpr, py + 10 * dpr], [px + pw - 10 * dpr, py + 10 * dpr],
     [px + 10 * dpr, py + ph - 10 * dpr], [px + pw - 10 * dpr, py + ph - 10 * dpr]].forEach(([rx, ry]) => {
      c.beginPath(); c.arc(rx, ry, 2.6 * dpr, 0, Math.PI * 2); c.fill();
    });

    c.fillStyle = "rgba(190, 210, 206, 0.62)";
    c.font = `600 ${Math.round(12.5 * dpr)}px monospace`;
    c.textAlign = "center";
    c.fillText("地下昇降路系統図  ·  YOMI", px + pw / 2, py + 23 * dpr);

    const shaftLeft = px + pw * 0.21;
    const shaftSpan = pw * 0.66;
    const sx = (idx) => shaftLeft + (shaftSpan / 3) * idx;
    const topTierY = py + ph * 0.29;
    const botTierY = py + ph * 0.87;
    const ty = (t) => topTierY + ((botTierY - topTierY) / (TIER_LABELS.length - 1)) * t;

    // 1) Upper Vertical Breakout Shaft (▲ 1F -> ▲ 2F -> ▲ ∞) strictly 90-degree orthogonal
    const upOpen = state.upperUnlocked || state.upperDepth > 0;
    const upX = sx(0) + (sx(1) - sx(0)) * 0.5;
    c.save();
    c.fillStyle = upOpen ? "rgba(110, 220, 245, 0.08)" : "rgba(255, 255, 255, 0.02)";
    c.fillRect(px + pw * 0.14, py + ph * 0.075, pw * 0.72, ph * 0.165);
    c.strokeStyle = upOpen ? "rgba(145, 238, 255, 0.42)" : "rgba(130, 150, 152, 0.14)";
    c.lineWidth = 1.1 * dpr;
    c.strokeRect(px + pw * 0.14, py + ph * 0.075, pw * 0.72, ph * 0.165);

    const busY = topTierY - 0.028 * ph;
    c.strokeStyle = upOpen ? "rgba(155, 242, 255, 0.68)" : "rgba(118, 136, 138, 0.18)";
    c.lineWidth = (upOpen ? 2.2 : 1.1) * dpr;
    c.setLineDash(upOpen ? [] : [4 * dpr, 4 * dpr]);
    c.beginPath();
    c.moveTo(sx(0), topTierY); c.lineTo(sx(0), busY); c.lineTo(sx(3), busY); c.lineTo(sx(3), topTierY);
    c.moveTo(sx(1), topTierY); c.lineTo(sx(1), busY);
    c.moveTo(sx(2), topTierY); c.lineTo(sx(2), busY);
    c.moveTo(upX, busY); c.lineTo(upX, topTierY - 0.175 * ph);
    c.stroke();
    c.setLineDash([]);

    ["▲ 1F", "▲ 2F", "▲ ∞"].forEach((lbl, i) => {
      const uy = topTierY - (0.065 + i * 0.055) * ph;
      const reached = state.upperDepth >= i + 1;
      c.beginPath();
      c.arc(upX, uy, (reached ? 4.2 : 2.8) * dpr, 0, Math.PI * 2);
      c.fillStyle = reached ? "#b8f8ff" : "#0b1012";
      c.fill();
      c.strokeStyle = upOpen ? "rgba(155, 242, 255, 0.85)" : "rgba(130, 150, 152, 0.25)";
      c.lineWidth = 1.4 * dpr;
      c.stroke();

      c.fillStyle = upOpen ? "rgba(195, 248, 255, 0.90)" : "rgba(140, 160, 160, 0.30)";
      c.font = `600 ${Math.round(9.5 * dpr)}px monospace`;
      c.textAlign = "left";
      c.fillText(lbl, upX + 10 * dpr, uy + 3 * dpr);
    });
    c.restore();

    // 2) Depth Tier Guidelines & Left Labels
    TIER_LABELS.forEach((lbl, tIdx) => {
      const y = ty(tIdx);
      c.strokeStyle = "rgba(138, 162, 160, 0.10)";
      c.lineWidth = 1 * dpr;
      c.beginPath(); c.moveTo(sx(0) - 8 * dpr, y); c.lineTo(sx(3) + 8 * dpr, y); c.stroke();

      c.fillStyle = "rgba(168, 190, 186, 0.56)";
      c.font = `600 ${Math.round(9.5 * dpr)}px monospace`;
      c.textAlign = "right";
      c.fillText(lbl, sx(0) - 14 * dpr, y + 3 * dpr);
    });

    // 3) Strictly Horizontal 90-Degree Cross-Tunnels
    c.strokeStyle = "rgba(170, 192, 188, 0.22)";
    c.lineWidth = 1.6 * dpr;
    CROSS_TUNNELS.forEach((t) => {
      c.beginPath();
      c.moveTo(sx(t.s0), ty(t.t0));
      c.lineTo(sx(t.s1), ty(t.t1));
      c.stroke();
    });

    // 4) 4 Parallel Vertical Elevator Shafts
    const curShaft = ((state.strand % 4) + 4) % 4;
    SHAFTS.forEach((shf, sIdx) => {
      const x = sx(sIdx);
      c.strokeStyle = sIdx === curShaft && state.upperDepth === 0
        ? "rgba(218, 232, 230, 0.34)"
        : "rgba(135, 158, 156, 0.18)";
      c.lineWidth = (sIdx === curShaft ? 3.2 : 2.0) * dpr;
      c.beginPath(); c.moveTo(x, topTierY); c.lineTo(x, botTierY); c.stroke();

      const badgeY = topTierY - 16 * dpr;
      c.fillStyle = sIdx === curShaft && state.upperDepth === 0 ? shf.color : "rgba(168, 186, 184, 0.56)";
      c.font = `700 ${Math.round(10.5 * dpr)}px monospace`;
      c.textAlign = "center";
      c.fillText(shf.code + "·" + shf.kanji, x, badgeY);

      TIER_LABELS.forEach((_, tIdx) => {
        const y = ty(tIdx);
        c.beginPath();
        c.arc(x, y, 2.8 * dpr, 0, Math.PI * 2);
        c.fillStyle = "#0b1012";
        c.fill();
        c.strokeStyle = "rgba(160, 182, 180, 0.36)";
        c.lineWidth = 1.2 * dpr;
        c.stroke();
      });
    });

    // 5) Glowing Player Route (Strictly 90-Degree Orthogonal)
    const visits = Array.isArray(state.visits) && state.visits.length > 0
      ? state.visits
      : [{ ring: 0, strand: 0, upperDepth: 0, label: "B1", dir: "down", outcome: "start" }];

    for (let i = 1; i < visits.length; i++) {
      const v0 = visits[i - 1];
      const v1 = visits[i];
      const p0 = shaftNodeXY(v0.ring, v0.strand, v0.upperDepth || 0, px, py, pw, ph);
      const p1 = shaftNodeXY(v1.ring, v1.strand, v1.upperDepth || 0, px, py, pw, ph);
      const age = (visits.length - 1 - i) / Math.max(1, visits.length);
      const alpha = Math.max(0.14, (1 - age * 0.82) * 0.92);

      c.beginPath();
      c.moveTo(p0.x, p0.y);
      const isLat = ((v0.strand % 4) !== (v1.strand % 4)) && !(v1.upperDepth > 0 || v0.upperDepth > 0);
      if (isLat) {
        const midX = (p0.x + p1.x) * 0.5;
        c.lineTo(midX, p0.y);
        c.lineTo(midX, p1.y);
        c.lineTo(p1.x, p1.y);
        c.strokeStyle = `rgba(255, 204, 108, ${alpha.toFixed(2)})`;
      } else if (v1.upperDepth > 0 || v0.upperDepth > 0) {
        if (v0.upperDepth > 0 && v1.upperDepth > 0) {
          c.lineTo(p1.x, p1.y);
        } else {
          c.lineTo(p0.x, busY);
          c.lineTo(p1.x, busY);
          c.lineTo(p1.x, p1.y);
        }
        c.strokeStyle = `rgba(155, 244, 255, ${alpha.toFixed(2)})`;
      } else if (v1.outcome === "caught" || v1.outcome === "locked_out") {
        c.lineTo(p1.x, p1.y);
        c.strokeStyle = `rgba(235, 74, 74, ${alpha.toFixed(2)})`;
      } else {
        c.lineTo(p1.x, p1.y);
        c.strokeStyle = `rgba(142, 218, 210, ${alpha.toFixed(2)})`;
      }
      c.lineWidth = (2.0 + (1 - age) * 1.4) * dpr;
      c.stroke();
    }

    visits.forEach((v, i) => {
      const pt = shaftNodeXY(v.ring, v.strand, v.upperDepth || 0, px, py, pw, ph);
      const age = (visits.length - 1 - i) / Math.max(1, visits.length);
      const alpha = Math.max(0.18, 1 - age * 0.80);
      const isCur = i === visits.length - 1;

      let col = `rgba(178, 228, 222, ${alpha.toFixed(2)})`;
      if (v.upperDepth > 0) col = `rgba(172, 248, 255, ${alpha.toFixed(2)})`;
      else if (v.outcome === "rescued") col = `rgba(255, 210, 128, ${alpha.toFixed(2)})`;
      else if (v.outcome === "caught" || v.outcome === "locked_out") col = `rgba(240, 76, 76, ${alpha.toFixed(2)})`;

      c.beginPath();
      c.arc(pt.x, pt.y, (isCur ? 5.6 : 3.8) * dpr, 0, Math.PI * 2);
      c.fillStyle = "#080c0d";
      c.fill();
      c.strokeStyle = col;
      c.lineWidth = (isCur ? 2.6 : 1.8) * dpr;
      c.stroke();

      if (isCur || i >= visits.length - 4) {
        c.fillStyle = `rgba(224, 238, 234, ${(alpha * 0.92).toFixed(2)})`;
        c.font = `600 ${Math.round(8.5 * dpr)}px monospace`;
        c.textAlign = "left";
        c.fillText(v.label || "B1", pt.x + 7 * dpr, pt.y - 4 * dpr);
      }
    });

    const phaseTag = PHASES[state.phaseIdx % PHASES.length];
    const shObj = SHAFTS[curShaft];
    c.fillStyle = "rgba(174, 194, 190, 0.56)";
    c.font = `600 ${Math.round(10.2 * dpr)}px monospace`;
    c.textAlign = "center";
    c.fillText(
      `FAHRT ${String(state.run).padStart(2, "0")}  ·  ${phaseTag}  ·  ${shObj.code}·${shObj.kanji}  ·  ${state.displayFloor}`,
      px + pw / 2,
      py + ph - 13 * dpr
    );

    const curPt = shaftNodeXY(state.ring, state.strand, state.upperDepth || 0, px, py, pw, ph);
    if (mapCurDot) {
      mapCurDot.style.left = ((curPt.x / W) * 100).toFixed(2) + "%";
      mapCurDot.style.top = ((curPt.y / H) * 100).toFixed(2) + "%";
      mapCurDot.style.background = state.upperDepth > 0 ? "#b8f8ff" : "#ff4d4d";
      mapCurDot.style.boxShadow = state.upperDepth > 0
        ? "0 0 12px rgba(150, 242, 255, 0.95)"
        : "0 0 12px rgba(255, 70, 70, 0.92)";
    }
  }

  function drawFloorMapIfDirty() {
    if (!mapDirty) return;
    mapDirty = false;
    drawFloorMap();
  }

  // ---------- Title Screen ----------
  let introAudioAttempted = false;
  function tryStartIntroAudio() {
    if (introAudioAttempted || smState !== "TITLE") return;
    introAudioAttempted = true;
    if (window.YomiAudio) window.YomiAudio.startIntroTrack();
  }
  window.addEventListener("load", tryStartIntroAudio);
  setTimeout(tryStartIntroAudio, 250);

  function startExperience(e) {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    if (smState !== "TITLE") return;
    setMachineState("DREAM_TRANSITION");
    if (window.YomiAudio) {
      window.YomiAudio.ensure();
      window.YomiAudio.fadeOutIntroTrack(620);
      window.YomiAudio.playStartImpact();
    }
    if (navigator.vibrate) { try { navigator.vibrate([30, 25, 65]); } catch (_) {} }

    titleScreen.classList.add("exiting");
    flickerLayer.style.opacity = "0.86";
    schedulePhase(() => { flickerLayer.style.opacity = "0"; }, 200);

    schedulePhase(() => {
      try { titleVideo.pause(); } catch (_) {}
      titleScreen.classList.add("hidden");
      titleScreen.classList.remove("exiting");
      syncCabinGeometry();
      updateElevatorSkin();
      updateRescueLeds();
      updateFloorButtonGlows();
      enterRiding();
    }, 520);
  }
  titleScreen.addEventListener("click", startExperience);
  titleScreen.addEventListener("touchstart", startExperience, { passive: false });
  titleScreen.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") startExperience(e);
  });

  // ---------- Main 60-FPS Animation Loop ----------
  let lastTs = performance.now();
  function tick(now) {
    const dtMs = Math.min(60, now - lastTs);
    lastTs = now;
    const dt = dtMs / 1000;

    // Smooth 3D head-turn interpolation
    if (!dragging) {
      yaw += (yawTarget - yaw) * Math.min(1, dt * 11.5);
      if (Math.abs(yawTarget - yaw) < 0.08) yaw = yawTarget;
    }

    const inGame = smState !== "TITLE" && smState !== "DREAM_TRANSITION";
    const breathY = inGame ? Math.sin(now * 0.0017) * 2.0 : 0;
    const pitch = inGame ? Math.sin(now * 0.0011) * 0.42 : 0;
    stage.style.setProperty("--yaw", yaw.toFixed(2) + "deg");
    stage.style.setProperty("--pitch", pitch.toFixed(2) + "deg");
    stage.style.setProperty("--breath-y", breathY.toFixed(2) + "px");
    // Subtle native GPU parallax on <video id="scene-video">
    stage.style.setProperty("--vid-px", (-(yaw / 90) * 14).toFixed(2) + "px");
    stage.style.setProperty("--vid-py", (breathY * 0.55).toFixed(2) + "px");
    syncTouchOverlay();

    // Peripheral corner-of-eye shadow flash
    if (smState === "DOOR_OPEN" && Math.abs(yaw) > 16 && Math.abs(yaw) < 44 && !peripheralFired && state.ring >= 1) {
      peripheralFired = true;
      flashPeripheralShadow();
    } else if (Math.abs(yaw) < 6) {
      peripheralFired = false;
    }

    // 4-direction concrete shaft scrolling during RIDING
    if (smState === "RIDING") {
      travelElapsed += dtMs;
      const p = clamp(travelElapsed / Math.max(1000, travelTotalMs), 0, 1);
      // Realistic heavy elevator inertia curve
      const speedCurve = p < 0.14 ? (p / 0.14) : p > 0.82 ? Math.max(0.05, (1 - p) / 0.18) : 1.0;
      const shaftVel = speedCurve * 640;

      if (activeTravelDir === "left" || activeTravelDir === "right") {
        const sign = activeTravelDir === "left" ? 1 : -1;
        shaftOffsetX = (shaftOffsetX + sign * shaftVel * dt + 3000) % 300;
        shaftScrollH.style.backgroundPosition = `${shaftOffsetX.toFixed(1)}px 0px, 0px 0px, ${(shaftOffsetX * 0.85).toFixed(1)}px 0px`;
      } else {
        const sign = activeTravelDir === "up" ? 1 : -1;
        shaftOffsetY = (shaftOffsetY + sign * shaftVel * dt + 3200) % 320;
        shaftScroll.style.backgroundPosition = `0px ${shaftOffsetY.toFixed(1)}px`;
      }
    }

    // Smooth living door sliding
    const openSpeed = activeDoorMode === "slow_rust" ? 0.92 : activeDoorMode === "dreamcore_glide" ? 1.50 : 2.30;
    const doorSpeed = smState === "DOOR_CLOSING" ? 4.2 : openSpeed;
    let doorsMoved = false;
    if (Math.abs(doorLeftTarget - doorLeftOpen) > 0.002) {
      const jitter = activeDoorMode === "slow_rust" && smState !== "DOOR_CLOSING" ? (0.7 + 0.5 * Math.abs(Math.sin(now * 0.018))) : 1;
      doorLeftOpen += (doorLeftTarget - doorLeftOpen) * Math.min(1, dt * doorSpeed * jitter);
      doorsMoved = true;
    }
    if (Math.abs(doorRightTarget - doorRightOpen) > 0.002) {
      doorRightOpen += (doorRightTarget - doorRightOpen) * Math.min(1, dt * doorSpeed);
      doorsMoved = true;
    }
    if (doorsMoved) applyDoorPositions();

    // Active floor encounter timeline
    if (smState === "DOOR_OPEN" && currentEncounter) {
      encounterProgress += dtMs / (currentEncounter.durationMs || 7400);
      const enc = currentEncounter;

      // Keep video guaranteed playing while door is open
      if (sceneVideo.paused && sceneVideo.readyState >= 2) {
        const p = sceneVideo.play();
        if (p && p.catch) p.catch(() => {});
      }

      // Cinematic doorway boarding (0% 2D PNG cutout!)
      if (isHumanRescueKind(enc.kind) && !humanBoarded && encounterProgress >= (enc.rescueAt || 0.55)) {
        humanBoarded = true;
        triggerCinematicBoarding(enc);
      }

      // Chase pursuer surges after rescued human slips in
      if (enc.kind === "chase_rescue" && humanBoarded && !chaseSprintFired && encounterProgress >= (enc.dangerAt || 0.78)) {
        chaseSprintFired = true;
        if (window.YomiAudio) {
          window.YomiAudio.playSprintSteps(1.22, 0);
          window.YomiAudio.setHeartbeat(132);
        }
      }

      // Monster mid-sprint chromatic distortion
      if (enc.kind === "monster_sprint" && !mutantFlipped && encounterProgress >= (enc.mutateAt || 0.34)) {
        mutantFlipped = true;
        stage.dataset.mutate = "1";
        if (window.YomiAudio) window.YomiAudio.playMutationSnap();
        flickerLayer.style.opacity = "0.72";
        schedulePhase(() => { flickerLayer.style.opacity = "0"; }, 140);
      }

      // Encounter timeout resolution
      if (encounterProgress >= 1) {
        if (enc.kind === "monster_sprint" || (enc.kind === "chase_rescue" && humanBoarded)) {
          enterJumpscare();
        } else {
          enterDoorClosing(false);
        }
      }
    }

    requestAnimationFrame(tick);
  }

  // ---------- Clean QA & Soak-Test Inspection API ----------
  window.__YOMI_DEBUG = {
    getState: () => Object.assign({
      smState,
      activeTravelDir,
      travelTotalMs,
      lastRideDurationMs,
      yaw,
      doorOpenAmount,
      humanBoarded,
      passengerBehind,
      dreamClipPlaying,
      canTriggerDreamClip: canTriggerDreamClip(),
      activeTimers: phaseTimeouts.size + phaseIntervals.size,
      currentEncounterId: currentEncounter ? currentEncounter.id : null,
      videoReadyState: sceneVideo.readyState,
      videoCurrentTime: sceneVideo.currentTime,
      videoPaused: sceneVideo.paused,
      videoSrc: sceneVideo.currentSrc || sceneVideo.src,
    }, state),
    getEncounters: () => ENCOUNTERS.map((e) => ({ id: e.id, kind: e.kind, video: e.video, upperOnly: Boolean(e.upperOnly) })),
    setYaw: (deg) => { yaw = deg; yawTarget = deg; syncTouchOverlay(); if (deg < -40) { mapDirty = true; drawFloorMapIfDirty(); } },
    pressFloorBtn: (idx) => handleFloorBtnPress(idx),
    pressCloseBtn: () => handleClosePress(),
    resetSave: () => {
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
      state = defaultState();
      saveState();
    },
    forceEncounter: (id, openAmt = 1, displayLbl = null, dir = "down") => {
      const enc = ENCOUNTERS.find((e) => e.id === id);
      if (!enc) return false;
      titleScreen.classList.add("hidden");
      dreamScreen.classList.add("hidden");
      jumpscareLayer.classList.add("hidden");
      shaftScroll.classList.remove("active");
      shaftScrollH.classList.remove("active");
      activeTravelDir = dir;
      state.upperDepth = enc.upperOnly ? 1 : 0;
      if (enc.upperOnly) state.upperUnlocked = true;
      currentEncounter = Object.assign({}, enc);
      currentEncounter._effectiveMode = enc.closeMode || "normal";
      tapsNeeded = currentEncounter._effectiveMode === "jammed" ? 6 : 1;
      tapsDone = 0;
      powerDown = false;
      humanBoarded = false;
      startFloorVideo(currentEncounter);
      setMachineState("DOOR_OPEN");
      encounterProgress = 0.22;
      setBothDoorsImmediate(openAmt);
      if (dreamcoreBloom) dreamcoreBloom.classList.toggle("active", Boolean(enc.upperOnly));
      ledPanel.classList.toggle("upward", dir === "up");
      ledPanel.classList.toggle("lateral", dir === "left" || dir === "right");
      ledArrow.textContent = dir === "up" ? "▲" : dir === "left" ? "◀" : dir === "right" ? "▶" : "▼";
      if (displayLbl) ledFloor.textContent = displayLbl;
      updateElevatorSkin();
      mapDirty = true;
      drawFloorMapIfDirty();
      return true;
    },
    seedShaftNetworkDemo: () => {
      state.run = 3;
      state.floor = 12;
      state.totalFloors = 24;
      state.ring = 2;
      state.strand = 2;
      state.upperUnlocked = true;
      state.upperDepth = 0;
      state.rescueStreak = 3;
      state.displayFloor = "B13";
      state.visits = [
        { ring: 0, strand: 0, upperDepth: 0, label: "B1", dir: "down", outcome: "start", link: null },
        { ring: 1, strand: 0, upperDepth: 0, label: "B3", dir: "down", outcome: "rescued", link: null },
        { ring: 1, strand: 1, upperDepth: 0, label: "B5", dir: "right", outcome: "rescued", link: "lateral" },
        { ring: 2, strand: 1, upperDepth: 0, label: "B7", dir: "down", outcome: "allowed", link: null },
        { ring: 3, strand: 3, upperDepth: 0, label: "B13", dir: "right", outcome: "locked_out", link: "lateral" },
        { ring: 4, strand: 2, upperDepth: 0, label: "B24", dir: "down", outcome: "caught", link: "lateral" },
        { ring: 2, strand: 1, upperDepth: 0, label: "B7", dir: "left", outcome: "rescued", link: "lateral" },
        { ring: 1, strand: 0, upperDepth: 0, label: "B3", dir: "left", outcome: "rescued", link: "lateral" },
        { ring: 0, strand: 0, upperDepth: 1, label: "1F", dir: "up", outcome: "dreamcore_calm", link: "upper" },
        { ring: 2, strand: 2, upperDepth: 0, label: "B13", dir: "down", outcome: "rescued", link: null },
      ];
      mapDirty = true;
      drawFloorMapIfDirty();
      saveState();
    },
    triggerMirrorPresence: () => {
      window.__YOMI_DEBUG.setYaw(90);
      showMirrorAnomaly(true, "breath");
    },
    // Fast-forward helper ONLY for soak-test ride completion if needed? No — soak test measures REAL wall-clock ride durations!
  };

  syncCabinGeometry();
  updateRescueLeds();
  updateFloorButtonGlows();
  applyDoorPositions();
  syncTouchOverlay();
  requestAnimationFrame(tick);
})();
