"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthTransitionLoader } from "@/components/auth-transition-loader";

const rad = (d) => (d * Math.PI) / 180;
const rx = ([x, y, z], a) => [
  x,
  y * Math.cos(a) - z * Math.sin(a),
  y * Math.sin(a) + z * Math.cos(a),
];
const ry = ([x, y, z], a) => [
  x * Math.cos(a) + z * Math.sin(a),
  y,
  -x * Math.sin(a) + z * Math.cos(a),
];
const smooth = (x, max) => {
  const t = Math.min(1, Math.max(0, x / max));
  return t * t * (3 - 2 * t);
};
const baseCols = ["#1f222a", "#111318", "#272b36", "#1a1d24", "#232732", "#171920"];
const vibrant = ["#009735", "#1488FC", "#D5700B", "#7C3AED", "#B20EAE"];
const light = ["#19E76E", "#60B8FF", "#FFBE4D", "#C4B5FD", "#FFA9FD"];
const linear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const srgb = (c) =>
  c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;
function blend(a, b, t) {
  const ac = a.match(/\w\w/g).map((x) => linear(parseInt(x, 16) / 255));
  const bc = b.match(/\w\w/g).map((x) => linear(parseInt(x, 16) / 255));
  return `rgb(${ac.map((v, i) => Math.round(srgb(v + (bc[i] - v) * t) * 255)).join(",")})`;
}

// Build a 3D faceted octagonal diamond / crystal geometry (8 side facets + top & bottom caps)
const SIDES = 6;
const RING = Array.from({ length: SIDES }, (_, k) => {
  const a = (k / SIDES) * Math.PI * 2;
  return [Math.cos(a), Math.sin(a)];
});
const crystalFaces = [
  // Top hex cap
  { pts: RING.map(([x, z]) => [x * 0.55, 0.55, z * 0.55]), kind: "cap" },
  // Bottom hex cap (reversed winding)
  { pts: [...RING].reverse().map(([x, z]) => [x * 0.55, -0.55, z * 0.55]), kind: "cap" },
  // Upper sloped bevels
  ...RING.map(([x1, z1], k) => {
    const [x2, z2] = RING[(k + 1) % SIDES];
    return {
      pts: [
        [x1 * 0.55, 0.55, z1 * 0.55],
        [x1 * 0.88, 0.0, z1 * 0.88],
        [x2 * 0.88, 0.0, z2 * 0.88],
        [x2 * 0.55, 0.55, z2 * 0.55],
      ],
      kind: k % 2 === 0 ? "light" : "mid",
    };
  }),
  // Lower sloped bevels
  ...RING.map(([x1, z1], k) => {
    const [x2, z2] = RING[(k + 1) % SIDES];
    return {
      pts: [
        [x1 * 0.88, 0.0, z1 * 0.88],
        [x1 * 0.55, -0.55, z1 * 0.55],
        [x2 * 0.55, -0.55, z2 * 0.55],
        [x2 * 0.88, 0.0, z2 * 0.88],
      ],
      kind: k % 2 === 0 ? "dark" : "vibrant",
    };
  }),
];

