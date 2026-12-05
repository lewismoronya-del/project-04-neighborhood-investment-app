import { Hono } from "hono";

type Bindings = {
  DB: D1Database;
  APP_ENV: string;
};

const app = new Hono<{ Bindings: Bindings }>().basePath("/api/v1");

app.get("/health", async (c) => {
  let database = "unavailable";
  try {
    await c.env.DB.prepare("SELECT 1 AS ok").first();
    database = "connected";
  } catch {
    database = "not_configured";
  }

  return c.json({
    success: true,
    data: {
      status: "ok",
      environment: c.env.APP_ENV ?? "unknown",
      database,
      timestamp: new Date().toISOString(),
    },
    meta: { requestId: c.get("requestId") ?? crypto.randomUUID() },
  });
});

app.notFound((c) =>
  c.json({
    success: false,
    error: { code: "RESOURCE_NOT_FOUND", message: "The requested API route was not found." },
    meta: { requestId: crypto.randomUUID() },
  }, 404),
);

app.onError((error, c) => {
  console.error("Unhandled API error", error);
  return c.json({
    success: false,
    error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred." },
    meta: { requestId: crypto.randomUUID() },
  }, 500);
});

export default app;
