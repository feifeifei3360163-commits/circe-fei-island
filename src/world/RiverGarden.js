import * as T from 'three';
import { group, batch, box, ball, cyl, beam, ring, bounds, mesh, sin, cos, pi, rng, pick } from './Kit.js';
import { BRIDGE, stream, elevation } from './Island.js';
import { patch } from './Botany.js';

const rand = rng(2422),
  pool = 0x4698d0,
  cedar = 0xad662d,
  wood = 0xd48a3c;
const wc = new T.MeshLambertMaterial({ color: 0xb4ebf4, emissive: 0x265582 });
function riverMaterial() {
  return new T.ShaderMaterial({
    uniforms: { time: { value: 0 } },
    vertexShader: `varying vec3 point;
    void main(){vec4 pos=modelMatrix*vec4(position,1.);point=pos.xyz;gl_Position=projectionMatrix*viewMatrix*pos;}`,
    fragmentShader: `varying vec3 point; uniform float time;
    float hash(vec2 p){return fract(sin(dot(mod(p,128.),vec2(127.1,311.7)))*43758.54);}
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
    }
    void main(){
      vec2 p=point.xz*vec2(2.7,5.6);float t=time*.63;
      float w=noise(p-vec2(0.,t))+.44*noise(p*1.88+vec2(t*.4,-t*.5));
      float light=noise(p*.24+t*.18);
      vec3 color=mix(vec3(.17,.52,.75),vec3(.34,.77,.84),light*.55+w*.28);
      color+=vec3(.31,.23,.17)*smoothstep(.98,1.19,w);
      float shade=1.-smoothstep(.45,1.32,length((point.xz-vec2(-3.72,3.6))*.79));
      color*=1.-shade*.29;
      color=mix(color,vec3(.89,.85,.78),smoothstep(22.,56.,distance(cameraPosition,point)));
      gl_FragColor=vec4(color,1.);
    }`,
  });
}
function duck(g, scale, yellow) {
  const f = group(g),
    body = yellow ? 0xffd34a : 0xfff3db;
  f.scale.setScalar(scale);
  ball(f, body, 0, 0.077, 0, 0.246, 0.128, 0.145, 16);
  ball(f, body, -0.18, 0.218, 0, 0.118, 0.134, 0.115, 16);
  ball(f, 0xff9e31, -0.301, 0.19, 0, 0.09, 0.036, 0.067);
  ball(f, body, 0.194, 0.118, 0, 0.105, 0.056, 0.091).rotation.z = 0.47;
  for (const s of [-1, 1]) {
    ball(f, 0x432830, -0.21, 0.253, s * 0.108, 0.018);
    ball(f, yellow ? 0xffbc37 : 0xe9d1bf, 0.036, 0.103, s * 0.11, 0.132, 0.065, 0.049).rotation.z = 0.17;
  }
  for (let i = 1; i <= 2; i++) {
    const ripple = ring(f, 0xb3e1eb, 0.07, 0.01, 0, 0.23 + i * 0.09, 0.006);
    ripple.rotation.x = pi / 2;
    ripple.scale.x *= 1.26;
    ripple.scale.y *= 0.67;
  }
  return batch(f);
}
export class RiverGarden {
  constructor() {
    this.group = group();
    this.colliders = [];
    this.time = 0;
    this.water = riverMaterial();
    const sea = mesh(this.group, new T.PlaneGeometry(156, 156), this.water, 0, -0.25, 0);
    sea.rotation.x = -pi / 2;
    sea.castShadow = sea.receiveShadow = false;
    const g = group(this.group);
    for (let i = -44; i <= 82; i++) {
      const z = i * 0.245,
        { x, r } = stream(z);
      if (Math.abs(z - BRIDGE.z) > 1.125) this.colliders.push(bounds(x, z, r * 2 - 0.09, 0.25, 1));
      for (const s of [-1, 1]) {
        const a = x + s * (r + 0.088);
        ball(g, pick(rand, [0xb87856, 0xbf835e, 0xd1956a]), a, -0.24, z, 0.21, 0.221, 0.265, 6);
        ball(g, pick(rand, [0xa7c849, 0xb3d45a, 0xbacf55]), a, -0.031, z, 0.183, 0.089, 0.254, 6);
        if (rand() < 0.13 && Math.abs(z - 3.85) > 1)
          ball(g, 0x9a9890, a - 0.21 * s, -0.22, z, 0.173, 0.109, 0.178, 8);
      }
    }
    this.bridge(g);
    this.falls(g);
    batch(g);
    this.ducks = [duck(this.group, 0.88, false), duck(this.group, 0.62, true)];
    this.update(0);
  }
  bridge(g) {
    const { x, z } = BRIDGE,
      f = group(g, x, 0, z);
    const y = (u) => elevation(x + u, z);
    for (let j = -8; j <= 8; j++) {
      const u = j * 0.202;
      box(
        f,
        pick(rand, [0xe5a051, 0xd79140, 0xefad5e]),
        u,
        y(u) - 0.056,
        0,
        0.202,
        0.122,
        1.68,
        0.018,
      ).rotation.z = -u * 0.255;
    }
    for (const s of [-1, 1]) {
      for (let j = -2; j <= 2; j++) {
        const u = j * 0.695;
        box(f, cedar, u, y(u) + 0.184, s * 0.791, 0.114, 0.617, 0.117, 0.021);
        box(f, wood, u, y(u) - 0.07, s * 0.791, 0.153, 0.18, 0.163, 0.022);
        if (Math.abs(j) === 2) {
          cyl(f, cedar, u, 0.034, s * 0.79, 0.092, 0.099, 1.45);
          cyl(f, wood, u, 0.72, s * 0.79, 0.116, 0.114, 0.099);
          ball(f, 0xf1b45f, u, 0.861, s * 0.79, 0.115, 0.112, 0.115, 12);
        }
        if (j !== 2) {
          const a = u + 0.695;
          for (const h of [-0.105, 0.261, 0.486]) {
            const depth = h < 0 ? 0.197 : 0.075;
            box(
              f,
              h < 0 ? cedar : wood,
              (a + u) / 2,
              (y(a) + y(u)) * 0.5 + h,
              s * 0.8,
              0.751,
              depth,
              0.118,
              0.021,
            ).rotation.z = Math.atan2(y(a) - y(u), 0.695);
          }
        }
      }
    }
  }
  falls(g) {
    const x = -7.63,
      z = -3.53;
    this.colliders.push(bounds(x - 1.63, -6.12, 7.76, 5.14, 2.35));
    for (const s of [-1, 1])
      for (let i = 0; i < (s < 0 ? 6 : 2); i++) {
        const u = x + s * (1.44 + i * 0.96);
        box(
          g,
          pick(rand, [0xc68c62, 0xd89969, 0xcf9268]),
          u,
          0.87,
          z - 0.59 + rand() * 0.15,
          1.06,
          2.46,
          1.36,
          0.18,
        );
        box(g, 0xb5ce4c, u, 2.096, z - 0.65, 1.1, 0.24, 1.53, 0.11);
        for (let k = 0; k < 3; k++) {
          box(
            g,
            pick(rand, [0xd69368, 0xd99c72, 0xd5966a]),
            u + 0.035 * sin(k + i),
            0.279 + k * 0.689,
            z + 0.026 + 0.065 * cos(k * i),
            1,
            0.755,
            0.315,
            0.15,
          );
        }
        for (let j = 0; j < 7; j++)
          ball(
            g,
            j % 2 ? 0xa2c640 : 0xb4cf4b,
            u + 0.154 * (j - 3),
            2.068,
            z + 0.173,
            0.121,
            0.092 + rand() * 0.062,
            0.119,
            6,
          );
        if (i % 2 === 1) patch(g, u, z - 0.41, 0.72, 5, 2.18);
        if (i === 1) patch(g, u, z + 0.68, 0.81, 7);
      }
    box(g, 0xbd815e, x - 1.72, 0.98, z - 2.6, 7.94, 2.18, 4.79, 0.18);
    box(g, 0xa6bf45, x - 1.72, 2.094, z - 2.96, 8, 0.23, 4.46, 0.09);
    for (let i = 0; i < 6; i++) {
      const u = x - 1.14 + 0.45 * i;
      for (const j of [-1, 1]) {
        const side = j * 1.61;
        ball(g, 0x83b548, u + side, 2.44, z - 2.74, 0.62, 0.43 + 0.18 * sin(i), 0.6, 8);
      }
      if (i % 2 === 0) patch(g, u - 2.28, z - 1.21, 0.7, 5, 2.2);
    }
    box(g, pool, x, 2.147, z - 1.4, 1.88, 0.18, 3.09, 0.066);
    box(g, pool, x, 0.915, z, 1.84, 2.54, 0.33, 0.13);
    // Flow around a rounded lip, with fine strands opening into pale foam.
    const sheet = new T.PlaneGeometry(1.89, 2.51, 26, 22),
      p = sheet.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = sheet.attributes.uv.getY(i);
      p.setZ(i, 0.13 * (1 - t) - 0.209 * t ** 22 + 0.027 * sin(i * 0.231));
      p.setX(i, p.getX(i) * (1 + 0.09 * (1 - t) ** 4));
    }
    const cascade = new T.ShaderMaterial({
      uniforms: this.water.uniforms,
      vertexShader: `varying vec2 vUv;
        void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float time; varying vec2 vUv;
        void main(){
          float y=vUv.y,x=vUv.x, t=time*1.84+y;
          float f=sin(58.*x+sin(t*4.)*.7)*.5+.5;
          float a=sin(x*134.+cos(5.*t+x*34.))*.5+.5;
          float v=sin(t*7.+sin(x*23.)+cos(7.*x+t*2.))*.5+.5;
          vec3 col=mix(vec3(.24,.42,.74),vec3(.58,.77,1.),.23*f+.22*a+.20*v+.16);
          col=mix(col,vec3(.92,.96,1.),pow(a,6.)*.44*v+pow(y,29.)*.8+pow(1.-y,3.)*.84);
          gl_FragColor=vec4(col,1.);
        }`,
    });
    const curtain = mesh(g, sheet, cascade, x, 0.98, z + 0.29);
    curtain.castShadow = false;
    for (let i = 0; i < 21; i++) {
      const u = x + (i - 10) * 0.087;
      ball(g, wc, u, 2.172, z + 0.055, 0.084, 0.065, 0.14, 6);
      for (let j = 0; j < 2; j++)
        ball(
          g,
          j ? 0xbdeafb : 0xf1f6ff,
          u,
          -0.182 + rand() * 0.09,
          z + 0.32 + rand() * 0.29,
          0.16,
          0.18 * rand() + 0.07,
          0.18,
          8,
        );
    }
  }
  update(dt) {
    this.time += dt;
    const t = this.time;
    this.water.uniforms.time.value = t;
    this.ducks.forEach((d, i) => {
      d.position.set(
        -2.84 - i * 0.52 + sin(t * 0.36 + i) * 0.13,
        -0.243 + 0.009 * sin(t * 3 + i),
        5.95 - i * 0.57 + 0.13 * cos(t * 0.65 + i),
      );
      d.rotation.y = 0.41 * sin(t * 0.56 + i);
    });
  }
}
