"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

export function LandingSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.14,
      wheelMultiplier: 1.15,
      smoothWheel: true,
      autoResize: true,
      anchors: true,
      respectReducedMotion: false,
    });

    const ro = new ResizeObserver(() => {
      lenis.resize();
    });
    ro.observe(document.body);

    return () => {
      ro.disconnect();
      lenis.destroy();
    };
  }, []);

  return null;
}
