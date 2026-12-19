"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import HeroCanvas from "./HeroCanvas";
import { products } from "./data";
import { LogoMark } from "@/components/logo";
import { AuthTransitionLoader } from "@/components/auth-transition-loader";

const navLinks = [
  ["Overview", "#overview-section"],
  ["Platform", "#platform-section"],
  ["Outcomes", "#outcomes-section"],
  ["Get started", "#deploy-section"],
];

function Action({ children, href, onClick, secondary = false, demo = false, chevron = false }) {
  const cls = "action " + (demo ? "demo-cta" : secondary ? "secondary" : "primary");
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cls}>
        <span>
          <span className="action-label">{children}</span>
          {chevron && <i className="right-arrow" />}
        </span>
      </button>
    );
  }
  return (
    <Link className={cls} href={href}>
      <span>
        <span className="action-label">{children}</span>
        {chevron && <i className="right-arrow" />}
      </span>
    </Link>
  );
}

function Header() {
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const esc = (e) => {
      if (e.key === "Escape") {
        setMobile(false);
      }
    };
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("keydown", esc);
    };
  }, []);

  return (
    <header>
      <nav aria-label="Main navigation">
        <Link className="brand" href="/" aria-label="Answerbase home">
          <LogoMark tone="dark" className="h-5 w-5" />
          <span>Answerbase</span>
        </Link>

        <div className="nav-main">
          {navLinks.map(([label, href]) => (
            <a key={label} href={href}>
              {label}
            </a>
          ))}
        </div>

        <div className="nav-actions">
          <Action secondary href="/login">
            Log in
          </Action>
          <Action demo href="/signup" chevron>
            Sign up
          </Action>
        </div>

        <button
          type="button"
          className="mobile-toggle"
          aria-label={mobile ? "Close menu" : "Open menu"}
          aria-expanded={mobile}
          onClick={() => setMobile(!mobile)}
        >
          {mobile ? "✕" : "☰"}
        </button>
      </nav>

      {mobile && (
        <div className="mobile-menu">
          {navLinks.map(([label, href]) => (
            <div key={label}>
              <a
                className="mobile-direct"
                href={href}
                onClick={() => setMobile(false)}
              >
                {label}
                <i className="right-arrow" />
              </a>
            </div>
          ))}
          <div className="mobile-actions">
            <Action secondary href="/login">
              Log in
            </Action>
            <Action demo href="/signup" chevron>
              Sign up
            </Action>
          </div>
        </div>
      )}
    </header>
  );
}

export default function App() {
  const router = useRouter();
  const [selected, setSelected] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [transition, setTransition] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const select = (i) => {
    setSelected((i + 5) % 5);
    setProgress(0);
  };

  async function handleDemoLogin() {
    setDemoLoading(true);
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
    setDemoLoading(false);
    router.push("/login");
  }

  return (
    <>
      {demoLoading ? <AuthTransitionLoader /> : null}
      <div id="reconstruction">
        <Header />
        <main>
          <section className="hero-section">
            <div className="hero-surface">
              <h1>
                Answers quoted straight
                <br />
                from your docs
              </h1>
              <div className="composition">
                <div className="visual">
                  <HeroCanvas
                    selected={selected}
                    onSelect={select}
                    onProgress={setProgress}
                    paused={paused}
                    onTransition={setTransition}
                  />
                </div>
                <div className="intro">
                  <p>
                    Answerbase brings published articles, local citation search,
                    human handoff tickets, and analytics together on one
                    platform for small SaaS teams.
                  </p>
                  <div className="hero-actions">
                    <Action demo onClick={handleDemoLogin} chevron>
                      Try the demo
                    </Action>
                    <Action href="#platform-section" secondary chevron>
                      Explore platform
                    </Action>
                  </div>
                </div>
                <div
                  className="product-control"
                  onMouseEnter={() => setPaused(true)}
                  onMouseLeave={() => setPaused(false)}
                  onFocus={() => setPaused(true)}
                  onBlur={() => setPaused(false)}
                >
                  <div className="tabs" role="tablist" aria-label="Products">
                    {products.map((p, i) => (
                      <button
                        type="button"
                        role="tab"
                        aria-label={p.name}
                        aria-selected={selected === i}
                        aria-controls="product-panel"
                        tabIndex={selected === i ? 0 : -1}
                        key={p.name}
                        onClick={() => select(i)}
                        onKeyDown={(e) => {
                          if (
                            ["ArrowLeft", "ArrowRight", "Home", "End"].includes(
                              e.key
                            )
                          ) {
                            e.preventDefault();
                            const next =
                              e.key === "Home"
                                ? 0
                                : e.key === "End"
                                  ? 4
                                  : (i + (e.key === "ArrowRight" ? 1 : 4)) % 5;
                            select(next);
                            e.currentTarget.parentNode.children[next].focus();
                          }
                        }}
                        style={{ "--tab-bg": p.background }}
                      >
                        <img src={p.icon} alt="" />
                        <span className="tooltip">{p.name}</span>
                      </button>
                    ))}
                    <span
                      className="timer"
                      style={{
                        backgroundColor: products[selected].color,
                        transform: `scaleX(${progress})`,
                      }}
                    />
                  </div>
                  <div
                    className={"product-copy " + (transition ? "transition" : "")}
                    role="tabpanel"
                    id="product-panel"
                    aria-label={products[selected].name}
                  >
                    <strong>{products[selected].name}</strong>
                    <p>{products[selected].description}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
