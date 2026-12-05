export type Bindings = {
  DB: D1Database;
  APP_ENV: "development" | "test" | "production";
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  WEB_ORIGIN: string;
  AUTH_SCHEMA_BOOTSTRAP_SECRET: string;
  ALLOW_AUTH_SCHEMA_BOOTSTRAP?: string;
};
