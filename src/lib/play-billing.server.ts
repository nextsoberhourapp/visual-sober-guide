// Server-only Google Play subscription verification (Play Developer API).
const PACKAGE = "com.mmlegacyholdings.nextsoberhour";
const PRODUCT_ID = "next_sober_hour_plus";
const BASE_PLANS = new Set(["monthly", "yearly"]);

type ServiceAccount = { client_email: string; private_key: string; token_uri?: string };

function b64url(input: ArrayBuffer | string): string {
  const bytes =
    typeof input === "string" ? new TextEncoder().encode(input) : new Uint8Array(input);
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function pemToDer(pem: string): ArrayBuffer {
  const body = pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const bin = atob(body);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

async function getAccessToken(sa: ServiceAccount): Promise<string> {
  const tokenUri = sa.token_uri || "https://oauth2.googleapis.com/token";
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(
    JSON.stringify({
      iss: sa.client_email,
      scope: "https://www.googleapis.com/auth/androidpublisher",
      aud: tokenUri,
      iat: now,
      exp: now + 3600,
    }),
  );
  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToDer(sa.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(`${header}.${claims}`),
  );
  const res = await fetch(tokenUri, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${header}.${claims}.${b64url(sig)}`,
    }),
  });
  if (!res.ok) {
    console.error(`Google OAuth failed [${res.status}]: ${await res.text()}`);
    throw new Error(`Google sign-in for verification failed (${res.status})`);
  }
  return ((await res.json()) as { access_token: string }).access_token;
}

type LineItem = {
  productId?: string;
  expiryTime?: string;
  offerDetails?: { basePlanId?: string; offerId?: string };
};
type SubV2 = { subscriptionState?: string; acknowledgementState?: string; lineItems?: LineItem[] };

export type VerifyResult = {
  active: boolean;
  expiry: string | null;
  basePlan: string | null;
  state: string | null;
  error?: string;
};

const fail = (error: string, state: string | null = null): VerifyResult => ({
  active: false,
  expiry: null,
  basePlan: null,
  state,
  error,
});

export async function verifyPlayToken(purchaseToken: string): Promise<VerifyResult> {
  const raw = process.env["GOOGLE_PLAY_SERVICE_ACCOUNT_JSON"];
  if (!raw) return fail("not_configured");
  let sa: ServiceAccount;
  try {
    sa = JSON.parse(raw) as ServiceAccount;
  } catch {
    return fail("bad_config");
  }
  const token = await getAccessToken(sa);
  const base = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PACKAGE}/purchases`;
  const enc = encodeURIComponent(purchaseToken);
  const res = await fetch(`${base}/subscriptionsv2/tokens/${enc}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    console.error(`Play subscriptionsv2 failed [${res.status}]: ${await res.text()}`);
    return fail(`google_${res.status}`);
  }
  const sub = (await res.json()) as SubV2;
  const state = sub.subscriptionState ?? null;
  const item = (sub.lineItems ?? []).find(
    (li) => li.productId === PRODUCT_ID && BASE_PLANS.has(li.offerDetails?.basePlanId ?? ""),
  );
  if (!item) return fail("no_matching_item", state);

  const expiry = item.expiryTime ?? null;
  const future = !!expiry && new Date(expiry).getTime() > Date.now();
  // ACTIVE / IN_GRACE_PERIOD / CANCELED keep access until expiry; all others are off.
  const entitled =
    future &&
    (state === "SUBSCRIPTION_STATE_ACTIVE" ||
      state === "SUBSCRIPTION_STATE_IN_GRACE_PERIOD" ||
      state === "SUBSCRIPTION_STATE_CANCELED");

  if (entitled && sub.acknowledgementState === "ACKNOWLEDGEMENT_STATE_PENDING") {
    const ack = await fetch(`${base}/subscriptions/${PRODUCT_ID}/tokens/${enc}:acknowledge`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: "{}",
    });
    if (!ack.ok) console.error(`Play acknowledge failed [${ack.status}]: ${await ack.text()}`);
  }

  return { active: entitled, expiry, basePlan: item.offerDetails?.basePlanId ?? null, state };
}
