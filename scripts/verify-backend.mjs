const required = [
  "NEXT_PUBLIC_APP_URL",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_TEST_USER_A_EMAIL",
  "SUPABASE_TEST_USER_A_PASSWORD",
  "SUPABASE_TEST_USER_B_EMAIL",
  "SUPABASE_TEST_USER_B_PASSWORD",
];
for (const key of required) {
  if (!process.env[key])
    throw new Error(`Set ${key} before running backend verification.`);
}

const supabaseUrl = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
if (
  !["localhost", "127.0.0.1", "::1"].includes(supabaseUrl.hostname) &&
  process.env.BACKEND_TEST_ALLOW_REMOTE !== "yes"
) {
  throw new Error(
    "Refusing to write test rows to a remote project. Set BACKEND_TEST_ALLOW_REMOTE=yes only for a disposable test project.",
  );
}
const appUrl = process.env.NEXT_PUBLIC_APP_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const check = (condition, message) => {
  if (!condition) throw new Error(message);
  console.log(`PASS ${message}`);
};

async function auth(email, password) {
  const response = await fetch(
    new URL("/auth/v1/token?grant_type=password", supabaseUrl),
    {
      method: "POST",
      headers: { apikey: anonKey, "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    },
  );
  if (!response.ok)
    throw new Error("Supabase Auth login failed for a configured test user.");
  return response.json();
}

async function rest(token, path, options = {}) {
  return fetch(new URL(`/rest/v1/${path}`, supabaseUrl), {
    ...options,
    headers: {
      apikey: anonKey,
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
      prefer: "return=representation",
      ...options.headers,
    },
  });
}

const marketResponse = await fetch(`${appUrl}/api/v1/markets`);
check(marketResponse.status === 200, "public market endpoint is reachable");
const anonymousProfile = await fetch(`${appUrl}/api/v1/settings`);
check(
  anonymousProfile.status === 401,
  "private settings endpoint rejects anonymous access",
);
const anonymousJournal = await fetch(`${appUrl}/api/v1/journal`, {
  method: "POST",
  headers: { origin: appUrl, "content-type": "application/json" },
  body: JSON.stringify({ notes: "anonymous test" }),
});
check(
  anonymousJournal.status === 401,
  "journal mutation rejects anonymous access",
);
const invalidAuth = await fetch(`${appUrl}/api/v1/auth/register`, {
  method: "POST",
  headers: { origin: appUrl, "content-type": "application/json" },
  body: JSON.stringify({ email: "invalid", password: "x" }),
});
check(invalidAuth.status === 400, "invalid registration payload is rejected");

const [userA, userB] = await Promise.all([
  auth(
    process.env.SUPABASE_TEST_USER_A_EMAIL,
    process.env.SUPABASE_TEST_USER_A_PASSWORD,
  ),
  auth(
    process.env.SUPABASE_TEST_USER_B_EMAIL,
    process.env.SUPABASE_TEST_USER_B_PASSWORD,
  ),
]);
const profileA = await rest(
  userA.access_token,
  `profiles?select=id&id=eq.${userA.user.id}`,
);
check(
  profileA.ok && (await profileA.json()).length === 1,
  "user A can read their own profile",
);
const profileIsolation = await rest(
  userB.access_token,
  `profiles?select=id&id=eq.${userA.user.id}`,
);
check(
  profileIsolation.ok && (await profileIsolation.json()).length === 0,
  "user B cannot read user A profile",
);
const profileUpdate = await rest(
  userB.access_token,
  `profiles?id=eq.${userA.user.id}`,
  {
    method: "PATCH",
    body: JSON.stringify({ display_name: "forbidden-cross-user-update" }),
  },
);
check(
  profileUpdate.ok && (await profileUpdate.json()).length === 0,
  "user B cannot update user A profile",
);

let journalId;
try {
  const inserted = await rest(userA.access_token, "trading_journal", {
    method: "POST",
    body: JSON.stringify({
      user_id: userA.user.id,
      notes: `backend-rls-check-${crypto.randomUUID()}`,
    }),
  });
  check(inserted.ok, "user A can create an owned journal record");
  journalId = (await inserted.json())[0]?.id;
  check(Boolean(journalId), "owned journal record returns an id");
  const hidden = await rest(
    userB.access_token,
    `trading_journal?select=id&id=eq.${journalId}`,
  );
  check(
    hidden.ok && (await hidden.json()).length === 0,
    "user B cannot read user A journal record",
  );
  const spoofed = await rest(userB.access_token, "trading_journal", {
    method: "POST",
    body: JSON.stringify({
      user_id: userA.user.id,
      notes: "ownership spoof test",
    }),
  });
  check(!spoofed.ok, "RLS rejects a journal insert claiming another owner");
} finally {
  if (journalId)
    await rest(userA.access_token, `trading_journal?id=eq.${journalId}`, {
      method: "DELETE",
    });
}
