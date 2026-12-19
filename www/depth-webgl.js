/* YOMI v1.0 — Real-time WebGL 2.5D Depth-Parallax & Z-Displacement Engine
 * Uses real Hugging Face Depth-Anything-V2-Small depth maps (assets/depth/*.jpg)
 * to displace both live <video> streams and <img> corridor scenes in real time
 * based on 3D head-turning (yaw/pitch), cabin breathing/sway, pass-by zoom,
 * blackout flickers, and mid-sprint mutation distortion.
 */
(function () {
  "use strict";

  const canvas = document.getElementById("corridor-webgl");
  if (!canvas) {
    window.YomiDepth = { setSource() {}, setDepth() {}, setMotion() {}, setEffect() {}, isActive: () => false };
    return;
  }

  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "high-performance" })
    || canvas.getContext("experimental-webgl");

  if (!gl) {
    canvas.style.display = "none";
    window.YomiDepth = { setSource() {}, setDepth() {}, setMotion() {}, setEffect() {}, isActive: () => false };
    return;
  }

  const VS = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      vUv.y = 1.0 - vUv.y;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FS = `
    precision mediump float;
    uniform sampler2D uColor;
    uniform sampler2D uDepth;
    uniform vec2 uParallax;
    uniform float uZoom;
    uniform float uShiftX;
    uniform float uBlackout;
    uniform float uMutate;
    uniform float uTime;
    uniform float uDepthStrength;
    varying vec2 vUv;

    void main() {
      // Base UV with subtle pass-by zoom & lateral shift (human passing camera)
      vec2 baseUv = (vUv - 0.5) / max(0.85, uZoom) + 0.5;
      baseUv.x += uShiftX;

      // 2-step parallax occlusion sampling from HF Depth-Anything-V2-Small map
      float d0 = texture2D(uDepth, clamp(baseUv, 0.01, 0.99)).r;
      vec2 off1 = (d0 - 0.48) * uParallax * uDepthStrength;
      vec2 uv1 = clamp(baseUv + off1 * 0.6, 0.008, 0.992);
      float d1 = texture2D(uDepth, uv1).r;
      vec2 finalUv = clamp(baseUv + (d1 - 0.48) * uParallax * uDepthStrength, 0.006, 0.994);

      vec3 col;
      if (uMutate > 0.01) {
        // Mid-sprint mutation: sudden organic distortion + chromatic tear + cold crimson bleed
        float jitter = sin(uTime * 42.0 + finalUv.y * 28.0) * 0.014 * uMutate;
        vec2 mUv = clamp(finalUv + vec2(jitter, 0.0), 0.005, 0.995);
        float r = texture2D(uColor, clamp(mUv + vec2(0.012 * uMutate, 0.0), 0.005, 0.995)).r;
        float g = texture2D(uColor, mUv).g;
        float b = texture2D(uColor, clamp(mUv - vec2(0.010 * uMutate, 0.0), 0.005, 0.995)).b;
        col = vec3(r * (1.0 + 0.35 * uMutate), g * (1.0 - 0.25 * uMutate), b * (1.0 - 0.22 * uMutate));
      } else {
        col = texture2D(uColor, finalUv).rgb;
      }

      // Depth-aware cold atmospheric attenuation (far corridor sinks into cold darkness)
      float farFog = clamp(1.0 - d1, 0.0, 1.0);
      vec3 coldFog = vec3(0.025, 0.042, 0.038);
      col = mix(col, coldFog, farFog * 0.22);

      // Hard doorway shadow vignette along left/right/top frame edges
      float edgeX = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
      float edgeY = smoothstep(0.0, 0.10, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
      col *= mix(0.46, 1.0, edgeX * edgeY);

      // Real blackout flicker dimming
      col *= clamp(1.0 - uBlackout, 0.03, 1.0);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  function makeTex(unit) {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255]));
    return t;
  }

  const colorTex = makeTex(0);
  const depthTex = makeTex(1);

  const uColor = gl.getUniformLocation(prog, "uColor");
  const uDepth = gl.getUniformLocation(prog, "uDepth");
  const uParallax = gl.getUniformLocation(prog, "uParallax");
  const uZoom = gl.getUniformLocation(prog, "uZoom");
  const uShiftX = gl.getUniformLocation(prog, "uShiftX");
  const uBlackout = gl.getUniformLocation(prog, "uBlackout");
  const uMutate = gl.getUniformLocation(prog, "uMutate");
  const uTime = gl.getUniformLocation(prog, "uTime");
  const uDepthStrength = gl.getUniformLocation(prog, "uDepthStrength");

  gl.uniform1i(uColor, 0);
  gl.uniform1i(uDepth, 1);

  let activeSource = null; // HTMLVideoElement | HTMLImageElement
  let sourceDirty = false;
  let depthImg = new Image();
  depthImg.crossOrigin = "anonymous";
  let depthReady = false;
  let lastDepthUrl = "";

  const motion = { px: 0, py: 0, zoom: 1.03, shiftX: 0, blackout: 0, mutate: 0, strength: 0.055 };

  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(2, Math.round(r.width * dpr));
    const h = Math.max(2, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }

  function setDepth(url) {
    if (!url || url === lastDepthUrl) return;
    lastDepthUrl = url;
    depthReady = false;
    depthImg = new Image();
    depthImg.onload = () => {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, depthTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, depthImg);
      depthReady = true;
    };
    depthImg.src = url;
  }

  function setSource(el) {
    activeSource = el;
    sourceDirty = true;
  }

  function setMotion(px, py) {
    if (px && typeof px === "object") {
      motion.px = Number.isFinite(px.yaw) ? px.yaw : (Number.isFinite(px.px) ? px.px : 0);
      motion.py = Number.isFinite(px.pitch) ? px.pitch : (Number.isFinite(px.py) ? px.py : 0);
      if (Number.isFinite(px.zoom)) motion.zoom = px.zoom;
      if (Number.isFinite(px.shiftX)) motion.shiftX = px.shiftX;
    } else {
      motion.px = Number.isFinite(px) ? px : 0;
      motion.py = Number.isFinite(py) ? py : 0;
    }
  }

  function setEffect(opts) {
    if (!opts) return;
    if (opts.zoom !== undefined) motion.zoom = opts.zoom;
    if (opts.shiftX !== undefined) motion.shiftX = opts.shiftX;
    if (opts.blackout !== undefined) motion.blackout = opts.blackout;
    if (opts.mutate !== undefined) motion.mutate = opts.mutate;
    if (opts.strength !== undefined) motion.strength = opts.strength;
    if (opts.depthStrength !== undefined) motion.strength = opts.depthStrength;
  }

  function render(ts) {
    requestAnimationFrame(render);
    if (!activeSource) return;
    resize();

    const isVideo = activeSource.tagName === "VIDEO";
    let canUpload = false;
    if (isVideo) {
      canUpload = activeSource.readyState >= 2 && activeSource.videoWidth > 0;
    } else {
      canUpload = activeSource.complete && activeSource.naturalWidth > 0 && sourceDirty;
    }

    if (canUpload) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, colorTex);
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, activeSource);
        if (!isVideo) sourceDirty = false;
      } catch (_) {}
    }

    gl.useProgram(prog);
    gl.uniform2f(uParallax, motion.px, motion.py);
    gl.uniform1f(uZoom, motion.zoom);
    gl.uniform1f(uShiftX, motion.shiftX);
    gl.uniform1f(uBlackout, motion.blackout);
    gl.uniform1f(uMutate, motion.mutate);
    gl.uniform1f(uTime, ts * 0.001);
    gl.uniform1f(uDepthStrength, depthReady ? motion.strength : 0.015);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  requestAnimationFrame(render);

  window.YomiDepth = {
    setSource,
    setDepth,
    setMotion,
    setEffect,
    isActive: () => true,
    hasDepthMap: () => depthReady,
  };
})();
