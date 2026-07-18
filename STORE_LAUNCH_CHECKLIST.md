# Portland Moves beta and store launch checklist

Last updated: July 14, 2026

## Goal

Release Portland Moves first as stable Android and iOS beta builds, then publish through Google Play and Apple's App Store under Nextstop Training & Consulting LLC.

## Organization identity

- Legal entity: Nextstop Training & Consulting LLC
- D-U-N-S number: 13-421-5853
- Product website: https://portlandmoves.org
- Verified public support email: support@portlandmoves.org (forwards to the organization inbox)
- Verified private administration email: admin@portlandmoves.org (forwards to the organization inbox)
- Confirm the LLC name, headquarters address, phone number, and D&B profile match the information submitted to Apple and Google.

## Apple Developer Program — user action required

- [ ] Complete creation of the organization-controlled Apple Account using admin@portlandmoves.org (email verified; phone verification temporarily pending).
- [ ] Enable two-factor authentication and ensure legal name, address, phone, trusted number, and trusted device are current.
- [x] Verify that support@portlandmoves.org and admin@portlandmoves.org can receive mail through Cloudflare Email Routing.
- [ ] Install the Apple Developer app on the iPhone or iPad.
- [ ] Start enrollment and select Company/Organization.
- [ ] Submit the exact legal entity name, D-U-N-S number, headquarters information, public website, work email, and signing-authority confirmation.
- [ ] Complete Apple's identity verification and pay the $99 annual membership after approval.
- [ ] Keep the Apple Account recovery information and payment receipt safely stored.

## iPhone and iPad beta — after Apple approval

- [x] iOS bundle identifier configured: com.portlandmoves.app
- [x] iPad support enabled.
- [x] App icon configured.
- [x] Foreground-location permission explanation configured.
- [x] iOS build number and export-compliance declaration configured.
- [x] Dedicated EAS iOS internal-preview profile configured.
- [ ] Register the iPhone 12 with Expo using `eas device:create`.
- [ ] Register the iPad before the first ad-hoc build so both device IDs are included in the provisioning profile.
- [ ] Create an EAS iOS preview build.
- [ ] Enable iOS Developer Mode on each device when prompted for an internal build.
- [ ] Install and test navigation, map gestures, location, nearby arrivals, weather, links, safe areas, rotation, and tablet layout.
- [ ] Test a TestFlight build after the direct-device beta is stable.

## Google Play organization account — user action required

- [ ] Create a Google Play Console organization account using an organization-controlled Google Account.
- [ ] Pay the one-time $25 registration fee.
- [ ] Link and verify the organization's Google Payments profile.
- [ ] Provide D-U-N-S information and requested organization/identity documents.
- [ ] Verify the public developer email and organization phone number.
- [ ] Verify ownership of https://portlandmoves.org when requested.
- [ ] Enable two-step verification and securely store account recovery information and the registration receipt.

## Store and policy material — required before public release

- [x] Publish the completed Portland Moves privacy policy at `https://portlandmoves.org/privacy-policy/`.
- [x] Publish the completed support/contact page at `https://portlandmoves.org/support` using support@portlandmoves.org.
- [ ] Perform a data-flow audit covering location, TriMet requests, C-TRAN requests, weather requests, web content, diagnostics, and any future notifications/accounts.
- [ ] Complete Google Play Data safety answers from the verified data flow.
- [ ] Complete Apple App Privacy answers from the verified data flow.
- [ ] Confirm third-party API, imagery, map-tile, and attribution requirements.
- [x] Write the store title, short description, full description, policy-review note, and release notes in `PLAY_STORE_LISTING.md`.
- [ ] Capture current phone and tablet screenshots without private information.
- [ ] Prepare a feature graphic for Google Play and required Apple screenshots.
- [ ] Choose category, content rating, age rating, countries/regions, and whether the app is free.
- [ ] Add reviewer notes explaining location use and how to test live transit features.

## Android beta and production

- [x] Stable Android preview build 0.3.0 (version code 4).
- [x] Tested successfully on Galaxy Z Fold 7.
- [x] Create and verify the Google Play organization developer account for Nextstop Training & Consulting LLC.
- [x] Create the Portland Moves Google Play app record with package name `org.portlandmoves.app`.
- [x] Align the Expo Android package name with the permanent Google Play package name.
- [x] Build signed production Android App Bundle 0.4.0 (version code 5).
- [ ] Upload to the Play Console internal testing track.
- [ ] Test installation and updates through Google Play.
- [ ] Resolve automated pre-launch, policy, accessibility, and device-compatibility findings.
- [ ] Promote to closed/open testing or production after final review.

## Apple beta and production

- [ ] Create the Portland Moves app record in App Store Connect.
- [ ] Create the signed production iOS build through EAS.
- [ ] Upload with EAS Submit and distribute through TestFlight.
- [ ] Test on both iPhone 12 and iPad.
- [ ] Complete App Review information and submit for review.

## Release gate

Do not submit publicly until both platforms pass these checks:

- No startup crash or blank screen.
- Map loads, pans, and zooms reliably.
- Location denial has a clear fallback.
- All Back, Home, external-link, and trip-planning paths work.
- No destination action opens a misleading blank or reset workflow without warning.
- Live/scheduled data and update times are labeled accurately.
- Privacy policy and store disclosures match the app's real behavior.
- Support email and website are operational.
