// Hand-coloured copperplate engraving look (test of 2026-12-15, user request: "style plus adulte", close to the profile banner).
// The scene is drawn as usual into the 2D canvas, then this WebGL pass re-prints it: tone becomes burin lines whose width
// swells with darkness (family 1 at 38°, crossing family at -52° from tone .5, a third horizontal family from .78),
// Sobel contours in warm near-black ink, laid paper with fibres, and the scene's colours as a transparent watercolour wash
// (spill, tide line, low-frequency density) multiplied under the ink. Captions/logo are drawn AFTER this pass, so they stay crisp.
const VS = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const FS = `precision highp float;
uniform sampler2D src; uniform vec2 res; uniform float t; uniform float washAmt; uniform float lift; varying vec2 v;
float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
vec3 S(vec2 px){ return texture2D(src, px / res).rgb; }
float fam(vec2 px, float ang, float P, float w, float wob){
  vec2 d = vec2(cos(ang), sin(ang)); vec2 o = vec2(-d.y, d.x);
  float s = dot(px, d) / P + wob * sin(dot(px, o) / 53.) + .25 * n2(px / 90.);
  float k = min(fract(s), 1. - fract(s)) * P;                       // px from the line centre
  float hw = .5 * w * P * (.75 + .5 * n2(px / 31. + ang));          // the burin swells and thins along the line
  return smoothstep(hw + .7, hw - .7, k) * step(.02, w);
}
void main(){
  vec2 px = vec2(v.x, 1. - v.y) * res;
  vec3 c = S(px); float L = lum(c);
  float tone = clamp(1. - (L + lift), 0., 1.); tone = smoothstep(.12, .97, tone);
  float ink = 0.;
  ink = max(ink, fam(px, .66, 8.0, clamp(tone * 1.15, 0., .82), .18));
  ink = max(ink, fam(px, -.91, 9.0, clamp((tone - .48) * 1.9, 0., .7), .14));
  ink = max(ink, fam(px, .02, 7.0, clamp((tone - .78) * 3.2, 0., .62), .1));
  // contours (Sobel), thinned where the light falls (upper left)
  float e = 0.; vec2 dd = vec2(1.6, 0.);
  float tl = lum(S(px + vec2(-1.6, -1.6))), tr = lum(S(px + vec2(1.6, -1.6))), bl = lum(S(px + vec2(-1.6, 1.6))), br = lum(S(px + vec2(1.6, 1.6)));
  float l0 = lum(S(px - dd.xy)), r0 = lum(S(px + dd.xy)), u0 = lum(S(px - dd.yx)), d0 = lum(S(px + dd.yx));
  float gx = (tr + 2. * r0 + br) - (tl + 2. * l0 + bl), gy = (bl + 2. * d0 + br) - (tl + 2. * u0 + tr);
  e = smoothstep(.16, .5, length(vec2(gx, gy)));
  ink = max(ink, e * .95);
  // laid paper: cream, laid lines, fibres, sparse foxing
  vec3 paper = vec3(.945, .91, .824);
  paper *= .97 + .03 * sin(px.y * .9) * .5 + .04 * (n2(px / 3.) - .5) + .05 * (n2(px / 240.) - .5);
  paper *= 1. - .08 * smoothstep(.83, .9, n2(px / 18. + 7.));
  // watercolour wash: the scene's colour, lifted and made transparent, blotchy density, tide line at strong edges
  float chroma = max(max(c.r, c.g), c.b) - min(min(c.r, c.g), c.b);
  vec3 hue = clamp(c / max(L, .08) * .55, 0., 1.4);
  vec3 wash = mix(vec3(1.), clamp(hue * .9 + .12, 0., 1.), washAmt * clamp(.35 + chroma * 2.2, 0., 1.));
  float dens = .8 + .35 * n2(px / 140. + 3.) + .2 * e;
  wash = mix(vec3(1.), wash, clamp(dens, 0., 1.));
  vec3 inkc = vec3(.11, .083, .063);
  vec3 col = paper * wash;
  col = mix(col, inkc, ink * .94);
  gl_FragColor = vec4(col, 1.);
}`;
let G = null;
function init(W, H) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const gl = cv.getContext('webgl', { preserveDrawingBuffer: true, premultipliedAlpha: false });
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.viewport(0, 0, W, H);
  G = { cv, gl, pr, U: n => gl.getUniformLocation(pr, n) };
}
export function engrave(g, t, opt = {}) {
  const W = g.canvas.width, H = g.canvas.height; if (!G) init(W, H);
  const { gl, U } = G;
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, g.canvas);
  gl.uniform1i(U('src'), 0); gl.uniform2f(U('res'), W, H); gl.uniform1f(U('t'), t);
  gl.uniform1f(U('washAmt'), opt.wash ?? .85); gl.uniform1f(U('lift'), opt.lift ?? .0);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(G.cv, 0, 0); g.restore();
}
