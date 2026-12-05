import type { Bindings } from "../types";

type AuthUser = { id: string; name: string };

/**
 * Idempotently provisions a new user's application profile and virtual paper account.
 * The account starts with KSh 100,000 represented as 10,000,000 KES minor units.
 */
export async function provisionUser(env: Bindings, user: AuthUser): Promise<void> {
  const now = Date.now();
  const accountId = `paper_${user.id}`;
  const journalId = `journal_initial_${user.id}`;

  const statements = [
    env.DB.prepare(
      `INSERT OR IGNORE INTO user_profiles
       (user_id, display_name, experience_level, onboarding_completed, created_at, updated_at)
       VALUES (?, ?, 'BEGINNER', 0, ?, ?)`,
    ).bind(user.id, user.name, now, now),

    env.DB.prepare(
      `INSERT OR IGNORE INTO user_roles (id, user_id, role, created_at)
       VALUES (?, ?, 'USER', ?)`,
    ).bind(`role_user_${user.id}`, user.id, now),

    env.DB.prepare(
      `INSERT OR IGNORE INTO user_preferences
       (user_id, currency, theme, notifications_enabled, created_at, updated_at)
       VALUES (?, 'KES', 'SYSTEM', 1, ?, ?)`,
    ).bind(user.id, now, now),

    env.DB.prepare(
      `INSERT OR IGNORE INTO paper_accounts
       (id, user_id, currency, available_cash_minor, reserved_cash_minor, status, created_at, updated_at)
       VALUES (?, ?, 'KES', 10000000, 0, 'ACTIVE', ?, ?)`,
    ).bind(accountId, user.id, now, now),

    env.DB.prepare(
      `INSERT OR IGNORE INTO ledger_accounts (id, paper_account_id, account_code, account_type, currency, created_at)
       VALUES (?, ?, 'VIRTUAL_CASH', 'ASSET', 'KES', ?)`,
    ).bind(`ledger_${user.id}_cash`, accountId, now),

    env.DB.prepare(
      `INSERT OR IGNORE INTO ledger_accounts (id, paper_account_id, account_code, account_type, currency, created_at)
       VALUES (?, ?, 'VIRTUAL_SECURITIES', 'ASSET', 'KES', ?)`,
    ).bind(`ledger_${user.id}_securities`, accountId, now),

    env.DB.prepare(
      `INSERT OR IGNORE INTO ledger_accounts (id, paper_account_id, account_code, account_type, currency, created_at)
       VALUES (?, ?, 'VIRTUAL_CAPITAL', 'EQUITY', 'KES', ?)`,
    ).bind(`ledger_${user.id}_capital`, accountId, now),

    env.DB.prepare(
      `INSERT OR IGNORE INTO ledger_accounts (id, paper_account_id, account_code, account_type, currency, created_at)
       VALUES (?, ?, 'REALISED_PNL', 'INCOME', 'KES', ?)`,
    ).bind(`ledger_${user.id}_realised_pnl`, accountId, now),

    env.DB.prepare(
      `INSERT OR IGNORE INTO ledger_accounts (id, paper_account_id, account_code, account_type, currency, created_at)
       VALUES (?, ?, 'FEE_EXPENSE', 'EXPENSE', 'KES', ?)`,
    ).bind(`ledger_${user.id}_fee_expense`, accountId, now),

    env.DB.prepare(
      `INSERT OR IGNORE INTO journal_transactions
       (id, paper_account_id, transaction_type, reference_type, reference_id, status, created_at)
       VALUES (?, ?, 'INITIAL_FUNDING', 'PAPER_ACCOUNT', ?, 'POSTED', ?)`,
    ).bind(journalId, accountId, accountId, now),

    env.DB.prepare(
      `INSERT OR IGNORE INTO journal_lines (id, journal_transaction_id, ledger_account_id, amount_minor, created_at)
       VALUES (?, ?, ?, 10000000, ?)`,
    ).bind(`line_initial_cash_${user.id}`, journalId, `ledger_${user.id}_cash`, now),

    env.DB.prepare(
      `INSERT OR IGNORE INTO journal_lines (id, journal_transaction_id, ledger_account_id, amount_minor, created_at)
       VALUES (?, ?, ?, -10000000, ?)`,
    ).bind(`line_initial_capital_${user.id}`, journalId, `ledger_${user.id}_capital`, now),
  ];

  const results = await env.DB.batch(statements);
  if (results.some((result) => !result.success)) {
    throw new Error("User account provisioning failed.");
  }
}
