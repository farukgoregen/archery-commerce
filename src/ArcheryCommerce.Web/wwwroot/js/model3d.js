/* Ürün 3D görüntüleyici (ADR-0014). Bağımlılıksız WebGL2.
   GLB okur; döndürme, yakınlaştırma, parçaya tıklayıp seçme, parça rengi, parçaları ayırma.
   3D yalnızca görseldir: seçimler sunucuda doğrulanacak ürün seçeneklerine aktarılır, burada fiyat hesaplanmaz. */
(function () {
  "use strict";

  // ---------- küçük matris yardımcıları (sütun öncelikli) ----------
  const I = () => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
  function mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
    return o;
  }
  function trs(t, q, s) {
    t = t || [0,0,0]; q = q || [0,0,0,1]; s = s || [1,1,1];
    const [x, y, z, w] = q;
    return new Float32Array([
      (1 - 2*(y*y + z*z)) * s[0], (2*(x*y + z*w)) * s[0], (2*(x*z - y*w)) * s[0], 0,
      (2*(x*y - z*w)) * s[1], (1 - 2*(x*x + z*z)) * s[1], (2*(y*z + x*w)) * s[1], 0,
      (2*(x*z + y*w)) * s[2], (2*(y*z - x*w)) * s[2], (1 - 2*(x*x + y*y)) * s[2], 0,
      t[0], t[1], t[2], 1]);
  }
  const translate = (v) => trs(v);
  function perspective(fov, asp, n, f) {
    const t = 1 / Math.tan(fov / 2), d = 1 / (n - f);
    return new Float32Array([t / asp,0,0,0, 0,t,0,0, 0,0,(f + n) * d,-1, 0,0,2 * f * n * d,0]);
  }
  function lookAt(e, c, u) {
    let zx = e[0]-c[0], zy = e[1]-c[1], zz = e[2]-c[2]; let l = Math.hypot(zx, zy, zz); zx/=l; zy/=l; zz/=l;
    let xx = u[1]*zz - u[2]*zy, xy = u[2]*zx - u[0]*zz, xz = u[0]*zy - u[1]*zx; l = Math.hypot(xx, xy, xz); xx/=l; xy/=l; xz/=l;
    const yx = zy*xz - zz*xy, yy = zz*xx - zx*xz, yz = zx*xy - zy*xx;
    return new Float32Array([xx,yx,zx,0, xy,yy,zy,0, xz,yz,zz,0,
      -(xx*e[0]+xy*e[1]+xz*e[2]), -(yx*e[0]+yy*e[1]+yz*e[2]), -(zx*e[0]+zy*e[1]+zz*e[2]), 1]);
  }
  const apply = (m, p) => [m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12], m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13], m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
  const hex = (h) => [parseInt(h.slice(1,3),16)/255, parseInt(h.slice(3,5),16)/255, parseInt(h.slice(5,7),16)/255];
  const ease = (t) => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;

  // ---------- GLB okuma ----------
  function parseGlb(buf) {
    const dv = new DataView(buf);
    if (dv.getUint32(0, true) !== 0x46546C67) throw new Error("GLB değil");
    let o = 12, json = null, bin = null;
    while (o < buf.byteLength) {
      const len = dv.getUint32(o, true), type = dv.getUint32(o + 4, true);
      if (type === 0x4E4F534A) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, o + 8, len)));
      else if (type === 0x004E4942) bin = new Uint8Array(buf, o + 8, len);
      o += 8 + len;
    }
    return { json, bin };
  }
  const TYPES = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
  const COUNT = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
  function accessor(g, bin, i) {
    const a = g.accessors[i], v = g.bufferViews[a.bufferView], T = TYPES[a.componentType];
    const n = COUNT[a.type], stride = v.byteStride || n * T.BYTES_PER_ELEMENT;
    const off = bin.byteOffset + (v.byteOffset || 0) + (a.byteOffset || 0);
    return { a, data: new T(bin.buffer, off, (a.count - 1) * stride / T.BYTES_PER_ELEMENT + n), size: n, stride, type: a.componentType, norm: !!a.normalized };
  }

  // ---------- gölgelendiriciler ----------
  const VS = `#version 300 es
  in vec3 aPos; in vec3 aNrm; uniform mat4 uVP, uM; out vec3 vN; out vec3 vW;
  void main(){ vec4 w = uM * vec4(aPos,1.); vW = w.xyz; vN = mat3(uM) * aNrm; gl_Position = uVP * w; }`;
  const FS = `#version 300 es
  precision highp float; in vec3 vN; in vec3 vW; uniform vec3 uColor, uCam; uniform float uSel, uHover; out vec4 o;
  void main(){
    vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n;
    vec3 base = pow(uColor, vec3(2.2));
    vec3 L1 = normalize(vec3(.55,.85,.65)), L2 = normalize(vec3(-.7,.25,-.55));
    vec3 V = normalize(uCam - vW), H = normalize(L1 + V);
    float d1 = max(dot(n,L1),0.), d2 = max(dot(n,L2),0.);
    float sp = pow(max(dot(n,H),0.), 48.) * .22;
    vec3 amb = mix(vec3(.16,.12,.09), vec3(.40,.38,.35), .5 + .5*n.y);
    float rim = pow(1. - max(dot(n,V),0.), 2.5);
    vec3 c = base * (amb + d1*vec3(1.,.95,.86) + d2*vec3(.45,.52,.62)*.45) + sp;
    c += rim * (uSel*.9 + uHover*.35) * vec3(.88,.64,.28); c = mix(c, c*1.12 + vec3(.03,.02,0.), uSel);
    o = vec4(pow(c, vec3(1./2.2)), 1.);
  }`;
  const PICK_FS = `#version 300 es
  precision highp float; uniform vec3 uId; out vec4 o; void main(){ o = vec4(uId,1.); }`;
  const SH_VS = `#version 300 es
  in vec2 aQ; uniform mat4 uVP; uniform vec3 uC; uniform vec2 uR; out vec2 vQ;
  void main(){ vQ = aQ; gl_Position = uVP * vec4(uC.x + aQ.x*uR.x, uC.y, uC.z + aQ.y*uR.y, 1.); }`;
  const SH_FS = `#version 300 es
  precision highp float; in vec2 vQ; out vec4 o;
  void main(){ float d = length(vQ); o = vec4(.10,.07,.05, smoothstep(1.,.05,d) * .42); }`;

  // Kapağa yazılan isim: tuvalde çizilen yazı, kapağın üst yüzüne oturan dokulu bir dörtgen olarak çizilir.
  const DEC_VS = `#version 300 es
  in vec2 aQ; uniform mat4 uVP, uM; uniform vec3 uC, uU, uV; out vec2 vT;
  void main(){ vT = aQ * .5 + .5; gl_Position = uVP * uM * vec4(uC + aQ.x * uU + aQ.y * uV, 1.); }`;
  const DEC_FS = `#version 300 es
  precision highp float; in vec2 vT; uniform sampler2D uTex; out vec4 o;
  void main(){ vec4 c = texture(uTex, vec2(vT.x, 1. - vT.y)); if (c.a < .02) discard; o = c; }`;

  function program(gl, vs, fs) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
    return { p, u };
  }

  // ---------- görüntüleyici ----------
  function Viewer(canvas, glb, onPick, onHover) {
    const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: false });
    if (!gl) throw new Error("WebGL2 yok");
    const main = program(gl, VS, FS), pick = program(gl, VS, PICK_FS), shadow = program(gl, SH_VS, SH_FS), decal = program(gl, DEC_VS, DEC_FS);
    const { json: g, bin } = parseGlb(glb);
    const parts = [];
    let mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];

    function nodeMatrix(n) { return n.matrix ? new Float32Array(n.matrix) : trs(n.translation, n.rotation, n.scale); }
    function walk(idx, parent) {
      const n = g.nodes[idx], local = nodeMatrix(n);
      if (n.mesh !== undefined) {
        const prim = g.meshes[n.mesh].primitives[0];
        const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
        const bind = (acc, loc) => {
          const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, acc.data, gl.STATIC_DRAW);
          gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, acc.size, acc.type, acc.norm, acc.stride, 0);
        };
        const pos = accessor(g, bin, prim.attributes.POSITION);
        bind(pos, 0); bind(accessor(g, bin, prim.attributes.NORMAL), 1);
        const ix = accessor(g, bin, prim.indices);
        const eb = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix.data, gl.STATIC_DRAW);
        gl.bindVertexArray(null);
        const ex = n.extras || {};
        const world = mul(parent, local);
        // sınır kutusu (sekiz köşe)
        const a = pos.a.min, b = pos.a.max;
        for (let k = 0; k < 8; k++) {
          const p = apply(world, [k & 1 ? b[0] : a[0], k & 2 ? b[1] : a[1], k & 4 ? b[2] : a[2]]);
          for (let j = 0; j < 3; j++) { mn[j] = Math.min(mn[j], p[j]); mx[j] = Math.max(mx[j], p[j]); }
        }
        parts.push({ ad: n.name, etiket: ex.etiket || n.name, ayir: ex.ayir || [0,0,0], parent, local, vao,
          renk: ex.renk || n.name, grup: ex.grup || null, kosul: ex.kosul || null, visible: !ex.kosul,
          count: ix.a.count, itype: ix.type, color: [.55,.36,.2], id: parts.length + 1 });
      }
      (n.children || []).forEach((c) => walk(c, mul(parent, local)));
    }
    (g.scenes[g.scene || 0].nodes).forEach((n) => walk(n, I()));
    const meta = Object.assign({ gruplar: {}, secimler: {}, renkEtiketleri: {} }, ...(g.scenes[g.scene || 0].nodes.map((n) => g.nodes[n].extras || {})));
    const grupDurum = {}; Object.keys(meta.gruplar).forEach((k) => grupDurum[k] = { v: 0, from: 0, to: 0, start: 0 });

    const center = [(mn[0]+mx[0])/2, (mn[1]+mx[1])/2, (mn[2]+mx[2])/2];
    const radius = Math.hypot(mx[0]-mn[0], mx[1]-mn[1], mx[2]-mn[2]) / 2;
    // Kamera mesafesi: modelin dikey ve yatay yarı boyu ile tuvalin en-boy oranına göre (uzun ok da dik çanta da kadraja sığar)
    const hy = (mx[1] - mn[1]) / 2, hxz = Math.hypot(mx[0] - mn[0], mx[2] - mn[2]) / 2;
    const fitFor = (asp) => Math.max(hy / Math.tan(.3), hxz / (Math.tan(.3) * asp)) * 1.12 + Math.min(hy, hxz) * .4;
    let fit = fitFor(canvas.clientWidth / Math.max(1, canvas.clientHeight) || 1.4), userZoom = false;
    const cam = { theta: -.9, phi: .22, dist: fit, tTheta: -.9, tPhi: .22, tDist: fit };
    const startCam = { ...cam };
    let explode = 0, explodeTarget = 0, explodeFrom = 0, explodeStart = 0;
    let selected = null, hovered = null, dirty = true, raf = 0, kapandi = false;
    const secimDurum = {};
    const isim = { alan: meta.isimAlani || null, tex: null, metin: "" };
    const kosulUyar = (kosul) => Object.entries(kosul).every(([k, val]) =>
      typeof val === "string" && val.startsWith("!") ? secimDurum[k] !== val.slice(1) : secimDurum[k] === val);

    const quad = gl.createVertexArray(); gl.bindVertexArray(quad);
    const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);

    let fbo = null, fboTex = null, fboDepth = null, fw = 0, fh = 0;
    function ensurePick(w, h) {
      if (fbo && fw === w && fh === h) return;
      fw = w; fh = h;
      if (!fbo) { fbo = gl.createFramebuffer(); fboTex = gl.createTexture(); fboDepth = gl.createRenderbuffer(); }
      gl.bindTexture(gl.TEXTURE_2D, fboTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindRenderbuffer(gl.RENDERBUFFER, fboDepth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fboTex, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, fboDepth);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    function eye() {
      const c = Math.cos(cam.phi);
      return [center[0] + cam.dist * c * Math.sin(cam.theta), center[1] + cam.dist * Math.sin(cam.phi), center[2] + cam.dist * c * Math.cos(cam.theta)];
    }
    function partMatrix(p) {
      const k = ease(explode), gd = p.grup && grupDurum[p.grup], c = gd ? meta.gruplar[p.grup].cikar : [0,0,0], q = gd ? ease(gd.v) : 0;
      const off = translate([p.ayir[0] * k + c[0] * q, p.ayir[1] * k + c[1] * q, p.ayir[2] * k + c[2] * q]);
      return mul(mul(p.parent, off), p.local);
    }
    function vp() {
      const w = canvas.width, h = canvas.height;
      return mul(perspective(0.6, w / h, radius * .05, radius * 20), lookAt(eye(), center, [0, 1, 0]));
    }
    function draw() {
      const w = canvas.width, h = canvas.height, VP = vp(), e = eye();
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      // zemin gölgesi
      gl.useProgram(shadow.p); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniformMatrix4fv(shadow.u.uVP, false, VP); gl.uniform3f(shadow.u.uC, center[0], mn[1] - radius * .005, center[2]);
      gl.uniform2f(shadow.u.uR, (mx[0] - mn[0]) * .9 + radius * .25, (mx[2] - mn[2]) * .9 + radius * .25);
      gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.depthMask(true); gl.disable(gl.BLEND);
      gl.useProgram(main.p); gl.uniformMatrix4fv(main.u.uVP, false, VP); gl.uniform3fv(main.u.uCam, e);
      for (const p of parts) {
        if (!p.visible) continue;
        gl.uniformMatrix4fv(main.u.uM, false, partMatrix(p)); gl.uniform3fv(main.u.uColor, p.color);
        const sel = selected && p.renk === selected, hov = hovered && p.renk === hovered;
        gl.uniform1f(main.u.uSel, sel ? 1 : 0); gl.uniform1f(main.u.uHover, hov && !sel ? 1 : 0);
        gl.bindVertexArray(p.vao); gl.drawElements(gl.TRIANGLES, p.count, p.itype, 0);
      }
      drawName(VP);
      gl.bindVertexArray(null);
    }
    function drawName(VP) {
      const a = isim.alan; if (!a || !isim.tex || !isim.metin) return;
      const host = parts.find((p) => p.ad === a.parca); if (host && !host.visible) return;
      const k = ease(explode), ay = host ? host.ayir : [0, 0, 0];
      const M = mul(host ? host.parent : I(), translate([ay[0] * k, ay[1] * k, ay[2] * k]));
      const hu = a.uzunluk / 2, hv = a.genislik / 2;
      gl.useProgram(decal.p); gl.uniformMatrix4fv(decal.u.uVP, false, VP); gl.uniformMatrix4fv(decal.u.uM, false, M);
      gl.uniform3fv(decal.u.uC, a.merkez); gl.uniform3f(decal.u.uU, a.okuma[0] * hu, a.okuma[1] * hu, a.okuma[2] * hu);
      gl.uniform3f(decal.u.uV, a.yukari[0] * hv, a.yukari[1] * hv, a.yukari[2] * hv);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, isim.tex); gl.uniform1i(decal.u.uTex, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -4);
      gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.disable(gl.BLEND);
    }
    /** İsmi tuvale çizer: altın iplik dolgusu, koyu kontur (işleme ya da kabartma görünümü). */
    function nameTexture(text) {
      const a = isim.alan, W = 1024, H = Math.round(W * a.genislik / a.uzunluk);
      const c = document.createElement("canvas"); c.width = W; c.height = H;
      const x = c.getContext("2d"); x.clearRect(0, 0, W, H);
      let size = H * .62; const aile = "'Alegreya SC', 'Alegreya', Georgia, serif";
      x.font = `700 ${size}px ${aile}`;
      const w = x.measureText(text).width; if (w > W * .9) { size *= W * .9 / w; x.font = `700 ${size}px ${aile}`; }
      x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
      x.lineWidth = Math.max(4, size * .09); x.strokeStyle = "rgba(30,18,10,.95)"; x.strokeText(text, W / 2, H / 2 + size * .04);
      const gr = x.createLinearGradient(0, H / 2 - size / 2, 0, H / 2 + size / 2);
      gr.addColorStop(0, "#F1D79A"); gr.addColorStop(.5, "#C9A45C"); gr.addColorStop(1, "#8C6A2E");
      x.fillStyle = gr; x.fillText(text, W / 2, H / 2 + size * .04);
      if (!isim.tex) isim.tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, isim.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    function pickAt(x, y) {
      const w = canvas.width, h = canvas.height; ensurePick(w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
      gl.useProgram(pick.p); gl.uniformMatrix4fv(pick.u.uVP, false, vp());
      for (const p of parts) {
        if (!p.visible) continue;
        gl.uniformMatrix4fv(pick.u.uM, false, partMatrix(p)); gl.uniform3f(pick.u.uId, p.id / 255, 0, 0);
        gl.bindVertexArray(p.vao); gl.drawElements(gl.TRIANGLES, p.count, p.itype, 0);
      }
      const px = new Uint8Array(4); gl.readPixels(Math.floor(x), Math.floor(h - y), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null);
      return px[3] && parts[px[0] - 1] ? parts[px[0] - 1].renk : null;
    }

    function frame(now) {
      raf = 0;
      let moving = false;
      const k = .18;
      for (const [a, b] of [["theta", "tTheta"], ["phi", "tPhi"], ["dist", "tDist"]]) {
        const d = cam[b] - cam[a];
        if (Math.abs(d) > 1e-4 * (a === "dist" ? radius : 1)) { cam[a] += d * k; moving = true; } else cam[a] = cam[b];
      }
      for (const gd of Object.values(grupDurum)) if (gd.v !== gd.to) {
        const t = Math.min(1, (now - gd.start) / 800); gd.v = gd.from + (gd.to - gd.from) * t; if (t < 1) moving = true; else gd.v = gd.to;
      }
      if (explode !== explodeTarget) {
        const t = Math.min(1, (now - explodeStart) / 650);
        explode = explodeFrom + (explodeTarget - explodeFrom) * t; if (t < 1) moving = true; else explode = explodeTarget;
      }
      draw(); dirty = false;
      if (moving) request();
    }
    function request() { if (!raf && !kapandi) raf = requestAnimationFrame(frame); }

    function resize() {
      const r = canvas.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      fit = fitFor(w / h);
      if (!userZoom) cam.tDist = fit;
      request();
    }
    const ro = new ResizeObserver(resize); ro.observe(canvas); resize();

    // ---------- etkileşim ----------
    const pointers = new Map(); let downAt = null, pinch = 0;
    canvas.addEventListener("pointerdown", (e) => {
      canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]);
      downAt = [e.clientX, e.clientY]; if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = Math.hypot(a[0]-b[0], a[1]-b[1]); }
    });
    canvas.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      if (!pointers.has(e.pointerId)) {
        if (e.pointerType === "mouse") {
          const d = canvas.width / r.width, id = pickAt((e.clientX - r.left) * d, (e.clientY - r.top) * d);
          if (id !== hovered) { hovered = id; canvas.style.cursor = id ? "pointer" : "grab"; onHover && onHover(id); request(); }
        }
        return;
      }
      const prev = pointers.get(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]);
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()], d = Math.hypot(a[0]-b[0], a[1]-b[1]);
        userZoom = true; if (pinch) cam.tDist =Math.min(radius * 9, Math.max(radius * .8, cam.tDist * pinch / d)); pinch = d;
      } else {
        cam.tTheta -= (e.clientX - prev[0]) * .008;
        cam.tPhi = Math.min(1.35, Math.max(-.25, cam.tPhi + (e.clientY - prev[1]) * .006));
        canvas.style.cursor = "grabbing";
      }
      request();
    });
    const up = (e) => {
      if (pointers.has(e.pointerId) && downAt && pointers.size === 1 && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 5) {
        const r = canvas.getBoundingClientRect(), d = canvas.width / r.width;
        const id = pickAt((e.clientX - r.left) * d, (e.clientY - r.top) * d);
        api.select(id); onPick && onPick(id);
      }
      pointers.delete(e.pointerId); pinch = 0; canvas.style.cursor = hovered ? "pointer" : "grab";
    };
    canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("pointerleave", () => { if (hovered) { hovered = null; onHover && onHover(null); request(); } });
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault(); userZoom = true; cam.tDist =Math.min(radius * 9, Math.max(radius * .8, cam.tDist * Math.exp(e.deltaY * .0012))); request();
    }, { passive: false });
    canvas.addEventListener("keydown", (e) => {
      const m = { ArrowLeft: () => cam.tTheta += .2, ArrowRight: () => cam.tTheta -= .2, ArrowUp: () => cam.tPhi = Math.min(1.35, cam.tPhi + .15),
        ArrowDown: () => cam.tPhi = Math.max(-.25, cam.tPhi - .15), "+": () => cam.tDist = Math.max(radius * .8, cam.tDist * .85), "-": () => cam.tDist = Math.min(radius * 9, cam.tDist * 1.15) }[e.key];
      if (m) { e.preventDefault(); m(); request(); }
    });

    const api = {
      meta,
      durum: () => ({ center, radius, mn, mx, cam: { ...cam } }),
      /** Renklendirilebilir mantıksal parçalar (aynı 'renk' anahtarını paylaşan ağlar tek parça sayılır). */
      parts() {
        const seen = new Map();
        for (const p of parts) if (!seen.has(p.renk)) seen.set(p.renk, { ad: p.renk, etiket: meta.renkEtiketleri[p.renk] || p.etiket, grup: p.grup });
        return [...seen.values()];
      },
      setColor(ad, h) { const c = hex(h); parts.forEach((p) => { if (p.renk === ad) p.color = c; }); request(); },
      select(ad) { selected = ad || null; request(); },
      choose(secim, secenek) {
        secimDurum[secim] = secenek;
        parts.forEach((p) => { if (p.kosul) p.visible = kosulUyar(p.kosul); });
        request();
      },
      /** Kapağa isim yazar (boş metin ismi kaldırır). Yazı tipi yüklenene kadar bekler. */
      async setName(text) {
        text = (text || "").trim(); isim.metin = text;
        if (!isim.alan) return false;
        if (text) {
          try { if (document.fonts && document.fonts.load) await document.fonts.load("700 64px 'Alegreya SC'"); } catch (e) { /* yedek yazı tipiyle sürer */ }
          if (isim.metin !== text || kapandi) return true; // bu arada yeni harf yazıldı
          nameTexture(text);
        }
        request(); return true;
      },
      hasNameArea: () => !!isim.alan,
      look(theta, phi) { if (Number.isFinite(theta)) cam.tTheta = theta; if (Number.isFinite(phi)) cam.tPhi = phi; request(); },
      dispose() {
        kapandi = true; if (raf) cancelAnimationFrame(raf); raf = 0; ro.disconnect();
        const ext = gl.getExtension("WEBGL_lose_context"); if (ext) ext.loseContext();
      },
      group(ad, on) { const gd = grupDurum[ad]; if (!gd) return; gd.from = gd.v; gd.to = on ? 1 : 0; gd.start = performance.now(); if (on) cam.tDist = Math.max(cam.tDist, fit * 1.15); request(); },
      explode(on) { explodeFrom = explode; explodeTarget = on ? 1 : 0; explodeStart = performance.now(); cam.tDist = on ? Math.max(cam.tDist, fit * 1.45) : fit; request(); },
      view(theta, phi) { if (Number.isFinite(theta)) { cam.theta = cam.tTheta = startCam.theta = theta; } if (Number.isFinite(phi)) { cam.phi = cam.tPhi = startCam.phi = phi; } request(); },
      reset() { userZoom = false; Object.assign(cam, { tTheta: startCam.theta, tPhi: startCam.phi, tDist: fit }); request(); },
    };
    return api;
  }

  // ---------- sayfa denetleyicisi ----------
  // Blazor enhanced navigation aynı <section> ve <canvas> öğelerini yeni sayfada yeniden kullanabilir.
  // Bu yüzden her kurulum kendi tuvalini ve dinleyicilerini taşır; ürün değişince eskisi tamamen kapatılır.
  async function init(root) {
    if (!root) return;
    const yol = root.dataset.glb;
    if (root._m3d && root._m3d.yol === yol && root.contains(root._m3d.canvas)) return;
    if (root._m3d) root._m3d.kapat();
    const ac = new AbortController(), on = (el, ev, fn) => el && el.addEventListener(ev, fn, { signal: ac.signal });
    const eski = root.querySelector("canvas"), canvas = eski.cloneNode(false); eski.replaceWith(canvas);
    const kayit = { yol, canvas, v: null, kapat() { ac.abort(); if (this.v) this.v.dispose(); } };
    root._m3d = kayit;
    root.classList.remove("hazir");
    const durum = root.querySelector("[data-durum]");
    const listEl = root.querySelector("[data-parcalar]"), swEl = root.querySelector("[data-renkler]"), selEl = root.querySelector("[data-secili]");
    const secimEl = root.querySelector("[data-secimler]"), blok = root.querySelector("[data-secim-blok]");
    [listEl, swEl, secimEl].forEach((e) => e && (e.innerHTML = ""));
    if (durum) { durum.hidden = false; durum.textContent = "3D model yükleniyor…"; }
    try {
      const [glb, pal] = await Promise.all([
        fetch(yol).then((r) => { if (!r.ok) throw new Error("model " + r.status); return r.arrayBuffer(); }),
        fetch(root.dataset.renkler, { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error("palet " + r.status); return r.json(); }),
      ]);
      if (root._m3d !== kayit) return; // bu arada başka ürüne geçildi
      const renk = (ad) => pal.renkler.find((r) => r.ad === ad) || pal.renkler[0];
      const izinli = (ad) => { const l = (pal.parcalar[ad] || {}).izinli; return l && l.length ? pal.renkler.filter((r) => l.includes(r.ad)) : pal.renkler; };
      const secim = {}; let aktif = null;
      const v = Viewer(canvas, glb, (ad) => sec(ad), null);
      kayit.v = v;
      const parts = v.parts();
      if (root.dataset.aci) v.view(parseFloat(root.dataset.aci), root.dataset.egim ? parseFloat(root.dataset.egim) : undefined);

      function varsayilan() { parts.forEach((p) => { secim[p.ad] = renk((pal.parcalar[p.ad] || {}).varsayilan).ad; v.setColor(p.ad, renk(secim[p.ad]).hex); }); }
      function listeCiz() {
        listEl.innerHTML = "";
        parts.forEach((p) => {
          const b = document.createElement("button"); b.type = "button"; b.className = "parca" + (p.ad === aktif ? " on" : "");
          b.setAttribute("aria-pressed", p.ad === aktif ? "true" : "false");
          b.innerHTML = `<span class="nokta" style="background:${renk(secim[p.ad]).hex}"></span><span class="ad"></span><span class="renk-ad"></span>`;
          b.querySelector(".ad").textContent = p.etiket; b.querySelector(".renk-ad").textContent = secim[p.ad];
          b.addEventListener("click", () => sec(p.ad === aktif ? null : p.ad));
          listEl.appendChild(b);
        });
      }
      function renkCiz() {
        swEl.innerHTML = "";
        const p = parts.find((x) => x.ad === aktif);
        selEl.textContent = p ? p.etiket : "Önce bir parça seç: modelde parçaya tıkla ya da listeden seç.";
        if (!p) return;
        izinli(p.ad).forEach((r) => {
          const b = document.createElement("button"); b.type = "button"; b.className = "renk" + (secim[p.ad] === r.ad ? " on" : "");
          b.style.setProperty("--renk", r.hex); b.title = r.ad; b.setAttribute("aria-label", r.ad);
          b.setAttribute("aria-pressed", secim[p.ad] === r.ad ? "true" : "false");
          b.innerHTML = `<span class="kare"></span><span class="ad"></span>`; b.querySelector(".ad").textContent = r.ad;
          if (r.fiyat > 0 && r.ad !== renk((pal.parcalar[p.ad] || {}).varsayilan).ad) b.title = `${r.ad} (+${para(r.fiyat)})`;
          b.addEventListener("click", () => { secim[p.ad] = r.ad; v.setColor(p.ad, r.hex); listeCiz(); renkCiz(); yay(); });
          swEl.appendChild(b);
        });
      }
      function sec(ad) { aktif = ad; v.select(ad); listeCiz(); renkCiz(); }

      const ayir = root.querySelector("[data-ayir]"); let acik = false;
      if (ayir) { ayir.textContent = "Parçaları ayır"; ayir.setAttribute("aria-pressed", "false"); }
      on(ayir, "click", () => { acik = !acik; v.explode(acik); ayir.textContent = acik ? "Parçaları birleştir" : "Parçaları ayır"; ayir.setAttribute("aria-pressed", acik); });

      // seçimler (desen, yer): her biri kendi başlığıyla; bir seçeneğin kamerası varsa model ona döner
      const secili = {};
      const secimler = Object.entries(v.meta.secimler);
      // kapağa isim: yazılınca kapağa motif konamaz, model ismi gösterir
      const isimEl = root.querySelector("[data-isim]"), isimBlok = root.querySelector("[data-isim-blok]");
      if (isimBlok) isimBlok.hidden = !v.hasNameArea();
      const isimVar = () => !!(isimEl && isimEl.value.trim());
      let isimZaman = 0;
      on(isimEl, "input", () => {
        clearTimeout(isimZaman);
        isimZaman = setTimeout(() => {
          if (isimVar() && secili.yer === "kapak") { secili.yer = "yan"; v.choose("yer", "yan"); }
          v.setName(isimEl.value); v.look(-0.9, 0.95); secimCiz(); yay();
        }, 160);
      });
      if (blok) blok.hidden = !secimler.length;
      function secimCiz() {
        if (!secimEl) return;
        secimEl.innerHTML = "";
        secimler.forEach(([ad, s]) => {
          if (secimler.length > 1) { const h = document.createElement("p"); h.className = "secim-baslik"; h.textContent = s.etiket; secimEl.appendChild(h); }
          const grid = document.createElement("div"); grid.className = "motif-secim";
          s.secenekler.forEach((o) => {
            const b = document.createElement("button"); b.type = "button";
            b.className = "secenek" + (secili[ad] === o.ad ? " on" : "") + (o.simge ? "" : " yazili");
            b.setAttribute("aria-pressed", secili[ad] === o.ad ? "true" : "false");
            const kilitli = ad === "yer" && o.ad === "kapak" && isimVar();
            if (kilitli) { b.disabled = true; b.title = "Kapağa isim yazıldığı için motif kapağa konamaz."; }
            b.innerHTML = (o.simge ? `<span class="s-simge" data-ciz="${o.simge}" data-boyut="34"></span>` : "") + `<span class="s-ad"></span><span class="s-anlam"></span>`;
            b.querySelector(".s-ad").textContent = o.etiket;
            const ek = ad === "motif" && pal.motifler && pal.motifler[o.ad] > 0 ? ` · +${para(pal.motifler[o.ad])}` : "";
            b.querySelector(".s-anlam").textContent = (o.anlam || "") + ek;
            b.addEventListener("click", () => {
              secili[ad] = o.ad; v.choose(ad, o.ad);
              if (o.kamera) v.look(o.kamera.aci, o.kamera.egim);
              secimCiz(); yay();
            });
            grid.appendChild(b);
          });
          secimEl.appendChild(grid);
        });
        if (window.Motif) window.Motif.init();
      }
      function secimVarsayilan() { secimler.forEach(([ad, s]) => { secili[ad] = s.varsayilan; v.choose(ad, s.varsayilan); }); }

      // Seçim durumu: ürün formundaki gizli alana yazılır, fiyat sunucuda hesaplanıp gösterilir (istemci fiyat hesaplamaz).
      const form = root.dataset.form ? document.getElementById(root.dataset.form) : null;
      const fiyatEl = root.querySelector("[data-fiyat]");
      const gizliler = () => form ? document.querySelectorAll("input[name='Kisisel']") : []; // masaüstü ve mobil satın alma formları
      const para = (n) => new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 2 }).format(n);
      let fiyatZaman = 0, fiyatSira = 0;
      function secimDurumu() {
        return { renkler: { ...secim }, motif: secili.motif || null, yer: secili.yer || null, isim: isimEl ? isimEl.value.trim() : "" };
      }
      function yay() {
        const d = secimDurumu();
        gizliler().forEach((g) => { g.value = JSON.stringify(d); });
        if (!fiyatEl || !root.dataset.fiyatUrl) return;
        clearTimeout(fiyatZaman);
        fiyatZaman = setTimeout(async () => {
          const sira = ++fiyatSira;
          const varyant = form ? (form.querySelector("[name='VariantId']:checked") || form.querySelector("[name='VariantId']")) : null;
          try {
            const r = await fetch(root.dataset.fiyatUrl, { method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ variantId: varyant ? parseInt(varyant.value, 10) : 0, kisisel: d }) });
            const j = await r.json(); if (sira !== fiyatSira) return;
            fiyatEl.hidden = false;
            if (j.hata) { fiyatEl.textContent = j.hata; fiyatEl.classList.add("hata"); return; }
            fiyatEl.classList.remove("hata");
            fiyatEl.innerHTML = "";
            const ekler = document.createElement("span"); ekler.className = "ekler";
            // ücretli kalemler varsa onlar, yoksa sunucunun özeti (ücretsiz seçimler de görünsün)
            ekler.textContent = j.ekler.length ? j.ekler.map((e) => `${e.ad} +${para(e.tutar)}`).join(" · ")
              : (j.ozet && j.ozet !== "Standart renkler" ? `${j.ozet} (ek ücret yok)` : "Kişiselleştirme eklenmedi");
            const top = document.createElement("b"); top.textContent = `Toplam ${para(j.birimFiyat)}`;
            fiyatEl.append(ekler, top);
            const ana = document.querySelector("[data-urun-fiyat]"); if (ana) ana.textContent = para(j.birimFiyat);
          } catch (e) { /* fiyat sepete eklerken sunucuda yeniden hesaplanır */ }
        }, 180);
      }
      if (form) on(form, "change", (e) => { if (e.target && e.target.name === "VariantId") yay(); });

      const sif = root.querySelector("[data-sifirla]");
      on(sif, "click", () => {
        if (isimEl) { isimEl.value = ""; v.setName(""); }
        varsayilan(); secimVarsayilan(); v.reset();
        if (acik) { acik = false; v.explode(false); ayir.textContent = "Parçaları ayır"; ayir.setAttribute("aria-pressed", "false"); }
        sec(null); secimCiz(); yay();
      });

      varsayilan(); secimVarsayilan(); listeCiz(); renkCiz(); secimCiz();
      if (isimEl && isimEl.value.trim()) v.setName(isimEl.value);
      yay();
      root.classList.add("hazir"); if (durum) durum.hidden = true;
      root.model3d = { v, secim, secili };
    } catch (err) {
      if (durum) { durum.hidden = false; durum.textContent = "3D görünüm açılamadı (" + err.message + "). Ürünü fotoğraflardan inceleyebilirsin."; }
      console.error(err);
    }
  }

  function boot() { document.querySelectorAll("[data-model3d]").forEach(init); }
  window.Model3D = { init, boot };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  if (window.Blazor && typeof window.Blazor.addEventListener === "function") window.Blazor.addEventListener("enhancedload", boot);
})();
