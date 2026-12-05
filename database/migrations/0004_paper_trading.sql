-- Paper trading accounts, immutable double-entry ledger, orders and fills.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS paper_accounts (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL UNIQUE REFERENCES "user"(id) ON DELETE RESTRICT,
  currency TEXT NOT NULL DEFAULT 'KES' CHECK (currency = 'KES'),
  available_cash_minor INTEGER NOT NULL DEFAULT 10000000 CHECK (available_cash_minor >= 0),
  reserved_cash_minor INTEGER NOT NULL DEFAULT 0 CHECK (reserved_cash_minor >= 0),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'FROZEN', 'CLOSED')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS ledger_accounts (
  id TEXT PRIMARY KEY NOT NULL,
  paper_account_id TEXT NOT NULL REFERENCES paper_accounts(id) ON DELETE RESTRICT,
  account_code TEXT NOT NULL CHECK (account_code IN ('VIRTUAL_CASH', 'VIRTUAL_SECURITIES', 'VIRTUAL_CAPITAL', 'REALISED_PNL', 'FEE_EXPENSE')),
  account_type TEXT NOT NULL CHECK (account_type IN ('ASSET', 'EQUITY', 'INCOME', 'EXPENSE')),
  currency TEXT NOT NULL DEFAULT 'KES' CHECK (currency = 'KES'),
  created_at INTEGER NOT NULL,
  UNIQUE (paper_account_id, account_code)
);
CREATE INDEX IF NOT EXISTS idx_ledger_accounts_paper_account ON ledger_accounts(paper_account_id);

CREATE TABLE IF NOT EXISTS journal_transactions (
  id TEXT PRIMARY KEY NOT NULL,
  paper_account_id TEXT NOT NULL REFERENCES paper_accounts(id) ON DELETE RESTRICT,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('INITIAL_FUNDING', 'BUY_EXECUTION', 'SELL_EXECUTION', 'TRADE_FEE', 'DIVIDEND', 'ORDER_REVERSAL', 'ADMIN_ADJUSTMENT')),
  reference_type TEXT,
  reference_id TEXT,
  status TEXT NOT NULL DEFAULT 'POSTED' CHECK (status IN ('POSTED', 'REVERSED')),
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_journal_transactions_account_time
  ON journal_transactions(paper_account_id, created_at DESC);

CREATE TABLE IF NOT EXISTS journal_lines (
  id TEXT PRIMARY KEY NOT NULL,
  journal_transaction_id TEXT NOT NULL REFERENCES journal_transactions(id) ON DELETE RESTRICT,
  ledger_account_id TEXT NOT NULL REFERENCES ledger_accounts(id) ON DELETE RESTRICT,
  amount_minor INTEGER NOT NULL CHECK (amount_minor <> 0),
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_journal_lines_transaction ON journal_lines(journal_transaction_id);
CREATE INDEX IF NOT EXISTS idx_journal_lines_account ON journal_lines(ledger_account_id);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY NOT NULL,
  paper_account_id TEXT NOT NULL REFERENCES paper_accounts(id) ON DELETE RESTRICT,
  instrument_id TEXT NOT NULL REFERENCES market_instruments(id) ON DELETE RESTRICT,
  side TEXT NOT NULL CHECK (side IN ('BUY', 'SELL')),
  order_type TEXT NOT NULL CHECK (order_type IN ('MARKET', 'LIMIT')),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  filled_quantity INTEGER NOT NULL DEFAULT 0 CHECK (filled_quantity >= 0 AND filled_quantity <= quantity),
  limit_price_minor INTEGER,
  average_fill_price_minor INTEGER CHECK (average_fill_price_minor IS NULL OR average_fill_price_minor > 0),
  status TEXT NOT NULL CHECK (status IN ('PENDING', 'OPEN', 'PARTIALLY_FILLED', 'FILLED', 'CANCELLED', 'REJECTED', 'EXPIRED')),
  rejection_reason TEXT,
  submitted_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  expires_at INTEGER,
  CHECK (
    (order_type = 'LIMIT' AND limit_price_minor IS NOT NULL AND limit_price_minor > 0)
    OR (order_type = 'MARKET' AND limit_price_minor IS NULL)
  )
);
CREATE INDEX IF NOT EXISTS idx_orders_account_submitted
  ON orders(paper_account_id, submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status_instrument
  ON orders(status, instrument_id, submitted_at);

CREATE TABLE IF NOT EXISTS order_reservations (
  id TEXT PRIMARY KEY NOT NULL,
  order_id TEXT NOT NULL UNIQUE REFERENCES orders(id) ON DELETE RESTRICT,
  reservation_type TEXT NOT NULL CHECK (reservation_type IN ('CASH', 'SHARES')),
  amount_minor INTEGER,
  quantity INTEGER,
  status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'RELEASED', 'CONSUMED')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  CHECK (
    (reservation_type = 'CASH' AND amount_minor IS NOT NULL AND amount_minor > 0 AND quantity IS NULL)
    OR
    (reservation_type = 'SHARES' AND amount_minor IS NULL AND quantity IS NOT NULL AND quantity > 0)
  )
);
CREATE INDEX IF NOT EXISTS idx_order_reservations_status
  ON order_reservations(order_id, status);

CREATE TABLE IF NOT EXISTS executions (
  id TEXT PRIMARY KEY NOT NULL,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
  execution_sequence INTEGER NOT NULL CHECK (execution_sequence > 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  fill_price_minor INTEGER NOT NULL CHECK (fill_price_minor > 0),
  gross_value_minor INTEGER NOT NULL CHECK (gross_value_minor > 0),
  fee_minor INTEGER NOT NULL DEFAULT 0 CHECK (fee_minor >= 0),
  source_price_as_of INTEGER,
  execution_policy TEXT NOT NULL,
  executed_at INTEGER NOT NULL,
  UNIQUE (order_id, execution_sequence)
);
CREATE INDEX IF NOT EXISTS idx_executions_order_time
  ON executions(order_id, executed_at);
