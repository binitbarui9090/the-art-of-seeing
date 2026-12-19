// The night that floods the page.
// A full-screen painted layer behind everything. As you scroll down, deep blue rises
// from the bottom of the screen through slow whirlpools, painted in strokes that follow
// the curls, like the sky in The Starry Night. Where the blue has not reached yet, the
// layer is transparent and the red page shows through. By the end it is all night.

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 R;      // canvas size in pixels
uniform float T;     // slow time
uniform float P;     // how far the night has risen, 0..1
uniform float S;     // scroll drift, so the paint moves with the page
uniform float M;     // 0: the night rising from below; 1: the page transition
uniform float Q;     // transition: how far the hole has opened
uniform vec2 O;      // transition: where it starts, 0..1
uniform float D;     // transition: distance from O to the farthest corner

float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.0), f.x), f.y);
}
float fbm(vec2 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return s;
}
// a softer noise with only the broad shapes, for long clean curves
float fbm2(vec2 p) { return 0.65 * vn(p) + 0.35 * vn(p * 2.03 + vec2(1.7, 9.2)); }
// turn the space around a centre: strongest in the middle, fading out by radius r
vec2 swirl(vec2 p, vec2 c, float r, float k) {
  vec2 d = p - c;
  float a = k * exp(-dot(d, d) / (r * r));
  float s = sin(a), co = cos(a);
  return c + mat2(co, -s, s, co) * d;
}

