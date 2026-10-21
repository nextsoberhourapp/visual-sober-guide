# Appearance: Light / Dark / System

## Current setup (checked in code)
1. **Dark mode mechanism:** custom, and in practice always dark. `styles.css` declares a class variant (`@custom-variant dark (&:is(.dark *))`), but nothing ever adds `.dark`. The only palette in `:root` is dark, and `html { color-scheme: dark }` is forced. No `dark:` utilities are relied on.
2. **Tokens:** all in `src/styles.css`. Colors in `:root` (oklch), mapped in `@theme inline`. Also `--scrim`, `--scrim-warm`, gradients and shadows tuned for dark.
3. **Hard-coded dark-only colors:**
   - `bg-black/80` overlays in `ui/dialog.tsx`, `ui/sheet.tsx` and `ui/drawer.tsx`. These are fine in both modes.
   - `bg-white/95` logo chip in `visual.tsx`. Fine in both modes.
   - **Main risk:** photo cards (`visual.tsx` PhotoCard and others, plus about 15 routes) put `text-foreground` / `text-muted-foreground` on top of the dark `scrim` over photos. In light mode the foreground turns dark, so that text sits on a dark scrim and can't be read.
   - `__root.tsx` theme-color meta is `#1a1f26`.
4. **Existing theme state / prefers-color-scheme:** none. The only `matchMedia` call is `use-mobile`. There's no saved appearance key.
5. **Native:** `capacitor.config.ts` sets `backgroundColor #1a1f26` for the splash/webview background. There's no StatusBar plugin usage in code. The Android shell loads the live site, so the web change reaches phones on publish. The native background stays dark, which can show a brief dark frame before the page loads in light mode. That's acceptable, and native files stay unchanged.

## Behavior
- Choices: Light, Dark, System. Fresh users get **System**.
- **Existing users keep Dark.** This is a one-time step in the startup script, which runs before any app code. If `nsh.appearance` is missing, the script checks only key *names*: it looks for `nsh.migrations.places-v1` or `nsh.profile`. Neither value is ever read.
  - If either key is present, it saves `dark`.
  - If not, it saves `system`.
  - Saving straight away is the one-time marker, so no separate migration key is needed.
  - The check must run before the root effect writes `nsh.migrations.places-v1`. That effect runs on every first open, so a fresh user would otherwise look like an existing one on their second visit.
  - Known limit: an older install that only saved other keys (for example `nsh.ai-consent`) would get System instead of Dark.
- Stored only in localStorage key `nsh.appearance` (`light` | `dark` | `system`). Nothing goes to the server and no analytics event is sent. Delete Everything already removes `nsh.*`, so the choice resets to System.
- The control lives on the You page under Settings as a 3-option segmented control. A quick toggle elsewhere would be redundant, so there won't be one.

## Startup, no flash
- Add a tiny inline script at the start of `<head>` in `RootShell`. It reads `nsh.appearance`, resolves System through `matchMedia('(prefers-color-scheme: dark)')`, then sets `class="dark"` or `"light"` and `color-scheme` on `<html>` before first paint. The script is wrapped in try/catch and falls back to System.
- `<html>` gets `suppressHydrationWarning` because the class differs from the server render.
- One `theme-color` meta with no `media`, rendered by the server as today's `#1a1f26`. The startup script and `applyAppearance()` set its `content` from the resolved theme (light color or `#1a1f26`). Media-based metas would follow only the phone setting, not an explicit app choice.

## System tracking
`src/lib/appearance.ts` provides `getAppearance()`, `setAppearance()` and `applyAppearance()`. A `matchMedia` change listener is attached in a root `useEffect`, and it re-applies only while the choice is System. The hook reads storage in `useEffect`, never during render.

## CSS
- `:root` keeps today's dark values exactly, along with `color-scheme: dark`. No class means dark, so if the script fails the app looks as it does today.
- A single override block, `:root.light`, holds the light palette and `color-scheme: light`. There's no `.dark` palette block: `.dark` just leaves the defaults in place. The palette uses the same teal/amber hues, darkened enough for AA contrast on light surfaces. Fonts, radius and logo stay unchanged.
- New utility `on-photo`, put on each photo overlay container (the element next to the `scrim` div). It resets `--foreground`, `--muted-foreground` and `--primary` locally to today's dark-mode values, so text inside, including text with no color class such as the Triggers banner, stays light in both modes. The scrims stay dark in both modes.

## Files
- `src/styles.css`: light override block and the `on-photo` utility.
- `src/lib/appearance.ts` (new): read, save, apply, the theme-color update and the System listener.
- `src/routes/__root.tsx`: inline init script, theme-color, listener effect, `suppressHydrationWarning`.
- `src/routes/profile.tsx`: the Appearance control in Settings.
- Add `on-photo` to the overlays in every file that uses `scrim` (24 files):
  - Components: `src/components/visual.tsx`, `MomentResult.tsx`, `SpiritualFlow.tsx`
  - Routes: `activities`, `animals`, `blueprint`, `companion`, `confidence`, `faith`, `flex`, `game-plan`, `gameday`, `hour`, `index`, `leave`, `mocktails`, `nearby`, `pick`, `plus`, `progress`, `stories`, `support`, `triggers`, `win`
  - Class names only.
- `src/__tests__/appearance.test.ts` (new).
- Not touched: privacy, AI, Maps, billing, voice, providers, native files, packages, the database, and `wipe.ts` (already covers `nsh.*`).

## Tests
- A fresh user resolves to System, and System follows the mocked `matchMedia` both ways.
- Light and Dark override the OS setting. Setting a choice writes only `nsh.appearance`.
- Existing installs (with `nsh.migrations.places-v1` or `nsh.profile`) get `dark`, and fresh installs get `system`. The rule checks key names only and never reads values.
- An invalid stored value falls back to System. When the script fails, there's no class and the app stays dark.
- The theme-color meta matches the resolved theme for an explicit Light or Dark choice, even when the phone setting is the opposite.
- The listener re-applies on an OS change only when the choice is System.
- After Delete Everything, the appearance setting is gone and the app is back on System.
- Source check: every `.tsx` file that uses `scrim` also uses `on-photo`, as the same number of times.
- Playwright sweep in forced Light covering all 24 photo-overlay locations: each route's main state, plus the Moment result and the Faith flow card. For each overlay, check that the computed text color is light, and take screenshots of a few to look at.
- The full existing suite still passes.

## Risks
- A missed overlay would show dark text on a dark photo in light mode. The source check and the per-route sweep cover this.
- A brief dark native frame before the page loads in light mode on Android. This is accepted for now and fixing it later needs native changes.
- Overlays drawn by hand without `scrim` wouldn't be caught by the source check. The sweep is the backstop.
