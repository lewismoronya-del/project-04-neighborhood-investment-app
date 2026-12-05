-- Materialised portfolio state and time-series snapshots.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS holdings (
  id TEXT PRIMARY KEY NOT NULL,
  paper_account_id TEXT NOT NULL REFERENCES paper_accounts(id) ON DELETE RESTRICT,
  instrument_id TEXT NOT NULL REFERENCES market_instruments(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  average_cost_minor INTEGER NOT NULL DEFAULT 0 CHECK (average_cost_minor >= 0),
  cost_basis_minor INTEGER NOT NULL DEFAULT 0 CHECK (cost_basis_minor >= 0),
  updated_at INTEGER NOT NULL,
  UNIQUE (paper_account_id, instrument_id)
);

CREATE TABLE IF NOT EXISTS portfolio_snapshots (
  id TEXT PRIMARY KEY NOT NULL,
  paper_account_id TEXT NOT NULL REFERENCES paper_accounts(id) ON DELETE RESTRICT,
  cash_value_minor INTEGER NOT NULL,
  invested_value_minor INTEGER NOT NULL,
  total_value_minor INTEGER NOT NULL,
  realised_pnl_minor INTEGER NOT NULL,
  unrealised_pnl_minor INTEGER NOT NULL,
  snapshot_time INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_portfolio_snapshots_account_time
  ON portfolio_snapshots(paper_account_id, snapshot_time DESC);
