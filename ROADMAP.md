# Portland Moves product roadmap

Last updated: July 16, 2026

## Current stable milestone

- Android preview 0.3.0 (version code 4)
- Live TriMet and C-TRAN vehicle map
- Map panning and pinch zoom working inside the Android app
- Nearby departures, location support, weather, trip-planning links, news, alerts, destinations, and regional links
- July 2026 field checks in Vancouver and Salmon Creek confirmed that location-based C-TRAN stops and routes can appear correctly. A tightly zoomed map may still show no C-TRAN vehicle when the position feed has no active vehicle inside that small viewport, so the interface should distinguish that normal state from a data error.

## Product direction

Portland Moves should be a Portland-area discovery and transit companion, not only a route map. A person should be able to discover somewhere interesting, understand what is happening there, and immediately see how to reach it without driving.

Shared transit data and local content should power the website, Android app, and iPhone/iPad app. Each platform can have an interface designed for its screen rather than simply looking identical.

The default experience should answer "what is useful around me right now?" without requiring the rider to understand stop IDs or manually explore the map. After location permission, Portland Moves should automatically rank nearby routes and directions, surface useful arrivals as cards, and keep the map tightly focused on the rider, relevant stops and approaching vehicles.

OpenStreetMap and Leaflet remain suitable for this stage. The immediate constraint is the nearby-transit ranking and guidance layer, not the base map. A paid map provider should be considered later only when better tiles, geocoding, walking navigation or performance justify the cost.

## Recommended next updates

### 0. Field-test friction fixes

- On Android and iOS, request foreground location early and automatically populate nearby stops, departures, and live vehicles after permission is granted.
- Make the first useful answer visible without requiring the rider to open the map, tap location, select a stop, and inspect route details manually.
- Keep manual map exploration available, but treat it as the deeper view rather than the default path for basic nearby-arrival questions.
- Add a compact "near me now" summary with the closest useful routes, directions, next two arrivals, and a one-tap route detail.
- Consider a future premium tier for seamless live guidance, saved commute notifications, and event/last-trip-home alerts while keeping basic nearby lookup useful for free.
- Explore an events banner or Today section that can surface concerts, sports, food-cart events, closures, and nearby destinations with transit access.

### 1. Weather details

- Make the weather card tappable.
- Open an in-app seven-day forecast with daily high/low temperatures, precipitation, conditions, and transit-oriented advice.
- Use the rider's location after permission is granted; otherwise default to central Portland.
- Include a link to an authoritative full forecast.
- Research licensing before linking to or displaying Weather Channel or Weather Underground data. Prefer an approved weather API or National Weather Service data.

### 2. Consistent navigation

- Provide a clear Back control on every secondary page.
- Support the Android system Back gesture/button consistently.
- Keep Home or Discover accessible from longer destination, events, food-cart, news, and forecast pages.
- Preserve the user's previous scroll position when returning to a page.

### 2A. Trip planning without starting over

- When a rider selects Moda Center, a food cart, event, landmark, or neighborhood, preserve that destination through the entire planning flow.
- With permission, use the rider's current location as the starting point; otherwise let the rider enter or select a starting place.
- Prefill every destination and origin supported by an external regional planner instead of opening a blank planner page.
- Show the selected destination and origin clearly before leaving Portland Moves.
- Research a fully in-app regional journey planner using GTFS schedule data and GTFS-realtime, while retaining an external TriMet planner fallback.
- Support C-TRAN and cross-river trips rather than assuming every trip is TriMet-only.

### 2B. Route and nearest-vehicle view

- Add a Transit section where riders can select a route such as Line 8.
- Use the rider's location to identify nearby stops and the correct inbound/outbound direction.
- Show the nearest relevant bus or train, estimated minutes away, vehicle position on the map, destination sign, and service alerts.
- Let the rider switch directions and choose a different stop when GPS inference is incorrect.
- Combine real-time vehicle positions, trip updates, stop arrivals, static route geometry, and schedules; label estimates clearly when data is delayed or unavailable.

