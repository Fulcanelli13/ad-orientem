# Ad Orientem · Native Mobile Release Runbook (iOS & Android)

All native builds run **locally** (strictly `$0` GitHub Actions spend; no Android/iOS build workflows are configured in `.github/workflows/`).

## Bundle Modes

| Command | Output | Approx. Size | Use Case |
| --- | --- | --- | --- |
| `npm run mobile:build` | `dist/mobile-web` | ~108 MB | **Default · Store-ready** (under Google Play / App Store 200 MB cellular limit). Hydrates high-res Sacred Atlas covers (481 places, 149 venues) online from `https://fulcanelli13.github.io/ad-orientem/` while keeping bundled thumbnails offline. |
| `npm run mobile:build:full` | `dist/mobile-web` | ~234 MB | **Full local / air-gapped sideload** or Play Asset Delivery pack containing all 481 high-res place covers and 149 venue covers inside the bundle. |

> **App metadata:** `capacitor.config.json` uses `appId: "org.adorientem.app"`, `appName: "Ad Orientem"`, `webDir: "dist/mobile-web"`, and dark theme `#080c12`. The native bridge (`app/src/app/native-bridge.js`) is a no-op on web/GitHub Pages and wires StatusBar styling and Android hardware back navigation inside native WebViews.

---

## First-Time Capacitor Install (Local Only)

```bash
npm install -D @capacitor/cli @capacitor/core @capacitor/android @capacitor/ios @capacitor/app @capacitor/status-bar @capacitor/splash-screen
```

---

## Android Build (Windows / Linux / macOS)

**Prerequisites:** JDK 17, Android Studio with Android SDK Platform 34+ & Build Tools.

```bash
npm run mobile:build
npx cap add android          # first time only
npm run mobile:android       # rebuilds dist/mobile-web, syncs, opens Android Studio
```

In Android Studio:
1. Verify app icons from `app/assets/pwa/ao-install-512.png` (or run `@capacitor/assets`).
2. **Build → Generate Signed Bundle / APK → Android App Bundle (`.aab`)**.
3. Upload the signed `.aab` to Google Play Console (Internal Testing → Production).

---

## iOS Build (macOS Only)

**Prerequisites:** macOS with Xcode 15+, CocoaPods, Apple Developer Program membership.

```bash
npm run mobile:build
npx cap add ios              # first time only
npm run mobile:ios           # rebuilds dist/mobile-web, syncs, opens Xcode
```

In Xcode:
1. Select the `App` target → **Signing & Capabilities** → choose your Team and confirm bundle ID `org.adorientem.app`.
2. Add the app icon set generated from `app/assets/pwa/ao-install-512.png` and `ao-touch-180.png`.
3. Select **Any iOS Device (arm64)** → **Product → Archive** → **Distribute App → TestFlight / App Store Connect**.

---

## Pre-Submission Editorial & Store Checklist

- [ ] Confirm **9 November** (Dedication of the Lateran Basilica) preface against a printed 1962 Missal.
- [ ] Confirm release posture for review-only guides (**St Pius X** / **Monsieur le Chanoine**, PRs #1551 / #1489).
- [ ] Review the **141 provisional French Formation titles** with a French-speaking theologian.
- [ ] Fill in legal name, support email, postal address, and pricing in the Store Listing Kit & Privacy Policy (`app/privacy.html`).
- [ ] Re-check offline pack downloads and Android hardware back navigation on a physical device.
