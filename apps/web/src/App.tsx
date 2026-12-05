import { ArrowUpRight, BookOpen, ChartNoAxesCombined, CircleDollarSign, Search, ShieldCheck, Wallet } from "lucide-react";

const watchlist = [
  { symbol: "SCOM", name: "Safaricom PLC", price: "TEST DATA", change: "—" },
  { symbol: "EQTY", name: "Equity Group Holdings", price: "TEST DATA", change: "—" },
  { symbol: "KCB", name: "KCB Group PLC", price: "TEST DATA", change: "—" },
  { symbol: "EABL", name: "East African Breweries PLC", price: "TEST DATA", change: "—" },
];

export default function App() {
  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">P</span><span>project<span className="brand-light">04</span></span></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          <a className="nav-item active" href="#"><ChartNoAxesCombined size={18} /> Overview</a>
          <a className="nav-item" href="#"><Search size={18} /> Markets</a>
          <a className="nav-item" href="#"><Wallet size={18} /> Portfolio</a>
          <a className="nav-item" href="#"><BookOpen size={18} /> Learn</a>
        </nav>
        <div className="sidebar-bottom"><ShieldCheck size={17} /> Paper trading only</div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div><span className="eyebrow">MONDAY, 07 DECEMBER 2026</span><h1>Your financial workspace</h1></div>
          <button className="avatar" aria-label="Account menu">LM</button>
        </header>

        <section className="welcome-row">
          <div><p className="eyebrow">GOOD TO HAVE YOU HERE</p><h2>Build your investing confidence.</h2><p className="muted">Explore the market, learn the fundamentals and practise with virtual money.</p></div>
          <div className="market-status"><span className="status-dot" /> SIMULATION ENVIRONMENT</div>
        </section>

        <section className="metric-grid">
          <article className="metric-card featured"><div className="metric-label"><Wallet size={16} /> Virtual buying power</div><div className="metric-value">KSh 100,000.00</div><div className="metric-foot">Illustrative starting balance · Not real money</div></article>
          <article className="metric-card"><div className="metric-label"><CircleDollarSign size={16} /> Portfolio value</div><div className="metric-value">KSh 100,000.00</div><div className="metric-foot">No positions yet</div></article>
          <article className="metric-card"><div className="metric-label"><ChartNoAxesCombined size={16} /> Total return</div><div className="metric-value">—</div><div className="metric-foot">Your performance will appear here</div></article>
        </section>

        <section className="content-grid">
          <article className="panel watchlist-panel">
            <div className="panel-heading"><div><h3>Market watch</h3><p className="muted">Explore selected NSE-listed companies</p></div><span className="tag">TEST FIXTURES</span></div>
            <div className="instrument-list">{watchlist.map((item) => <div className="instrument-row" key={item.symbol}><div className="ticker">{item.symbol.slice(0, 1)}</div><div className="instrument-name"><strong>{item.symbol}</strong><span>{item.name}</span></div><div className="instrument-price"><strong>{item.price}</strong><span>{item.change}</span></div><ArrowUpRight size={17} className="row-arrow" /></div>)}</div>
            <p className="data-notice">These are illustrative instrument labels only. No prices are being represented as live or official NSE data.</p>
          </article>

          <article className="panel learning-panel"><div className="learning-icon"><BookOpen size={21} /></div><p className="eyebrow">START HERE</p><h3>Investing is a skill. Learn it.</h3><p className="muted">Understand shares, risk, diversification and how the market works before placing your first practice order.</p><button className="primary-button">Explore learning <ArrowUpRight size={16} /></button></article>
        </section>
        <footer>PROJECT 04 <span>·</span> Built for learning and responsible investing <span className="footer-right">KENYA · NSE FIRST</span></footer>
      </section>
    </main>
  );
}
