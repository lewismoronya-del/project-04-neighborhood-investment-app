import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, BookOpen, ChartNoAxesCombined, CircleDollarSign, LogOut, Search, ShieldCheck, Wallet } from "lucide-react";
import { authClient } from "./lib/auth-client";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8787";

const testInstruments = [
  { symbol: "SCOM", name: "Safaricom PLC" },
  { symbol: "EQTY", name: "Equity Group Holdings" },
  { symbol: "KCB", name: "KCB Group PLC" },
  { symbol: "EABL", name: "East African Breweries PLC" },
];

function AuthScreen() {
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = mode === "signup"
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
        : await authClient.signIn.email({ email: email.trim(), password });
      if (result.error) setError(result.error.message ?? "Authentication failed. Please try again.");
    } catch {
      setError("Could not reach the API. Check that the Worker is running and the database is configured.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="brand auth-brand"><span className="brand-mark">P</span><span>project<span className="brand-light">04</span></span></div>
        <p className="eyebrow">KENYA-FIRST INVESTING PLATFORM</p>
        <h1>{mode === "signup" ? "Start with understanding." : "Welcome back."}</h1>
        <p className="muted auth-intro">Learn about investing and practise with a simulated portfolio. No real money or brokerage execution.</p>
        <form onSubmit={submit} className="auth-form">
          {mode === "signup" && <label>Full name<input autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" /></label>}
          <label>Email address<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label>
          <label>Password<input type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" /></label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="primary-button auth-submit" disabled={busy}>{busy ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}</button>
        </form>
        <p className="auth-switch">{mode === "signup" ? "Already registered?" : "New to Project 04?"} <button type="button" onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); setError(""); }}>{mode === "signup" ? "Sign in" : "Create an account"}</button></p>
        <p className="auth-foot"><ShieldCheck size={14} /> Secure account access · Paper trading only</p>
      </section>
    </main>
  );
}

function Dashboard({ name, email, onSignOut }: { name: string; email: string; onSignOut: () => void }) {
  const [paperAccount, setPaperAccount] = useState<{ available_cash_minor: number; currency: string } | null>(null);
  const [accountState, setAccountState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let active = true;
    fetch(`${apiBaseUrl}/api/v1/users/me`, { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load your account.");
        return response.json() as Promise<{ success: boolean; data: { paperAccount: { available_cash_minor: number; currency: string } | null } }>;
      })
      .then((body) => {
        if (!active) return;
        if (!body.success || !body.data.paperAccount) throw new Error("Your paper account has not been provisioned.");
        setPaperAccount(body.data.paperAccount);
        setAccountState("ready");
      })
      .catch(() => { if (active) setAccountState("error"); });
    return () => { active = false; };
  }, []);

  const buyingPower = paperAccount
    ? new Intl.NumberFormat("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(paperAccount.available_cash_minor / 100)
    : null;

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">P</span><span>project<span className="brand-light">04</span></span></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          <a className="nav-item active" href="#overview"><ChartNoAxesCombined size={18} /> Overview</a>
          <a className="nav-item" href="#markets"><Search size={18} /> Markets</a>
          <a className="nav-item" href="#portfolio"><Wallet size={18} /> Portfolio</a>
          <a className="nav-item" href="#learn"><BookOpen size={18} /> Learn</a>
        </nav>
        <div className="sidebar-bottom"><ShieldCheck size={17} /> Paper trading only</div>
      </aside>

      <section className="main-panel" id="overview">
        <header className="topbar">
          <div><span className="eyebrow">YOUR ACCOUNT</span><h1>Your financial workspace</h1></div>
          <div className="account-control"><span>{name || email}</span><button className="avatar" onClick={onSignOut} aria-label="Sign out"><LogOut size={15} /></button></div>
        </header>

        <section className="welcome-row">
          <div><p className="eyebrow">WELCOME TO PROJECT 04</p><h2>Build your investing confidence.</h2><p className="muted">Explore the market, learn the fundamentals and practise with virtual money.</p></div>
          <div className="market-status"><span className="status-dot" /> SIMULATION ENVIRONMENT</div>
        </section>

        <section className="metric-grid" id="portfolio">
          <article className="metric-card featured"><div className="metric-label"><Wallet size={16} /> Virtual buying power</div><div className="metric-value">{accountState === "loading" ? "Loading…" : accountState === "ready" ? `KSh ${buyingPower}` : "Unavailable"}</div><div className="metric-foot">{accountState === "ready" ? "Persisted virtual cash balance · Not real money" : accountState === "error" ? "Could not retrieve the paper account from the API." : "Retrieving your account from D1…"}</div></article>
          <article className="metric-card"><div className="metric-label"><CircleDollarSign size={16} /> Portfolio value</div><div className="metric-value">—</div><div className="metric-foot">No persisted holdings yet</div></article>
          <article className="metric-card"><div className="metric-label"><ChartNoAxesCombined size={16} /> Total return</div><div className="metric-value">—</div><div className="metric-foot">Performance will appear after your first practice trade.</div></article>
        </section>

        <section className="content-grid">
          <article className="panel watchlist-panel" id="markets">
            <div className="panel-heading"><div><h3>Market watch</h3><p className="muted">Selected NSE-listed company identifiers</p></div><span className="tag">TEST FIXTURES</span></div>
            <div className="instrument-list">{testInstruments.map((item) => <div className="instrument-row" key={item.symbol}><div className="ticker">{item.symbol.slice(0, 1)}</div><div className="instrument-name"><strong>{item.symbol}</strong><span>{item.name}</span></div><div className="instrument-price"><strong>NO PRICE</strong><span>Fixture only</span></div><ArrowUpRight size={17} className="row-arrow" /></div>)}</div>
            <p className="data-notice">These are test instrument labels, not a market-data feed. No prices or performance figures are being represented as official NSE data.</p>
          </article>

          <article className="panel learning-panel" id="learn"><div className="learning-icon"><BookOpen size={21} /></div><p className="eyebrow">START HERE</p><h3>Investing is a skill. Learn it.</h3><p className="muted">Understand shares, risk, diversification and how the market works before placing your first practice order.</p><button className="primary-button" disabled>Learning centre coming next <ArrowUpRight size={16} /></button></article>
        </section>
        <footer>PROJECT 04 <span>·</span> Built for learning and responsible investing <span className="footer-right">KENYA · NSE FIRST</span></footer>
      </section>
    </main>
  );
}

export default function App() {
  const session = authClient.useSession();
  if (session.isPending) return <main className="loading-screen">Loading your secure session…</main>;
  if (!session.data?.user) return <AuthScreen />;
  return <Dashboard name={session.data.user.name} email={session.data.user.email} onSignOut={() => void authClient.signOut()} />;
}
