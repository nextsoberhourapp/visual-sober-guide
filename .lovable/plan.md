# Fix Apple 2.1(a) — iOS app launches Safari

## Root cause (verified, not assumed)

The iOS shell is configured to load `https://visual-sober-guide.lovable.app`
(`capacitor.config.ts`, `server.url`).

That address no longer serves the app directly. Checked live just now:

```text
GET https://visual-sober-guide.lovable.app/
  -> 302 redirect to https://www.nextsoberhourapp.com/
GET https://www.nextsoberhourapp.com/  -> 200 (the real app)
```

On iOS, Capacitor only keeps navigation inside the app for the host listed in
`server.url` (plus anything in `allowNavigation`). Everything else is handed to
the system browser. So at launch the app requests the old address, immediately
gets redirected to a *different* host, and iOS hands that off to Safari —
exactly what the reviewer saw on the iPad. It has nothing to do with device
size; it happens on iPhone and iPad identically.

Nothing in the app code redirects on launch; the only `window.location` calls
are user-tapped links (SMS, Uber, 988, Stripe), which are unaffected.

## The fix

One file: `capacitor.config.ts`.

1. Point `server.url` at the address that actually serves the app:
   `https://www.nextsoberhourapp.com`.
2. Add `server.allowNavigation` listing the app's own hosts
   (`www.nextsoberhourapp.com`, `nextsoberhourapp.com`,
   `visual-sober-guide.lovable.app`) so any future redirect between them stays
   inside the app instead of bouncing to Safari.
3. Add an `ios` section mirroring the existing `android` one (background color
   only) — no behavior change.

Nothing else changes: bundle ID, design, screens, copy, pricing,
subscriptions, product IDs, purchase logic, navigation, branding, the Android
workflow, and every iOS build/signing/upload step in `codemagic.yaml` stay
exactly as they are. Links the user deliberately taps (Stripe, Uber, maps,
phone, SMS) still open outside the app as they do today.

## Testing before you build

- Confirm each allowed address returns 200 with no cross-host redirect.
- Load the app at iPhone and iPad Air (11-inch) viewport sizes and confirm the
  first screen renders and stays put with no external navigation.
- Note: the true device-level check (tapping the icon on an iPad) can only be
  done after a Codemagic build, which I will not start.

## Remaining iOS note

Even after this fix the iOS app loads the live website rather than bundled
files. That is allowed, but it is why a redirect breaks launch — worth keeping
the published address and `server.url` in sync from now on.
