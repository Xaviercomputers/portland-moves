# Portland Moves iOS build guide

Last updated: July 14, 2026

## Current readiness

- Expo iOS bundle identifier: `com.portlandmoves.app`
- App version: `0.3.0`
- Initial iOS build number: `1`
- EAS project: `6e746264-bac1-4e0c-8543-ad56365125ad`
- Internal iOS build profile: `ios-preview`
- Production/TestFlight profile: `production`
- iPhone and iPad layouts enabled
- Foreground location disclosure configured
- App icon validated at 1024 x 1024 with no transparency
- Full iOS Hermes JavaScript export completed successfully on Windows

The Windows computer cannot generate or run Apple's native Xcode project locally. EAS Build supplies a remote Mac for signed iPhone, iPad, and App Store builds.

## After the Apple Account is verified

1. Install the Apple Developer app on the iPhone or iPad.
2. Sign in with `admin@portlandmoves.org` and enroll Nextstop Training & Consulting LLC as a Company/Organization.
3. Use the exact legal entity name and D-U-N-S number `13-421-5853`.
4. Complete Apple's identity review and the annual membership purchase.

## Register direct-test devices

Run this from the project directory:

```powershell
npx.cmd eas-cli@latest device:create
```

Open the registration link on the iPhone 12 and repeat for the iPad. Direct internal builds only install on devices included in the Apple provisioning profile.

## Build the first direct-test iPhone app

```powershell
npx.cmd eas-cli@latest build --platform ios --profile ios-preview
```

EAS will request access to the Apple developer team, create or reuse signing credentials, and produce an install link for registered devices.

## Build for TestFlight and the App Store

After direct-device testing is stable:

```powershell
npx.cmd eas-cli@latest build --platform ios --profile production
npx.cmd eas-cli@latest submit --platform ios --profile production
```

The production build is uploaded to App Store Connect. TestFlight testing, store information, privacy disclosures, screenshots, and App Review are then managed through App Store Connect.

## Required device checks

- Cold launch and resume from the background
- Location permission allowed, denied, and later changed in Settings
- Nearby TriMet and C-TRAN departures
- Main-page and full-page map loading, panning, and pinch zoom
- External transit, destination, and news links
- Weather refresh and offline/error fallbacks
- Safe areas, rotation, iPhone layout, and iPad layout
- VoiceOver labels, text scaling, color contrast, and touch-target sizes

