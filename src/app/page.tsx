import Link from "next/link";
import { ArrowUpRight, BarChart3, ShieldCheck, Sparkles } from "lucide-react";

export default function Home() {
  return (
    <main className="landing">
      <nav className="landing-nav">
        <Link className="brand" href="/">
          ◈{" "}
          <span>
            NEXUS<span className="brand-fx">FX</span>
          </span>
        </Link>
        <div>
          <Link href="/login">Sign in</Link>
          <Link className="button button-primary" href="/dashboard">
            Open dashboard <ArrowUpRight size={15} />
          </Link>
        </div>
      </nav>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="live-dot" /> MARKET INTELLIGENCE, WITH CLARITY
          </p>
          <h1>
            Trade the plan.
            <br />
            <em>Understand the market.</em>
          </h1>
          <p className="hero-lead">
            A calmer workspace for forex analysis, risk planning, and evidence
            led decisions.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/dashboard">
              Explore workspace <ArrowUpRight size={16} />
            </Link>
            <Link className="text-link" href="/market">
              Explore markets
            </Link>
          </div>
          <div className="hero-foot">
            <ShieldCheck size={16} /> Analysis and paper trading only <span />{" "}
            No real money execution
          </div>
        </div>
        <div className="hero-card">
          <div className="hc-top">
            <div>
              <span className="overline">MARKET SNAPSHOT</span>
              <h3>EUR / USD</h3>
            </div>
            <span className="badge neutral">DEMO DATA</span>
          </div>
          <div className="hc-price">
            —<small> awaiting provider</small>
          </div>
          <div className="chart-placeholder">
            <svg
              viewBox="0 0 450 175"
              role="img"
              aria-label="Illustrative chart, not live market data"
            >
              <defs>
                <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#24c89a" stopOpacity=".2" />
                  <stop offset="1" stopColor="#24c89a" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0 139 C25 127 33 147 57 116 S92 128 116 100 153 118 180 83 219 105 241 66 277 83 302 57 336 79 364 38 395 56 450 15 L450 175H0Z"
                fill="url(#fade)"
              />
              <path
                d="M0 139 C25 127 33 147 57 116 S92 128 116 100 153 118 180 83 219 105 241 66 277 83 302 57 336 79 364 38 395 56 450 15"
                fill="none"
                stroke="#35c8a0"
                strokeWidth="2"
              />
            </svg>
            <span>ILLUSTRATIVE VIEW · NOT LIVE DATA</span>
          </div>
          <div className="hc-foot">
            <div>
              <span>Market status</span>
              <b>
                <i className="status-dot" /> Provider not connected
              </b>
            </div>
            <div>
              <span>Last update</span>
              <b>Unavailable</b>
            </div>
          </div>
        </div>
      </section>
      <section className="landing-strip">
        <div>
          <BarChart3 />
          <b>See the context</b>
          <span>Charts, indicators, and market structure in one view.</span>
        </div>
        <div>
          <ShieldCheck />
          <b>Plan your risk</b>
          <span>Size positions around your limits before a trade.</span>
        </div>
        <div>
          <Sparkles />
          <b>Stay evidence led</b>
          <span>Transparent signals with explanations and invalidation.</span>
        </div>
      </section>
      <footer>
        Nexus FX Intelligence{" "}
        <span>Market analysis and paper trading · Not investment advice</span>
      </footer>
    </main>
  );
}
