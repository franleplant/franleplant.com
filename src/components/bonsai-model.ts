// In model space Y is up, Z points toward the viewer. A fourth coordinate
// on a branch is the radius of the wood at that point.
type BranchPoint = [x: number, y: number, z: number, radius: number];

const tau = Math.PI * 2;
const { sin, cos, sqrt, hypot } = Math;

function spline(a: number, b: number, c: number, d: number, t: number) {
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}

export function growBonsai() {
  // Keep the same tree between visits, and across pixel densities.
  let seed = 794;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const jitter = () => random() * 2 - 1;

  const points: number[] = [];
  function dot(x: number, y: number, z: number, light: number, size: number) {
    points.push(x, y, z, light, size);
  }

  // Follow the changing diameter with spirals of dots, like the grain
  // of the bark. Parallel ridges give the trunk a fluted cross section.
  function wood(...path: BranchPoint[]) {
    let travel = 0;
    const twist = jitter();
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 2] ?? path[0],
        b = path[i - 1];
      const c = path[i],
        d = path[i + 1] ?? c;
      const length = hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]);
      const steps = Math.ceil(length / 1.47);
      for (let s = 0; s < steps; s++) {
        const sample = (k: number, t = s / steps) => spline(a[k], b[k], c[k], d[k], t);
        const x = sample(0),
          y = sample(1),
          z = sample(2),
          r = sample(3);
        const dx = sample(0, (s + 1) / steps) - x;
        const dy = sample(1, (s + 1) / steps) - y;
        const dz = sample(2, (s + 1) / steps) - z;
        const azimuth = Math.atan2(dx, dy);
        const slope = Math.atan2(dz, hypot(dx, dy));
        const count = Math.ceil(r * 1.8);
        for (let n = 0; n < count; n++) {
          const grain = ((n + jitter() * 0.18) * tau) / count;
          const theta = grain + travel * 0.016 + twist;
          const ridge =
            sin(7 * grain + 0.03 * travel) * 0.1 + 0.08 * cos(4 * grain) + 0.04 * sin(15 * grain);
          const nx = cos(azimuth) * cos(theta) - sin(azimuth) * sin(slope) * sin(theta);
          const ny = -sin(azimuth) * cos(theta) - cos(azimuth) * sin(slope) * sin(theta);
          const nz = cos(slope) * sin(theta);
          const radius = r * (1 + ridge) + 0.28 * jitter();
          const light = 0.46 + 0.29 * (ny - nx) + 0.1 * nz + ridge + 0.29 * jitter();
          dot(x + nx * radius, y + ny * radius, z + nz * radius, light, 0.91 + 0.52 * random());
        }
        travel += length / steps;
      }
    }
  }

  // Exposed roots and a shallow bed of moss.
  for (let i = 0; i < 19; i++) {
    const a = (tau * (i + random())) / 19;
    const length = 70 + random() * 65;
    const root = (t: number, y: number, r: number): BranchPoint => [
      -16 + cos(a + jitter() * 0.16) * t * length,
      y,
      sin(a) * t * length,
      r,
    ];
    wood(
      root(0.07, 35 + jitter() * 8, 14),
      root(0.41, 16 + jitter() * 6, 9),
      root(0.62, 8 + jitter() * 4, 5),
      root(0.76, 3, 2),
      root(1, 0, 0.4),
    );
  }
  for (let i = 0; i < 5300; i++) {
    const a = random() * tau,
      r = 35 + 236 * random() ** 1.45;
    const h = Math.max(0, (165 - r) * 0.12) * random();
    dot(
      r * cos(a) - 12,
      h,
      r * sin(a),
      (0.45 + jitter() * 0.38) * (1.05 - r / 225),
      random() * 1.8 + 0.55,
    );
  }

  wood(
    [-15, 7, 0, 45],
    [-7, 44, 0, 32],
    [26, 73, 6, 28],
    [40, 111, 9, 24],
    [27, 143, 5, 22],
    [-23, 172, -6, 19],
    [-50, 201, -11, 17],
    [-48, 231, -11, 16],
    [-22, 261, -7, 14],
    [21, 289, 6, 12],
    [36, 312, 8, 10],
    [28, 340, 1, 8],
    [-7, 368, -4, 5],
    [-16, 398, 0, 1],
  );

  // Each pad is a tier of twigs carrying smaller, overlapping tufts.
  function pad(x: number, y: number, z: number, w: number, h: number, depth = w * 0.67) {
    const clusters = Math.ceil(w * 0.29);
    for (let j = 0; j < clusters; j++) {
      const t = j * 2.4 + 0.25 * jitter();
      const r = sqrt(j / clusters);
      const cx = x + r * cos(t) * w * 0.88;
      const cz = z + r * sin(t) * depth * 0.9;
      const cy = y + (1 - r * r) * h * 0.55 + h * 0.29 * jitter();
      const width = (0.12 + 0.22 * random()) * w;
      const height = (0.27 + 0.34 * random()) * h;

      wood(
        [x, y - h * 0.61, z, 1.38],
        [(x + cx) * 0.5, y - h * 0.4 + jitter() * 6, (z + cz) * 0.5, 1],
        [cx, cy, cz, 0.35],
      );

      for (let k = 0; k < width * height * 0.81; k++) {
        const a = random() * tau,
          u = jitter();
        const radial = sqrt(1 - u * u) * (1 - random() ** 2 * 0.75);
        const dx = cos(a) * radial;
        const dy = u * (u < 0 ? 0.55 : 1);
        const dz = sin(a) * radial;
        const light = 0.31 + dy * 0.41 - dx * 0.19 + 0.32 * jitter() + ((cy - y) / h) * 0.2;
        const scatter = 2 + 28 * random() ** 20;
        dot(
          cx + width * dx + jitter() * scatter,
          cy + height * dy + jitter() * scatter,
          cz + width * dz,
          light,
          0.86 + 2.1 * random() ** 3,
        );
      }
    }
  }

  // The major branches alternate in depth as they wrap around the trunk.
  wood([31, 107, 6, 16], [76, 148, 14, 11], [107, 163, 26, 9], [161, 165, 45, 6], [201, 181, 49, 2]);
  wood([115, 163, 29, 6], [143, 192, 21, 4], [142, 218, 11, 1]);
  pad(190, 186, 48, 90, 36);
  pad(151, 221, 14, 71, 37);
  wood([28, 118, 5, 11], [7, 146, 64, 8], [-70, 163, 98, 4], [-111, 176, 128, 1]);
  pad(-116, 192, 124, 78, 31);

  wood(
    [-48, 205, -12, 13],
    [-105, 227, 6, 9],
    [-135, 229, 17, 8],
    [-177, 217, 25, 6],
    [-214, 225, 33, 2],
  );
  wood([-129, 228, 13, 6], [-132, 249, 8, 3], [-160, 274, 23, 1]);
  pad(-202, 238, 32, 83, 41);
  pad(-144, 277, 12, 73, 35);
  wood([-49, 217, -12, 9], [-71, 229, -62, 7], [-91, 220, -108, 4], [-103, 244, -142, 2]);
  pad(-100, 251, -140, 65, 36);

  wood([-25, 261, -5, 10], [10, 257, -47, 7], [57, 237, -100, 4], [81, 242, -126, 2]);
  pad(110, 231, -125, 66, 32);
  wood([24, 293, 6, 9], [72, 316, 28, 7], [116, 315, 40, 5], [159, 327, 44, 2]);
  pad(158, 333, 44, 90, 41);
  pad(94, 361, 15, 60, 31);
  wood([32, 309, 6, 6], [19, 313, 57, 5], [25, 319, 106, 3], [19, 335, 137, 1]);
  pad(-8, 357, 132, 53, 25);

  wood([32, 326, 6, 7], [-11, 348, 20, 5], [-65, 338, 23, 4], [-100, 345, 35, 2]);
  pad(-97, 356, 30, 82, 37);
  wood([8, 357, -3, 6], [39, 372, -48, 4], [60, 390, -61, 1]);
  pad(56, 394, -62, 74, 32);
  pad(-23, 406, 0, 110, 48);

  return new Float32Array(points);
}

