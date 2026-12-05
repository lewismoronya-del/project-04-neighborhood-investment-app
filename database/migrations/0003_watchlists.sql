-- User-owned watchlists.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS watchlists (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 60),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_watchlists_user_updated
  ON watchlists(user_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS watchlist_items (
  id TEXT PRIMARY KEY NOT NULL,
  watchlist_id TEXT NOT NULL REFERENCES watchlists(id) ON DELETE CASCADE,
  instrument_id TEXT NOT NULL REFERENCES market_instruments(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0 CHECK (position >= 0),
  created_at INTEGER NOT NULL,
  UNIQUE (watchlist_id, instrument_id)
);
CREATE INDEX IF NOT EXISTS idx_watchlist_items_order
  ON watchlist_items(watchlist_id, position, created_at);
