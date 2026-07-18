import L from 'leaflet';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';

type Vehicle = { vehicleID: string; type: 'bus' | 'rail'; latitude: number; longitude: number; bearing?: number; routeNumber?: number | string; signMessage?: string; delay?: number; provider?: 'TriMet' | 'C-TRAN' };
type Feed = { resultSet?: { vehicle?: Vehicle[]; queryTime?: number; errorMessage?: { content?: string } } };
type CtranFeed = { updated?: number; vehicles?: Array<{ id: string; label?: string; routeId?: string; latitude: number; longitude: number; bearing?: number }> };
type RouteFocus = { routeId: string; routeLabel: string; provider?: 'TriMet' | 'C-TRAN' };
declare global { interface Window { [key: string]: unknown } }

const initialViewport = { south: 45.49, north: 45.55, west: -122.71, east: -122.64 };
const railColors: Record<string, string> = { '90': '#D94A4A', '100': '#2E70B8', '190': '#E9B928', '200': '#429765', '290': '#E06C34' };
const railNames: Record<string, string> = { '90': 'R', '100': 'B', '190': 'Y', '200': 'G', '290': 'O' };

function delayText(delay?: number) {
  if (delay == null) return 'Schedule status unavailable';
  if (Math.abs(delay) < 60) return 'Running on time';
  return delay < 0 ? `${Math.round(Math.abs(delay) / 60)} min late` : `${Math.round(delay / 60)} min early`;
}

function iconFor(v: Vehicle) {
  const rail = v.type === 'rail';
  const color = v.provider === 'C-TRAN' ? '#5F6873' : rail ? railColors[String(v.routeNumber)] || '#B24F86' : '#245F4E';
  const label = rail ? railNames[String(v.routeNumber)] || 'MAX' : String(v.routeNumber || 'Bus');
  const glyph = rail
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="15" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 13h10M9 7h6M8 21l3-3m5 3-3-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="9" cy="15.5" r="1" fill="currentColor"/><circle cx="15" cy="15.5" r="1" fill="currentColor"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 12h12M8 21v-2m8 2v-2M8 7h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="15.5" r="1.2" fill="currentColor"/><circle cx="16" cy="15.5" r="1.2" fill="currentColor"/></svg>';
  return L.divIcon({ className: '', iconSize: [38, 38], iconAnchor: [19, 19], html: `<div class="pm-vehicle ${rail ? 'pm-rail' : 'pm-bus'}" style="background:${color}"><span class="pm-transit-glyph">${glyph}</span><small>${label}</small></div>` });
}

function normalizedRoute(value?: number | string) {
  return String(value ?? '').trim().replace(/^0+(?=\d)/, '').toUpperCase();
}

