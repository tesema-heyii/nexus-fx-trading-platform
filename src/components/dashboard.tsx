"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  CandlestickSeries,
  createChart,
  HistogramSeries,
  LineSeries,
  type CandlestickData,
  type HistogramData,
  type Time,
} from "lightweight-charts";
import {
  Activity,
  ArrowUpRight,
  Bell,
  Bot,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Command,
  Compass,
  Gauge,
  LayoutDashboard,
  Menu,
  MoreHorizontal,
  Search,
  Settings,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from "lucide-react";

const nav = [
  {
    title: "WORKSPACE",
    items: [
      ["Overview", "/dashboard", LayoutDashboard],
      ["Market overview", "/market", Compass],
      ["Currency pairs", "/pairs", Activity],
      ["Watchlist", "/watchlist", Star],
    ],
  },
  {
    title: "INTELLIGENCE",
    items: [
      ["Trading signals", "/signals", Sparkles],
      ["Technical analysis", "/analysis", SlidersHorizontal],
      ["Economic calendar", "/calendar", CalendarDays],
      ["AI assistant", "/assistant", Bot],
    ],
  },
  {
    title: "TOOLS",
    items: [
      ["Risk calculator", "/risk", Gauge],
      ["Backtesting", "/backtesting", Activity],
      ["Strategies", "/strategies", Command],
      ["Trading journal", "/journal", LayoutDashboard],
      ["Performance", "/performance", Activity],
    ],
  },
  {
    title: "ACCOUNT",
    items: [
      ["Notifications", "/notifications", Bell],
      ["Settings", "/settings", Settings],
      ["Admin", "/admin", Shield],
    ],
  },
] as const;
const pairs = [
  ["EUR/USD", "Euro / US Dollar", "—", "Provider unavailable"],
  ["GBP/USD", "British Pound / US Dollar", "—", "Provider unavailable"],
  ["USD/JPY", "US Dollar / Japanese Yen", "—", "Provider unavailable"],
  ["AUD/USD", "Australian Dollar / US Dollar", "—", "Provider unavailable"],
  ["USD/CHF", "US Dollar / Swiss Franc", "—", "Provider unavailable"],
];
const titleOf = (key: string) =>
  (
    ({
      dashboard: "Overview",
      market: "Market overview",
      pairs: "Currency pairs",
      watchlist: "Watchlist",
      signals: "Trading signals",
      analysis: "Technical analysis",
      calendar: "Economic calendar",
      risk: "Risk calculator",
      backtesting: "Backtesting",
      strategies: "Strategy management",
      journal: "Trading journal",
      performance: "Performance analytics",
      assistant: "AI assistant",
      notifications: "Notifications",
      settings: "Settings",
      admin: "Admin dashboard",
    }) as Record<string, string>
  )[key] ?? "Overview";

export type TradingCandle = CandlestickData<Time>;
type TradingChartProps = {
  timeframe: string;
  setTimeframe: (v: string) => void;
  data?: TradingCandle[];
  volume?: HistogramData<Time>[];
  ema20?: { time: Time; value: number }[];
  ema50?: { time: Time; value: number }[];
  loading?: boolean;
  error?: string;
};
export function TradingChart({
  timeframe,
  setTimeframe,
  data,
  volume,
  ema20,
  ema50,
  loading = false,
  error,
}: TradingChartProps) {
  const host = useRef<HTMLDivElement>(null);
  const [renderError, setRenderError] = useState("");
  useEffect(() => {
    const el = host.current;
    if (!el || !data?.length) return;
    let chart: ReturnType<typeof createChart> | undefined;
    try {
      chart = createChart(el, {
        autoSize: true,
        layout: {
          background: { color: "#0b141f" },
          textColor: "#718093",
          fontSize: 9,
        },
        grid: {
          vertLines: { color: "#1c2935" },
          horzLines: { color: "#26313e" },
        },
        rightPriceScale: { borderColor: "#26313e" },
        timeScale: { borderColor: "#26313e", timeVisible: true },
        crosshair: {
          vertLine: { color: "#4b5a69" },
          horzLine: { color: "#4b5a69" },
        },
      });
      const series = chart.addSeries(CandlestickSeries, {
        upColor: "#42c7a2",
        downColor: "#e5787a",
        borderUpColor: "#42c7a2",
        borderDownColor: "#e5787a",
        wickUpColor: "#42c7a2",
        wickDownColor: "#e5787a",
      });
      series.setData(data);
      if (ema20?.length)
        chart
          .addSeries(LineSeries, { color: "#42c7a2", lineWidth: 1 })
          .setData(ema20);
      if (ema50?.length)
        chart
          .addSeries(LineSeries, { color: "#dfb964", lineWidth: 1 })
          .setData(ema50);
      if (volume?.length) {
        const hist = chart.addSeries(HistogramSeries, {
          priceFormat: { type: "volume" },
          priceScaleId: "",
        });
        hist
          .priceScale()
          .applyOptions({ scaleMargins: { top: 0.78, bottom: 0 } });
        hist.setData(volume);
      }
      chart.timeScale().fitContent();
      queueMicrotask(() => setRenderError(""));
      return () => chart?.remove();
    } catch {
      queueMicrotask(() =>
        setRenderError("Chart could not render the supplied market data."),
      );
      chart?.remove();
    }
  }, [data, volume, ema20, ema50]);
  const state = loading
    ? "loading"
    : error || renderError
      ? "error"
      : !data?.length
        ? "empty"
        : "chart";
  return (
    <section className="panel chart-panel">
      <div className="panel-head">
        <div>
          <div className="panel-title">
            EUR / USD <ChevronDown size={14} />
            <span className="muted-label">
              · {data?.length ? "Provider data" : "Provider unavailable"}
            </span>
          </div>
          <p className="subtle">
            {data?.length
              ? "OHLC price history"
              : "Price history is unavailable until a market data provider is connected."}
          </p>
        </div>
        <div className="chart-controls">
          {["1H", "4H", "1D", "1W", "1M"].map((t) => (
            <button
              key={t}
              aria-pressed={timeframe === t}
              className={`time-button ${timeframe === t ? "selected" : ""}`}
              onClick={() => setTimeframe(t)}
            >
              {t}
            </button>
          ))}
          <button
            className="icon-button"
            aria-label="Expand chart"
            onClick={() =>
              void host.current?.requestFullscreen().catch(() => {})
            }
          >
            <MoreHorizontal size={18} />
          </button>
        </div>
      </div>
      <div
        className={`chart-frame ${state === "chart" ? "chart-has-data" : ""}`}
      >
        <div
          ref={host}
          className="trading-chart-host"
          aria-label="EUR USD candlestick chart"
          role="img"
        />
        {state !== "chart" && (
          <>
            <div className="chart-grid" />
            <div className="demo-watermark">NO MARKET DATA</div>
            <div className="chart-empty">
              <span className="chart-icon">
                <Activity size={19} />
              </span>
              <b>
                {state === "loading"
                  ? "Loading chart data"
                  : state === "error"
                    ? "Chart unavailable"
                    : "Chart data unavailable"}
              </b>
              <span>
                {state === "loading"
                  ? "Loading validated OHLC candles…"
                  : state === "error"
                    ? error || renderError
                    : "Connect a market data provider to view OHLC candles."}
              </span>
              {state === "empty" && (
                <small>
                  Selected timeframe: {timeframe} · no sample prices shown
                </small>
              )}
            </div>
            <div className="chart-labels">
              <span>OHLC · unavailable</span>
              <span>Volume · unavailable</span>
            </div>
          </>
        )}
      </div>
      <div className="chart-legend">
        <span>
          <i className="legend-line teal" /> EMA 20{" "}
          <small>{ema20?.length ? "· overlay" : "Unavailable"}</small>
        </span>
        <span>
          <i className="legend-line gold" /> EMA 50{" "}
          <small>{ema50?.length ? "· overlay" : "Unavailable"}</small>
        </span>
        <span className="chart-disclaimer">
          {data?.length ? "Provider data" : "Market prices are not connected"}
        </span>
      </div>
    </section>
  );
}

function AppTable({ page }: { page: string }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  if (page === "risk") return <RiskTool />;
  const signalPage = page === "signals";
  const rows = signalPage
    ? [
        ["EUR/USD", "DATA UNAVAILABLE", "No provider data", "—"],
        ["GBP/USD", "DATA UNAVAILABLE", "No provider data", "—"],
        ["USD/JPY", "DATA UNAVAILABLE", "No provider data", "—"],
      ]
    : pairs.map((p) => [p[0], p[1], p[2], p[3]]);
  const filtered = rows.filter((r) =>
    r[0].toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <section className="panel table-panel">
      <div className="panel-head">
        <div>
          <h3>
            {signalPage
              ? "Latest signal analysis"
              : page === "watchlist"
                ? "Your watchlist"
                : "Major currency pairs"}
          </h3>
          <p className="subtle">
            {signalPage
              ? "Signals are unavailable until validated market data is available."
              : "Provider connection required for live prices and movement."}
          </p>
        </div>
        <button
          className="outline-button"
          onClick={() => setFilter(filter === "All" ? "Favorites" : "All")}
        >
          <SlidersHorizontal size={14} />
          {filter}
        </button>
      </div>
      <div className="table-tools">
        <label className="search-field">
          <Search size={15} />
          <input
            placeholder="Search pairs"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <span className="table-note">
          <i className="status-dot gray" /> DATA UNAVAILABLE
        </span>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {[
                "PAIR",
                "DESCRIPTION",
                "PRICE",
                "MARKET DATA",
                "SIGNAL",
                "",
              ].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={r[0]}>
                <td>
                  <b>{r[0]}</b>
                </td>
                <td>{signalPage ? "Signal status" : r[1]}</td>
                <td className="price-cell">—</td>
                <td>
                  <span className="pill">Unavailable</span>
                </td>
                <td>
                  <span className="pill">
                    {signalPage ? "Data unavailable" : "—"}
                  </span>
                </td>
                <td>
                  <Link
                    className="row-link"
                    href={signalPage ? `/signals/${i + 1}` : "/analysis"}
                  >
                    View <ArrowUpRight size={13} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="table-foot">
        Showing {filtered.length} of {rows.length} pairs{" "}
        <span>Data source: not connected</span>
      </div>
    </section>
  );
}
function RiskTool() {
  const [balance, setBalance] = useState("10000");
  const [risk, setRisk] = useState("1");
  const [stop, setStop] = useState("25");
  const amount = ((Number(balance) || 0) * (Number(risk) || 0)) / 100;
  return (
    <section className="panel risk-tool">
      <div className="panel-head">
        <div>
          <h3>Position sizing</h3>
          <p className="subtle">
            Estimate risk amount from your account and stop distance.
          </p>
        </div>
        <span className="badge neutral">ESTIMATE ONLY</span>
      </div>
      <div className="form-grid">
        <label>
          Account balance <span>USD</span>
          <input
            inputMode="decimal"
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
          />
        </label>
        <label>
          Risk per trade <span>%</span>
          <input
            inputMode="decimal"
            value={risk}
            onChange={(e) => setRisk(e.target.value)}
          />
        </label>
        <label>
          Stop distance <span>pips</span>
          <input
            inputMode="decimal"
            value={stop}
            onChange={(e) => setStop(e.target.value)}
          />
        </label>
        <label>
          Currency pair
          <select>
            <option>EUR/USD</option>
            <option>GBP/USD</option>
            <option>USD/JPY</option>
          </select>
        </label>
      </div>
      <div className="risk-result">
        <div>
          <span>MAXIMUM RISK AMOUNT</span>
          <b>
            ${amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </b>
        </div>
        <div>
          <span>POSITION SIZE</span>
          <b>Unavailable</b>
        </div>
      </div>
      <p className="subtle">
        Pip value depends on pair and account currency. Connect a validated
        pricing source for position size estimates.
      </p>
    </section>
  );
}

export function Dashboard({
  section = "dashboard",
  slug,
}: {
  section?: string;
  slug?: string;
}) {
  const router = useRouter();
  const [mobile, setMobile] = useState(false);
  const [timeframe, setTimeframe] = useState("1D");
  const [period, setPeriod] = useState("1M");
  const [toast, setToast] = useState("");
  const page = section === "signals" && slug ? "signal-detail" : section;
  const title = page === "signal-detail" ? `Signal ${slug}` : titleOf(page);
  const isOverview = page === "dashboard";
  const action = (text: string) => {
    setToast(text);
    setTimeout(() => setToast(""), 2600);
  };
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobile ? "mobile-open" : ""}`}>
        <div className="side-head">
          <Link className="brand" href="/dashboard">
            <span className="brand-mark">◈</span>
            <span>
              NEXUS<span className="brand-fx">FX</span>
            </span>
          </Link>
          <button
            className="mobile-close"
            onClick={() => setMobile(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>
        <div className="workspace-switch">
          <div className="workspace-avatar">N</div>
          <span>
            <b>Nexus workspace</b>
            <small>Personal account</small>
          </span>
          <ChevronDown size={14} />
        </div>
        <nav aria-label="Main navigation">
          {nav.map((group) => (
            <div className="nav-group" key={group.title}>
              <p>{group.title}</p>
              {group.items.map(([label, path, Icon]) => (
                <Link
                  onClick={() => setMobile(false)}
                  key={path}
                  href={path}
                  className={
                    path === "/" + section ||
                    (path === "/signals" && page === "signal-detail")
                      ? "nav-item active"
                      : "nav-item"
                  }
                >
                  <Icon size={16} />
                  <span>{label}</span>
                  {label === "Notifications" && <i className="nav-count">2</i>}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="connect-card">
            <span className="connection-dot" />
            <div>
              <b>Data provider</b>
              <small>Not connected</small>
            </div>
            <button
              aria-label="Provider details"
              onClick={() => action("No data provider configured")}
            >
              <ArrowUpRight size={14} />
            </button>
          </div>
          <button
            className="profile-row"
            onClick={() => router.push("/settings")}
          >
            <div className="profile-avatar">U</div>
            <span>
              <b>Signed in</b>
              <small>Personal workspace</small>
            </span>
            <MoreHorizontal size={17} />
          </button>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobile(true)}
            aria-label="Open navigation"
          >
            <Menu size={19} />
          </button>
          <div className="breadcrumb">
            <span>Workspace</span>
            <ChevronRight size={13} />
            <b>{title}</b>
          </div>
          <div className="top-actions">
            <span className="market-status">
              <i className="status-dot gray" /> Provider disconnected
            </span>
            <button
              className="top-icon"
              aria-label="Search"
              onClick={() => action("Search is available in the pair table")}
            >
              <Search size={17} />
            </button>
            <Link
              className="top-icon notification-icon"
              href="/notifications"
              aria-label="Notifications"
            >
              <Bell size={17} />
              <i />
            </Link>
            <div className="top-user" aria-label="Signed in">
              U
            </div>
          </div>
        </header>
        <main className="content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">
                {isOverview
                  ? "MONDAY, 22 DECEMBER 2026"
                  : "NEXUS FX · WORKSPACE"}
              </p>
              <h1>{title}</h1>
              <p className="page-intro">
                {isOverview
                  ? "Your market workspace at a glance. Provider data is currently unavailable."
                  : page === "signal-detail"
                    ? "Rule based signal context and risk information."
                    : `Explore ${title.toLowerCase()} with transparent data status and analysis.`}
              </p>
            </div>
            <div className="heading-actions">
              <button
                className="outline-button"
                onClick={() => action("Market data provider is not configured")}
              >
                <i className="status-dot gray" /> Data status
              </button>
              <button
                className="primary-button"
                onClick={() =>
                  action("Provider connection is not configured yet")
                }
              >
                <span className="connection-dot" /> Connect data
              </button>
            </div>
          </div>
          {isOverview ? (
            <>
              <div className="metrics-grid">
                {[
                  [
                    "MARKET STATUS",
                    "Unavailable",
                    "Provider disconnected",
                    "dot",
                  ],
                  [
                    "SELECTED PAIRS",
                    "05",
                    "No fresh quotes available",
                    "chart",
                  ],
                  ["LATEST SIGNALS", "—", "No validated signals", "spark"],
                  ["ACCOUNT RISK", "1.0%", "Personal risk preference", "risk"],
                ].map(([a, b, c, d]) => (
                  <article className="metric-card" key={a}>
                    <div className="metric-label">
                      {a}
                      <button
                        aria-label={`${a} info`}
                        onClick={() => action(c)}
                      >
                        <CircleHelp size={14} />
                      </button>
                    </div>
                    <b className="metric-value">
                      {d === "dot" ? (
                        <span className="unavailable">
                          <i /> {b}
                        </span>
                      ) : (
                        b
                      )}
                    </b>
                    <span className="metric-caption">{c}</span>
                    <span className={`metric-decoration ${d}`}>
                      {d === "chart" ? (
                        <Activity size={24} />
                      ) : d === "spark" ? (
                        <Sparkles size={22} />
                      ) : d === "risk" ? (
                        <Shield size={22} />
                      ) : null}
                    </span>
                  </article>
                ))}
              </div>
              <div className="dashboard-grid">
                <div className="dashboard-main">
                  <TradingChart
                    timeframe={timeframe}
                    setTimeframe={setTimeframe}
                  />
                  <AppTable page="dashboard" />
                </div>
                <aside className="dashboard-rail">
                  <section className="panel watch-panel">
                    <div className="panel-head">
                      <div>
                        <h3>Watchlist</h3>
                        <p className="subtle">Major pairs · no live quotes</p>
                      </div>
                      <Link
                        className="icon-button"
                        href="/watchlist"
                        aria-label="Open watchlist"
                      >
                        <ArrowUpRight size={16} />
                      </Link>
                    </div>
                    {pairs.slice(0, 4).map((p) => (
                      <Link className="watch-item" key={p[0]} href="/analysis">
                        <span className="pair-symbol">
                          {p[0].slice(0, 3)}
                          <small>{p[0].slice(4)}</small>
                        </span>
                        <span className="watch-name">{p[1]}</span>
                        <b>—</b>
                        <span className="watch-na">Unavailable</span>
                      </Link>
                    ))}
                    <Link className="view-all" href="/watchlist">
                      Open watchlist <ArrowUpRight size={13} />
                    </Link>
                  </section>
                  <section className="panel signal-panel">
                    <div className="panel-head">
                      <div>
                        <h3>Signal feed</h3>
                        <p className="subtle">Rule engine status</p>
                      </div>
                      <Link
                        className="icon-button"
                        href="/signals"
                        aria-label="Open signals"
                      >
                        <ArrowUpRight size={16} />
                      </Link>
                    </div>
                    <div className="empty-signal">
                      <span>
                        <Sparkles size={16} />
                      </span>
                      <b>No active signals</b>
                      <p>
                        Signal analysis needs validated market data before it
                        can produce an outcome.
                      </p>
                      <Link href="/signals">
                        Review signal status <ArrowUpRight size={13} />
                      </Link>
                    </div>
                  </section>
                  <section className="panel performance-panel">
                    <div className="panel-head">
                      <div>
                        <h3>Performance</h3>
                        <p className="subtle">Paper trading analytics</p>
                      </div>
                      <button
                        className="period-select"
                        onClick={() => setPeriod(period === "1M" ? "3M" : "1M")}
                      >
                        {period}
                        <ChevronDown size={13} />
                      </button>
                    </div>
                    <div className="performance-empty">
                      <div className="perf-line">
                        <span />
                        <span />
                        <span />
                        <span />
                        <span />
                        <span />
                      </div>
                      <b>No journal activity yet</b>
                      <p>Record paper trades to see performance here.</p>
                      <Link href="/journal">
                        Open journal <ArrowUpRight size={13} />
                      </Link>
                    </div>
                    <div className="perf-footer">
                      <span>
                        Win rate <b>—</b>
                      </span>
                      <span>
                        Net P&amp;L <b>—</b>
                      </span>
                      <span>
                        Trades <b>0</b>
                      </span>
                    </div>
                  </section>
                </aside>
              </div>
            </>
          ) : (
            <div className="single-page">
              {page === "signal-detail" ? (
                <>
                  <section className="panel detail-panel">
                    <div className="detail-status">
                      <span className="pill">DATA UNAVAILABLE</span>
                      <span>Signal ID · {slug}</span>
                    </div>
                    <h2>Signal analysis unavailable</h2>
                    <p>
                      There is no validated market feed to evaluate this pair.
                      Nexus FX does not generate signal direction from sample
                      data.
                    </p>
                    <div className="detail-facts">
                      <div>
                        <span>Direction</span>
                        <b>DATA UNAVAILABLE</b>
                      </div>
                      <div>
                        <span>Confidence</span>
                        <b>Not calculated</b>
                      </div>
                      <div>
                        <span>Risk / reward</span>
                        <b>Not calculated</b>
                      </div>
                      <div>
                        <span>Invalidation</span>
                        <b>Not available</b>
                      </div>
                    </div>
                  </section>
                  <TradingChart
                    timeframe={timeframe}
                    setTimeframe={setTimeframe}
                  />
                </>
              ) : page === "analysis" ? (
                <TradingChart
                  timeframe={timeframe}
                  setTimeframe={setTimeframe}
                />
              ) : page === "assistant" ? (
                <section className="panel ai-panel">
                  <div className="ai-title">
                    <span>
                      <Bot size={19} />
                    </span>
                    <div>
                      <h3>Nexus assistant</h3>
                      <small>
                        <i className="status-dot gray" /> Market context
                        unavailable
                      </small>
                    </div>
                  </div>
                  <div className="ai-empty">
                    <Sparkles size={20} />
                    <b>
                      Ask about market structure, risk, or your trading plan.
                    </b>
                    <p>
                      Assistant answers are grounded in available platform data.
                      No live market data is connected right now.
                    </p>
                  </div>
                  <ChatBox action={action} />
                </section>
              ) : page === "calendar" ? (
                <CalendarPanel />
              ) : page === "risk" ? (
                <AppTable page="risk" />
              ) : page === "admin" ? (
                <AdminPanel />
              ) : [
                  "backtesting",
                  "strategies",
                  "journal",
                  "performance",
                  "notifications",
                  "settings",
                ].includes(page) ? (
                <FeaturePanel page={page} action={action} />
              ) : (
                <AppTable page={page} />
              )}
            </div>
          )}
        </main>
      </div>
      {mobile && (
        <button
          className="mobile-scrim"
          onClick={() => setMobile(false)}
          aria-label="Close navigation"
        />
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
function ChatBox({ action }: { action: (v: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <form
      className="chat-form"
      onSubmit={(e) => {
        e.preventDefault();
        action(
          "Assistant response unavailable: market context is not connected",
        );
        setValue("");
      }}
    >
      <input
        aria-label="Message assistant"
        placeholder="Ask a question…"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <button className="primary-button" disabled={!value.trim()}>
        Send <ArrowUpRight size={14} />
      </button>
    </form>
  );
}
function CalendarPanel() {
  const [range, setRange] = useState("This week");
  return (
    <section className="panel table-panel">
      <div className="panel-head">
        <div>
          <h3>Upcoming economic events</h3>
          <p className="subtle">
            Calendar feed unavailable · no events displayed
          </p>
        </div>
        <button
          className="outline-button"
          onClick={() =>
            setRange(range === "This week" ? "Next week" : "This week")
          }
          aria-label={`Calendar range: ${range}. Activate to change.`}
        >
          <CalendarDays size={14} />
          {range}
        </button>
      </div>
      <div className="calendar-empty">
        <CalendarDays size={21} />
        <b>Calendar data unavailable</b>
        <span>
          Connect an economic calendar provider to view scheduled events.
        </span>
      </div>
    </section>
  );
}
function AdminPanel() {
  return (
    <div className="admin-grid">
      {[
        [
          "System health",
          "Unconfigured",
          "Provider and runtime metrics unavailable",
        ],
        ["Data providers", "0 connected", "No market adapters configured"],
        ["Audit events", "Unavailable", "No admin service connected"],
        [
          "Active sessions",
          "Unavailable",
          "Authentication service not configured",
        ],
      ].map((x) => (
        <section className="panel admin-card" key={x[0]}>
          <span>{x[0]}</span>
          <b>{x[1]}</b>
          <small>{x[2]}</small>
        </section>
      ))}
    </div>
  );
}

function FeaturePanel({
  page,
  action,
}: {
  page: string;
  action: (message: string) => void;
}) {
  const [items, setItems] = useState<string[]>([]);
  const [read, setRead] = useState(false);
  const [period, setPeriod] = useState("1M");
  if (page === "backtesting")
    return (
      <section className="panel feature-panel">
        <div className="panel-head">
          <div>
            <h3>Run a strategy backtest</h3>
            <p className="subtle">
              Historical candles are required. No test can run until a validated
              provider is connected.
            </p>
          </div>
          <span className="pill">DATA UNAVAILABLE</span>
        </div>
        <div className="form-grid">
          <label>
            Strategy
            <select>
              <option>Moving average crossover</option>
              <option>Breakout confirmation</option>
              <option>RSI mean reversion</option>
            </select>
          </label>
          <label>
            Currency pair
            <select>
              <option>EUR/USD</option>
              <option>GBP/USD</option>
            </select>
          </label>
          <label>
            Start date
            <input type="date" defaultValue="2025-01-01" />
          </label>
          <label>
            End date
            <input type="date" defaultValue="2025-12-31" />
          </label>
        </div>
        <button
          className="primary-button feature-action"
          onClick={() => action("Backtest needs historical market data first")}
        >
          Run backtest <ArrowUpRight size={14} />
        </button>
      </section>
    );
  if (page === "strategies")
    return (
      <section className="panel table-panel">
        <div className="panel-head">
          <div>
            <h3>Strategy library</h3>
            <p className="subtle">
              Versioned analysis rules · no strategy executes trades.
            </p>
          </div>
          <button
            className="outline-button"
            onClick={() =>
              setItems([...items, `Custom strategy ${items.length + 1}`])
            }
          >
            ＋ New strategy
          </button>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>STRATEGY</th>
                <th>VERSION</th>
                <th>MARKET</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Moving average crossover", "1.0.0", "All major pairs"],
                ["Breakout confirmation", "1.0.0", "All major pairs"],
                ["RSI mean reversion", "1.0.0", "All major pairs"],
                ...items.map((v) => [v, "Draft", "Not configured"]),
              ].map((row, i) => (
                <tr key={row[0]}>
                  <td>
                    <b>{row[0]}</b>
                  </td>
                  <td>{row[1]}</td>
                  <td>{row[2]}</td>
                  <td>
                    <span className="pill">
                      {i < 3 ? "Needs market data" : "Draft"}
                    </span>
                  </td>
                  <td>
                    <button
                      className="row-action"
                      onClick={() =>
                        action(`${row[0]} details are not configured`)
                      }
                    >
                      Details <ArrowUpRight size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  if (page === "journal")
    return (
      <section className="panel table-panel">
        <div className="panel-head">
          <div>
            <h3>Paper trading journal</h3>
            <p className="subtle">
              Record simulated trades for reflection. This does not place
              orders.
            </p>
          </div>
          <button
            className="outline-button"
            onClick={() =>
              setItems([...items, `Paper entry ${items.length + 1}`])
            }
          >
            ＋ Add journal entry
          </button>
        </div>
        {items.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>ENTRY</th>
                  <th>TYPE</th>
                  <th>PAIR</th>
                  <th>NOTE</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, i) => (
                  <tr key={item}>
                    <td>
                      <b>{item}</b>
                    </td>
                    <td>Paper trade</td>
                    <td>Not specified</td>
                    <td>Draft entry {i + 1}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="calendar-empty">
            <Activity size={20} />
            <b>No journal entries yet</b>
            <span>Add a paper entry to review your decisions over time.</span>
          </div>
        )}
      </section>
    );
  if (page === "performance")
    return (
      <section className="panel performance-view">
        <div className="panel-head">
          <div>
            <h3>Performance analytics</h3>
            <p className="subtle">
              Calculated from your saved paper trade journal.
            </p>
          </div>
          <button
            className="period-select"
            onClick={() =>
              setPeriod(period === "1M" ? "3M" : period === "3M" ? "1Y" : "1M")
            }
          >
            {period}
            <ChevronDown size={13} />
          </button>
        </div>
        <div className="performance-big-empty">
          <Activity size={23} />
          <b>No performance data</b>
          <span>
            Record journal entries to see returns, drawdown, win rate, and trade
            distribution.
          </span>
          <Link href="/journal">
            Open journal <ArrowUpRight size={13} />
          </Link>
        </div>
        <div className="detail-facts">
          <div>
            <span>Win rate</span>
            <b>—</b>
          </div>
          <div>
            <span>Net P&amp;L</span>
            <b>—</b>
          </div>
          <div>
            <span>Max drawdown</span>
            <b>—</b>
          </div>
          <div>
            <span>Paper trades</span>
            <b>{items.length}</b>
          </div>
        </div>
      </section>
    );
  if (page === "notifications")
    return (
      <section className="panel table-panel">
        <div className="panel-head">
          <div>
            <h3>Notifications</h3>
            <p className="subtle">
              Provider and account updates will appear here.
            </p>
          </div>
          <button
            className="outline-button"
            onClick={async () => {
              try {
                const response = await fetch("/api/v1/notifications", {
                  method: "PATCH",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({ read: !read }),
                });
                if (!response.ok) throw new Error("update failed");
                setRead(!read);
              } catch {
                action("Could not update notifications");
              }
            }}
          >
            {read ? "Restore unread" : "Mark all read"}
          </button>
        </div>
        <div className="notification-row">
          <span className="notification-symbol">
            <Bell size={15} />
          </span>
          <span>
            <b>
              {read ? "All caught up" : "Connect your market data provider"}
            </b>
            <small>
              {read
                ? "No unread items"
                : "Market analysis is paused until a provider is configured."}
            </small>
          </span>
          <small>{read ? "Read" : "System"}</small>
        </div>
        <div className="notification-row">
          <span className="notification-symbol">
            <Shield size={15} />
          </span>
          <span>
            <b>Trading is analysis only</b>
            <small>Nexus FX does not execute real money trades.</small>
          </span>
          <small>Product</small>
        </div>
      </section>
    );
  return <SettingsPanel action={action} />;
}
function SettingsPanel({ action }: { action: (message: string) => void }) {
  const router = useRouter();
  const [email, setEmail] = useState(true);
  const [timezone, setTimezone] = useState("UTC");
  return (
    <section className="panel settings-panel">
      <div>
        <h3>Workspace preferences</h3>
        <p className="subtle">Personalize your analysis workspace.</p>
      </div>
      <label className="setting-row">
        <span>
          <b>Email notifications</b>
          <small>
            Local preference preview; delivery settings are not stored.
          </small>
        </span>
        <input
          type="checkbox"
          checked={email}
          onChange={(e) => setEmail(e.target.checked)}
        />
      </label>
      <label className="setting-row">
        <span>
          <b>Time zone</b>
          <small>Used to display calendar and journal timestamps.</small>
        </span>
        <select value={timezone} onChange={(e) => setTimezone(e.target.value)}>
          <option>UTC</option>
          <option>Africa/Addis_Ababa</option>
          <option>America/New_York</option>
          <option>Europe/London</option>
        </select>
      </label>
      <div className="setting-row">
        <span>
          <b>Account security</b>
          <small>Change your password through the recovery flow.</small>
        </span>
        <Link className="outline-button" href="/forgot-password">
          Manage account
        </Link>
      </div>
      <button
        className="primary-button feature-action"
        onClick={async () => {
          try {
            const response = await fetch("/api/v1/settings", {
              method: "PATCH",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ timezone }),
            });
            action(
              response.ok
                ? "Profile preferences saved"
                : "Could not save profile preferences",
            );
          } catch {
            action("Could not save profile preferences");
          }
        }}
      >
        Save preferences
      </button>
      <button
        className="outline-button signout-button"
        onClick={async () => {
          try {
            await fetch("/api/v1/auth/logout", { method: "POST" });
            router.push("/login");
          } catch {
            action("Sign out failed. Please try again.");
          }
        }}
      >
        Sign out
      </button>
    </section>
  );
}