// Orthographic projection. Keep a depth per pixel so that branches and
// foliage cover each other correctly from every viewing angle.
export function drawBonsai(
  points: Float32Array,
  image: ImageData,
  depth: Float32Array,
  angle: number,
  paper: boolean,
) {
  const { width, height, data: pixels } = image;
  const scale = width / 660;
  pixels.fill(0);
  depth.fill(-Infinity);
  const c = cos(angle),
    s = sin(angle);
  for (let i = 0; i < points.length; i += 5) {
    const z = points[i + 2] * c - points[i] * s;
    const x = width / 2 + (points[i] * c + points[i + 2] * s) * scale;
    const y = (499 - points[i + 1] + z * 0.21) * scale;
    const value = Math.min(1, Math.max(0.028, points[i + 3] + z * 0.0007));
    const radius = points[i + 4] * scale * 0.5;
    const red = paper ? 235 * (1 - value) ** 5 : 8 + 204 * value ** 3;
    const green = paper ? 244 - 208 * value : 12 + 281 * value;
    const blue = paper ? 237 - 220 * (1 - (1 - value) ** 2) : 14 + 174 * value + 41 * value * value;
    for (let py = Math.ceil(y - radius - 0.5); py <= y + radius + 0.5; py++) {
      for (let px = Math.ceil(x - radius - 0.5); px <= x + radius + 0.5; px++) {
        const index = py * width + px;
        if (depth[index] >= z || px < 0 || px >= width || py < 0 || py >= height) continue;
        const alpha = Math.min(1, radius + 0.5 - sqrt((px - x) ** 2 + (py - y) ** 2));
        if (alpha <= 0) continue;
        const offset = index * 4;
        const total = alpha + (pixels[offset + 3] / 255) * (1 - alpha);
        const mix = alpha / total;
        pixels[offset] += (red - pixels[offset]) * mix;
        pixels[offset + 1] += (green - pixels[offset + 1]) * mix;
        pixels[offset + 2] += (blue - pixels[offset + 2]) * mix;
        pixels[offset + 3] = 255 * total;
        if (alpha > 0.5) depth[index] = z;
      }
    }
  }
}
