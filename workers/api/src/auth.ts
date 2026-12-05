import { betterAuth } from "better-auth";
import type { Bindings } from "./types";
import { provisionUser } from "./services/user-provisioning";

/**
 * Build the auth instance inside the request lifecycle because Cloudflare
 * bindings are provided through the Worker request environment.
 */
export function createAuth(env: Bindings) {
  return betterAuth({
    database: env.DB,
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    basePath: "/api/v1/auth",
    trustedOrigins: [env.WEB_ORIGIN],
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
    },
    databaseHooks: {
      user: {
        create: {
          after: async (user) => {
            await provisionUser(env, { id: user.id, name: user.name });
          },
        },
      },
    },
    advanced: {
      useSecureCookies: env.APP_ENV === "production",
    },
  });
}
