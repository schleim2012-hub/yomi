/* YOMI v1.0 — Full Photorealistic Japanese Psycho-Horror Elevator Experience
 * - Tight eye-level 9:16 ego perspective & continuous 3D metallic cabin head-turning
 * - Real Hugging Face Depth-Anything-V2-Small 2.5D WebGL parallax & Z-displacement
 * - 6 interactive 480p 35mm horror scene videos + curated photo encounters
 * - Full human rescue gameplay (walk/run PAST camera behind you, stereo footsteps/exhale,
 *   warm physical panel LEDs, door stability & 1-hit shield, pursuer glass slam,
 *   locked-out glass knocking + nightmare drift, slow walkers, side-door step-outs,
 *   normal sprinters, mid-sprint mutating sprinters, Tension & Release pacing, Dream-Drift)
 * - 100% endless (no Game Over), 0% artificial UI, 0% external brand names
 */
(function () {
  "use strict";

  const STORAGE_KEY = "yomi_save_v10";

  const stage = document.getElementById("stage");
  const sceneImg = document.getElementById("scene-img");
  const sceneVideo = document.getElementById("scene-video");
  const corridorTint = document.getElementById("corridor-tint");
  const shaftVeil = document.getElementById("shaft-veil");
  const doorLeft = document.getElementById("door-left");
  const doorRight = document.getElementById("door-right");
  const glassImpact = document.getElementById("glass-impact");
  const passbyVeil = document.getElementById("passby-veil");
  const cabinPresence = document.getElementById("cabin-presence");
  const elevatorFrame = document.getElementById("elevator-frame");
  const ledArrow = document.getElementById("led-arrow");
  const ledFloor = document.getElementById("led-floor");
  const closeGlow = document.getElementById("panel-close-glow");
  const btnClose = document.getElementById("btn-panel-close");
  const floorBtns = Array.from(document.querySelectorAll(".panel-floor"));
  const rescueLeds = Array.from(document.querySelectorAll(".rescue-led"));
  const btnMirror = document.getElementById("btn-mirror");
  const btnLever = document.getElementById("btn-lever");
  const mirrorAnomalyEl = document.getElementById("mirror-anomaly");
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

  // All 6 brand-new 480p scene videos + curated photo encounters (every asset in www/ is actively used!)
  const ENCOUNTERS = [
    {
      id: "vid_chase_woman",
      kind: "chase_rescue",
      video: "assets/video/vid_chase_woman.mp4",
      depth: "assets/depth/vid_chase_woman.jpg",
      ambience: "chase",
      durationMs: 6200,
      rescueAt: 0.42, // ~2.6s: woman rushes past camera behind you, then pale pursuer sprints!
      passSide: -1,
      closeMode: "jammed",
      tapsRequired: 9,
      threatStatic: 0.72,
      deltaRescue: { surreal: 0.04, mood: 0.24, liminal: -0.05 },
      deltaEarly: { surreal: 0.16, mood: -0.28, liminal: 0.08 },
    },
    {
      id: "vid_injured_man",
      kind: "rescue_human",
      video: "assets/video/vid_injured_man.mp4",
      depth: "assets/depth/vid_injured_man.jpg",
      ambience: "dread",
      durationMs: 6400,
      rescueAt: 0.54, // ~3.4s: injured guard limps past camera into cabin behind you!
      passSide: 1,
      closeMode: "normal",
      threatStatic: 0.22,
      deltaRescue: { surreal: -0.06, mood: 0.28, liminal: -0.06 },
      deltaEarly: { surreal: 0.15, mood: -0.26, liminal: 0.08 },
    },
    {
      id: "vid_impostor_smile",
      kind: "impostor_video",
      video: "assets/video/vid_impostor_smile.mp4",
      depth: "assets/depth/vid_impostor_smile.jpg",
      ambience: "dread",
      durationMs: 6000,
      closeMode: "delayed",
      whisperWindow: true,
      soothingContrastChance: 0.55,
      threatStatic: 0.65,
      deltaAllow: { surreal: 0.30, mood: -0.34, liminal: 0.12 },
      deltaDeny: { surreal: 0.05, mood: 0.10, liminal: 0.03 },
    },
    {
      id: "vid_monster_sprint",
      kind: "monster_sprint",
      video: "assets/video/vid_monster_sprint.mp4",
      depth: "assets/depth/vid_monster_sprint.jpg",
      ambience: "dread",
      durationMs: 5800,
      closeMode: "jammed",
      tapsRequired: 10,
      whisperWindow: true,
      threatStatic: 0.92,
      deltaDeny: { surreal: 0.18, mood: -0.10, liminal: 0.08 },
    },
    {
      id: "mutant_sprinter",
      kind: "mutant_sprinter",
      video: "assets/video/vid_monster_sprint.mp4",
      depth: "assets/depth/vid_monster_sprint.jpg",
      ambience: "chase",
      durationMs: 6000,
      mutateAt: 0.44, // Looks like a runner at first, then MUTATES MID-SPRINT with blackout & snap!
      closeMode: "jammed",
      tapsRequired: 9,
      threatStatic: 0.85,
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
      tensionFakeoutChance: 0.55,
      threatStatic: 0.10,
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
      ambience: "dread",
      durationMs: 9200,
      rescueAt: 0.78, // Nerve-wracking agonizingly slow walker!
      passSide: -1,
      closeMode: "normal",
      threatStatic: 0.18,
      deltaRescue: { surreal: -0.06, mood: 0.26, liminal: -0.04 },
      deltaEarly: { surreal: 0.14, mood: -0.24, liminal: 0.08 },
    },
    {
      id: "side_door_step",
      kind: "side_door_step",
      image: "assets/scene_worker_duo.png",
      depth: "assets/depth/scene_worker_duo.jpg",
      ambience: "dread",
      durationMs: 7400,
      rescueAt: 0.62, // Steps sideways out of a corridor side door and enters behind you
      passSide: 1,
      closeMode: "normal",
      threatStatic: 0.25,
      deltaRescue: { surreal: -0.04, mood: 0.22, liminal: -0.04 },
      deltaEarly: { surreal: 0.14, mood: -0.22, liminal: 0.08 },
    },
    {
      id: "normal_sprinter",
      kind: "normal_sprinter",
      image: "assets/scene_guard.png",
      depth: "assets/depth/scene_guard.jpg",
      ambience: "chase",
      durationMs: 6200,
      rescueAt: 0.56, // Runs panicking toward lift and STAYS human -> let past you!
      passSide: -1,
      closeMode: "normal",
      threatStatic: 0.30,
      deltaRescue: { surreal: -0.06, mood: 0.24, liminal: -0.05 },
      deltaEarly: { surreal: 0.14, mood: -0.24, liminal: 0.08 },
    },
    {
      id: "wheelchair_empty",
      kind: "liminal",
      image: "assets/scene_wheelchair_empty.png",
      depth: "assets/depth/scene_wheelchair_empty.jpg",
      ambience: "liminal",
      durationMs: 7200,
      closeMode: "normal",
      tensionFakeoutChance: 0.62,
      threatStatic: 0.15,
      deltaAllow: { surreal: 0.18, mood: -0.06, liminal: 0.28 },
      deltaDeny: { surreal: 0.06, mood: -0.04, liminal: 0.12 },
    },
    {
      id: "impostor_guard",
      kind: "tricky",
      image: "assets/scene_impostor_guard.png",
      depth: "assets/depth/scene_impostor_guard.jpg",
      ambience: "dread",
      durationMs: 6800,
      closeMode: "delayed",
      whisperWindow: true,
      soothingContrastChance: 0.50,
      threatStatic: 0.68,
      deltaAllow: { surreal: 0.28, mood: -0.32, liminal: 0.12 },
      deltaDeny: { surreal: 0.06, mood: 0.08, liminal: 0.04 },
    },
    {
      id: "white_ghost",
      kind: "threat_flicker",
      image: "assets/scene_white_ghost.png",
      depth: "assets/depth/scene_white_ghost.jpg",
      ambience: "dread",
      durationMs: 7600,
      closeMode: "jammed",
      tapsRequired: 11,
      needsPowerReset: true,
      whisperWindow: true,
      soothingContrastChance: 0.45,
      threatStatic: 0.88,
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
  let powerDown = false;
  let delayPending = false;
  let lastFlickerStep = 0;
  let humanBoarded = false;
  let chaseSprintFired = false;
  let mutantFlipped = false;
  let calmStreak = 0;
  let floorJumpTimer = null;
  let lastFrameTs = 0;
  let mapDrawnOnce = false;
  let lastOutcome = null;

  // Continuous 3D head-turning state (yaw in degrees: -90 = Left Map, 0 = Front Doors, +90 = Right Mirror/Lever)
  let yaw = 0;
  let yawTarget = 0;
  let yawVel = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragLastX = 0;
  let dragMoved = 0;
  let dragLastTs = 0;
  let mirrorStareMs = 0;
  let mirrorAnomalyActive = false;
  let mirrorTriggeredThisTurn = false;
  let dreamClipPlaying = false;

  // Pass-by & shader effect state
  let passZoomBoost = 0;
  let passShiftX = 0;
  let shaderBlackout = 0;
  let shaderMutate = 0;

  function lookingAway() { return Math.abs(yaw) > 26; }

  // Warm physical rescue indicator LEDs on metallic right control panel (0% text!)
  function updateRescueLeds() {
    const litCount = Math.min(rescueLeds.length, state.rescued || 0);
    rescueLeds.forEach((led, idx) => {
      led.classList.toggle("lit", idx < litCount);
    });
  }

  function triggerCabinJolt() {
    stage.classList.remove("jolt");
    void stage.offsetWidth;
    stage.classList.add("jolt");
    if (navigator.vibrate) { try { navigator.vibrate([35, 30, 55]); } catch (_) {} }
    setTimeout(() => stage.classList.remove("jolt"), 400);
  }

  function triggerGlassImpact(mode) {
    if (!glassImpact) return;
    glassImpact.classList.remove("hit", "knock");
    void glassImpact.offsetWidth;
    glassImpact.classList.add(mode === "knock" ? "knock" : "hit");
    setTimeout(() => glassImpact.classList.remove("hit", "knock"), mode === "knock" ? 1350 : 620);
  }

  function triggerPassByVisual(side) {
    const dir = side < 0 ? -1 : 1;
    passbyVeil.classList.remove("sweep-left", "sweep-right");
    void passbyVeil.offsetWidth;
    passbyVeil.classList.add(dir < 0 ? "sweep-left" : "sweep-right");
    passZoomBoost = 0.16;
    passShiftX = dir * 0.055;
    showPresencePass();
    window.YomiAudio.playRescuePassBy(dir);
    if (navigator.vibrate) { try { navigator.vibrate(25); } catch (_) {} }
    setTimeout(() => {
      passbyVeil.classList.remove("sweep-left", "sweep-right");
      passZoomBoost = 0;
      passShiftX = 0;
    }, 780);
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
    drawFloorMap();
    mapDrawnOnce = true;
  }

  // 4-skin cycle over runs & dream depth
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

  // Random psychological floor jumps during descent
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
      if (ticks % 4 === 0 && Math.random() < 0.32) {
        ledArrow.textContent = "▲";
        ledFloor.textContent = pool[Math.floor(Math.random() * pool.length)];
      } else {
        ledArrow.textContent = "▼";
        ledFloor.textContent = ticks > 7 ? finalLabel : pool[Math.floor(Math.random() * pool.length)];
      }
    }, 240);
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

  // Tension & Release Pacing Director + Dream-Drift dynamic encounter selection!
  // Floor 1 is always a vivid interactive video encounter so the player feels the full game immediately,
  // then alternates calmly between deceptive quiet/anomaly -> human rescue dilemma -> silence -> true shock!
  function pickEncounter() {
    const f = state.floor;
    const nightmareDrift = clamp(-state.mood + state.surreal * 0.4 + (state.run - 1) * 0.15, 0, 1.4);

    if (f === 1 && state.run === 1) {
      return ENCOUNTERS.find((e) => e.id === "vid_chase_woman");
    }
    if (f === 2 && state.run === 1) {
      return ENCOUNTERS.find((e) => e.id === "vid_liminal_dream");
    }
    if (f === 3 && state.run === 1) {
      return ENCOUNTERS.find((e) => e.id === "vid_injured_man");
    }

    // Rare silent grey memory-eraser figure
    if (f >= 4 && Math.random() < (0.09 + state.liminal * 0.08)) {
      return ENCOUNTERS.find((e) => e.id === "grey_figure");
    }

    // Tension & Release 3-beat rhythm:
    const beat = f % 3;
    let pool = [];
    if (beat === 0) {
      // Phase A: Deceptively calm / subtle anomaly / slow walker
      pool = ENCOUNTERS.filter((e) =>
        e.id === "vid_liminal_dream" ||
        e.id === "vid_calm_lantern" ||
        e.id === "wheelchair_empty" ||
        e.id === "oldman_slow"
      );
    } else if (beat === 1) {
      // Phase B: Human Rescue Dilemma (or Dream-Drift flips a normal sprinter into a mid-sprint mutant!)
      const mutateChance = clamp(0.18 + nightmareDrift * 0.34, 0.18, 0.65);
      if (Math.random() < mutateChance) {
        pool = ENCOUNTERS.filter((e) => e.id === "mutant_sprinter" || e.id === "vid_chase_woman");
      } else {
        pool = ENCOUNTERS.filter((e) =>
          e.id === "vid_chase_woman" ||
          e.id === "vid_injured_man" ||
          e.id === "side_door_step" ||
          e.id === "normal_sprinter"
        );
      }
    } else {
      // Phase C: High Dread / Impostor / Monster Sprint / Blackout Flicker
      pool = ENCOUNTERS.filter((e) =>
        e.id === "vid_impostor_smile" ||
        e.id === "vid_monster_sprint" ||
        e.id === "mutant_sprinter" ||
        e.id === "impostor_guard" ||
        e.id === "white_ghost"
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
    btnLever.classList.remove("alert");
    shaftVeil.classList.add("active");
    updateCloseGlow();
    updateRescueLeds();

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

    // Dream-Drift dynamically stretches slow walkers under high dread
    if (currentEncounter.kind === "slow_walker") {
      const dreadFactor = clamp(-state.mood + (state.run - 1) * 0.15, 0, 1);
      currentEncounter.durationMs = Math.round(9000 + dreadFactor * 2600);
    }

    applySceneMedia(currentEncounter);
    const nextLabel = computeNextDisplayFloor(state.displayFloor);
    state.displayFloor = nextLabel;
    startFloorJumpSequence(nextLabel);
    updateElevatorSkin();
    saveState();

    if (state.run >= 2 && Math.random() < 0.22) {
      setTimeout(() => { if (phase === "descending") triggerFlashback(); }, 950);
    }

    const rideMs = 2050 + Math.random() * 650;
    setTimeout(() => {
      if (phase !== "descending") return;
      arriveAtFloor();
    }, rideMs);
  }

  function arriveAtFloor() {
    if (floorJumpTimer) { clearInterval(floorJumpTimer); floorJumpTimer = null; }
    ledArrow.textContent = "▼";
    ledFloor.textContent = state.displayFloor;
    window.YomiAudio.setMotor(false);
    shaftVeil.classList.remove("active");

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
    }, 520);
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

    // Rescued humans stabilize the elevator door mechanism (less panic jamming!)
    let mode = currentEncounter.closeMode || "normal";
    const jamRelief = Math.min(4, (state.rescued || 0) * 2);
    if (state.curse > 0 && mode === "normal" && Math.random() < 0.45) mode = "delayed";
    currentEncounter._effectiveMode = mode;
    tapsNeeded = mode === "jammed" ? Math.max(4, (currentEncounter.tapsRequired || 10) - jamRelief) : 1;

    powerDown = Boolean(currentEncounter.needsPowerReset);
    if (powerDown) {
      btnLever.classList.add("alert");
      flickerLayer.style.opacity = "0.52";
      window.YomiAudio.playFlickerSnap();
    } else {
      btnLever.classList.remove("alert");
      flickerLayer.style.opacity = "0";
    }

    // Sync scene video start precisely with door opening!
    if (currentEncounter.video) {
      try {
        sceneVideo.currentTime = 0;
        const p = sceneVideo.play();
        if (p && p.catch) p.catch(() => {});
      } catch (_) {}
    }

    updateElevatorSkin();
    window.YomiAudio.setAmbience(currentEncounter.ambience || "dread");
    window.YomiAudio.setThreatStatic(currentEncounter.threatStatic || 0);
    if (currentEncounter.kind !== "memory_eraser") {
      window.YomiAudio.playDoorSlide(false);
    }
    doorTarget = 1;

    setTimeout(() => {
      if (phase !== "opening") return;
      phase = "encounter";
      updateCloseGlow();

      if (currentEncounter.soothingContrastChance && Math.random() < currentEncounter.soothingContrastChance) {
        window.YomiAudio.playSoothingContrast();
      } else if (currentEncounter.tensionFakeoutChance && Math.random() < currentEncounter.tensionFakeoutChance) {
        window.YomiAudio.playTensionFakeout();
      } else if (currentEncounter.kind === "monster_sprint") {
        // Tension & Release: sudden dead silence right before the sprint shock!
        window.YomiAudio.setThreatStatic(0);
        window.YomiAudio.deadSilence(1100);
        setTimeout(() => {
          if (phase === "encounter") {
            window.YomiAudio.playSprintSteps(1.15, 0);
            window.YomiAudio.setHeartbeat(128);
          }
        }, 1150);
      } else if (currentEncounter.kind === "chase_rescue" || currentEncounter.kind === "normal_sprinter" || currentEncounter.kind === "mutant_sprinter") {
        window.YomiAudio.playSprintSteps(0.88, 0);
        window.YomiAudio.setHeartbeat(100);
      } else if (currentEncounter.kind === "threat_flicker") {
        window.YomiAudio.setHeartbeat(94);
      } else if (currentEncounter.kind === "memory_eraser") {
        window.YomiAudio.deadSilence(4500);
      }
    }, 540);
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
  }

  function triggerGreyMemoryFlash() {
    whiteFlash.classList.add("bang");
    if (Array.isArray(state.visits) && state.visits.length > 2) {
      state.visits = state.visits.slice(-2);
    }
    saveState();
    drawFloorMap();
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
    window.YomiAudio.setHeartbeat(0);
    window.YomiAudio.setThreatStatic(0);
    window.YomiAudio.playDoorSlide(true);

    const enc = currentEncounter;
    let outcome = "closed";

    if (enc.kind === "chase_rescue") {
      calmStreak = 0;
      if (closedByPlayer) {
        if (humanBoarded) {
          // RESCUED woman + slammed door just before pale pursuer!
          outcome = "rescued";
          applyDelta(enc.deltaRescue);
          setTimeout(() => {
            window.YomiAudio.playGlassSlam();
            triggerCabinJolt();
            triggerGlassImpact("hit");
          }, 340);
        } else {
          // Locked woman out too early -> she knocks desperately on the glass!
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
        // Locked real human out too early -> knocking on glass + nightmare drift!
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
        // Human safely boarded past you into cabin!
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
        state.curse = Math.min(3, state.curse + 1);
        showPresencePass();
        applyDelta(enc.deltaAllow);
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
    }, 1250);
  }

  // 100% Endless — NO Game Over! Seamless transition into next mutated run
  function triggerCaught() {
    if (phase !== "encounter") return;
    // Rescued passenger 1-hit shield!
    if (state.protection > 0) {
      state.protection -= 1;
      window.YomiAudio.playGlassSlam();
      triggerCabinJolt();
      triggerGlassImpact("hit");
      flickerLayer.style.opacity = "0.88";
      setTimeout(() => { flickerLayer.style.opacity = "0"; }, 180);
      closeDoorsAndResolve(true);
      return;
    }

    phase = "blackout_end";
    window.YomiAudio.setHeartbeat(0);
    window.YomiAudio.setThreatStatic(0);
    window.YomiAudio.playThud();
    window.YomiAudio.stopAmbience();
    flickerLayer.style.opacity = "1";
    shaderBlackout = 1;
    lastOutcome = "caught";
    recordVisit(currentEncounter, "caught");

    state.run += 1;
    state.floor = 0;
    state.curse = 0;
    state.surreal = clamp(state.surreal + 0.14, -1, 1);
    state.mood = clamp(state.mood - 0.12, -1, 1);
    saveState();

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
      }, 2400);
    }, 760);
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

  function pressFeedback(el, ms = 110) {
    el.classList.add("pressed");
    setTimeout(() => el.classList.remove("pressed"), ms);
  }

  function handleClosePress() {
    if (dragMoved > 12) return;
    window.YomiAudio.ensure();
    pressFeedback(btnClose, 95);
    if (phase !== "encounter") {
      window.YomiAudio.playButtonClick();
      return;
    }
    if (powerDown) {
      window.YomiAudio.playButtonClick();
      btnLever.classList.add("alert");
      return;
    }

    const mode = currentEncounter._effectiveMode || "normal";
    if (mode === "jammed") {
      tapsDone += 1;
      window.YomiAudio.playButtonClick();
      doorTarget = Math.max(0.18, 1 - (tapsDone / tapsNeeded) * 0.78);
      if (tapsDone >= tapsNeeded) {
        closeDoorsAndResolve(true);
      }
    } else if (mode === "delayed") {
      window.YomiAudio.playButtonClick();
      if (!delayPending) {
        delayPending = true;
        setTimeout(() => {
          if (phase === "encounter") closeDoorsAndResolve(true);
        }, 780);
      }
    } else {
      window.YomiAudio.playButtonClick();
      closeDoorsAndResolve(true);
    }
  }

  btnClose.addEventListener("click", (e) => { e.stopPropagation(); handleClosePress(); });
  floorBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (dragMoved > 12) return;
      window.YomiAudio.ensure();
      pressFeedback(btn, 180);
      window.YomiAudio.playButtonClick();
      if (phase === "encounter") {
        // Subtle floor button distraction increases surreal tension slightly
        state.surreal = clamp(state.surreal + 0.015, -1, 1);
      }
    });
  });

  btnLever.addEventListener("click", (e) => {
    e.stopPropagation();
    if (dragMoved > 12) return;
    window.YomiAudio.ensure();
    window.YomiAudio.playLeverClank();
    triggerCabinJolt();
    if (powerDown) {
      powerDown = false;
      btnLever.classList.remove("alert");
      flickerLayer.style.opacity = "0";
      shaderBlackout = 0;
      updateCloseGlow();
    }
  });

  btnMirror.addEventListener("click", (e) => {
    e.stopPropagation();
    if (dragMoved > 12) return;
    window.YomiAudio.ensure();
    showMirrorAnomaly(true);
  });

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

  function onDragStart(clientX) {
    if (phase === "title" || phase === "blackout_end") return;
    dragging = true;
    dragStartX = clientX;
    dragLastX = clientX;
    dragMoved = 0;
    dragLastTs = performance.now();
    yawVel = 0;
  }

  function onDragMove(clientX) {
    if (!dragging) return;
    const now = performance.now();
    const dx = clientX - dragLastX;
    const dt = Math.max(8, now - dragLastTs);
    dragMoved += Math.abs(dx);
    dragLastX = clientX;
    dragLastTs = now;

    const w = stage.clientWidth || window.innerWidth || 412;
    const degDelta = (-dx / w) * 142;
    yaw = clamp(yaw + degDelta, -92, 92);
    yawTarget = yaw;
    yawVel = (degDelta / dt) * 1000;
    if (yaw < -18) drawFloorMap();
  }

  function onDragEnd() {
    if (!dragging) return;
    dragging = false;
    const projected = yaw + clamp(yawVel * 0.14, -36, 36);
    if (projected < -34) {
      yawTarget = -90;
      drawFloorMap();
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

  stage.addEventListener("pointerdown", (e) => onDragStart(e.clientX));
  window.addEventListener("pointermove", (e) => onDragMove(e.clientX));
  window.addEventListener("pointerup", () => onDragEnd());
  window.addEventListener("pointercancel", () => onDragEnd());

  // Autoplay disturbing Japanese horror intro soundtrack immediately on load (works out-of-the-box on Android WebView!)
  window.addEventListener("load", () => {
    window.YomiAudio.startIntroTrack();
  });

  // Tap-to-Start: visceral metallic sub-bass boom + cold neon flash + subtle zoom-in + seamless crossfade into 3D cabin!
  function startFromTitle() {
    if (phase !== "title") return;
    phase = "entering";
    window.YomiAudio.ensure();
    window.YomiAudio.playStartImpact();
    syncCabinGeometry();
    updateRescueLeds();
    titleScreen.classList.add("entering");
    // Brief cold neon pulse on the cabin right as title dissolves into it
    flickerLayer.style.opacity = "0.42";
    setTimeout(() => { flickerLayer.style.opacity = "0"; }, 140);
    setTimeout(() => {
      titleScreen.classList.add("hidden");
      titleScreen.classList.remove("entering");
      try { titleVideo.pause(); } catch (_) {}
      beginDescent();
    }, 880);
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
  }

  function tick(ts) {
    const dt = Math.min(0.05, (ts - (lastFrameTs || ts)) / 1000);
    lastFrameTs = ts;

    // 1) Continuous 3D head-turning with inertia
    if (!dragging) {
      const diff = yawTarget - yaw;
      yaw += diff * Math.min(1, dt * 11.5);
      if (Math.abs(diff) < 0.08) yaw = yawTarget;
    }

    const breathY = Math.sin(ts * 0.0017) * 2.2 + (phase === "descending" ? Math.sin(ts * 0.026) * 1.6 : 0);
    const breathPitch = Math.sin(ts * 0.0013) * 0.42;
    stage.style.setProperty("--yaw", yaw.toFixed(2) + "deg");
    stage.style.setProperty("--pitch", breathPitch.toFixed(2) + "deg");
    stage.style.setProperty("--breath-y", breathY.toFixed(2) + "px");

    // Feed real-time head-turn + breathing into the Hugging Face Depth-Anything-V2-Small WebGL 2.5D shader!
    if (window.YomiDepth) {
      const px = clamp(-yaw / 52, -1.2, 1.2) + Math.sin(ts * 0.0011) * 0.14;
      const py = Math.cos(ts * 0.00085) * 0.10 + (breathY / 28);
      window.YomiDepth.setMotion(px, py);
    }

    // Mirror staring (> 3.8s on right wall) -> rare surreal 480p dream clip!
    if (phase !== "title" && phase !== "entering" && yaw > 68 && !dreamClipPlaying) {
      mirrorStareMs += dt * 1000;
      if (mirrorStareMs > 1800 && !mirrorAnomalyActive && Math.random() < 0.02) {
        showMirrorAnomaly(false);
      }
      if (mirrorStareMs > 3800) {
        mirrorStareMs = 0;
        hideMirrorAnomaly();
        triggerDreamClip(0);
      }
    } else {
      mirrorStareMs = 0;
      if (yaw < 22 && mirrorAnomalyActive) hideMirrorAnomaly();
    }

    // 2) Doors animation (heavy mechanical feel)
    const doorSpeed = phase === "closing" ? 3.1 : 2.2;
    if (Math.abs(doorTarget - doorOpenAmount) > 0.002) {
      const dir = Math.sign(doorTarget - doorOpenAmount);
      doorOpenAmount = clamp(doorOpenAmount + dir * doorSpeed * dt, 0, 1);
      if (dir > 0 && doorOpenAmount > doorTarget) doorOpenAmount = doorTarget;
      if (dir < 0 && doorOpenAmount < doorTarget) doorOpenAmount = doorTarget;
      applyDoorPositions();
    }

    // 3) Encounter progression & gameplay events
    if (phase === "encounter" && currentEncounter && !dreamClipPlaying) {
      const lookAwayMult = lookingAway() ? 1.85 : 1.0;
      const step = (dt * 1000 * lookAwayMult) / currentEncounter.durationMs;
      encounterProgress = clamp(encounterProgress + step, 0, 1);

      // A) Human Boarding PAST Pete into the cabin behind him!
      if (isHumanRescueKind(currentEncounter.kind)) {
        const rescueAt = currentEncounter.rescueAt || 0.50;
        if (!humanBoarded && encounterProgress >= rescueAt) {
          humanBoarded = true;
          state.rescued = (state.rescued || 0) + 1;
          state.protection = Math.min(2, (state.protection || 0) + 1);
          updateRescueLeds();
          triggerPassByVisual(currentEncounter.passSide || -1);
          updateCloseGlow();
        }
        // In chase_rescue: immediately after woman boards, pale pursuer sprints forward!
        if (currentEncounter.kind === "chase_rescue" && humanBoarded && !chaseSprintFired && encounterProgress >= rescueAt + 0.05) {
          chaseSprintFired = true;
          window.YomiAudio.playSprintSteps(1.25, 0);
          window.YomiAudio.setHeartbeat(134);
          window.YomiAudio.setThreatStatic(0.95);
        }
      }

      // B) Mid-Sprint Mutating Sprinter! Starts like a normal runner, then mutates mid-sprint!
      if (currentEncounter.kind === "mutant_sprinter" && !mutantFlipped && encounterProgress >= (currentEncounter.mutateAt || 0.44)) {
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

      // C) Blackout flicker with silent advance on threat_flicker
      if (currentEncounter.kind === "threat_flicker" && encounterProgress > 0.42 && lastFlickerStep < 1) {
        lastFlickerStep = 1;
        window.YomiAudio.playFlickerSnap();
        flickerLayer.style.opacity = "0.96";
        shaderBlackout = 0.96;
        setTimeout(() => {
          flickerLayer.style.opacity = powerDown ? "0.52" : "0";
          shaderBlackout = powerDown ? 0.35 : 0;
          window.YomiAudio.playWhisperGlass();
        }, 180);
      }

      // Random eerie cold neon flicker during dread
      if (!powerDown && !shaderBlackout && Math.random() < (state.curse > 0 ? 0.026 : 0.007)) {
        flickerLayer.style.opacity = "0.34";
        shaderBlackout = 0.32;
        setTimeout(() => {
          if (!powerDown && phase === "encounter") {
            flickerLayer.style.opacity = "0";
            shaderBlackout = 0;
          }
        }, 65);
      }

      // Depth-aware zoom + side-door step-out lateral drift
      let baseZoom = 1.03 + encounterProgress * (
        currentEncounter.kind === "monster_sprint" ||
        currentEncounter.kind === "mutant_sprinter" ||
        (currentEncounter.kind === "chase_rescue" && humanBoarded)
          ? 0.18
          : 0.08
      ) + passZoomBoost;
      let sideDrift = passShiftX;
      if (currentEncounter.kind === "side_door_step") {
        // Steps laterally out from right corridor side door toward center!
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

      // Fallback CSS transform for sceneImg / sceneVideo when WebGL isn't active
      const swayX = Math.sin(ts * 0.0011) * 3.0;
      const swayY = Math.cos(ts * 0.00085) * 2.0;
      sceneImg.style.transform = "translate(" + swayX.toFixed(1) + "px, " + swayY.toFixed(1) + "px) scale(" + baseZoom.toFixed(3) + ")";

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
    } else if (phase === "descending") {
      if (window.YomiDepth) {
        window.YomiDepth.setEffect({ zoom: 1.02, shiftX: 0, blackout: 0.15, mutate: 0, strength: 0.04 });
      }
    }

    requestAnimationFrame(tick);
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
    const c = mapCanvas.getContext("2d");
    c.clearRect(0, 0, W, H);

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
    const COL_DIM = "rgba(130, 144, 142, 0.16)";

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
  elevatorFrame.addEventListener("load", () => { if (!mapDrawnOnce) drawFloorMap(); });


  // Debug/QA Hooks for automated mobile portrait verification
  window.__yomiDebug = {
    getState: () => ({
      phase,
      yaw,
      yawTarget,
      doorOpenAmount,
      encounterProgress,
      humanBoarded,
      mutantFlipped,
      lastOutcome,
      mirrorAnomalyActive,
      skin: stage.getAttribute("data-skin"),
      webglDepth: window.YomiDepth ? window.YomiDepth.isActive() : false,
      depthLoaded: window.YomiDepth ? window.YomiDepth.hasDepthMap() : false,
      videoSrc: sceneVideo.getAttribute("src") || sceneVideo.currentSrc || "",
      videoReady: sceneVideo.readyState,
      videoPaused: sceneVideo.paused,
      litRescueLeds: rescueLeds.filter((l) => l.classList.contains("lit")).length,
      state,
    }),
    setYaw: (deg) => {
      yaw = clamp(deg, -92, 92);
      yawTarget = yaw;
      stage.style.setProperty("--yaw", yaw.toFixed(2) + "deg");
      if (yaw < -20) drawFloorMap();
    },
    showMirrorAnomaly: () => showMirrorAnomaly(true),
    forceEncounter: (id, openAmt = 1, displayLbl = null) => {
      const enc = ENCOUNTERS.find((e) => e.id === id);
      if (!enc) return false;
      titleScreen.classList.add("hidden");
      dreamScreen.classList.add("hidden");
      shaftVeil.classList.remove("active");
      currentEncounter = Object.assign({}, enc);
      currentEncounter._effectiveMode = enc.closeMode || "normal";
      tapsNeeded = currentEncounter._effectiveMode === "jammed" ? 2 : 1;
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
      return true;
    },
    advanceProgress: (p) => {
      encounterProgress = clamp(p, 0, 0.98);
      if (currentEncounter && isHumanRescueKind(currentEncounter.kind) && !humanBoarded && encounterProgress >= (currentEncounter.rescueAt || 0.5)) {
        humanBoarded = true;
        state.rescued = (state.rescued || 0) + 1;
        state.protection = Math.min(2, (state.protection || 0) + 1);
        updateRescueLeds();
        triggerPassByVisual(currentEncounter.passSide || -1);
        updateCloseGlow();
      }
      if (currentEncounter && currentEncounter.kind === "mutant_sprinter" && !mutantFlipped && encounterProgress >= (currentEncounter.mutateAt || 0.44)) {
        mutantFlipped = true;
        shaderMutate = 0.88;
        updateCloseGlow();
      }
    },
    closeNow: () => closeDoorsAndResolve(true),
    triggerEndlessTransition: () => {
      state.protection = 0;
      triggerCaught();
    },
  };

  syncCabinGeometry();
  updateRescueLeds();
  applyDoorPositions();
  requestAnimationFrame(tick);
})();
