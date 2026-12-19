/* YOMI v1.1 — Oppressive Silence + Razor-Sharp Spatial SFX + Occasional Brief Psycho-Music
 * - NO constant background drone carpet! Dead silence is the default.
 * - Occasional 4-6s eerie Japanese psycho-music cue fades in & back to silence.
 * - Spatial stereo footsteps/panting beside & behind you, jumpscare shock, cabin groan,
 *   door grind, glass slam, locked-out knocking, neon buzz snaps, metallic clanks.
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
  let paused = false;

  let ambienceNodes = [];
  let ambienceTimer = null;
  let heartbeatTimer = null;
  let musicCueTimer = null;

  const SFX_MAP = {
    door_slide: "assets/sfx/door_slide.mp3",
    chime: "assets/sfx/chime.mp3",
    elevator_rumble: "assets/sfx/elevator_rumble.mp3",
    sprint_steps: "assets/sfx/sprint_steps.mp3",
    liminal_hall: "assets/sfx/liminal_hall.mp3",
    whisper_glass: "assets/sfx/whisper_glass.mp3",
      jp_pa_muffled: "assets/sfx/sfx_jp_pa_muffled.mp3",
      door_jam_heavy: "assets/sfx/sfx_door_jam_heavy.mp3",
      behind_breath: "assets/sfx/sfx_behind_breath.mp3",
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
        d[i] = (Math.random() * 2 - 1) * env * 0.42;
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


  // ---------- YOMI v6.0 Occasional Organic Japanese Horror Music Stems ----------
  const MUSIC_MAP = {
    music_bowing: "assets/audio/jp_horror_bowing.mp3",
    music_koto: "assets/audio/jp_horror_koto_ma.mp3",
    music_liminal: "assets/audio/jp_liminal_dreamcore.mp3",
  };
  const musicBuffers = {};
  let musicSrc = null;
  let musicGain = null;
  let musicActiveKey = null;
  let musicStopTimer = null;
  let lastMusicStartTs = 0;

  function preloadMusic() {
    if (!ctx) return;
    Object.entries(MUSIC_MAP).forEach(([key, url]) => {
      if (musicBuffers[key]) return;
      fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((ab) => (ab ? ctx.decodeAudioData(ab) : null))
        .then((decoded) => { if (decoded) musicBuffers[key] = decoded; })
        .catch(() => {});
    });
  }

  function fadeOutJpMusic(fadeSec = 1.6) {
    if (musicStopTimer) { clearTimeout(musicStopTimer); musicStopTimer = null; }
    if (!ctx || !musicGain) {
      musicActiveKey = null;
      return;
    }
    const g = musicGain;
    const s = musicSrc;
    musicGain = null;
    musicSrc = null;
    musicActiveKey = null;
    const t = ctx.currentTime;
    try {
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.15, fadeSec));
    } catch (_) {}
    setTimeout(() => {
      try { if (s) s.stop(); } catch (_) {}
    }, Math.round((fadeSec + 0.15) * 1000));
  }

  function playOccasionalJpMusic(mood = "dread", force = false) {
    const c = ensure();
    if (!c || paused) return false;
    preloadMusic();
    const now = performance.now();
    if (!force && (musicActiveKey || (now - lastMusicStartTs < 24000))) return false;

    let key = "music_koto";
    if (mood === "liminal" || mood === "dreamcore" || mood === "pleasant") key = "music_liminal";
    else if (mood === "dread" || mood === "abyss" || mood === "horror" || mood === "panic") key = "music_bowing";
    else key = Math.random() < 0.5 ? "music_koto" : "music_bowing";

    const buf = musicBuffers[key] || musicBuffers.music_koto || musicBuffers.music_bowing || musicBuffers.music_liminal;
    if (!buf) {
      // Retry shortly once decoded
      if (force) setTimeout(() => playOccasionalJpMusic(mood, false), 900);
      return false;
    }

    fadeOutJpMusic(0.8);
    const t = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = buf;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.36, t + 2.6);

    const dur = Math.min(buf.duration || 22, 22);
    g.gain.setValueAtTime(0.36, t + Math.max(3.5, dur - 3.4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(g);
    g.connect(corridorBus || master);
    src.start(t);
    src.stop(t + dur + 0.1);

    musicSrc = src;
    musicGain = g;
    musicActiveKey = key;
    lastMusicStartTs = now;
    musicStopTimer = setTimeout(() => {
      if (musicSrc === src) {
        musicSrc = null;
        musicGain = null;
        musicActiveKey = null;
      }
    }, Math.round((dur + 0.2) * 1000));
    return true;
  }

  function preloadSamples() {
    if (loadingStarted || !ctx) return;
    loadingStarted = true;
    preloadMusic();
    Object.entries(SFX_MAP).forEach(([key, url]) => {
      fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((ab) => (ab ? ctx.decodeAudioData(ab) : null))
        .then((decoded) => { if (decoded) buffers[key] = decoded; })
        .catch(() => {});
    });
  }

  function startIntroTrack() {
    const el = document.getElementById("intro-audio");
    if (!el) return;
    el.volume = 0.52;
    const p = el.play();
    if (p && p.catch) p.catch(() => {});
  }

  function fadeOutIntroTrack(durationMs) {
    const el = document.getElementById("intro-audio");
    if (!el) return;
    const startVol = el.volume || 0.52;
    const steps = 16;
    const dt = (durationMs || 950) / steps;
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

  // Occasional quiet eerie Japanese psycho-music cue (4-6s only, then back to oppressive silence!)
  function playBriefPsychoMusic(durationMs) {
    const el = document.getElementById("intro-audio");
    if (!el || paused) return;
    if (musicCueTimer) { clearTimeout(musicCueTimer); musicCueTimer = null; }
    try { el.currentTime = Math.random() * 6; } catch (_) {}
    el.volume = 0.01;
    const p = el.play();
    if (p && p.catch) p.catch(() => {});
    let step = 0;
    const fadeIn = setInterval(() => {
      step++;
      el.volume = Math.min(0.24, step * 0.024);
      if (step >= 10) clearInterval(fadeIn);
    }, 100);
    musicCueTimer = setTimeout(() => {
      fadeOutIntroTrack(1400);
      musicCueTimer = null;
    }, durationMs || 4600);
  }

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();

      master = ctx.createGain();
      master.gain.value = 0.90;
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
      reverb.buffer = makeImpulse(ctx, 2.2, 2.9);
      reverbGain = ctx.createGain();
      reverbGain.gain.value = 0.30;
      corridorBus.connect(reverb);
      reverb.connect(reverbGain);
      reverbGain.connect(corridorLPF);

      // SILENT by default — only swells during real elevator shaft descent!
      subOscA = ctx.createOscillator();
      subOscA.type = "sine";
      subOscA.frequency.value = 44;
      subOscB = ctx.createOscillator();
      subOscB.type = "sine";
      subOscB.frequency.value = 46.8;
      subGain = ctx.createGain();
      subGain.gain.value = 0.0001;
      subOscA.connect(subGain);
      subOscB.connect(subGain);
      subGain.connect(cabinBus);
      subOscA.start();
      subOscB.start();

      // Neon buzz: silent by default, pops in briefly only on neon flickers
      neonOsc = ctx.createOscillator();
      neonOsc.type = "sawtooth";
      neonOsc.frequency.value = 100;
      const neonBP = ctx.createBiquadFilter();
      neonBP.type = "bandpass";
      neonBP.frequency.value = 120;
      neonBP.Q.value = 6;
      neonGain = ctx.createGain();
      neonGain.gain.value = 0.0001;
      neonOsc.connect(neonBP);
      neonBP.connect(neonGain);
      neonGain.connect(cabinBus);
      neonOsc.start();

      // Subtle danger static interference (only when a real threat is right outside)
      staticSrc = ctx.createBufferSource();
      staticSrc.buffer = makeNoiseBuffer(ctx, 2.5);
      staticSrc.loop = true;
      staticFilter = ctx.createBiquadFilter();
      staticFilter.type = "bandpass";
      staticFilter.frequency.value = 2100;
      staticFilter.Q.value = 2.8;
      staticGain = ctx.createGain();
      staticGain.gain.value = 0.0001;
      staticSrc.connect(staticFilter);
      staticFilter.connect(staticGain);
      staticGain.connect(cabinBus);
      staticSrc.start();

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
    g.gain.value = o.gain !== undefined ? o.gain : 0.72;

    const dest = o.bus === "corridor" ? corridorBus : cabinBus;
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
    fadeOutIntroTrack(900);
    const t = c.currentTime;
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(72, t);
    osc.frequency.exponentialRampToValueAtTime(24, t + 0.8);
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.55, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.0);
    osc.connect(g);
    g.connect(cabinBus);
    osc.start(t);
    osc.stop(t + 1.05);
    playFlickerSnap();
  }

  function setSoundBank(bank) {
    soundBank = ((bank % 3) + 3) % 3;
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    subOscA.frequency.setTargetAtTime(soundBank === 2 ? 34 : 44, t, 0.4);
    subOscB.frequency.setTargetAtTime(soundBank === 2 ? 37.4 : 46.8, t, 0.4);
  }

  function setThreatStatic(level) {
    const c = ensure();
    if (!c || !staticGain) return;
    const t = c.currentTime;
    const v = Math.max(0.0001, Math.min(0.08, (level || 0) * 0.065));
    staticGain.gain.setTargetAtTime(v, t, 0.25);
  }

  function setDoorOpen(isOpen) {
    doorOpen = !!isOpen;
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    corridorLPF.frequency.setTargetAtTime(doorOpen ? 5800 : 300, t, 0.14);
    corridorBus.gain.setTargetAtTime(doorOpen ? 0.96 : 0.32, t, 0.14);
  }

  function setDepth(level) {
    depthLevel = Math.max(0, Math.min(1, level));
  }

  // Only rumbles during real elevator shaft descent; returns to oppressive SILENCE upon stopping!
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
          rate: 0.96 - depthLevel * 0.08,
        });
        if (r) {
          rumbleSrc = r.src;
          rumbleGain = r.gain;
          rumbleGain.gain.setTargetAtTime(0.36 + depthLevel * 0.12, t, 0.25);
        }
      }
      subGain.gain.setTargetAtTime(0.14 + depthLevel * 0.06, t, 0.25);
    } else {
      if (rumbleGain) {
        rumbleGain.gain.setTargetAtTime(0.0001, t, 0.20);
        const s = rumbleSrc;
        setTimeout(() => { try { if (s) s.stop(); } catch (_) {} }, 600);
        rumbleSrc = null;
        rumbleGain = null;
      }
      // Drop back to oppressive DEAD SILENCE!
      subGain.gain.setTargetAtTime(0.0001, t, 0.25);
    }
  }

  function playBing(unsettling) {
    const c = ensure();
    if (!c) return;
    if (buffers.chime) {
      playSample("chime", { bus: "cabin", gain: 0.65, rate: unsettling ? 0.88 : 1.0, duration: 2.0 });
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
    [392.0, 493.88, 587.33, 739.99].forEach((f, idx) => {
      const osc = c.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f * (1 - 0.008 * idx), t + idx * 0.34);
      const g = c.createGain();
      const st = t + idx * 0.34;
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.055, st + 0.18);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 2.2);
      osc.connect(g);
      g.connect(corridorBus);
      osc.start(st);
      osc.stop(st + 2.3);
    });
  }

  function playTensionFakeout() {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.exponentialRampToValueAtTime(340, t + 1.15);
    const lpf = c.createBiquadFilter();
    lpf.type = "bandpass";
    lpf.frequency.value = 540;
    lpf.Q.value = 4.2;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 1.05);
    g.gain.setValueAtTime(0.0001, t + 1.18);
    osc.connect(lpf);
    lpf.connect(g);
    g.connect(corridorBus);
    osc.start(t);
    osc.stop(t + 1.22);
    setTimeout(() => deadSilence(1800), 1160);
  }

  // Piercing visceral Jumpscare Shock (dissonant shriek + massive sub-bass impact + metallic tear)
  function playJumpscareShock() {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    // 1) Massive sub-bass boom
    const sub = c.createOscillator();
    sub.type = "sawtooth";
    sub.frequency.setValueAtTime(95, t);
    sub.frequency.exponentialRampToValueAtTime(22, t + 0.55);
    const sg = c.createGain();
    sg.gain.setValueAtTime(0.75, t);
    sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
    sub.connect(sg);
    sg.connect(cabinBus);
    sub.start(t);
    sub.stop(t + 0.65);

    // 2) Piercing dissonant shriek cluster
    [680, 945, 1420, 2110].forEach((freq) => {
      const o = c.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(freq, t);
      o.frequency.exponentialRampToValueAtTime(freq * 1.22, t + 0.14);
      o.frequency.exponentialRampToValueAtTime(freq * 0.68, t + 0.55);
      const og = c.createGain();
      og.gain.setValueAtTime(0.14, t);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 0.58);
      o.connect(og);
      og.connect(cabinBus);
      o.start(t);
      o.stop(t + 0.60);
    });

    // 3) Harsh white-noise burst
    const n = c.createBufferSource();
    n.buffer = makeNoiseBuffer(c, 0.55);
    const hp = c.createBiquadFilter();
    hp.type = "bandpass";
    hp.frequency.value = 1800;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.45, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);
    n.connect(hp);
    hp.connect(ng);
    ng.connect(cabinBus);
    n.start(t);
  }

  // Heavy metallic cable groan when cabin sags/drops suddenly
  function playCabinGroan() {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(142, t);
    o.frequency.exponentialRampToValueAtTime(58, t + 0.72);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 260;
    bp.Q.value = 5.5;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.26, t + 0.1);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.78);
    o.connect(bp);
    bp.connect(g);
    g.connect(cabinBus);
    o.start(t);
    o.stop(t + 0.8);
    playThud();
  }

  function playDoorSlide(closing) {
    const c = ensure();
    if (!c) return;
    if (buffers.door_slide) {
      playSample("door_slide", { bus: "cabin", gain: closing ? 0.78 : 0.62, rate: closing ? 1.06 : 0.94, duration: 1.5 });
      return;
    }
    const t = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = makeNoiseBuffer(c, 0.9);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(closing ? 360 : 280, t);
    bp.Q.value = 2.6;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    src.connect(bp);
    bp.connect(g);
    g.connect(cabinBus);
    src.start(t);
  }

  function playButtonClick() {
    const c = ensure();
    if (!c) return;
    if (buffers.button_clunk) {
      playSample("button_clunk", { bus: "cabin", gain: 0.86, rate: 0.98 + Math.random() * 0.06, duration: 0.45 });
      return;
    }
    const t = c.currentTime;
    const osc = c.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.05);
    const g = c.createGain();
    g.gain.setValueAtTime(0.24, t);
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
      playSample("button_clunk", { bus: "cabin", gain: 0.96, rate: 0.62, duration: 0.7 });
    }
    playThud();
  }

  // Spatial footsteps + relieved breathing right BESIDE & then BEHIND you!
  function playRescuePassBy(side) {
    const c = ensure();
    if (!c) return;
    const dir = side < 0 ? -1 : 1;
    const step = playSample("sprint_steps", { bus: "cabin", gain: 0.62, rate: 1.0, duration: 1.35, pan: dir * 0.25 });
    if (step && step.panner) {
      const t = c.currentTime;
      step.panner.pan.linearRampToValueAtTime(dir * 0.92, t + 0.65);
      step.panner.pan.linearRampToValueAtTime(dir * 0.65, t + 1.30);
    }
    // Two relieved panting/exhale breaths right next to your ear while standing beside you!
    [0.45, 1.25].forEach((delay, idx) => {
      const t = c.currentTime + delay;
      const src = c.createBufferSource();
      src.buffer = makeNoiseBuffer(c, 0.75);
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(idx === 0 ? 780 : 640, t);
      bp.frequency.exponentialRampToValueAtTime(320, t + 0.65);
      bp.Q.value = 2.0;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.70);
      const pan = makePanner(dir * (idx === 0 ? 0.85 : 0.65));
      src.connect(bp);
      bp.connect(g);
      if (pan) { g.connect(pan); pan.connect(cabinBus); }
      else { g.connect(cabinBus); }
      src.start(t);
      src.stop(t + 0.72);
    });
  }

  function playGlassSlam() {
    const c = ensure();
    if (!c) return;
    playThud();
    const t = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = makeNoiseBuffer(c, 0.45);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1150, t);
    bp.Q.value = 4.5;
    const g = c.createGain();
    g.gain.setValueAtTime(0.36, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
    src.connect(bp);
    bp.connect(g);
    g.connect(cabinBus);
    src.start(t);
  }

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
      g.gain.setValueAtTime(0.30, t + offset);
      g.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.11);
      osc.connect(g);
      g.connect(corridorBus);
      osc.start(t + offset);
      osc.stop(t + offset + 0.12);
    });
    const cry = c.createOscillator();
    cry.type = "sawtooth";
    cry.frequency.setValueAtTime(520, t + 0.35);
    cry.frequency.exponentialRampToValueAtTime(310, t + 1.15);
    const lpf = c.createBiquadFilter();
    lpf.type = "lowpass";
    lpf.frequency.value = 720;
    const cg = c.createGain();
    cg.gain.setValueAtTime(0.001, t + 0.35);
    cg.gain.linearRampToValueAtTime(0.09, t + 0.48);
    cg.gain.exponentialRampToValueAtTime(0.0001, t + 1.25);
    cry.connect(lpf);
    lpf.connect(cg);
    cg.connect(corridorBus);
    cry.start(t + 0.35);
    cry.stop(t + 1.28);
  }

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
    g.gain.setValueAtTime(0.30, t);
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
        gain: 0.48 + (intensity || 0.7) * 0.48,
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
        gain: 0.68,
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
    // Brief neon buzz burst + snap
    neonGain.gain.setValueAtTime(0.045, t);
    neonGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    const src = c.createBufferSource();
    src.buffer = makeNoiseBuffer(c, 0.08);
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1800;
    const g = c.createGain();
    g.gain.setValueAtTime(0.20, t);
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
    g.gain.setValueAtTime(0.58, t);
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

  // Silence-first! Only subtle momentary room air on liminal/pleasant; NO constant dread drone carpet!
  
  
  
  function playJpPaMuffled() {
    const c = ensure();
    if (!c || paused) return;
    if (buffers.jp_pa_muffled) {
      playSample("jp_pa_muffled", { bus: "cabin", gain: 0.30, rate: 0.98, duration: 4.5 });
    }
  }

  function playBehindBreath(pan) {
    const c = ensure();
    if (!c || paused) return;
    if (buffers.behind_breath) {
      playSample("behind_breath", { bus: "cabin", gain: 0.34, rate: 0.95, pan: pan || 0, duration: 3.8 });
    }
  }

  function playDoorRustCreak() {
    const c = ensure();
    if (!c || paused) return;
    if (buffers.door_jam_heavy) {
      playSample("door_jam_heavy", { bus: "cabin", gain: 0.42, rate: 0.96, duration: 2.2 });
      return;
    }
    const t = c.currentTime;
    const osc = c.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(148, t);
    osc.frequency.linearRampToValueAtTime(196, t + 0.38);
    osc.frequency.linearRampToValueAtTime(122, t + 0.85);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(420, t);
    bp.Q.setValueAtTime(7.5, t);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.92);
    osc.connect(bp); bp.connect(g); g.connect(cabinBus);
    osc.start(t); osc.stop(t + 0.95);
  }

  function playSensorBounce() {
    const c = ensure();
    if (!c || paused) return;
    if (buffers.door_jam_heavy) {
      playSample("door_jam_heavy", { bus: "cabin", gain: 0.48, rate: 1.18, duration: 1.1 });
    }
    const t = c.currentTime;
    // Crisp metallic relay clack + short reverse-motor hum
    [0, 0.08].forEach((off, i) => {
      const o = c.createOscillator();
      o.type = "square";
      o.frequency.setValueAtTime(i === 0 ? 520 : 280, t + off);
      o.frequency.exponentialRampToValueAtTime(90, t + off + 0.06);
      const g = c.createGain();
      g.gain.setValueAtTime(0.18, t + off);
      g.gain.exponentialRampToValueAtTime(0.0001, t + off + 0.07);
      o.connect(g); g.connect(cabinBus);
      o.start(t + off); o.stop(t + off + 0.08);
    });
  }

  function playOutsideSlam() {
    const c = ensure();
    if (!c || paused) return;
    const t = c.currentTime;
    const sub = c.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(86, t);
    sub.frequency.exponentialRampToValueAtTime(24, t + 0.34);
    const g = c.createGain();
    g.gain.setValueAtTime(0.55, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    sub.connect(g); g.connect(cabinBus);
    sub.start(t); sub.stop(t + 0.40);
    playGlassSlam();
  }

  function playCeilingOutage() {
    const c = ensure();
    if (!c || paused) return;
    const t = c.currentTime;
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.14);
    const g = c.createGain();
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    o.connect(g); g.connect(cabinBus);
    o.start(t); o.stop(t + 0.18);
  }

  function setDoorGapAcoustics(gap01) {
    const c = ensure();
    if (!c || paused || !corridorBus) return;
    const g = Math.max(0.06, Math.min(1, gap01));
    try { corridorBus.gain.setTargetAtTime(0.18 + g * 0.82, c.currentTime, 0.08); } catch (_) {}
  }

  function playLateralRail(dir) {
    const c = ensure();
    if (!c || paused) return;
    const t = c.currentTime;
    const pan = makePanner(dir === "left" ? -0.55 : 0.55);
    const osc = c.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(92, t);
    osc.frequency.exponentialRampToValueAtTime(62, t + 1.4);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(240, t);
    bp.Q.setValueAtTime(4.2, t);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.14);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.55);
    osc.connect(bp); bp.connect(g); g.connect(pan); pan.connect(cabinBus);
    osc.start(t); osc.stop(t + 1.6);
  }

  function playDreamcoreChime() {
    const c = ensure();
    if (!c || paused) return;
    const t = c.currentTime;
    [523.25, 659.25, 987.77].forEach((freq, i) => {
      const osc = c.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t + i * 0.22);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t + i * 0.22);
      g.gain.linearRampToValueAtTime(0.085, t + i * 0.22 + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.22 + 3.2);
      osc.connect(g); g.connect(corridorBus);
      osc.start(t + i * 0.22); osc.stop(t + i * 0.22 + 3.3);
    });
  }

  function playLinkPulse(tone) {
    const c = ensure();
    if (!c || paused) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    osc.type = "triangle";
    const base = tone === "upper" ? 310 : tone === "crimson" ? 68 : tone === "rose" ? 440 : 128;
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(base * 0.72, t + 0.42);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    osc.connect(g); g.connect(cabinBus);
    osc.start(t); osc.stop(t + 0.46);
  }

  function setAmbience(type) {
    const c = ensure();
    if (!c) return;
    stopAmbience();
    if (type === "dreamcore") {
      playDreamcoreChime();
      if (buffers.liminal_hall) {
        const l = playSample("liminal_hall", { bus: "corridor", loop: false, gain: 0.14, rate: 1.12, duration: 4.5 });
        if (l) { liminalSrc = l.src; liminalGain = l.gain; }
      }
    } else if (type === "pleasant") {
      playBriefPsychoMusic(5200);
    } else if (type === "liminal" && buffers.liminal_hall) {
      const l = playSample("liminal_hall", { bus: "corridor", loop: false, gain: 0.22, rate: 0.96, duration: 3.5 });
      if (l) { liminalSrc = l.src; liminalGain = l.gain; }
    }
  }

  function deadSilence(durationMs) {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    master.gain.setTargetAtTime(0.0001, t, 0.03);
    setTimeout(() => {
      if (ctx && !paused) master.gain.setTargetAtTime(0.90, ctx.currentTime, 0.28);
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
    init: ensure,
    ensure,
    playOccasionalJpMusic,
    fadeOutJpMusic,
    getLoadedMusic: () => Object.keys(musicBuffers),
    isMusicPlaying: () => !!musicActiveKey,
    startIntroTrack,
    fadeOutIntroTrack,
    playBriefPsychoMusic,
    playStartImpact,
    setSoundBank,
    setThreatStatic,
    setDoorOpen,
    setDepth,
    setMotor,
    playBing,
    playSoothingContrast,
    playTensionFakeout,
    playJumpscareShock,
    playCabinGroan,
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
    playJpPaMuffled,
    playBehindBreath,
    playDoorRustCreak,
    playSensorBounce,
    playOutsideSlam,
    playCeilingOutage,
    setDoorGapAcoustics,
    playLateralRail,
    playDreamcoreChime,
    playLinkPulse,
    setAmbience,
    stopAmbience,
    deadSilence,
    setHeartbeat,
    pauseAll,
    resumeAll,
    getLoadedSfx: () => Object.keys(buffers),
  };
})();
