"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";

const tabs = [
  "Accuracy",
  "Abstention",
  "Local Speed",
  "Team Handoff",
  "Doc Coverage",
];

const outcomesData = [
  {
    heading: "Keep answers grounded\nwhen it matters most",
    summary:
      "Small SaaS teams can't afford a chatbot inventing pricing tiers or mobile features. Answerbase quotes your published docs word for word.",
    name: "Fieldnote Eval Set",
    badge: "19 / 20",
    description:
      "Measured across 20 real-world inspection questions (15 answerable, 5 out-of-scope) against 10 seeded Fieldnote articles.",
    author: "Local eval runner, npm run eval",
    quote:
      "14 of 15 answerable questions rank the right article first, all 15 land inside the top three, and every out-of-scope question abstains.",
    story: "/dashboard",
    metrics: [
      { label: "Top-1 accuracy", value: "93.3%" },
      { label: "Recall@3", value: "100%" },
    ],
  },
  {
    heading: "Say when you don't know\ninstead of guessing",
    summary:
      "A three-part gate checks minimum matched terms, IDF-weighted coverage, and BM25 score before returning any answer.",
    name: "Abstention Gate",
    badge: "5 / 5",
    description:
      "Questions about unsupported platforms or missing features abstain cleanly and open the human handoff form.",
    author: "Abstention benchmark, Out-of-scope set",
    quote:
      "Every out-of-scope question in the test set abstained cleanly and offered the team handoff form instead of fabricating steps.",
    story: "/dashboard",
    metrics: [
      { label: "Abstention rate", value: "100%" },
      { label: "Guessed answers", value: "0" },
    ],
  },
  {
    heading: "Run the entire stack\nwithout API keys",
    summary:
      "No third-party vector database or paid inference key is required to run Answerbase locally or on a single server.",
    name: "SQLite + BM25",
    badge: "$0 API",
    description:
      "Prisma and SQLite store articles, query events, citations, and handoff tickets with automatic boot initialization.",
    author: "Local runtime, Zero external calls",
    quote:
      "Clone, boot, and query in milliseconds. Add OPENAI_API_KEY later only if you want conversational phrasing on top of retrieved passages.",
    story: "/dashboard",
    metrics: [
      { label: "Required keys", value: "0" },
      { label: "Fallback", value: "Extractive" },
    ],
  },
  {
    heading: "Turn doc gaps into\nresolved tickets",
    summary:
      "Uncovered visitor questions land in your workspace inbox with context already attached, ready for a human reply.",
    name: "Workspace Inbox",
    badge: "INBOX",
    description:
      "Filter by open, replied, or closed tickets, inspect match scores, and record replies in one three-pane view.",
    author: "Support triage, Context attached",
    quote:
      "Visitors don't hit a dead end when an article is missing. One click sends their question straight to the team inbox.",
    story: "/dashboard/inbox",
    metrics: [
      { label: "Ticket states", value: "3" },
      { label: "Isolation", value: "Scoped" },
    ],
  },
  {
    heading: "See which articles\nactually pull weight",
    summary:
      "Analytics read directly from stored QueryEvent and QueryCitation tables so you always know what customers ask most.",
    name: "Coverage Audit",
    badge: "LIVE SQL",
    description:
      "Surface top asked categories alongside published articles that have never been cited once.",
    author: "Live event queries, No static counters",
    quote:
      "Every search on the public help centre updates answered rate, handoff rate, top topics, and uncited articles immediately.",
    story: "/dashboard/analytics",
    metrics: [
      { label: "Event tables", value: "3" },
      { label: "Fake counters", value: "0" },
    ],
  },
];

const demoResources = [
  {
    href: "/dashboard",
    plate: "KNOWLEDGE BASE",
    title: "Manage published articles and private drafts",
    authors: "Dashboard · /dashboard",
  },
  {
    href: "/dashboard/inbox",
    plate: "HANDOFF INBOX",
    title: "Reply to handed-off visitor tickets with context",
    authors: "Dashboard · /dashboard/inbox",
  },
  {
    href: "/dashboard/analytics",
    plate: "QUERY ANALYTICS",
    title: "Inspect answered rates, topics, and uncited docs",
    authors: "Dashboard · /dashboard/analytics",
  },
];

