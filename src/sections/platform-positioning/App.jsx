"use client";

import React, { useEffect, useRef } from "react";

const positioning =
  "Every customer question deserves a real answer, not a guess. Answerbase quotes your published docs with clickable citations, and hands anything uncovered straight to your team.";

export default function App() {
  const text = useRef(null);

  useEffect(() => {
    const element = text.current;
    if (!element) return;
    const characters = [...element.querySelectorAll(".character")];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let complete = false;
    let frame;

    const update = () => {
      if (complete) return;
      const bounds = element.getBoundingClientRect();
      const height = window.innerHeight;
      const progress =
        reduced.matches || (bounds.top >= 0 && bounds.bottom <= height)
          ? 1
          : Math.max(
              0,
              Math.min(1, (height * 0.85 - bounds.top) / (height * 0.5 + bounds.height))
            );
      characters.forEach((character, index) => {
        const local = Math.max(
          0,
          Math.min(
            1,
            (progress - (index / Math.max(1, characters.length - 1)) * 0.95) / 0.05
          )
        );
        character.style.opacity = String(0.3 + 0.7 * (1 - (1 - local) ** 2));
      });
      complete = progress >= 1;
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div id="overview-section" className="positioning-section">
      <section className="positioning" aria-labelledby="positioning-heading">
        <h2 id="positioning-heading">
          <span className="sr-only">{positioning}</span>
          <span className="reveal-text" aria-hidden="true" ref={text}>
            {positioning.split(" ").map((word, index) => (
              <React.Fragment key={index}>
                {index > 0 && " "}
                <span className="word">
                  {[...word].map((character, i) => (
                    <span className="character" key={i}>
                      {character}
                    </span>
                  ))}
                </span>
              </React.Fragment>
            ))}
          </span>
        </h2>
      </section>
    </div>
  );
}
