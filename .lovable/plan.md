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
- Two theme-color metas with `media="(prefers-color-scheme: …)"`, plus a script update for an explicit choice.

## System tracking
`src/lib/appearance.ts` provides `getAppearance()`, `setAppearance()` and `applyAppearance()`. A `matchMedia` change listener is attached in a root `useEffect`, and it re-applies only while the choice is System. The hook reads storage in `useEffect`, never during render.

## CSS
- Keep the current dark values exactly, under `:root.dark` (also the default when no class is set).
- Add a light palette under `:root.light`. It uses the same teal/amber hues, darkened enough for AA contrast on light surfaces. Fonts, radius and logo stay unchanged.
- New tokens `--on-photo` / `--on-photo-muted`, always light, plus the `text-on-photo` utility. Text over photo scrims switches to these tokens. The scrims stay dark in both modes so photos keep their look.
- `html { color-scheme }` is driven by the class instead of being forced to dark.

## Files
- `src/styles.css`: light palette, class-scoped dark palette, on-photo tokens.
- `src/lib/appearance.ts` (new): read, save, apply, and the System listener.
- `src/routes/__root.tsx`: inline init script, theme-color metas, listener effect, `suppressHydrationWarning`.
- `src/routes/profile.tsx`: the Appearance control in Settings.
- `src/components/visual.tsx` and the routes with text over photos (about 15, including founding-supporter, animals, confidence, myself, nearby, hour, support, game-plan, flex, activities, stories, blueprint, win, triggers, gameday, faith, VoiceBar): swap `text-foreground` / `text-muted-foreground` for on-photo tokens, only inside photo overlays.
- `src/__tests__/appearance.test.ts` (new).
- Not touched: privacy, AI, Maps, billing, voice, providers, native files, packages, the database, and `wipe.ts` (already covers `nsh.*`).

## Tests
- A fresh user resolves to System, and System follows the mocked `matchMedia` both ways.
- Light and Dark override the OS setting. Setting a choice writes only `nsh.appearance`.
- An invalid stored value falls back to System.
- The init script source sets the class before hydration, and the script doesn't throw when storage is unavailable.
- The listener re-applies on an OS change only when the choice is System.
- After Delete Everything, the appearance setting is gone and the app is back on System.
- The full existing suite still passes.
- Playwright screenshots of Home, You and a photo card page in light, dark and System (emulated light and dark) to check readability, with no flash on reload.

## Risks
- Text over photos is the main risk. Any overlay I miss will be dark text on a dark scrim in light mode. The screenshots across routes are the check for this.
- A brief dark native frame before the page loads in light mode on Android. This is accepted for now and fixing it later needs native changes.
- Existing users suddenly see light mode if their phone is set to light (see Behavior).