void main() {
  vec2 uv = gl_FragCoord.xy / R;
  float asp = R.x / R.y;
  vec2 q = vec2(uv.x * asp, uv.y + S);
  float t = T;

  // the whirlpools, drifting slowly
  q = swirl(q, vec2(0.30 * asp + 0.08 * sin(t * 0.11), S + 0.66 + 0.06 * cos(t * 0.13)), 0.30, 3.6);
  q = swirl(q, vec2(0.76 * asp + 0.07 * cos(t * 0.09), S + 0.34 + 0.05 * sin(t * 0.12)), 0.26, -3.0);
  q = swirl(q, vec2(0.10 * asp + 0.05 * sin(t * 0.08), S + 0.14 + 0.08 * sin(t * 0.07)), 0.22, 2.7);
  q = swirl(q, vec2(0.58 * asp + 0.10 * sin(t * 0.05), S + 0.94), 0.25, -2.4);
  q = swirl(q, vec2(0.95 * asp, S + 0.78 + 0.05 * cos(t * 0.1)), 0.18, 2.9);

  // flowing paint
  vec2 w = vec2(fbm(q * 2.2 + t * 0.03), fbm(q * 2.2 + vec2(5.2, 1.3) - t * 0.025));
  float n = fbm(q * 2.6 + 1.6 * w);

  // the night rises from the bottom, its edge bent by the swirls
  float f, d;
  if (M < 0.5) {
    f = 0.6 * n + 0.4 * uv.y;
    d = P - f;
  } else {
    // the transition: paint spreads out from O in swirls until the screen is covered,
    // then a hole opens from O in swirls and the new view shows through
    float rad = length((uv - O) * vec2(asp, 1.0)) / D;
    f = 0.45 * n + 0.55 * rad;
    d = min(P - f, f - Q);
  }
  float m = smoothstep(-0.006, 0.006, d);
  if (m <= 0.0) { gl_FragColor = vec4(0.0); return; }

  // Painted like Van Gogh: separate strokes of flat colour that follow the curls,
  // with dark lines between them. The bands run along the swirl's contours and are
  // cut into short strokes; each stroke picks one colour from The Starry Night.
  // the strokes follow a smoother copy of the flow, so their curves are long and round
  vec2 ws = vec2(fbm2(q * 1.5 + t * 0.03), fbm2(q * 1.5 + vec2(5.2, 1.3) - t * 0.025));
  float ns = fbm2(q * 1.9 + 0.9 * ws);
  float bn = ns * 34.0;
  float band = floor(bn);
  float gc = fbm2(q * 2.2 + vec2(3.1, 7.7) + 0.6 * ws) * 9.0;
  float gs = gc + band * 0.37;
  float seg = floor(gs);
  float r = h(vec2(band, seg));
  float r2 = h(vec2(seg + 3.7, band * 1.7));

  float calm = smoothstep(0.05, 0.35, d);         // 0 at the moving edge, 1 deep inside
  float front = 1.0 - smoothstep(0.0, 0.06, d);

  vec3 c0 = vec3(0.059, 0.106, 0.290);   // night ultramarine
  vec3 c1 = vec3(0.106, 0.180, 0.431);   // deep blue
  vec3 c2 = vec3(0.169, 0.290, 0.627);   // cobalt
  vec3 c3 = vec3(0.333, 0.510, 0.800);   // sky blue
  vec3 c4 = vec3(0.690, 0.800, 0.890);   // pale blue-white
  vec3 cy = vec3(0.949, 0.765, 0.200);   // starlight yellow

  // deep inside only the darker blues, so the words on top stay readable
  float x = r * mix(1.0, 0.5, calm);
  vec3 col = x < 0.24 ? c0 : x < 0.46 ? c1 : x < 0.66 ? c2 : x < 0.85 ? c3 : c4;
  if (front > 0.2 && r2 > 0.86) col = cy;          // dabs of yellow in the wet edge
  else if (front > 0.5 && r2 > 0.6) col = c4;

  // dark lines between the strokes
  // Each stroke tapers to a soft, rounded end instead of being cut off square: near the
  // end of its length it gets narrower, the way a brush lifts off the canvas.
  float fb = fract(bn);
  float fs = fract(gs);
  float across = abs(fb - 0.5) * 2.0;                       // 0 in the middle, 1 at the sides
  float along = min(fs, 1.0 - fs);                           // 0 at the ends of the stroke
  float width = 0.9 * sqrt(smoothstep(0.0, 0.16, along)) + 0.1 * smoothstep(0.0, 0.03, along);
  // measured in pixels, so the edges stay crisp whatever the curve does
  float line = smoothstep(0.3, 1.5, (width - across) * 0.5 / max(FW(bn), 1e-4));
  col = mix(c0 * 0.6, col, mix(mix(0.35, 0.7, calm), 1.0, line));

  // an inked outline where the night meets the red
  col = mix(vec3(0.035, 0.06, 0.16), col, smoothstep(0.004, 0.012, d));

  gl_FragColor = vec4(col * m, m);
}`;

const VERT = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

// Compiles the painting for a canvas. Returns null without WebGL.
export function painter(canvas, { scale = 0.75, cap = 1.25 } = {}) {
  const gl = canvas && canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  // smooth, even line widths need screen-space derivatives; nearly every browser has them
  const deriv = gl.getExtension("OES_standard_derivatives");
  const frag = (deriv ? "#extension GL_OES_standard_derivatives : enable\n#define FW(x) fwidth(x)\n" : "#define FW(x) 0.03\n") + FRAG;
  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(["R", "T", "P", "S", "M", "Q", "O", "D"].map((n) => [n, gl.getUniformLocation(prog, n)]));
  const size = () => {
    // drawn a little below full resolution and scaled up, to stay light on the GPU
    const k = Math.min(cap, (devicePixelRatio || 1) * scale);
    canvas.width = Math.round(innerWidth * k);
    canvas.height = Math.round(innerHeight * k);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  size();
  addEventListener("resize", size);
  return {
    draw({ T = 0, P = 0, S = 0, M = 0, Q = -1, O = [0.5, 0.5], D = 1 }) {
      gl.uniform2f(U.R, canvas.width, canvas.height);
      gl.uniform1f(U.T, T);
      gl.uniform1f(U.P, P);
      gl.uniform1f(U.S, S);
      gl.uniform1f(U.M, M);
      gl.uniform1f(U.Q, Q);
      gl.uniform2f(U.O, O[0], O[1]);
      gl.uniform1f(U.D, D);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    clear() {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
  };
}

export function startSky({ reduced }) {
  const canvas = document.querySelector(".sky");
  const page = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const target = () => {
    const s = scrollY / page();
    const k = Math.min(1, Math.max(0, (s - 0.05) / 0.75));
    return 0.02 + 0.98 * (k * k * (3 - 2 * k)); // smoothstep
  };

  const paint = painter(canvas);
  if (!paint) {
    // no WebGL: fade the page colour from red to night instead
    if (canvas) canvas.remove();
    const red = [163, 39, 29], night = [13, 28, 66];
    const fade = () => {
      const k = Math.min(1, Math.max(0, (target() - 0.1) / 0.8));
      document.body.style.backgroundColor = `rgb(${red.map((c, i) => Math.round(c + (night[i] - c) * k)).join(",")})`;
    };
    addEventListener("scroll", fade, { passive: true });
    fade();
    return;
  }

  let p = target();
  let blank = false;
  const draw = (time) => {
    p += (target() - p) * (reduced ? 1 : 0.05); // the paint keeps flowing after you stop
    if (p < 0.1) {
      // the night has not reached the screen yet
      if (!blank) { paint.clear(); blank = true; }
      return;
    }
    blank = false;
    paint.draw({ T: reduced ? 12 : time / 1000, P: p, S: (scrollY / innerHeight) * 0.12 });
  };

  if (reduced) {
    const once = () => draw(0);
    addEventListener("scroll", once, { passive: true });
    addEventListener("resize", once);
    once();
  } else {
    const loop = (time) => { draw(time); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
}
