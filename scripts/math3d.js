/**
 * ArshiaAi 3D GitHub Profile Studio — Precomputed 3D Geometry & Projection Engine
 * Deterministic 3D rotation matrices, perspective camera foreshortening,
 * Fibonacci golden-angle sphere keyframe compiler, and procedural 3D sculptures.
 */

const DEG = Math.PI / 180;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5)); // ~2.39996323 rad (137.507764 deg)

const f2 = (n) => Number(n.toFixed(2));
const f3 = (n) => Number(n.toFixed(3));

function rotX([x, y, z], rad) {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [x, y * c - z * s, y * s + z * c];
}

function rotY([x, y, z], rad) {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [x * c + z * s, y, -x * s + z * c];
}

function rotZ([x, y, z], rad) {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [x * c - y * s, x * s + y * c, z];
}

function rotateEuler(pt, rxDeg = 0, ryDeg = 0, rzDeg = 0) {
  let out = pt;
  if (rxDeg) out = rotX(out, rxDeg * DEG);
  if (ryDeg) out = rotY(out, ryDeg * DEG);
  if (rzDeg) out = rotZ(out, rzDeg * DEG);
  return out;
}

/**
 * True pinhole perspective camera projection.
 * Positive Z points TOWARD viewer; negative Z recedes into depth.
 */
function project3D([x, y, z], { cx = 600, cy = 300, focal = 720, scale = 1 } = {}) {
  const denom = Math.max(120, focal - z);
  const persp = focal / denom;
  return {
    x: f2(cx + x * scale * persp),
    y: f2(cy + y * scale * persp),
    z: f3(z),
    scale: f3(persp),
  };
}

/**
 * True 30-degree Isometric Architectural Projection
 */
function projectIso(x, y, z, { ox = 0, oy = 0, scale = 1 } = {}) {
  const cos30 = Math.cos(30 * DEG);
  const sin30 = 0.5;
  return {
    x: f2(ox + (x - z) * cos30 * scale),
    y: f2(oy + ((x + z) * sin30 - y) * scale),
  };
}

/**
 * Builds an isometric 3D extruded prism (top, left, right faces) for architectural monoliths.
 * Base sits at (bx, bz) with width w, depth d, height h.
 */
function buildIsoMonolith({ ox, oy, w, d, h }) {
  const p000 = projectIso(0, 0, 0, { ox, oy });
  const p100 = projectIso(w, 0, 0, { ox, oy });
  const p101 = projectIso(w, 0, d, { ox, oy });
  const p001 = projectIso(0, 0, d, { ox, oy });

  const p010 = projectIso(0, h, 0, { ox, oy });
  const p110 = projectIso(w, h, 0, { ox, oy });
  const p111 = projectIso(w, h, d, { ox, oy });
  const p011 = projectIso(0, h, d, { ox, oy });

  const pts = (arr) => arr.map((p) => `${p.x},${p.y}`).join(' ');
  return {
    topFace: pts([p010, p110, p111, p011]),
    leftFace: pts([p001, p101, p111, p011]),
    rightFace: pts([p100, p101, p111, p110]),
    baseShadow: pts([p000, p100, p101, p001]),
    topCenter: {
      x: f2((p010.x + p111.x) / 2),
      y: f2((p010.y + p111.y) / 2),
    },
    frontApex: p111,
    frontBase: p101,
  };
}

/**
 * Generates N points evenly distributed on the unit 3D sphere via the Fibonacci Golden Angle.
 */
function fibonacciSphere(n) {
  const points = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = i * GOLDEN_ANGLE;
    const x = r * Math.cos(theta);
    const z = r * Math.sin(theta);
    points.push([x, y, z]);
  }
  return points;
}

/**
 * Precomputes deterministic multi-step CSS @keyframes for a genuinely rotating 3D sphere.
 * Nodes travel along tilted 3D spherical trajectories with perspective scale + atmospheric depth opacity.
 */
function compileSphereOrbitKeyframes({
  count,
  cx = 600,
  cy = 370,
  radiusX = 250,
  radiusY = 175,
  radiusZ = 220,
  focal = 680,
  tiltXDeg = 17,
  tiltZDeg = -7,
  steps = 24,
  keyframePrefix = 'orbNode',
}) {
  const unitPts = fibonacciSphere(count);
  const cssRules = [];
  const initialPositions = [];

  for (let i = 0; i < count; i++) {
    const [ux, uy, uz] = unitPts[i];
    const frames = [];

    for (let s = 0; s <= steps; s++) {
      const pct = f2((s / steps) * 100);
      const spinRad = (s / steps) * Math.PI * 2;

      // Spin around Y axis, then tilt orbital plane around X and Z
      let pt = rotY([ux, uy, uz], spinRad);
      pt = rotX(pt, tiltXDeg * DEG);
      pt = rotZ(pt, tiltZDeg * DEG);

      const worldPt = [pt[0] * radiusX, pt[1] * radiusY, pt[2] * radiusZ];
      const proj = project3D(worldPt, { cx, cy, focal });

      // Normalized depth t in [0, 1] where 1 = closest to viewer, 0 = furthest behind sphere
      const depthNorm = Math.max(0, Math.min(1, (pt[2] + 1) / 2));
      const nodeScale = f3(0.62 + 0.48 * depthNorm);
      const nodeOpacity = f3(0.22 + 0.78 * Math.pow(depthNorm, 1.35));

      if (s === 0) {
        initialPositions.push({
          index: i,
          x: proj.x,
          y: proj.y,
          z: pt[2],
          scale: nodeScale,
          opacity: nodeOpacity,
        });
      }

      frames.push(
        `${pct}%{transform:translate(${proj.x}px,${proj.y}px) scale(${nodeScale});opacity:${nodeOpacity}}`
      );
    }

    cssRules.push(`@keyframes ${keyframePrefix}${i}{${frames.join('')}}`);
  }

  return { cssRules, initialPositions };
}

