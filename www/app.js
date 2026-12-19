(() => {
  const STORAGE_KEY = "yomi_v04_state";

  const stage = document.getElementById("stage");
  const titleScreen = document.getElementById("title-screen");
  const titleVideo = document.getElementById("title-video");
  const dreamScreen = document.getElementById("dream-screen");
  const dreamRunEl = document.getElementById("dream-run");
  const dreamCodeEl = document.getElementById("dream-code");
  const dreamCanvas = document.getElementById("dream-canvas");

  const sceneImg = document.getElementById("scene-img");
  const corridorTint = document.getElementById("corridor-tint");
  const shaftVeil = document.getElementById("shaft-veil");
  const cabinPresence = document.getElementById("cabin-presence");
  const doorLeft = document.getElementById("door-left");
  const doorRight = document.getElementById("door-right");
  const elevatorFrame = document.getElementById("elevator-frame");
  const ledPanel = document.getElementById("led-panel");
  const ledFloor = document.getElementById("led-floor");
  const ledArrow = document.getElementById("led-arrow");

  const mirrorAnomaly = document.getElementById("mirror-anomaly");
  const mirrorAnomalyImg = document.getElementById("mirror-anomaly-img");
  const peripheralShadow = document.getElementById("peripheral-shadow");
  const flashbackLayer = document.getElementById("flashback-layer");
  const flashbackImg = document.getElementById("flashback-img");
  const dreamClipLayer = document.getElementById("dream-clip-layer");
  const dreamClipVideo = document.getElementById("dream-clip-video");
  const whiteFlash = document.getElementById("white-flash");
  const flickerLayer = document.getElementById("flicker-layer");

  const btnClose = document.getElementById("btn-panel-close");
  const closeGlow = document.getElementById("panel-close-glow");
  const floorBtns = Array.from(document.querySelectorAll(".panel-floor"));
  const mapCanvas = document.getElementById("map-canvas");
  const btnLever = document.getElementById("btn-lever");
  const btnMirror = document.getElementById("btn-mirror");

  // 13 Begegnungen inkl. seltener lautloser grauer Gedächtnis-Gestalt
  const ENCOUNTERS = [
    {
      id: "chase_woman",
      kind: "chase",
      image: "assets/scene_chase_woman.png",
      ambience: "horror",
      durationMs: 8200,
      rescueAt: 0.50,
      closeMode: "jammed",
      tapsRequired: 10,
      deltaRescue: { surreal: 0.04, mood: 0.18, liminal: -0.04 },
      deltaEarly: { surreal: 0.14, mood: -0.24, liminal: 0.08 },
    },
    {
      id: "oldman_slow",
      kind: "helpful",
      image: "assets/scene_oldman_slow.png",
      ambience: "horror",
      durationMs: 9600,
      closeMode: "normal",
      deltaAllow: { surreal: -0.06, mood: 0.26, liminal: -0.04 },
      deltaDeny: { surreal: 0.12, mood: -0.20, liminal: 0.08 },
    },
    {
      id: "impostor_guard",
      kind: "tricky",
      image: "assets/scene_impostor_guard.png",
      ambience: "horror",
      durationMs: 7000,
      closeMode: "delayed",
      whisperWindow: true,
      soothingContrastChance: 0.55,
      deltaAllow: { surreal: 0.30, mood: -0.34, liminal: 0.12 },
      deltaDeny: { surreal: 0.06, mood: 0.08, liminal: 0.04 },
    },
    {
      id: "wheelchair_empty",
      kind: "liminal",
      image: "assets/scene_wheelchair_empty.png",
      ambience: "liminal",
      durationMs: 7600,
      closeMode: "normal",
      tensionFakeoutChance: 0.60,
      deltaAllow: { surreal: 0.20, mood: -0.06, liminal: 0.30 },
      deltaDeny: { surreal: 0.06, mood: -0.04, liminal: 0.14 },
    },
    {
      id: "worker_duo",
      kind: "chase",
      image: "assets/scene_worker_duo.png",
      ambience: "horror",
      durationMs: 8600,
      rescueAt: 0.54,
      closeMode: "jammed",
      tapsRequired: 11,
      deltaRescue: { surreal: -0.02, mood: 0.22, liminal: -0.05 },
      deltaEarly: { surreal: 0.14, mood: -0.22, liminal: 0.06 },
    },
    {
      id: "white_ghost",
      kind: "threat_flicker",
      image: "assets/scene_white_ghost.png",
      imageNear: "assets/scene_white_ghost.png",
      ambience: "horror",
      durationMs: 8200,
      closeMode: "jammed",
      tapsRequired: 12,
      needsPowerReset: false,
      whisperWindow: true,
      soothingContrastChance: 0.45,
      deltaDeny: { surreal: 0.22, mood: -0.14, liminal: 0.14 },
    },
    {
      id: "grey_figure",
      kind: "memory_eraser",
      image: "assets/scene_grey_figure.png",
      ambience: "silence",
      durationMs: 7200,
      closeMode: "delayed",
      rare: true,
      deltaAllow: { surreal: 0.36, mood: -0.05, liminal: 0.35 },
      deltaDeny: { surreal: 0.14, mood: -0.08, liminal: 0.12 },
    },
    {
      id: "guard",
      kind: "helpful",
      image: "assets/scene_guard.png",
      ambience: "horror",
      durationMs: 7400,
      closeMode: "normal",
      deltaAllow: { surreal: -0.08, mood: 0.20, liminal: -0.05 },
      deltaDeny: { surreal: 0.10, mood: -0.14, liminal: 0.06 },
    },
    {
      id: "tricky",
      kind: "tricky",
      image: "assets/scene_tricky.png",
      ambience: "horror",
      durationMs: 7200,
      closeMode: "delayed",
      soothingContrastChance: 0.5,
      deltaAllow: { surreal: 0.24, mood: -0.26, liminal: 0.10 },
      deltaDeny: { surreal: 0.05, mood: 0.06, liminal: 0.04 },
    },
    {
      id: "liminal_hall",
      kind: "liminal",
      image: "assets/scene_liminal.png",
      ambience: "liminal",
      durationMs: 8400,
      closeMode: "normal",
      tensionFakeoutChance: 0.45,
      deltaAllow: { surreal: 0.22, mood: 0.0, liminal: 0.34 },
      deltaDeny: { surreal: 0.08, mood: -0.06, liminal: 0.18 },
    },
    {
      id: "threat_flicker",
      kind: "threat_flicker",
      image: "assets/scene_threat_far.png",
      imageNear: "assets/scene_threat_near.png",
      ambience: "horror",
      durationMs: 8800,
      closeMode: "jammed",
      tapsRequired: 12,
      needsPowerReset: true,
      whisperWindow: true,
      deltaDeny: { surreal: 0.16, mood: -0.12, liminal: 0.06 },
    },
    {
      id: "threat_sprint",
      kind: "threat_sprint",
      image: "assets/scene_threat_far.png",
      imageNear: "assets/scene_threat_near.png",
      ambience: "horror",
      durationMs: 6800,
      closeMode: "jammed",
      tapsRequired: 14,
      needsPowerReset: false,
      whisperWindow: true,
      deltaDeny: { surreal: 0.18, mood: -0.14, liminal: 0.08 },
    },
    {
      id: "pleasant_lantern",
      kind: "pleasant",
      image: "assets/scene_pleasant.png",
      ambience: "pleasant",
      durationMs: 8000,
      closeMode: "normal",
      deltaAllow: { surreal: 0.10, mood: 0.34, liminal: 0.08 },
      deltaDeny: { surreal: 0.06, mood: -0.10, liminal: 0.06 },
    },
  ];

  const SKINS = ["normal", "kanji", "crimson", "surreal"];
  const DREAM_CLIPS = ["assets/video/dream_flash_1.mp4", "assets/video/dream_flash_2.mp4"];
  const MIRROR_IMAGES = ["assets/scene_grey_figure.png", "assets/scene_white_ghost.png", "assets/scene_impostor_guard.png"];

  let state = loadState();
  let phase = "title";
  let currentEncounter = null;
  let doorOpenAmount = 0;
  let doorTarget = 0;
  let encounterProgress = 0;
  let chaseHumanSaved = false;
  let chaseSprintFired = false;
  let tapsDone = 0;
  let tapsNeeded = 1;
  let powerDown = false;
  let delayPending = false;
  let lastFrameTs = 0;
  let lastFlickerStep = 0;
  let lastPressTs = 0;
  let floorJumpTimer = null;
  let calmStreak = 0;
  let dreamClipPlaying = false;

  // ---------- 3D-Kopf-Drehen (stufenloses Yaw + Trägheit + weiches Einrasten) ----------
  let yaw = 0;        // -90 (links U-Bahn-Karte) .. 0 (vorne Türen) .. +90 (rechts Spiegel/Hebel)
  let yawTarget = 0;
  let yawVel = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragLastX = 0;
  let dragLastTs = 0;
  let dragMoved = 0;
  let mirrorStareMs = 0;
  let mirrorAnomalyActive = false;
  let mirrorTriggeredThisTurn = false;
  let mapDrawnOnce = false;

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function defaultState() {
    return {
      run: 1,
      floor: 0,
      displayFloor: 1,
      skinIdx: 0,
      soundBank: 0,
      surreal: -0.18,
      mood: 0.0,
      liminal: 0.12,
      protection: 0,
      curse: 0,
      rescued: 0,
      panicCount: 0,
      greyUnlocked: false,
      lastId: null,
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

  window.saveGame = () => saveState();
  window.goBack = () => {
    if (Math.abs(yawTarget) > 10) {
      yawTarget = 0;
      return true;
    }
    return false;
  };

  function lookingAway() {
    return Math.abs(yaw) > 36;
  }

  // Exakte 3D-Kabinen-Geometrie berechnen: enge Ego-Perspektive auf Augenhöhe wie auf Petes Screenshot!
  function syncCabinGeometry() {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    // Wandbreite 1.24x Viewport-Breite, Wandhöhe 1.15x -> schneidet Decke & Boden sauber weg,
    // LED-Panel sitzt oben, Metall-Bedienfeld rechts füllt den Rand exakt wie im Referenzbild!
    const wallW = Math.round(r.width * 1.24);
    const wallH = Math.round(r.height * 1.15);
    const wallR = Math.round(wallW / 2);
    // Perspective = wallR -> bei yaw=0° exakt 1:1 Projektion der 1.24x Ego-Wand!
    const camP = wallR;

    stage.style.setProperty("--wall-w", wallW + "px");
    stage.style.setProperty("--wall-h", wallH + "px");
    stage.style.setProperty("--wall-r", wallR + "px");
    stage.style.setProperty("--cam-p", camP + "px");
    drawFloorMap();
  }

  // ---------- 4-Häute-Zyklus ----------
  function computeSkin() {
    // Wechselt über Fahrten & extreme Traumzustände: normal -> kanji -> crimson -> surreal
    if (state.liminal > 0.68) return "surreal";
    if (state.curse >= 2 || state.mood < -0.52) return "crimson";
    const cycleIdx = ((state.run - 1) + Math.floor(state.floor / 5)) % 4;
    return SKINS[cycleIdx];
  }

  function updateElevatorSkin() {
    const skin = computeSkin();
    stage.setAttribute("data-skin", skin);

    let src = "assets/elevator_frame.png";
    if (skin === "kanji") src = "assets/elevator_skin_kanji.png";
    else if (skin === "crimson") src = "assets/elevator_skin_crimson.png";
    else if (skin === "surreal") src = "assets/elevator_mut_surreal.png";
    else if (state.floor >= 3 || state.surreal > 0.25) src = "assets/elevator_mut_damp.png";

    if (!elevatorFrame.src.endsWith(src)) elevatorFrame.src = src;

    ledPanel.classList.remove("liminal", "pleasant", "off");
    if (powerDown) {
      ledPanel.classList.add("off");
    } else if (currentEncounter && currentEncounter.kind === "pleasant") {
      ledPanel.classList.add("pleasant");
    } else if (skin === "surreal" || state.liminal > 0.55 || (currentEncounter && currentEncounter.kind === "liminal")) {
      ledPanel.classList.add("liminal");
    }

    const depth = clamp((state.floor / 14) + Math.max(0, state.surreal) * 0.4 + state.liminal * 0.25, 0, 1);
    window.YomiAudio.setDepth(depth);
  }

  function updateCloseGlow() {
    closeGlow.className = "panel-glow";
    if (phase !== "encounter" || powerDown) {
      closeGlow.classList.add("locked");
      return;
    }
    const mode = currentEncounter ? currentEncounter._effectiveMode : "normal";
    if (currentEncounter && currentEncounter.kind === "chase" && chaseHumanSaved) {
      closeGlow.classList.add("jammed");
    } else if (currentEncounter && currentEncounter.kind === "chase") {
      closeGlow.classList.add("chase-ready");
    } else if (mode === "jammed") {
      closeGlow.classList.add("jammed");
    } else if (mode === "delayed" || delayPending) {
      closeGlow.classList.add("delayed");
    }
  }

  function showPresencePass() {
    cabinPresence.classList.add("show");
    setTimeout(() => cabinPresence.classList.remove("show"), 900);
  }

  // ---------- Zufällige Etagen-Sprünge während der Fahrt (B1 -> B2 -> B5 -> B4 -> B13 -> B? -> B44) ----------
  function computeNextDisplayFloor(prev) {
    const r = Math.random();
    if (state.floor <= 1 && state.run === 1) return "B1";
    if (r < 0.14 && (state.surreal > 0.15 || state.floor >= 4)) {
      const weird = ["B?", "B44", "B00", "B--", "B13"];
      return weird[Math.floor(Math.random() * weird.length)];
    }
    const curNum = parseInt(String(prev).replace(/\D/g, ""), 10) || state.floor;
    if (r < 0.30 && curNum > 2) {
      // Verwirrender Rückwärts-Sprung (z.B. B5 -> B4)
      return "B" + Math.max(1, curNum - (Math.random() < 0.7 ? 1 : 2));
    }
    if (r < 0.68) {
      // Etagen-Sprung nach unten (+2 bis +8)
      const jump = 2 + Math.floor(Math.random() * 7);
      return "B" + (curNum + jump);
    }
    return "B" + (curNum + 1);
  }

  function startFloorJumpSequence(finalLabel) {
    if (floorJumpTimer) clearInterval(floorJumpTimer);
    let ticks = 0;
    const seq = [
      () => "B" + (Math.max(1, state.floor) + Math.floor(Math.random() * 3)),
      () => "B" + (Math.max(2, state.floor + 4)),
      () => Math.random() < 0.45 ? "B" + Math.max(1, state.floor + 2) : "B?",
      () => finalLabel,
    ];
    floorJumpTimer = setInterval(() => {
      if (phase !== "descending") {
        clearInterval(floorJumpTimer);
        floorJumpTimer = null;
        return;
      }
      const fn = seq[Math.min(ticks, seq.length - 1)];
      const lbl = fn();
      ledArrow.textContent = lbl === "B?" || Math.random() < 0.15 ? "▲" : "▼";
      ledFloor.textContent = lbl;
      ticks += 1;
      if (ticks >= seq.length) {
        clearInterval(floorJumpTimer);
        floorJumpTimer = null;
        ledArrow.textContent = "▼";
      }
    }, 460);
  }

  // ---------- Farbig verfremdete Rückblende (Flashback früherer Fahrten) ----------
  function triggerFlashback() {
    if (!state.visits || state.visits.length < 2) return;
    const old = state.visits[Math.floor(Math.random() * state.visits.length)];
    const enc = ENCOUNTERS.find((e) => e.id === old.id);
    if (!enc) return;
    flashbackImg.src = enc.image;
    flashbackLayer.classList.remove("hidden");
    window.YomiAudio.playFlickerSnap();
    setTimeout(() => flashbackLayer.classList.add("hidden"), 420);
  }

  // ---------- Versteckte surreale 480p-Traum-Blitze ----------
  function triggerDreamClip(idx = null) {
    if (dreamClipPlaying || phase === "title") return;
    dreamClipPlaying = true;
    const src = DREAM_CLIPS[idx != null ? idx % DREAM_CLIPS.length : Math.floor(Math.random() * DREAM_CLIPS.length)];
    dreamClipVideo.src = src;
    dreamClipVideo.currentTime = 0;
    dreamClipLayer.classList.remove("hidden");
    window.YomiAudio.deadSilence(4200);
    dreamClipVideo.play().catch(() => {});
    const endClip = () => {
      dreamClipVideo.pause();
      dreamClipLayer.classList.add("hidden");
      dreamClipPlaying = false;
      state.surreal = clamp(state.surreal + 0.14, -1, 1);
      state.liminal = clamp(state.liminal + 0.16, 0, 1);
      saveState();
    };
    setTimeout(endClip, 4300);
  }

  // ---------- Begegnung wählen ----------
  function pickEncounter() {
    if (state.run === 1 && state.floor === 1) return ENCOUNTERS.find((e) => e.id === "chase_woman");
    if (state.run === 1 && state.floor === 2) return ENCOUNTERS.find((e) => e.id === "oldman_slow");
    if (state.run === 1 && state.floor === 3) return ENCOUNTERS.find((e) => e.id === "impostor_guard");
    if (state.run === 1 && state.floor === 4) return ENCOUNTERS.find((e) => e.id === "wheelchair_empty");
    if (state.run === 1 && state.floor === 5) return ENCOUNTERS.find((e) => e.id === "worker_duo");

    const pool = ENCOUNTERS.filter((e) => e.id !== state.lastId);
    const weights = pool.map((e) => {
      if (e.kind === "memory_eraser") {
        // Seltene lautlose graue Gestalt ab Etage 5 oder Fahrt 2+
        return (state.floor >= 5 || state.run >= 2) ? (state.greyUnlocked ? 0.55 : 0.35) : 0.0;
      }
      let w = 1.0;
      if (e.kind === "liminal") w += Math.max(0, state.liminal * 1.4);
      if (e.kind === "pleasant") w += state.mood > 0.12 ? 0.9 : 0.35;
      if (e.kind === "chase") w += 0.65;
      if (e.kind === "threat_flicker" || e.kind === "threat_sprint") w += state.mood < -0.15 ? 0.9 : 0.45;
      if (e.kind === "tricky") w += state.surreal > 0.15 ? 0.8 : 0.45;
      return w;
    });
    const sum = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * sum;
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) return pool[i];
    }
    return pool[0];
  }

  function applySceneMedia(enc, near = false) {
    const targetSrc = near && enc.imageNear ? enc.imageNear : enc.image;
    if (!sceneImg.src.endsWith(targetSrc)) sceneImg.src = targetSrc;

    if (enc.kind === "liminal") {
      corridorTint.style.background = "rgba(60, 120, 118, 0.25)";
      corridorTint.style.opacity = "0.65";
    } else if (enc.kind === "pleasant") {
      corridorTint.style.background = "rgba(180, 110, 55, 0.18)";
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
    btnLever.classList.remove("alert");
    shaftVeil.classList.add("active");
    updateCloseGlow();

    // Rotierende Klang-Bank pro 3 Etagen / neue Fahrt
    const nextBank = (state.run + Math.floor(state.floor / 3)) % 3;
    state.soundBank = nextBank;
    window.YomiAudio.setSoundBank(nextBank);
    window.YomiAudio.setMotor(true);
    window.YomiAudio.setHeartbeat(0);

    state.floor += 1;
    const nextEnc = pickEncounter();
    state.lastId = nextEnc.id;
    currentEncounter = Object.assign({}, nextEnc);

    applySceneMedia(currentEncounter, false);
    const nextLabel = computeNextDisplayFloor(state.displayFloor);
    state.displayFloor = nextLabel;
    startFloorJumpSequence(nextLabel);
    updateElevatorSkin();
    saveState();

    // Gelegentliche farbig verfremdete Rückblende früherer Fahrten
    if (state.run >= 2 && Math.random() < 0.22) {
      setTimeout(() => { if (phase === "descending") triggerFlashback(); }, 950);
    }

    const rideMs = 2150 + Math.random() * 750;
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
      const detune = -(state.floor * 4 + Math.max(0, state.surreal) * 40 + state.liminal * 30);
      window.YomiAudio.playBing(detune);
    }
    if (currentEncounter.whisperWindow) {
      setTimeout(() => window.YomiAudio.playWhisperGlass(), 240);
    }

    setTimeout(() => {
      if (phase !== "descending") return;
      openEncounter();
    }, 600);
  }

  function openEncounter() {
    phase = "opening";
    encounterProgress = 0;
    chaseHumanSaved = false;
    chaseSprintFired = false;
    tapsDone = 0;
    lastFlickerStep = 0;

    let mode = currentEncounter.closeMode || "normal";
    if (state.curse > 0 && mode === "normal" && Math.random() < 0.55) mode = "delayed";
    currentEncounter._effectiveMode = mode;
    tapsNeeded = mode === "jammed" ? (currentEncounter.tapsRequired || 12) : 1;
    if (state.protection > 0 && tapsNeeded > 6) tapsNeeded = Math.max(6, tapsNeeded - 3);

    powerDown = Boolean(currentEncounter.needsPowerReset);
    if (powerDown) {
      btnLever.classList.add("alert");
      flickerLayer.style.opacity = "0.52";
      window.YomiAudio.playFlickerSnap();
    } else {
      btnLever.classList.remove("alert");
      flickerLayer.style.opacity = "0";
    }

    updateElevatorSkin();
    window.YomiAudio.setAmbience(currentEncounter.ambience || "horror");
    if (currentEncounter.kind !== "memory_eraser") {
      window.YomiAudio.playDoorSlide(0.95, 1.0 - Math.max(0, state.surreal) * 0.12);
    }
    doorTarget = 1;

    setTimeout(() => {
      if (phase !== "opening") return;
      phase = "encounter";
      updateCloseGlow();

      // Psychologischer Sound-Kontrast:
      if (currentEncounter.soothingContrastChance && Math.random() < currentEncounter.soothingContrastChance) {
        window.YomiAudio.playSoothingContrast();
      } else if (currentEncounter.tensionFakeoutChance && Math.random() < currentEncounter.tensionFakeoutChance) {
        window.YomiAudio.playTensionFakeout();
      } else if (currentEncounter.kind === "threat_sprint") {
        window.YomiAudio.deadSilence(1450);
        setTimeout(() => {
          if (phase === "encounter") {
            window.YomiAudio.playSprintSteps(1.12);
            window.YomiAudio.setHeartbeat(124);
          }
        }, 1480);
      } else if (currentEncounter.kind === "threat_flicker") {
        window.YomiAudio.setHeartbeat(92);
      } else if (currentEncounter.kind === "chase") {
        window.YomiAudio.playSprintSteps(0.92);
        window.YomiAudio.setHeartbeat(98);
      } else if (currentEncounter.kind === "memory_eraser") {
        // Völlig lautlose Begegnung!
        window.YomiAudio.deadSilence(4500);
      }
    }, 640);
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
      label: state.displayFloor,
      id: enc.id,
      kind: enc.kind,
      outcome,
      surreal: Number(state.surreal.toFixed(2)),
      mood: Number(state.mood.toFixed(2)),
      liminal: Number(state.liminal.toFixed(2)),
    });
    if (state.visits.length > 60) state.visits.shift();
  }

  // Lautlose graue Gestalt: Blend-Blitz, löscht alte Spuren auf der U-Bahn-Karte & schaltet Traum-Clips frei!
  function triggerGreyMemoryFlash() {
    whiteFlash.style.opacity = "0.96";
    setTimeout(() => { whiteFlash.style.opacity = "0"; }, 360);
    if (Array.isArray(state.visits) && state.visits.length > 2) {
      state.visits = state.visits.slice(-2);
    }
    state.greyUnlocked = true;
    applyDelta(currentEncounter.deltaAllow);
    saveState();
    drawFloorMap();
    setTimeout(() => triggerDreamClip(1), 500);
  }

  function closeDoorsAndResolve(closedByPlayer) {
    if (phase !== "encounter") return;
    phase = "closing";
    delayPending = false;
    updateCloseGlow();
    window.YomiAudio.setHeartbeat(0);
    window.YomiAudio.playDoorSlide(0.8, 1.05);
    doorTarget = 0;

    const enc = currentEncounter;
    let outcome = "closed";

    if (enc.kind === "chase") {
      calmStreak = 0;
      if (closedByPlayer) {
        if (chaseHumanSaved) {
          outcome = "rescued";
          state.rescued += 1;
          state.protection = Math.min(2, state.protection + 1);
          applyDelta(enc.deltaRescue);
          window.YomiAudio.playThud();
        } else {
          outcome = "denied_early";
          applyDelta(enc.deltaEarly);
        }
      }
    } else if (closedByPlayer) {
      calmStreak = 0;
      outcome = "denied";
      applyDelta(enc.deltaDeny);
      if (enc.kind === "threat_flicker" || enc.kind === "threat_sprint") {
        window.YomiAudio.playThud();
      }
    } else {
      calmStreak += 1;
      outcome = "allowed";
      if (enc.kind === "memory_eraser") {
        triggerGreyMemoryFlash();
      } else if (enc.kind === "helpful") {
        state.rescued += 1;
        state.protection = Math.min(2, state.protection + 1);
        showPresencePass();
        applyDelta(enc.deltaAllow);
      } else if (enc.kind === "tricky") {
        state.curse = Math.min(3, state.curse + 1);
        showPresencePass();
        applyDelta(enc.deltaAllow);
      } else if (enc.kind === "liminal" || enc.kind === "pleasant") {
        applyDelta(enc.deltaAllow);
      }
      // Ruhiges Ausharren ohne Knopf-Druck (3x hintereinander) -> versteckter surrealer Traum-Blitz!
      if (calmStreak >= 3 && enc.kind !== "memory_eraser") {
        calmStreak = 0;
        setTimeout(() => triggerDreamClip(0), 400);
      }
    }

    recordVisit(enc, outcome);
    saveState();

    setTimeout(() => {
      if (phase !== "closing") return;
      flickerLayer.style.opacity = "0";
      beginDescent();
    }, 1050);
  }

  // Komplett endlos — KEIN Game Over! Nahtloser Übergang in die nächste mutierte Fahrt
  function triggerCaught() {
    if (phase !== "encounter") return;
    if (state.protection > 0) {
      state.protection -= 1;
      window.YomiAudio.playThud();
      flickerLayer.style.opacity = "0.9";
      setTimeout(() => { flickerLayer.style.opacity = "0"; }, 180);
      closeDoorsAndResolve(true);
      return;
    }

    phase = "blackout_end";
    window.YomiAudio.setHeartbeat(0);
    window.YomiAudio.playThud();
    window.YomiAudio.stopAmbience();
    flickerLayer.style.opacity = "1";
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
        doorOpenAmount = 0;
        doorTarget = 0;
        applyDoorPositions();
        beginDescent();
      }, 2600);
    }, 800);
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
      window.YomiAudio.playButtonClick(false);
      return;
    }
    if (powerDown) {
      window.YomiAudio.playButtonClick(true);
      return;
    }

    const now = performance.now();
    if (now - lastPressTs < 240) state.panicCount += 1;
    lastPressTs = now;

    if (currentEncounter.kind === "chase" && !chaseHumanSaved) {
      window.YomiAudio.playButtonClick(false);
      closeDoorsAndResolve(true);
      return;
    }

    const mode = currentEncounter._effectiveMode;
    if (mode === "jammed") {
      tapsDone += 1;
      window.YomiAudio.playButtonClick(true);
      const ratio = clamp(tapsDone / tapsNeeded, 0, 1);
      doorTarget = 1 - ratio * 0.42;
      if (tapsDone >= tapsNeeded) closeDoorsAndResolve(true);
    } else if (mode === "delayed") {
      window.YomiAudio.playButtonClick(false);
      if (!delayPending) {
        delayPending = true;
        updateCloseGlow();
        setTimeout(() => { if (phase === "encounter") closeDoorsAndResolve(true); }, 1250);
      }
    } else {
      window.YomiAudio.playButtonClick(false);
      closeDoorsAndResolve(true);
    }
  }

  btnClose.addEventListener("pointerup", (e) => {
    if (dragMoved > 12) return;
    e.stopPropagation();
    handleClosePress();
  });

  floorBtns.forEach((b) => {
    b.addEventListener("pointerup", (e) => {
      if (dragMoved > 12) return;
      e.stopPropagation();
      window.YomiAudio.ensure();
      pressFeedback(b, 160);
      window.YomiAudio.playButtonClick(false);
    });
  });

  btnLever.addEventListener("pointerup", (e) => {
    if (dragMoved > 12) return;
    e.stopPropagation();
    window.YomiAudio.ensure();
    window.YomiAudio.playLeverClank();
    btnLever.classList.add("pulled");
    setTimeout(() => btnLever.classList.remove("pulled"), 220);
    if (powerDown) {
      powerDown = false;
      btnLever.classList.remove("alert");
      flickerLayer.style.opacity = "0";
      updateElevatorSkin();
      updateCloseGlow();
    }
  });

  btnMirror.addEventListener("pointerup", (e) => {
    if (dragMoved > 12) return;
    e.stopPropagation();
    window.YomiAudio.ensure();
    window.YomiAudio.playWhisperGlass();
    showMirrorAnomaly(true);
    state.surreal = clamp(state.surreal + 0.04, -1, 1);
  });

  // ---------- Spiegel- & Augenwinkel-Anomalien ----------
  function showMirrorAnomaly(force = false) {
    if (!force && mirrorTriggeredThisTurn) return;
    mirrorTriggeredThisTurn = true;
    mirrorAnomalyImg.src = MIRROR_IMAGES[Math.floor(Math.random() * MIRROR_IMAGES.length)];
    mirrorAnomaly.classList.add("visible");
    mirrorAnomalyActive = true;
    if (Math.random() < 0.6) window.YomiAudio.playWhisperGlass();
  }

  function hideMirrorAnomaly() {
    if (!mirrorAnomalyActive) return;
    mirrorAnomaly.classList.remove("visible");
    mirrorAnomalyActive = false;
  }

  function flashPeripheralShadow() {
    peripheralShadow.classList.add("flash");
    setTimeout(() => peripheralShadow.classList.remove("flash"), 210);
  }

  // ---------- Stufenloses 3D-Kopfdrehen per Touch/Maus ----------
  function onDragStart(clientX) {
    if (phase === "title" || phase === "blackout_end" || dreamClipPlaying) return;
    dragging = true;
    dragStartX = clientX;
    dragLastX = clientX;
    dragLastTs = performance.now();
    dragMoved = 0;
    yawVel = 0;
  }

  function onDragMove(clientX) {
    if (!dragging) return;
    const now = performance.now();
    const dx = clientX - dragLastX;
    const dt = Math.max(8, now - dragLastTs);
    dragLastX = clientX;
    dragLastTs = now;
    dragMoved = Math.max(dragMoved, Math.abs(clientX - dragStartX));

    // Finger nach links ziehen (dx < 0) -> Kopf dreht nach RECHTS (yaw steigt Richtung +90°)
    // Finger nach rechts ziehen (dx > 0) -> Kopf dreht nach LINKS (yaw sinkt Richtung -90°)
    const stepDeg = -dx * 0.28;
    yaw = clamp(yaw + stepDeg, -92, 92);
    yawTarget = yaw;
    yawVel = (stepDeg / dt) * 16;

    if (yaw < -25 && !mapDrawnOnce) {
      mapDrawnOnce = true;
      drawFloorMap();
    }
  }

  function onDragEnd() {
    if (!dragging) return;
    dragging = false;
    // Sanftes Einrasten je nach Blickwinkel + Schwung (links -90°, vorne 0°, rechts +90°)
    const projected = yaw + yawVel * 8;
    if (projected < -34) {
      yawTarget = -90;
      drawFloorMap();
    } else if (projected > 34) {
      yawTarget = 90;
      if (Math.random() < 0.45) showMirrorAnomaly(false);
    } else {
      yawTarget = 0;
      if (mirrorAnomalyActive) {
        // Beim Zurückdrehen nach vorn spurlos verschwunden (+ kurzer Augenwinkel-Schatten!)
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

  // Minimalistischer Startbildschirm: Tippen irgendwo startet sofort ins Spiel
  function startFromTitle() {
    if (phase !== "title") return;
    window.YomiAudio.ensure();
    titleScreen.classList.add("hidden");
    try { titleVideo.pause(); } catch (_) {}
    syncCabinGeometry();
    beginDescent();
  }
  titleScreen.addEventListener("click", startFromTitle);
  titleScreen.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") startFromTitle();
  });

  function applyDoorPositions() {
    const pct = doorOpenAmount * 96;
    doorLeft.style.transform = "translateX(" + (-pct).toFixed(2) + "%)";
    doorRight.style.transform = "translateX(" + pct.toFixed(2) + "%)";
    window.YomiAudio.setDoorOpen(doorOpenAmount);
  }

  function tick(ts) {
    const dt = Math.min(0.05, (ts - (lastFrameTs || ts)) / 1000);
    lastFrameTs = ts;

    // 1) 3D-Kopf-Drehung weich mit Trägheit & Feder animieren
    if (!dragging) {
      const diff = yawTarget - yaw;
      yaw += diff * Math.min(1, dt * 11.5);
      if (Math.abs(diff) < 0.08) yaw = yawTarget;
    }

    // Leichtes menschliches Atmen + Kabinen-Wackeln während der Fahrt
    const breathY = Math.sin(ts * 0.0017) * 2.2 + (phase === "descending" ? Math.sin(ts * 0.026) * 1.6 : 0);
    const breathPitch = Math.sin(ts * 0.0013) * 0.42;
    stage.style.setProperty("--yaw", yaw.toFixed(2) + "deg");
    stage.style.setProperty("--pitch", breathPitch.toFixed(2) + "deg");
    stage.style.setProperty("--breath-y", breathY.toFixed(2) + "px");

    // Spiegel-Starren (> 3.6 s auf rechter Wand) -> seltener surrealer 480p-Traum-Blitz!
    if (phase !== "title" && yaw > 68 && !dreamClipPlaying) {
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

    // 2) Türen animieren
    const doorSpeed = phase === "closing" ? 3.2 : 2.25;
    if (Math.abs(doorTarget - doorOpenAmount) > 0.002) {
      const dir = Math.sign(doorTarget - doorOpenAmount);
      doorOpenAmount = clamp(doorOpenAmount + dir * doorSpeed * dt, 0, 1);
      if (dir > 0 && doorOpenAmount > doorTarget) doorOpenAmount = doorTarget;
      if (dir < 0 && doorOpenAmount < doorTarget) doorOpenAmount = doorTarget;
      applyDoorPositions();
    }

    // 3) Encounter-Fortschritt
    if (phase === "encounter" && currentEncounter && !dreamClipPlaying) {
      const lookAwayMult = lookingAway() ? 1.85 : 1.0;
      const step = (dt * 1000 * lookAwayMult) / currentEncounter.durationMs;
      encounterProgress = clamp(encounterProgress + step, 0, 1);

      if (currentEncounter.kind === "chase") {
        if (!chaseHumanSaved && encounterProgress >= (currentEncounter.rescueAt || 0.50)) {
          chaseHumanSaved = true;
          showPresencePass();
          updateCloseGlow();
        }
        if (chaseHumanSaved && !chaseSprintFired && encounterProgress >= (currentEncounter.rescueAt || 0.50) + 0.06) {
          chaseSprintFired = true;
          window.YomiAudio.playSprintSteps(1.22);
          window.YomiAudio.setHeartbeat(132);
        }
      }

      if (currentEncounter.kind === "threat_flicker") {
        if (encounterProgress > 0.44 && lastFlickerStep < 1) {
          lastFlickerStep = 1;
          window.YomiAudio.playFlickerSnap();
          flickerLayer.style.opacity = "0.96";
          setTimeout(() => {
            applySceneMedia(currentEncounter, true);
            flickerLayer.style.opacity = powerDown ? "0.52" : "0";
            window.YomiAudio.playWhisperGlass();
          }, 150);
        }
      } else if (currentEncounter.kind === "threat_sprint" && encounterProgress > 0.52 && lastFlickerStep < 1) {
        lastFlickerStep = 1;
        applySceneMedia(currentEncounter, true);
      }

      if (!powerDown && Math.random() < (state.curse > 0 ? 0.028 : 0.008)) {
        flickerLayer.style.opacity = "0.38";
        setTimeout(() => { if (!powerDown && phase === "encounter") flickerLayer.style.opacity = "0"; }, 55);
      }

      const zoom = 1.0 + encounterProgress * (
        currentEncounter.kind === "threat_sprint" || (currentEncounter.kind === "chase" && chaseHumanSaved) ? 0.16 : 0.075
      );
      const swayX = Math.sin(ts * 0.0011) * 3.2;
      const swayY = Math.cos(ts * 0.00085) * 2.2;
      const shakeAmp = (currentEncounter.kind === "threat_sprint" || (currentEncounter.kind === "chase" && chaseHumanSaved))
        ? encounterProgress * 4.5 : 0;
      const shakeX = shakeAmp > 0.1 ? (Math.random() - 0.5) * shakeAmp : 0;
      const shakeY = shakeAmp > 0.1 ? (Math.random() - 0.5) * shakeAmp : 0;
      sceneImg.style.transform =
        "translate(" + (swayX + shakeX).toFixed(1) + "px, " + (swayY + shakeY).toFixed(1) + "px) scale(" + zoom.toFixed(3) + ")";

      if (encounterProgress >= 1) {
        const lethal =
          currentEncounter.kind === "threat_flicker" ||
          currentEncounter.kind === "threat_sprint" ||
          currentEncounter.kind === "chase";
        if (lethal) triggerCaught();
        else closeDoorsAndResolve(false);
      }
    } else if (phase === "descending") {
      const vy = Math.sin(ts * 0.028) * 1.4;
      sceneImg.style.transform = "translate(0px, " + vy.toFixed(1) + "px) scale(1.02)";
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

  // Debug/QA Hooks
  window.__yomiDebug = {
    getState: () => ({ phase, yaw, yawTarget, doorOpenAmount, encounterProgress, mirrorAnomalyActive, skin: stage.getAttribute("data-skin"), state }),
    setYaw: (deg) => {
      yaw = clamp(deg, -92, 92);
      yawTarget = yaw;
      stage.style.setProperty("--yaw", yaw.toFixed(2) + "deg");
      if (yaw < -20) drawFloorMap();
    },
    showMirrorAnomaly: () => showMirrorAnomaly(true),
    setSkin: (skin) => {
      stage.setAttribute("data-skin", skin);
      const map = { normal: "assets/elevator_frame.png", kanji: "assets/elevator_skin_kanji.png", crimson: "assets/elevator_skin_crimson.png", surreal: "assets/elevator_mut_surreal.png" };
      if (map[skin]) elevatorFrame.src = map[skin];
    },
    forceEncounter: (id, openAmt = 1, displayLbl = null) => {
      const enc = ENCOUNTERS.find((e) => e.id === id);
      if (!enc) return false;
      titleScreen.classList.add("hidden");
      dreamScreen.classList.add("hidden");
      shaftVeil.classList.remove("active");
      currentEncounter = Object.assign({}, enc);
      currentEncounter._effectiveMode = enc.closeMode || "normal";
      applySceneMedia(currentEncounter, false);
      phase = "encounter";
      encounterProgress = 0.25;
      doorOpenAmount = openAmt;
      doorTarget = openAmt;
      applyDoorPositions();
      ledFloor.textContent = displayLbl || state.displayFloor || "B13";
      updateElevatorSkin();
      updateCloseGlow();
      return true;
    },
    seedMapVisits: () => {
      state.run = 2;
      state.floor = 6;
      state.visits = [
        { run: 1, floor: 1, id: "chase_woman", kind: "chase", outcome: "rescued" },
        { run: 1, floor: 2, id: "oldman_slow", kind: "helpful", outcome: "allowed" },
        { run: 2, floor: 3, id: "impostor_guard", kind: "tricky", outcome: "denied" },
        { run: 2, floor: 4, id: "wheelchair_empty", kind: "liminal", outcome: "allowed" },
        { run: 2, floor: 5, id: "worker_duo", kind: "chase", outcome: "rescued" },
        { run: 2, floor: 6, id: "white_ghost", kind: "threat_flicker", outcome: "denied" },
      ];
      drawFloorMap();
    },
    triggerFloorJumpDemo: () => {
      phase = "descending";
      startFloorJumpSequence("B13");
    },
    triggerEndlessTransition: () => {
      state.protection = 0;
      triggerCaught();
    },
  };

  syncCabinGeometry();
  applyDoorPositions();
  requestAnimationFrame(tick);
})();
