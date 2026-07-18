# Portland Moves design foundation

Portland Moves should feel calm, local, useful and trustworthy. The product opens with the rider's immediate question—what is near me and when is it coming—then makes room for regional discovery.

## Product hierarchy

1. **Now:** Stop Assistant, nearby departures, live vehicles and alerts.
2. **Next:** trip planning, route details, weather and travel preferences.
3. **Explore:** destinations, events, food carts and neighborhood guides.
4. **Purpose:** vision, about, regional links, support and privacy.

## Visual language

- Evergreen signals Portland, movement and trust.
- Rose is reserved for primary actions and emphasis.
- River blue identifies weather and regional information.
- Cream and white keep dense live information readable.
- Photography belongs in editorial discovery areas, not behind essential controls.
- Controls use 12px radii, cards 20px and feature panels 28px.
- Pages use a restrained spacing scale from `theme.ts` rather than one-off values.

## Interaction principles

- Put Stop Assistant within one tap from every major page.
- Show useful nearby information before asking a rider to search.
- Use plain labels, large touch targets and visible focus/contrast.
- Reflow layouts across phone, foldable, tablet and desktop widths.
- Avoid motion that delays information or ignores reduced-motion preferences.
- Keep LCP, INP and CLS within Google's Core Web Vitals targets.

The tokens in `theme.ts` are shared by web, Android and iOS. New screens should adopt them first; existing screens can migrate during normal feature work.
