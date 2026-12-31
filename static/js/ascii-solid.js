"use strict";
// A wireframe solid drawn live in characters, on the same dark screen as the ASCII heroes: a slab the
// shape of an e-reader (3:4, thin), a Tesser-4C7 tile, the parking light's LED strip, or the Ascended
// Lotus, floats, turning slowly and bobbing. The strip swings rather than spins, so its LEDs stay in view,
// and they run the firmware's own cycle as a car parks. The lotus's petals glow from inside, breathing on
// its firmware's own breath, with a stick standing in it. The watch swings a little and its screen shows the
// reader's own time; every minute a cursor erases it and types the new one, as the cursor_ watchface does. Its edges are bold characters, the
// same family as the fox and the drop, each cell keeping its own character as the edge passes through it;
// corners are +. Nearer edges are brighter; the corners take the theme's second colour. A dim field of
// characters sits behind it, and a blurred copy of the edges glows. With reduced motion it draws one frame.
//
//   <div class="hero backdrop solid" data-solid="slab" role="img" aria-label="..."></div>
//
// Colours come from the theme: --accent for the edges, --accent-2 for the corners (and a tile's halo).
(function () {
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FONT = '"JetBrains Mono", Menlo, "SF Mono", Monaco, monospace';
  const FIELD_CHARS = Array.from("0123456789abcdefxyz{}[]()<>;:=+*/&|!?#$%@");
  const EDGE_CHARS = Array.from("ABCDEFGHKMNRSWXZ0123456789#$%&@*{}[]<>=?");
  // the lotus's inner glow: small characters, so the light reads as light and the edges stay edges
  const GLOW_CHARS = Array.from(".:'`,;-~");
  // a cell's own character, the same every time an edge passes through it
  const cellChar = (x, y) => EDGE_CHARS[(((x * 73856093) ^ (y * 19349663)) >>> 0) % EDGE_CHARS.length];
  const FPS = 30;
  // a rectangle across the solid at depth z, drawn as a loop of edges in `col` ("edge" or "corner")
  const rect = (w, h, z, col) => ({ col, pts: [[-w, -h, z], [w, -h, z], [w, h, z], [-w, h, z]] });
  // The Ascended Lotus: the lower half of a regular dodecahedron standing on a face, cut along its zigzag
  // equator (106 mm across, 52 tall). The pentagon floor, and five faces leaning out from it, each a petal
  // whose tip is a high point of the zigzag. With the zigzag's radius 1, the floor's radius is 1/φ and the
  // zigzag's low and high points sit 1/φ and 1 above it. A stick stands in the floor's centre.
  const lotus = () => {
    const PHI = (1 + Math.sqrt(5)) / 2, y0 = -0.8, b = [], u = [], w = [], edges = [], rim = [], faces = [[0, 1, 2, 3, 4]];
    const at = (r, a, y) => [r * Math.cos(a), y, r * Math.sin(a)];
    for (let i = 0; i < 5; i++) {
      const a = i * 2 * Math.PI / 5;
      b.push(at(1 / PHI, a, y0)); u.push(at(1, a, y0 + 1 / PHI)); w.push(at(1, a + Math.PI / 5, y0 + 1));
    }
    for (let i = 0; i < 5; i++) {  // vertices: the floor 0-4, the zigzag's low points 5-9, its tips 10-14
      const j = (i + 1) % 5;
      edges.push([i, j], [i, 5 + i]); rim.push([5 + i, 10 + i], [10 + i, 5 + j]);
      faces.push([i, j, 5 + j, 10 + i, 5 + i]);
    }
    return { verts: [...b, ...u, ...w], edges, rim, faces, stick: [[0, y0, 0], [0, 0.95, 0]], breath: true, tilt: 0.3, zoom: 0.95, at: 0.31 };
  };
  // A Pebble Time 2-ish watch: a rounded case (its outline at the front and back, joined at the corners),
  // the screen set into the front, three buttons on the right side, and the strap leaving the top and bottom,
  // narrower than the case, curling away behind and fading out. The screen shows the time (`clock`).
  const watch = () => {
    const hx = 0.8, hy = 0.9, hz = 0.12, r = 0.2, N = 4, verts = [], edges = [], rim = [], fades = [], marks = [];
    const outline = [];
    for (const [cx, cy, q] of [[hx - r, hy - r, 0], [r - hx, hy - r, 0.5], [r - hx, r - hy, 1], [hx - r, r - hy, 1.5]])
      for (let k = 0; k <= N; k++) {
        const a = (q + 0.5 * k / N) * Math.PI;
        outline.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
      }
    const n = outline.length;
    for (const z of [hz, -hz]) for (const [x, y] of outline) verts.push([x, y, z]);
    for (let i = 0; i < n; i++) edges.push([i, (i + 1) % n], [n + i, n + (i + 1) % n]);
    for (let c = 0; c < 4; c++) { const i = c * (N + 1) + N / 2; edges.push([i, n + i]); marks.push(i, n + i); }
    for (const by of [0.38, 0, -0.38]) {  // the buttons, small bumps on the right side
      const b = verts.length;
      verts.push([hx, by - 0.08, 0], [hx + 0.07, by - 0.08, 0], [hx + 0.07, by + 0.08, 0], [hx, by + 0.08, 0]);
      rim.push([b, b + 1], [b + 1, b + 2], [b + 2, b + 3]);
    }
    for (const sg of [1, -1]) {  // the strap: two rails curling back, fading as they leave the frame
      const b = verts.length, w = 0.5, K = 6;
      for (let k = 0; k <= K; k++) verts.push([-w, sg * (hy + 0.27 * k), -0.03 * k * k], [w, sg * (hy + 0.27 * k), -0.03 * k * k]);
      edges.push([b, b + 1]);
      fades.push([b + 4, b + 5, 0.35, 0.35]);  // a keeper across it
      const f = k => Math.max(0, (k / K - 0.25) / 0.75);  // full near the case, gone at the far end
      for (let k = 0; k < K; k++) fades.push([b + 2 * k, b + 2 * k + 2, f(k), f(k + 1)], [b + 2 * k + 1, b + 2 * k + 3, f(k), f(k + 1)]);
    }
    return { half: [hx, hy, hz], verts, edges, rim, fades, marks, loops: [rect(0.64, 0.7, hz, "edge")],
             screen: { hw: 0.64, hh: 0.7, z: hz }, clock: true, swing: true, swingAmp: 0.4, roll: 0, tilt: 0.1, zoom: 1.55, fit: 0.9, at: 0.25, rest: 0 };
  };
  // the watch's screen: the time in a 3 x 5 pixel font, each pixel two cells wide and one tall (square), and the
  // date below in plain characters. Phosphor green on black, as on the watch. The cursor erases and retypes the
  // time every minute at the face's own 180 ms a step (ANIM_FRAME_MS in cursor.c).
  const PIX = {
    "0": ["111", "101", "101", "101", "111"], "1": ["010", "110", "010", "010", "111"], "2": ["111", "001", "111", "100", "111"],
    "3": ["111", "001", "111", "001", "111"], "4": ["101", "101", "111", "001", "001"], "5": ["111", "100", "111", "001", "111"],
    "6": ["111", "100", "111", "101", "111"], "7": ["111", "001", "001", "001", "001"], "8": ["111", "101", "111", "101", "111"],
    "9": ["111", "101", "111", "001", "111"], ":": ["0", "1", "0", "1", "0"], "_": ["000", "000", "000", "000", "111"],
  };
  const PIXEL = "\u2588";  // a lit screen pixel: drawn as a block, a pixel of the display rather than a character
  const PHOSPHOR = [0, 255, 0], PHOSPHOR_DIM = [40, 205, 60];
  const STEP_MS = 180;
  const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  const pad = v => String(v).padStart(2, "0");
  // the erase-and-retype sequence from one time to the next, as the face runs it
  const retype = (from, to) => {
    const f = [from + "_"];
    for (let i = from.length; i > 0; i--) f.push(from.slice(0, i - 1) + "_");
    for (let j = 1; j <= to.length; j++) f.push(to.slice(0, j) + "_");
    f.push(to);
    return f;
  };
  // half sizes of each solid, on the axes x (width), y (height), z (depth), and any loops drawn on it
  const SOLIDS = {
    slab: { half: [0.75, 1.0, 0.13] },
    // a Tesser-4C7 tile, 72 x 72 x 28 mm: its screen on the front, and the halo (a band of clear
    // filament) lit round its sides just behind the lid
    tile: { half: [0.8, 0.8, 0.31], loops: [rect(0.8, 0.8, 0.266, "corner"), rect(0.8, 0.8, 0.133, "corner"), rect(0.46, 0.35, 0.31, "edge")] },
    // the parking light's strip, 22 LEDs up its face, standing on end; at rest, the bar nearly full
    strip: { half: [0.17, 1.25, 0.03], leds: 22, swing: true, rest: 6.0 },
    lotus: lotus(),
    watch: watch(),
  };
  // the lotus's breath, as in its firmware: a 6 s sine, never below 60%
  const BREATH_S = 6.0, BREATH_LOW = 0.6;
  const breath = t => BREATH_LOW + (1 - BREATH_LOW) * 0.5 * (1 + Math.sin(2 * Math.PI * t / BREATH_S));
  // a box's 8 corners from its half sizes: corner i is +x if i & 4, +y if i & 2, +z if i & 1
  const box = ([hx, hy, hz]) => Array.from({ length: 8 }, (_, i) => [i & 4 ? hx : -hx, i & 2 ? hy : -hy, i & 1 ? hz : -hz]);
  // is cell (x, y) inside the polygon ps (each [x, y, ...])
  const inside = (x, y, ps) => {
    let c = false;
    for (let i = 0, j = ps.length - 1; i < ps.length; j = i++) {
      const [xi, yi] = ps[i], [xj, yj] = ps[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  // the strip's colours, by position along the bar as in the firmware: green to half, amber to 80%, then red
  const LED_GREEN = [70, 220, 100], LED_AMBER = [255, 165, 40], LED_RED = [255, 70, 55];
  const ledColour = (i, n) => (i * 100 / n < 50 ? LED_GREEN : i * 100 / n < 80 ? LED_AMBER : LED_RED);
  const EDGES = [[0, 1], [1, 3], [3, 2], [2, 0], [4, 5], [5, 7], [7, 6], [6, 4], [0, 4], [1, 5], [2, 6], [3, 7]];

  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rgb = s => {
    const m = s.trim().match(/^#?([0-9a-f]{6})$/i);
    if (m) return [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16));
    const n = s.match(/\d+/g);
    return n ? n.slice(0, 3).map(Number) : [255, 255, 255];
  };
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const css = c => `rgb(${c[0]},${c[1]},${c[2]})`;

  class Solid {
    constructor(el) {
      this.el = el;
      const solid = SOLIDS[el.dataset.solid] || SOLIDS.slab;
      this.half = solid.half || [1, 1, 1]; this.loops = solid.loops || [];
      this.verts = solid.verts || box(this.half); this.edges = solid.edges || EDGES; this.faces = solid.faces || [];
      this.rim = solid.rim || [];  // edges drawn in the second colour (the lotus's petal outlines)
      this.stick = solid.stick || null; this.breathes = !!solid.breath;
      // size and place across (a fraction of the width); `data-zoom` / `data-at` on the element override them (a card)
      this.tilt = solid.tilt ?? 0.32; this.zoom = +el.dataset.zoom || solid.zoom || 1; this.at = +el.dataset.at || solid.at || 0.36;
      this.leds = solid.leds || 0; this.swing = !!solid.swing; this.rest = solid.rest ?? 7.0;
      this.swingAmp = solid.swingAmp ?? 1.05; this.rollAmp = solid.roll ?? 0.08; this.marks = solid.marks || null; this.fades = solid.fades || [];
      this.screen = solid.screen || null; this.fit = solid.fit || 0;
      // the clock: what the screen shows at rest, the retype in flight, and one retype a few seconds in
      this.clock = solid.clock ? { shown: null, anim: null, kick: performance.now() + 3500 } : null;
      const style = getComputedStyle(el);
      this.edge = rgb(style.getPropertyValue("--accent") || "#f75c14");
      this.corner = rgb(style.getPropertyValue("--accent-2") || "#3cc6c4");
      this.far = mix([0, 0, 0], this.edge, 0.28);
      this.fieldCol = mix([0, 0, 0], this.edge, 0.13);
      this.glowC = document.createElement("canvas"); this.sharp = document.createElement("canvas");
      this.glowC.className = "hero-glow"; this.sharp.className = "hero-sharp";
      el.append(this.glowC, this.sharp);
      this.sx = this.sharp.getContext("2d"); this.gx = this.glowC.getContext("2d");
      this.fieldC = document.createElement("canvas"); this.fx = this.fieldC.getContext("2d");
      this.visible = true;
      new IntersectionObserver(es => { this.visible = es[0].isIntersecting; }).observe(el);
      new ResizeObserver(() => { clearTimeout(this.rt); this.rt = setTimeout(() => this.layout(), 120); }).observe(el);
      this.layout();
      this.last = 0;
      if (REDUCED) {
        this.draw(this.rest);
        if (this.clock) setInterval(() => this.draw(this.rest), 20000);  // a still watch that still tells the time
      } else requestAnimationFrame(t => this.frame(t));
    }

    layout() {
      const dpr = window.devicePixelRatio || 1, r = this.el.getBoundingClientRect();
      const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
      if (!W || !H) return;
      this.W = W; this.H = H;
      for (const c of [this.sharp, this.glowC, this.fieldC]) { c.width = W; c.height = H; }
      // about 46 rows of cells; a cell is twice as tall as it is wide
      this.cw = Math.max(5, Math.round(H / 46 / 2)); this.chh = this.cw * 2;
      this.cols = Math.ceil(W / this.cw); this.rows = Math.ceil(H / this.chh);
      this.size = this.cw / 0.6; this.top = this.size * 0.79; this.sy = this.chh / (this.top + this.size * 0.165);
      this.glowC.style.filter = `blur(${(this.cw / dpr) * 0.7}px) brightness(1.8)`;
      // the field, drawn once
      const fx = this.fx; fx.clearRect(0, 0, W, H); fx.font = `bold ${this.size}px ${FONT}`; fx.fillStyle = css(this.fieldCol);
      for (let y = 0; y < this.rows; y++) for (let x = 0; x < this.cols; x++)
        if (Math.random() < 0.82) this.glyph(fx, x, y, pick(FIELD_CHARS));
      // the solid's centre and scale, in cells: left of middle, about 70% of the height
      this.cx = this.cols * this.at; this.cy = this.rows * 0.47;
      this.scale = this.rows * 0.52 * this.zoom;
      // a solid with `fit` never takes more than that fraction of the width (the watch, on a phone)
      if (this.fit) this.scale = Math.min(this.scale, this.fit * this.cols / (2 * this.half[0] + 0.2));
      if (REDUCED) this.draw(this.rest);
    }

    glyph(ctx, x, y, ch) {
      const px = x * this.cw, py = y * this.chh;
      ctx.save();
      ctx.beginPath(); ctx.rect(px, py, this.cw, this.chh); ctx.clip();
      ctx.translate(px, py + this.top * this.sy); ctx.scale(1, this.sy);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    }

    // the turn at time t, as a function from a point on the solid to [cell x, cell y, depth]
    turn(t) {
      const yaw = this.swing ? this.swingAmp * Math.sin(t * 0.3) : t * 0.24, pitch = this.tilt + 0.1 * Math.sin(t * 0.37), roll = this.rollAmp * Math.sin(t * 0.23);
      const bob = 0.035 * Math.sin(t * 0.61);
      return (x, y, z) => {
        [x, z] = [x * Math.cos(yaw) + z * Math.sin(yaw), -x * Math.sin(yaw) + z * Math.cos(yaw)];
        [y, z] = [y * Math.cos(pitch) - z * Math.sin(pitch), y * Math.sin(pitch) + z * Math.cos(pitch)];
        [x, y] = [x * Math.cos(roll) - y * Math.sin(roll), x * Math.sin(roll) + y * Math.cos(roll)];
        const p = 7 / (7 - z);  // a gentle perspective; +z is toward the viewer
        return [this.cx + x * p * this.scale, this.cy - (y + bob) * p * this.scale * 0.5, z];
      };
    }

    // The strip's LEDs at time t, a colour each or null for dark: a 12 s loop of a car parking. Nothing in
    // view; the bar filling as it comes closer, slowing as it nears; the whole strip blinking red past the
    // limit; the full bar once it backs off to it; then dark, as when nothing moves.
    ledState(t) {
      const n = this.leds, c = t % 12, out = new Array(n).fill(null);
      const bar = lit => { for (let i = 0; i < lit; i++) out[i] = ledColour(i, n); };
      if (c >= 1 && c < 7) { const u = (c - 1) / 6; bar(1 + Math.round((1 - (1 - u) * (1 - u)) * (n - 1))); }
      else if (c >= 7 && c < 9) { if (Math.floor((c - 7) / 0.3) % 2 === 0) out.fill(LED_RED); }
      else if (c >= 9 && c < 10.5) bar(n);
      return out;
    }

    // what the screen shows now: the time, or a step of the retype; with reduced motion, just the time
    clockText(now) {
      const c = this.clock, hhmm = pad(now.getHours()) + ":" + pad(now.getMinutes()), pn = performance.now();
      if (REDUCED) return hhmm;
      if (c.shown === null) c.shown = hhmm;
      if (!c.anim && (hhmm !== c.shown || (c.kick && pn >= c.kick))) { c.anim = { frames: retype(c.shown, hhmm), t0: pn, to: hhmm }; c.kick = 0; }
      if (!c.anim) return c.shown;
      const k = Math.floor((pn - c.anim.t0) / STEP_MS);
      if (k < c.anim.frames.length) return c.anim.frames[k];
      c.shown = c.anim.to; c.anim = null;
      return c.shown;
    }

    // the screen set into the front: black, with the time and the date on its plane
    drawScreen(turn, put) {
      const { hw, hh, z: sz } = this.screen;
      const cs = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([x, y]) => turn(x, y, sz));
      const xs = cs.map(p => p[0]), ys = cs.map(p => p[1]);
      // the screen's depth at a cell, from its plane (corner 0 and the edges to corners 1 and 3), just behind
      // its own content and the bezel, and in front of anything behind the screen
      const [o, a, b] = [cs[0], cs[1], cs[3]], ux = a[0] - o[0], uy = a[1] - o[1], vx = b[0] - o[0], vy = b[1] - o[1];
      const det = ux * vy - uy * vx || 1;
      const depth = (x, y) => {
        const s = ((x - o[0]) * vy - (y - o[1]) * vx) / det, t = (ux * (y - o[1]) - uy * (x - o[0])) / det;
        return o[2] + s * (a[2] - o[2]) + t * (b[2] - o[2]);
      };
      for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++)
        for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++)
          if (inside(x, y, cs)) put(x, y, " ", depth(x, y) - 0.004, this.fieldCol);
      if (!this.clock) return;
      const now = new Date(), text = this.clockText(now);
      // one font pixel is one row tall and two cells wide (square), or one cell wide on a screen too narrow
      // for "HH:MM_" at two (a phone)
      const wide = 2 * hw * this.scale >= 42, u = 2 / this.scale, pw = (wide ? 2 : 1) / this.scale;
      const widths = Array.from(text, ch => (PIX[ch] || PIX["0"])[0].length);
      let x0 = -(widths.reduce((a, b) => a + b, 0) + widths.length - 1) * pw / 2;
      const top = 0.27;
      // the text keeps whole rows and columns counted from its first one, taken at the screen's middle, so the
      // swing and the tilt never stagger a line or drop a row out of a digit
      const rowOf = y => Math.round(turn(0, y, sz)[1]), row0 = rowOf(top);
      Array.from(text).forEach((ch, i) => {
        const g = PIX[ch];
        if (g) for (let row = 0; row < 5; row++) for (let col = 0; col < g[row].length; col++) {
          if (g[row][col] !== "1") continue;
          for (const half of wide ? [0.25, 0.75] : [0.5]) {
            const [px, , pz] = turn(x0 + (col + half) * pw, top - row * u, sz);
            put(Math.round(px), row0 + row, PIXEL, pz + 0.02, PHOSPHOR);
          }
        }
        x0 += (widths[i] + 1) * pw;
      });
      // the date, one character to a cell, as the face prints it ("%a %e %b", lower case)
      const date = `${DAYS[now.getDay()]} ${String(now.getDate()).padStart(2, " ")} ${MONTHS[now.getMonth()]}`;
      const cw = 1 / this.scale;
      const [dx, , dz] = turn(-(date.length - 1) / 2 * cw, -0.3, sz), col0 = Math.round(dx), drow = rowOf(-0.3);
      Array.from(date).forEach((ch, i) => { if (ch !== " ") put(col0 + i, drow, ch, dz + 0.02, PHOSPHOR_DIM); });
    }

    draw(t) {
      const sx = this.sx, gx = this.gx;
      sx.clearRect(0, 0, this.W, this.H); gx.clearRect(0, 0, this.W, this.H);
      sx.drawImage(this.fieldC, 0, 0);
      const turn = this.turn(t), [hx, hy, hz] = this.half, cells = new Map();
      const pts = this.verts.map(p => turn(...p));
      const zs = pts.map(p => p[2]), zmin = Math.min(...zs), zmax = Math.max(...zs);
      const put = (x, y, ch, z, col) => {
        if (x < 0 || y < 0 || x >= this.cols || y >= this.rows) return;
        const k = y * this.cols + x, cur = cells.get(k);
        if (!cur || z > cur.z) cells.set(k, { x, y, ch, z, col });
      };
      const line = ([x0, y0, z0], [x1, y1, z1], col) => {
        const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
        for (let i = 0; i <= n; i++) {
          const s = i / n, z = z0 + (z1 - z0) * s;
          const near = zmax > zmin ? Math.min(1, Math.max(0, (z - zmin) / (zmax - zmin))) : 1;
          const x = Math.round(x0 + dx * s), y = Math.round(y0 + dy * s);
          put(x, y, cellChar(x, y), z, mix(this.far, col, near));
        }
      };
      // the lotus's faces glow from inside: a sparse fill of the cells they cover, behind every edge, its
      // brightness (and the whole glow layer's) breathing
      const br = this.breathes ? breath(t) : 1;
      if (this.faces.length) {
        const fill = mix(this.fieldCol, this.corner, 0.2 + 0.4 * br);
        for (const f of this.faces) {
          const ps = f.map(i => pts[i]), xs = ps.map(p => p[0]), ys = ps.map(p => p[1]);
          for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++)
            for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++)
              if (((((x * 73856093) ^ (y * 19349663)) >>> 0) % 11) < 4 && inside(x, y, ps))
                put(x, y, GLOW_CHARS[(((x * 83492791) ^ (y * 2654435761)) >>> 0) % GLOW_CHARS.length], zmin - 9, fill);
        }
      }
      this.glowC.style.opacity = br;
      for (const [a, b] of this.edges) line(pts[a], pts[b], this.edge);
      for (const [a, b] of this.rim) line(pts[a], pts[b], this.corner);
      if (this.stick) {  // the incense stick, thin and pale; its ember at the top
        const [s0, s1] = this.stick.map(p => turn(...p));
        line(s0, s1, mix(this.far, this.corner, 0.5));
        put(Math.round(s1[0]), Math.round(s1[1]), "*", s1[2] + 3, mix(this.corner, [255, 96, 64], 0.55));
      }
      for (const loop of this.loops) {
        const ps = loop.pts.map(p => turn(...p)), col = loop.col === "corner" ? this.corner : this.edge;
        for (let i = 0; i < 4; i++) line(ps[i], ps[(i + 1) % 4], col);
      }
      // edges that fade into the field along their length (the watch's strap), from fa to fb (1 = gone)
      for (const [a, b, fa, fb] of this.fades) {
        const [x0, y0, z0] = pts[a], [x1, y1, z1] = pts[b];
        const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
        for (let i = 0; i <= n; i++) {
          const s = i / n, f = fa + (fb - fa) * s, z = z0 + (z1 - z0) * s;
          if (f > 0.9) continue;
          const near = zmax > zmin ? Math.min(1, Math.max(0, (z - zmin) / (zmax - zmin))) : 1;
          const x = Math.round(x0 + dx * s), y = Math.round(y0 + dy * s);
          put(x, y, cellChar(x, y), z, mix(mix(this.far, this.edge, near), this.fieldCol, f));
        }
      }
      if (this.screen) this.drawScreen(turn, put);
      for (const i of this.marks || pts.keys()) { const [x, y, z] = pts[i]; put(Math.round(x), Math.round(y), "+", z + 1, this.corner); }
      if (this.leds && turn(0, 0, hz)[2] > turn(0, 0, -hz)[2]) {  // only while the LEDs' face is toward us
        const state = this.ledState(t), n = this.leds;
        for (let i = 0; i < n; i++) {
          const ly = -hy * 0.9 + 1.8 * hy * i / (n - 1);  // LED 0 at the bottom, by the wires
          for (const lx of [-0.5 * hx, 0, 0.5 * hx]) {      // each LED a few cells across, like the 5050 package
            const [x, y, z] = turn(lx, ly, hz);
            put(Math.round(x), Math.round(y), state[i] ? "@" : "o", z + 2, state[i] || this.far);
          }
        }
      }
      sx.font = gx.font = `bold ${this.size}px ${FONT}`;
      const gap = Math.max(1, Math.round(this.cw * 0.12));
      for (const c of cells.values()) {
        sx.clearRect(c.x * this.cw, c.y * this.chh, this.cw, this.chh);
        sx.fillStyle = gx.fillStyle = css(c.col);
        if (c.ch === PIXEL) {  // a display pixel: a block, with a hairline between rows like an LCD
          const px = c.x * this.cw, py = c.y * this.chh, w = this.cw, h = this.chh - gap;
          sx.fillRect(px, py, w, h); gx.fillRect(px, py, w, h);
        } else { this.glyph(sx, c.x, c.y, c.ch); this.glyph(gx, c.x, c.y, c.ch); }
      }
    }

    frame(ms) {
      requestAnimationFrame(t => this.frame(t));
      if (!this.visible || !this.W || ms - this.last < 1000 / FPS) return;
      this.last = ms;
      this.draw(ms / 1000);
    }
  }

  function start() { document.querySelectorAll(".hero.solid").forEach(el => new Solid(el)); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
