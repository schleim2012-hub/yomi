/* YOMI v1.0 — Spatial Japanese Psycho-Horror Sound Engine
 * 8 organic ElevenLabs SFX/Ambient tracks (incl. intro_horror_drone.mp3)
 * + StereoPanner 3D spatial footsteps/breathing behind you
 * + Threat static hiss (rises when danger lurks outside)
 * + 3 rotating psycho-sound banks + soothing contrast + tension fakeout -> dead silence
 */
window.YomiAudio = (function () {
  "use strict";

  let ctx = null;
  let master = null;
  let corridorBus = null;
  let corridorLPF = null;
  let cabinBus = null;
  let reverb = null;
  let reverbGain = null;

  let subOscA = null;
  let subOscB = null;
  let subGain = null;
  let neonOsc = null;
  let neonGain = null;

  // Threat static interference (subtle radio-like hiss that swells when danger lurks)
  let staticSrc = null;
  let staticFilter = null;
  let staticGain = null;

  let rumbleSrc = null;
  let rumbleGain = null;
  let liminalSrc = null;
  let liminalGain = null;

  let doorOpen = false;
  let depthLevel = 0;
  let soundBank = 0;
  let started = false;
  let paused = false;

  let ambienceNodes = [];
  let ambienceTimer = null;
  let heartbeatTimer = null;

  // Preloaded ElevenLabs organic SFX buffers
  const SFX_MAP = {
    door_slide: "assets/sfx/door_slide.mp3",
    chime: "assets/sfx/chime.mp3",
    elevator_rumble: "assets/sfx/elevator_rumble.mp3",
    sprint_steps: "assets/sfx/sprint_steps.mp3",
    liminal_hall: "assets/sfx/liminal_hall.mp3",
    whisper_glass: "assets/sfx/whisper_glass.mp3",
    button_clunk: "assets/sfx/button_clunk.mp3",
  };
  const buffers = {};
  let loadingStarted = false;

  function makeImpulse(c, seconds, decay) {
    const rate = c.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = c.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        d[i] = (Math.random() * 2 - 1) * env * 0.45;
      }
    }
    return buf;
  }

  function makeNoiseBuffer(c, seconds) {
    const len = Math.floor(c.sampleRate * seconds);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function preloadSamples() {
    if (loadingStarted || !ctx) return;
    loadingStarted = true;
    Object.entries(SFX_MAP).forEach(([key, url]) => {
      fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((ab) => (ab ? ctx.decodeAudioData(ab) : null))
        .then((decoded) => {
          if (decoded) buffers[key] = decoded;
        })
        .catch(() => {});
    });
  }

  function startIntroTrack() {
    const el = document.getElementById("intro-audio");
    if (!el) return;
    el.volume = 0.62;
    const p = el.play();
    if (p && p.catch) p.catch(() => {});
  }

  function fadeOutIntroTrack(durationMs) {
    const el = document.getElementById("intro-audio");
    if (!el) return;
    const startVol = el.volume || 0.62;
    const steps = 18;
    const dt = (durationMs || 1100) / steps;
    let i = 0;
    const iv = setInterval(() => {
      i++;
      el.volume = Math.max(0, startVol * (1 - i / steps));
      if (i >= steps) {
        clearInterval(iv);
        try { el.pause(); } catch (_) {}
      }
    }, dt);
  }

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();

      master = ctx.createGain();
      master.gain.value = 0.86;
      master.connect(ctx.destination);

      cabinBus = ctx.createGain();
      cabinBus.gain.value = 1.0;
      cabinBus.connect(master);

      corridorLPF = ctx.createBiquadFilter();
      corridorLPF.type = "lowpass";
      corridorLPF.frequency.value = 340;
      corridorLPF.Q.value = 0.8;

      corridorBus = ctx.createGain();
      corridorBus.gain.value = 0.34;
      corridorBus.connect(corridorLPF);
      corridorLPF.connect(master);

      reverb = ctx.createConvolver();
      reverb.buffer = makeImpulse(ctx, 2.4, 2.9);
      reverbGain = ctx.createGain();
      reverbGain.gain.value = 0.32;
      corridorBus.connect(reverb);
      reverb.connect(reverbGain);
      reverbGain.connect(corridorLPF);

      // Sub-bass claustrophobic elevator drone
      subOscA = ctx.createOscillator();
      subOscA.type = "sine";
      subOscA.frequency.value = 44;
      subOscB = ctx.createOscillator();
      subOscB.type = "sine";
      subOscB.frequency.value = 46.8;
      subGain = ctx.createGain();
      subGain.gain.value = 0.095;
      subOscA.connect(subGain);
      subOscB.connect(subGain);
      subGain.connect(cabinBus);
      subOscA.start();
      subOscB.start();

      // Cold neon buzz
      neonOsc = ctx.createOscillator();
      neonOsc.type = "sawtooth";
      neonOsc.frequency.value = 100;
      const neonBP = ctx.createBiquadFilter();
      neonBP.type = "bandpass";
      neonBP.frequency.value = 120;
      neonBP.Q.value = 6;
      neonGain = ctx.createGain();
      neonGain.gain.value = 0.015;
      neonOsc.connect(neonBP);
      neonBP.connect(neonGain);
      neonGain.connect(cabinBus);
      neonOsc.start();

      // Subtle danger static interference (bandpass noise that swells when a threat lurks)
      staticSrc = ctx.createBufferSource();
      staticSrc.buffer = makeNoiseBuffer(ctx, 2.5);
      staticSrc.loop = true;
      staticFilter = ctx.createBiquadFilter();
      staticFilter.type = "bandpass";
      staticFilter.frequency.value = 2100;
      staticFilter.Q.value = 2.6;
      staticGain = ctx.createGain();
      staticGain.gain.value = 0.0001;
      staticSrc.connect(staticFilter);
      staticFilter.connect(staticGain);
      staticGain.connect(cabinBus);
      staticSrc.start();

      started = true;
      preloadSamples();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function makePanner(pan) {
    if (ctx && typeof ctx.createStereoPanner === "function") {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan || 0));
      return p;
    }
    return null;
  }

  function playSample(key, opts) {
    const c = ensure();
    const buf = buffers[key];
    if (!c || !buf) return null;
    const o = opts || {};
    const src = c.createBufferSource();
    src.buffer = buf;
    const bankDetune = soundBank === 1 ? 0.96 : soundBank === 2 ? 0.89 : 1.0;
    src.playbackRate.value = (o.rate || 1.0) * bankDetune;
    src.loop = !!o.loop;

    const g = c.createGain();
    g.gain.value = o.gain !== undefined ? o.gain : 0.7;

    let dest = o.bus === "corridor" ? corridorBus : cabinBus;
    const panner = o.pan !== undefined ? makePanner(o.pan) : null;
    if (panner) {
      src.connect(g);
      g.connect(panner);
      panner.connect(dest);
    } else {
      src.connect(g);
      g.connect(dest);
    }

    const offset = o.offset || 0;
    if (o.duration) src.start(0, offset, o.duration);
    else src.start(0, offset);
    return { src, gain: g, panner };
  }

  function playStartImpact() {
    const c = ensure();
    if (!c) return;
    fadeOutIntroTrack(1050);
    const t = c.currentTime;
    // Deep metallic sub-bass boom + cold neon ignition snap
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(72, t);
    osc.frequency.exponentialRampToValueAtTime(24, t + 0.85);
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.55, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.05);
    osc.connect(g);
    g.connect(cabinBus);
    osc.start(t);
    osc.stop(t + 1.1);

    // Metallic resonance overtone
    const metal = c.createOscillator();
    metal.type = "triangle";
    metal.frequency.setValueAtTime(218, t);
    metal.frequency.exponentialRampToValueAtTime(112, t + 0.65);
    const mg = c.createGain();
    mg.gain.setValueAtTime(0.14, t);
    mg.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    metal.connect(mg);
    mg.connect(cabinBus);
    metal.start(t);
    metal.stop(t + 0.72);

    playFlickerSnap();
  }

  function setSoundBank(bank) {
    soundBank = ((bank % 3) + 3) % 3;
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    if (soundBank === 0) {
      subOscA.frequency.setTargetAtTime(44, t, 0.5);
      subOscB.frequency.setTargetAtTime(46.8, t, 0.5);
      neonGain.gain.setTargetAtTime(0.015, t, 0.5);
    } else if (soundBank === 1) {
      subOscA.frequency.setTargetAtTime(52, t, 0.5);
      subOscB.frequency.setTargetAtTime(52.9, t, 0.5);
      neonGain.gain.setTargetAtTime(0.009, t, 0.5);
    } else {
      subOscA.frequency.setTargetAtTime(34, t, 0.5);
      subOscB.frequency.setTargetAtTime(37.4, t, 0.5);
      neonGain.gain.setTargetAtTime(0.022, t, 0.5);
    }
  }

  function setThreatStatic(level) {
    const c = ensure();
    if (!c || !staticGain) return;
    const t = c.currentTime;
    const v = Math.max(0.0001, Math.min(0.12, (level || 0) * 0.095));
    staticGain.gain.setTargetAtTime(v, t, 0.25);
    staticFilter.frequency.setTargetAtTime(1600 + (level || 0) * 1800, t, 0.25);
  }

  function setDoorOpen(isOpen) {
    doorOpen = !!isOpen;
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    corridorLPF.frequency.setTargetAtTime(doorOpen ? 5600 : 320, t, 0.14);
    corridorBus.gain.setTargetAtTime(doorOpen ? 0.96 : 0.34, t, 0.14);
  }

  function setDepth(level) {
    depthLevel = Math.max(0, Math.min(1, level));
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    subOscA.frequency.setTargetAtTime(44 - depthLevel * 9, t, 0.4);
    subOscB.frequency.setTargetAtTime(46.8 - depthLevel * 7.2, t, 0.4);
    subGain.gain.setTargetAtTime(0.095 + depthLevel * 0.075, t, 0.4);
  }

  function setMotor(on) {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    if (on) {
      if (buffers.elevator_rumble) {
        if (rumbleSrc) { try { rumbleSrc.stop(); } catch (_) {} }
        const r = playSample("elevator_rumble", {
          bus: "cabin",
          loop: true,
          gain: 0.001,
          rate: 0.95 - depthLevel * 0.1,
        });
        if (r) {
          rumbleSrc = r.src;
          rumbleGain = r.gain;
          rumbleGain.gain.setTargetAtTime(0.32 + depthLevel * 0.14, t, 0.22);
        }
      }
      subGain.gain.setTargetAtTime(0.165 + depthLevel * 0.08, t, 0.25);
    } else {
      if (rumbleGain) {
        rumbleGain.gain.setTargetAtTime(0.0001, t, 0.22);
        const s = rumbleSrc;
        setTimeout(() => { try { if (s) s.stop(); } catch (_) {} }, 700);
        rumbleSrc = null;
        rumbleGain = null;
      }
      subGain.gain.setTargetAtTime(0.085 + depthLevel * 0.05, t, 0.35);
    }
  }

  function playBing(unsettling) {
    const c = ensure();
    if (!c) return;
    if (buffers.chime) {
      const rate = unsettling ? 0.87 - depthLevel * 0.08 : 1.0 - depthLevel * 0.03;
      playSample("chime", { bus: "cabin", gain: 0.62, rate, duration: 2.2 });
      return;
    }
    const t = c.currentTime;
    const det = unsettling ? 0.93 : 1.0;
    [659.25 * det, 523.25 * det].forEach((freq, idx) => {
      const osc = c.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const g = c.createGain();
      const s = t + idx * 0.19;
      g.gain.setValueAtTime(0.0001, s);
      g.gain.linearRampToValueAtTime(0.18, s + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, s + 1.15);
      osc.connect(g);
      g.connect(cabinBus);
      osc.start(s);
      osc.stop(s + 1.2);
    });
  }

  function playSoothingContrast() {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    const notes = [392.0, 493.88, 587.33, 739.99];
    notes.forEach((f, idx) => {
      const osc = c.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f * (1 - 0.008 * idx), t + idx * 0.34);
      const g = c.createGain();
      const st = t + idx * 0.34;
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.055, st + 0.18);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 2.4);
      osc.connect(g);
      g.connect(corridorBus);
      osc.start(st);
      osc.stop(st + 2.5);
    });
  }

  function playTensionFakeout() {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.exponentialRampToValueAtTime(340, t + 1.25);
    const lpf = c.createBiquadFilter();
    lpf.type = "bandpass";
    lpf.frequency.value = 540;
    lpf.Q.value = 4.2;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 1.15);
    g.gain.setValueAtTime(0.0001, t + 1.28);
    osc.connect(lpf);
    lpf.connect(g);
    g.connect(corridorBus);
    osc.start(t);
    osc.stop(t + 1.32);
    setTimeout(() => deadSilence(1900), 1260);
  }

  function playDoorSlide(closing) {
    const c = ensure();
    if (!c) return;
    if (buffers.door_slide) {
      playSample("door_slide", {
        bus: "cabin",
        gain: closing ? 0.72 : 0.58,
        rate: closing ? 1.06 : 0.94,
        duration: 1.5,
      });
      return;
    }
    const t = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = makeNoiseBuffer(c, 1.0);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(closing ? 360 : 280, t);
    bp.Q.value = 2.6;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
    src.connect(bp);
    bp.connect(g);
    g.connect(cabinBus);
    src.start(t);
  }

  function playButtonClick() {
    const c = ensure();
    if (!c) return;
    if (buffers.button_clunk) {
      playSample("button_clunk", { bus: "cabin", gain: 0.78, rate: 0.98 + Math.random() * 0.06, duration: 0.5 });
      return;
    }
    const t = c.currentTime;
    const osc = c.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.05);
    const g = c.createGain();
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    osc.connect(g);
    g.connect(cabinBus);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  function playLeverClank() {
    const c = ensure();
    if (!c) return;
    if (buffers.button_clunk) {
      playSample("button_clunk", { bus: "cabin", gain: 0.95, rate: 0.62, duration: 0.7 });
    }
    playThud();
  }

  // Spatial stereo pass-by when a rescued human runs/steps PAST you into the elevator behind you!
  function playRescuePassBy(side) {
    const c = ensure();
    if (!c) return;
    const dir = side < 0 ? -1 : 1;
    // 1) Footsteps sweeping from center doorway -> past your ear to behind you
    const step = playSample("sprint_steps", {
      bus: "cabin",
      gain: 0.58,
      rate: 1.02,
      duration: 1.25,
      pan: dir * 0.2,
    });
    if (step && step.panner) {
      const t = c.currentTime;
      step.panner.pan.linearRampToValueAtTime(dir * 0.88, t + 0.55);
      step.panner.pan.linearRampToValueAtTime(dir * 0.62, t + 1.15);
    }
    // 2) Relieved human exhale/gasp right behind your shoulder (filtered breath noise)
    const t = c.currentTime + 0.42;
    const src = c.createBufferSource();
    src.buffer = makeNoiseBuffer(c, 0.9);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(760, t);
    bp.frequency.exponentialRampToValueAtTime(340, t + 0.72);
    bp.Q.value = 1.9;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.78);
    const pan = makePanner(dir * 0.74);
    src.connect(bp);
    bp.connect(g);
    if (pan) { g.connect(pan); pan.connect(cabinBus); }
    else { g.connect(cabinBus); }
    src.start(t);
    src.stop(t + 0.82);
  }

  // Heavy slam against the closed elevator glass when you shut the door just in time!
  function playGlassSlam() {
    const c = ensure();
    if (!c) return;
    playThud();
    const t = c.currentTime;
    // Rattling glass + metal door vibration
    const src = c.createBufferSource();
    src.buffer = makeNoiseBuffer(c, 0.45);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1150, t);
    bp.Q.value = 4.5;
    const g = c.createGain();
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
    src.connect(bp);
    bp.connect(g);
    g.connect(cabinBus);
    src.start(t);
  }

  // Desperate knocking on closed glass + distant muffled cry when you lock a human out too early!
  function playLockedOutKnock() {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    [0.05, 0.28, 0.50, 0.86, 1.08].forEach((offset, idx) => {
      const osc = c.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(210 - idx * 6, t + offset);
      osc.frequency.exponentialRampToValueAtTime(78, t + offset + 0.08);
      const g = c.createGain();
      g.gain.setValueAtTime(0.28, t + offset);
      g.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.11);
      osc.connect(g);
      g.connect(corridorBus);
      osc.start(t + offset);
      osc.stop(t + offset + 0.12);
    });
    // Muffled panicked cry fading behind closing shaft
    const cry = c.createOscillator();
    cry.type = "sawtooth";
    cry.frequency.setValueAtTime(520, t + 0.35);
    cry.frequency.exponentialRampToValueAtTime(310, t + 1.15);
    const lpf = c.createBiquadFilter();
    lpf.type = "lowpass";
    lpf.frequency.value = 720;
    const cg = c.createGain();
    cg.gain.setValueAtTime(0.001, t + 0.35);
    cg.gain.linearRampToValueAtTime(0.08, t + 0.48);
    cg.gain.exponentialRampToValueAtTime(0.0001, t + 1.25);
    cry.connect(lpf);
    lpf.connect(cg);
    cg.connect(corridorBus);
    cry.start(t + 0.35);
    cry.stop(t + 1.28);
  }

  // Sudden organic distortion snap when a sprinter mutates mid-sprint!
  function playMutationSnap() {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(92, t);
    osc.frequency.exponentialRampToValueAtTime(640, t + 0.14);
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.42);
    const g = c.createGain();
    g.gain.setValueAtTime(0.28, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.46);
    osc.connect(g);
    g.connect(cabinBus);
    osc.start(t);
    osc.stop(t + 0.48);
    playFlickerSnap();
  }

  function playSprintSteps(intensity, pan) {
    const c = ensure();
    if (!c) return;
    if (buffers.sprint_steps) {
      playSample("sprint_steps", {
        bus: "corridor",
        gain: 0.42 + (intensity || 0.7) * 0.48,
        rate: 0.96 + (intensity || 0.5) * 0.18,
        duration: 2.3,
        pan: pan !== undefined ? pan : 0,
      });
    }
  }

  function playWhisperGlass() {
    const c = ensure();
    if (!c) return;
    if (buffers.whisper_glass) {
      playSample("whisper_glass", {
        bus: "corridor",
        gain: 0.65,
        rate: 0.92 + Math.random() * 0.14,
        duration: 2.4,
        pan: (Math.random() - 0.5) * 0.6,
      });
    }
  }

  function playFlickerSnap() {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = makeNoiseBuffer(c, 0.08);
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1800;
    const g = c.createGain();
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    src.connect(hp);
    hp.connect(g);
    g.connect(cabinBus);
    src.start(t);
  }

  function playThud() {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(108, t);
    osc.frequency.exponentialRampToValueAtTime(28, t + 0.24);
    const g = c.createGain();
    g.gain.setValueAtTime(0.55, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.30);
    osc.connect(g);
    g.connect(cabinBus);
    osc.start(t);
    osc.stop(t + 0.32);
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

  function setAmbience(type) {
    const c = ensure();
    if (!c) return;
    stopAmbience();
    const t = c.currentTime;

    if (type === "pleasant") {
      const notes = [261.63, 329.63, 392.0, 493.88];
      let idx = 0;
      const playTone = () => {
        if (!ctx || paused) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = notes[idx % notes.length];
        idx++;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.055, now + 0.5);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
        osc.connect(g);
        g.connect(corridorBus);
        osc.start(now);
        osc.stop(now + 2.5);
      };
      playTone();
      ambienceTimer = setInterval(playTone, 1750);
    } else if (type === "liminal") {
      if (buffers.liminal_hall) {
        const l = playSample("liminal_hall", { bus: "corridor", loop: true, gain: 0.42, rate: 0.96 });
        if (l) { liminalSrc = l.src; liminalGain = l.gain; }
      }
      const o = c.createOscillator();
      o.type = "sine";
      o.frequency.value = 132;
      const g = c.createGain();
      g.gain.value = 0.032;
      o.connect(g);
      g.connect(corridorBus);
      o.start(t);
      ambienceNodes.push(o, g);
    } else if (type === "dread" || type === "chase") {
      if (buffers.liminal_hall) {
        const l = playSample("liminal_hall", { bus: "corridor", loop: true, gain: 0.36, rate: 0.78 });
        if (l) { liminalSrc = l.src; liminalGain = l.gain; }
      }
      const base = 74;
      const o1 = c.createOscillator();
      o1.type = "sawtooth";
      o1.frequency.setValueAtTime(base, t);
      o1.frequency.exponentialRampToValueAtTime(base * 1.48, t + 6.5);
      const lpf = c.createBiquadFilter();
      lpf.type = "lowpass";
      lpf.frequency.value = 340;
      const g = c.createGain();
      g.gain.value = 0.068;
      o1.connect(lpf);
      lpf.connect(g);
      g.connect(corridorBus);
      o1.start(t);
      ambienceNodes.push(o1, lpf, g);
    }
  }

  function deadSilence(durationMs) {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    master.gain.setTargetAtTime(0.0001, t, 0.03);
    setTimeout(() => {
      if (ctx && !paused) master.gain.setTargetAtTime(0.86, ctx.currentTime, 0.28);
    }, durationMs || 1500);
  }

  function setHeartbeat(bpm) {
    if (heartbeatTimer) { clearInterval(heartbeatTimer); heartbeatTimer = null; }
    if (!bpm || bpm <= 0) return;
    const beat = () => {
      const c = ensure();
      if (!c || paused) return;
      [0, 0.17].forEach((off, i) => {
        const t = c.currentTime + off;
        const osc = c.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(i === 0 ? 64 : 52, t);
        osc.frequency.exponentialRampToValueAtTime(28, t + 0.12);
        const g = c.createGain();
        g.gain.setValueAtTime(i === 0 ? 0.22 : 0.14, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        osc.connect(g);
        g.connect(cabinBus);
        osc.start(t);
        osc.stop(t + 0.18);
      });
    };
    beat();
    heartbeatTimer = setInterval(beat, Math.max(360, Math.round(60000 / bpm)));
  }

  function pauseAll() {
    paused = true;
    const el = document.getElementById("intro-audio");
    if (el) { try { el.pause(); } catch (_) {} }
    if (ctx && ctx.state === "running") ctx.suspend().catch(() => {});
  }

  function resumeAll() {
    paused = false;
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
  }

  return {
    ensure,
    startIntroTrack,
    fadeOutIntroTrack,
    playStartImpact,
    setSoundBank,
    setThreatStatic,
    setDoorOpen,
    setDepth,
    setMotor,
    playBing,
    playSoothingContrast,
    playTensionFakeout,
    playDoorSlide,
    playButtonClick,
    playLeverClank,
    playRescuePassBy,
    playGlassSlam,
    playLockedOutKnock,
    playMutationSnap,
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