### 3. Portland food-cart guide

- Expand beyond the current Travel Portland overview into a Portland Moves directory.
- List pods and notable independent carts with address, neighborhood, hours when available, cuisine, accessibility notes, official website/social link, and last-verified date.
- Show nearby TriMet or C-TRAN stops and upcoming departures.
- Add a Plan transit trip action for every pod.
- Add filters for neighborhood, cuisine, open now, indoor seating, covered seating, and late night.
- Use multiple permitted sources and direct owner submissions; do not depend on scraping a single directory.
- Continue linking to Travel Portland as a strong general source while building original, maintained Portland Moves listings.

### 4. Events and transit

- Add a dedicated Events section for concerts, festivals, sports, rodeos, museum exhibits, theater, art, community events, and family activities.
- Aggregate events only from sources that provide an API, feed, public calendar, or permission for reuse.
- Store venue, address, start/end time, category, ticket/source link, and source attribution.
- Connect every event to nearby stops, live departures, service alerts, and a prefilled transit trip-planning action.
- Include Today, This weekend, Free, Family, Music, Art, Sports, and Near me filters.
- Add an event detail page with a suggested arrival window and last-trip-home reminder.

### 5. Regional neighborhood discovery

- Turn the current St. Johns and Cathedral Park feature into a larger regional directory.
- Cover Portland quadrants, Gresham, East County, Washington County, Clackamas County, and Vancouver/C-TRAN service areas.
- Keep permanent neighborhood pages while rotating one featured area on the homepage each week.
- Include landmarks, parks, food, events, accessibility information, nearby routes, live departures, and trip-planning actions.
- Make featured-area rotation data-driven so it can change without rebuilding the native apps.

## Later enhancements

- Zoom-based grouping of map vehicle icons to reduce crowding.
- Provider and mode filters for TriMet, C-TRAN, bus, MAX, streetcar, and commuter rail.
- Saved places, favorite events, favorite food carts, and preferred neighborhoods.
- Optional alerts for closures, saved routes, events, and the last practical trip home.
- Native mobile map presentation for smoother performance while retaining the same shared regional data.
- Carefully reviewed Rose City Transit link or partnership; do not rebroadcast or transcribe radio traffic without written permission and legal review.
- Gradually evaluate official data integration for Portland Streetcar, Cherriots, Sandy Area Metro, Columbia Gorge Express, The Wave/NW Connector, POINT and other connecting regional services. Begin with verified official links and promote an agency to live integration only when its data quality and terms support it.

## Sustainable free and premium model

Basic nearby arrivals, live maps, service alerts and trip-planning access should remain free. These are core rider expectations and the trust-building foundation of Portland Moves.

Potential paid features should provide ongoing personalized value rather than hiding essential transit information:

- Saved commute and favorite-route alerts
- Leave-now and leave-in-10-minutes guidance
- Last practical trip home reminders
- Event transit reminders and calendar connections
- Advanced route monitoring and multi-agency commute tools
- Offline saved stop boards
- Enhanced accessibility and low-walk planning when the routing engine can honor those preferences

Do not set pricing or launch subscriptions until the free experience is stable, usage can be measured responsibly and the premium feature set is genuinely useful. A future research range is $2.99 per month or $19.99 per year, subject to store fees, operating costs and rider testing.

## Suggested release order

1. Navigation and seven-day weather
2. Food-cart directory foundation
3. Events directory with transit connections
4. Neighborhood and regional discovery directory
5. Saved items and opt-in notifications
6. Native map and deeper platform-specific design

## Content and trust requirements

- Show the source and last-updated time for changing information.
- Prefer official agencies, venue feeds, owner submissions, and documented APIs.
- Respect licensing, attribution, privacy, and API rate limits.
- Clearly distinguish live data, scheduled data, editorial recommendations, and third-party links.
- Keep location use optional and explain how it improves nearby results.
