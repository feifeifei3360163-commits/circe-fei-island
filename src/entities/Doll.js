import * as T from 'three';
import { pi, sin, cos, group, batch, mesh, box, ball, beam, ring, cyl, contact } from '../world/Kit.js';
import { flower } from '../world/Botany.js';

const hair = 0x643c29,
  skin = 0xffbc92,
  butter = 0xffdf9e,
  sun = 0xffb946,
  leather = 0x744028,
  porcelain = 0xfff0c9,
  teal = 0x317865;

function turned(g, c, profile, pleats = 0) {
  const geo = new T.LatheGeometry(
    profile.map((p) => new T.Vector2(...p)),
    64,
  );
  if (pleats) {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getX(i), p.getZ(i));
      const k = 1 + pleats * cos(a * 16);
      p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
    }
    geo.computeVertexNormals();
  }
  return mesh(g, geo, c);
}
export function doll(parent) {
  contact(parent, 0, 0, 1.66, 1.2, 0.024);
  const root = group(parent),
    head = group(root, 0, 1.63, 0),
    body = group(root);
  const arms = [],
    legs = [],
    braids = [];
  turned(
    body,
    porcelain,
    [
      [0, 0.47],
      [0.382, 0.47],
      [0.423, 0.49],
      [0.425, 0.523],
      [0.307, 0.827],
      [0.285, 0.9],
      [0.285, 1.14],
      [0.256, 1.216],
      [0.135, 1.277],
      [0, 1.27],
    ],
    0.023,
  );
  cyl(body, sun, 0, 0.857, 0, 0.302, 0.316, 0.062, 32);
  cyl(body, skin, 0, 1.267, 0, 0.145, 0.145, 0.19, 16);
  for (let i = 0; i < 3; i++) ball(body, sun, 0, 0.959 + i * 0.093, 0.289, 0.023);
  ball(head, skin, 0, -0.033, 0.036, 0.503, 0.466, 0.455, 32);
  ball(head, hair, 0, 0.067, -0.048, 0.532, 0.473, 0.468, 32);
  for (let i = -3; i <= 3; i++) {
    ball(
      head,
      hair,
      i * 0.118,
      0.193 - 0.014 * cos(i),
      0.412 - i * i * 0.014,
      0.113,
      0.158,
      0.103,
      14,
    ).rotation.z = -0.32;
  }
  for (const s of [-1, 1]) {
    ball(head, skin, s * 0.496, -0.07, 0, 0.086, 0.105, 0.091, 14);
    ball(head, hair, s * 0.46, 0.051, 0.177, 0.087, 0.214, 0.11, 16);
    ball(head, 0x43241c, s * 0.186, -0.034, 0.46, 0.046, 0.079, 0.032, 16);
    ball(head, 0xffffff, s * 0.178, -0.004, 0.489, 0.014);
    ball(head, 0xfc8f7b, s * 0.302, -0.108, 0.386, 0.076, 0.041, 0.023, 12).rotation.y = s * 0.71;
    ball(body, 0xfff9df, s * 0.09, 1.181, 0.223, 0.115, 0.087, 0.044, 12);
    const braid = group(root, s * 0.413, 1.482, -0.151);
    braids.push(braid);
    for (let i = 0; i < 6; i++) {
      const u = s * (i * 0.022 + 0.012 * sin(i * 4));
      ball(braid, hair, u, -i * 0.106, -0.008, 0.099 - i * 0.003, 0.113, 0.102 - i * 0.004, 13).rotation.z =
        i % 2 ? 0.41 : -0.41;
    }
    ball(braid, hair, s * 0.127, -0.688, 0, 0.076, 0.103, 0.078, 12);
    cyl(braid, sun, s * 0.127, -0.616, 0, 0.073, 0.073, 0.046, 12);
    batch(braid);
    const leg = group(root, s * 0.146, 0.561, 0);
    legs.push(leg);
    cyl(leg, skin, 0, -0.167, 0, 0.094, 0.086, 0.32, 14);
    cyl(leg, porcelain, 0, -0.322, 0, 0.092, 0.092, 0.098, 14);
    cyl(leg, leather, 0, -0.396, 0, 0.12, 0.126, 0.128, 16);
    cyl(leg, 0x915339, 0, -0.348, 0, 0.126, 0.126, 0.045, 16);
    ball(leg, leather, 0, -0.452, 0.046, 0.13, 0.094, 0.168, 16);
    ball(leg, 0x47291e, 0, -0.508, 0.046, 0.132, 0.054, 0.17, 16);
    ball(leg, sun, 0.122 * s, -0.39, 0, 0.026);
    batch(leg);
    const arm = group(root, s * 0.272, 1.171, 0);
    arms.push(arm);
    arm.rotation.z = s * 0.367;
    ball(arm, porcelain, 0, -0.087, 0, 0.118, 0.152, 0.119, 14);
    cyl(arm, butter, 0, -0.171, 0, 0.11, 0.103, 0.05, 16);
    cyl(arm, skin, 0, -0.268, 0, 0.076, 0.074, 0.218, 16);
    ball(arm, skin, 0, -0.394, 0.014, 0.09, 0.104, 0.09, 16);
    ball(arm, skin, -s * 0.055, -0.37, 0.071, 0.04, 0.051, 0.048);
    batch(arm);
  }
  const smile = mesh(head, new T.TorusGeometry(0.051, 0.009, 6, 14, pi * 0.78), 0x8b4031, 0, -0.104, 0.482);
  smile.rotation.z = pi * 1.11;
  // Straw brim with rolled edge, concentric weave, and a small blossom at the band.
  const hat = group(head, 0, 0.226, 0);
  hat.rotation.x = -0.226;
  turned(hat, 0xffe2a2, [
    [0, -0.045],
    [0.53, -0.043],
    [0.702, -0.019],
    [0.73, 0.003],
    [0.72, 0.026],
    [0.541, 0.052],
    [0.513, 0.111],
    [0.485, 0.315],
    [0.463, 0.369],
    [0.402, 0.41],
    [0.29, 0.429],
    [0, 0.439],
  ]);
  turned(hat, sun, [
    [0.551, 0.046],
    [0.54, 0.126],
    [0.513, 0.134],
  ]);
  for (const [r, y] of [
    [0.713, 0.026],
    [0.662, 0.037],
    [0.467, 0.366],
    [0.423, 0.403],
  ]) {
    ring(hat, 0xffdb91, 0, y, 0, r, 0.003).rotation.x = pi / 2;
  }
  flower(hat, -0.484, 0.167, 0.178, 0.118, 0xfff3ee, new T.Vector3(-1, 0.18, 0.4));
  for (const s of [-1, 1]) beam(body, leather, [0.17, 1.214, s * 0.172], [0.345, 0.749, s * 0.19], 0.019);
  const bag = group(body, 0.347, 0.681, -0.173);
  bag.rotation.y = 0.54;
  bag.rotation.z = -0.14;
  box(bag, teal, 0, 0, 0, 0.262, 0.267, 0.127, 0.045);
  box(bag, 0x388772, 0, 0.049, -0.045, 0.257, 0.136, 0.079, 0.038);
  ball(bag, sun, 0, 0.021, -0.088, 0.028);
  const wand = group(arms[0], 0, -0.39, 0);
  beam(wand, oak, [0, -0.04, -0.15], [0, -0.14, 0.81], 0.04);
  flower(wand, 0, -0.14, 0.82, 0.25, 0xff92b1, new T.Vector3(0, 1, 0.2));
  wand.visible = false;
  batch(head);
  batch(body);
  return {
    root,
    animate(t, moving, swing, hit, dead) {
      const walk = moving ? sin(t * 11) : 0,
        idle = sin(t * 2.7);
      root.position.y = 0.046 * Math.abs(walk) + 0.006 * idle;
      root.rotation.z = hit ? 0.14 : 0;
      root.rotation.x = dead ? -1.46 : 0;
      if (dead) root.position.y = 0.49;
      head.rotation.y = idle * 0.047;
      head.rotation.z = -0.027 * walk;
      legs.forEach((leg, i) => {
        const s = i ? 1 : -1;
        leg.rotation.x = s * walk * 0.57;
        arms[i].rotation.x = -s * walk * 0.49 + 0.03 * idle;
        braids[i].rotation.x = s * 0.18 * walk;
        braids[i].rotation.z = s * (0.05 + 0.036 * idle);
      });
      wand.visible = swing !== null;
      if (wand.visible) {
        root.rotation.y = -1.07 + 2.06 * sin(pi * swing);
        arms[0].rotation.x = -0.65 + 0.92 * swing;
      } else root.rotation.y = 0;
    },
  };
}
const oak = 0x9c5f32;
export function villager(parent, data) {
  const f = group(parent),
    tint = data.color;
  const fur = [0xffefcf, 0xdea274, 0xf1ae59, 0xede6d9, 0xfac9af][Number(data.model.at(-1)) - 1];
  for (const s of [-1, 1]) {
    ball(f, fur, s * 0.119, 0.098, 0.031, 0.113, 0.099, 0.147);
    ball(f, fur, s * 0.255, 0.465, 0, 0.093, 0.175, 0.097).rotation.z = 0.36 * s;
    const bunny = ['npc1', 'npc4'].includes(data.model);
    const y = bunny ? 1.33 : 1.223;
    ball(f, fur, s * 0.247, y, 0, 0.124, bunny ? 0.308 : 0.137, 0.127, 14).rotation.z = -s * 0.16;
    ball(f, 0xf6958a, s * 0.247, y, 0.067, 0.068, bunny ? 0.225 : 0.075, 0.068).rotation.z = -s * 0.16;
    ball(f, 0x412819, s * 0.162, 0.951, 0.344, 0.034, 0.057, 0.029);
    ball(f, 0xf79688, s * 0.24, 0.881, 0.298, 0.054, 0.037, 0.03);
  }
  cyl(f, tint, 0, 0.408, 0, 0.204, 0.304, 0.46, 18);
  ball(f, fur, 0, 0.931, 0, 0.426, 0.379, 0.36, 20);
  ball(f, 0xfff3d7, 0, 0.862, 0.324, 0.128, 0.094, 0.071, 12);
  ball(f, 0x5f3824, 0, 0.891, 0.403, 0.045, 0.031, 0.024);
  flower(f, 0.27, 1.166, 0.253, 0.107, tint);
  flower(f, 0, 0.48, 0.252, 0.073, 0xffedb1);
  contact(f, 0, 0, 1.2, 0.95);
  return batch(f);
}
