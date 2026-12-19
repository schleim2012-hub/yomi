// YOMI v0.4 — Psychoakustik-Engine (7 organische ElevenLabs-SFX + rotierende Klang-Bänke + psychologischer Kontrast)
window.YomiAudio = (() => {
  let ctx = null;
  let master = null;
  let cabinBus = null;
  let corridorBus = null;
  let corridorLP = null;
  let corridorVerb = null;
  let corridorVerbGain = null;
  let subOscA = null;
  let subOscB = null;
  let subGain = null;
  let neonOscA = null;
  let neonOscB = null;
  let neonGain = null;
  let motorNode = null;
  let motorGain = null;
  let rumbleSrc = null;
  let rumbleGain = null;
  let liminalSrc = null;
  let liminalGain = null;

  let shepardOscs = [];
  let shepardTimer = null;
  let shepardGain = null;

  let ambienceTimer = null;
  let ambienceMode = "horror";
  let ambienceNodes = [];
  let heartbeatTimer = null;
  let deadUntil = 0;
  let deadSaved = null;

  let doorOpen = 0;
  let depthLevel = 0;
  // Rotierende Klang-Bänke: 0 = Kalt-Mechanisch, 1 = Sanft-Verstörend, 2 = Druck-Stille
  let soundBank = 0;

  const SFX_PATHS = {
    door_slide: "assets/sfx/door_slide.mp3",
    chime: "assets/sfx/chime.mp3",
    elevator_rumble: "assets/sfx/elevator_rumble.mp3",
    sprint_steps: "assets/sfx/sprint_steps.mp3",
    liminal_hall: "assets/sfx/liminal_hall.mp3",
    whisper_glass: "assets/sfx/whisper_glass.mp3",
    button_clunk: "assets/sfx/button_clunk.mp3",
  };
  const buffers = {};
  let preloadStarted = false;

  function preloadBuffers() {
    if (preloadStarted || !ctx) return;
    preloadStarted = true;
    Object.keys(SFX_PATHS).forEach((key) => {
      fetch(SFX_PATHS[key])
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((ab) => (ab && ctx ? ctx.decodeAudioData(ab) : null))
        .then((buf) => {
          if (buf) buffers[key] = buf;
        })
        .catch(() => {});
    });
  }

  function playSample(key, {
    bus = "cabin",
    gain = 0.7,
    rate = 1.0,
    loop = false,
    offset = 0,
    duration = null,
    fadeIn = 0.015,
  } = {}) {
    if (!ctx || !buffers[key]) return null;
    if (deadUntil > performance.now() && bus === "corridor") return null;
    const src = ctx.createBufferSource();
    src.buffer = buffers[key];
    src.loop = loop;
    const bankRate = soundBank === 1 ? 1.04 : soundBank === 2 ? 0.91 : 1.0;
    const depthShift = 1 - Math.min(0.14, depthLevel * 0.09);
    src.playbackRate.value = Math.max(0.55, rate * bankRate * depthShift);

    const g = ctx.createGain();
    const t = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + fadeIn);

    src.connect(g);
    g.connect(bus === "corridor" ? corridorBus : cabinBus);
    if (duration != null && !loop) src.start(t, offset, duration);
    else src.start(t, offset);
    return { src, gain: g };
  }

  function makeNoiseBuffer(seconds = 2) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function makeImpulse(seconds, decay) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
    }
    return buf;
  }

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();

      master = ctx.createGain();
      master.gain.value = 0.88;
      master.connect(ctx.destination);

      cabinBus = ctx.createGain();
      cabinBus.gain.value = 0.92;
      cabinBus.connect(master);

      corridorBus = ctx.createGain();
      corridorLP = ctx.createBiquadFilter();
      corridorLP.type = "lowpass";
      corridorLP.frequency.value = 260;
      corridorLP.Q.value = 0.7;

      corridorVerb = ctx.createConvolver();
      corridorVerb.buffer = makeImpulse(2.6, 2.4);
      corridorVerbGain = ctx.createGain();
      corridorVerbGain.gain.value = 0.08;

      corridorBus.connect(corridorLP);
      corridorLP.connect(master);
      corridorLP.connect(corridorVerb);
      corridorVerb.connect(corridorVerbGain);
      corridorVerbGain.connect(master);

      subGain = ctx.createGain();
      subGain.gain.value = 0.075;
      subOscA = ctx.createOscillator();
      subOscB = ctx.createOscillator();
      subOscA.type = "sine";
      subOscB.type = "sine";
      subOscA.frequency.value = 32;
      subOscB.frequency.value = 33.4;
      subOscA.connect(subGain);
      subOscB.connect(subGain);
      subGain.connect(cabinBus);
      subOscA.start();
      subOscB.start();

      neonGain = ctx.createGain();
      neonGain.gain.value = 0.022;
      const neonBP = ctx.createBiquadFilter();
      neonBP.type = "bandpass";
      neonBP.frequency.value = 100;
      neonBP.Q.value = 2.0;
      neonOscA = ctx.createOscillator();
      neonOscB = ctx.createOscillator();
      neonOscA.type = "sawtooth";
      neonOscB.type = "sawtooth";
      neonOscA.frequency.value = 50;
      neonOscB.frequency.value = 51.5;
      neonOscA.connect(neonBP);
      neonOscB.connect(neonBP);
      neonBP.connect(neonGain);
      neonGain.connect(cabinBus);
      neonOscA.start();
      neonOscB.start();

      motorGain = ctx.createGain();
      motorGain.gain.value = 0.0001;
      const mLP = ctx.createBiquadFilter();
      mLP.type = "lowpass";
      mLP.frequency.value = 140;
      motorNode = ctx.createBufferSource();
      motorNode.buffer = makeNoiseBuffer(3);
      motorNode.loop = true;
      motorNode.connect(mLP);
      mLP.connect(motorGain);
      motorGain.connect(cabinBus);
      motorNode.start();

      preloadBuffers();
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return true;
  }

  function setSoundBank(bank) {
    soundBank = ((bank % 3) + 3) % 3;
    if (!ctx) return;
    const t = ctx.currentTime;
    if (soundBank === 0) {
      subOscA.frequency.setTargetAtTime(32 - depthLevel * 4, t, 0.5);
      subOscB.frequency.setTargetAtTime(33.4 - depthLevel * 3.5, t, 0.5);
      neonGain.gain.setTargetAtTime(0.022, t, 0.4);
    } else if (soundBank === 1) {
      // Unheimlich sanfte Bank: weicherer Grundton, fast kein Neon-Surren
      subOscA.frequency.setTargetAtTime(44, t, 0.5);
      subOscB.frequency.setTargetAtTime(44.6, t, 0.5);
      neonGain.gain.setTargetAtTime(0.006, t, 0.4);
    } else {
      // Druck-Stille: tiefer Infrabass-Druck
      subOscA.frequency.setTargetAtTime(26, t, 0.5);
      subOscB.frequency.setTargetAtTime(27.8, t, 0.5);
      neonGain.gain.setTargetAtTime(0.015, t, 0.4);
    }
  }

  function applyDoor() {
    if (!ctx) return;
    const t = ctx.currentTime;
    const freq = 240 + doorOpen * 6800;
    const verb = 0.05 + doorOpen * 0.42;
    corridorLP.frequency.setTargetAtTime(freq, t, 0.09);
    corridorVerbGain.gain.setTargetAtTime(verb, t, 0.12);
  }

  function setDoorOpen(amount) {
    doorOpen = Math.max(0, Math.min(1, amount));
    applyDoor();
  }

  function setDepth(level) {
    depthLevel = Math.max(0, Math.min(1, level));
    if (!ctx) return;
    const t = ctx.currentTime;
    subGain.gain.setTargetAtTime(0.075 + depthLevel * 0.06, t, 0.6);
  }

  function setMotor(moving) {
    if (!ensure()) return;
    const t = ctx.currentTime;
    motorGain.gain.setTargetAtTime(moving ? 0.08 : 0.008, t, 0.28);
    if (moving) {
      if (!rumbleSrc && buffers.elevator_rumble) {
        const s = playSample("elevator_rumble", { bus: "cabin", gain: 0.34, rate: 0.96, loop: true, fadeIn: 0.35 });
        if (s) { rumbleSrc = s.src; rumbleGain = s.gain; }
      } else if (rumbleGain) {
        rumbleGain.gain.setTargetAtTime(0.34, t, 0.3);
      }
      startShepard();
    } else {
      if (rumbleGain) rumbleGain.gain.setTargetAtTime(0.0001, t, 0.35);
      stopShepard(0.45);
    }
  }

  function startShepard() {
    if (!ctx || shepardTimer) return;
    shepardGain = ctx.createGain();
    shepardGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    shepardGain.gain.linearRampToValueAtTime(0.036 + depthLevel * 0.018, ctx.currentTime + 0.6);
    shepardGain.connect(cabinBus);
    const N = 4;
    shepardOscs = [];
    for (let i = 0; i < N; i++) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.connect(g);
      g.connect(shepardGain);
      o.start();
      shepardOscs.push({ o, g, phase: i / N });
    }
    shepardTimer = setInterval(() => {
      if (!ctx || !shepardOscs.length) return;
      const t = ctx.currentTime;
      for (const s of shepardOscs) {
        s.phase = (s.phase + 0.0085) % 1;
        const f = 55 * Math.pow(2, (1 - s.phase) * 3.2);
        const env = Math.sin(s.phase * Math.PI);
        s.o.frequency.setTargetAtTime(f, t, 0.06);
        s.g.gain.setTargetAtTime(env * env * 0.25, t, 0.06);
      }
    }, 65);
  }

  function stopShepard(fade = 0.5) {
    if (shepardTimer) { clearInterval(shepardTimer); shepardTimer = null; }
    if (shepardGain && ctx) {
      const t = ctx.currentTime;
      shepardGain.gain.setTargetAtTime(0.0001, t, fade * 0.35);
      const old = shepardOscs;
      shepardOscs = [];
      setTimeout(() => { for (const s of old) { try { s.o.stop(); } catch (_) {} } }, Math.round(fade * 1000) + 120);
    }
  }

  function playBing(detune = 0) {
    if (!ensure()) return;
    const rate = Math.pow(2, detune / 1200);
    if (playSample("chime", { bus: "cabin", gain: 0.62, rate })) return;
    const t = ctx.currentTime;
    const base = 784 * rate;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = base;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.2, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    o.connect(g);
    g.connect(cabinBus);
    o.start(t);
    o.stop(t + 1.5);
  }

  // Psychologischer Kontrast 1: unheimlich sanfter, beruhigender Fahrstuhl-Klang genau bei einer verstörenden Gestalt
  function playSoothingContrast() {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 987.77]; // Warmer Maj7-Akkord, ganz leicht zu langsam
    notes.forEach((f, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(f, t + idx * 0.22);
      o.frequency.linearRampToValueAtTime(f * 0.992, t + idx * 0.22 + 2.4);
      g.gain.setValueAtTime(0.0001, t + idx * 0.22);
      g.gain.linearRampToValueAtTime(0.065, t + idx * 0.22 + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.22 + 2.6);
      o.connect(g);
      g.connect(corridorBus);
      o.start(t + idx * 0.22);
      o.stop(t + idx * 0.22 + 2.7);
    });
  }

  // Psychologischer Kontrast 2: schneidender Spannungsaufbau, der in Totenstille auf einem leeren Flur abbricht
  function playTensionFakeout() {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sawtooth";
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(280, t);
    bp.frequency.exponentialRampToValueAtTime(1900, t + 1.55);
    bp.Q.value = 4.2;
    o.frequency.setValueAtTime(92, t);
    o.frequency.exponentialRampToValueAtTime(420, t + 1.55);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 1.52);
    g.gain.setValueAtTime(0.0001, t + 1.58);
    o.connect(bp);
    bp.connect(g);
    g.connect(cabinBus);
    o.start(t);
    o.stop(t + 1.62);
    setTimeout(() => deadSilence(2100), 1560);
  }

  function playDoorSlide(duration = 0.85, pitch = 1.0) {
    if (!ensure()) return;
    if (playSample("door_slide", { bus: "cabin", gain: 0.68, rate: pitch, duration: Math.min(2.0, duration + 0.35) })) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = makeNoiseBuffer(duration + 0.2);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(420 * pitch, t);
    bp.frequency.linearRampToValueAtTime(220 * pitch, t + duration);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.18, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    src.connect(bp); bp.connect(g); g.connect(cabinBus);
    src.start(t); src.stop(t + duration + 0.05);
  }

  function playButtonClick(jammed = false) {
    if (!ensure()) return;
    if (playSample("button_clunk", { bus: "cabin", gain: jammed ? 0.78 : 0.58, rate: jammed ? 0.78 : 1.04 })) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(jammed ? 160 : 540, t);
    o.frequency.exponentialRampToValueAtTime(jammed ? 68 : 190, t + 0.055);
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    o.connect(g); g.connect(cabinBus);
    o.start(t); o.stop(t + 0.08);
  }

  function playLeverClank() {
    if (!ensure()) return;
    playSample("button_clunk", { bus: "cabin", gain: 0.9, rate: 0.62 });
  }

  function playSprintSteps(rate = 1.05) {
    if (!ensure()) return;
    playSample("sprint_steps", { bus: "corridor", gain: 0.85, rate });
  }

  function playWhisperGlass() {
    if (!ensure()) return;
    playSample("whisper_glass", { bus: "corridor", gain: 0.72, rate: 0.96 });
  }

  function playFlickerSnap() {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = makeNoiseBuffer(0.08);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    src.connect(hp); hp.connect(g); g.connect(cabinBus);
    src.start(t); src.stop(t + 0.07);
  }

  function playThud() {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(92, t);
    o.frequency.exponentialRampToValueAtTime(24, t + 0.32);
    g.gain.setValueAtTime(0.55, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    o.connect(g); g.connect(cabinBus);
    o.start(t); o.stop(t + 0.42);
  }

  function playWaterDrip(hollow = false) {
    if (!ctx || deadUntil > performance.now()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    const startF = hollow ? 920 + Math.random() * 240 : 1400 + Math.random() * 400;
    o.frequency.setValueAtTime(startF, t);
    o.frequency.exponentialRampToValueAtTime(startF * 1.42, t + 0.045);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.08, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    o.connect(g); g.connect(corridorBus);
    o.start(t); o.stop(t + 0.16);
  }

  function playWindChime() {
    if (!ctx || deadUntil > performance.now()) return;
    const t = ctx.currentTime;
    const notes = [1046, 1175, 1397, 1568, 1760];
    const f = notes[Math.floor(Math.random() * notes.length)];
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.075, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    o.connect(g); g.connect(corridorBus);
    o.start(t); o.stop(t + 2.3);
  }

  function playWarpedMuzakNote() {
    if (!ctx || deadUntil > performance.now()) return;
    const t = ctx.currentTime;
    const scale = [261.6, 293.7, 329.6, 392.0, 440.0, 349.2];
    const f = scale[Math.floor(Math.random() * scale.length)] * (0.86 - depthLevel * 0.05);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(f, t);
    o.frequency.linearRampToValueAtTime(f * 0.96, t + 1.4);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.045, t + 0.18);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    o.connect(g); g.connect(corridorBus);
    o.start(t); o.stop(t + 1.7);
  }

  function stopAmbience() {
    if (ambienceTimer) { clearInterval(ambienceTimer); ambienceTimer = null; }
    for (const n of ambienceNodes) {
      try { if (n.stop) n.stop(); } catch (_) {}
      try { if (n.disconnect) n.disconnect(); } catch (_) {}
    }
    ambienceNodes = [];
    if (liminalSrc) {
      try { liminalSrc.stop(); } catch (_) {}
      liminalSrc = null;
      liminalGain = null;
    }
  }

  function setAmbience(mode) {
    ambienceMode = mode;
    if (!ensure()) return;
    stopAmbience();
    if (mode === "silence") return;

    if (mode === "liminal") {
      if (buffers.liminal_hall) {
        const s = playSample("liminal_hall", { bus: "corridor", gain: 0.65, rate: 0.95, loop: true, fadeIn: 0.5 });
        if (s) { liminalSrc = s.src; liminalGain = s.gain; }
      }
      ambienceTimer = setInterval(() => {
        if (Math.random() < 0.55) playWarpedMuzakNote();
        else playWaterDrip(true);
      }, 1700);
    } else if (mode === "pleasant") {
      const rain = ctx.createBufferSource();
      rain.buffer = makeNoiseBuffer(3);
      rain.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1100;
      bp.Q.value = 0.6;
      const rg = ctx.createGain();
      rg.gain.value = 0.045;
      rain.connect(bp); bp.connect(rg); rg.connect(corridorBus);
      rain.start();
      ambienceNodes.push(rain, rg);
      ambienceTimer = setInterval(() => {
        if (Math.random() < 0.65) playWindChime();
      }, 1600);
    } else {
      ambienceTimer = setInterval(() => {
        if (Math.random() < 0.6) playWaterDrip(false);
      }, 1850);
    }
  }

  function deadSilence(ms = 1600) {
    if (!ensure()) return;
    const now = performance.now();
    deadUntil = now + ms;
    const t = ctx.currentTime;
    if (!deadSaved) deadSaved = { sub: subGain.gain.value, neon: neonGain.gain.value };
    subGain.gain.setTargetAtTime(0.0001, t, 0.04);
    neonGain.gain.setTargetAtTime(0.0001, t, 0.03);
    if (liminalGain) liminalGain.gain.setTargetAtTime(0.0001, t, 0.04);
    setHeartbeat(0);
    setTimeout(() => {
      if (!ctx || performance.now() < deadUntil - 20) return;
      const rt = ctx.currentTime;
      if (deadSaved) {
        subGain.gain.setTargetAtTime(deadSaved.sub, rt, 0.15);
        neonGain.gain.setTargetAtTime(deadSaved.neon, rt, 0.15);
        deadSaved = null;
      }
      if (liminalGain) liminalGain.gain.setTargetAtTime(0.65, rt, 0.25);
    }, ms);
  }

  function setHeartbeat(bpm) {
    if (heartbeatTimer) { clearInterval(heartbeatTimer); heartbeatTimer = null; }
    if (!bpm || !ensure()) return;
    const pulse = () => {
      if (!ctx || deadUntil > performance.now()) return;
      const t = ctx.currentTime;
      [0, 0.17].forEach((off, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(i === 0 ? 58 : 48, t + off);
        o.frequency.exponentialRampToValueAtTime(28, t + off + 0.12);
        g.gain.setValueAtTime(i === 0 ? 0.22 : 0.14, t + off);
        g.gain.exponentialRampToValueAtTime(0.0001, t + off + 0.15);
        o.connect(g); g.connect(cabinBus);
        o.start(t + off); o.stop(t + off + 0.18);
      });
    };
    pulse();
    heartbeatTimer = setInterval(pulse, Math.round(60000 / bpm));
  }

  function pauseAll() { if (ctx && ctx.state === "running") ctx.suspend().catch(() => {}); }
  function resumeAll() { if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {}); }

  return {
    ensure,
    setSoundBank,
    setDoorOpen,
    setDepth,
    setMotor,
    playBing,
    playSoothingContrast,
    playTensionFakeout,
    playDoorSlide,
    playButtonClick,
    playLeverClank,
    playSprintSteps,
    playWhisperGlass,
    playFlickerSnap,
    playThud,
    setAmbience,
    stopAmbience,
    deadSilence,
    setHeartbeat,
    pauseAll,
    resumeAll,
    getLoadedSfx: () => Object.keys(buffers),
  };
})();