/**
 * Generates a 3D perspective vanishing-point floor/ceiling architectural grid.
 */
function buildPerspectiveGrid({
  vpX = 600,
  vpY = 140,
  yStart = 210,
  yEnd = 620,
  width = 1200,
  rayCount = 17,
  depthRows = 9,
}) {
  const rays = [];
  const spreadBottom = width * 1.45;
  for (let i = 0; i < rayCount; i++) {
    const t = i / (rayCount - 1) - 0.5; // -0.5 .. +0.5
    const xBottom = vpX + t * spreadBottom;
    const tStart = (yStart - vpY) / (yEnd - vpY);
    const xStart = vpX + (xBottom - vpX) * tStart;
    rays.push({
      x1: f2(xStart),
      y1: f2(yStart),
      x2: f2(xBottom),
      y2: f2(yEnd),
      centerWeight: f3(1 - Math.abs(t) * 1.7),
    });
  }

  const horizontals = [];
  for (let r = 0; r <= depthRows; r++) {
    // Non-linear 1/z foreshortening spacing
    const u = r / depthRows;
    const eased = Math.pow(u, 1.85);
    const y = f2(yStart + (yEnd - yStart) * eased);
    horizontals.push({ y, depthAlpha: f3(0.14 + 0.55 * eased) });
  }

  return { rays, horizontals };
}

/**
 * Generates a true 3D Icosahedron projected wireframe (vertices + depth-sorted edges + faces).
 */
function buildProjectedIcosahedron({ cx, cy, radius = 95, rx = 22, ry = 34, rz = -10, focal = 620 }) {
  const phi = (1 + Math.sqrt(5)) / 2;
  const raw = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ];
  const norm = Math.hypot(1, phi);
  const verts3D = raw.map((v) => {
    const unit = [v[0] / norm, v[1] / norm, v[2] / norm];
    const rot = rotateEuler(unit, rx, ry, rz);
    return [rot[0] * radius, rot[1] * radius, rot[2] * radius];
  });

  const projected = verts3D.map((v) => project3D(v, { cx, cy, focal }));

  const edgePairs = [];
  for (let i = 0; i < verts3D.length; i++) {
    for (let j = i + 1; j < verts3D.length; j++) {
      const dx = raw[i][0] - raw[j][0];
      const dy = raw[i][1] - raw[j][1];
      const dz = raw[i][2] - raw[j][2];
      const dist = Math.hypot(dx, dy, dz);
      if (Math.abs(dist - 2) < 0.05) {
        const avgZ = (verts3D[i][2] + verts3D[j][2]) / (2 * radius);
        edgePairs.push({
          x1: projected[i].x,
          y1: projected[i].y,
          x2: projected[j].x,
          y2: projected[j].y,
          avgZ: f3(avgZ),
        });
      }
    }
  }
  edgePairs.sort((a, b) => a.avgZ - b.avgZ);

  return { vertices: projected, edges: edgePairs };
}

/**
 * Generates a 3D projected Latitude/Longitude Tilted Ring path (`<path d="..."/>`)
 */
function build3DRingPath({ cx, cy, radius, rx = 68, ry = 0, rz = 0, focal = 680, segments = 48 }) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    const base = [Math.cos(a) * radius, Math.sin(a) * radius, 0];
    const rot = rotateEuler(base, rx, ry, rz);
    const p = project3D(rot, { cx, cy, focal });
    pts.push(`${i === 0 ? 'M' : 'L'}${p.x},${p.y}`);
  }
  return pts.join(' ') + ' Z';
}

/**
 * Projects a 3D rectangular card quad tilted in perspective (for the V-Corridor Showcase Deck!).
 */
function buildPerspectiveQuad({ cx, cy, w, h, yawDeg = 6, pitchDeg = 3, focal = 920 }) {
  const hw = w / 2;
  const hh = h / 2;
  const corners = [
    [-hw, -hh, 0],
    [hw, -hh, 0],
    [hw, hh, 0],
    [-hw, hh, 0],
  ].map((pt) => project3D(rotateEuler(pt, pitchDeg, yawDeg, 0), { cx, cy, focal }));

  return {
    corners,
    pointsAttr: corners.map((c) => `${c.x},${c.y}`).join(' '),
    pathD: `M${corners[0].x},${corners[0].y} L${corners[1].x},${corners[1].y} L${corners[2].x},${corners[2].y} L${corners[3].x},${corners[3].y} Z`,
  };
}

module.exports = {
  DEG,
  GOLDEN_ANGLE,
  f2,
  f3,
  rotX,
  rotY,
  rotZ,
  rotateEuler,
  project3D,
  projectIso,
  buildIsoMonolith,
  fibonacciSphere,
  compileSphereOrbitKeyframes,
  buildPerspectiveGrid,
  buildProjectedIcosahedron,
  build3DRingPath,
  buildPerspectiveQuad,
};
