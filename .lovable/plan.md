# Fix Apple Rejection 2.1(a): iOS app launches Safari instead of opening in-app

## Confirmed root cause (verified by live test this turn)

- The iOS shell loads `https://visual-sober-guide.lovable.app` from `capacitor.config.ts` → `server.url`.
- Live check: that URL responds with a cross-host redirect to `https://www.nextsoberhourapp.com/`.
- Because the first navigation leaves the WebView's original host, iOS hands it to Safari → "the app launched to Safari" (Guideline 2.1(a)).
- `https://www.nextsoberhourapp.com` itself loads directly: status 200, zero redirects — safe as the launch host.
- `https://nextsoberhourapp.com` (apex) does not resolve yet (DNS pending); included in the allowlist anyway per scope, harmless.

## Change — file: `capacitor.config.ts` ONLY

### 1. `server.url`

```diff
- url: "https://visual-sober-guide.lovable.app",
+ url: "https://www.nextsoberhourapp.com",
```

### 2. Add `server.allowNavigation` (same `server` block)

```ts
server: {
  url: "https://www.nextsoberhourapp.com",
  allowNavigation: [
    "www.nextsoberhourapp.com",
    "nextsoberhourapp.com",
    "visual-sober-guide.lovable.app",
  ],
  androidScheme: "https",
  cleartext: false,
},
```

Capacitor's `allowNavigation` entries are hostnames; keeping navigation between the app's own domains inside the WebView instead of opening Safari.

## What stays untouched

- Bundle ID `com.mmlegacyholdings.nextsoberhour`, app name, `webDir`, `androidScheme`, `cleartext`, background colors, Android config.
- All app screens, copy, pricing, subscriptions, product IDs, purchase logic, navigation, branding.
- Intentional external links (Stripe, Uber, Lyft, Maps directions, phone/SMS, emergency links) — they still open outside the app; `allowNavigation` only covers the three app domains above.
- Codemagic signing, build-number logic, archive/export, App Store Connect upload. Android workflow untouched.
- No new plugins, no permission changes.

## Verification before build (no Codemagic build started)

- Re-run live checks: `https://www.nextsoberhourapp.com` → 200, no redirect; apex noted as DNS-pending; old Lovable host still cross-host redirects (now no longer the launch URL).
- Playwright against the live site at iPhone (390×844) and iPad Air 11-inch (820×1180) viewports: first screen renders, no external navigation on startup.
- Explicit note: a true device-level iOS launch test requires a new native build installed on a device — not claimed here.

## Deliverables

Report: confirmed root cause, exact file changed, exact config values, final `server.url`, final `allowNavigation`, confirmation no unrelated files changed, any remaining iOS warnings.
