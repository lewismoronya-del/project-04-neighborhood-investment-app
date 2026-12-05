// Creates local test users through Better Auth (never insert raw auth records or passwords into SQL).
// PowerShell: $env:PROJECT04_TEST_USERS='[{"name":"Test One","email":"test1@example.com","password":"..."},{"name":"Test Two","email":"test2@example.com","password":"..."}]'
const apiBaseUrl = process.env.PROJECT04_API_BASE_URL ?? "http://localhost:8787";
const rawUsers = process.env.PROJECT04_TEST_USERS;

if (!rawUsers) {
  throw new Error("Set PROJECT04_TEST_USERS to a JSON array of { name, email, password } objects.");
}

const users = JSON.parse(rawUsers);
if (!Array.isArray(users) || users.length === 0) {
  throw new Error("PROJECT04_TEST_USERS must be a non-empty JSON array.");
}

for (const user of users) {
  if (!user.name || !user.email || typeof user.password !== "string" || user.password.length < 8) {
    throw new Error("Each test user needs a name, email, and password of at least 8 characters.");
  }

  const response = await fetch(`${apiBaseUrl}/api/v1/auth/sign-up/email`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: user.name, email: user.email, password: user.password }),
  });

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    console.error(`Could not create ${user.email}: HTTP ${response.status}`, body?.message ?? body);
    continue;
  }
  console.log(`Created test account: ${user.email}`);
}
