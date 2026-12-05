-- Market data catalogue and provenance.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS market_data_sources (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  provider_code TEXT NOT NULL UNIQUE,
  source_type TEXT NOT NULL CHECK (source_type IN ('EXCHANGE', 'AUTHORISED_VENDOR', 'INTERNAL', 'TEST')),
  attribution TEXT,
  licence_reference TEXT,
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS market_instruments (
  id TEXT PRIMARY KEY NOT NULL,
  symbol TEXT NOT NULL UNIQUE,
  company_name TEXT NOT NULL,
  exchange TEXT NOT NULL DEFAULT 'NSE',
  sector TEXT,
  instrument_type TEXT NOT NULL DEFAULT 'EQUITY'
    CHECK (instrument_type IN ('EQUITY', 'ETF', 'BOND', 'OTHER')),
  currency TEXT NOT NULL DEFAULT 'KES' CHECK (currency = 'KES'),
  price_precision INTEGER NOT NULL DEFAULT 2 CHECK (price_precision BETWEEN 0 AND 6),
  lot_size INTEGER NOT NULL DEFAULT 1 CHECK (lot_size > 0),
  status TEXT NOT NULL DEFAULT 'ACTIVE'
    CHECK (status IN ('ACTIVE', 'SUSPENDED', 'DELISTED', 'INACTIVE')),
  description TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_market_instruments_name ON market_instruments(company_name);
CREATE INDEX IF NOT EXISTS idx_market_instruments_sector_status ON market_instruments(sector, status);

CREATE TABLE IF NOT EXISTS market_prices (
  instrument_id TEXT PRIMARY KEY NOT NULL REFERENCES market_instruments(id) ON DELETE CASCADE,
  price_minor INTEGER NOT NULL CHECK (price_minor > 0),
  previous_close_minor INTEGER CHECK (previous_close_minor IS NULL OR previous_close_minor >= 0),
  change_minor INTEGER,
  change_bps INTEGER,
  volume INTEGER CHECK (volume IS NULL OR volume >= 0),
  source_id TEXT NOT NULL REFERENCES market_data_sources(id),
  data_type TEXT NOT NULL CHECK (data_type IN ('REALTIME', 'DELAYED', 'END_OF_DAY', 'HISTORICAL', 'SIMULATED')),
  data_status TEXT NOT NULL CHECK (data_status IN ('VALID', 'STALE', 'INVALID')),
  as_of INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS price_history (
  id TEXT PRIMARY KEY NOT NULL,
  instrument_id TEXT NOT NULL REFERENCES market_instruments(id) ON DELETE CASCADE,
  source_id TEXT NOT NULL REFERENCES market_data_sources(id),
  interval TEXT NOT NULL CHECK (interval IN ('1D', '1W', '1M')),
  bucket_time INTEGER NOT NULL,
  open_minor INTEGER NOT NULL CHECK (open_minor > 0),
  high_minor INTEGER NOT NULL CHECK (high_minor > 0),
  low_minor INTEGER NOT NULL CHECK (low_minor > 0),
  close_minor INTEGER NOT NULL CHECK (close_minor > 0),
  volume INTEGER CHECK (volume IS NULL OR volume >= 0),
  is_adjusted INTEGER NOT NULL DEFAULT 0 CHECK (is_adjusted IN (0, 1)),
  created_at INTEGER NOT NULL,
  CHECK (high_minor >= open_minor AND high_minor >= close_minor AND high_minor >= low_minor),
  CHECK (low_minor <= open_minor AND low_minor <= close_minor),
  UNIQUE (instrument_id, interval, bucket_time)
);
CREATE INDEX IF NOT EXISTS idx_price_history_lookup
  ON price_history(instrument_id, interval, bucket_time DESC);

CREATE TABLE IF NOT EXISTS corporate_actions (
  id TEXT PRIMARY KEY NOT NULL,
  instrument_id TEXT NOT NULL REFERENCES market_instruments(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL CHECK (action_type IN ('CASH_DIVIDEND', 'STOCK_SPLIT', 'REVERSE_SPLIT', 'BONUS_ISSUE', 'RIGHTS_ISSUE', 'OTHER')),
  announcement_date INTEGER,
  ex_date INTEGER,
  record_date INTEGER,
  payment_date INTEGER,
  amount_minor INTEGER CHECK (amount_minor IS NULL OR amount_minor >= 0),
  ratio_numerator INTEGER CHECK (ratio_numerator IS NULL OR ratio_numerator > 0),
  ratio_denominator INTEGER CHECK (ratio_denominator IS NULL OR ratio_denominator > 0),
  status TEXT NOT NULL CHECK (status IN ('ANNOUNCED', 'CONFIRMED', 'CANCELLED', 'COMPLETED')),
  source_id TEXT REFERENCES market_data_sources(id),
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_corporate_actions_instrument_date
  ON corporate_actions(instrument_id, ex_date);
