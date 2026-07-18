<p align="center">
  <img src="assets/branding/portland-moves-icon.png" alt="Portland Moves rose transit icon" width="140">
</p>

<h1 align="center">Portland Moves</h1>

Portland Moves is an independent, Portland-built transit and local-discovery companion for the Portland–Vancouver region. It combines live TriMet and C-TRAN vehicle maps, nearby departures, service alerts, weather, accessible travel preferences, and car-free destination guides in one responsive web and Android experience.

Live site: https://portlandmoves.org/

Google Play: https://play.google.com/store/apps/details?id=org.portlandmoves.app

## OpenAI Build Week

Portland Moves existed before Build Week. During the July 13–21, 2026 submission period, Codex and GPT-5.6 were used to turn it into a substantially more complete regional mobility product. Timestamped commits document the work, including:

- live C-TRAN integration alongside TriMet;
- a location-aware Stop Assistant with nearby stops and arrivals;
- live route details and rider forecasts;
- automatic nearby-arrival loading on native startup;
- clearer service-alert, detour, trip-planning, and source information;
- responsive mobile, foldable, and Safari improvements;
- a focused Explore experience, vision page, privacy pages, and Android launch experience;
- Google Play release preparation and store artwork.

Codex accelerated implementation, debugging, responsive design, Android build recovery, policy documentation, release preparation, and iterative testing. Product decisions were made collaboratively: the founder supplied rider priorities and field-test observations from Portland and Vancouver, while Codex translated them into code, verified behavior, and refined the experience.

## Core features

- Live TriMet and C-TRAN vehicle locations
- Nearby departures using optional device location
- Stop Assistant with a close-up local view
- Transit alerts, closures, detours, and regional news
- Landmark and destination discovery
- Weather and accessibility preferences
- Responsive web experience plus an Android application

## Technology

- Expo and React Native
- React Native Web
- TypeScript
- Leaflet and OpenStreetMap
- TriMet APIs and GTFS/GTFS-realtime data
- C-TRAN public transit data
- Open-Meteo weather data
- OpenAI Codex with GPT-5.6

## Run locally

Requirements: Node.js 20 or newer and npm.

```powershell
npm install
npm run web
```

For Android development, install Android Studio and its SDK, connect a device or start an emulator, then run:

```powershell
npm run android
```

Create the hosted web export with:

```powershell
npm run build
```

## Configuration and data

Do not place private provider credentials directly in a public mobile bundle. Production integrations should use appropriately protected environment configuration or a backend proxy. Government and transit data remains the responsibility of its original publisher and should be verified through the official sources linked within the application.

## Independent project

Portland Moves is operated by Nextstop Training & Consulting LLC. It is not affiliated with, endorsed by, or an official application of TriMet, C-TRAN, Portland Streetcar, Metro, any city or county, or any government or public transportation agency.
