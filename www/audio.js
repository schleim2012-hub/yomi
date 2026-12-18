// YOMI Procedural WebAudio Soundscape Engine (J-Horror, Liminal/Dreamcore, Pleasant)
window.YomiAudio = (() => {
  let ctx = null;
  let master = null;
  let motorGain = null;
  let neonGain = null;
  let ambienceNodes = [];
  let ambienceTimer = null;
  let heartbeatTimer = null;
  let currentMode = "none";

  function ensure() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.72;
    master.connect(ctx.destination);

    const hum1 = ctx.createOscillator();
    const hum2 = ctx.createOscillator();
    hum1.type = "sine";
    hum1.frequency.value = 56;
    hum2.type = "triangle";
    hum2.frequency.value = 112;
    const humFilter = ctx.createBiquadFilter();
    humFilter.type = "lowpass";
    humFilter.frequency.value = 160;
    motorGain = ctx.createGain();
    motorGain.gain.value = 0.06;
    hum1.connect(humFilter);
    hum2.connect(humFilter);
    humFilter.connect(motorGain);
    motorGain.connect(master);
    hum1.start();
    hum2.start();

    const neon = ctx.createOscillator();
    neon.type = "sawtooth";
    neon.frequency.value = 100;
    const nFilter = ctx.createBiquadFilter();
    nFilter.type = "bandpass";
    nFilter.frequency.value = 320;
    nFilter.Q.value = 6;
    neonGain = ctx.createGain();
    neonGain.gain.value = 0.014;
    neon.connect(nFilter);
    nFilter.connect(neonGain);
    neonGain.connect(master);
    neon.start();
    return true;
  }

  function makeNoiseBuffer(seconds = 2) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function setMotor(moving) {
    if (!ensure()) return;
    const t = ctx.currentTime;
    motorGain.gain.cancelScheduledValues(t);
    motorGain.gain.setTargetAtTime(moving ? 0.14 : 0.045, t, 0.25);
  }

  function playBing(detune = 0) {
    if (!ensure()) return;
    const t = ctx.currentTime;
    [880, 1318.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq * (1 + detune);
      const start = t + idx * 0.14;
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(idx === 0 ? 0.18 : 0.13, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 1.35);
      osc.connect(g);
      g.connect(master);
      osc.start(start);
      osc.stop(start + 1.4);
    });
  }

  function playDoorSlide(duration = 0.85, pitch = 1.0) {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = makeNoiseBuffer(duration + 0.2);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(240 * pitch, t);
    bp.frequency.linearRampToValueAtTime(340 * pitch, t + duration);
    bp.Q.value = 2.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.08);
    g.gain.setValueAtTime(0.12, t + duration - 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);
    src.connect(bp);
    bp.connect(g);
    g.connect(master);
    src.start(t);
    src.stop(t + duration + 0.05);
  }

  function playButtonClick(jammed = false) {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = jammed ? "square" : "triangle";
    osc.frequency.setValueAtTime(jammed ? 140 : 520, t);
    osc.frequency.exponentialRampToValueAtTime(jammed ? 70 : 180, t + 0.05);
    g.gain.setValueAtTime(jammed ? 0.16 : 0.11, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  function playLeverClank() {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(190, t);
    osc.frequency.exponentialRampToValueAtTime(55, t + 0.18);
    g.gain.setValueAtTime(0.24, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  function playFlickerSnap() {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = makeNoiseBuffer(0.08);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.14, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    src.connect(hp);
    hp.connect(g);
    g.connect(master);
    src.start(t);
    src.stop(t + 0.07);
  }

  function playThud() {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.exponentialRampToValueAtTime(28, t + 0.55);
    g.gain.setValueAtTime(0.45, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + 0.7);
  }

  function playWaterDrip(hollow = false) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    const base = hollow ? 520 + Math.random() * 260 : 820 + Math.random() * 400;
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(base * 1.48, t + 0.09);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(hollow ? 0.075 : 0.05, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (hollow ? 0.42 : 0.16));
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + 0.46);
  }

  function playMuffledPA() {
    if (!ctx) return;
    const t = ctx.currentTime;
    const dur = 1.6 + Math.random() * 1.2;
    const src = ctx.createBufferSource();
    src.buffer = makeNoiseBuffer(dur);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(680, t);
    bp.frequency.linearRampToValueAtTime(920, t + dur * 0.4);
    bp.frequency.linearRampToValueAtTime(540, t + dur);
    bp.Q.value = 5.5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    for (let s = 0; s < 5; s++) {
      const st = t + (s / 5) * dur;
      g.gain.linearRampToValueAtTime(0.032 + Math.random() * 0.02, st + 0.07);
      g.gain.linearRampToValueAtTime(0.005, st + dur / 5 - 0.02);
    }
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(master);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  function playWarpedMuzakNote() {
    if (!ctx) return;
    const t = ctx.currentTime;
    const notes = [261.6, 329.6, 392.0, 493.9, 293.7];
    const f = notes[Math.floor(Math.random() * notes.length)] * (0.97 + Math.random() * 0.05);
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.linearRampToValueAtTime(f * 0.985, t + 2.4);
    lp.type = "lowpass";
    lp.frequency.value = 640;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.022, t + 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    osc.connect(lp);
    lp.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + 2.7);
  }

  function playWindChime() {
    if (!ctx) return;
    const t = ctx.currentTime;
    const scale = [1046.5, 1174.7, 1318.5, 1568.0, 1760.0];
    const f = scale[Math.floor(Math.random() * scale.length)];
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.045, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + 1.9);
  }

  function stopAmbience() {
    if (ambienceTimer) {
      clearInterval(ambienceTimer);
      ambienceTimer = null;
    }
    ambienceNodes.forEach((n) => {
      try { n.stop?.(); } catch {}
      try { n.disconnect?.(); } catch {}
    });
    ambienceNodes = [];
    currentMode = "none";
  }

  function setAmbience(mode) {
    if (!ensure()) return;
    if (mode === currentMode) return;
    stopAmbience();
    currentMode = mode;

    if (mode === "silence") {
      neonGain.gain.setTargetAtTime(0.001, ctx.currentTime, 0.08);
      motorGain.gain.setTargetAtTime(0.004, ctx.currentTime, 0.08);
      return;
    }

    neonGain.gain.setTargetAtTime(mode === "pleasant" ? 0.003 : 0.014, ctx.currentTime, 0.3);

    if (mode === "horror") {
      const drone = ctx.createOscillator();
      const g = ctx.createGain();
      drone.type = "sine";
      drone.frequency.value = 41;
      g.gain.value = 0.065;
      drone.connect(g);
      g.connect(master);
      drone.start();
      ambienceNodes.push(drone, g);
      ambienceTimer = setInterval(() => {
        if (Math.random() < 0.65) playWaterDrip(false);
      }, 1700);
    } else if (mode === "liminal") {
      const src = ctx.createBufferSource();
      src.buffer = makeNoiseBuffer(3);
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 420;
      bp.Q.value = 3.2;
      const g = ctx.createGain();
      g.gain.value = 0.032;
      src.connect(bp);
      bp.connect(g);
      g.connect(master);
      src.start();
      ambienceNodes.push(src, bp, g);

      playWarpedMuzakNote();
      ambienceTimer = setInterval(() => {
        const r = Math.random();
        if (r < 0.34) playWaterDrip(true);
        else if (r < 0.58) playWarpedMuzakNote();
        else if (r < 0.80) playMuffledPA();
        else {
          g.gain.setTargetAtTime(0.002, ctx.currentTime, 0.12);
          setTimeout(() => {
            if (currentMode === "liminal" && ctx) g.gain.setTargetAtTime(0.032, ctx.currentTime, 0.4);
          }, 900);
        }
      }, 1600);
    } else if (mode === "pleasant") {
      const src = ctx.createBufferSource();
      src.buffer = makeNoiseBuffer(3);
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 1100;
      const g = ctx.createGain();
      g.gain.value = 0.045;
      src.connect(lp);
      lp.connect(g);
      g.connect(master);
      src.start();
      ambienceNodes.push(src, lp, g);
      playWindChime();
      ambienceTimer = setInterval(() => {
        if (Math.random() < 0.6) playWindChime();
      }, 2200);
    }
  }

  function setHeartbeat(bpm) {
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
    if (!bpm || !ensure()) return;
    const pulse = () => {
      if (!ctx) return;
      const t = ctx.currentTime;
      [0, 0.17].forEach((off, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(i === 0 ? 64 : 52, t + off);
        osc.frequency.exponentialRampToValueAtTime(28, t + off + 0.12);
        g.gain.setValueAtTime(i === 0 ? 0.24 : 0.16, t + off);
        g.gain.exponentialRampToValueAtTime(0.001, t + off + 0.14);
        osc.connect(g);
        g.connect(master);
        osc.start(t + off);
        osc.stop(t + off + 0.16);
      });
    };
    pulse();
    heartbeatTimer = setInterval(pulse, Math.max(320, Math.round(60000 / bpm)));
  }

  return {
    ensure,
    setMotor,
    playBing,
    playDoorSlide,
    playButtonClick,
    playLeverClank,
    playFlickerSnap,
    playThud,
    setAmbience,
    setHeartbeat,
  };
})();
