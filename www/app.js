(() => {
  const STORAGE_KEY = "yomi_proto_v1";

  const stage = document.getElementById("stage");
  const hud = document.getElementById("hud");
  const titleScreen = document.getElementById("title-screen");
  const dreamScreen = document.getElementById("dream-screen");
  const dreamRunEl = document.getElementById("dream-run");
  const dreamCodeEl = document.getElementById("dream-code");
  const dreamCanvas = document.getElementById("dream-canvas");

  const sceneImg = document.getElementById("scene-img");
  const sceneVideo = document.getElementById("scene-video");
  const corridorTint = document.getElementById("corridor-tint");
  const doorLeft = document.getElementById("door-left");
  const doorRight = document.getElementById("door-right");
  const elevatorFrame = document.getElementById("elevator-frame");
  const ledFloor = document.getElementById("led-floor");
  const ledArrow = document.getElementById("led-arrow");
  const ledPower = document.getElementById("led-power");
  const ledWard = document.getElementById("led-ward");
  const ledCurse = document.getElementById("led-curse");
  const flickerLayer = document.getElementById("flicker-layer");

  const btnStart = document.getElementById("btn-start");
  const btnClose = document.getElementById("btn-close");
  const jamTicks = document.getElementById("jam-ticks");
  const tickEls = Array.from(jamTicks.querySelectorAll(".jtick"));
  const whisperEl = document.getElementById("whisper");

  const tabSide = document.getElementById("tab-side");
  const tabFront = document.getElementById("tab-front");
  const btnLever = document.getElementById("btn-lever");
  const btnMirror = document.getElementById("btn-mirror");

  const ENCOUNTERS = [
    {
      id: "guard",
      kind: "helpful",
      image: "assets/scene_guard.png",
      video: null,
      ambience: "horror",
      durationMs: 7600,
      closeMode: "normal",
      cue: "Ruhige Schritte. Eine Taschenlampe tastet den Flur ab.",
      allowCue: "Er nickt stumm. Die Steuerung fühlt sich ruhiger an.",
      denyCue: "Die Tür schließt sich vor seinem Blick.",
      deltaAllow: { surreal: -0.08, mood: 0.22, liminal: -0.05 },
      deltaDeny: { surreal: 0.12, mood: -0.14, liminal: 0.08 },
    },
    {
      id: "tricky",
      kind: "tricky",
      image: "assets/scene_tricky.png",
      video: null,
      ambience: "horror",
      durationMs: 7200,
      closeMode: "delayed",
      cue: "Sie lächelt. Ihr Schatten zeigt in die falsche Richtung.",
      allowCue: "Kälte zieht in die Kabine. Das Licht wird schwächer.",
      denyCue: "Ihr Lächeln bleibt hinter dem Stahl.",
      deltaAllow: { surreal: 0.25, mood: -0.28, liminal: 0.1 },
      deltaDeny: { surreal: 0.05, mood: 0.06, liminal: 0.04 },
    },
    {
      id: "liminal_hall",
      kind: "liminal",
      image: "assets/scene_liminal.png",
      video: null,
      ambience: "liminal",
      durationMs: 8400,
      closeMode: "normal",
      cue: "Niemand da. Nur feuchte Kacheln und eine ferne Durchsage.",
      allowCue: "Das leere Echo bleibt noch lange in deinen Ohren.",
      denyCue: "Selbst hinter der Tür hörst du das ferne Brummen.",
      deltaAllow: { surreal: 0.22, mood: 0.0, liminal: 0.34 },
      deltaDeny: { surreal: 0.08, mood: -0.06, liminal: 0.18 },
    },
    {
      id: "threat_flicker",
      kind: "threat_flicker",
      image: "assets/scene_threat_far.png",
      imageNear: "assets/scene_threat_near.png",
      video: null,
      ambience: "horror",
      durationMs: 8800,
      closeMode: "jammed",
      tapsRequired: 12,
      needsPowerReset: true,
      cue: "Es rührt sich nicht — solange das Licht brennt.",
      denyCue: "Ein dumpfer Schlag gegen den Stahl. Gerade noch zu.",
      deltaDeny: { surreal: 0.16, mood: -0.12, liminal: 0.06 },
    },
    {
      id: "threat_sprint",
      kind: "threat_sprint",
      image: "assets/scene_threat_far.png",
      imageNear: "assets/scene_threat_near.png",
      video: null,
      ambience: "silence",
      durationMs: 6800,
      closeMode: "jammed",
      tapsRequired: 14,
      needsPowerReset: false,
      cue: "Plötzliche Stille. Der Knopf klemmt — schnell drücken!",
      denyCue: "Fingernägel kratzen kurz am Türspalt.",
      deltaDeny: { surreal: 0.18, mood: -0.18, liminal: 0.04 },
    },
    {
      id: "pleasant_corridor",
      kind: "pleasant",
      image: "assets/scene_pleasant.png",
      video: null,
      ambience: "pleasant",
      durationMs: 7800,
      closeMode: "normal",
      cue: "Warmes Laternenlicht und leiser Regen. Seltsam friedlich.",
      allowCue: "Für einen Moment fällt die Anspannung ab.",
      denyCue: "Die Wärme verschwindet hinter dem kalten Metall.",
      deltaAllow: { surreal: 0.1, mood: 0.36, liminal: 0.08 },
      deltaDeny: { surreal: 0.06, mood: -0.1, liminal: 0.05 },
    },
  ];

  let state = loadState();
  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved && typeof saved.run === "number") return saved;
    } catch {}
    return {
      run: 1,
      floor: 1,
      surreal: 0,
      mood: -0.1,
      liminal: 0.1,
      ward: 0,
      curse: 0,
      smoothBtn: 0,
      history: [],
    };
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  let phase = "title";
  let sideOpen = false;
  let currentEncounter = null;
  let doorOpenAmount = 0;
  let doorTarget = 0;
  let approachProgress = 0;
  let threatStage = 0;
  let powerDown = false;
  let forcedWaitUntil = 0;
  let delayTimer = null;
  let tapsDone = 0;
  let tapsNeeded = 12;
  let flickerCooldown = 0;
  let blackoutActive = false;
  let whisperTimer = null;
  let floorIndexInRun = 0;
  let lastFrameTs = 0;
  let shakeAmp = 0;

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function showWhisper(text, ms = 3200) {
    if (whisperTimer) clearTimeout(whisperTimer);
    whisperEl.textContent = text;
    whisperEl.classList.add("visible");
    whisperTimer = setTimeout(() => whisperEl.classList.remove("visible"), ms);
  }

  function updateStatusLeds() {
    ledPower.className = "mini-led " + (powerDown ? "danger" : "on");
    ledWard.className = "mini-led " + (state.ward > 0 ? "ward" : "");
    ledCurse.className = "mini-led " + (state.curse > 0 ? "warn" : "");
    tabSide.classList.toggle("alert", powerDown);
    btnLever.classList.toggle("needs-pull", powerDown);
    btnLever.classList.toggle("pulled", !powerDown);
  }

  function updateElevatorMutation() {
    let src = "assets/elevator_frame.png";
    if (state.liminal >= 0.52) {
      src = "assets/elevator_mut_surreal.png";
    } else if (state.run >= 3 || state.surreal >= 0.55 || state.mood <= -0.55) {
      src = "assets/elevator_mut_rust.png";
    } else if (state.run >= 2 || state.curse > 0 || state.surreal >= 0.25) {
      src = "assets/elevator_mut_damp.png";
    }
    if (!elevatorFrame.src.endsWith(src)) {
      elevatorFrame.src = src;
    }
  }

  function formatFloorLabel(floorNum) {
    if (state.surreal > 0.45 && Math.random() < 0.28) {
      const glitches = ["B44", "B?", "B00", "B--"];
      return glitches[Math.floor(Math.random() * glitches.length)];
    }
    return "B" + floorNum;
  }

  function setCloseButtonVisual(mode) {
    btnClose.classList.remove("ready", "delayed", "jammed", "locked");
    btnClose.classList.add(mode);
    const showTicks = mode === "jammed";
    jamTicks.classList.toggle("visible", showTicks);
    if (showTicks) {
      const ratio = tapsDone / Math.max(1, tapsNeeded);
      const lit = Math.round(ratio * tickEls.length);
      tickEls.forEach((el, idx) => el.classList.toggle("lit", idx < lit));
    }
  }

  function applyDoorPositions() {
    const pct = doorOpenAmount * 94;
    doorLeft.style.transform = "translateX(" + (-pct) + "%)";
    doorRight.style.transform = "translateX(" + pct + "%)";
  }

  function setSideView(open) {
    sideOpen = open;
    stage.classList.toggle("show-side", open);
    tabSide.classList.toggle("hidden", open);
    tabFront.classList.toggle("hidden", !open);
  }

  function setSceneMedia(enc, useNear = false) {
    const imgSrc = useNear && enc.imageNear ? enc.imageNear : enc.image;
    if (enc.video && !useNear) {
      sceneImg.classList.add("hidden");
      sceneVideo.classList.remove("hidden");
      if (sceneVideo.src !== enc.video) {
        sceneVideo.src = enc.video;
        sceneVideo.play().catch(() => {});
      }
    } else {
      sceneVideo.classList.add("hidden");
      sceneImg.classList.remove("hidden");
      const curSrc = sceneImg.getAttribute("src") || "";
      if (!curSrc.endsWith(imgSrc)) {
        sceneImg.src = imgSrc;
      }
    }

    if (enc.kind === "liminal") {
      corridorTint.style.background =
        "radial-gradient(ellipse at 50% 45%, rgba(120,210,215,0.06) 20%, rgba(0,12,14,0.52) 100%)";
    } else if (enc.kind === "pleasant") {
      corridorTint.style.background =
        "radial-gradient(ellipse at 50% 45%, rgba(255,180,95,0.08) 25%, rgba(12,6,2,0.44) 100%)";
    } else {
      corridorTint.style.background =
        "radial-gradient(ellipse at 50% 45%, transparent 32%, rgba(0,0,0,0.58) 100%)";
    }
  }

  function pickNextEncounter() {
    if (state.run === 1 && floorIndexInRun < 6) {
      const order = ["guard", "tricky", "liminal_hall", "threat_flicker", "pleasant_corridor", "threat_sprint"];
      return ENCOUNTERS.find((e) => e.id === order[floorIndexInRun]);
    }
    const weights = ENCOUNTERS.map((e) => {
      let w = 1.0;
      if (e.kind === "liminal") w += state.liminal * 2.2;
      if (e.kind === "pleasant") w += Math.max(0, state.mood + 0.35) * 1.8;
      if (e.kind === "threat_flicker" || e.kind === "threat_sprint") w += Math.max(0, -state.mood + 0.35) * 1.6 + Math.max(0, state.surreal) * 0.8;
      if (e.kind === "tricky") w += Math.max(0, state.surreal + 0.25) * 1.4;
      if (currentEncounter && e.id === currentEncounter.id) w *= 0.2;
      return Math.max(0.15, w);
    });
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < ENCOUNTERS.length; i++) {
      r -= weights[i];
      if (r <= 0) return ENCOUNTERS[i];
    }
    return ENCOUNTERS[0];
  }

  function shiftDream(delta) {
    if (!delta) return;
    state.surreal = clamp(state.surreal + (delta.surreal || 0), -1, 1);
    state.mood = clamp(state.mood + (delta.mood || 0), -1, 1);
    state.liminal = clamp(state.liminal + (delta.liminal || 0), 0, 1);
    saveState();
  }

  function beginDescent() {
    phase = "descending";
    if (delayTimer) { clearTimeout(delayTimer); delayTimer = null; }
    setSideView(false);
    powerDown = false;
    blackoutActive = false;
    flickerLayer.style.opacity = "0";
    YomiAudio.setHeartbeat(0);
    YomiAudio.setMotor(true);
    setCloseButtonVisual("locked");
    updateElevatorMutation();
    updateStatusLeds();

    doorTarget = 0;
    ledArrow.style.opacity = "1";

    setTimeout(() => {
      if (phase !== "descending") return;
      ledFloor.textContent = formatFloorLabel(state.floor);
      YomiAudio.setMotor(false);
      YomiAudio.playBing(state.surreal > 0.35 ? -0.04 : 0);
      openFloor();
    }, 1500);
  }

  function openFloor() {
    currentEncounter = pickNextEncounter();
    floorIndexInRun++;
    phase = "open";
    approachProgress = 0;
    threatStage = 0;
    tapsDone = 0;
    flickerCooldown = 1400;

    let mode = currentEncounter.closeMode;
    tapsNeeded = currentEncounter.tapsRequired || 12;
    if (state.curse > 0 && mode === "normal" && Math.random() < 0.45) {
      mode = "delayed";
    }
    if (state.curse > 0 && mode === "jammed") {
      tapsNeeded = Math.min(15, tapsNeeded + 2);
    }
    if (state.smoothBtn > 0 && mode === "delayed") {
      mode = "normal";
      state.smoothBtn--;
    }

    currentEncounter._effectiveMode = mode;
    powerDown = Boolean(currentEncounter.needsPowerReset || (state.curse > 1 && Math.random() < 0.3));

    forcedWaitUntil = 0;
    if (floorIndexInRun >= 3 && mode !== "jammed" && !powerDown && Math.random() < 0.25) {
      forcedWaitUntil = performance.now() + 2300;
      showWhisper("Tür-Reset … kurz warten.");
    } else if (powerDown) {
      showWhisper("Stromabfall — nach rechts zum Not-Hebel!");
    } else {
      showWhisper(currentEncounter.cue);
    }

    setSceneMedia(currentEncounter, false);
    YomiAudio.setAmbience(currentEncounter.ambience);
    YomiAudio.playDoorSlide(0.9, 0.95);
    doorTarget = 1;

    if (powerDown || forcedWaitUntil > performance.now()) {
      setCloseButtonVisual("locked");
    } else {
      setCloseButtonVisual(mode === "jammed" ? "jammed" : mode === "delayed" ? "delayed" : "ready");
    }

    if (mode === "jammed") {
      YomiAudio.setHeartbeat(96);
    }

    updateStatusLeds();
  }

  function triggerBlackout(ms = 340, onDark = null) {
    blackoutActive = true;
    flickerLayer.style.opacity = "0.98";
    YomiAudio.playFlickerSnap();
    setTimeout(() => {
      if (onDark) onDark();
    }, Math.floor(ms * 0.45));
    setTimeout(() => {
      blackoutActive = false;
      flickerLayer.style.opacity = "0";
    }, ms);
  }

  function finishFloorClosed() {
    if (phase !== "open" && phase !== "closing") return;
    phase = "closing";
    if (delayTimer) { clearTimeout(delayTimer); delayTimer = null; }
    doorTarget = 0;
    YomiAudio.playDoorSlide(0.75, 1.08);
    YomiAudio.setHeartbeat(0);
    setCloseButtonVisual("locked");

    if (currentEncounter && currentEncounter.denyCue) {
      showWhisper(currentEncounter.denyCue, 2200);
    }
    shiftDream(currentEncounter && currentEncounter.deltaDeny);
    state.floor++;
    saveState();

    setTimeout(() => {
      if (phase === "closing") beginDescent();
    }, 900);
  }

  function resolveVisitorEntered() {
    if (phase !== "open") return;
    const enc = currentEncounter;

    if (enc.kind === "helpful") {
      state.smoothBtn = Math.min(3, state.smoothBtn + 1);
      state.ward = Math.min(2, state.ward + 1);
      state.curse = Math.max(0, state.curse - 1);
      showWhisper(enc.allowCue, 2600);
      shiftDream(enc.deltaAllow);
      closeAndContinue();
    } else if (enc.kind === "tricky") {
      state.curse = Math.min(3, state.curse + 1);
      showWhisper(enc.allowCue, 2800);
      shiftDream(enc.deltaAllow);
      triggerBlackout(260);
      closeAndContinue();
    } else if (enc.kind === "liminal") {
      showWhisper(enc.allowCue, 2600);
      shiftDream(enc.deltaAllow);
      closeAndContinue();
    } else if (enc.kind === "pleasant") {
      state.curse = Math.max(0, state.curse - 1);
      showWhisper(enc.allowCue, 2600);
      shiftDream(enc.deltaAllow);
      closeAndContinue();
    } else {
      if (state.ward > 0) {
        state.ward--;
        saveState();
        updateStatusLeds();
        shakeAmp = 12;
        YomiAudio.playThud();
        showWhisper("Dein Schutz bricht — die Tür reißt sich zu!", 2400);
        shiftDream({ surreal: 0.25, mood: -0.25, liminal: 0.1 });
        closeAndContinue();
      } else {
        triggerRunCollapse();
      }
    }
  }

  function closeAndContinue() {
    phase = "closing";
    doorTarget = 0;
    YomiAudio.playDoorSlide(0.8, 1.0);
    YomiAudio.setHeartbeat(0);
    setCloseButtonVisual("locked");
    state.floor++;
    saveState();
    setTimeout(() => {
      if (phase === "closing") beginDescent();
    }, 1050);
  }

  function triggerRunCollapse() {
    phase = "dream_transition";
    if (delayTimer) { clearTimeout(delayTimer); delayTimer = null; }
    setSideView(false);
    YomiAudio.setHeartbeat(0);
    YomiAudio.setAmbience("none");
    YomiAudio.setMotor(false);
    YomiAudio.playThud();
    flickerLayer.style.opacity = "1";
    hud.classList.add("hidden");

    state.run++;
    state.floor = 1;
    state.surreal = clamp(state.surreal + 0.18, -1, 1);
    state.mood = clamp(state.mood - 0.12, -1, 1);
    floorIndexInRun = 0;
    saveState();

    setTimeout(() => {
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
        hud.classList.remove("hidden");
        doorOpenAmount = 0;
        doorTarget = 0;
        applyDoorPositions();
        beginDescent();
      }, 2700);
    }, 900);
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
    c.strokeStyle = "rgba(110, 210, 215, 0.4)";
    c.setLineDash([4, 4]);
    c.beginPath();
    c.arc(w / 2, h / 2, ringR, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);

    const px = w / 2 + state.surreal * (w * 0.38);
    const py = h / 2 - state.mood * (h * 0.38);

    c.strokeStyle = "rgba(255, 58, 50, 0.35)";
    c.beginPath(); c.moveTo(px, 0); c.lineTo(px, h); c.stroke();
    c.beginPath(); c.moveTo(0, py); c.lineTo(w, py); c.stroke();

    const grad = c.createRadialGradient(px, py, 1, px, py, 18);
    grad.addColorStop(0, "rgba(255, 55, 48, 1)");
    grad.addColorStop(0.4, "rgba(255, 40, 35, 0.5)");
    grad.addColorStop(1, "rgba(255, 40, 35, 0)");
    c.fillStyle = grad;
    c.beginPath();
    c.arc(px, py, 18, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = "#ff4038";
    c.beginPath();
    c.arc(px, py, 3.5, 0, Math.PI * 2);
    c.fill();
  }

  function handleClosePress() {
    if (phase !== "open") return;
    if (sideOpen) {
      setSideView(false);
      return;
    }

    const now = performance.now();
    if (powerDown) {
      YomiAudio.playButtonClick(true);
      showWhisper("Kein Strom — nach rechts zum Not-Hebel!", 1800);
      return;
    }
    if (now < forcedWaitUntil) {
      YomiAudio.playButtonClick(true);
      return;
    }

    const mode = currentEncounter._effectiveMode;

    if (mode === "normal") {
      YomiAudio.playButtonClick(false);
      finishFloorClosed();
    } else if (mode === "delayed") {
      YomiAudio.playButtonClick(true);
      if (!delayTimer) {
        setCloseButtonVisual("delayed");
        showWhisper("Knopf reagiert verzögert …", 1500);
        delayTimer = setTimeout(() => {
          delayTimer = null;
          if (phase === "open") finishFloorClosed();
        }, 1450);
      }
    } else if (mode === "jammed") {
      tapsDone++;
      YomiAudio.playButtonClick(true);
      shakeAmp = 4.5;
      const ratio = clamp(tapsDone / tapsNeeded, 0, 1);
      doorTarget = 1 - ratio * 0.85;
      YomiAudio.setHeartbeat(104 + Math.round(ratio * 58));
      setCloseButtonVisual("jammed");

      if (tapsDone >= tapsNeeded) {
        finishFloorClosed();
      }
    }
  }

  btnLever.addEventListener("click", () => {
    YomiAudio.playLeverClank();
    if (powerDown) {
      powerDown = false;
      updateStatusLeds();
      const mode = (currentEncounter && currentEncounter._effectiveMode) || "normal";
      setCloseButtonVisual(mode === "jammed" ? "jammed" : mode === "delayed" ? "delayed" : "ready");
      showWhisper("Strom wieder da — zurück zur Tür!", 1800);
      setTimeout(() => {
        if (sideOpen && phase === "open") setSideView(false);
      }, 650);
    } else {
      showWhisper("Hebel sitzt fest.", 1300);
    }
  });

  btnMirror.addEventListener("click", () => {
    YomiAudio.playFlickerSnap();
    shiftDream({ surreal: 0.14, liminal: 0.16 });
    triggerBlackout(220);
    showWhisper("Im Spiegel bewegt sich etwas einen Takt zu spät.", 2200);
  });

  tabSide.addEventListener("click", () => {
    if (phase === "open" || phase === "descending") setSideView(true);
  });
  tabFront.addEventListener("click", () => setSideView(false));
  btnClose.addEventListener("click", handleClosePress);

  let touchStartX = 0;
  let touchStartY = 0;
  document.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener("touchend", (e) => {
    if (phase !== "open" && phase !== "descending") return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartX;
    const dy = Math.abs(t.clientY - touchStartY);
    if (Math.abs(dx) > 48 && dy < 80) {
      if (dx < 0 && !sideOpen) setSideView(true);
      else if (dx > 0 && sideOpen) setSideView(false);
    }
  }, { passive: true });

  btnStart.addEventListener("click", () => {
    YomiAudio.ensure();
    titleScreen.classList.add("hidden");
    hud.classList.remove("hidden");
    updateElevatorMutation();
    updateStatusLeds();
    beginDescent();
  });

  function tick(ts) {
    const dt = Math.min(0.05, (ts - (lastFrameTs || ts)) / 1000);
    lastFrameTs = ts;

    if (phase === "open" && currentEncounter && currentEncounter._effectiveMode === "jammed" && tapsDone > 0 && tapsDone < tapsNeeded) {
      doorTarget = Math.min(1, doorTarget + dt * 0.14);
    }
    const doorSpeed = phase === "closing" ? 3.2 : 2.3;
    doorOpenAmount += (doorTarget - doorOpenAmount) * Math.min(1, dt * doorSpeed * 3.2);
    if (Math.abs(doorTarget - doorOpenAmount) < 0.002) doorOpenAmount = doorTarget;
    applyDoorPositions();

    if (phase === "open" && forcedWaitUntil > 0 && ts >= forcedWaitUntil && !powerDown) {
      forcedWaitUntil = 0;
      const mode = currentEncounter._effectiveMode;
      setCloseButtonVisual(mode === "jammed" ? "jammed" : mode === "delayed" ? "delayed" : "ready");
    }

    if (phase === "open" && currentEncounter) {
      const lookAwayMult = sideOpen ? 1.85 : 1.0;
      const step = (dt * 1000 * lookAwayMult) / currentEncounter.durationMs;
      approachProgress = Math.min(1, approachProgress + step);

      if (currentEncounter.kind === "threat_flicker") {
        flickerCooldown -= dt * 1000 * (sideOpen ? 1.5 : 1.0);
        if (flickerCooldown <= 0 && threatStage < 2) {
          flickerCooldown = 2100 + Math.random() * 900;
          triggerBlackout(340, () => {
            if (phase !== "open") return;
            threatStage++;
            if (threatStage === 2) {
              setSceneMedia(currentEncounter, true);
              showWhisper("Es steht direkt vor dem Türspalt!", 1600);
            }
          });
        }
      } else if (currentEncounter.kind === "threat_sprint") {
        if (approachProgress > 0.42 && threatStage < 2) {
          threatStage = 2;
          setSceneMedia(currentEncounter, true);
          shakeAmp = 7;
        }
      }

      if (!blackoutActive && currentEncounter.kind !== "pleasant") {
        const curseProb = state.curse > 0 ? 0.032 : 0.011;
        if (Math.random() < curseProb) {
          flickerLayer.style.opacity = String(0.18 + Math.random() * 0.34);
          setTimeout(() => {
            if (!blackoutActive && phase === "open") flickerLayer.style.opacity = "0";
          }, 70 + Math.random() * 90);
        }
      }

      const swayX = Math.sin(ts * 0.0011) * 4;
      const swayY = Math.cos(ts * 0.00085) * 3;
      let zoom = 1.0;
      if (currentEncounter.kind === "threat_flicker") {
        zoom = threatStage === 0 ? 1.0 : threatStage === 1 ? 1.16 : 1.06;
      } else if (currentEncounter.kind === "liminal" || currentEncounter.kind === "pleasant") {
        zoom = 1.0 + approachProgress * 0.06;
      } else {
        zoom = 1.0 + approachProgress * 0.19;
      }
      const shakeX = shakeAmp > 0.1 ? (Math.random() - 0.5) * shakeAmp : 0;
      const shakeY = shakeAmp > 0.1 ? (Math.random() - 0.5) * shakeAmp : 0;
      shakeAmp *= Math.pow(0.05, dt);

      const mediaEl = sceneVideo.classList.contains("hidden") ? sceneImg : sceneVideo;
      mediaEl.style.transform =
        "translate3d(" + (swayX + shakeX).toFixed(1) + "px, " + (swayY + shakeY).toFixed(1) + "px, 0) scale(" + zoom.toFixed(4) + ")";

      if (approachProgress >= 1) {
        resolveVisitorEntered();
      }
    } else if (phase === "descending") {
      const vx = (Math.random() - 0.5) * 1.4;
      const vy = Math.sin(ts * 0.025) * 1.1;
      elevatorFrame.style.transform = "translate3d(" + vx.toFixed(1) + "px, " + vy.toFixed(1) + "px, 0)";
    } else {
      elevatorFrame.style.transform = "translate3d(0,0,0)";
    }

    requestAnimationFrame(tick);
  }

  window.__yomiDebug = {
    getState: () => ({
      phase,
      sideOpen,
      floor: state.floor,
      run: state.run,
      encounter: currentEncounter && currentEncounter.id,
      tapsDone,
      tapsNeeded,
      powerDown,
      surreal: state.surreal,
      mood: state.mood,
      liminal: state.liminal,
    }),
    forceCollapse: () => triggerRunCollapse(),
    jumpEncounter: (id, useNear = false) => {
      const enc = ENCOUNTERS.find((e) => e.id === id);
      if (!enc) return;
      currentEncounter = enc;
      phase = "open";
      approachProgress = 0.2;
      threatStage = useNear ? 2 : 0;
      tapsDone = 0;
      tapsNeeded = enc.tapsRequired || 12;
      enc._effectiveMode = enc.closeMode;
      powerDown = Boolean(enc.needsPowerReset && !useNear);
      forcedWaitUntil = 0;
      doorOpenAmount = 1;
      doorTarget = 1;
      applyDoorPositions();
      ledFloor.textContent = formatFloorLabel(state.floor);
      setSceneMedia(enc, useNear);
      setCloseButtonVisual(powerDown ? "locked" : enc.closeMode === "jammed" ? "jammed" : enc.closeMode === "delayed" ? "delayed" : "ready");
      updateStatusLeds();
      showWhisper(enc.cue, 4000);
    },
  };

  applyDoorPositions();
  requestAnimationFrame(tick);
})();
