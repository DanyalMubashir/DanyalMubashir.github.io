// The ink. Every surface is one flat colour. The first pass lays the colour down and hatches the shade
// straight onto each surface; the second finds the edges and draws over them with a slightly unsteady pen.
import * as T from 'three';
T.ColorManagement.enabled = false;

export const pen = { sun: { value: new T.Vector3(-0.52, 0.8, 0.42).normalize() }, ink: { value: new T.Color('#16110f') }, dens: { value: 1 } };

const vertexShader = `
#include <common>
#include <shadowmap_pars_vertex>
attribute vec3 aCol; attribute vec2 aMeta;
varying vec3 vCol, vN, vL, vLn; varying vec2 vMeta, vMap; varying float vZ;
void main(){
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <project_vertex>
  #include <worldpos_vertex>
  #include <shadowmap_vertex>
  vCol = aCol; vMeta = aMeta; vL = position; vLn = normal; vN = normalize(mat3(modelMatrix) * normal); vMap = uv; vZ = gl_Position.z / gl_Position.w * .5 + .5;
}`;
const fragmentShader = `
layout(location = 0) out vec4 oCol; layout(location = 1) out vec4 oInfo;
uniform vec3 sun, ink; uniform float dens, idBase; uniform sampler2D map;
varying vec3 vCol, vN, vL, vLn; varying vec2 vMeta, vMap; varying float vZ;
#include <common>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
float stroke(float s, float w){ float f = abs(fract(s) - .5), a = fwidth(s) * .75; return 1. - smoothstep(w - a, w + a, f); }
void main(){
  vec3 c = vCol; float lit = vMeta.y;
  #ifdef PIC
    vec4 t = texture(map, vMap); if (t.a < .5) discard; c = t.rgb;
  #endif
  vec3 n = normalize(vN); float nl = dot(n, sun), sh = getShadowMask();
  vec3 a = abs(vLn); vec2 q = a.y > a.x && a.y > a.z ? vL.xz : a.x > a.z ? vL.zy : vL.xy;
  q += vec2(sin(q.y * 2.3), sin(q.x * 1.9)) * .035;
  float wob = .5 + .5 * sin(q.x * 5.1 + q.y * 3.3), up = (q.x + q.y) * 3.5 * dens, dn = (q.x - q.y) * 3.5 * dens;
  float shade = 1. - smoothstep(.02, .1, min(nl, sh > .5 ? 1. : 0.)), dim = (1. - smoothstep(.3, .5, nl)) * (1. - shade), deep = 1. - smoothstep(-.5, -.3, nl);
  float h = stroke(up, .055 + .02 * wob) * dim * .75; h = max(h, stroke(up, .1 + .035 * wob) * shade); h = max(h, stroke(dn, .1 + .02 * wob) * deep);
  c *= 1. - .13 * shade * (1. - lit); c = mix(c, ink, h * (1. - lit));
  oCol = vec4(c, 1.); vec3 vn = normalize(mat3(viewMatrix) * n); oInfo = vec4(fract(vMeta.x + idBase) * .98 + .02, vn.xy * .5 + .5, vZ);
}`;
let base = 0;
const make = pic => new T.ShaderMaterial({ glslVersion: T.GLSL3, lights: true, defines: pic ? { PIC: 1 } : {}, vertexShader, fragmentShader, side: T.FrontSide,
  uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.lights), sun: pen.sun, ink: pen.ink, dens: pen.dens, idBase: { value: (base += 0.381966) % 1 }, map: { value: pic || null } } });
export const paint = () => make(null), picture = tex => make(tex);

export class Press {
  constructor(renderer) {
    this.r = renderer; this.rt = new T.WebGLRenderTarget(4, 4, { count: 2, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false }); this.rt.textures[1].minFilter = this.rt.textures[1].magFilter = T.NearestFilter;
    this.u = { col: { value: this.rt.textures[0] }, inf: { value: this.rt.textures[1] }, res: { value: new T.Vector2() }, px: { value: 2 }, ink: pen.ink, a: { value: new T.Color() }, b: { value: new T.Color() }, wipe: { value: 0 }, at: { value: new T.Vector2(0.5, 0.5) }, boil: { value: 0 }, nib: { value: 1 }, drop: { value: new T.Vector4(0.5, 0.2, 0.3, 0.1) } };
    this.scene = new T.Scene(); this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ glslVersion: T.GLSL3, depthTest: false, depthWrite: false, uniforms: this.u, vertexShader: 'out vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `
      in vec2 v; out vec4 o; uniform sampler2D col, inf; uniform vec2 res, at; uniform vec3 ink, a, b; uniform float px, wipe, boil, nib; uniform vec4 drop;
      float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
      float edge(vec4 c, vec2 u, float r, out float outer){ float e = 0.; outer = 0.; for (int k = 0; k < 8; k++) { float g = float(k) * .7854; vec4 s = texture(inf, u + vec2(cos(g), sin(g)) * r / res);
          float id = step(.004, abs(s.x - c.x)), cr = step(.3, distance(s.yz, c.yz)), dz = step(.03, abs(s.w - c.w)); e = max(e, max(id, cr)); outer = max(outer, max(dz, step(.5, abs(step(.01, s.x) - step(.01, c.x))))); } return e; }
      void main(){
        vec2 p = v * res / px, w = (vec2(n(p * .035 + boil * 7.), n(p * .035 + 40. - boil * 5.)) - .5) * 2.6 * px / res, u = v + w; float o1, o2;
        vec4 c = texture(inf, u); float thin = edge(c, u, .85 * px * nib, o1), fat = edge(c, u, 1.75 * px * nib, o2); float line = max(thin, o2);
        float asp = res.x / res.y; vec3 bg = mix(a, b, step(length((v - at) * vec2(asp, 1.)), wipe * 1.6 * max(asp, 1.)));
        vec2 e = (v - drop.xy + w * .5) / drop.zw; float s = (p.x + p.y) / 9.; bg = mix(bg, bg * .82, step(length(e), 1.)); bg = mix(bg, ink, step(length(e), 1.) * smoothstep(.17, .09, abs(fract(s) - .5)));
        vec4 t = texture(col, v + vec2(-1.1, .9) * px / res); vec3 f = mix(bg, t.rgb, step(.5, t.a));
        f += (h(floor(p * 1.4)) - .5) * .045; f = mix(f, vec3(1.), step(.9965, h(floor(p * .8) + 3.)) * .22 * step(.5, t.a));
        o = vec4(mix(f, ink, line), 1.);
      }` })));
  }
  size(w, h, px) { this.rt.setSize(w * px | 0, h * px | 0); this.u.res.value.set(w * px | 0, h * px | 0); this.u.px.value = px; }
  draw(scene, cam) { const r = this.r; r.setRenderTarget(this.rt); r.setClearColor(0, 0); r.clear(); r.render(scene, cam); r.setRenderTarget(null); r.render(this.scene, this.cam); }
}
