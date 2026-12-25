import { HOMES } from '../world/Village.js';
import { stream } from '../world/Island.js';
import { rng } from '../world/Kit.js';

export const stops = [
  ['桥边小路', '回到登岛时的视角', 0, 5],
  ['番茄农场', '播种、浇水和收获', 12.1, 2.44],
  ['瀑布花园', '沿着河岸看水流', -7.25, 2.33],
  ['森林挑战', '与森林守卫切磋', 1, -12.96],
  ...HOMES.map((h) => [h.name, '前往小屋门口', h.x, h.z + 1.24]),
  ['林间篝火', '靠近火边恢复体力', -12.5, 12.2],
];

export function drawMap(canvas) {
  const c = canvas.getContext('2d'),
    r = rng(722),
    w = canvas.width,
    h = canvas.height;
  c.scale(w / 48, h / 48);
  c.translate(24, 24);
  const dot = (x, z, r, c0) => {
    c.fillStyle = c0;
    c.beginPath();
    c.arc(x, z, r, 0, Math.PI * 2);
    c.fill();
  };
  const rect = (x, z, w, d, fill, r = 0.4) => {
    c.fillStyle = fill;
    c.beginPath();
    c.roundRect(x, z, w, d, r);
    c.fill();
  };
  rect(-24, -24, 48, 48, '#88d2c2');
  for (let i = 0; i < 62; i++) rect(r() * 46 - 23, r() * 46 - 23, 1 + r(), 0.21, '#b8e3cd');
  for (let i = 0; i < 2; i++) {
    rect(-20, -20 + i, 40, 39, i ? '#b6cf65' : '#68b79d', 9);
    for (let j = 0; j < 130; j++) {
      const t = (Math.PI * 2 * j) / 130;
      const x = Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** 0.46;
      const y = Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** 0.46;
      dot(x * (18 + r()), y * (18 + r()), 1.45 + r() * 0.83, i ? '#a6c956' : '#75b688');
    }
  }
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.lineWidth = 2.3;
  c.strokeStyle = '#ffe69a';
  c.beginPath();
  c.moveTo(-0.1, 19);
  c.lineTo(0.5, -6);
  c.moveTo(-12, 10.5);
  c.lineTo(-12, 4);
  c.lineTo(0, 4);
  c.lineTo(14, 3.1);
  c.lineTo(10, 11);
  c.lineTo(0, 12);
  for (const home of HOMES) {
    c.moveTo(home.x, 3.7);
    c.lineTo(home.x, home.z);
  }
  c.moveTo(5, 3);
  c.lineTo(5, -14);
  c.lineTo(0, -14);
  c.stroke();
  for (let z = -4; z <= 21; z += 0.3) {
    const { x, r } = stream(z);
    dot(x, z, r + 0.22, '#66bdb9');
  }
  rect(-5, 3.25, 3.15, 1.68, '#ce9453');
  for (let i = 0; i < 6; i++) rect(-5 + i * 0.51, 3.4, 0.39, 1.35, '#ffcf7a');
  for (let j = 0; j < 76; j++) {
    const t = j * 1.61,
      x = Math.sin(t) * (16 + r() * 4),
      z = Math.cos(t) * (15 + r() * 4);
    if (Math.abs(x + 3.5) < 2 || Math.abs(x) < 1.5) continue;
    dot(x, z + 0.42, 1.29, '#5a9f4e');
    dot(x, z, 1.14, j % 7 === 0 ? '#ffa49b' : '#72af53');
  }
  for (const { x, z, key } of HOMES) {
    rect(x - 1.45, z - 2.5, 2.9, 2.5, '#fff3ae');
    rect(x - 0.38, z - 1.24, 0.76, 1.22, '#9d7140');
    c.fillStyle = key === 'about' ? '#607f73' : '#bd7844';
    c.beginPath();
    c.moveTo(x - 2, z - 2);
    c.lineTo(x, z - 4.4);
    c.lineTo(x + 2, z - 2);
    c.fill();
  }
  for (const x of [12, 15]) for (const z of [-3, 0]) rect(x - 1.15, z - 1.6, 2.4, 2.5, '#b08244');
  dot(1, -16, 1.1, '#97609d');
}
export function updatePin(pin, { x, z }) {
  pin.style.left = 50 + (x * 100) / 48 + '%';
  pin.style.top = 50 + (z * 100) / 48 + '%';
}