function Arrow({ active = false }) {
  return (
    <svg aria-hidden="true" width="13" height="14" viewBox="0 0 13 14">
      <g className={active ? "arrow-group square" : "arrow-group"}>
        <path
          d={
            active
              ? "M3.536 3.536L3.536 10.607L10.607 3.536Z"
              : "M10 7L5 2L5 7Z"
          }
        />
        <path
          d={
            active
              ? "M10.607 10.607L10.607 3.536L3.536 10.607Z"
              : "M10 7L5 7L5 12Z"
          }
        />
      </g>
    </svg>
  );
}

function Eyebrow({ children, primary = false }) {
  return (
    <div className={"eyebrow " + (primary ? "primary" : "")}>
      <svg width="7" height="7" viewBox="0 0 7 7" aria-hidden="true">
        <path d="M0 0H1.5V1.5H0ZM5.5 0H7V1.5H5.5ZM0 5.5H1.5V7H0ZM5.5 5.5H7V7H5.5Z" />
      </svg>
      {children}
    </div>
  );
}

export default function App() {
  const [selected, setSelected] = useState(0);
  const refs = useRef([]);
  const p = outcomesData[selected];

  function key(e) {
    let n = selected;
    if (["ArrowDown", "ArrowRight"].includes(e.key)) n = (n + 1) % 5;
    else if (["ArrowUp", "ArrowLeft"].includes(e.key)) n = (n + 4) % 5;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = 4;
    else return;
    e.preventDefault();
    setSelected(n);
    refs.current[n]?.focus();
  }

  return (
    <section id="outcomes-section" className="outcomes">
      <h2>{p.heading}</h2>
      <p className="summary">{p.summary}</p>
      <aside className="rail">
        <Eyebrow primary>Outcomes</Eyebrow>
        <div
          role="tablist"
          aria-label="Outcomes"
          className="tabs"
          onKeyDown={key}
        >
          {tabs.map((t, i) => (
            <button
              key={t}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={"outcome-tab-" + i}
              aria-controls={"outcome-panel-" + i}
              aria-selected={selected === i}
              tabIndex={selected === i ? 0 : -1}
              className={selected === i ? "tab active" : "tab"}
              onClick={() => setSelected(i)}
            >
              <span>{t}</span>
              <span className="tab-arrow">
                <Arrow active={selected === i} />
              </span>
            </button>
          ))}
        </div>
      </aside>
      <div className="content">
        <div
          className="panel"
          key={selected}
          role="tabpanel"
          id={"outcome-panel-" + selected}
          aria-labelledby={"outcome-tab-" + selected}
        >
          <div className="intro">
            <div className="intro-header">
              <h3>{p.name}</h3>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <rect x="6.17773" y="6.53711" width="4.35002" height="4.35002" />
              </svg>
            </div>
            <div className="customer-badge">{p.badge}</div>
            <p className="description">{p.description}</p>
          </div>
          <figure className="quote linked">
            <figcaption>
              <span className="author">
                {p.author.split(",")[0]},{" "}
                <span>{p.author.split(",").slice(1).join(",").trim()}</span>
              </span>
              <Link className="story" href={p.story}>
                Try it{" "}
                <span>
                  live
                  <Arrow />
                </span>
              </Link>
            </figcaption>
            <div className="quote-inner">
              <blockquote>{p.quote}</blockquote>
              <div className="bottom">
                <dl className="metrics">
                  {p.metrics.map((m) => (
                    <div key={m.label}>
                      <dt>{m.label}</dt>
                      <dd>{m.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </figure>
          <div className="resources">
            <Eyebrow>Explore the working demo</Eyebrow>
            <ul>
              {demoResources.map((r) => (
                <li key={r.href}>
                  <Link href={r.href} className="resource">
                    <span className="media">
                      <span className="resource-plate">{r.plate}</span>
                    </span>
                    <span className="resource-body">
                      <span className="resource-title">{r.title}</span>
                      <span className="resource-authors">{r.authors}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
