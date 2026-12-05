import { createAuthClient } from "better-auth/react";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8787";

export const authClient = createAuthClient({
  baseURL: `${apiBaseUrl}/api/v1/auth`,
  fetchOptions: {
    credentials: "include",
  },
});
