"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { products } from "./data";
import Scene from "./Scene";

export default function App() {
  const [active, setActive] = useState(0);
  const tabs = useRef([]);
  const p = products[active];

  const key = (e) => {
    const next = {
      ArrowDown: (active + 1) % 5,
      ArrowUp: (active + 4) % 5,
      Home: 0,
      End: 4,
    }[e.key];
    if (next !== undefined) {
      e.preventDefault();
      setActive(next);
      tabs.current[next]?.focus();
    }
  };

  return (
    <section id="platform-section" className="products" aria-labelledby="products-section-title">
      <div className="eyebrow">
        <svg width="7" height="7" viewBox="0 0 7 7" aria-hidden="true">
          <path
            fill="currentColor"
            d="M0 0h1.5v1.5H0zM5.5 0H7v1.5H5.5zM0 5.5h1.5V7H0zM5.5 5.5H7V7H5.5z"
          />
        </svg>{" "}
        OUR PLATFORM
      </div>
      <h2 id="products-section-title" className="section-title">
        Built for every support step
      </h2>
      <div className="stage">
        <Scene active={active} onSelect={setActive} />
        <nav className="product-nav">
          <div
            role="tablist"
            aria-label="Our Platform"
            aria-orientation="vertical"
            onKeyDown={key}
          >
            {products.map((item, i) => (
              <button
                key={item.id}
                type="button"
                ref={(e) => {
                  tabs.current[i] = e;
                }}
                role="tab"
                id={"tab-" + i}
                aria-controls="product-panel"
                aria-selected={active === i}
                tabIndex={active === i ? 0 : -1}
                onClick={() => setActive(i)}
                className={active === i ? "selected" : ""}
              >
                <span>{item.title}</span>
                {active === i ? (
                  <img src={item.icon} alt="" />
                ) : (
                  <span className="square" />
                )}
              </button>
            ))}
          </div>
        </nav>
        <article
          id="product-panel"
          className="product-card"
          role="tabpanel"
          aria-labelledby={"tab-" + active}
        >
          <div className="card-heading">
            <img src={p.icon} alt="" />
            <h2>{p.title}</h2>
          </div>
          <div className="card-copy">
            <p>{p.copy}</p>
          </div>
          <div className="examples">
            <p className="mono label">Built-in detail</p>
            <h3>{p.customer}</h3>
            <figure>
              <blockquote>{p.quote}</blockquote>
              <figcaption className="mono">{p.author}</figcaption>
            </figure>
          </div>
          <div className="card-cta">
            <Link href={p.url}>
              Explore {p.title}
              <span className="arrow">▸</span>
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
