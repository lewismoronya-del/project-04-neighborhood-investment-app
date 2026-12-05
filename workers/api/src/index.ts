import { Hono } from "hono";
import { getMigrations } from "better-auth/db/migration";
import { cors } from "hono/cors";
import { createAuth } from "./auth";
import type { Bindings } from "./types";
import { provisionUser } from "./services/user-provisioning";

const app = new Hono<{ Bindings: Bindings }>().basePath("/api/v1");

app.use("*", cors({
  origin: (origin, c) => origin === c.env.WEB_ORIGIN ? origin : "",
  credentials: true,
  allowMethods: ["GET", "POST", "OPTIONS"],
  allowHeaders: ["Content-Type", "Authorization"],
}));

// Better Auth owns its authentication routes and session lifecycle.
app.post("/dev/bootstrap-auth-schema", async (c) => {
  if (c.env.APP_ENV !== "development" || c.env.ALLOW_AUTH_SCHEMA_BOOTSTRAP !== "true") return c.notFound();
  const supplied = c.req.header("x-bootstrap-secret");
  if (!c.env.AUTH_SCHEMA_BOOTSTRAP_SECRET || supplied !== c.env.AUTH_SCHEMA_BOOTSTRAP_SECRET) {
    return c.json({ success: false, error: { code: "FORBIDDEN", message: "Invalid bootstrap credentials." } }, 403);
  }
  const auth = createAuth(c.env);
  const migrations = await getMigrations(auth.options);
  await migrations.runMigrations();
  return c.json({ success: true, data: { schema: "applied", tablesToCreate: migrations.toBeCreated.length, tablesToAlter: migrations.toBeAdded.length } });
});
app.on(["GET", "POST"], "/auth/*", (c) => createAuth(c.env).handler(c.req.raw));

app.get("/users/me", async (c) => {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session) {
    return c.json({
      success: false,
      error: { code: "UNAUTHENTICATED", message: "Sign in to access this resource." },
      meta: { requestId: crypto.randomUUID() },
    }, 401);
  }

  // Idempotent recovery path if the post-signup provisioning hook was interrupted.
  const profileExists = await c.env.DB.prepare(
    "SELECT user_id FROM user_profiles WHERE user_id = ?",
  ).bind(session.user.id).first();
  const accountExists = await c.env.DB.prepare(
    "SELECT id FROM paper_accounts WHERE user_id = ?",
  ).bind(session.user.id).first();
  if (!profileExists || !accountExists) {
    await provisionUser(c.env, { id: session.user.id, name: session.user.name });
  }

  const profile = await c.env.DB.prepare(
    "SELECT display_name, experience_level, onboarding_completed FROM user_profiles WHERE user_id = ?",
  ).bind(session.user.id).first();

  const paperAccount = await c.env.DB.prepare(
    "SELECT id, currency, available_cash_minor, reserved_cash_minor, status FROM paper_accounts WHERE user_id = ?",
  ).bind(session.user.id).first();

  return c.json({
    success: true,
    data: {
      user: { id: session.user.id, name: session.user.name, email: session.user.email },
      profile,
      paperAccount,
    },
    meta: { requestId: crypto.randomUUID() },
  });
});

app.get("/health", async (c) => {
  let database: "connected" | "unavailable" = "unavailable";
  try {
    await c.env.DB.prepare("SELECT 1 AS ok").first();
    database = "connected";
  } catch {
    database = "unavailable";
  }
  return c.json({
    success: true,
    data: { status: "ok", environment: c.env.APP_ENV ?? "development", database, timestamp: new Date().toISOString() },
    meta: { requestId: crypto.randomUUID() },
  });
});

app.notFound((c) => c.json({
  success: false,
  error: { code: "RESOURCE_NOT_FOUND", message: "The requested API route was not found." },
  meta: { requestId: crypto.randomUUID() },
}, 404));

app.onError((error, c) => {
  console.error("Unhandled API error", error);
  return c.json({
    success: false,
    error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred." },
    meta: { requestId: crypto.randomUUID() },
  }, 500);
});

export default app;