export default function LiveTransitMap({ expanded = false, routeFocus, onClearRoute }: { expanded?: boolean; routeFocus?: RouteFocus; onClearRoute?: () => void }) {
  const mapNode = useRef<HTMLDivElement | null>(null);
  const map = useRef<L.Map | null>(null);
  const markers = useRef<L.LayerGroup | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updated, setUpdated] = useState<Date | null>(null);
  const [filter, setFilter] = useState<'all' | 'bus' | 'rail' | 'ctran'>('all');
  const [viewport, setViewport] = useState(initialViewport);
  const queryFocus = useMemo<RouteFocus | undefined>(() => {
    if (routeFocus) return routeFocus;
    const params = new URLSearchParams(window.location.search);
    const routeId = params.get('route');
    if (!routeId) return undefined;
    const provider = params.get('provider') === 'C-TRAN' ? 'C-TRAN' : 'TriMet';
    return { routeId, routeLabel: params.get('routeLabel') || routeId, provider };
  }, [routeFocus]);

  const loadVehicles = useCallback(async () => {
    const appId = process.env.EXPO_PUBLIC_TRIMET_APP_ID;
    if (!appId) { setError('TriMet AppID is not configured.'); setLoading(false); return; }
    const trimetPromise = new Promise<Feed>((resolve, reject) => {
      const callbackName = `trimetVehicles_${Date.now()}`;
      const script = document.createElement('script');
      let finished = false;
      const cleanup = () => { script.remove(); delete window[callbackName]; };
      const timeout = window.setTimeout(() => { if (!finished) { finished = true; cleanup(); reject(new Error('TriMet timeout')); } }, 12000);
      window[callbackName] = (data: Feed) => { finished = true; window.clearTimeout(timeout); cleanup(); resolve(data); };
      script.onerror = () => { window.clearTimeout(timeout); cleanup(); reject(new Error('TriMet feed error')); };
      script.src = `https://developer.trimet.org/ws/v2/vehicles?appID=${encodeURIComponent(appId)}&callback=${callbackName}`;
      document.head.appendChild(script);
    });
    const apiBase = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' ? 'https://portlandmoves.org' : '';
    const [trimet, ctran] = await Promise.allSettled([trimetPromise, fetch(`${apiBase}/api/ctran/vehicles`).then((response) => { if (!response.ok) throw new Error('C-TRAN feed error'); return response.json() as Promise<CtranFeed>; })]);
    const regional: Vehicle[] = [];
    let latest = Date.now();
    if (trimet.status === 'fulfilled') {
      const message = trimet.value.resultSet?.errorMessage?.content;
      if (!message) regional.push(...(trimet.value.resultSet?.vehicle || []).map((vehicle) => ({ ...vehicle, provider: 'TriMet' as const })));
      latest = Number(trimet.value.resultSet?.queryTime || latest);
    }
    if (ctran.status === 'fulfilled') {
      regional.push(...(ctran.value.vehicles || []).map((vehicle) => ({ vehicleID: vehicle.id, type: 'bus' as const, latitude: vehicle.latitude, longitude: vehicle.longitude, bearing: vehicle.bearing, routeNumber: vehicle.routeId, signMessage: vehicle.label || 'C-TRAN bus', provider: 'C-TRAN' as const })));
      latest = Math.max(latest, Number(ctran.value.updated || 0) * 1000);
    }
    setVehicles(regional);
    setUpdated(new Date(latest));
    setError(regional.length ? '' : 'Regional vehicle data is temporarily unavailable.');
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!mapNode.current || map.current) return;
    map.current = L.map(mapNode.current, { center: [45.52, -122.675], zoom: 14, minZoom: 9, maxZoom: 18, zoomControl: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors', maxZoom: 19 }).addTo(map.current);
    L.control.zoom({ position: 'topright' }).addTo(map.current);
    markers.current = L.layerGroup().addTo(map.current);
    const syncViewport = () => {
      const current = map.current?.getBounds();
      if (current) setViewport({ south: current.getSouth(), north: current.getNorth(), west: current.getWest(), east: current.getEast() });
    };
    map.current.on('moveend zoomend', syncViewport);
    syncViewport();
    window.setTimeout(() => map.current?.invalidateSize(), 50);
    return () => { map.current?.remove(); map.current = null; markers.current = null; };
  }, []);

  useEffect(() => { loadVehicles(); const id = window.setInterval(loadVehicles, 15000); return () => window.clearInterval(id); }, [loadVehicles]);
  const inView = useMemo(() => vehicles.filter((v) => v.latitude >= viewport.south && v.latitude <= viewport.north && v.longitude >= viewport.west && v.longitude <= viewport.east), [vehicles, viewport]);
  const routeVehicles = useMemo(() => vehicles.filter((v) => !queryFocus || (v.provider === queryFocus.provider && normalizedRoute(v.routeNumber) === normalizedRoute(queryFocus.routeId))), [vehicles, queryFocus]);
  const visible = useMemo(() => inView.filter((v) => {
    if (queryFocus && (v.provider !== queryFocus.provider || normalizedRoute(v.routeNumber) !== normalizedRoute(queryFocus.routeId))) return false;
    if (filter === 'all') return true;
    if (filter === 'ctran') return v.provider === 'C-TRAN';
    return v.type === filter && v.provider !== 'C-TRAN';
  }), [inView, filter, queryFocus]);

  useEffect(() => {
    if (!queryFocus || !routeVehicles.length || !map.current) return;
    const bounds = L.latLngBounds(routeVehicles.map((vehicle) => [vehicle.latitude, vehicle.longitude] as [number, number]));
    map.current.fitBounds(bounds, { padding: [45, 45], maxZoom: 14 });
  }, [queryFocus, routeVehicles]);

  useEffect(() => {
    if (!markers.current) return;
    markers.current.clearLayers();
    visible.forEach((v) => {
      const title = v.provider === 'C-TRAN' ? `C-TRAN ${v.routeNumber || ''}` : v.type === 'rail' ? 'MAX' : `TriMet ${v.routeNumber || ''}`;
      L.marker([v.latitude, v.longitude], { icon: iconFor(v) })
        .bindTooltip(`<div class="pm-tooltip-title">${title} · ${v.signMessage || 'In service'}</div><div class="pm-tooltip-meta">${delayText(v.delay)}<br>Vehicle ${v.vehicleID}</div>`, { direction: 'top', offset: [0, -12], className: 'pm-tooltip' })
        .addTo(markers.current!);
    });
  }, [visible]);

  const buses = inView.filter((v) => v.type === 'bus').length;
  const rail = inView.filter((v) => v.type === 'rail').length;
  const ctranBuses = inView.filter((v) => v.provider === 'C-TRAN').length;
  return (
    <section className={`pm-map-section ${expanded ? 'pm-expanded' : ''}`} aria-label="Live Portland transit map">
      <style>{`
        .pm-map-section{max-width:1180px;margin:0 auto;padding:38px 20px 12px;font-family:Arial,sans-serif;color:#173d33;box-sizing:border-box}.pm-map-head{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin-bottom:18px;background:rgba(245,243,236,.96);border:1px solid rgba(211,219,215,.9);border-radius:20px;padding:18px 20px;box-shadow:0 10px 26px rgba(23,61,51,.1);backdrop-filter:blur(10px)}.pm-kicker{font-size:10px;font-weight:900;letter-spacing:1.7px;color:#a84c3a;margin:0 0 8px}.pm-map-title{font-size:34px;line-height:1.05;letter-spacing:-1.2px;margin:0;font-weight:900;color:#173d33}.pm-map-sub{font-size:13px;color:#526761;margin:8px 0 0;max-width:620px}.pm-map-stats{display:flex;gap:9px;flex-wrap:wrap;justify-content:flex-end}.pm-chip{border:1px solid #cbd5d1;background:#fff;border-radius:20px;padding:8px 12px;font-size:11px;font-weight:800;color:#35564d;cursor:pointer}.pm-chip.active{background:#173d33;color:#fff;border-color:#173d33}.pm-live-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#35a26f;margin-right:6px;box-shadow:0 0 0 4px rgba(53,162,111,.12)}
        .pm-map-shell{position:relative;height:480px;border-radius:24px;overflow:hidden;background:#dce5e1;box-shadow:0 16px 40px rgba(23,61,51,.12)}.pm-expanded{max-width:none;padding:24px 28px 35px}.pm-expanded .pm-map-shell{height:calc(100vh - 245px);min-height:600px;border-radius:20px}.pm-map{height:100%;width:100%;z-index:1}.pm-map-overlay{position:absolute;z-index:500;left:17px;bottom:17px;background:rgba(255,255,255,.94);backdrop-filter:blur(10px);border-radius:14px;padding:12px 14px;box-shadow:0 5px 18px rgba(20,50,42,.16);font-size:11px;color:#49615a}.pm-map-overlay strong{display:block;color:#173d33;font-size:12px;margin-bottom:4px}.pm-agency-links{display:flex;gap:12px 18px;flex-wrap:wrap;justify-content:flex-end;margin-top:14px;padding:14px 16px;background:#fff;border:1px solid #d9ded9;border-radius:14px;box-shadow:0 6px 18px rgba(23,61,51,.07);position:relative;z-index:2}.pm-agency-link{color:#214b40;font-size:11px;font-weight:900;line-height:1.45;text-decoration:none;border-bottom:1px solid #8fa79e;padding:2px 0}.pm-agency-link:hover,.pm-agency-link:focus{color:#a84c3a;border-color:#a84c3a}
        .pm-vehicle{position:relative;width:34px;height:34px;border:2px solid #fff;box-shadow:0 3px 9px rgba(10,35,28,.35);display:flex;align-items:center;justify-content:center;color:#fff;font:900 9px Arial,sans-serif}.pm-transit-glyph{display:block;width:22px;height:22px}.pm-transit-glyph svg{display:block;width:100%;height:100%}.pm-vehicle small{position:absolute;right:-8px;bottom:-7px;min-width:17px;height:17px;padding:0 3px;border-radius:9px;background:#fff;color:#173d33;border:1px solid rgba(23,61,51,.25);display:flex;align-items:center;justify-content:center;font:900 8px Arial,sans-serif;box-sizing:border-box}.pm-bus{border-radius:8px}.pm-rail{border-radius:50%}.leaflet-tooltip.pm-tooltip{border:0;border-radius:12px;padding:11px 13px;box-shadow:0 7px 22px rgba(10,35,28,.2);color:#173d33}.pm-tooltip-title{font-weight:900;font-size:13px;margin-bottom:3px}.pm-tooltip-meta{font-size:10px;color:#647670;line-height:1.5}
        @media(max-width:700px){.pm-map-section{padding:31px 20px 8px}.pm-map-head{display:block;padding:16px}.pm-map-title{font-size:28px}.pm-map-stats{margin-top:15px;justify-content:flex-start}.pm-map-shell{height:410px;border-radius:19px}.pm-expanded{padding:22px 12px 25px}.pm-expanded .pm-map-shell{height:calc(100vh - 265px);min-height:470px;border-radius:16px}.pm-map-overlay{left:10px;bottom:10px}.pm-chip{padding:7px 10px}.pm-agency-links{justify-content:flex-start;padding:14px;margin-top:12px}.pm-agency-link{flex:1 1 240px;font-size:12px}}
      `}</style>
      <div className="pm-map-head"><div><p className="pm-kicker">{queryFocus ? `${queryFocus.provider} · ${queryFocus.routeLabel}` : 'LIVE ACROSS THE PORTLAND–VANCOUVER REGION'}</p><h2 className="pm-map-title">{queryFocus ? `Live ${queryFocus.routeLabel} vehicles.` : 'See the region moving.'}</h2><p className="pm-map-sub"><span className="pm-live-dot" />{queryFocus ? `${routeVehicles.length} matching vehicles found across the regional feed.` : 'TriMet and C-TRAN vehicles refresh every 15 seconds. Gray bus icons identify C-TRAN service.'}</p></div><div className="pm-map-stats" role="group" aria-label="Filter vehicles">{queryFocus ? <button className="pm-chip active" onClick={() => { onClearRoute?.(); if (!onClearRoute) window.location.href = '?page=map'; }}>Show all routes</button> : <><button className={`pm-chip ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All {inView.length}</button><button className={`pm-chip ${filter === 'rail' ? 'active' : ''}`} onClick={() => setFilter('rail')}>MAX {rail}</button><button className={`pm-chip ${filter === 'bus' ? 'active' : ''}`} onClick={() => setFilter('bus')}>TriMet bus {Math.max(0, buses - ctranBuses)}</button><button className={`pm-chip ${filter === 'ctran' ? 'active' : ''}`} onClick={() => setFilter('ctran')}>C-TRAN {ctranBuses}</button></>}</div></div>
      <div className="pm-map-shell"><div ref={mapNode} className="pm-map" /><div className="pm-map-overlay"><strong>{loading ? 'Finding regional vehicles…' : error || `${visible.length} vehicles shown`}</strong>{updated ? `TriMet + C-TRAN · Updated ${updated.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' })}` : 'Connecting to regional transit'}</div></div>
      <div className="pm-agency-links"><a className="pm-agency-link" href="https://www.c-tran.com/" target="_blank" rel="noreferrer">C-TRAN routes, fares & alerts ↗</a><a className="pm-agency-link" href="https://trimet.org/home/planner" target="_blank" rel="noreferrer">Plan a TriMet + C-TRAN trip ↗</a></div>
    </section>
  );
}
