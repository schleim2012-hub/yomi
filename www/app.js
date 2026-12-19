/* YOMI v2.0 — Photorealistic Japanese Psychological Horror Endless Dream Elevator
 * - 100% real 480p video floors (10 video floors total, 0 static photo floors) + HF Depth-Anything-V2-Small 2.5D parallax
 * - Radial Japanese elevator floor spiderweb ("Spinnennetz") with 8 dream strands, 6 depth rings & secret upper ▲ breakout
 * - 4 surreal shaft travel directions behind glass: Down (▼), Secret Up into Liminal Dreamcore (▲), Surreal Sideways (◀ / ▶)
 * - 100% normal Japanese elevator panel (6 metal floor buttons + Door Close + right emergency lever)
 * - Filmically masked doorway boarding (150ms neon dip + dark cabin lighting + shadow mask + subtle camera recoil)
 * - Strict Dream Clip rarity (>= 7 floor cooldown, <= 8% random chance, or secret mirror/stillness triggers)
 * - 6-phase cycle (A1..B3), 4 cabin skins, rotating sound banks, colored Dream Link flashes, zero timer leaks
 */
(function () {
  "use strict";

  const STORAGE_KEY = "yomi_save_v20";

  const stage = document.getElementById("stage");
  const sceneVideo = document.getElementById("scene-video");
  const sceneVideoPreload = document.getElementById("scene-video-preload");
  const greySilhouette = document.getElementById("grey-silhouette");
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
  const capacityPlaque = document.getElementById("capacity-plaque");
  const plaquePersons = document.getElementById("plaque-persons");
  const plaqueWeight = document.getElementById("plaque-weight");
  const ceilingBlackout = document.getElementById("ceiling-blackout");
  const mirrorBreath = document.getElementById("mirror-breath");
  const mirrorKanji = document.getElementById("mirror-kanji");
  const diaryOverlay = document.getElementById("diary-overlay");
  const diaryNum = document.getElementById("diary-num");
  const diaryText = document.getElementById("diary-text");
  const boardingWrap = document.getElementById("boarding-cutout-wrap");
  const boardingCutout = document.getElementById("boarding-cutout");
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

  // 2D Screen-Space Touch Overlay Buttons (100% reliable, never swallowed by CSS 3D or swipe)
  const hit2dClose = document.getElementById("hit2d-close");
  const hit2dFloors = Array.from(document.querySelectorAll(".hit2d-floor"));
  const hit2dLever = document.getElementById("hit2d-lever");
  const hit2dMirror = document.getElementById("hit2d-mirror");

  // Reveal <video> ONLY after real first frame has decoded (0ms play-icon flash!)
  function attachZeroFlashVideo(vid) {
    if (!vid) return;
    const reveal = () => vid.classList.add("video-ready");
    vid.addEventListener("playing", reveal);
    vid.addEventListener("loadeddata", () => { if (vid.readyState >= 2) reveal(); });
    vid.addEventListener("timeupdate", () => { if (vid.currentTime > 0.01) reveal(); });
  }
  attachZeroFlashVideo(titleVideo);
  attachZeroFlashVideo(sceneVideo);
  attachZeroFlashVideo(dreamClipVideo);

  // 6-phase cycle & 8 radial spiderweb dream strands
  const PHASES = ["A1", "B1", "A2", "B2", "A3", "B3"];
  const RING_LABELS = ["B1", "B3", "B7", "B13", "B24", "B44"];
  const STRANDS = [
    { id: "ma",      kanji: "静", color: "#7cc8c4", angleDeg: -90 }, // 12 o'clock (adjacent to ▲ breakout)
    { id: "escape",  kanji: "逃", color: "#d8a86a", angleDeg: -45 },
    { id: "mirror",  kanji: "鏡", color: "#c97a8e", angleDeg: 0   },
    { id: "abyss",   kanji: "深", color: "#c84444", angleDeg: 45  },
    { id: "warp",    kanji: "歪", color: "#9c72c8", angleDeg: 90  },
    { id: "maze",    kanji: "迷", color: "#7e98b8", angleDeg: 135 },
    { id: "shadow",  kanji: "影", color: "#889a94", angleDeg: 180 },
    { id: "liminal", kanji: "光", color: "#9fe0ea", angleDeg: 225 },
  ];

  // 100% real 480p video floors (8 subterranean/horror/liminal + 2 secret upper Dreamcore Space)
  const ENCOUNTERS = [
    {
      id: "vid_chase_woman",
      kind: "chase_rescue",
      video: "assets/video/vid_chase_woman.mp4",
      depth: "assets/depth/vid_chase_woman.jpg",
      cutout: "assets/cutouts/cutout_woman.png",
      jumpscare: "assets/cutouts/jumpscare_monster.jpg",
      strandPref: [1, 3],
      ambience: "silence",
      durationMs: 6800,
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
      depth: "assets/depth/vid_injured_man.jpg",
      cutout: "assets/cutouts/cutout_man.png",
      strandPref: [1, 5],
      ambience: "silence",
      durationMs: 7200,
      rescueAt: 0.56,
      passSide: -1,
      closeMode: "normal",
      threatStatic: 0.14,
    },
    {
      id: "vid_slow_walker",
      kind: "slow_walker",
      video: "assets/video/vid_slow_walker.mp4",
      depth: "assets/depth/vid_slow_walker.jpg",
      cutout: "assets/cutouts/cutout_oldman.png",
      strandPref: [0, 5],
      ambience: "silence",
      durationMs: 8800,
      rescueAt: 0.70,
      passSide: -1,
      closeMode: "normal",
      threatStatic: 0.10,
    },
    {
      id: "vid_side_door_emerge",
      kind: "side_door_step",
      video: "assets/video/vid_side_door_emerge.mp4",
      depth: "assets/depth/vid_side_door_emerge.jpg",
      cutout: "assets/cutouts/cutout_guard.png",
      strandPref: [6, 1],
      ambience: "silence",
      durationMs: 7200,
      rescueAt: 0.55,
      passSide: 1,
      closeMode: "normal",
      threatStatic: 0.18,
    },
    {
      id: "vid_impostor_smile",
      kind: "impostor_video",
      video: "assets/video/vid_impostor_smile.mp4",
      depth: "assets/depth/vid_impostor_smile.jpg",
      jumpscare: "assets/cutouts/jumpscare_impostor.jpg",
      strandPref: [2, 4],
      ambience: "silence",
      durationMs: 6600,
      closeMode: "delayed",
      whisperWindow: true,
      soothingContrastChance: 0.45,
      threatStatic: 0.56,
    },
    {
      id: "vid_monster_sprint",
      kind: "monster_sprint",
      video: "assets/video/vid_monster_sprint.mp4",
      depth: "assets/depth/vid_monster_sprint.jpg",
      jumpscare: "assets/cutouts/jumpscare_monster.jpg",
      strandPref: [3, 4],
      ambience: "silence",
      durationMs: 6200,
      closeMode: "jammed",
      tapsRequired: 7,
      mutateAt: 0.34,
      whisperWindow: true,
      threatStatic: 0.84,
    },
    {
      id: "vid_liminal_dream",
      kind: "liminal",
      video: "assets/video/vid_liminal_dream.mp4",
      depth: "assets/depth/vid_liminal_dream.jpg",
      strandPref: [0, 4, 6],
      ambience: "liminal",
      durationMs: 7200,
      closeMode: "normal",
      tensionFakeoutChance: 0.48,
      threatStatic: 0.0,
    },
    {
      id: "vid_calm_lantern",
      kind: "pleasant",
      video: "assets/video/vid_calm_lantern.mp4",
      depth: "assets/depth/vid_calm_lantern.jpg",
      strandPref: [7, 0],
      ambience: "pleasant",
      durationMs: 7000,
      closeMode: "normal",
      threatStatic: 0.0,
    },
    {
      id: "vid_torii_mist",
      kind: "liminal",
      video: "assets/video/vid_torii_mist.mp4",
      depth: "assets/depth/vid_torii_mist.jpg",
      strandPref: [0, 7, 4],
      ambience: "liminal",
      durationMs: 7600,
      closeMode: "normal",
      preferredDoorMode: "ajar_jam",
      threatStatic: 0.06,
    },
    {
      id: "vid_flooded_subway",
      kind: "liminal",
      video: "assets/video/vid_flooded_subway.mp4",
      depth: "assets/depth/vid_flooded_subway.jpg",
      strandPref: [3, 5, 6],
      ambience: "liminal",
      durationMs: 7800,
      closeMode: "delayed",
      preferredDoorMode: "slow_rust",
      whisperWindow: true,
      threatStatic: 0.28,
    },
    {
      id: "vid_crt_void",
      kind: "liminal",
      video: "assets/video/vid_crt_void.mp4",
      depth: "assets/depth/vid_crt_void.jpg",
      strandPref: [2, 4],
      ambience: "silence",
      durationMs: 7400,
      closeMode: "normal",
      preferredDoorMode: "sensor_bounce",
      tensionFakeoutChance: 0.65,
      threatStatic: 0.32,
    },
    {
      id: "vid_dreamcore_hotel",
      kind: "dreamcore_upper",
      upperOnly: true,
      video: "assets/video/vid_dreamcore_hotel.mp4",
      depth: "assets/depth/vid_dreamcore_hotel.jpg",
      strandPref: [7, 0],
      ambience: "dreamcore",
      durationMs: 8400,
      closeMode: "normal",
      preferredDoorMode: "dreamcore_glide",
      threatStatic: 0.0,
    },
    {
      id: "vid_red_stairs",
      kind: "liminal",
      video: "assets/video/vid_red_stairs.mp4",
      depth: "assets/depth/vid_red_stairs.jpg",
      strandPref: [1, 2],
      ambience: "silence",
      durationMs: 7400,
      closeMode: "delayed",
      preferredDoorMode: "slow_rust",
      whisperWindow: true,
      threatStatic: 0.38,
    },
    {
      id: "vid_school_dusk",
      kind: "pleasant",
      video: "assets/video/vid_school_dusk.mp4",
      depth: "assets/depth/vid_school_dusk.jpg",
      strandPref: [0, 3],
      ambience: "liminal",
      durationMs: 7600,
      closeMode: "normal",
      preferredDoorMode: "standard",
      threatStatic: 0.04,
    },
    {
      id: "vid_hospital_flicker",
      kind: "liminal",
      video: "assets/video/vid_hospital_flicker.mp4",
      depth: "assets/depth/vid_hospital_flicker.jpg",
      strandPref: [1, 0],
      ambience: "silence",
      durationMs: 7600,
      closeMode: "normal",
      preferredDoorMode: "ajar_jam",
      tensionFakeoutChance: 0.55,
      threatStatic: 0.26,
    },
    {
      id: "vid_rain_alley",
      kind: "liminal",
      video: "assets/video/vid_rain_alley.mp4",
      depth: "assets/depth/vid_rain_alley.jpg",
      strandPref: [3, 0],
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
      depth: "assets/depth/vid_static_crowd.jpg",
      jumpscare: "assets/cutouts/jumpscare_impostor.jpg",
      strandPref: [2, 1],
      ambience: "silence",
      durationMs: 6800,
      closeMode: "delayed",
      preferredDoorMode: "slow_rust",
      whisperWindow: true,
      threatStatic: 0.62,
    },
    {
      id: "vid_dreamcore_clouds",
      kind: "dreamcore_upper",
      upperOnly: true,
      video: "assets/video/vid_dreamcore_clouds.mp4",
      depth: "assets/depth/vid_dreamcore_clouds.jpg",
      strandPref: [0, 3],
      ambience: "dreamcore",
      durationMs: 8600,
      closeMode: "normal",
      preferredDoorMode: "dreamcore_glide",
      threatStatic: 0.0,
    },
    // Secret Upper Liminal Dreamcore Space (ONLY reachable via ▲ 1F / ▲ 2F / ▲ ∞)
    {
      id: "vid_dreamcore_pool",
      kind: "dreamcore_upper",
      upperOnly: true,
      video: "assets/video/vid_dreamcore_pool.mp4",
      depth: "assets/depth/vid_dreamcore_pool.jpg",
      strandPref: [7, 0],
      ambience: "dreamcore",
      durationMs: 8200,
      closeMode: "normal",
      threatStatic: 0.0,
    },
    {
      id: "vid_dreamcore_sky",
      kind: "dreamcore_upper",
      upperOnly: true,
      video: "assets/video/vid_dreamcore_sky.mp4",
      depth: "assets/depth/vid_dreamcore_sky.jpg",
      strandPref: [0, 7],
      ambience: "dreamcore",
      durationMs: 8200,
      closeMode: "normal",
      threatStatic: 0.0,
    },
  ];

  const DREAM_CLIPS = [
    "assets/video/dream_flash_1.mp4",
    "assets/video/dream_flash_2.mp4",
  ];

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function defaultState() {
    return {
      run: 1,
      floor: 0,
      totalFloors: 0,
      phaseIdx: 0, // A1..B3
      displayFloor: "B1",
      // Spiderweb coordinates: ring 0..5 (B1..B44), strand 0..7, upperDepth 0 (subterranean) or 1..3 (▲ 1F, ▲ 2F, ▲ ∞)
      ring: 0,
      strand: 0,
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
      lastDreamClipFloor: -99, // Hard >= 7 floor cooldown
      lastDiaryFloor: -99,     // Hard 9-12 ride cooldown for poetic dream diary fragments
      // Pending steering from the 6 normal metal floor buttons (cleared each ride)
      pendingRingBias: 0,
      pendingStrandBias: 0,
      selectedFloorBtn: -1,
      // Spiderweb visited nodes & link edges (max 44 entries, gradually fading)
      visits: [
        { ring: 0, strand: 0, upperDepth: 0, label: "B1", dir: "down", outcome: "start", link: null }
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

  // Runtime state & generation token to prevent stale setTimeout leaks!
  let phase = "title";
  let turnGen = 0;
  let currentEncounter = null;
  let nextQueuedEncounter = null;
  let encounterProgress = 0;
  let doorOpenAmount = 0;
  let doorTarget = 0;
  let doorLeftOpen = 0;
  let doorRightOpen = 0;
  let doorLeftTarget = 0;
  let doorRightTarget = 0;
  let activeDoorMode = "standard";
  let sensorBounceArmed = false;
  let sensorBounceTriggered = false;
  let plaqueOverloaded = false;

  const LED_GLITCH_WORDS = ["見るな", "降りるな", "誰かいる"];
  const MIRROR_KANJI_WORDS = ["後ろ", "開けるな"];
  const DREAM_DIARY = [
    { num: "夢 04", text: "Die Tür schloss sich, doch das Atmen hinter mir blieb." },
    { num: "夢 11", text: "Die Plakette zählte zehn, aber die Kabine war leer." },
    { num: "夢 19", text: "Die Tür öffnete sich, doch dahinter war gestern." },
    { num: "夢 27", text: "Zwischen B7 und B13 fährt der Schacht nicht nach unten." },
    { num: "夢 34", text: "Im Spiegel stand jemand, der erst ging, als ich blinzelte." },
    { num: "夢 41", text: "Ganz oben riecht das Wasser nach Sommer, an den sich niemand erinnert." },
  ];
  let tapsNeeded = 1;
  let tapsDone = 0;
  let powerDown = false;
  let delayPending = false;
  let humanBoarded = false;
  let chaseSprintFired = false;
  let mutantFlipped = false;
  let activeTravelDir = "down"; // "down" | "up" | "left" | "right"
  let activeGreyEraser = false;
  let playerTouchedThisFloor = false;
  let stillnessTimerMs = 0;
  let mirrorStareMs = 0;

  let floorJumpTimer = null;
  let lastOutcome = "none";
  let glassMarksActive = false;

  // Visible shaft motion (all 4 directions!)
  let shaftOffsetY = 0;
  let shaftOffsetX = 0;
  let shaftVel = 0;
  let travelElapsed = 0;
  let travelTotalMs = 3400;

  // Boarding cutout animation
  let cutoutActive = false;
  let cutoutElapsed = 0;
  let cutoutDuration = 1480;
  let cutoutSide = 1;

  // 3D Head-Turn Camera
  let yaw = 0;
  let yawTarget = 0;
  let yawVel = 0;
  let dragging = false;
  let dragLastX = 0;
  let dragLastTs = 0;
  let mirrorAnomalyActive = false;
  let mirrorTriggeredThisTurn = false;
  let peripheralFired = false;
  let shaderBlackout = 0;
  let shaderMutate = 0;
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
    const inGame = phase !== "title" && phase !== "entering" && phase !== "blackout_end" && phase !== "jumpscare";
    const frontActive = inGame && Math.abs(yaw) < 25;
    const rightActive = inGame && yaw > 45;
    hit2dClose.classList.toggle("hidden", !frontActive);
    hit2dFloors.forEach((b) => b.classList.toggle("hidden", !frontActive));
    hit2dLever.classList.toggle("hidden", !rightActive);
    hit2dMirror.classList.toggle("hidden", !rightActive);
  }

  function updateRescueLeds() {
    const litCount = Math.min(rescueLeds.length, state.rescueStreak || 0);
    rescueLeds.forEach((led, idx) => led.classList.toggle("lit", idx < litCount));
  }

  function updateFloorButtonGlows() {
    const isUp = state.upperUnlocked || state.upperDepth > 0;
    floorGlows.forEach((el, idx) => {
      const active = idx === state.selectedFloorBtn;
      el.classList.toggle("lit", active && !isUp);
      el.classList.toggle("lit-up", active && isUp);
    });
  }

  function triggerLinkFlash(kind) {
    if (!linkFlash) return;
    linkFlash.className = "link-flash " + kind;
    window.YomiAudio.playLinkPulse(kind);
    setTimeout(() => { linkFlash.className = "link-flash"; }, 260);
  }

  function triggerCabinJolt(dir) {
    stage.classList.remove("jolt", "jolt-left", "jolt-right");
    void stage.offsetWidth;
    if (dir === "left") stage.classList.add("jolt-left");
    else if (dir === "right") stage.classList.add("jolt-right");
    else stage.classList.add("jolt");
    if (navigator.vibrate) { try { navigator.vibrate([32, 28, 48]); } catch (_) {} }
    setTimeout(() => stage.classList.remove("jolt", "jolt-left", "jolt-right"), 440);
  }

  function triggerCabinSag() {
    stage.classList.remove("cabin-sag");
    void stage.offsetWidth;
    stage.classList.add("cabin-sag");
    window.YomiAudio.playCabinGroan();
    if (navigator.vibrate) { try { navigator.vibrate([48, 35, 68]); } catch (_) {} }
    setTimeout(() => stage.classList.remove("cabin-sag"), 580);
  }

  function triggerGlassImpact(mode) {
    if (!glassImpact) return;
    glassImpact.classList.remove("hit", "knock");
    void glassImpact.offsetWidth;
    glassImpact.classList.add(mode === "knock" ? "knock" : "hit");
    if (mode !== "knock") {
      glassMarksActive = true;
      glassMarks.classList.add("visible");
    }
    setTimeout(() => glassImpact.classList.remove("hit", "knock"), mode === "knock" ? 1350 : 620);
  }

  // Point 2: Filmically masked boarding (150ms neon doorway dip + subtle ego recoil + dark cabin silhouette glide)
  function triggerCutoutBoarding(enc) {
    const cutoutSrc = enc && enc.cutout ? enc.cutout : "assets/cutouts/cutout_man.png";
    cutoutSide = enc && enc.passSide ? enc.passSide : 1;
    cutoutElapsed = 0;
    cutoutDuration = 1480;
    cutoutActive = true;

    // 1) 150ms overhead neon dip in the doorway to seamlessly hide video -> silhouette handoff
    if (thresholdFlicker) {
      thresholdFlicker.classList.add("dip");
      setTimeout(() => thresholdFlicker.classList.remove("dip"), 155);
    }
    window.YomiAudio.playFlickerSnap();

    // 2) Subtle ego camera recoil away from passing human
    stage.classList.remove("recoil-left", "recoil-right");
    void stage.offsetWidth;
    stage.classList.add(cutoutSide > 0 ? "recoil-right" : "recoil-left");
    setTimeout(() => stage.classList.remove("recoil-left", "recoil-right"), 740);

    // 3) Darkened cabin-matched silhouette gliding out of doorway shadow beside player
    boardingCutout.src = cutoutSrc;
    boardingWrap.style.opacity = "0";
    boardingWrap.classList.add("active");
    window.YomiAudio.playRescuePassBy(cutoutSide);
    setTimeout(() => { if (window.YomiAudio.playBehindBreath) window.YomiAudio.playBehindBreath(cutoutSide * 0.45); }, 900);

    if (passbyVeil) {
      passbyVeil.classList.remove("pass-left", "pass-right");
      void passbyVeil.offsetWidth;
      passbyVeil.classList.add(cutoutSide > 0 ? "pass-right" : "pass-left");
    }
    if (cabinPresence) {
      cabinPresence.classList.add("present");
      setTimeout(() => cabinPresence.classList.remove("present"), 2400);
    }
  }

  function clearCutoutImmediate() {
    cutoutActive = false;
    boardingWrap.classList.remove("active");
    boardingWrap.style.opacity = "0";
    if (thresholdFlicker) thresholdFlicker.classList.remove("dip");
  }

  function updateCutoutAnimation(dtMs) {
    if (!cutoutActive) return;
    cutoutElapsed += dtMs;
    const p = clamp(cutoutElapsed / cutoutDuration, 0, 1);
    let tx, ty, sc, op;
    if (p < 0.24) {
      // Soft emergence out of doorway shadow during neon dip
      const k = p / 0.24;
      const e = 1 - Math.pow(1 - k, 3);
      tx = cutoutSide * (16 * e);
      ty = 5 - 3 * e;
      sc = 0.86 + 0.14 * e;
      op = e * 0.88;
    } else if (p < 0.72) {
      // Brief 0.7-1.0s peripheral presence right beside player (subtle breathing sway)
      const k = (p - 0.24) / 0.48;
      tx = cutoutSide * (16 + 11 * k);
      ty = 2 + Math.sin(k * Math.PI * 2.2) * 1.1;
      sc = 1.0 + 0.08 * k;
      op = 0.88 - 0.10 * k;
    } else {
      // Soft shadow sweep behind player
      const k = (p - 0.72) / 0.28;
      const e = k * k;
      tx = cutoutSide * (27 + 26 * e);
      ty = 2 + 6 * e;
      sc = 1.08 + 0.18 * e;
      op = Math.max(0, 0.78 * (1 - e));
    }
    boardingWrap.style.opacity = op.toFixed(3);
    boardingWrap.style.transform = `translate3d(${tx.toFixed(1)}%, ${ty.toFixed(1)}%, 0) scale(${sc.toFixed(3)})`;
    if (p >= 1) clearCutoutImmediate();
  }

  function updateElevatorSkin() {
    if (state.upperDepth > 0) {
      stage.dataset.skin = "dreamcore";
      elevatorFrame.src = "assets/elevator_frame.png";
      return;
    }
    const phaseName = PHASES[state.phaseIdx % PHASES.length];
    const skinIdx = (state.run - 1 + Math.floor(state.floor / 3)) % 4;
    if (skinIdx === 1 || state.strand === 0 && phaseName.startsWith("B")) {
      stage.dataset.skin = "kanji";
      elevatorFrame.src = "assets/elevator_skin_kanji.png";
    } else if (skinIdx === 2 || state.curse >= 2 || state.strand === 3) {
      stage.dataset.skin = "crimson";
      elevatorFrame.src = "assets/elevator_skin_crimson.png";
    } else if (skinIdx === 3 || state.strand === 4) {
      stage.dataset.skin = "surreal";
      elevatorFrame.src = "assets/elevator_mut_surreal.png";
    } else {
      stage.dataset.skin = "normal";
      elevatorFrame.src = "assets/elevator_frame.png";
    }
  }

  // Point 3: Strict Dream Clip Rarity (>= 7 floor cooldown, <= 8% random chance, or secret triggers)
  function canTriggerDreamClip() {
    return (state.totalFloors - (state.lastDreamClipFloor || -99)) >= 7;
  }

  function triggerDreamClip(idx, reason) {
    if (!canTriggerDreamClip()) return false;
    state.lastDreamClipFloor = state.totalFloors;
    saveState();

    const clip = DREAM_CLIPS[(idx || 0) % DREAM_CLIPS.length];
    dreamClipVideo.classList.remove("video-ready");
    dreamClipVideo.src = clip;
    dreamClipVideo.muted = true;
    dreamClipVideo.currentTime = 0;
    dreamClipLayer.classList.remove("hidden");
    const p = dreamClipVideo.play();
    if (p && p.catch) p.catch(() => {});
    window.YomiAudio.playFlickerSnap();
    triggerLinkFlash("rose");

    setTimeout(() => {
      try { dreamClipVideo.pause(); } catch (_) {}
      dreamClipLayer.classList.add("hidden");
    }, 2800);
    return true;
  }

  function triggerFlashback() {
    const imgs = ["assets/cutouts/jumpscare_impostor.jpg", "assets/cutouts/jumpscare_monster.jpg"];
    flashbackImg.src = imgs[Math.floor(Math.random() * imgs.length)];
    flashbackLayer.classList.remove("hidden");
    window.YomiAudio.playFlickerSnap();
    setTimeout(() => flashbackLayer.classList.add("hidden"), 230);
  }

  function updateCloseGlow() {
    const openAndActive = phase === "encounter";
    closeGlow.classList.toggle("locked", !openAndActive);
    closeGlow.classList.toggle("jammed", openAndActive && (powerDown || (currentEncounter && currentEncounter._effectiveMode === "jammed")));
    closeGlow.classList.toggle("ready", openAndActive && !powerDown && (!currentEncounter || currentEncounter._effectiveMode !== "jammed"));
  }

  function applyDoorPositions() {
    const shiftL = doorLeftOpen * 94;
    const shiftR = doorRightOpen * 94;
    doorLeft.style.transform = `translate3d(${-shiftL}%, 0, 0)`;
    doorRight.style.transform = `translate3d(${shiftR}%, 0, 0)`;
    const gap = Math.max(doorLeftOpen, doorRightOpen);
    doorOpenAmount = gap;
    window.YomiAudio.setDoorOpen(gap > 0.20);
    if (window.YomiAudio.setDoorGapAcoustics) window.YomiAudio.setDoorGapAcoustics(gap);
  }

  function setBothDoorsTarget(v) {
    doorTarget = v;
    doorLeftTarget = v;
    doorRightTarget = v;
  }

  function setBothDoorsImmediate(v) {
    doorOpenAmount = v;
    doorTarget = v;
    doorLeftOpen = v;
    doorRightOpen = v;
    doorLeftTarget = v;
    doorRightTarget = v;
    applyDoorPositions();
  }

  // Authentic Japanese capacity plaque anomaly (定員 9名 · 600kg -> silently ticks up when empty!)
  function updateCapacityPlaque(forceOverload = false) {
    if (!capacityPlaque) return;
    const anomalous = forceOverload || (state.upperDepth === 0 && (state.curse >= 1 || state.strand === 2 || state.strand === 3) && Math.random() < 0.34);
    plaqueOverloaded = anomalous;
    if (anomalous) {
      const extra = Math.random() < 0.5 ? 10 : 11;
      const kg = extra === 10 ? 674 : 742;
      plaquePersons.textContent = "定員 9名 · " + extra + "名";
      plaqueWeight.textContent = kg + "kg";
      capacityPlaque.classList.add("overload");
    } else {
      plaquePersons.textContent = "定員 9名";
      plaqueWeight.textContent = "600kg";
      capacityPlaque.classList.remove("overload");
    }
  }

  // Cold glass frost + heavy outside slam + wet evaporating handprint on closed door windows!
  function triggerOutsideSlam() {
    if (!glassFrost) return;
    glassFrost.classList.add("active");
    setTimeout(() => {
      window.YomiAudio.playOutsideSlam();
      triggerCabinJolt();
      glassFrost.classList.add("handprint");
      setTimeout(() => {
        glassFrost.classList.remove("handprint");
        setTimeout(() => glassFrost.classList.remove("active"), 1800);
      }, 2800);
    }, 420);
  }

  // 450ms Japanese LED micro-glitch warning (見るな / 降りるな / 誰かいる)
  function triggerLedMicroGlitch() {
    const prev = ledFloor.textContent;
    const word = LED_GLITCH_WORDS[Math.floor(Math.random() * LED_GLITCH_WORDS.length)];
    ledPanel.classList.add("glitch-jp");
    ledFloor.textContent = word;
    window.YomiAudio.playFlickerSnap();
    setTimeout(() => {
      ledPanel.classList.remove("glitch-jp");
      if (ledFloor.textContent === word) ledFloor.textContent = prev;
    }, 450);
  }

  // 1.2s overhead fluorescent ceiling light outage (red LED & faint corridor remain)
  function triggerCeilingBlackout() {
    if (!ceilingBlackout) return;
    ceilingBlackout.classList.add("active");
    window.YomiAudio.playCeilingOutage();
    setTimeout(() => ceilingBlackout.classList.remove("active"), 1200);
  }

  // Ultra-rare poetic dream diary fragment (hard cooldown every 9-12 rides, 2.6s)
  function maybeTriggerDreamDiary(force = false) {
    if (!diaryOverlay) return false;
    if (!force && (state.totalFloors - (state.lastDiaryFloor || -99)) < 9) return false;
    state.lastDiaryFloor = state.totalFloors;
    saveState();
    const entry = DREAM_DIARY[Math.floor(Math.random() * DREAM_DIARY.length)];
    diaryNum.textContent = entry.num;
    diaryText.textContent = entry.text;
    diaryOverlay.classList.remove("hidden");
    setTimeout(() => diaryOverlay.classList.add("hidden"), 2650);
    return true;
  }

  // Pick unpredictable physical door behavior based on dream strand, phase & upper Dreamcore
  function pickDoorBehavior(enc) {
    if (enc.upperOnly || state.upperDepth > 0) return "dreamcore_glide";
    if (enc.preferredDoorMode && Math.random() < 0.65) return enc.preferredDoorMode;
    const r = Math.random();
    if (r < 0.22) return "ajar_jam";
    if (r < 0.42) return "slow_rust";
    if (r < 0.62) return "sensor_bounce";
    if (r < 0.76) return "outside_slam";
    return "standard";
  }

  // Compute next spiderweb transition (ring, strand, upperDepth, travel direction ▼ / ▲ / ◀ / ▶)
  function computeSpiderwebStep() {
    const prevRing = state.ring;
    const prevStrand = state.strand;
    const prevUpper = state.upperDepth;

    // Check secret Way Up unlock: >= 3 consecutive rescues + upper floor buttons charged (>= 3)
    const canUnlockUp = state.rescueStreak >= 3 && state.upperCharge >= 3;
    if (canUnlockUp && !state.upperUnlocked) {
      state.upperUnlocked = true;
    }

    let nextRing = prevRing;
    let nextStrand = prevStrand;
    let nextUpper = prevUpper;
    let dir = "down";
    let label = "B1";

    if (state.upperDepth > 0) {
      // Already in upper Liminal Dreamcore Space!
      if (state.pendingRingBias > 0) {
        // Player deliberately pushed downward buttons -> plunge back down to B1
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
      // Breakout UPWARD into Liminal Dreamcore Space!
      nextUpper = 1;
      nextRing = 0;
      nextStrand = 0;
      dir = "up";
      label = "1F";
      triggerLinkFlash("upper");
    } else {
      // Subterranean spiderweb movement: lateral strand shift OR vertical depth descent
      const wantLateral = state.pendingStrandBias !== 0 || (state.floor >= 2 && Math.random() < 0.28);
      if (wantLateral) {
        const step = state.pendingStrandBias !== 0 ? state.pendingStrandBias : (Math.random() < 0.5 ? -1 : 1);
        nextStrand = (prevStrand + step + STRANDS.length) % STRANDS.length;
        nextRing = clamp(prevRing + (state.pendingRingBias > 0 ? 1 : 0), 0, RING_LABELS.length - 1);
        dir = step < 0 ? "left" : "right";
        label = Math.random() < 0.16 ? "?" : RING_LABELS[nextRing];
      } else {
        const ringDelta = state.pendingRingBias < 0 ? -1 : (state.pendingRingBias > 0 ? 1 : 1);
        nextRing = clamp(prevRing + ringDelta, 0, RING_LABELS.length - 1);
        if (nextRing === prevRing && prevRing === RING_LABELS.length - 1) {
          // Deepest ring wraps surreally across to opposite strand!
          nextStrand = (prevStrand + 3) % STRANDS.length;
          nextRing = 1;
          dir = "left";
        } else {
          dir = "down";
        }
        // Confusing random floor number jumps (e.g. B1 -> B5 -> B4 -> B13 -> B?)
        const weirdPool = ["B2", "B4", "B5", "B8", "B11", "B13", "B19", "B24", "B33", "B44", "B?"];
        label = Math.random() < 0.45
          ? weirdPool[Math.min(weirdPool.length - 1, nextRing * 2 + Math.floor(Math.random() * 2))]
          : RING_LABELS[nextRing];
      }
    }

    // Consume pending button bias for this ride
    state.pendingRingBias = 0;
    state.pendingStrandBias = 0;
    state.selectedFloorBtn = -1;
    updateFloorButtonGlows();

    return { nextRing, nextStrand, nextUpper, dir, label };
  }

  function pickEncounterForNode(strand, upperDepth) {
    if (upperDepth > 0) {
      const uppers = ENCOUNTERS.filter((e) => e.upperOnly);
      const choice = uppers.find((e) => e.id !== state.lastId) || uppers[0];
      return Object.assign({}, choice);
    }

    const subPool = ENCOUNTERS.filter((e) => !e.upperOnly);
    // First floor is always a clear, memorable human rescue video
    if (state.totalFloors <= 1) {
      return Object.assign({}, subPool.find((e) => e.id === "vid_chase_woman"));
    }

    // Prefer encounters matching the current spiderweb strand while avoiding immediate repeats
    const strandMatches = subPool.filter((e) => e.id !== state.lastId && e.strandPref && e.strandPref.includes(strand));
    const pool = strandMatches.length > 0 && Math.random() < 0.72
      ? strandMatches
      : subPool.filter((e) => e.id !== state.lastId);
    const enc = Object.assign({}, pool[Math.floor(Math.random() * pool.length)]);

    // On B-phases, vid_liminal_dream can rarely host the silent monochrome grey memory-eraser silhouette!
    const phaseName = PHASES[state.phaseIdx % PHASES.length];
    if (enc.id === "vid_liminal_dream" && phaseName.startsWith("B") && state.floor >= 3 && Math.random() < 0.38) {
      enc._greyEraser = true;
    }

    // Power outage chance on deep abyss/monster floors
    if (enc.id === "vid_monster_sprint" && state.ring >= 2 && Math.random() < 0.45) {
      enc.needsPowerReset = true;
    }

    return enc;
  }

  function preloadEncounterVideo(enc) {
    if (!enc || !enc.video || !sceneVideoPreload) return;
    if (!sceneVideoPreload.src.endsWith(enc.video)) {
      sceneVideoPreload.src = enc.video;
      try { sceneVideoPreload.load(); } catch (_) {}
    }
  }

  function startFloorJumpSequence(targetLabel, dir) {
    if (floorJumpTimer) clearInterval(floorJumpTimer);
    const arrowChar = dir === "up" ? "▲" : dir === "left" ? "◀" : dir === "right" ? "▶" : "▼";
    ledPanel.classList.toggle("upward", dir === "up");
    ledPanel.classList.toggle("lateral", dir === "left" || dir === "right");
    ledArrow.textContent = arrowChar;

    const subPool = ["B1", "B2", "B3", "B5", "B4", "B7", "B9", "B13", "B12", "B24", "B?"];
    const upPool = ["B1", "G", "1F", "2F", "∞"];
    const pool = dir === "up" ? upPool : subPool;
    let step = 0;
    floorJumpTimer = setInterval(() => {
      if (phase !== "descending") {
        clearInterval(floorJumpTimer);
        floorJumpTimer = null;
        return;
      }
      step += 1;
      if (step >= 5) {
        ledFloor.textContent = targetLabel;
      } else {
        ledFloor.textContent = pool[Math.floor(Math.random() * pool.length)];
      }
    }, 520);
  }

  function applySceneMedia(enc) {
    sceneVideo.classList.remove("hidden");
    if (!sceneVideo.src.endsWith(enc.video)) {
      sceneVideo.classList.remove("video-ready");
      sceneVideo.src = enc.video;
    }
    sceneVideo.loop = enc.kind === "liminal" || enc.kind === "pleasant" || enc.kind === "dreamcore_upper";
    sceneVideo.muted = true;
    try { sceneVideo.currentTime = 0; } catch (_) {}
    const p = sceneVideo.play();
    if (p && p.catch) p.catch(() => {});

    if (window.YomiDepth) {
      window.YomiDepth.setSource(sceneVideo);
      window.YomiDepth.setDepth(enc.depth || "");
    }

    activeGreyEraser = Boolean(enc._greyEraser);
    if (greySilhouette) {
      greySilhouette.classList.toggle("visible", activeGreyEraser);
    }

    if (enc.kind === "dreamcore_upper") {
      corridorTint.style.background = "rgba(175, 238, 255, 0.14)";
      corridorTint.style.opacity = "0.50";
    } else if (enc.kind === "pleasant") {
      corridorTint.style.background = "rgba(255, 196, 120, 0.10)";
      corridorTint.style.opacity = "0.45";
    } else if (enc.kind === "liminal") {
      corridorTint.style.background = activeGreyEraser ? "rgba(160, 170, 172, 0.20)" : "rgba(95, 165, 155, 0.14)";
      corridorTint.style.opacity = "0.45";
    } else if (state.curse > 0) {
      corridorTint.style.background = "rgba(85, 16, 16, 0.24)";
      corridorTint.style.opacity = "0.55";
    } else {
      corridorTint.style.opacity = "0";
    }
  }

  // Real 3.2-4.0s visible shaft travel in all 4 directions (▼ / ▲ / ◀ / ▶)!
  function beginTravel() {
    const gen = ++turnGen;
    phase = "descending";
    setBothDoorsTarget(0);
    sensorBounceArmed = false;
    sensorBounceTriggered = false;
    if (dreamcoreBloom) dreamcoreBloom.classList.remove("active");
    if (glassFrost) glassFrost.classList.remove("active", "handprint");
    if (mirrorBreath) mirrorBreath.classList.remove("visible");
    powerDown = false;
    delayPending = false;
    humanBoarded = false;
    chaseSprintFired = false;
    mutantFlipped = false;
    playerTouchedThisFloor = false;
    stillnessTimerMs = 0;
    shaderBlackout = 0;
    shaderMutate = 0;
    clearCutoutImmediate();
    if (greySilhouette) greySilhouette.classList.remove("visible");

    leverAlertEl.classList.remove("alert");
    emergencyRed.classList.remove("active");

    state.floor += 1;
    state.totalFloors += 1;
    state.phaseIdx = (state.phaseIdx + 1) % PHASES.length;

    const step = computeSpiderwebStep();
    state.ring = step.nextRing;
    state.strand = step.nextStrand;
    state.upperDepth = step.nextUpper;
    state.displayFloor = step.label;
    activeTravelDir = step.dir;

    const nextEnc = pickEncounterForNode(state.strand, state.upperDepth);
    state.lastId = nextEnc.id;
    currentEncounter = nextEnc;
    preloadEncounterVideo(currentEncounter);

    // Activate vertical (▼ / ▲) OR surreal horizontal (◀ / ▶) concrete shaft scroll behind the door windows!
    const isLateral = activeTravelDir === "left" || activeTravelDir === "right";
    shaftScroll.classList.toggle("active", !isLateral);
    shaftScrollH.classList.toggle("active", isLateral);
    shaftVeil.classList.remove("active");
    travelElapsed = 0;
    travelTotalMs = activeTravelDir === "up" ? 3600 : isLateral ? 3100 : (3300 + Math.random() * 650);
    shaftVel = 0;

    if (isLateral) {
      triggerCabinJolt(activeTravelDir);
      window.YomiAudio.playLateralRail(activeTravelDir);
      triggerLinkFlash("lateral");
    } else if (activeTravelDir === "up") {
      window.YomiAudio.playDreamcoreChime();
    }

    updateCloseGlow();
    updateRescueLeds();
    syncTouchOverlay();

    const nextBank = (state.run + Math.floor(state.totalFloors / 3)) % 3;
    state.soundBank = nextBank;
    window.YomiAudio.setSoundBank(nextBank);
    window.YomiAudio.setThreatStatic(0);
    window.YomiAudio.setMotor(true);
    window.YomiAudio.setHeartbeat(0);

    startFloorJumpSequence(state.displayFloor, activeTravelDir);
    updateElevatorSkin();
    mapDirty = true;
    drawFloorMapIfDirty();
    saveState();

    // Ultra-rare poetic dream diary fragment (every 9-12 rides)
    if (state.totalFloors >= 9 && (state.totalFloors - (state.lastDiaryFloor || -99)) >= 10 && Math.random() < 0.42) {
      maybeTriggerDreamDiary(false);
    }
    // Occasional outside slam + cold frosted glass handprint while doors are sealed
    if (activeTravelDir !== "up" && state.floor >= 2 && Math.random() < 0.24) {
      setTimeout(() => { if (turnGen === gen && phase === "descending") triggerOutsideSlam(); }, 900);
    }
    // Rare muffled eerie Japanese PA loudspeaker announcement on deep shafts
    if (activeTravelDir !== "up" && state.ring >= 2 && Math.random() < 0.22) {
      setTimeout(() => { if (turnGen === gen && phase === "descending" && window.YomiAudio.playJpPaMuffled) window.YomiAudio.playJpPaMuffled(); }, 800);
    }
    // Occasional sudden cabin sag during downward descent
    if (activeTravelDir === "down" && state.floor >= 2 && Math.random() < 0.30) {
      setTimeout(() => { if (turnGen === gen && phase === "descending") triggerCabinSag(); }, 1300);
    }

    // Occasional brief quiet Japanese psycho-music (never overwhelming)
    if (state.totalFloors % 4 === 0 && activeTravelDir !== "up") {
      setTimeout(() => {
        if (turnGen === gen && (phase === "descending" || phase === "encounter")) {
          window.YomiAudio.playBriefPsychoMusic(4400);
        }
      }, 1050);
    }

    // Rare random dream clip (max 8%, ONLY on deep/dynamic phases AND hard >= 7 floor cooldown!)
    if (
      activeTravelDir !== "up" &&
      (state.ring >= 2 || state.strand === 4) &&
      canTriggerDreamClip() &&
      Math.random() < 0.08
    ) {
      setTimeout(() => {
        if (turnGen === gen && phase === "descending") {
          triggerDreamClip(Math.floor(Math.random() * DREAM_CLIPS.length), "rare_random");
        }
      }, 1200);
    } else if (state.run >= 2 && activeTravelDir !== "up" && Math.random() < 0.16) {
      setTimeout(() => { if (turnGen === gen && phase === "descending") triggerFlashback(); }, 1550);
    }

    setTimeout(() => {
      if (turnGen !== gen || phase !== "descending") return;
      arriveAtFloor(gen);
    }, travelTotalMs);
  }

  function arriveAtFloor(gen) {
    if (floorJumpTimer) { clearInterval(floorJumpTimer); floorJumpTimer = null; }
    const arrowChar = activeTravelDir === "up" ? "▲" : activeTravelDir === "left" ? "◀" : activeTravelDir === "right" ? "▶" : "▼";
    ledArrow.textContent = arrowChar;
    ledFloor.textContent = state.displayFloor;
    window.YomiAudio.setMotor(false);
    window.YomiAudio.playThud();
    triggerCabinJolt(activeTravelDir === "left" || activeTravelDir === "right" ? activeTravelDir : null);

    applySceneMedia(currentEncounter);
    shaftScroll.classList.remove("active");
    shaftScrollH.classList.remove("active");
    if (glassMarksActive && Math.random() < 0.55) {
      glassMarksActive = false;
      glassMarks.classList.remove("visible");
    }

    if (activeTravelDir === "up") {
      window.YomiAudio.playDreamcoreChime();
    } else if (!activeGreyEraser) {
      const unsettling = state.floor >= 3 || state.ring >= 2 || state.curse > 0;
      window.YomiAudio.playBing(unsettling);
    }
    if (currentEncounter.whisperWindow) {
      setTimeout(() => { if (turnGen === gen) window.YomiAudio.playWhisperGlass(); }, 240);
    }

    setTimeout(() => {
      if (turnGen !== gen || phase !== "descending") return;
      openEncounter(gen);
    }, 540);
  }

  function openEncounter(gen) {
    phase = "opening";
    encounterProgress = 0;
    humanBoarded = false;
    chaseSprintFired = false;
    mutantFlipped = false;
    tapsDone = 0;
    shaderBlackout = 0;
    shaderMutate = 0;

    let mode = currentEncounter.closeMode || "normal";
    const jamRelief = Math.min(3, state.rescueStreak || 0);
    if (state.curse > 0 && mode === "normal" && Math.random() < 0.35) mode = "delayed";
    currentEncounter._effectiveMode = mode;
    tapsNeeded = mode === "jammed" ? Math.max(4, (currentEncounter.tapsRequired || 7) - jamRelief) : 1;

    powerDown = Boolean(currentEncounter.needsPowerReset);
    if (powerDown) {
      leverAlertEl.classList.add("alert");
      emergencyRed.classList.add("active");
      flickerLayer.style.opacity = "0.42";
      window.YomiAudio.playFlickerSnap();
    } else {
      leverAlertEl.classList.remove("alert");
      emergencyRed.classList.remove("active");
      flickerLayer.style.opacity = "0";
    }

    try {
      sceneVideo.currentTime = 0;
      const p = sceneVideo.play();
      if (p && p.catch) p.catch(() => {});
    } catch (_) {}

    updateElevatorSkin();
    window.YomiAudio.setAmbience(currentEncounter.ambience || "silence");
    window.YomiAudio.setThreatStatic(currentEncounter.threatStatic || 0);
    // Living Door Behavior + Japanese Capacity Plaque Anomaly + Ceiling Outage + LED Micro-Glitch!
    activeDoorMode = pickDoorBehavior(currentEncounter);
    sensorBounceArmed = activeDoorMode === "sensor_bounce" || (state.upperDepth === 0 && Math.random() < 0.20);
    sensorBounceTriggered = false;
    updateCapacityPlaque(false);

    if (activeDoorMode === "dreamcore_glide") {
      if (dreamcoreBloom) dreamcoreBloom.classList.add("active");
      setBothDoorsTarget(1);
    } else if (activeDoorMode === "ajar_jam") {
      // Left wing jams open 22% creaking for 1.4s so you peer through the dark gap first!
      window.YomiAudio.playDoorRustCreak();
      doorLeftTarget = 0.23;
      doorRightTarget = 0.0;
      setTimeout(() => {
        if (turnGen === gen && (phase === "opening" || phase === "encounter")) {
          window.YomiAudio.playDoorSlide(false);
          setBothDoorsTarget(1);
        }
      }, 1400);
    } else if (activeDoorMode === "slow_rust") {
      window.YomiAudio.playDoorRustCreak();
      setBothDoorsTarget(1);
    } else {
      if (!activeGreyEraser) window.YomiAudio.playDoorSlide(false);
      setBothDoorsTarget(1);
    }

    // Occasional 1.2s ceiling fluorescent light outage right as doors open
    if (state.upperDepth === 0 && state.floor >= 2 && Math.random() < 0.22) {
      setTimeout(() => { if (turnGen === gen) triggerCeilingBlackout(); }, 220);
    }
    // Rare 450ms Japanese LED warning micro-glitch
    if (state.upperDepth === 0 && state.floor >= 3 && Math.random() < 0.20) {
      setTimeout(() => { if (turnGen === gen) triggerLedMicroGlitch(); }, 950);
    }

    setTimeout(() => {
      if (turnGen !== gen || phase !== "opening") return;
      phase = "encounter";
      updateCloseGlow();
      syncTouchOverlay();

      if (currentEncounter.soothingContrastChance && Math.random() < currentEncounter.soothingContrastChance) {
        window.YomiAudio.playSoothingContrast();
      } else if (currentEncounter.tensionFakeoutChance && Math.random() < currentEncounter.tensionFakeoutChance) {
        window.YomiAudio.playTensionFakeout();
      } else if (currentEncounter.kind === "monster_sprint") {
        window.YomiAudio.setThreatStatic(0);
        window.YomiAudio.deadSilence(1000);
        setTimeout(() => {
          if (turnGen === gen && phase === "encounter") {
            window.YomiAudio.playSprintSteps(1.18, 0);
            window.YomiAudio.setHeartbeat(128);
          }
        }, 1050);
      } else if (currentEncounter.kind === "chase_rescue" || currentEncounter.kind === "side_door_step") {
        window.YomiAudio.playSprintSteps(0.86, 0);
        window.YomiAudio.setHeartbeat(96);
      } else if (activeGreyEraser) {
        window.YomiAudio.deadSilence(4200);
      }
    }, 500);
  }

  function recordVisit(outcome) {
    if (!Array.isArray(state.visits)) state.visits = [];
    const prev = state.visits[state.visits.length - 1];
    const isCrossLink = prev && prev.strand !== state.strand && state.upperDepth === 0;
    state.visits.push({
      ring: state.ring,
      strand: state.strand,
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

  function triggerGreyMemoryFlash() {
    whiteFlash.classList.add("bang");
    if (Array.isArray(state.visits) && state.visits.length > 3) {
      state.visits = state.visits.slice(-3);
    }
    mapDirty = true;
    saveState();
    drawFloorMapIfDirty();
    setTimeout(() => {
      whiteFlash.classList.remove("bang");
      triggerDreamClip(1, "grey_eraser");
    }, 480);
  }

  function isHumanRescueKind(kind) {
    return (
      kind === "chase_rescue" ||
      kind === "rescue_human" ||
      kind === "slow_walker" ||
      kind === "side_door_step"
    );
  }

  function closeDoorsAndResolve(closedByPlayer) {
    if (phase !== "encounter") return;
    const gen = turnGen;
    phase = "closing";
    setBothDoorsTarget(0);
    delayPending = false;
    updateCloseGlow();
    syncTouchOverlay();
    window.YomiAudio.setHeartbeat(0);
    window.YomiAudio.setThreatStatic(0);
    window.YomiAudio.playDoorSlide(true);

    const enc = currentEncounter;
    let outcome = "closed";

    if (enc.kind === "dreamcore_upper") {
      if (closedByPlayer) {
        // Hurriedly slamming doors in serene Dreamcore breaks the spell -> plunge back down!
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
        setTimeout(() => {
          if (turnGen === gen) {
            window.YomiAudio.playLockedOutKnock();
            triggerGlassImpact("knock");
          }
        }, 320);
      } else {
        outcome = "rescued";
        state.rescueStreak = Math.min(6, (state.rescueStreak || 0) + 1);
        state.rescued = (state.rescued || 0) + 1;
        state.protection = Math.min(2, (state.protection || 0) + 1);
        state.curse = Math.max(0, state.curse - 1);
        if (enc.kind === "chase_rescue" && closedByPlayer) {
          setTimeout(() => {
            if (turnGen === gen) {
              window.YomiAudio.playGlassSlam();
              triggerCabinJolt();
              triggerGlassImpact("hit");
            }
          }, 340);
        }
      }
    } else if (closedByPlayer) {
      outcome = "denied";
      if (enc.kind === "monster_sprint" || enc.kind === "impostor_video") {
        setTimeout(() => {
          if (turnGen === gen) {
            window.YomiAudio.playGlassSlam();
            triggerCabinJolt();
            triggerGlassImpact("hit");
          }
        }, 320);
      }
    } else {
      outcome = "allowed";
      if (activeGreyEraser) {
        triggerGreyMemoryFlash();
      } else if (enc.kind === "impostor_video") {
        triggerCaught();
        return;
      }
    }

    lastOutcome = outcome;
    recordVisit(outcome);
    updateRescueLeds();
    saveState();

    setTimeout(() => {
      if (turnGen !== gen || phase !== "closing") return;
      flickerLayer.style.opacity = "0";
      shaderBlackout = 0;
      shaderMutate = 0;
      beginTravel();
    }, 920);
  }

  // Real photorealistic Jumpscare -> Hard Cut to BLACK -> Seamless Endless Next Run!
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

    const gen = ++turnGen;
    phase = "jumpscare";
    syncTouchOverlay();
    clearCutoutImmediate();
    window.YomiAudio.setHeartbeat(0);
    window.YomiAudio.setThreatStatic(0);
    window.YomiAudio.stopAmbience();
    window.YomiAudio.playJumpscareShock();
    if (navigator.vibrate) { try { navigator.vibrate([120, 40, 180]); } catch (_) {} }

    jumpscareImg.src = (currentEncounter && currentEncounter.jumpscare) || "assets/cutouts/jumpscare_monster.jpg";
    jumpscareLayer.classList.remove("hidden");

    lastOutcome = "caught";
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

    setTimeout(() => {
      if (turnGen !== gen) return;
      jumpscareLayer.classList.add("hidden");
      phase = "blackout_end";
      flickerLayer.style.opacity = "1";
      shaderBlackout = 1;
      window.YomiAudio.deadSilence(1100);

      setTimeout(() => {
        if (turnGen !== gen) return;
        yaw = 0; yawTarget = 0; yawVel = 0;
        drawDreamSpiderPreview();
        const ph = PHASES[state.phaseIdx % PHASES.length];
        const st = STRANDS[state.strand % STRANDS.length];
        dreamRunEl.textContent = "FAHRT " + String(state.run).padStart(2, "0");
        dreamCodeEl.textContent = ph + " · " + state.displayFloor + " · " + st.kanji;
        dreamScreen.classList.remove("hidden");

        setTimeout(() => {
          if (turnGen !== gen) return;
          dreamScreen.classList.add("hidden");
          flickerLayer.style.opacity = "0";
          shaderBlackout = 0;
          setBothDoorsImmediate(0);
          beginTravel();
        }, 2100);
      }, 620);
    }, 640);
  }

  function drawDreamSpiderPreview() {
    const c = dreamCanvas.getContext("2d");
    const w = dreamCanvas.width, h = dreamCanvas.height;
    const cx = w / 2, cy = h / 2, maxR = w * 0.42;
    c.clearRect(0, 0, w, h);
    c.strokeStyle = "rgba(165, 190, 188, 0.16)";
    c.lineWidth = 1;
    for (let r = 1; r <= 5; r++) {
      c.beginPath(); c.arc(cx, cy, (maxR / 5) * r, 0, Math.PI * 2); c.stroke();
    }
    STRANDS.forEach((s) => {
      const a = (s.angleDeg * Math.PI) / 180;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR); c.stroke();
    });
    const curA = (STRANDS[state.strand % STRANDS.length].angleDeg * Math.PI) / 180;
    const curR = ((state.ring + 1) / 6) * maxR;
    c.fillStyle = "#ff4e4e";
    c.beginPath(); c.arc(cx + Math.cos(curA) * curR, cy + Math.sin(curA) * curR, 5, 0, Math.PI * 2); c.fill();
  }

  // ---------- 100 % Reliable 2D Touch Handlers (deduplicated touchstart + pointerdown) ----------
  let lastCloseTs = 0;
  function handleClosePress(e) {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    const now = performance.now();
    if (now - lastCloseTs < 65) return;
    lastCloseTs = now;
    playerTouchedThisFloor = true;

    window.YomiAudio.ensure();
    window.YomiAudio.playButtonClick();
    if (navigator.vibrate) { try { navigator.vibrate(24); } catch (_) {} }
    closeGlow.classList.add("pressed");
    setTimeout(() => closeGlow.classList.remove("pressed"), 110);

    if (phase !== "encounter") return;
    if (powerDown) {
      leverAlertEl.classList.add("alert");
      return;
    }

    // Living Door: sensor_bounce — doors bounce off something invisible at ~14% gap! Requires a 2nd press!
    if (sensorBounceArmed && !sensorBounceTriggered && currentEncounter._effectiveMode !== "jammed") {
      sensorBounceTriggered = true;
      setBothDoorsTarget(0.14);
      const gen = turnGen;
      setTimeout(() => {
        if (turnGen !== gen || phase !== "encounter") return;
        window.YomiAudio.playSensorBounce();
        triggerCabinJolt();
        setBothDoorsTarget(0.48);
      }, 340);
      return;
    }

    const mode = currentEncounter._effectiveMode || "normal";
    if (mode === "jammed") {
      tapsDone += 1;
      setBothDoorsTarget(Math.max(0.18, 1 - (tapsDone / tapsNeeded) * 0.78));
      if (tapsDone >= tapsNeeded) closeDoorsAndResolve(true);
    } else if (mode === "delayed") {
      if (!delayPending) {
        delayPending = true;
        const gen = turnGen;
        setTimeout(() => {
          if (turnGen === gen && phase === "encounter") closeDoorsAndResolve(true);
        }, 700);
      }
    } else {
      closeDoorsAndResolve(true);
    }
  }
  hit2dClose.addEventListener("touchstart", handleClosePress, { passive: false });
  hit2dClose.addEventListener("pointerdown", handleClosePress);

  // ALL 6 normal round metal floor buttons (B1-B6) steer spiderweb depth & radial strand!
  const lastFloorBtnTs = [0, 0, 0, 0, 0, 0];
  function handleFloorBtnPress(idx, e) {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    const now = performance.now();
    if (now - lastFloorBtnTs[idx] < 75) return;
    lastFloorBtnTs[idx] = now;
    playerTouchedThisFloor = true;

    window.YomiAudio.ensure();
    window.YomiAudio.playButtonClick();
    if (navigator.vibrate) { try { navigator.vibrate(18); } catch (_) {} }

    state.selectedFloorBtn = idx;
    if (idx === 0) {
      // Top-left: pull UPWARD + gentle counter-clockwise (static/liminal)
      state.pendingRingBias = -1;
      state.pendingStrandBias = 0;
      state.upperCharge = Math.min(4, (state.upperCharge || 0) + 1);
    } else if (idx === 1) {
      // Top-right: pull UPWARD + gentle clockwise (luminous/surreal)
      state.pendingRingBias = -1;
      state.pendingStrandBias = 0;
      state.upperCharge = Math.min(4, (state.upperCharge || 0) + 1);
    } else if (idx === 2) {
      // Mid-left: surreal lateral drift LEFT (◀) across spiderweb strands
      state.pendingStrandBias = -1;
      state.pendingRingBias = 0;
    } else if (idx === 3) {
      // Mid-right: surreal lateral drift RIGHT (▶) across spiderweb strands
      state.pendingStrandBias = 1;
      state.pendingRingBias = 0;
    } else if (idx === 4) {
      // Bottom-left: plunge DEEPER into oppressive silence
      state.pendingRingBias = 1;
      state.pendingStrandBias = 0;
      state.upperCharge = Math.max(0, (state.upperCharge || 0) - 1);
    } else if (idx === 5) {
      // Bottom-right: plunge DEEPER into nightmare/chaos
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
    playerTouchedThisFloor = true;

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

  function showMirrorAnomaly(force = false, mode = "auto") {
    if (!force && mirrorTriggeredThisTurn) return;
    mirrorTriggeredThisTurn = true;
    mirrorAnomalyActive = true;
    window.YomiAudio.playWhisperGlass();
    if (window.YomiAudio.playBehindBreath) window.YomiAudio.playBehindBreath(0.35);
    const useBreath = mode === "breath" || (mode === "auto" && Math.random() < 0.50);
    if (useBreath && mirrorBreath && mirrorKanji) {
      mirrorKanji.textContent = MIRROR_KANJI_WORDS[Math.floor(Math.random() * MIRROR_KANJI_WORDS.length)];
      mirrorBreath.classList.add("visible");
      mirrorAnomalyEl.classList.add("visible");
      if (!force) {
        setTimeout(() => { mirrorAnomalyEl.classList.remove("visible"); }, 950);
        setTimeout(() => { mirrorBreath.classList.remove("visible"); }, 3200);
      }
    } else {
      mirrorAnomalyEl.classList.add("visible");
      if (!force) {
        setTimeout(() => { mirrorAnomalyEl.classList.remove("visible"); }, 920);
      }
    }
  }
  function hideMirrorAnomaly() {
    mirrorAnomalyActive = false;
    mirrorAnomalyEl.classList.remove("visible");
    if (mirrorBreath) mirrorBreath.classList.remove("visible");
  }
  function flashPeripheralShadow() {
    peripheralShadow.classList.add("flash");
    setTimeout(() => peripheralShadow.classList.remove("flash"), 340);
  }

  // Smooth 3D head-turn drag (60 FPS, zero canvas redraws during drag!)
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
      mirrorStareMs = 0;
    }
    if (yawTarget === 90 && (state.ring >= 1 || state.curse > 0 || Math.random() < 0.42)) {
      setTimeout(() => { if (yaw > 55) showMirrorAnomaly(false); }, 360);
    }
  }

  stage.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1) return;
    onDragStart(e.touches[0].clientX);
  }, { passive: true });
  stage.addEventListener("touchmove", (e) => {
    if (!dragging || e.touches.length !== 1) return;
    onDragMove(e.touches[0].clientX);
  }, { passive: true });
  stage.addEventListener("touchend", () => onDragEnd(), { passive: true });
  stage.addEventListener("touchcancel", () => onDragEnd(), { passive: true });

  stage.addEventListener("mousedown", (e) => onDragStart(e.clientX));
  window.addEventListener("mousemove", (e) => { if (dragging) onDragMove(e.clientX); });
  window.addEventListener("mouseup", () => onDragEnd());

  // ---------- Left Wall: Authentic Branching Japanese Underground Elevator Shaft & Subway Line Map ----------
  // 4 parallel vertical shafts (A·静, B·深, C·鏡, D·歪), 7 depth tiers (B1..B?), horizontal/diagonal cross-tunnels (◀/▶),
  // and a locked vertical upper breakout shaft (▲ 1F -> ▲ 2F -> ▲ ∞) recessed into brushed dark steel (60 FPS Software 2D)!
  const SHAFTS = [
    { code: "A", kanji: "静", color: "#7cc8c4" },
    { code: "B", kanji: "深", color: "#d65a5a" },
    { code: "C", kanji: "鏡", color: "#d8a86a" },
    { code: "D", kanji: "歪", color: "#9e82d4" },
  ];
  const TIER_LABELS = ["B1", "B3", "B7", "B13", "B24", "B44", "B?"];
  // Strictly horizontal 90-degree architectural cross-tunnels connecting adjacent shafts (for surreal ◀ / ▶ travel)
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

  function shaftNodeXY(ring, strand, upperDepth, px, py, pw, ph) {
    const shaftLeft = px + pw * 0.21;
    const shaftSpan = pw * 0.66;
    const shaftIdx = ((strand % 4) + 4) % 4;
    const sx = (idx) => shaftLeft + (shaftSpan / 3) * idx;

    const topTierY = py + ph * 0.29;
    const botTierY = py + ph * 0.87;
    const ty = (t) => topTierY + ((botTierY - topTierY) / (TIER_LABELS.length - 1)) * clamp(t, 0, TIER_LABELS.length - 1);

    if (upperDepth > 0) {
      // Vertical upper breakout shaft above Shaft A/B center (▲ 1F -> ▲ 2F -> ▲ ∞)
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

    // Dark weathered brushed steel cabin wall background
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

    // Recessed architectural dark steel shaft-network directory plate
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

    // Header: authentic Japanese underground elevator shaft network sign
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

    // 1) Locked / Unlocked Upper Vertical Breakout Shaft (▲ 1F -> ▲ 2F -> ▲ ∞)
    const upOpen = state.upperUnlocked || state.upperDepth > 0;
    const upX = sx(0) + (sx(1) - sx(0)) * 0.5;
    c.save();
    // Subtle dark chamber frame above B1
    c.fillStyle = upOpen ? "rgba(110, 220, 245, 0.08)" : "rgba(255, 255, 255, 0.02)";
    c.fillRect(px + pw * 0.14, py + ph * 0.075, pw * 0.72, ph * 0.165);
    c.strokeStyle = upOpen ? "rgba(145, 238, 255, 0.42)" : "rgba(130, 150, 152, 0.14)";
    c.lineWidth = 1.1 * dpr;
    c.strokeRect(px + pw * 0.14, py + ph * 0.075, pw * 0.72, ph * 0.165);

    // Strictly 90-degree orthogonal B1 collector bus + vertical riser up into ▲ 1F -> ▲ 2F -> ▲ ∞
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
      c.beginPath();
      c.arc(upX, uy, (upOpen ? 4.4 : 2.8) * dpr, 0, Math.PI * 2);
      c.fillStyle = upOpen ? (state.upperDepth === i + 1 ? "#d4fdff" : "rgba(135, 230, 248, 0.60)") : "rgba(96, 112, 115, 0.24)";
      c.fill();
      c.fillStyle = upOpen ? "rgba(186, 246, 255, 0.88)" : "rgba(128, 145, 148, 0.26)";
      c.font = `600 ${Math.round(9.5 * dpr)}px monospace`;
      c.textAlign = "left";
      c.fillText(lbl, upX + 11 * dpr, uy + 3.5 * dpr);
    });
    c.restore();

    // 2) Subtle horizontal depth-tier architectural grid lines + left floor labels (B1..B?)
    TIER_LABELS.forEach((lbl, tIdx) => {
      const y = ty(tIdx);
      c.strokeStyle = tIdx === state.ring && state.upperDepth === 0
        ? "rgba(210, 226, 224, 0.18)"
        : "rgba(128, 150, 148, 0.08)";
      c.lineWidth = 1 * dpr;
      c.beginPath();
      c.moveTo(px + pw * 0.15, y);
      c.lineTo(px + pw * 0.92, y);
      c.stroke();

      c.fillStyle = tIdx === state.ring && state.upperDepth === 0
        ? "rgba(232, 242, 240, 0.88)"
        : "rgba(155, 176, 173, 0.50)";
      c.font = `600 ${Math.round(9.5 * dpr)}px monospace`;
      c.textAlign = "right";
      c.fillText(lbl, px + pw * 0.135, y + 3.5 * dpr);
    });

    // 3) Horizontal & diagonal cross-tunnels (transfer corridors for surreal ◀ / ▶ travel)
    c.save();
    CROSS_TUNNELS.forEach((ct) => {
      const x0 = sx(ct.s0), y0 = ty(ct.t0);
      const x1 = sx(ct.s1), y1 = ty(ct.t1);
      c.strokeStyle = "rgba(138, 162, 160, 0.22)";
      c.lineWidth = 2.2 * dpr;
      c.setLineDash([4 * dpr, 3 * dpr]);
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    });
    c.setLineDash([]);
    c.restore();

    // 4) 4 Parallel Vertical Elevator Shafts (A·静, B·深, C·鏡, D·歪) with Tokyo subway line styling
    const curShaft = ((state.strand % 4) + 4) % 4;
    SHAFTS.forEach((shf, sIdx) => {
      const x = sx(sIdx);
      // Shaft column housing
      c.strokeStyle = sIdx === curShaft && state.upperDepth === 0
        ? "rgba(218, 232, 230, 0.34)"
        : "rgba(135, 158, 156, 0.18)";
      c.lineWidth = (sIdx === curShaft ? 3.2 : 2.0) * dpr;
      c.beginPath(); c.moveTo(x, topTierY); c.lineTo(x, botTierY); c.stroke();

      // Colored line badge at top of each vertical shaft
      const badgeY = topTierY - 16 * dpr;
      c.fillStyle = sIdx === curShaft && state.upperDepth === 0 ? shf.color : "rgba(168, 186, 184, 0.56)";
      c.font = `700 ${Math.round(10.5 * dpr)}px monospace`;
      c.textAlign = "center";
      c.fillText(shf.code + "·" + shf.kanji, x, badgeY);

      // Station ticks along each shaft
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

    // 5) Glowing player route & station nodes across shafts & cross-tunnels (fading slowly over 44 rides!)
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
        // Orthogonal/diagonal subway transfer elbow between vertical shafts!
        const midX = (p0.x + p1.x) * 0.5;
        c.lineTo(midX, p0.y);
        c.lineTo(midX, p1.y);
        c.lineTo(p1.x, p1.y);
        c.strokeStyle = `rgba(255, 204, 108, ${alpha.toFixed(2)})`;
      } else if (v1.upperDepth > 0 || v0.upperDepth > 0) {
        // Strictly 90-degree orthogonal routing via vertical shaft -> B1 collector rail -> vertical ▲ riser!
        const busY = topTierY - 0.028 * ph;
        if (v0.upperDepth > 0 && v1.upperDepth > 0) {
          c.lineTo(p1.x, p1.y);
        } else if (v1.upperDepth > 0) {
          c.lineTo(p0.x, busY);
          c.lineTo(p1.x, busY);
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

    // Station circles & transfer rings for visited floors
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

    // Bottom status bar inside dark steel plate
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

    // Position GPU-animated pulsing marker on current station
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

  // ---------- Seamless Title Start (Intro Soundtrack + Tap Crossfade) ----------
  let introAudioAttempted = false;
  function tryStartIntroAudio() {
    if (introAudioAttempted || phase !== "title") return;
    introAudioAttempted = true;
    window.YomiAudio.startIntroTrack();
  }
  window.addEventListener("load", tryStartIntroAudio);
  setTimeout(tryStartIntroAudio, 250);

  function startExperience(e) {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    if (phase !== "title") return;
    phase = "entering";
    window.YomiAudio.ensure();
    window.YomiAudio.fadeOutIntroTrack(620);
    window.YomiAudio.playStartImpact();
    if (navigator.vibrate) { try { navigator.vibrate([30, 25, 65]); } catch (_) {} }

    titleScreen.classList.add("exiting");
    flickerLayer.style.opacity = "0.88";
    setTimeout(() => { flickerLayer.style.opacity = "0"; }, 200);

    setTimeout(() => {
      try { titleVideo.pause(); } catch (_) {}
      titleScreen.classList.add("hidden");
      titleScreen.classList.remove("exiting");
      syncCabinGeometry();
      updateElevatorSkin();
      updateRescueLeds();
      updateFloorButtonGlows();
      beginTravel();
    }, 520);
  }
  titleScreen.addEventListener("click", startExperience);
  titleScreen.addEventListener("touchstart", startExperience, { passive: false });
  titleScreen.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") startExperience(e);
  });

  // ---------- Main 60-FPS Animation & Gameplay Loop ----------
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

    const inGame = phase !== "title" && phase !== "entering";
    const breathY = inGame ? Math.sin(now * 0.0018) * 2.2 : 0;
    const pitch = inGame ? Math.sin(now * 0.0012) * 0.45 : 0;
    stage.style.setProperty("--yaw", yaw.toFixed(2) + "deg");
    stage.style.setProperty("--pitch", pitch.toFixed(2) + "deg");
    stage.style.setProperty("--breath-y", breathY.toFixed(2) + "px");
    syncTouchOverlay();

    // Secret Trigger #1: Calmly staring into the right mirror for >= 5.0 seconds triggers rare dream clip (respecting >= 7 floor cooldown!)
    if (phase === "encounter" && yaw > 55) {
      mirrorStareMs += dtMs;
      if (mirrorStareMs >= 5000 && canTriggerDreamClip()) {
        mirrorStareMs = 0;
        triggerDreamClip(0, "mirror_stare");
      }
    } else {
      mirrorStareMs = 0;
    }

    // Peripheral corner-of-eye shadow flash on deep floors
    if (phase === "encounter" && Math.abs(yaw) > 16 && Math.abs(yaw) < 44 && !peripheralFired && state.ring >= 1) {
      peripheralFired = true;
      flashPeripheralShadow();
    } else if (Math.abs(yaw) < 6) {
      peripheralFired = false;
    }

    // Real 4-direction visible elevator shaft scrolling behind the two vertical door glass windows!
    if (phase === "descending") {
      travelElapsed += dtMs;
      const p = clamp(travelElapsed / travelTotalMs, 0, 1);
      const speedCurve = p < 0.16 ? (p / 0.16) : p > 0.80 ? Math.max(0.05, (1 - p) / 0.20) : 1.0;
      shaftVel = speedCurve * 720;

      if (activeTravelDir === "left" || activeTravelDir === "right") {
        // Horizontal concrete/steel shaft streaking sideways (◀ or ▶)!
        const sign = activeTravelDir === "left" ? 1 : -1;
        shaftOffsetX = (shaftOffsetX + sign * shaftVel * dt + 3000) % 300;
        shaftScrollH.style.backgroundPosition = `${shaftOffsetX.toFixed(1)}px 0px, 0px 0px, ${(shaftOffsetX * 0.85).toFixed(1)}px 0px`;
      } else {
        // Vertical concrete shaft: ▼ moves wall UPWARD (-), ▲ moves wall DOWNWARD (+) so you visibly ascend!
        const sign = activeTravelDir === "up" ? 1 : -1;
        shaftOffsetY = (shaftOffsetY + sign * shaftVel * dt + 3200) % 320;
        shaftScroll.style.backgroundPosition = `0px ${shaftOffsetY.toFixed(1)}px`;
      }
    }

    // Smooth independent left/right living door sliding (slow_rust, dreamcore_glide, ajar_jam, sensor_bounce)
    const openSpeed = activeDoorMode === "slow_rust" ? 0.92 : activeDoorMode === "dreamcore_glide" ? 1.55 : 2.35;
    const doorSpeed = phase === "closing" ? 4.4 : openSpeed;
    let doorsMoved = false;
    if (Math.abs(doorLeftTarget - doorLeftOpen) > 0.002) {
      const jitter = activeDoorMode === "slow_rust" && phase !== "closing" ? (0.7 + 0.5 * Math.abs(Math.sin(now * 0.018))) : 1;
      doorLeftOpen += (doorLeftTarget - doorLeftOpen) * Math.min(1, dt * doorSpeed * jitter);
      doorsMoved = true;
    }
    if (Math.abs(doorRightTarget - doorRightOpen) > 0.002) {
      doorRightOpen += (doorRightTarget - doorRightOpen) * Math.min(1, dt * doorSpeed);
      doorsMoved = true;
    }
    if (doorsMoved) applyDoorPositions();

    // Update filmically masked boarding silhouette
    updateCutoutAnimation(dtMs);

    // Update active floor encounter
    let passZoom = 1.0;
    let passShiftX = 0.0;
    if (phase === "encounter" && currentEncounter) {
      encounterProgress += dtMs / (currentEncounter.durationMs || 7000);
      const enc = currentEncounter;

      // Secret Trigger #2: Complete stillness on a quiet/liminal floor for >= 6.0s triggers rare dream clip (respecting >= 7 floor cooldown!)
      if ((enc.kind === "liminal" || enc.kind === "pleasant") && !playerTouchedThisFloor) {
        stillnessTimerMs += dtMs;
        if (stillnessTimerMs >= 6000 && canTriggerDreamClip()) {
          stillnessTimerMs = 0;
          triggerDreamClip(1, "stillness");
        }
      }

      // Filmically masked boarding when rescued human crosses doorway threshold
      if (isHumanRescueKind(enc.kind) && !humanBoarded && encounterProgress >= (enc.rescueAt || 0.56)) {
        humanBoarded = true;
        triggerCutoutBoarding(enc);
      }

      // Chase pursuer surges after rescued human steps in
      if (enc.kind === "chase_rescue" && humanBoarded && !chaseSprintFired && encounterProgress >= (enc.dangerAt || 0.78)) {
        chaseSprintFired = true;
        window.YomiAudio.playSprintSteps(1.22, 0);
        window.YomiAudio.setHeartbeat(132);
      }

      // Monster mid-sprint mutation distortion
      if (enc.kind === "monster_sprint" && !mutantFlipped && encounterProgress >= (enc.mutateAt || 0.34)) {
        mutantFlipped = true;
        shaderMutate = 0.92;
        window.YomiAudio.playMutationSnap();
        flickerLayer.style.opacity = "0.75";
        setTimeout(() => { flickerLayer.style.opacity = "0"; }, 140);
      }

      if (humanBoarded && cutoutActive) {
        const k = clamp(cutoutElapsed / cutoutDuration, 0, 1);
        passZoom = 1.0 + Math.sin(k * Math.PI) * 0.04;
        passShiftX = cutoutSide * Math.sin(k * Math.PI) * 0.025;
      }

      // Encounter timeout resolution
      if (encounterProgress >= 1) {
        if (enc.kind === "monster_sprint" || (enc.kind === "chase_rescue" && humanBoarded)) {
          triggerCaught();
        } else {
          closeDoorsAndResolve(false);
        }
      }
    }

    // Drive real-time WebGL 2.5D Depth-Anything-V2-Small parallax shader
    if (window.YomiDepth) {
      window.YomiDepth.setMotion({
        yaw: yaw / 90,
        pitch: pitch * 0.15,
        zoom: passZoom,
        shiftX: passShiftX,
      });
      window.YomiDepth.setEffect({
        blackout: shaderBlackout,
        mutate: shaderMutate,
        depthStrength: activeTravelDir === "up" ? 0.032 : 0.028,
      });
    }

    requestAnimationFrame(tick);
  }

  // Clean Debug & QA Inspection API
  window.__YOMI_DEBUG = {
    getState: () => Object.assign({ phase, activeTravelDir, yaw, doorOpenAmount, humanBoarded, canTriggerDreamClip: canTriggerDreamClip() }, state),
    getEncounters: () => ENCOUNTERS.map((e) => ({ id: e.id, kind: e.kind, video: e.video, depth: e.depth, upperOnly: Boolean(e.upperOnly) })),
    setYaw: (deg) => { yaw = deg; yawTarget = deg; syncTouchOverlay(); if (deg < -40) { mapDirty = true; drawFloorMapIfDirty(); } },
    pressFloorBtn: (idx) => handleFloorBtnPress(idx),
    pressCloseBtn: () => handleClosePress(),
    forceEncounter: (id, openAmt = 1, displayLbl = null, dir = "down") => {
      const enc = ENCOUNTERS.find((e) => e.id === id);
      if (!enc) return false;
      turnGen++;
      titleScreen.classList.add("hidden");
      dreamScreen.classList.add("hidden");
      jumpscareLayer.classList.add("hidden");
      shaftScroll.classList.remove("active");
      shaftScrollH.classList.remove("active");
      clearCutoutImmediate();
      activeTravelDir = dir;
      state.upperDepth = enc.upperOnly ? 1 : 0;
      if (enc.upperOnly) state.upperUnlocked = true;
      currentEncounter = Object.assign({}, enc);
      currentEncounter._effectiveMode = enc.closeMode || "normal";
      tapsNeeded = currentEncounter._effectiveMode === "jammed" ? 7 : 1;
      tapsDone = 0;
      powerDown = false;
      humanBoarded = false;
      applySceneMedia(currentEncounter);
      phase = "encounter";
      encounterProgress = 0.22;
      setBothDoorsImmediate(openAmt);
      if (dreamcoreBloom) dreamcoreBloom.classList.toggle("active", Boolean(enc.upperOnly));
      updateCapacityPlaque(false);
      ledPanel.classList.toggle("upward", dir === "up");
      ledPanel.classList.toggle("lateral", dir === "left" || dir === "right");
      ledArrow.textContent = dir === "up" ? "▲" : dir === "left" ? "◀" : dir === "right" ? "▶" : "▼";
      ledFloor.textContent = displayLbl || (enc.upperOnly ? "1F" : state.displayFloor || "B13");
      updateElevatorSkin();
      updateCloseGlow();
      updateRescueLeds();
      updateFloorButtonGlows();
      syncTouchOverlay();
      return true;
    },
    triggerCutoutNow: () => {
      if (!currentEncounter) return;
      humanBoarded = true;
      state.rescueStreak = Math.min(3, (state.rescueStreak || 0) + 1);
      updateRescueLeds();
      triggerCutoutBoarding(currentEncounter);
      cutoutElapsed = 520; // Mid-glide beside player for crisp visual inspection
      updateCutoutAnimation(16);
    },
    forceTravelDemo: (dir = "down", label = "B13") => {
      turnGen++;
      titleScreen.classList.add("hidden");
      jumpscareLayer.classList.add("hidden");
      clearCutoutImmediate();
      phase = "descending";
      activeTravelDir = dir;
      setBothDoorsImmediate(0);
      const isLat = dir === "left" || dir === "right";
      shaftScroll.classList.toggle("active", !isLat);
      shaftScrollH.classList.toggle("active", isLat);
      ledPanel.classList.toggle("upward", dir === "up");
      ledPanel.classList.toggle("lateral", isLat);
      ledArrow.textContent = dir === "up" ? "▲" : dir === "left" ? "◀" : dir === "right" ? "▶" : "▼";
      ledFloor.textContent = label;
      syncTouchOverlay();
    },
    seedShaftNetworkDemo: () => { window.__YOMI_DEBUG.seedSpiderwebDemo(); },
    seedSpiderwebDemo: () => {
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
        { ring: 4, strand: 4, upperDepth: 0, label: "B24", dir: "down", outcome: "caught", link: "lateral" },
        { ring: 2, strand: 6, upperDepth: 0, label: "B7", dir: "left", outcome: "rescued", link: "lateral" },
        { ring: 1, strand: 7, upperDepth: 0, label: "B3", dir: "right", outcome: "rescued", link: "lateral" },
        { ring: 0, strand: 0, upperDepth: 1, label: "1F", dir: "up", outcome: "dreamcore_calm", link: "upper" },
        { ring: 2, strand: 2, upperDepth: 0, label: "B13", dir: "down", outcome: "rescued", link: null },
      ];
      mapDirty = true;
      drawFloorMapIfDirty();
      saveState();
    },
    testDreamClipCooldown: () => {
      state.totalFloors = 10;
      state.lastDreamClipFloor = -99;
      const first = triggerDreamClip(0, "qa_test");
      const immediate = triggerDreamClip(1, "qa_test_blocked");
      state.totalFloors = 16; // +6 floors -> still blocked!
      const atSix = triggerDreamClip(1, "qa_test_6");
      state.totalFloors = 17; // +7 floors -> allowed!
      const atSeven = triggerDreamClip(1, "qa_test_7");
      return { first, immediate, atSix, atSeven };
    },
    forceAjarDoor: (id = "vid_torii_mist", label = "B7") => {
      window.__YOMI_DEBUG.forceEncounter(id, 0, label, "down");
      activeDoorMode = "ajar_jam";
      doorLeftOpen = 0.24; doorLeftTarget = 0.24;
      doorRightOpen = 0.0; doorRightTarget = 0.0;
      applyDoorPositions();
    },
    triggerPlaqueAndSlam: () => {
      window.__YOMI_DEBUG.forceTravelDemo("down", "B13");
      updateCapacityPlaque(true);
      if (glassFrost) glassFrost.classList.add("active", "handprint");
      ledPanel.classList.add("glitch-jp");
      ledFloor.textContent = "誰かいる";
    },
    triggerMirrorBreath: () => {
      window.__YOMI_DEBUG.setYaw(90);
      showMirrorAnomaly(true, "breath");
    },
    testSensorBounce: () => {
      window.__YOMI_DEBUG.forceEncounter("vid_crt_void", 1, "B13", "down");
      sensorBounceArmed = true;
      sensorBounceTriggered = false;
      handleClosePress();
      const bounced = sensorBounceTriggered && phase === "encounter";
      handleClosePress();
      const closedSecond = phase === "closing";
      return { bounced, closedSecond };
    },
    triggerDiaryFragment: () => maybeTriggerDreamDiary(true),
    triggerJumpscareDemo: () => {
      state.protection = 0;
      triggerCaught();
    },
  };

  syncCabinGeometry();
  updateRescueLeds();
  updateFloorButtonGlows();
  applyDoorPositions();
  syncTouchOverlay();
  requestAnimationFrame(tick);
})();
