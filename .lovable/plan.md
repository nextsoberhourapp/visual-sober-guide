# Audit: why the Apple purchase check never answers on Build 5

No code changed. Findings below come from reading the project, the lockfile, the installed plugin's iOS source, and the iOS build workflow.

## The decisive finding

The iOS code for `isBillingSupported` cannot time out on its own. In the installed plugin (`ios/Sources/NativePurchasesPlugin/NativePurchasesPlugin.swift`, line 72) the whole method is:

```text
isBillingSupported -> resolve({ isBillingSupported: true })
```

It answers instantly, with no network, no StoreKit call, no async work. So a 10-second timeout on the device means the call never reached native code at all. The message went into the Capacitor bridge and nothing on the Apple side was listening — which is exactly what happens when the native plugin is not registered in the installed binary.

That is consistent with everything else you see: "Restore Purchases" shows because the app knows it is running natively (a Capacitor core check), but every purchase method silently hangs because the purchase plugin itself is absent from Build 5.

## Point-by-point answers

1. Installed version: `@capgo/native-purchases` 8.7.0 (confirmed in `node_modules/.../package.json`).
2. In `package.json` as a pinned dependency `"8.7.0"`, and in `bun.lock` with a matching integrity hash. Peer requirement `@capacitor/core >= 8.0.0`; project has Capacitor 8.5.x — compatible, no version conflict (answers item 10).
3./4. Cannot be confirmed for Build 5. The repository contains no `ios/` folder; the iOS project is generated fresh inside every Codemagic run by `npx cap add ios` + `npx cap sync ios`. Nothing in the workflow prints or verifies the plugin list that sync produced, so there is no evidence either way in this project.
5. The plugin ships both a Swift Package (`Package.swift`, product `CapgoNativePurchases`, depends on `capacitor-swift-pm` 8.0.0) and a CocoaPods podspec. Capacitor 8 generates a Swift Package based iOS app (this matches the earlier finding that `App.xcworkspace` does not exist), so it must be picked up through the generated `ios/App/CapApp-SPM/Package.swift`.
6. Should contain it, in theory — but the runtime evidence says Build 5 does not behave as if it does.
7. Not currently observable: the app never asks Capacitor whether the plugin is available, and no such value is recorded in the diagnostics.
8. Yes — `getPluginVersion()` exists in 8.7.0 on both the JS and iOS sides and also resolves instantly with a constant string. It is completely harmless (no StoreKit, no account, no purchase) and is the perfect probe: if it also times out, the plugin is missing from the binary; if it returns "8.7.0", the plugin is present and the problem is elsewhere.
9. The only way a method whose body is a single instant resolve never returns is that the call is not delivered to a registered native plugin.
10. No incompatibility found (see 2).
11. Registration/bridging in the plugin source is correct and complete: `jsName = "NativePurchases"`, and `isBillingSupported`, `getProducts`, `purchaseProduct`, `restorePurchases`, `getPluginVersion` are all declared as promise-returning bridged methods. The plugin requires no extra iOS configuration, entitlement, or Info.plist key. So the gap is in how the binary was assembled, not in the plugin's code.
12. Nothing was modified: product IDs, prices, App Store Connect, `server.url`, Android, signing, Codemagic, and unrelated code are untouched.

## What I have NOT proved

I cannot prove from here which of these produced a plugin-free binary, because Build 5's generated iOS project does not exist in this repo and the build log does not record it:

- the archive step builds `App.xcodeproj` directly; if the generated Swift Package products were not linked, the app ships without the plugin
- `cap sync ios` may have run before the plugin was present, or may have skipped it silently
- a Swift Package resolution failure during the archive that did not fail the build

## Recommended next step (for your approval, not done)

Two small, safe additions that turn this from inference into proof on the next build:

1. Build-time proof, in `codemagic.yaml` only: after `cap sync ios`, print the synced plugin list and grep the generated `CapApp-SPM/Package.swift` for `CapgoNativePurchases`, and after the archive, grep the built binary for the `NativePurchases` symbol. Fail the build loudly if it is missing. Nothing about signing, versions, or the build itself changes.
2. Runtime proof, in `src/lib/iap.ts` only: before the billing check, record `Capacitor.isPluginAvailable("NativePurchases")` and a short `getPluginVersion()` probe into the existing temporary diagnostics box.

Together these say definitively, on the very next TestFlight build, whether the plugin is in the binary. If the build-time check fails, the fix is in the iOS project generation/linking step and nothing else.
