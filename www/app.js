/* ============================================================
   YOMI v5.1 — Authentic 35mm Japanese Psychological Horror
   - 100% Photographed Hardware (0% CSS Buttons, 0% CSS Lever)
   - Bulletproof Android WebView Unified Pointer/Touch Architecture
   - 20 Native 480p Looping Video Worlds + Steerable 4-Ending Dream Graph
   - Full-Reset Physical Red Metal Emergency Lever (非常用 · 非常復帰)
   ============================================================ */
(() => {
  "use strict";

  const SAVE_KEY = "yomi_v60_state";
  const RITUAL_SEQ = ["B4", "B2", "B10", "B5", "1F"];

  // ---------- 20 Native 480p Looping Video Worlds ----------
  const SCENES = [
    { id: "calm_lantern",     shaft: "A", tier: "upper",     kind: "calm",     video: "assets/video/vid_calm_lantern.mp4",      amb: "calm" },
    { id: "liminal_dream",    shaft: "A", tier: "upper",     kind: "calm",     video: "assets/video/vid_liminal_dream.mp4",     amb: "liminal" },
    { id: "torii_mist",       shaft: "A", tier: "upper",     kind: "calm",     video: "assets/video/vid_torii_mist.mp4",        amb: "calm" },
    { id: "dreamcore_pool",   shaft: "A", tier: "dreamcore", kind: "dream",    video: "assets/video/vid_dreamcore_pool.mp4",    amb: "liminal" },
    { id: "dreamcore_hotel",  shaft: "A", tier: "dreamcore", kind: "dream",    video: "assets/video/vid_dreamcore_hotel.mp4",   amb: "liminal" },
    { id: "dreamcore_sky",    shaft: "A", tier: "dreamcore", kind: "dream",    video: "assets/video/vid_dreamcore_sky.mp4",     amb: "liminal" },
    { id: "dreamcore_clouds", shaft: "A", tier: "dreamcore", kind: "dream",    video: "assets/video/vid_dreamcore_clouds.mp4",  amb: "liminal" },

    { id: "monster_sprint",   shaft: "B", tier: "abyss",     kind: "threat",   video: "assets/video/vid_monster_sprint.mp4",    amb: "dread" },
    { id: "impostor_smile",   shaft: "B", tier: "abyss",     kind: "threat",   video: "assets/video/vid_impostor_smile.mp4",    amb: "dread" },
    { id: "red_stairs",       shaft: "B", tier: "abyss",     kind: "ominous",  video: "assets/video/vid_red_stairs.mp4",        amb: "dread" },
    { id: "hospital_flicker", shaft: "B", tier: "abyss",     kind: "ominous",  video: "assets/video/vid_hospital_flicker.mp4",  amb: "dread" },
    { id: "crt_void",         shaft: "B", tier: "abyss",     kind: "ominous",  video: "assets/video/vid_crt_void.mp4",          amb: "dread" },
    { id: "static_crowd",     shaft: "B", tier: "abyss",     kind: "ominous",  video: "assets/video/vid_static_crowd.mp4",      amb: "dread" },

    { id: "rain_alley",       shaft: "C", tier: "mirror",    kind: "calm",     video: "assets/video/vid_rain_alley.mp4",        amb: "calm" },
    { id: "school_dusk",      shaft: "C", tier: "mirror",    kind: "calm",     video: "assets/video/vid_school_dusk.mp4",       amb: "calm" },
    { id: "flooded_subway",   shaft: "C", tier: "mirror",    kind: "ominous",  video: "assets/video/vid_flooded_subway.mp4",    amb: "liminal" },
    { id: "side_door_emerge", shaft: "C", tier: "mirror",    kind: "guest",    video: "assets/video/vid_side_door_emerge.mp4",  amb: "dread" },
    { id: "slow_walker",      shaft: "C", tier: "mirror",    kind: "guest",    video: "assets/video/vid_slow_walker.mp4",       amb: "dread" },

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
      sub: "▲ ∞ · 静寂の果て、上層夢空間へ到達",
      video: "assets/video/vid_dreamcore_clouds.mp4",
      mood: "dreamcore",
      flash: "rgba(215, 244, 255, 0.92)",
    },
    abyss: {
      id: "abyss",
      title: "黄泉・深淵",
      sub: "B∞ · 最下層、閉じた闇の底へ到達",
      video: "assets/video/vid_red_stairs.mp4",
      mood: "abyss",
      flash: "rgba(185, 26, 20, 0.85)",
    },
    mirror: {
      id: "mirror",
      title: "鏡界・横移動",
      sub: "C·鏡 · 並行する異界の回廊へ到達",
      video: "assets/video/vid_flooded_subway.mp4",
      mood: "mirror",
      flash: "rgba(245, 190, 96, 0.85)",
    },
    returnWorld: {
      id: "returnWorld",
      title: "帰還・現世",
      sub: "1F · 異界手順完遂、元の世界へ帰還",
      video: "assets/video/vid_calm_lantern.mp4",
      mood: "return",
      flash: "rgba(225, 255, 242, 0.95)",
    },
  };

  // ---------- DOM ----------
  const stageEl          = document.getElementById("stage");
  const cabinRigEl       = document.getElementById("cabin-rig");
  const ceilFixtureEl    = document.getElementById("ceil-fixture");
  const ceilingFlickerEl = document.getElementById("ceiling-flicker-light");
  const wallLeftEl       = document.getElementById("wall-left");
  const wallFrontEl      = document.getElementById("wall-front");
  const wallRightEl      = document.getElementById("wall-right");
  const titleScreenEl    = document.getElementById("title-screen");
  const titleVideoEl     = document.getElementById("title-video");
  const introAudioEl     = document.getElementById("intro-audio");

  const sceneVideoEl     = document.getElementById("scene-video");
  const preloadVideoEl   = document.getElementById("scene-video-preload");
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
      shaft: "A",
      row: 3,               // 0=▲∞, 1=▲2F, 2=▲1F, 3=B1, 4=B2, 5=B4, 6=B5, 7=B10, 8=B∞
      floorLabel: "B1",
      dir: "▼",
      upper: 0,
      calm: 0,
      abyss: 0,
      mirror: 0,
      lateralHops: 0,
      ritualStep: 0,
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
  let doorGap = 0;
  let doorTarget = 0;
  let doorStyle = "normal";
  let bounceTriggered = false;
  let closePressCount = 0;
  let holdOpenRequested = false;
  let threatResolved = false;
  let shaftOffsetY = 0;
  let shaftOffsetX = 0;
  let shaftSpeed = 0;
  let shaftLateral = 0;
  let lastRafTs = 0;

  // ---------- YOMI v6.0: True 3D Ego Cabin Geometry, Inertial Head-Turning & Physics ----------
  let yawCurrent = 0;       // degrees: -86 (left shaft map) .. 0 (front doors) .. +86 (right mirror/lever)
  let yawTarget  = 0;
  let yawVel     = 0;
  let pitchCurrent = 0;     // degrees: -6 .. +6
  let pitchTarget  = 0;

  let dragActive = false;
  let dragPointerId = null;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragLastX = 0;
  let dragStartYaw = 0;
  let dragStartPitch = 0;
  let dragMoved = false;
  let lastButtonFireTs = 0;
  let lastRightLookBreathTs = 0;

  // Elevator physics jolt & vibration state
  let joltY = 0;
  let joltVelY = 0;
  let joltX = 0;
  let joltVelX = 0;
  let joltRot = 0;
  let rideVibIntensity = 0;
  let flickerCooldown = 0;
  let blackoutCooldown = 0;

  function updateCabinGeometry() {
    const w = stageEl.clientWidth || window.innerWidth || 412;
    const h = stageEl.clientHeight || window.innerHeight || 915;
    const camP  = Math.round(w * 0.50);
    const wallR = Math.round(w * 0.505);
    const wallW = wallR * 2;
    const wallH = Math.ceil(h * (wallR / camP) * 1.03);
    stageEl.style.setProperty("--cam-p", camP + "px");
    stageEl.style.setProperty("--wall-r", wallR + "px");
    stageEl.style.setProperty("--wall-w", wallW + "px");
    stageEl.style.setProperty("--wall-h", wallH + "px");
  }
  updateCabinGeometry();
  window.addEventListener("resize", updateCabinGeometry);

  function haptic(pattern) {
    try {
      if (navigator && typeof navigator.vibrate === "function") navigator.vibrate(pattern);
    } catch {}
  }

  function triggerJolt(kind) {
    if (kind === "start") {
      joltVelY = 22;
      joltVelX = (Math.random() - 0.5) * 8;
      haptic([32, 22, 18]);
    } else if (kind === "brake") {
      joltVelY = -26;
      joltVelX = (Math.random() - 0.5) * 10;
      haptic([55, 28, 20]);
    } else if (kind === "slam") {
      joltVelY = 18;
      joltVelX = (Math.random() - 0.5) * 28;
      joltRot = (Math.random() - 0.5) * 1.8;
      haptic([75, 25, 45]);
    } else if (kind === "lateral") {
      joltVelX = (Math.random() < 0.5 ? -1 : 1) * 24;
      joltRot = (joltVelX > 0 ? 1 : -1) * 1.2;
      haptic([40, 30, 40]);
    }
  }

  function applyRigTransform(breathY, shakeX, shakeY, shakeRot) {
    stageEl.style.setProperty("--yaw", yawCurrent.toFixed(2) + "deg");
    stageEl.style.setProperty("--pitch", pitchCurrent.toFixed(2) + "deg");
    stageEl.style.setProperty("--breath-y", breathY.toFixed(2) + "px");
    stageEl.style.setProperty("--shake-x", shakeX.toFixed(2) + "px");
    stageEl.style.setProperty("--shake-y", shakeY.toFixed(2) + "px");
    stageEl.style.setProperty("--shake-r", shakeRot.toFixed(3) + "deg");

    // 5-Layer 3D Depth Parallax inside the door opening
    const peerYaw = Math.max(-48, Math.min(48, yawCurrent));
    const farX  = (-peerYaw * 0.65) - (shakeX * 0.95);
    const farY  = (-pitchCurrent * 1.8) - (breathY * 0.55) - (shakeY * 0.85);
    const midX  = (-peerYaw * 0.35) - (shakeX * 0.45);
    const midY  = (-pitchCurrent * 0.95) - (breathY * 0.28);
    const nearX = (-peerYaw * 0.14);
    const nearY = (-pitchCurrent * 0.35);
    const zoom  = 1.045 + (doorGap * 0.035) + (Math.abs(peerYaw) * 0.0009);

    stageEl.style.setProperty("--par-far-x", farX.toFixed(2) + "px");
    stageEl.style.setProperty("--par-far-y", farY.toFixed(2) + "px");
    stageEl.style.setProperty("--par-mid-x", midX.toFixed(2) + "px");
    stageEl.style.setProperty("--par-mid-y", midY.toFixed(2) + "px");
    stageEl.style.setProperty("--par-near-x", nearX.toFixed(2) + "px");
    stageEl.style.setProperty("--par-near-y", nearY.toFixed(2) + "px");
    stageEl.style.setProperty("--par-zoom", zoom.toFixed(4));

    const activeIdx = yawCurrent < -42 ? 0 : yawCurrent > 42 ? 2 : 1;
    if (wallLeftEl) wallLeftEl.classList.toggle("wall-active", activeIdx === 0);
    if (wallFrontEl) wallFrontEl.classList.toggle("wall-active", activeIdx === 1);
    if (wallRightEl) wallRightEl.classList.toggle("wall-active", activeIdx === 2);
  }

  function setAngle(yawDeg, pitchDeg = 0, immediate = false) {
    const clampedYaw = Math.max(-88, Math.min(88, yawDeg));
    const clampedPitch = Math.max(-6, Math.min(6, pitchDeg));
    yawTarget = clampedYaw;
    pitchTarget = clampedPitch;
    if (immediate) {
      yawCurrent = clampedYaw;
      pitchCurrent = clampedPitch;
      yawVel = 0;
    }
    if (clampedYaw < -48) {
      currentWall = 0;
      drawShaftMap();
    } else if (clampedYaw > 48) {
      currentWall = 2;
      updateMirrorVisuals();
    } else {
      currentWall = 1;
    }
    applyRigTransform(0, 0, 0, 0);
  }

  function setWall(idx, animate = true) {
    currentWall = Math.max(0, Math.min(2, idx));
    const targetYaw = currentWall === 0 ? -86 : currentWall === 2 ? 86 : 0;
    setAngle(targetYaw, 0, !animate);
  }

  function hitTest3DButtons(clientX, clientY) {
    const now = performance.now();
    if (now - lastButtonFireTs < 110) return false;

    // Facing FRONT WALL: pick closest button within +8px thumb-friendly radius (zero neighbor bleed on 360x800!)
    if (Math.abs(yawCurrent) < 42) {
      const pad = 8;
      const candidates = [];
      for (const btn of floorBtnEls) candidates.push({ el: btn, fn: () => handleFloorPress(btn.dataset.floor) });
      if (btnOpenEl) candidates.push({ el: btnOpenEl, fn: pressOpenBtn });
      if (btnCloseEl) candidates.push({ el: btnCloseEl, fn: pressCloseBtn });
      let best = null;
      let bestDist = Infinity;
      for (const c of candidates) {
        const r = c.el.getBoundingClientRect();
        if (r.width > 0 && clientX >= r.left - pad && clientX <= r.right + pad && clientY >= r.top - pad && clientY <= r.bottom + pad) {
          const dx = clientX - (r.left + r.width * 0.5);
          const dy = clientY - (r.top + r.height * 0.5);
          const d = dx * dx + dy * dy;
          if (d < bestDist) { bestDist = d; best = c; }
        }
      }
      if (best) {
        lastButtonFireTs = now;
        best.fn();
        return true;
      }
    }

    // Facing RIGHT WALL: check physical red metal emergency lever (= FULL RESET)
    if (yawCurrent > 42 && leverBtnEl) {
      const r = leverBtnEl.getBoundingClientRect();
      if (r.width > 0 && clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
        lastButtonFireTs = now;
        triggerEmergencyFullReset();
        return true;
      }
    }
    return false;
  }

  function finishSwipe(endX, endY) {
    if (!dragActive) return;
    const wasTap = !dragMoved;
    dragActive = false;
    dragPointerId = null;

    if (wasTap && typeof endX === "number" && typeof endY === "number") {
      if (hitTest3DButtons(endX, endY)) return;
    }

    const predictedYaw = yawCurrent + yawVel * 8.5;
    if (predictedYaw < -46) {
      setWall(0, true);
    } else if (predictedYaw > 46) {
      setWall(2, true);
      const now = performance.now();
      if (state.ride >= 2 && (now - lastRightLookBreathTs) > 14000 && Math.random() < 0.45) {
        lastRightLookBreathTs = now;
        if (window.YomiAudio && window.YomiAudio.playBehindBreath) window.YomiAudio.playBehindBreath(0.32);
      }
    } else {
      setWall(1, true);
    }
    pitchTarget = 0;
  }

  stageEl.addEventListener("pointerdown", (e) => {
    if (phase === "TITLE" || phase === "RESETTING" || phase === "ENDING") return;
    if (e.target && e.target.closest && e.target.closest("button")) return;
    dragActive = true;
    dragPointerId = e.pointerId;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragLastX = e.clientX;
    dragStartYaw = yawCurrent;
    dragStartPitch = pitchCurrent;
    dragMoved = false;
    yawVel = 0;
  });

  window.addEventListener("pointermove", (e) => {
    if (!dragActive || (dragPointerId !== null && e.pointerId !== dragPointerId)) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    if (!dragMoved && Math.abs(dx) < 12 && Math.abs(dy) < 12) return;
    dragMoved = true;

    const w = stageEl.clientWidth || 412;
    const h = stageEl.clientHeight || 915;
    const degPerPx = 112 / w;
    const nextYaw = Math.max(-88, Math.min(88, dragStartYaw - dx * degPerPx));
    const stepDx = e.clientX - dragLastX;
    dragLastX = e.clientX;
    yawVel = -stepDx * degPerPx;

    yawCurrent = nextYaw;
    yawTarget = nextYaw;
    pitchTarget = Math.max(-6, Math.min(6, dragStartPitch + (dy / h) * 16));
    pitchCurrent = pitchTarget;

    if (yawCurrent < -45) drawShaftMap();
    if (yawCurrent > 45) updateMirrorVisuals();
  });

  window.addEventListener("pointerup", (e) => {
    if (!dragActive || (dragPointerId !== null && e.pointerId !== dragPointerId)) return;
    finishSwipe(e.clientX, e.clientY);
  });

  window.addEventListener("pointercancel", () => finishSwipe());
  window.addEventListener("touchcancel", () => finishSwipe(), { passive: true });

  // Helper to bind buttons reliably across Android WebView touch & desktop click (0 double-fire)
  function bindTap(el, fn) {
    if (!el) return;
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      const now = performance.now();
      if (now - lastButtonFireTs < 120) return;
      lastButtonFireTs = now;
      fn(e);
    });
  }

  // ---------- Visual Helpers ----------
  function setLed(arrow, floorText, modeClass) {
    ledArrowEl.textContent = arrow;
    ledFloorEl.textContent = floorText;
    ledTransomEl.classList.remove("upward", "lateral", "return", "glitch-jp");
    if (modeClass) ledTransomEl.classList.add(modeClass);
  }

  function updatePanelIndicators() {
    ritualDotEls.forEach((el, i) => {
      el.classList.toggle("on", i < state.ritualStep);
    });
    if (plaqueRunEl) {
      plaqueRunEl.textContent = "運行 " + String(state.ride).padStart(2, "0");
    }
  }

  function updateFloorButtonGlows() {
    floorBtnEls.forEach((btn) => {
      const f = btn.dataset.floor;
      btn.classList.remove("lit", "lit-up", "lit-ritual");
      if (state.queuedFloor === f) {
        if (state.ritualStep > 0 && RITUAL_SEQ[state.ritualStep - 1] === f) {
          btn.classList.add("lit-ritual");
        } else if (f === "2F" || f === "1F" || f === "B1") {
          btn.classList.add("lit-up");
        } else {
          btn.classList.add("lit");
        }
      }
    });
  }

  function updateMood() {
    if (state.row <= 2 || state.upper >= 3.6) stageEl.dataset.mood = "dreamcore";
    else if (state.ritualStep >= 4) stageEl.dataset.mood = "return";
    else if (state.shaft === "C" || state.lateralHops >= 1) stageEl.dataset.mood = "mirror";
    else if (state.abyss >= 2.6 || state.shaft === "B") stageEl.dataset.mood = "abyss";
    else stageEl.dataset.mood = "normal";
  }

  function updateMirrorVisuals() {
    const showShadow = state.passengerAboard || state.ride >= 2 || state.abyss >= 1 || state.mirror >= 1;
    const intenseShadow = state.abyss >= 2 || state.shaft === "B" || phase === "SHOCK";
    mirrorAnomalyEl.classList.toggle("visible", showShadow);
    mirrorAnomalyEl.classList.toggle("intense", intenseShadow);
    const showBreath = state.ride >= 2 && (state.abyss >= 1.5 || state.mirror >= 1.5 || state.passengerAboard);
    mirrorBreathEl.classList.toggle("visible", showBreath);
    if (showBreath) {
      const words = ["後ろ", "誰", "見るな", "還れ", "下"];
      mirrorKanjiEl.textContent = words[(state.ride + state.ritualStep) % words.length];
    }
  }

  function triggerLinkFlash(color) {
    linkFlashEl.style.background = color;
    linkFlashEl.classList.add("show");
    after(260, () => linkFlashEl.classList.remove("show"));
  }

  function triggerCeilingOutage(ms = 1050) {
    ceilingOutageEl.classList.add("on");
    if (ceilFixtureEl) ceilFixtureEl.classList.add("dead");
    if (ceilingFlickerEl) ceilingFlickerEl.classList.add("flicker-dim");
    if (window.YomiAudio && window.YomiAudio.playCeilingOutage) window.YomiAudio.playCeilingOutage();
    haptic([25, 40, 20]);
    after(ms, () => {
      ceilingOutageEl.classList.remove("on");
      if (ceilFixtureEl) ceilFixtureEl.classList.remove("dead");
      if (ceilingFlickerEl) ceilingFlickerEl.classList.remove("flicker-dim");
    });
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

  // ---------- Steerable Direction & 4-Ending Brain (All 12 Floor Buttons!) ----------
  const FLOOR_TO_ROW = {
    "2F": 1, "1F": 2, "B1": 3, "B2": 4, "B3": 5, "B4": 5,
    "B5": 6, "B6": 6, "B7": 7, "B8": 7, "B9": 7, "B10": 7,
  };

  function handleFloorPress(floorKey) {
    if (phase === "TITLE" || phase === "RESETTING" || phase === "ENDING") return;
    const btn = floorBtnEls.find((b) => b.dataset.floor === floorKey);
    if (btn) {
      btn.classList.add("pressed");
      after(190, () => btn.classList.remove("pressed"));
    }
    if (window.YomiAudio && window.YomiAudio.playButtonClick) window.YomiAudio.playButtonClick();

    state.queuedFloor = floorKey;

    // Japanese Isekai Elevator Ritual progression: B4 -> B2 -> B10 -> B5 -> 1F
    const expected = RITUAL_SEQ[state.ritualStep];
    if (floorKey === expected) {
      state.ritualStep += 1;
    } else if (floorKey === RITUAL_SEQ[0]) {
      state.ritualStep = 1;
    } else {
      state.ritualStep = 0;
    }

    // Clear, learnable directional steering across all 12 physical floor buttons
    if (floorKey === "2F" || floorKey === "1F") {
      state.upper += 1.5;
      state.calm += 0.8;
      state.abyss = Math.max(0, state.abyss - 0.5);
    } else if (floorKey === "B1") {
      state.upper += 1.0;
      state.calm += 0.5;
    } else if (floorKey === "B2" || floorKey === "B3" || floorKey === "B4") {
      state.mirror += 1.3;
    } else if (floorKey === "B5" || floorKey === "B6" || floorKey === "B7") {
      state.abyss += 1.2;
      state.upper = Math.max(0, state.upper - 0.4);
    } else {
      // B8, B9, B10
      state.abyss += 1.6;
      state.upper = Math.max(0, state.upper - 0.6);
    }

    updateFloorButtonGlows();
    updatePanelIndicators();
    updateMood();
    saveState();
    if (currentWall === 0) drawShaftMap();
  }

  function pickNextDestination() {
    const chosen = state.queuedFloor;
    state.queuedFloor = null;
    updateFloorButtonGlows();

    // 1) Check if any of the 4 Endings is reached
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

    let nextShaft = state.shaft;
    let nextRow = state.row;
    let nextLabel = state.floorLabel;
    let nextDir = "▼";
    let modeClass = "";

    if (chosen === "2F" || chosen === "1F" || chosen === "B1") {
      nextShaft = "A";
      nextRow = FLOOR_TO_ROW[chosen];
      nextLabel = chosen;
      nextDir = nextRow <= state.row ? "▲" : "▼";
      if (nextDir === "▲") modeClass = "upward";
    } else if (chosen === "B2" || chosen === "B3" || chosen === "B4") {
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
    } else if (chosen) {
      nextShaft = "B";
      nextRow = FLOOR_TO_ROW[chosen] || 7;
      nextLabel = chosen;
      nextDir = "▼";
    } else {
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

    if (state.ritualStep >= 3) {
      nextShaft = "D";
      modeClass = "return";
    }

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
    updatePanelIndicators();
    updateMirrorVisuals();
    saveState();
    if (currentWall === 0) drawShaftMap();

    loadSceneVideo(currentScene.video);
    setDoorsPosition(0);
    triggerJolt(dest.mode === "lateral" ? "lateral" : "start");
    rideVibIntensity = dest.shaft === "B" ? 1.45 : dest.row <= 2 ? 0.55 : 0.95;

    // Occasional atmospheric Japanese horror music ("ab und zu")
    if (window.YomiAudio && window.YomiAudio.playOccasionalJpMusic) {
      const wantMusic = dest.ending || state.ride === 2 || (state.ride > 2 && state.ride % 3 === 0) || dest.row <= 2;
      if (wantMusic && currentScene.kind !== "threat") {
        const musicMood = dest.row <= 2 ? "liminal" : dest.shaft === "B" ? "dread" : currentScene.amb || "normal";
        after(1200, () => {
          if (phase === "RIDING" || phase === "OPEN") {
            window.YomiAudio.playOccasionalJpMusic(musicMood, state.ride === 2 || !!dest.ending);
          }
        });
      }
    }
    glassFrostEl.classList.remove("visible");
    dreamcoreBloomEl.classList.toggle("active", state.row <= 2);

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

    const rideMs = typeof forceDurationMs === "number"
      ? forceDurationMs
      : Math.round(4500 + Math.random() * 10000);

    const tickCount = Math.max(2, Math.floor(rideMs / 1900));
    const tickFloors = dest.dir === "▲"
      ? ["B4", "B2", "B1", "1F", "2F", "9F"]
      : ["B1", "B2", "B3", "B4", "B5", "B7", "B9", "B10"];
    for (let i = 1; i < tickCount; i++) {
      const t = Math.round((rideMs / tickCount) * i * (0.85 + Math.random() * 0.28));
      if (t < rideMs - 650) {
        after(t, () => {
          if (phase !== "RIDING") return;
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

    if (state.ride >= 2 && Math.random() < 0.24 && window.YomiAudio && window.YomiAudio.playJpPaMuffled) {
      after(Math.round(rideMs * 0.45), () => {
        if (phase === "RIDING") window.YomiAudio.playJpPaMuffled();
      });
    }

    if (state.shaft === "B" && Math.random() < 0.28) {
      after(Math.round(rideMs * 0.62), () => {
        if (phase === "RIDING") triggerCeilingOutage(650);
      });
    }

    after(rideMs, () => {
      if (phase !== "RIDING") return;
      shaftSpeed = 0;
      shaftLateral = 0;
      shaftScrollEl.classList.remove("active");
      shaftScrollHEl.classList.remove("active");
      shaftVeilEl.classList.remove("active");
      setLed(dest.dir, dest.label, dest.mode);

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
    rideVibIntensity = 0;
    triggerJolt("brake");
    if (window.YomiAudio) {
      if (currentScene.kind === "threat" && window.YomiAudio.fadeOutJpMusic) {
        window.YomiAudio.fadeOutJpMusic(0.9);
      }
      if (dest.row <= 2 && window.YomiAudio.playDreamcoreChime) window.YomiAudio.playDreamcoreChime();
      else if (window.YomiAudio.playBing) window.YomiAudio.playBing();
    }

    if (dest.row <= 2 || dest.ending) {
      doorStyle = "dreamcore";
    } else if (state.shaft === "B" && Math.random() < 0.45) {
      doorStyle = Math.random() < 0.5 ? "rusty" : "bounce";
    } else if (Math.random() < 0.25) {
      doorStyle = "ajar";
    } else {
      doorStyle = "normal";
    }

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
      doorTarget = 0.28;
      after(950, () => {
        if (phase !== "DOOR_OPENING") return;
        doorTarget = 1;
        after(850, onOpened);
      });
    } else {
      doorTarget = 1;
      const ms = doorStyle === "rusty" ? 1850 : doorStyle === "dreamcore" ? 1450 : 1020;
      after(ms, () => {
        if (phase === "DOOR_OPENING") onOpened();
      });
    }
  }

  function enterOpenPhase() {
    phase = "OPEN";
    const openLimit = currentScene.kind === "threat" ? 4800 : 7200;

    const p = sceneVideoEl.play();
    if (p && p.catch) p.catch(() => {});

    if (currentScene.kind === "threat" && window.YomiAudio && window.YomiAudio.playSprintSteps) {
      window.YomiAudio.playSprintSteps(0.85, 0);
    }

    after(openLimit, () => {
      if (phase !== "OPEN") return;
      if (holdOpenRequested && currentScene.kind !== "threat") {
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
    if (phase !== "OPEN" && phase !== "DOOR_OPENING") return;
    if (threatResolved) return;
    threatResolved = true;

    if (currentScene.kind === "threat" && !playerClosedEarly) {
      triggerThreatBreach();
      return;
    }

    if (currentScene.kind === "threat" && playerClosedEarly) {
      if (closePressCount >= 3) state.abyss += 0.9;
      else state.calm += 0.6;
      closeDoors(() => {
        glassImpactEl.classList.add("hit");
        glassFrostEl.classList.add("visible");
        triggerJolt("slam");
        if (window.YomiAudio && window.YomiAudio.playOutsideSlam) window.YomiAudio.playOutsideSlam();
        after(420, () => glassImpactEl.classList.remove("hit"));
        after(1150, nextRideStep);
      });
      return;
    }

    if ((currentScene.kind === "rescue" || currentScene.kind === "guest") && !playerClosedEarly) {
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
      updatePanelIndicators();
      updateMirrorVisuals();
      closeDoors(() => nextRideStep());
      return;
    }

    if (!playerClosedEarly) state.calm += 0.4;
    closeDoors(() => nextRideStep());
  }

  function triggerThreatBreach() {
    phase = "SHOCK";
    clearAllTimers();
    state.abyss += 1.8;
    state.ritualStep = 0;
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
    after(960, () => {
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

    after(2100, () => {
      if (phase !== "ENDING") return;
      endingTitleEl.textContent = ending.title;
      endingSubEl.textContent = ending.sub;
      endingOverlayEl.classList.remove("hidden");
    });
  }

  bindTap(endingOverlayEl, () => {
    if (phase !== "ENDING") return;
    endingOverlayEl.classList.add("hidden");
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
    after(190, () => btnOpenEl.classList.remove("pressed"));
    if (window.YomiAudio && window.YomiAudio.playButtonClick) window.YomiAudio.playButtonClick();

    if (phase === "OPEN") {
      holdOpenRequested = true;
      state.calm += 0.4;
      saveState();
    } else if (phase === "DOOR_CLOSING") {
      clearAllTimers();
      openDoors(() => enterOpenPhase());
    }
  }

  function pressCloseBtn() {
    if (phase === "TITLE" || phase === "RESETTING" || phase === "ENDING") return;
    btnCloseEl.classList.add("pressed");
    after(190, () => btnCloseEl.classList.remove("pressed"));
    if (window.YomiAudio && window.YomiAudio.playButtonClick) window.YomiAudio.playButtonClick();

    if (phase === "OPEN" || phase === "DOOR_OPENING") {
      closePressCount += 1;
      if (phase === "OPEN" && doorStyle === "bounce" && !bounceTriggered) {
        bounceTriggered = true;
        if (window.YomiAudio && window.YomiAudio.playSensorBounce) window.YomiAudio.playSensorBounce();
        doorTarget = 0.42;
        after(260, () => { doorTarget = 1; });
        return;
      }
      clearAllTimers();
      resolveOpenOutcome(true);
    }
  }

  bindTap(btnOpenEl, pressOpenBtn);
  bindTap(btnCloseEl, pressCloseBtn);
  floorBtnEls.forEach((btn) => {
    bindTap(btn, () => handleFloorPress(btn.dataset.floor));
  });

  // ---------- EMERGENCY LEVER = 100% COMPLETE FULL RESET (非常用 · 非常復帰) ----------
  function triggerEmergencyFullReset() {
    if (phase === "RESETTING" || phase === "TITLE") return;
    phase = "RESETTING";
    clearAllTimers();

    wallRightEl.classList.add("lever-pulled");
    if (window.YomiAudio) {
      if (window.YomiAudio.playLeverClank) window.YomiAudio.playLeverClank();
      if (window.YomiAudio.playCeilingOutage) window.YomiAudio.playCeilingOutage();
      if (window.YomiAudio.stopAmbience) window.YomiAudio.stopAmbience();
    }

    after(340, () => {
      blackoutResetEl.classList.add("active");
    });

    after(1180, () => {
      try { localStorage.removeItem(SAVE_KEY); } catch {}
      state = freshState();
      saveState();

      wallRightEl.classList.remove("lever-pulled");
      endingOverlayEl.classList.add("hidden");
      jumpscareLayerEl.classList.add("hidden");
      dreamClipLayerEl.classList.add("hidden");
      cabinPresenceEl.classList.remove("active");
      glassFrostEl.classList.remove("visible");
      dreamcoreBloomEl.classList.remove("active");
      setDoorsPosition(0);
      updateMood();
      updatePanelIndicators();
      updateFloorButtonGlows();
      updateMirrorVisuals();
      drawShaftMap();
      setWall(1, false);

      blackoutResetEl.classList.remove("active");
      startRide(4800);
    });
  }

  bindTap(leverBtnEl, triggerEmergencyFullReset);

  // ---------- Left Wall Orthogonal Japanese Shaft Map ----------
  function drawShaftMap() {
    const ctx = shaftCanvasEl.getContext("2d");
    if (!ctx) return;
    const W = shaftCanvasEl.width;
    const H = shaftCanvasEl.height;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#06090a";
    ctx.fillRect(0, 0, W, H);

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

    ctx.font = "600 17px 'Courier New', 'Noto Sans JP', monospace";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let r = 0; r < rowLabels.length; r++) {
      const y = rowY(r);
      ctx.strokeStyle = r === 2 ? "rgba(165, 225, 240, 0.22)" : "rgba(130, 155, 150, 0.12)";
      ctx.lineWidth = r === 2 ? 1.5 : 1;
      ctx.beginPath(); ctx.moveTo(76, y); ctx.lineTo(W - 24, y); ctx.stroke();
      ctx.fillStyle = r <= 2 ? "rgba(175, 232, 248, 0.85)" : r === 8 ? "rgba(235, 92, 76, 0.9)" : "rgba(182, 200, 195, 0.72)";
      ctx.fillText(rowLabels[r], 66, y);
    }

    ctx.strokeStyle = "rgba(150, 175, 170, 0.22)";
    ctx.lineWidth = 3;
    for (const r of [3, 4, 5, 6]) {
      ctx.beginPath(); ctx.moveTo(shaftX("A"), rowY(r)); ctx.lineTo(shaftX("D"), rowY(r)); ctx.stroke();
    }

    for (const s of shafts) {
      const topR = s.id === "A" ? 0 : s.id === "D" ? 2 : 3;
      const botR = s.id === "B" ? 8 : 7;
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(s.x, rowY(topR)); ctx.lineTo(s.x, rowY(botR)); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.font = "700 18px 'Noto Sans JP', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = s.color;
      ctx.fillText(s.label, s.x, 42);
    }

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

    const goals = [
      { id: "dreamcore",   name: "白昼夢", x: shaftX("A"), y: rowY(0), color: "#9ee8ff", prog: Math.min(1, state.upper / 4.5) },
      { id: "abyss",       name: "深淵",   x: shaftX("B"), y: rowY(8), color: "#ff5544", prog: Math.min(1, state.abyss / 5.5) },
      { id: "mirror",      name: "鏡界",   x: shaftX("C"), y: rowY(5), color: "#ffbe58", prog: Math.min(1, state.mirror / 5.0) },
      { id: "returnWorld", name: "現世",   x: shaftX("D"), y: rowY(2), color: "#a6ffd0", prog: Math.min(1, state.ritualStep / 5.0) },
    ];

    for (const g of goals) {
      const unlocked = state.endingsUnlocked.includes(g.id);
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

  // ---------- 60 FPS Animation Loop ----------
  function tick(ts) {
    const dt = lastRafTs ? Math.min(0.05, (ts - lastRafTs) / 1000) : 0.016;
    lastRafTs = ts;

    if (!dragActive) {
      const k = Math.min(1, dt * 8.5);
      yawCurrent += (yawTarget - yawCurrent) * k;
      pitchCurrent += (pitchTarget - pitchCurrent) * k;
      if (Math.abs(yawTarget - yawCurrent) < 0.04) yawCurrent = yawTarget;
      if (Math.abs(pitchTarget - pitchCurrent) < 0.02) pitchCurrent = pitchTarget;
    }

    joltVelY += (-joltY * 140 - joltVelY * 13) * dt;
    joltY += joltVelY * dt;
    joltVelX += (-joltX * 150 - joltVelX * 14) * dt;
    joltX += joltVelX * dt;
    joltRot *= Math.pow(0.04, dt);

    let vibX = 0, vibY = 0, vibRot = 0;
    if (phase === "RIDING" && rideVibIntensity > 0) {
      vibX = (Math.sin(ts * 0.055) * 0.85 + Math.cos(ts * 0.13) * 0.55) * rideVibIntensity;
      vibY = (Math.sin(ts * 0.082) * 1.15 + Math.cos(ts * 0.19) * 0.65) * rideVibIntensity;
      vibRot = Math.sin(ts * 0.041) * 0.18 * rideVibIntensity;

      flickerCooldown -= dt;
      if (flickerCooldown <= 0) {
        flickerCooldown = (state.shaft === "B" ? 1.4 : 3.2) + Math.random() * 3.5;
        if (Math.random() < (state.shaft === "B" ? 0.55 : 0.28)) {
          if (ceilFixtureEl) ceilFixtureEl.classList.add("dim");
          if (ceilingFlickerEl) ceilingFlickerEl.classList.add("flicker-dim");
          if (window.YomiAudio && window.YomiAudio.playFlickerSnap) window.YomiAudio.playFlickerSnap();
          after(90 + Math.random() * 140, () => {
            if (ceilFixtureEl) ceilFixtureEl.classList.remove("dim");
            if (ceilingFlickerEl) ceilingFlickerEl.classList.remove("flicker-dim");
          });
        }
      }
      blackoutCooldown -= dt;
      if (blackoutCooldown <= 0 && state.ride >= 2) {
        blackoutCooldown = 16 + Math.random() * 18;
        if (Math.random() < (state.shaft === "B" ? 0.42 : 0.18)) {
          triggerCeilingOutage(850 + Math.random() * 750);
        }
      }
    }

    const breathY = phase === "TITLE" ? 0 : Math.sin(ts * 0.00145) * 2.4;
    applyRigTransform(breathY, joltX + vibX, joltY + vibY, joltRot + vibRot);

    if (Math.abs(doorGap - doorTarget) > 0.002) {
      const rate = doorStyle === "rusty" ? 1.55 : doorStyle === "dreamcore" ? 1.7 : 2.8;
      const step = rate * dt;
      if (doorGap < doorTarget) doorGap = Math.min(doorTarget, doorGap + step);
      else doorGap = Math.max(doorTarget, doorGap - step);
      setDoorsPosition(doorGap);
    }

    if (shaftSpeed !== 0) {
      shaftOffsetY = (shaftOffsetY + shaftSpeed * dt * 260) % 512;
      shaftScrollEl.style.backgroundPosition = `0 ${shaftOffsetY.toFixed(1)}px`;
    }
    if (shaftLateral !== 0) {
      shaftOffsetX = (shaftOffsetX + shaftLateral * dt * 260) % 512;
      shaftScrollHEl.style.backgroundPosition = `${shaftOffsetX.toFixed(1)}px 0`;
    }

    requestAnimationFrame(tick);
  }

  function startGame() {
    if (phase !== "TITLE") return;
    phase = "ENTERING";
    titleScreenEl.classList.add("entering");
    if (introAudioEl) { try { introAudioEl.pause(); } catch {} }
    if (window.YomiAudio && window.YomiAudio.ensure) {
      try { window.YomiAudio.ensure(); } catch {}
    }
    after(720, () => {
      titleScreenEl.classList.add("hidden");
      setWall(1, false);
      updateMood();
      updatePanelIndicators();
      updateFloorButtonGlows();
      updateMirrorVisuals();
      drawShaftMap();
      startRide(4800);
    });
  }

  titleScreenEl.addEventListener("pointerup", startGame);
  titleScreenEl.addEventListener("click", startGame);
  if (titleVideoEl) {
    const p = titleVideoEl.play();
    if (p && p.catch) p.catch(() => {});
  }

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

  requestAnimationFrame(tick);

  const api = {
    getState: () => ({
      ...state,
      phase,
      currentWall,
      yaw: Number(yawCurrent.toFixed(1)),
      pitch: Number(pitchCurrent.toFixed(1)),
      doorGap,
      currentSceneId: currentScene.id,
      videoSrc: sceneVideoEl.getAttribute("src"),
      videoTime: sceneVideoEl.currentTime,
      videoPaused: sceneVideoEl.paused,
      loadedMusic: window.YomiAudio && window.YomiAudio.getLoadedMusic ? window.YomiAudio.getLoadedMusic() : [],
      musicPlaying: window.YomiAudio && window.YomiAudio.isMusicPlaying ? window.YomiAudio.isMusicPlaying() : false,
    }),
    startGame,
    setWall: (w) => setWall(w, false),
    setAngle: (yaw, pitch = 0) => setAngle(yaw, pitch, true),
    pressFloor: (f) => handleFloorPress(f),
    pressOpen: pressOpenBtn,
    pressClose: pressCloseBtn,
    pullEmergencyLever: triggerEmergencyFullReset,
    setLeverPulledForShot: (pulled) => wallRightEl.classList.toggle("lever-pulled", !!pulled),
    fastRide: (ms = 500) => startRide(ms),
    setDoorsForShot: (g) => { doorTarget = g; setDoorsPosition(g); },
    triggerBlackout: (ms = 1100) => triggerCeilingOutage(ms),
    triggerHorrorMusic: (mood = "dread") => window.YomiAudio && window.YomiAudio.playOccasionalJpMusic ? window.YomiAudio.playOccasionalJpMusic(mood, true) : false,
    forceEnding: (id) => { if (ENDINGS[id]) { loadSceneVideo(ENDINGS[id].video); setDoorsPosition(1); showEnding(ENDINGS[id]); } },
  };
  window.__YOMI_V60__ = api;
  window.__YOMI_V51__ = api;
})();
