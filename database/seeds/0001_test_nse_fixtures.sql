-- Synthetic fixture data for local development and automated tests only.
-- Prices below are intentionally fictional and must never be presented as official NSE quotes.
PRAGMA foreign_keys = ON;

INSERT OR IGNORE INTO market_data_sources
  (id, name, provider_code, source_type, attribution, licence_reference, active, created_at)
VALUES
  ('source_project04_test', 'Project 04 Synthetic Test Fixtures', 'PROJECT04_TEST', 'TEST',
   'Synthetic data generated for local testing; not an NSE feed.', 'NOT_A_MARKET_DATA_LICENCE', 1, 1796428800000);

INSERT OR IGNORE INTO market_instruments
  (id, symbol, company_name, exchange, sector, instrument_type, currency, price_precision, lot_size, status, description, created_at, updated_at)
VALUES
  ('test_scom', 'SCOM', 'Safaricom PLC', 'NSE', 'Telecommunications', 'EQUITY', 'KES', 2, 1, 'ACTIVE', 'TEST FIXTURE ONLY — instrument metadata for development.', 1796428800000, 1796428800000),
  ('test_eqty', 'EQTY', 'Equity Group Holdings PLC', 'NSE', 'Banking', 'EQUITY', 'KES', 2, 1, 'ACTIVE', 'TEST FIXTURE ONLY — instrument metadata for development.', 1796428800000, 1796428800000),
  ('test_kcb', 'KCB', 'KCB Group PLC', 'NSE', 'Banking', 'EQUITY', 'KES', 2, 1, 'ACTIVE', 'TEST FIXTURE ONLY — instrument metadata for development.', 1796428800000, 1796428800000),
  ('test_eabl', 'EABL', 'East African Breweries PLC', 'NSE', 'Manufacturing', 'EQUITY', 'KES', 2, 1, 'ACTIVE', 'TEST FIXTURE ONLY — instrument metadata for development.', 1796428800000, 1796428800000);

INSERT OR IGNORE INTO market_prices
  (instrument_id, price_minor, previous_close_minor, change_minor, change_bps, volume, source_id, data_type, data_status, as_of, updated_at)
VALUES
  ('test_scom', 2850, 2800, 50, 179, 10000, 'source_project04_test', 'SIMULATED', 'VALID', 1796428800000, 1796428800000),
  ('test_eqty', 4800, 4750, 50, 105, 5000, 'source_project04_test', 'SIMULATED', 'VALID', 1796428800000, 1796428800000),
  ('test_kcb', 3900, 3950, -50, -127, 4000, 'source_project04_test', 'SIMULATED', 'VALID', 1796428800000, 1796428800000),
  ('test_eabl', 17000, 16800, 200, 119, 1200, 'source_project04_test', 'SIMULATED', 'VALID', 1796428800000, 1796428800000);
