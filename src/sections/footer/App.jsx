"use client";

import Link from "next/link";

const products = [
  ["Knowledge Base", "/dashboard"],
  ["BM25 Search", "#platform-section"],
  ["Citations", "#outcomes-section"],
  ["Handoff Inbox", "/dashboard/inbox"],
  ["Query Analytics", "/dashboard/analytics"],
];

const resources = [
  ["Overview", "#overview-section"],
  ["Settings & Profile", "/dashboard/settings"],
  ["Outcomes", "#outcomes-section"],
  ["Scale Metrics", "#deploy-section"],
];

const account = [
  ["Sign In", "/login"],
  ["Create Workspace", "/signup"],
  ["Dashboard", "/dashboard"],
];

const architecture = [
  ["Okapi BM25 Local", "#outcomes-section"],
  ["SQLite + Prisma", "#deploy-section"],
  ["Swappable pgvector", "#outcomes-section"],
];

function Column({ title, items }) {
  return (
    <div className="stack">
      <div className="column">
        <h2>{title}</h2>
        <ul className="links">
          {items.map(([label, path]) => (
            <li key={label}>
              {path.startsWith("#") ? (
                <a href={path}>{label}</a>
              ) : (
                <Link href={path}>{label}</Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <footer id="footer">
      <div className="inner">
        <nav className="grid" aria-label="Footer">
          <div className="group">
            <Column title="Platform" items={products} />
            <Column title="Live Demo" items={resources} />
          </div>
          <div className="group">
            <Column title="Account" items={account} />
            <Column title="Architecture" items={architecture} />
          </div>
        </nav>

        <div className="bottom">
          <div className="logo">
            <div className="status">
              <Link className="status-link" href="/dashboard">
                <span className="status-dot" aria-hidden="true" />
                Local BM25 engine active
              </Link>
              <ul className="socials">
                <li>
                  <Link href="/dashboard">Dashboard</Link>
                </li>
                <li>
                  <Link href="/login">Sign in</Link>
                </li>
                <li>
                  <Link href="/signup">Sign up</Link>
                </li>
              </ul>
            </div>
            <div className="wordmark-wrap">
              <p className="wordmark-text" aria-hidden="true">
                answerbase
              </p>
            </div>
          </div>

          <div className="info">
            <p>Help centres quoted straight from your docs</p>
            <p>© 2026 Answerbase</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