function HexCrystals() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const COUNT = 15;
    let frame = 0,
      visible = true,
      last = 0,
      elapsed = 0,
      cursor,
      mouse = { x: -100, y: -100 },
      states = Array.from({ length: COUNT }, () => [0, 0]);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !frame) {
          last = performance.now();
          frame = requestAnimationFrame(draw);
        }
      },
      { rootMargin: "150px" }
    );
    io.observe(canvas);

    const move = (e) => {
      mouse = { x: e.clientX, y: e.clientY };
    };
    const leave = () => {
      mouse = { x: -100, y: -100 };
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);

    function draw(now) {
      if (!visible) {
        frame = 0;
        return;
      }
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (!reduced) elapsed += dt;

      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const scale = Math.min(w / 14.5, h / 3.4);
      const inside =
        mouse.x >= rect.left &&
        mouse.x <= rect.right &&
        mouse.y >= rect.top &&
        mouse.y <= rect.bottom;
      const target = (mouse.x - rect.left - w / 2) / scale;
      if (inside) {
        cursor =
          cursor === undefined
            ? target
            : cursor + (target - cursor) * (1 - Math.exp(-10 * dt));
      }

      const polygons = [];

      for (let i = 0; i < COUNT; i++) {
        const cx = (i - (COUNT - 1) / 2) * 0.92 + 0.4;
        const waveY = Math.sin(elapsed * 1.15 + i * 0.55) * 0.32 + 0.25;
        const dist = Math.abs((cursor ?? 99) - cx);
        const s = states[i];
        const aim = inside ? 1 - smooth(dist, 2.4) : 0;
        s[0] += (aim - s[0]) * (1 - Math.exp(-14 * dt));
        s[1] += (aim - s[1]) * (1 - Math.exp(-8 * dt));

        const size = 0.62 + 0.26 * s[0];
        const spinY = elapsed * 0.42 + i * 0.35 + s[0] * 0.85;
        const tiltX = rad(24) + Math.cos(elapsed * 0.7 + i * 0.4) * rad(10) - s[0] * rad(18);

        const transform = (pt) => {
          let p = [pt[0] * size, pt[1] * size * 1.15, pt[2] * size];
          p = ry(p, spinY);
          p = rx(p, tiltX);
          p[0] += cx;
          p[1] += waveY + s[0] * 0.28;
          return p;
        };

        crystalFaces.forEach((face, k) => {
          const pts = face.pts.map(transform);
          const a = [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]];
          const b = [pts[2][0] - pts[0][0], pts[2][1] - pts[0][1]];
          if (a[0] * b[1] - a[1] * b[0] <= 0) return;

          const baseColor = baseCols[k % baseCols.length];
          const hoverColor =
            face.kind === "cap"
              ? light[i % 5]
              : face.kind === "light"
                ? light[i % 5]
                : face.kind === "vibrant"
                  ? vibrant[i % 5]
                  : face.kind === "dark"
                    ? "#171c19"
                    : vibrant[(i + 1) % 5];

          // Subtle ambient color tint on the right-hand crystals + full bloom on hover
          const ambient = i >= COUNT - 4 ? 0.82 : 0.08;
          const t = Math.max(ambient, s[1]);

          polygons.push({
            pts,
            z: pts.reduce((acc, p) => acc + p[2], 0) / pts.length,
            color: blend(baseColor, hoverColor, t),
          });
        });
      }

      polygons
        .sort((a, b) => a.z - b.z)
        .forEach(({ pts, color }) => {
          ctx.beginPath();
          pts.forEach((p, j) => {
            const px = w / 2 + p[0] * scale;
            const py = h / 2 - p[1] * scale;
            if (j === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.closePath();
          ctx.fillStyle = color;
          ctx.fill();
        });

      frame = requestAnimationFrame(draw);
    }

    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" />;
}

export default function App() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDemo() {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      if (res.ok) {
        router.push("/dashboard");
        router.refresh();
        return;
      }
    } catch {
      // fall through
    }
    setLoading(false);
    router.push("/login");
  }

  return (
    <>
      {loading ? <AuthTransitionLoader /> : null}
      <section id="deploy-section" className="deployment">
        <div className="surface">
          <div className="content">
            <div className="eyebrow">
              <span className="marker" />
              GET STARTED
            </div>
            <h2>
              Built to ground.
              <br />
              Ready to serve.
            </h2>
            <div className="ctas">
              <button type="button" className="cta primary" onClick={handleDemo}>
                <span className="button-face">
                  <span>Try the demo</span>
                  <span className="arrows">
                    <i />
                    <i />
                  </span>
                </span>
              </button>
              <Link className="cta secondary" href="/signup">
                <span className="button-face">
                  <span>Create workspace</span>
                  <span className="arrows">
                    <i />
                    <i />
                  </span>
                </span>
              </Link>
            </div>
          </div>
          <div className="visual">
            <HexCrystals />
            <dl className="metrics">
              {[
                ["95%", "Eval accuracy"],
                ["100%", "Out-of-scope abstention"],
                ["$0", "Required API cost"],
              ].map(([value, label], i) => (
                <div className="metric" key={label}>
                  <dt>
                    <span className="index">00{i + 1}</span>
                    <span className="description">{label}</span>
                  </dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
