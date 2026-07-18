import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AboutPage from './AboutPage';
import LinksPage from './LinksPage';
import DestinationPage, { DestinationKind } from './DestinationPage';
import PreferencesPage from './PreferencesPage';
import LiveMapPage from './LiveMapPage';
import NewsPage from './NewsPage';
import PrivacyPage from './PrivacyPage';
import SupportPage from './SupportPage';
import ForecastPage from './ForecastPage';
import RouteDetailPage from './RouteDetailPage';
import StopAssistantPanel from './StopAssistantPanel';
import VisionPage from './VisionPage';
import ExplorePage from './ExplorePage';
import {
  ImageBackground,
  Image,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

const photos = {
  hero: require('./assets/images/portland-mount-hood.jpg'),
  appPromotion: require('./store-assets/play-store-0.5.0-polished/feature-graphic.png'),
};

type PageView = 'home' | 'about' | 'vision' | 'explore' | 'links' | 'destination' | 'preferences' | 'map' | 'news' | 'privacy' | 'support' | 'forecast' | 'route';
type WeatherCard = { temperature: string; title: string; guidance: string; icon: React.ComponentProps<typeof Ionicons>['name']; updated: string };
type PlannerPlace = { label: string; detail: string; destination: string; icon: React.ComponentProps<typeof Ionicons>['name'] };
type ServiceAlertSummary = { count: number; summary: string; updated: string };

const initialWeather: WeatherCard = { temperature: '--°', title: 'Checking Portland weather…', guidance: 'Live conditions help us favor comfortable waits and transfers.', icon: 'partly-sunny-outline', updated: 'Connecting' };

function conditionFor(code: number) {
  if (code === 0) return { label: 'Clear skies', icon: 'sunny-outline' as const };
  if (code <= 3) return { label: 'Cloudy skies', icon: 'cloudy-outline' as const };
  if (code === 45 || code === 48) return { label: 'Foggy conditions', icon: 'cloud-outline' as const };
  if (code >= 51 && code <= 67) return { label: 'Rain in Portland', icon: 'rainy-outline' as const };
  if (code >= 71 && code <= 77) return { label: 'Snow in Portland', icon: 'snow-outline' as const };
  if (code >= 80 && code <= 82) return { label: 'Rain showers nearby', icon: 'rainy-outline' as const };
  if (code >= 95) return { label: 'Storms near Portland', icon: 'thunderstorm-outline' as const };
  return { label: 'Changing conditions', icon: 'partly-sunny-outline' as const };
}
function initialView(): { page: PageView; destination: DestinationKind } {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !window.location) return { page: 'home', destination: 'waterfront' };
  const params = new URLSearchParams(window.location.search);
  const page = params.get('page');
  const destination = params.get('destination');
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path === '/privacy' || path === '/privacy-policy') return { page: 'privacy', destination: 'waterfront' };
  if (path === '/support') return { page: 'support', destination: 'waterfront' };
  if (path === '/vision') return { page: 'vision', destination: 'waterfront' };
  if (path === '/explore') return { page: 'explore', destination: 'waterfront' };
  if (page === 'about' || page === 'vision' || page === 'explore' || page === 'links' || page === 'preferences' || page === 'map' || page === 'news' || page === 'privacy' || page === 'support' || page === 'forecast') return { page, destination: 'waterfront' };
  if (page === 'destination' && (destination === 'waterfront' || destination === 'food' || destination === 'stjohns')) return { page, destination };
  return { page: 'home', destination: 'waterfront' };
}

type NearbyArrival = { id: string; route: string; routeId: string; to: string; stop: string; stopId?: string; lat?: number; lng?: number; min: number; color: string; live: boolean; detoured?: boolean; provider?: 'TriMet' | 'C-TRAN' };
type CtranStop = { id: string; name: string; lat: number; lng: number };
type CtranRoute = { short: string; long: string; color: string };
type TrimetStop = { id: string; name: string; lat: number; lng: number };
type TrimetRoute = { short: string; long: string; color: string; type: number };
const ctranData = require('./assets/data/ctran.json') as { stops: CtranStop[]; routes: Record<string, CtranRoute> };
const trimetData = require('./assets/data/trimet.json') as { stops: TrimetStop[]; routes: Record<string, TrimetRoute> };
const ctranRoute48 = require('./assets/data/ctran-route48-schedule.json') as {
  trips: Record<string, { service: string; headsign: string; direction: number }>;
  times: Array<{ trip: string; stop: string; time: string; sequence: number }>;
  services: Record<string, { days: number[]; start: string; end: string }>;
  exceptions: Array<{ service: string; date: string; type: number }>;
};
const PORTLAND_WEATHER_POINT = { lat: 45.5152, lng: -122.6784, label: 'Portland' };

function distanceMeters(lat1: number, lng1: number, lat2: number, lng2: number) {
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const dLat = radians(lat2 - lat1);
  const dLng = radians(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function regionalApi(path: string) {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !window.location) return `https://portlandmoves.org${path}`;
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') return `https://portlandmoves.org${path}`;
  return path;
}

function route48ScheduledArrivals(stopIds: Set<string>) {
  const now = new Date();
  const dateKey = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const secondsNow = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const exceptionMap = new Map(ctranRoute48.exceptions.filter((item) => item.date === dateKey).map((item) => [item.service, item.type]));
  const activeService = (serviceId: string) => {
    const exception = exceptionMap.get(serviceId);
    if (exception === 1) return true;
    if (exception === 2) return false;
    const service = ctranRoute48.services[serviceId];
    return !!service && dateKey >= service.start && dateKey <= service.end && service.days[now.getDay()] === 1;
  };
  return ctranRoute48.times.flatMap((item) => {
    if (!stopIds.has(String(item.stop))) return [];
    const trip = ctranRoute48.trips[item.trip];
    if (!trip || !activeService(trip.service)) return [];
    const [hours, minutes, seconds] = item.time.split(':').map(Number);
    const until = hours * 3600 + minutes * 60 + seconds - secondsNow;
    if (until < 0 || until > 3600) return [];
    return [{ tripId: item.trip, stopId: item.stop, min: Math.max(0, Math.round(until / 60)), headsign: trip.headsign || 'Route 48' }];
  });
}

const destinationTiles: Array<{ kind: DestinationKind; eyebrow: string; title: string; detail: string; icon: React.ComponentProps<typeof Ionicons>['name'] }> = [
  { kind: 'waterfront', eyebrow: 'WATERFRONT', title: 'Summer evening downtown', detail: '12 min by MAX · Direct', icon: 'water-outline' },
  { kind: 'food', eyebrow: 'TASTE PORTLAND', title: 'Food carts worth the trip', detail: '16 min · 4 min walk', icon: 'restaurant-outline' },
  { kind: 'stjohns', eyebrow: 'NORTH PORTLAND', title: 'St. Johns & Cathedral Park', detail: '38 min · One transfer', icon: 'leaf-outline' },
];

const plannerPlaces: PlannerPlace[] = [
  { label: 'Moda Center', detail: 'Rose Quarter', destination: 'Moda Center, 1 N Center Court St, Portland, OR 97227', icon: 'basketball-outline' },
  { label: 'Powell’s City of Books', detail: 'Pearl District', destination: 'Powells City of Books, 1005 W Burnside St, Portland, OR 97209', icon: 'book-outline' },
  { label: 'Portland International Airport', detail: 'PDX Airport', destination: 'Portland International Airport, 7000 NE Airport Way, Portland, OR 97218', icon: 'airplane-outline' },
  { label: 'Pioneer Courthouse Square', detail: 'Downtown Portland', destination: 'Pioneer Courthouse Square, 701 SW 6th Ave, Portland, OR 97205', icon: 'business-outline' },
  { label: 'Oregon Zoo', detail: 'Washington Park', destination: 'Oregon Zoo, 4001 SW Canyon Rd, Portland, OR 97221', icon: 'paw-outline' },
  { label: 'OMSI', detail: 'Central Eastside', destination: 'OMSI, 1945 SE Water Ave, Portland, OR 97214', icon: 'flask-outline' },
  { label: 'Portland Saturday Market', detail: 'Old Town Waterfront', destination: 'Portland Saturday Market, 2 SW Naito Pkwy, Portland, OR 97204', icon: 'storefront-outline' },
  { label: 'Cathedral Park', detail: 'St. Johns', destination: 'Cathedral Park, N Edison St and Pittsburg Ave, Portland, OR 97203', icon: 'leaf-outline' },
  { label: 'Vancouver Waterfront', detail: 'Vancouver, Washington', destination: 'Vancouver Waterfront, 695 Waterfront Way, Vancouver, WA 98660', icon: 'water-outline' },
];

function Brand({ onPress }: { onPress?: () => void }) {
  return (
    <TouchableOpacity style={styles.brand} onPress={onPress} accessibilityLabel="Portland Moves home">
      <View style={styles.brandMark}><Ionicons name="rose-outline" size={21} color="#FFF" /></View>
      <View><Text style={styles.brandName}>PORTLAND</Text><Text style={styles.brandSub}>MOVES</Text></View>
    </TouchableOpacity>
  );
}

function Arrival({ item, onPress }: { item: NearbyArrival; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.arrival} activeOpacity={0.75} onPress={onPress} accessibilityRole="button" accessibilityLabel={`${item.route} to ${item.to}, ${item.min} minutes`}>
      <View style={[styles.routeBadge, { backgroundColor: item.color }]}><Text style={styles.routeBadgeText}>{item.route}</Text></View>
      <View style={styles.arrivalInfo}>
        <Text style={styles.arrivalTo}>{item.to}</Text>
        <Text style={styles.metaText}>{item.provider ? `${item.provider} · ` : ''}{item.stop}</Text>
      </View>
      <View style={styles.liveWrap}>
        <View style={styles.minuteLine}><Text style={styles.minute}>{item.min}</Text><Text style={styles.minuteUnit}> min</Text></View>
        <View style={styles.statusLine}><View style={[styles.statusDot, !item.live && styles.statusDotMuted]} /><Text style={styles.statusText}>{item.detoured ? 'Detour' : item.live ? 'Live' : 'Scheduled'}</Text></View>
      </View>
      <Ionicons name="chevron-forward" size={17} color="#9AA6A2" />
    </TouchableOpacity>
  );
}

function AppContent() {
  const initial = initialView();
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  const [query, setQuery] = useState('');
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('Discover');
  const [pageScrollEnabled, setPageScrollEnabled] = useState(true);
  const [pageView, setPageView] = useState<PageView>(initial.page);
  const [destination, setDestination] = useState<DestinationKind>(initial.destination);
  const [positions, setPositions] = useState<Record<string, number>>({});
  const [weather, setWeather] = useState<WeatherCard>(initialWeather);
  const [arrivals, setArrivals] = useState<NearbyArrival[]>([]);
  const [selectedArrival, setSelectedArrival] = useState<NearbyArrival | null>(null);
  const [mapFocus, setMapFocus] = useState<{ routeId: string; routeLabel: string; provider?: 'TriMet' | 'C-TRAN' } | null>(null);
  const [nearbyLabel, setNearbyLabel] = useState('Downtown Portland');
  const [hasUserLocation, setHasUserLocation] = useState(false);
  const [displayPoint, setDisplayPoint] = useState(PORTLAND_WEATHER_POINT);
  const [nearbyStatus, setNearbyStatus] = useState('Connecting to regional transit…');
  const [serviceAlerts, setServiceAlerts] = useState<ServiceAlertSummary>({ count: 0, summary: 'Checking current TriMet service alerts…', updated: 'Connecting' });
  const nearbyPoint = useRef({ lat: 45.5188, lng: -122.6793 });
  const scrollRef = useRef<ScrollView>(null);

  const loadNearby = useCallback(async (lat = nearbyPoint.current.lat, lng = nearbyPoint.current.lng) => {
    const appId = process.env.EXPO_PUBLIC_TRIMET_APP_ID;
    const nearbyTrimetStops = trimetData.stops.map((stop) => ({ ...stop, distance: distanceMeters(lat, lng, stop.lat, stop.lng) })).filter((stop) => stop.distance <= 1200).sort((a, b) => a.distance - b.distance).slice(0, 10);
    const nearbyCtranStops = ctranData.stops.map((stop) => ({ ...stop, distance: distanceMeters(lat, lng, stop.lat, stop.lng) })).filter((stop) => stop.distance <= 3000).sort((a, b) => a.distance - b.distance).slice(0, 8);
    const trimetStopIds = nearbyTrimetStops.map((stop) => stop.id).join(',');
    const [trimetResult, ctranResult] = await Promise.allSettled([
      appId && trimetStopIds ? fetch(`https://developer.trimet.org/ws/v2/arrivals?locIDs=${encodeURIComponent(trimetStopIds)}&minutes=60&arrivals=4&appID=${encodeURIComponent(appId)}`).then((response) => { if (!response.ok) throw new Error('TriMet arrivals request failed'); return response.json(); }) : Promise.resolve(null),
      fetch(regionalApi('/api/ctran/trips')).then((response) => { if (!response.ok) throw new Error('C-TRAN nearby request failed'); return response.json(); }),
    ]);
    const combined: NearbyArrival[] = [];
    const ctranStopMap = new Map(nearbyCtranStops.map((stop) => [String(stop.id), stop]));
    let trimetStops = 0;
    let updated = Date.now();
    if (trimetResult.status === 'fulfilled' && trimetResult.value) {
      const result = trimetResult.value.resultSet || {};
      const locations = Array.isArray(result.location) ? result.location : result.location ? [result.location] : [];
      const rawArrivals = Array.isArray(result.arrival) ? result.arrival : result.arrival ? [result.arrival] : [];
      const rawRoutes = Array.isArray(result.route) ? result.route : result.route ? [result.route] : [];
      const fallbackStops = new Map(nearbyTrimetStops.map((stop) => [String(stop.id), stop]));
      const locationMap = new Map(locations.map((location: any) => [String(location.id || location.locid), location]));
      const routeMap = new Map(rawRoutes.map((route: any) => [String(route.id || route.route), route]));
      trimetStops = locations.length || nearbyTrimetStops.length;
      updated = Number(result.queryTime || updated);
      rawArrivals.forEach((arrival: any) => {
        const time = Number(arrival.estimated || arrival.scheduled || 0);
        const minutes = Math.max(0, Math.round((time - updated) / 60000));
        const stopId = String(arrival.locid || '');
        const location: any = locationMap.get(stopId) || fallbackStops.get(stopId);
        const routeId = String(arrival.route || '');
        const route: any = routeMap.get(routeId) || trimetData.routes[routeId];
        const isRail = String(route?.routeSubType || '') === 'Light Rail' || Number(route?.type) === 0;
        const routeLabel = isRail ? `MAX ${String(arrival.shortSign || '').replace(/^.*?(Blue|Red|Green|Orange|Yellow).*$/i, '$1')}` : String(route?.short || arrival.route);
        if (time && minutes <= 60) combined.push({ id: `trimet-${arrival.id}`, route: routeLabel, routeId, to: String(arrival.shortSign || arrival.fullSign || route?.long || 'In service'), stop: String(location?.desc || location?.name || `Stop ${stopId}`), stopId, lat: Number(location?.lat), lng: Number(location?.lng), min: minutes, color: String(route?.color || (arrival.routeColor ? `#${arrival.routeColor}` : '#3D705B')), live: arrival.status === 'estimated', detoured: !!arrival.detoured, provider: 'TriMet' });
      });
    }
    if (ctranResult.status === 'fulfilled') {
      updated = Math.max(updated, Number(ctranResult.value.updated || 0) * 1000);
      const trips = Array.isArray(ctranResult.value.trips) ? ctranResult.value.trips : [];
      trips.forEach((trip: any) => {
        const route = ctranData.routes[String(trip.routeId)] || { short: String(trip.routeId), long: 'C-TRAN service', color: '#197D6A' };
        (trip.stops || []).forEach((update: any) => {
          const stop = ctranStopMap.get(String(update.stopId));
          const epoch = Number(update.arrival || update.departure || 0) * 1000;
          if (!stop || !epoch) return;
          const minutes = Math.max(0, Math.round((epoch - Date.now()) / 60000));
          if (minutes <= 60) combined.push({ id: `ctran-${trip.id}-${update.stopId}`, route: `C-TRAN ${route.short || trip.routeId}`, routeId: String(trip.routeId), to: route.long || 'C-TRAN service', stop: stop.name, stopId: String(update.stopId), lat: stop.lat, lng: stop.lng, min: minutes, color: route.color || '#197D6A', live: true, provider: 'C-TRAN' });
        });
      });
    }
    route48ScheduledArrivals(new Set(ctranStopMap.keys())).forEach((scheduled) => {
      const stop = ctranStopMap.get(String(scheduled.stopId));
      if (!stop) return;
      const duplicate = combined.some((arrival) => arrival.provider === 'C-TRAN' && arrival.stop === stop.name && Math.abs(arrival.min - scheduled.min) <= 2);
      if (!duplicate) combined.push({ id: `ctran-scheduled-${scheduled.tripId}-${scheduled.stopId}`, route: 'C-TRAN 48', routeId: '048', to: scheduled.headsign, stop: stop.name, stopId: String(scheduled.stopId), lat: stop.lat, lng: stop.lng, min: scheduled.min, color: '#3777BC', live: false, provider: 'C-TRAN' });
    });
    const next = combined.sort((a, b) => a.min - b.min).slice(0, 24);
    setArrivals(next);
    const stopCount = trimetStops + nearbyCtranStops.length;
    if (next.length) setNearbyStatus(`${stopCount} regional stops · Updated ${new Date(updated).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`);
    else if (nearbyCtranStops.length) setNearbyStatus(`${nearbyCtranStops.length} C-TRAN stops nearby · No departure in the next hour`);
    else if (lat > 45.72) setNearbyStatus('No fixed-route stop nearby · C-TRAN The Current may serve this area');
    else setNearbyStatus('No TriMet or C-TRAN fixed-route stops found within about 2 miles.');
  }, []);

  const useMyLocation = async () => {
    setNearbyStatus('Requesting your location…');
    if (Platform.OS !== 'web') {
      try {
        const permission = await Location.requestForegroundPermissionsAsync();
        if (permission.status !== 'granted') { setNearbyStatus('Location permission was not granted. Showing downtown instead.'); return; }
        const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        nearbyPoint.current = { lat: position.coords.latitude, lng: position.coords.longitude };
        setNearbyLabel('Near your current location');
        setHasUserLocation(true);
        setDisplayPoint({ lat: position.coords.latitude, lng: position.coords.longitude, label: 'your current location' });
        loadNearby(position.coords.latitude, position.coords.longitude);
      } catch {
        setNearbyStatus('Your location could not be read. Please try again.');
      }
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) { setNearbyStatus('Location is not available on this device.'); return; }
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      nearbyPoint.current = { lat: coords.latitude, lng: coords.longitude };
      setNearbyLabel('Near your current location');
      setHasUserLocation(true);
      setDisplayPoint({ lat: coords.latitude, lng: coords.longitude, label: 'your current location' });
      loadNearby(coords.latitude, coords.longitude);
    }, () => setNearbyStatus('Location permission was not granted. Showing downtown instead.'), { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  };

  useEffect(() => {
    loadNearby();
    const refresh = setInterval(() => loadNearby(), 30 * 1000);
    return () => clearInterval(refresh);
  }, [loadNearby]);

  useEffect(() => {
    let active = true;
    const loadAlerts = async () => {
      const appId = process.env.EXPO_PUBLIC_TRIMET_APP_ID;
      if (!appId) return;
      try {
        const response = await fetch(`https://developer.trimet.org/ws/v2/alerts?appID=${encodeURIComponent(appId)}`);
        if (!response.ok) throw new Error('TriMet alerts request failed');
        const data = await response.json();
        const raw = data.resultSet?.alert;
        const alerts = Array.isArray(raw) ? raw : raw ? [raw] : [];
        const alertText = (alert: any) => String(alert?.header_text || alert?.description_text || alert?.desc || '').trim();
        const priorityWords = /closed|closure|no service|suspended|disruption|detour|delay|shuttle|blocked/i;
        const priority = alerts.find((alert: any) => priorityWords.test(alertText(alert))) || alerts[0];
        const summary = alertText(priority) || 'Open news and alerts for current service information.';
        if (active) setServiceAlerts({ count: alerts.length, summary, updated: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) });
      } catch {
        if (active) setServiceAlerts({ count: 0, summary: 'Service alerts are temporarily unavailable.', updated: 'Try again shortly' });
      }
    };
    loadAlerts();
    const refresh = setInterval(loadAlerts, 2 * 60 * 1000);
    return () => { active = false; clearInterval(refresh); };
  }, []);

  useEffect(() => {
    let active = true;
    const loadWeather = async () => {
      try {
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${PORTLAND_WEATHER_POINT.lat}&longitude=${PORTLAND_WEATHER_POINT.lng}&current=temperature_2m,weather_code,precipitation&hourly=precipitation_probability&temperature_unit=fahrenheit&timezone=America%2FLos_Angeles&forecast_days=1`);
        if (!response.ok) throw new Error('Weather request failed');
        const data = await response.json();
        const current = data.current || {};
        const condition = conditionFor(Number(current.weather_code ?? 3));
        const times: string[] = data.hourly?.time || [];
        const chances: number[] = data.hourly?.precipitation_probability || [];
        const now = new Date(current.time || Date.now()).getTime();
        const rainIndex = times.findIndex((time, index) => new Date(time).getTime() >= now && Number(chances[index]) >= 40);
        const code = Number(current.weather_code);
        const raining = Number(current.precipitation || 0) > 0 || (code >= 51 && code <= 82);
        const rainTime = rainIndex >= 0 ? new Date(times[rainIndex]).toLocaleTimeString([], { hour: 'numeric' }) : '';
        const title = raining ? condition.label : rainTime ? `Rain possible around ${rainTime}` : condition.label;
        const guidance = raining || rainTime ? 'Consider covered stops and shorter outdoor transfers.' : 'Conditions currently support comfortable walks and transfers.';
        if (active) setWeather({ temperature: `${Math.round(Number(current.temperature_2m))}°`, title, guidance, icon: condition.icon, updated: `Updated ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` });
      } catch {
        try {
          const response = await fetch('https://api.weather.gov/gridpoints/PQR/113,104/forecast/hourly', { headers: { Accept: 'application/geo+json' } });
          if (!response.ok) throw new Error('NWS request failed');
          const data = await response.json();
          const periods = data.properties?.periods || [];
          const current = periods[0];
          if (!current) throw new Error('NWS forecast missing');
          const summary = String(current.shortForecast || 'Changing conditions');
          const lower = summary.toLowerCase();
          const icon: WeatherCard['icon'] = lower.includes('thunder') ? 'thunderstorm-outline' : lower.includes('snow') ? 'snow-outline' : lower.includes('rain') || lower.includes('shower') ? 'rainy-outline' : lower.includes('cloud') ? 'cloudy-outline' : 'sunny-outline';
          const rainPeriod = periods.find((period: any) => Number(period.probabilityOfPrecipitation?.value || 0) >= 40);
          const rainTime = rainPeriod ? new Date(rainPeriod.startTime).toLocaleTimeString([], { hour: 'numeric' }) : '';
          const title = lower.includes('rain') || lower.includes('shower') ? summary : rainTime ? `Rain possible around ${rainTime}` : summary;
          const guidance = rainTime || lower.includes('rain') || lower.includes('shower') ? 'Consider covered stops and shorter outdoor transfers.' : 'Conditions currently support comfortable walks and transfers.';
          if (active) setWeather({ temperature: `${Math.round(Number(current.temperature))}°`, title, guidance, icon, updated: `NWS · ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` });
        } catch {
          if (active) setWeather({ ...initialWeather, title: 'Weather temporarily unavailable', guidance: 'Trip planning continues without weather adjustments.', updated: 'Try again shortly' });
        }
      }
    };
    loadWeather();
    const refresh = setInterval(loadWeather, 10 * 60 * 1000);
    return () => { active = false; clearInterval(refresh); };
  }, []);

  const showNotice = (message: string) => {
    setNotice(message);
    setTimeout(() => setNotice(''), 3200);
  };

  const goTo = (section: 'top' | 'stop' | 'map' | 'discover' | 'saved', tab: string) => {
    setActiveTab(tab);
    const nestedOffset = section === 'discover' || section === 'saved' ? (positions.main || 0) : 0;
    scrollRef.current?.scrollTo({ y: section === 'top' ? 0 : Math.max(0, nestedOffset + (positions[section] || 0) - 82), animated: true });
  };

  const planTrip = async (destination?: string) => {
    const target = destination || query.trim();
    if (destination) setQuery(destination);
    if (!target) { showNotice('Enter a landmark, event or address to plan your trip.'); return; }
    const origin = hasUserLocation
      ? `&fromPlace=${encodeURIComponent('Current location')}&fromCoord=${encodeURIComponent(`${nearbyPoint.current.lng},${nearbyPoint.current.lat}`)}`
      : '';
    const plannerUrl = `https://trimet.org/home/planner?toPlace=${encodeURIComponent(target)}${origin}`;
    try {
      setPlannerOpen(false);
      await Linking.openURL(plannerUrl);
    } catch {
      showNotice('The regional trip planner could not be opened. Please try again.');
    }
  };

  const plannerMatches = query.trim()
    ? plannerPlaces.filter((place) => `${place.label} ${place.detail} ${place.destination}`.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 5)
    : plannerPlaces.slice(0, 5);

  const choosePlannerPlace = (place: PlannerPlace) => {
    setQuery(place.label);
    planTrip(place.destination);
  };

  const walkToArrivalStop = async (arrival: NearbyArrival) => {
    if (!Number.isFinite(arrival.lat) || !Number.isFinite(arrival.lng)) {
      showNotice('Walking directions are not available for this stop yet.');
      return;
    }
    const destinationPoint = `${arrival.lat},${arrival.lng}`;
    const walkingUrl = hasUserLocation
      ? `https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=${nearbyPoint.current.lat}%2C${nearbyPoint.current.lng}%3B${destinationPoint}`
      : `https://www.openstreetmap.org/?mlat=${arrival.lat}&mlon=${arrival.lng}#map=18/${arrival.lat}/${arrival.lng}`;
    try {
      await Linking.openURL(walkingUrl);
    } catch {
      showNotice('Walking directions could not be opened. Please try again.');
    }
  };

  if (pageView === 'about') {
    return <AboutPage onHome={() => setPageView('home')} onExplore={() => setPageView('map')} />;
  }
  if (pageView === 'vision') {
    return <VisionPage onHome={() => setPageView('home')} onStopAssistant={() => { setPageView('home'); setTimeout(() => goTo('stop', 'Nearby'), 60); }} onAbout={() => setPageView('about')} />;
  }
  if (pageView === 'explore') {
    return <ExplorePage onHome={() => setPageView('home')} onDestination={(kind) => { setDestination(kind); setPageView('destination'); }} onPlan={planTrip} onStopAssistant={() => { setPageView('home'); setTimeout(() => goTo('stop', 'Nearby'), 60); }} />;
  }
  if (pageView === 'links') {
    return <LinksPage onHome={() => setPageView('home')} onAbout={() => setPageView('about')} />;
  }
  if (pageView === 'destination') {
    return <DestinationPage kind={destination} onBack={() => setPageView('explore')} onPlan={(name) => planTrip(name)} />;
  }
  if (pageView === 'preferences') {
    return <PreferencesPage onBack={() => setPageView('home')} />;
  }
  if (pageView === 'map') {
    return <LiveMapPage onHome={() => setPageView('home')} onAbout={() => setPageView('about')} onLinks={() => setPageView('links')} routeFocus={mapFocus || undefined} onClearRoute={() => setMapFocus(null)} />;
  }
  if (pageView === 'news') {
    return <NewsPage onHome={() => setPageView('home')} onMap={() => setPageView('map')} onLinks={() => setPageView('links')} />;
  }
  if (pageView === 'privacy') {
    return <PrivacyPage onHome={() => setPageView('home')} onSupport={() => setPageView('support')} />;
  }
  if (pageView === 'support') {
    return <SupportPage onHome={() => setPageView('home')} onPrivacy={() => setPageView('privacy')} />;
  }
  if (pageView === 'forecast') {
    return <ForecastPage lat={PORTLAND_WEATHER_POINT.lat} lng={PORTLAND_WEATHER_POINT.lng} locationLabel={PORTLAND_WEATHER_POINT.label} onBack={() => setPageView('home')} />;
  }
  if (pageView === 'route' && selectedArrival) {
    return <RouteDetailPage selected={selectedArrival} arrivals={arrivals} locationLabel={nearbyLabel} onBack={() => setPageView('home')} onMap={() => { setMapFocus({ routeId: selectedArrival.routeId, routeLabel: selectedArrival.route, provider: selectedArrival.provider }); setPageView('map'); }} onPlan={planTrip} onWalk={() => walkToArrivalStop(selectedArrival)} onSelectRoute={(arrival) => setSelectedArrival(arrival)} />;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <ScrollView ref={scrollRef} scrollEnabled={pageScrollEnabled} showsVerticalScrollIndicator={false} contentContainerStyle={styles.page}>
        <ImageBackground source={photos.hero} style={[styles.hero, desktop && styles.heroDesktop]} imageStyle={styles.heroImage}>
          <View style={styles.heroShade} />
          <View style={[styles.header, desktop && styles.contentDesktop]}>
            <Brand onPress={() => goTo('top', 'Discover')} />
            {desktop ? (
              <View style={styles.desktopNav}>
                <TouchableOpacity onPress={() => goTo('stop', 'Nearby')} style={styles.stopNavButton}><Ionicons name="locate-outline" size={15} color="#FFF" /><Text style={styles.stopNavText}>Stop Assistant</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => setPageView('explore')}><Text style={styles.navText}>Explore</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => goTo('top', 'Plan')}><Text style={activeTab === 'Plan' ? styles.navTextActive : styles.navText}>Plan a trip</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => setPageView('map')}><Text style={activeTab === 'Nearby' ? styles.navTextActive : styles.navText}>Live map</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => goTo('saved', 'Saved')}><Text style={activeTab === 'Saved' ? styles.navTextActive : styles.navText}>Saved</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => setPageView('vision')}><Text style={styles.navText}>Vision</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => setPageView('about')}><Text style={styles.navText}>About</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => setPageView('links')}><Text style={styles.navText}>Links</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => setPageView('news')}><Text style={styles.navText}>News</Text></TouchableOpacity>
              </View>
            ) : <TouchableOpacity onPress={() => setMenuOpen((open) => !open)} style={styles.menuButton} accessibilityLabel="Open navigation menu"><Ionicons name={menuOpen ? 'close' : 'menu'} size={24} color="#FFF" /></TouchableOpacity>}
          </View>

          {!desktop && menuOpen && <View style={styles.mobileMenu}>
            <TouchableOpacity onPress={() => { setMenuOpen(false); goTo('stop', 'Nearby'); }} style={styles.mobileMenuFeatured}><Ionicons name="locate" size={19} color="#FFF" /><View><Text style={styles.mobileMenuFeaturedTitle}>Stop Assistant</Text><Text style={styles.mobileMenuFeaturedSub}>Nearby vehicles and arrival times</Text></View></TouchableOpacity>
            <TouchableOpacity onPress={() => { setMenuOpen(false); setPageView('explore'); }} style={styles.mobileMenuItem}><Ionicons name="compass-outline" size={19} color="#FFF" /><Text style={styles.mobileMenuText}>Explore Portland</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => { setMenuOpen(false); goTo('top', 'Plan'); }} style={styles.mobileMenuItem}><Ionicons name="navigate-outline" size={19} color="#FFF" /><Text style={styles.mobileMenuText}>Plan a trip</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => { setMenuOpen(false); setPageView('map'); }} style={styles.mobileMenuItem}><Ionicons name="map-outline" size={19} color="#FFF" /><Text style={styles.mobileMenuText}>Live map</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => { setMenuOpen(false); goTo('saved', 'Saved'); }} style={styles.mobileMenuItem}><Ionicons name="bookmark-outline" size={19} color="#FFF" /><Text style={styles.mobileMenuText}>Saved & preferences</Text></TouchableOpacity>
            <View style={styles.mobileMenuDivider} />
            <TouchableOpacity onPress={() => { setMenuOpen(false); setPageView('vision'); }} style={styles.mobileMenuItem}><Ionicons name="sparkles-outline" size={19} color="#FFF" /><Text style={styles.mobileMenuText}>Our vision</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => { setMenuOpen(false); setPageView('about'); }} style={styles.mobileMenuItem}><Ionicons name="information-circle-outline" size={19} color="#FFF" /><Text style={styles.mobileMenuText}>About Portland Moves</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => { setMenuOpen(false); setPageView('links'); }} style={styles.mobileMenuItem}><Ionicons name="link-outline" size={19} color="#FFF" /><Text style={styles.mobileMenuText}>Regional links</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => { setMenuOpen(false); setPageView('news'); }} style={styles.mobileMenuItem}><Ionicons name="newspaper-outline" size={19} color="#FFF" /><Text style={styles.mobileMenuText}>News & alerts</Text></TouchableOpacity>
          </View>}

          <View style={[styles.heroContent, desktop && styles.contentDesktop]}>
            <View style={[styles.heroCopyPanel, desktop && styles.heroCopyDesktop]}>
              <View style={styles.localPill}><Ionicons name="location" size={14} color="#FFF" /><Text style={styles.localPillText}>BUILT FOR THE PORTLAND REGION</Text></View>
              <Text style={[styles.heroTitle, desktop && styles.heroTitleDesktop]}>Go somewhere{`\n`}worth remembering.</Text>
              <Text style={[styles.heroBody, desktop && styles.heroBodyDesktop]}>Live transit, local landmarks, events and the smartest way home—all in one beautiful journey.</Text>
              <TouchableOpacity onPress={() => { if (!hasUserLocation) useMyLocation(); goTo('stop', 'Nearby'); }} style={styles.heroStopButton}><View style={styles.heroStopIcon}><Ionicons name="locate" size={18} color="#173D33" /></View><View style={{ flex: 1 }}><Text style={styles.heroStopKicker}>{hasUserLocation ? 'OPEN STOP ASSISTANT' : 'FIND NEARBY TRANSIT'}</Text><Text style={styles.heroStopText}>{hasUserLocation ? 'See what’s arriving around you' : 'Use your location for live arrivals'}</Text></View><Ionicons name="arrow-down" size={18} color="#FFF" /></TouchableOpacity>
            </View>

            <View style={[styles.planner, desktop && styles.plannerDesktop]}>
              <View style={styles.inputRow}>
                <View style={styles.inputIcon}><Ionicons name="navigate" size={19} color="#24483E" /></View>
                <View style={styles.inputCopy}>
                  <Text style={styles.inputLabel}>WHERE DO YOU WANT TO GO?</Text>
                  <TextInput value={query} onChangeText={(value) => { setQuery(value); setPlannerOpen(true); }} onFocus={() => setPlannerOpen(true)} onBlur={() => setTimeout(() => setPlannerOpen(false), 180)} onSubmitEditing={() => planTrip()} returnKeyType="go" placeholder="Landmark, event or address" placeholderTextColor="#687B75" style={styles.input} accessibilityLabel="Trip destination" />
                </View>
                <TouchableOpacity onPress={() => showNotice('Voice search will be enabled with microphone permission.')} style={styles.voiceButton}><Ionicons name="mic-outline" size={20} color="#24483E" /></TouchableOpacity>
                <TouchableOpacity onPress={() => planTrip()} style={[styles.goButton, desktop && styles.goButtonDesktop]}><Text style={styles.goText}>Plan regional trip</Text><Ionicons name="open-outline" size={18} color="#FFF" /></TouchableOpacity>
              </View>
              {plannerOpen && <View style={styles.plannerMatches}>
                <Text style={styles.plannerMatchesLabel}>{query.trim() ? 'MATCHING PORTLAND PLACES' : 'QUICK DESTINATIONS'}</Text>
                {plannerMatches.length ? plannerMatches.map((place) => <TouchableOpacity key={place.label} onPress={() => choosePlannerPlace(place)} style={styles.plannerMatch} accessibilityRole="button" accessibilityLabel={`Plan a trip to ${place.label}`}>
                  <View style={styles.plannerMatchIcon}><Ionicons name={place.icon} size={16} color="#20483D" /></View><View style={styles.plannerMatchCopy}><Text style={styles.plannerMatchTitle}>{place.label}</Text><Text style={styles.plannerMatchDetail}>{place.detail}</Text></View><Ionicons name="arrow-forward" size={16} color="#A84C3A" />
                </TouchableOpacity>) : <Text style={styles.plannerNoMatch}>No saved landmark matches yet. Press Plan to search the full address with TriMet.</Text>}
              </View>}
              <View style={styles.plannerOriginRow}>
                <View style={styles.plannerOriginCopy}><Ionicons name={hasUserLocation ? 'locate' : 'location-outline'} size={15} color="#315A4D" /><View style={{ flex: 1 }}><Text style={styles.plannerOriginLabel}>STARTING POINT</Text><Text style={styles.plannerOriginText}>{hasUserLocation ? 'Your current location is ready' : 'Add your location for a more useful trip result'}</Text></View></View>
                {!hasUserLocation && <TouchableOpacity onPress={useMyLocation} style={styles.plannerLocationButton}><Text style={styles.plannerLocationButtonText}>Use my location</Text></TouchableOpacity>}
              </View>
              <View style={styles.suggestionRow}>
                <Text style={styles.suggestLabel}>POPULAR:</Text>
                {plannerPlaces.slice(0, 3).map((place) => <TouchableOpacity onPress={() => choosePlannerPlace(place)} key={place.label} style={styles.suggestion}><Text style={styles.suggestionText}>{place.label === 'Portland International Airport' ? 'PDX Airport' : place.label.replace(' City of Books', '')}</Text></TouchableOpacity>)}
              </View>
              {!desktop && <TouchableOpacity onPress={() => planTrip()} style={styles.mobilePlanButton}><Text style={styles.mobilePlanButtonText}>Plan regional trip</Text><Ionicons name="open-outline" size={17} color="#FFF" /></TouchableOpacity>}
            </View>
          </View>
          <Text style={styles.heroCredit}>Photo: Jo Heubeck & Domi Pfenninger · Unsplash</Text>
        </ImageBackground>

        <View onLayout={(e) => {
          const y = e.nativeEvent.layout.y;
          setPositions((p) => ({ ...p, stop: y }));
        }}><StopAssistantPanel arrivals={arrivals} lat={displayPoint.lat} lng={displayPoint.lng} nearbyLabel={nearbyLabel} nearbyStatus={nearbyStatus} onUseLocation={useMyLocation} onArrival={(item) => { setSelectedArrival(item); setPageView('route'); }} onFullMap={() => setPageView('map')} onInteractionChange={(active) => setPageScrollEnabled(!active)} /></View>

        <View onLayout={(e) => {
          const y = e.nativeEvent.layout.y;
          setPositions((p) => ({ ...p, main: y }));
        }} style={[styles.main, desktop && styles.contentDesktop]}>
          <View style={[styles.quickGrid, desktop && styles.quickGridDesktop]}>
            <TouchableOpacity onPress={() => setPageView('forecast')} style={[styles.weatherCard, styles.quickCard]} accessibilityRole="button" accessibilityLabel="Open seven-day weather forecast">
              <View style={styles.weatherIcon}><Ionicons name={weather.icon} size={28} color="#FFF" /></View>
              <View style={styles.weatherCopy}><Text style={styles.weatherEyebrow}>LIVE LOCAL WEATHER · {weather.updated.toUpperCase()}</Text><Text style={styles.weatherTitle}>{weather.title}</Text><Text style={styles.weatherText}>{weather.guidance}</Text><Text style={styles.forecastLink}>View seven-day rider forecast →</Text></View>
              <Text style={styles.temperature}>{weather.temperature}</Text>
            </TouchableOpacity>
            <View style={[styles.regionalCard, styles.quickCard]}>
              <View style={styles.regionalTop}><View style={styles.regionalIcon}><Ionicons name="notifications-outline" size={24} color="#FFF" /></View><View style={{ flex: 1 }}><Text style={styles.regionalEyebrow}>REGIONAL STATUS · {serviceAlerts.updated.toUpperCase()}</Text><Text style={styles.regionalTitle}>{serviceAlerts.count ? 'Top regional service alert' : 'No active TriMet alerts found'}</Text>{serviceAlerts.count > 0 && <Text style={styles.regionalCount}>{serviceAlerts.count} current agency {serviceAlerts.count === 1 ? 'notice' : 'notices'} · showing the most disruptive first</Text>}</View></View>
              <Text numberOfLines={3} style={styles.regionalText}>{serviceAlerts.summary}</Text>
              <View style={styles.regionalActions}><TouchableOpacity onPress={() => setPageView('news')} style={styles.regionalAction}><Ionicons name="newspaper-outline" size={16} color="#173D33" /><Text style={styles.regionalActionText}>News & alerts</Text></TouchableOpacity><TouchableOpacity onPress={() => setPageView('map')} style={styles.regionalAction}><Ionicons name="map-outline" size={16} color="#173D33" /><Text style={styles.regionalActionText}>Regional map</Text></TouchableOpacity></View>
            </View>
          </View>

          <View onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            setPositions((p) => ({ ...p, discover: y }));
          }} style={styles.discoveryHeader}>
            <View style={styles.discoveryCopy}><Text style={styles.overline}>DISCOVER WITHOUT DRIVING</Text><Text style={[styles.discoveryTitle, desktop && styles.discoveryTitleDesktop]}>Portland is closer than you think.</Text></View>
            {desktop && <TouchableOpacity onPress={() => setPageView('explore')} style={styles.outlineButton}><Text style={styles.outlineButtonText}>Explore Portland</Text><Ionicons name="arrow-forward" size={16} color="#20483D" /></TouchableOpacity>}
          </View>

          <View style={[styles.destinationTiles, desktop && styles.destinationTilesDesktop]}>
            {destinationTiles.map((item) => (
              <TouchableOpacity onPress={() => { setDestination(item.kind); setPageView('destination'); }} key={item.kind} style={[styles.destinationTile, desktop && styles.destinationTileDesktop]} activeOpacity={0.78} accessibilityRole="button" accessibilityLabel={`Explore ${item.title}`}>
                <View style={styles.destinationTileIcon}><Ionicons name={item.icon} size={22} color="#FFF" /></View>
                <View style={styles.destinationTileCopy}><Text style={styles.destinationTileEyebrow}>{item.eyebrow}</Text><Text style={styles.destinationTileTitle}>{item.title}</Text><Text style={styles.destinationTileDetail}>{item.detail}</Text></View>
                <Ionicons name="arrow-forward" size={18} color="#A84C3A" />
              </TouchableOpacity>
            ))}
          </View>
          {!desktop && <TouchableOpacity onPress={() => setPageView('explore')} style={styles.exploreAll}><Text style={styles.exploreAllText}>Explore all Portland guides</Text><Ionicons name="arrow-forward" size={17} color="#20483D" /></TouchableOpacity>}

          <View onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            setPositions((p) => ({ ...p, saved: y }));
          }} style={[styles.accessBanner, desktop && styles.accessBannerDesktop]}>
            <View style={styles.accessGraphic}><Ionicons name="accessibility" size={34} color="#FFF" /></View>
            <View style={styles.accessCopy}><Text style={styles.accessOverline}>A JOURNEY THAT FITS YOU</Text><Text style={styles.accessTitle}>Travel with confidence.</Text><Text style={styles.accessText}>Choose step-free routes, less walking, more transfer time, larger text and spoken guidance.</Text></View>
            <TouchableOpacity onPress={() => setPageView('preferences')} style={styles.accessButton}><Text style={styles.accessButtonText}>Set travel preferences</Text><Ionicons name="arrow-forward" size={17} color="#FFF" /></TouchableOpacity>
          </View>
        </View>

        {Platform.OS === 'web' && <View style={[styles.appPromo, { width: Math.min(width - 40, 1180) }]}>
          <View style={[styles.appPromoCopy, desktop && styles.appPromoCopyDesktop]}>
            <View style={styles.appPromoText}><Text style={styles.appPromoOverline}>PORTLAND MOVES FOR ANDROID</Text><Text style={styles.appPromoTitle}>Take nearby transit with you.</Text><Text style={styles.appPromoBody}>Open live regional maps, nearby departures, alerts, weather and local guides from one Portland-built app.</Text></View>
            <TouchableOpacity onPress={() => Linking.openURL('https://play.google.com/store/apps/details?id=org.portlandmoves.app')} style={styles.appPromoButton} accessibilityRole="link" accessibilityLabel="Get Portland Moves on Google Play"><Ionicons name="logo-google-playstore" size={19} color="#FFF" /><Text style={styles.appPromoButtonText}>View on Google Play</Text></TouchableOpacity>
          </View>
          <Image source={photos.appPromotion} style={[styles.appPromoImage, { height: Math.min(width - 40, 1180) * 500 / 1024 }]} resizeMode="stretch" accessibilityLabel="Portland Moves — Live transit. Local journeys." />
        </View>}

        <View style={styles.footer}>
          <View style={[styles.footerInner, desktop && styles.contentDesktop]}><Brand onPress={() => goTo('top', 'Discover')} /><Text style={styles.footerOwner}>Created by Richard Wade through Nextstop Training & Consulting LLC</Text><Text style={styles.footerText}>Transit · Events · Food · Bikes · One journey</Text><View style={styles.footerLinks}><TouchableOpacity onPress={() => setPageView('about')}><Text style={styles.footerAbout}>About Portland Moves →</Text></TouchableOpacity><TouchableOpacity onPress={() => setPageView('links')}><Text style={styles.footerAbout}>Official regional sources →</Text></TouchableOpacity><TouchableOpacity onPress={() => setPageView('news')}><Text style={styles.footerAbout}>News & alerts →</Text></TouchableOpacity><TouchableOpacity onPress={() => setPageView('support')}><Text style={styles.footerAbout}>Support →</Text></TouchableOpacity><TouchableOpacity onPress={() => setPageView('privacy')}><Text style={styles.footerAbout}>Privacy →</Text></TouchableOpacity></View><Text style={styles.footerNote}>Portland Moves is an independent regional guide. It is not affiliated with, endorsed by, or an official application of TriMet, C-TRAN, Portland Streetcar, Metro, the cities of Portland or Vancouver, Clark County, the states of Oregon or Washington, or any government or public transportation agency.</Text></View>
        </View>
      </ScrollView>

      {!desktop && <View style={styles.mobileNav}>
        <TouchableOpacity onPress={() => setPageView('explore')} style={styles.mobileNavItem}><Ionicons name="compass" size={22} color="#7D8A86" /><Text style={styles.mobileNavText}>Explore</Text></TouchableOpacity>
        {[['navigate-outline', 'Plan', 'top'], ['locate', 'Nearby', 'stop'], ['bookmark-outline', 'Saved', 'saved']].map(([icon, label, section]) => (
          <TouchableOpacity onPress={() => goTo(section as any, label)} key={label} style={styles.mobileNavItem}><Ionicons name={icon as any} size={22} color={activeTab === label ? '#1E5547' : '#7D8A86'} /><Text style={[styles.mobileNavText, activeTab === label && styles.mobileNavTextActive]}>{label}</Text></TouchableOpacity>
        ))}
      </View>}
      {!!notice && <View style={styles.notice}><Ionicons name="information-circle" size={20} color="#FFF" /><Text style={styles.noticeText}>{notice}</Text><TouchableOpacity onPress={() => setNotice('')}><Ionicons name="close" size={19} color="#FFF" /></TouchableOpacity></View>}
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><AppContent /></SafeAreaProvider>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F3EC' }, page: { paddingBottom: 78 },
  contentDesktop: { width: '100%', maxWidth: 1180, alignSelf: 'center' },
  hero: { minHeight: 650, backgroundColor: '#173D33' }, heroDesktop: { minHeight: 690 }, heroImage: { resizeMode: 'cover' },
  heroShade: { position: 'absolute', inset: 0, backgroundColor: 'rgba(8,35,28,.56)' },
  header: { height: 84, marginHorizontal: 20, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(255,255,255,.35)', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 }, brandMark: { width: 39, height: 39, borderRadius: 20, backgroundColor: '#B6513D', alignItems: 'center', justifyContent: 'center' },
  brandName: { color: '#FFF', fontSize: 13, fontWeight: '900', letterSpacing: 2.3 }, brandSub: { color: '#E3C5B6', fontSize: 10, fontWeight: '800', letterSpacing: 4 },
  desktopNav: { flexDirection: 'row', alignItems: 'center', gap: 18 }, navText: { color: 'rgba(255,255,255,.78)', fontSize: 13, fontWeight: '600' }, navTextActive: { color: '#FFF', fontSize: 13, fontWeight: '800' },
  stopNavButton: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#A84C3A', borderRadius: 18, paddingHorizontal: 12, paddingVertical: 9 },
  stopNavText: { color: '#FFF', fontSize: 11, fontWeight: '900' },
  menuButton: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: 'rgba(255,255,255,.5)', alignItems: 'center', justifyContent: 'center' },
  mobileMenu: { position: 'absolute', zIndex: 50, top: 76, left: 20, right: 20, backgroundColor: 'rgba(18,58,48,.97)', borderWidth: 1, borderColor: 'rgba(255,255,255,.18)', borderRadius: 18, padding: 10, shadowColor: '#000', shadowOpacity: .28, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } }, mobileMenuItem: { minHeight: 46, borderRadius: 12, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 11 }, mobileMenuText: { color: '#FFF', fontSize: 13, fontWeight: '800' }, mobileMenuDivider: { height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(255,255,255,.22)', marginVertical: 6, marginHorizontal: 10 },
  mobileMenuFeatured: { minHeight: 62, borderRadius: 14, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: 'rgba(168,76,58,.92)', marginBottom: 4 },
  mobileMenuFeaturedTitle: { color: '#FFF', fontSize: 13, fontWeight: '900' },
  mobileMenuFeaturedSub: { color: 'rgba(255,255,255,.76)', fontSize: 10.5, fontWeight: '600', marginTop: 2 },
  heroContent: { flex: 1, marginHorizontal: 20, paddingTop: 72, paddingBottom: 55, justifyContent: 'space-between' }, heroCopyPanel: { alignSelf: 'flex-start', backgroundColor: 'rgba(10,37,30,.52)', borderWidth: 1, borderColor: 'rgba(255,255,255,.14)', borderRadius: 22, padding: 20 }, heroCopyDesktop: { maxWidth: 830, padding: 28 },
  localPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: 'rgba(25,66,55,.75)', borderWidth: 1, borderColor: 'rgba(255,255,255,.25)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18 }, localPillText: { color: '#FFF', fontSize: 10, fontWeight: '800', letterSpacing: 1.3 },
  heroTitle: { color: '#FFF', fontSize: 45, lineHeight: 48, fontWeight: '900', letterSpacing: -1.5, marginTop: 17 }, heroTitleDesktop: { fontSize: 72, lineHeight: 72, letterSpacing: -3 },
  heroBody: { color: 'rgba(255,255,255,.88)', fontSize: 17, lineHeight: 25, maxWidth: 610, marginTop: 17 }, heroBodyDesktop: { fontSize: 20, lineHeight: 29 },
  heroStopButton: { maxWidth: 390, marginTop: 18, backgroundColor: 'rgba(168,76,58,.94)', borderRadius: 18, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 11 },
  heroStopIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center' },
  heroStopKicker: { color: '#F2C3B5', fontSize: 8.5, fontWeight: '900', letterSpacing: 1.25 },
  heroStopText: { color: '#FFF', fontSize: 13, fontWeight: '900', marginTop: 2 },
  planner: { backgroundColor: '#FFF', borderRadius: 19, padding: 12, marginTop: 45 }, plannerDesktop: { padding: 14, marginTop: 48 }, inputRow: { flexDirection: 'row', alignItems: 'center' },
  inputIcon: { width: 43, height: 43, borderRadius: 22, backgroundColor: '#E5EEE9', alignItems: 'center', justifyContent: 'center' }, inputCopy: { flex: 1, paddingHorizontal: 12 }, inputLabel: { color: '#9B493A', fontSize: 9, fontWeight: '900', letterSpacing: 1.2 }, input: { color: '#173D33', fontSize: 16, fontWeight: '600', paddingVertical: 4 }, voiceButton: { padding: 10 },
  goButton: { display: 'none', backgroundColor: '#A84C3A', borderRadius: 12, paddingHorizontal: 20, height: 48, alignItems: 'center', flexDirection: 'row', gap: 10 }, goText: { color: '#FFF', fontWeight: '800' },
  goButtonDesktop: { display: 'flex' },
  plannerMatches: { marginTop: 8, borderWidth: 1, borderColor: '#DCE4E0', borderRadius: 15, overflow: 'hidden', backgroundColor: '#FBFCFB' }, plannerMatchesLabel: { color: '#8A9692', fontSize: 8, fontWeight: '900', letterSpacing: 1.1, paddingHorizontal: 13, paddingTop: 11, paddingBottom: 6 }, plannerMatch: { minHeight: 54, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#E2E7E4' }, plannerMatchIcon: { width: 32, height: 32, borderRadius: 11, backgroundColor: '#E6EEEA', alignItems: 'center', justifyContent: 'center' }, plannerMatchCopy: { flex: 1 }, plannerMatchTitle: { color: '#173D33', fontSize: 11.5, fontWeight: '900' }, plannerMatchDetail: { color: '#7A8783', fontSize: 9.5, marginTop: 2 }, plannerNoMatch: { color: '#6F7E79', fontSize: 10.5, lineHeight: 16, padding: 13 },
  plannerOriginRow: { minHeight: 48, marginTop: 9, paddingHorizontal: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }, plannerOriginCopy: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }, plannerOriginLabel: { color: '#9B493A', fontSize: 7.5, fontWeight: '900', letterSpacing: .9 }, plannerOriginText: { color: '#536C64', fontSize: 10.5, fontWeight: '700', marginTop: 2 }, plannerLocationButton: { borderRadius: 16, backgroundColor: '#E5EEE9', paddingHorizontal: 11, paddingVertical: 8 }, plannerLocationButtonText: { color: '#20483D', fontSize: 9.5, fontWeight: '900' },
  suggestionRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 7, paddingTop: 10, paddingHorizontal: 5, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#E1E5E2' }, suggestLabel: { color: '#87938F', fontSize: 9, fontWeight: '800', letterSpacing: 1 }, suggestion: { backgroundColor: '#F1F3F0', borderRadius: 15, paddingHorizontal: 10, paddingVertical: 6 }, suggestionText: { color: '#456158', fontSize: 11, fontWeight: '700' },
  mobilePlanButton: { minHeight: 47, marginTop: 10, borderRadius: 15, paddingHorizontal: 15, backgroundColor: '#A84C3A', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, mobilePlanButtonText: { color: '#FFF', fontSize: 11.5, fontWeight: '900' },
  heroCredit: { position: 'absolute', right: 14, bottom: 10, color: 'rgba(255,255,255,.62)', fontSize: 8 },
  main: { paddingHorizontal: 20, paddingTop: 35 }, utilityGrid: { gap: 18 }, utilityGridDesktop: { flexDirection: 'row', gap: 24, marginTop: 8 },
  quickGrid: { gap: 14 }, quickGridDesktop: { flexDirection: 'row', alignItems: 'stretch', gap: 18 }, quickCard: { minHeight: 205 },
  departuresCard: { backgroundColor: '#FFF', borderRadius: 20, padding: 20, shadowColor: '#173D33', shadowOpacity: .06, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } }, departuresCardDesktop: { flex: 1.45, padding: 25 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }, overline: { color: '#A84C3A', fontSize: 10, fontWeight: '900', letterSpacing: 1.6, marginBottom: 7 }, sectionTitle: { color: '#173D33', fontSize: 24, fontWeight: '900', letterSpacing: -.6 },
  mapLink: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 5 }, mapLinkText: { color: '#9D493A', fontWeight: '800', fontSize: 12 },
  nearbyMetaRow: { marginTop: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 },
  locationLine: { color: '#71807B', fontSize: 12, flex: 1, minWidth: 210 }, locationButton: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#E8EFEB', borderRadius: 16, paddingHorizontal: 10, paddingVertical: 7 }, locationButtonText: { color: '#20483D', fontSize: 10.5, fontWeight: '800' },
  arrivalList: { marginTop: 14 }, emptyArrivals: { color: '#71807B', fontSize: 12, lineHeight: 18, paddingVertical: 18, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#E0E5E2' },
  arrival: { minHeight: 73, flexDirection: 'row', alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#E0E5E2' }, routeBadge: { minWidth: 78, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7, alignItems: 'center' }, routeBadgeText: { color: '#FFF', fontSize: 11, fontWeight: '900' }, arrivalInfo: { flex: 1, paddingHorizontal: 13 }, arrivalTo: { color: '#1B3F36', fontSize: 14, fontWeight: '800', marginBottom: 3 }, metaText: { color: '#77847F', fontSize: 11.5, lineHeight: 17 },
  liveWrap: { alignItems: 'flex-end' }, minuteLine: { flexDirection: 'row', alignItems: 'baseline' }, minute: { color: '#173D33', fontSize: 27, fontWeight: '900' }, minuteUnit: { color: '#697873', fontSize: 11 }, statusLine: { flexDirection: 'row', alignItems: 'center', gap: 4 }, statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#2C9668' }, statusDotMuted: { backgroundColor: '#A4ADA9' }, statusText: { color: '#74817D', fontSize: 9.5 },
  departureHint: { color: '#7B8984', fontSize: 10.5, lineHeight: 16, paddingTop: 10 },
  arrivalDetail: { backgroundColor: '#EDF3F0', borderRadius: 16, padding: 15, marginTop: 12, borderWidth: 1, borderColor: '#D6E2DD' },
  arrivalDetailTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  arrivalDetailKicker: { color: '#A84C3A', fontSize: 8.5, fontWeight: '900', letterSpacing: 1.2 },
  arrivalDetailTitle: { color: '#173D33', fontSize: 15, lineHeight: 20, fontWeight: '900', marginTop: 4 },
  arrivalDetailText: { color: '#66756F', fontSize: 11, lineHeight: 17, marginTop: 9 },
  arrivalDetailActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 13 },
  arrivalDetailPrimary: { backgroundColor: '#28594B', borderRadius: 15, paddingHorizontal: 12, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', gap: 6 },
  arrivalDetailPrimaryText: { color: '#FFF', fontSize: 10, fontWeight: '900' },
  arrivalDetailSecondary: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#C8D8D2', borderRadius: 15, paddingHorizontal: 12, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', gap: 6 },
  arrivalDetailSecondaryText: { color: '#20483D', fontSize: 10, fontWeight: '900' },
  allDepartures: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#E0E5E2', paddingTop: 15, marginTop: 2, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, allDeparturesText: { color: '#20483D', fontWeight: '800', fontSize: 12 },
  smartColumn: { gap: 14 }, smartColumnDesktop: { flex: 1 }, weatherCard: { flex: 1, minHeight: 180, borderRadius: 20, padding: 20, backgroundColor: '#244D58', flexDirection: 'row', alignItems: 'flex-start', gap: 13 }, weatherIcon: { width: 49, height: 49, borderRadius: 25, backgroundColor: 'rgba(255,255,255,.14)', alignItems: 'center', justifyContent: 'center' }, weatherCopy: { flex: 1 }, weatherEyebrow: { color: '#A9D0D3', fontSize: 9, fontWeight: '900', letterSpacing: 1.3 }, weatherTitle: { color: '#FFF', fontSize: 20, lineHeight: 24, fontWeight: '900', marginTop: 8 }, weatherText: { color: 'rgba(255,255,255,.72)', fontSize: 12, lineHeight: 18, marginTop: 7 }, forecastLink: { color: '#C7E7E6', fontSize: 10.5, fontWeight: '900', marginTop: 11 }, temperature: { color: '#FFF', fontSize: 22, fontWeight: '800' },
  commutesCard: { backgroundColor: '#E6EDE8', borderRadius: 18, padding: 17, flexDirection: 'row', alignItems: 'center', gap: 13 }, commuteIcon: { width: 43, height: 43, borderRadius: 14, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center' }, commuteTitle: { color: '#24483E', fontSize: 14, fontWeight: '800', marginBottom: 2 },
  regionalCard: { flex: 1, backgroundColor: '#E6EDE8', borderRadius: 20, padding: 20 }, regionalTop: { flexDirection: 'row', alignItems: 'center', gap: 13 }, regionalIcon: { width: 48, height: 48, borderRadius: 16, backgroundColor: '#28594B', alignItems: 'center', justifyContent: 'center' }, regionalEyebrow: { color: '#A84C3A', fontSize: 8.5, fontWeight: '900', letterSpacing: 1.2 }, regionalTitle: { color: '#173D33', fontSize: 17, lineHeight: 21, fontWeight: '900', marginTop: 4 }, regionalCount: { color: '#74817D', fontSize: 9, lineHeight: 13, fontWeight: '700', marginTop: 4 }, regionalText: { color: '#66756F', fontSize: 12, lineHeight: 19, marginTop: 15, flex: 1 }, regionalActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 }, regionalAction: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CFDAD5', borderRadius: 17, paddingHorizontal: 12, paddingVertical: 9 }, regionalActionText: { color: '#173D33', fontSize: 10, fontWeight: '900' },
  discoveryHeader: { marginTop: 66, marginBottom: 22, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', backgroundColor: 'rgba(245,243,236,.94)', borderWidth: 1, borderColor: 'rgba(202,211,206,.8)', borderRadius: 20, padding: 20, overflow: 'hidden' }, discoveryCopy: { flex: 1, minWidth: 0 }, discoveryTitle: { color: '#173D33', fontSize: 31, lineHeight: 35, fontWeight: '900', letterSpacing: -1, flexShrink: 1, maxWidth: '100%' }, discoveryTitleDesktop: { fontSize: 43, lineHeight: 47, fontWeight: '900', letterSpacing: -1.8 }, outlineButton: { borderWidth: 1, borderColor: '#AFC0B9', backgroundColor: 'rgba(255,255,255,.78)', borderRadius: 22, paddingHorizontal: 18, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', gap: 10 }, outlineButtonText: { color: '#20483D', fontSize: 12, fontWeight: '800' },
  destinationTiles: { gap: 11 }, destinationTilesDesktop: { flexDirection: 'row' }, destinationTile: { minHeight: 126, padding: 17, borderRadius: 20, borderWidth: 1, borderColor: '#D7E0DC', backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center', gap: 14 }, destinationTileDesktop: { flex: 1 }, destinationTileIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: '#28594B', alignItems: 'center', justifyContent: 'center' }, destinationTileCopy: { flex: 1, minWidth: 0 }, destinationTileEyebrow: { color: '#A84C3A', fontSize: 8.5, fontWeight: '900', letterSpacing: 1.2 }, destinationTileTitle: { color: '#173D33', fontSize: 16, lineHeight: 20, fontWeight: '900', marginTop: 5 }, destinationTileDetail: { color: '#66756F', fontSize: 10.5, fontWeight: '700', marginTop: 6 }, exploreAll: { minHeight: 48, marginTop: 12, borderWidth: 1, borderColor: '#C9D5D0', borderRadius: 18, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(255,255,255,.65)' }, exploreAllText: { color: '#20483D', fontSize: 11.5, fontWeight: '900' },
  accessBanner: { marginTop: 56, borderRadius: 23, backgroundColor: '#A84C3A', padding: 24, gap: 18 }, accessBannerDesktop: { flexDirection: 'row', alignItems: 'center', padding: 35 }, accessGraphic: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,.13)', alignItems: 'center', justifyContent: 'center' }, accessCopy: { flex: 1 }, accessOverline: { color: '#F3C3B5', fontSize: 9, fontWeight: '900', letterSpacing: 1.5 }, accessTitle: { color: '#FFF', fontSize: 28, fontWeight: '900', marginTop: 5 }, accessText: { color: 'rgba(255,255,255,.78)', fontSize: 13, lineHeight: 20, marginTop: 6, maxWidth: 600 }, accessButton: { borderWidth: 1, borderColor: 'rgba(255,255,255,.55)', borderRadius: 21, paddingHorizontal: 17, paddingVertical: 11, flexDirection: 'row', gap: 9, alignItems: 'center', alignSelf: 'flex-start' }, accessButtonText: { color: '#FFF', fontWeight: '800', fontSize: 12 },
  appPromo: { marginTop: 54, alignSelf: 'center', borderRadius: 22, overflow: 'hidden', backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CBD7D2' },
  appPromoImage: { width: '100%', backgroundColor: '#FFF' },
  appPromoCopy: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16, gap: 14 }, appPromoCopyDesktop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 30, paddingTop: 24, paddingBottom: 18 }, appPromoText: { flex: 1 },
  appPromoOverline: { color: '#A84C3A', fontSize: 9, fontWeight: '900', letterSpacing: 1.5 }, appPromoTitle: { color: '#173D33', fontSize: 23, lineHeight: 28, fontWeight: '900', marginTop: 5 }, appPromoBody: { color: '#66756F', fontSize: 12, lineHeight: 18, marginTop: 6, maxWidth: 650 },
  appPromoButton: { backgroundColor: '#28594B', borderRadius: 22, paddingHorizontal: 17, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', gap: 9, alignSelf: 'flex-start' }, appPromoButtonText: { color: '#FFF', fontSize: 12, fontWeight: '900' },
  footer: { backgroundColor: '#173D33', marginTop: 70, paddingVertical: 34, paddingHorizontal: 20 }, footerInner: { gap: 13 }, footerText: { color: '#E4CABC', fontSize: 12, fontWeight: '700' }, footerNote: { color: 'rgba(255,255,255,.5)', fontSize: 10 },
  footerAbout: { color: '#FFF', fontSize: 12, fontWeight: '800' },
  footerOwner: { color: '#E8B9A5', fontSize: 12, fontWeight: '800' }, footerLinks: { flexDirection: 'row', flexWrap: 'wrap', gap: 20 },
  mobileNav: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 70, backgroundColor: 'rgba(255,255,255,.98)', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#CFD7D3', flexDirection: 'row' }, mobileNavItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 }, mobileNavText: { color: '#7D8A86', fontSize: 9.5, fontWeight: '600' }, mobileNavTextActive: { color: '#1E5547', fontWeight: '900' },
  notice: { position: 'absolute', left: 20, right: 20, bottom: 88, maxWidth: 560, alignSelf: 'center', backgroundColor: '#173D33', borderRadius: 14, paddingHorizontal: 15, paddingVertical: 13, flexDirection: 'row', alignItems: 'center', gap: 10, shadowColor: '#000', shadowOpacity: .2, shadowRadius: 12, shadowOffset: { width: 0, height: 5 } }, noticeText: { flex: 1, color: '#FFF', fontSize: 12.5, fontWeight: '700', lineHeight: 18 },
});
