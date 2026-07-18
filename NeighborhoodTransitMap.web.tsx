import L from 'leaflet';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';

type StopArrival = { id: string; route: string; routeId: string; to: string; stop: string; stopId?: string; lat?: number; lng?: number; min: number; color: string; live: boolean; provider?: 'TriMet' | 'C-TRAN' };
type Vehicle = { id: string; lat: number; lng: number; route: string; type: 'bus' | 'rail'; provider: 'TriMet' | 'C-TRAN' };

declare global { interface Window { [key: string]: unknown } }

function meters(lat1: number, lng1: number, lat2: number, lng2: number) {
  const rad = (value: number) => value * Math.PI / 180;
  const dLat = rad(lat2 - lat1); const dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character] || character));
}

function vehicleIcon(vehicle: Vehicle) {
  const color = vehicle.provider === 'C-TRAN' ? '#5F6873' : vehicle.type === 'rail' ? '#B54B3D' : '#1F6754';
  const glyph = vehicle.type === 'rail'
    ? '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="15" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 13h10M9 7h6M8 21l3-3m5 3-3-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="9" cy="15.5" r="1"/><circle cx="15" cy="15.5" r="1"/></svg>'
    : '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 12h12M8 21v-2m8 2v-2M8 7h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="15.5" r="1.2"/><circle cx="16" cy="15.5" r="1.2"/></svg>';
  return L.divIcon({ className: '', iconSize: [38, 38], iconAnchor: [19, 19], html: `<div class="sa-vehicle" style="background:${color}"><b>${glyph}</b><small>${escapeHtml(vehicle.route || 'Bus')}</small></div>` });
}

export default function NeighborhoodTransitMap({ lat, lng, arrivals, onArrival, onInteractionChange }: { lat: number; lng: number; arrivals: StopArrival[]; onArrival?: (arrival: StopArrival) => void; onInteractionChange?: (active: boolean) => void }) {
  const node = useRef<HTMLDivElement | null>(null);
  const map = useRef<L.Map | null>(null);
  const layers = useRef<L.LayerGroup | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [updated, setUpdated] = useState<Date | null>(null);
  const stops = useMemo(() => {
    const unique = new Map<string, StopArrival>();
    arrivals.filter((item) => Number.isFinite(item.lat) && Number.isFinite(item.lng)).forEach((item) => unique.set(item.stopId || item.stop, item));
    return [...unique.values()].slice(0, 8);
  }, [arrivals]);

  const loadVehicles = useCallback(async () => {
    const appId = process.env.EXPO_PUBLIC_TRIMET_APP_ID;
    if (!appId) return;
    const trimet = new Promise<any>((resolve, reject) => {
      const callbackName = `stopAssistant_${Date.now()}`;
      const script = document.createElement('script');
      const timeout = window.setTimeout(() => { script.remove(); delete window[callbackName]; reject(new Error('timeout')); }, 10000);
      window[callbackName] = (data: any) => { window.clearTimeout(timeout); script.remove(); delete window[callbackName]; resolve(data); };
      script.onerror = () => { window.clearTimeout(timeout); script.remove(); delete window[callbackName]; reject(new Error('feed')); };
      script.src = `https://developer.trimet.org/ws/v2/vehicles?appID=${encodeURIComponent(appId)}&callback=${callbackName}`;
      document.head.appendChild(script);
    });
    const apiBase = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' ? 'https://portlandmoves.org' : '';
    const [tri, ct] = await Promise.allSettled([trimet, fetch(`${apiBase}/api/ctran/vehicles`).then((response) => response.json())]);
    const next: Vehicle[] = [];
    let time = Date.now();
    if (tri.status === 'fulfilled') {
      time = Number(tri.value.resultSet?.queryTime || time);
      (tri.value.resultSet?.vehicle || []).forEach((item: any) => next.push({ id: String(item.vehicleID), lat: Number(item.latitude), lng: Number(item.longitude), route: String(item.routeNumber || ''), type: item.type === 'rail' ? 'rail' : 'bus', provider: 'TriMet' }));
    }
    if (ct.status === 'fulfilled') {
      time = Math.max(time, Number((ct.value as any).updated || 0) * 1000);
      ((ct.value as any).vehicles || []).forEach((item: any) => next.push({ id: String(item.id), lat: Number(item.latitude), lng: Number(item.longitude), route: String(item.routeId || ''), type: 'bus', provider: 'C-TRAN' }));
    }
    setVehicles(next.filter((item) => meters(lat, lng, item.lat, item.lng) <= 700));
    setUpdated(new Date(time));
  }, [lat, lng]);

  useEffect(() => {
    if (!node.current || map.current) return;
    const interactionStart = () => onInteractionChange?.(true);
    const interactionEnd = () => onInteractionChange?.(false);
    map.current = L.map(node.current, { center: [lat, lng], zoom: 18, minZoom: 16, maxZoom: 19, zoomControl: false, attributionControl: true });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors', maxZoom: 19 }).addTo(map.current);
    L.control.zoom({ position: 'topright' }).addTo(map.current);
    layers.current = L.layerGroup().addTo(map.current);
    map.current.on('dragstart zoomstart', interactionStart);
    map.current.on('dragend zoomend', interactionEnd);
    node.current.addEventListener('pointerdown', interactionStart);
    window.addEventListener('pointerup', interactionEnd);
    window.addEventListener('pointercancel', interactionEnd);
    window.setTimeout(() => map.current?.invalidateSize(), 80);
    const mapNode = node.current;
    return () => {
      map.current?.off('dragstart zoomstart', interactionStart); map.current?.off('dragend zoomend', interactionEnd);
      mapNode?.removeEventListener('pointerdown', interactionStart); window.removeEventListener('pointerup', interactionEnd); window.removeEventListener('pointercancel', interactionEnd);
      onInteractionChange?.(false); map.current?.remove(); map.current = null; layers.current = null;
    };
  }, []);
  useEffect(() => { map.current?.setView([lat, lng], 18); }, [lat, lng]);
  useEffect(() => { loadVehicles(); const timer = window.setInterval(loadVehicles, 15000); return () => window.clearInterval(timer); }, [loadVehicles]);
  useEffect(() => {
    if (!layers.current) return;
    layers.current.clearLayers();
    L.circleMarker([lat, lng], { radius: 10, color: '#FFF', weight: 4, fillColor: '#1677D2', fillOpacity: 1 }).bindTooltip('Your location or selected map center').addTo(layers.current);
    stops.forEach((stop) => {
      const marker = L.circleMarker([stop.lat!, stop.lng!], { radius: 9, color: '#FFF', weight: 3, fillColor: stop.color || '#A84C3A', fillOpacity: 1 })
        .bindTooltip(`<strong>${escapeHtml(stop.stop)}</strong><br>${escapeHtml(stop.route)} toward ${escapeHtml(stop.to)}<br><b>${stop.min} min · ${stop.live ? 'Live' : 'Scheduled'}</b>`)
        .addTo(layers.current!);
      if (onArrival) marker.on('click', () => onArrival(stop));
    });
    vehicles.forEach((vehicle) => L.marker([vehicle.lat, vehicle.lng], { icon: vehicleIcon(vehicle) }).bindTooltip(`<strong>${escapeHtml(vehicle.provider)} ${escapeHtml(vehicle.route || 'vehicle')}</strong><br>Live vehicle position`).addTo(layers.current!));
  }, [lat, lng, onArrival, stops, vehicles]);

  return <div className="sa-map-wrap"><style>{`.sa-map-wrap{height:420px;position:relative;border-radius:22px;overflow:hidden;background:#dce7e2;touch-action:none}.sa-map{height:100%;width:100%}.sa-status{position:absolute;left:12px;bottom:12px;z-index:500;background:rgba(255,255,255,.95);padding:10px 12px;border-radius:13px;color:#315a4d;font:700 11px Arial,sans-serif;box-shadow:0 5px 16px rgba(20,50,42,.18)}.sa-status strong{display:block;color:#173d33;font-size:12px;margin-bottom:3px}.sa-vehicle{width:34px;height:34px;border:2px solid #fff;border-radius:10px;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 8px rgba(10,35,28,.35);font:900 14px Arial}.sa-vehicle b{width:19px;height:19px;display:block}.sa-vehicle b svg{width:100%;height:100%}.sa-vehicle small{position:absolute;right:-7px;bottom:-6px;min-width:19px;height:18px;border-radius:9px;background:#fff;color:#173d33;border:1px solid #aebdb7;display:flex;align-items:center;justify-content:center;font:900 8px Arial;padding:0 3px}.sa-map-wrap .leaflet-control-attribution{font-size:8px}@media(max-width:700px){.sa-map-wrap{height:340px;border-radius:18px}.sa-status{left:9px;right:9px;bottom:9px}}`}</style><div ref={node} className="sa-map" aria-label="Close neighborhood transit map showing nearby stops and live vehicles" /><div className="sa-status"><strong>{vehicles.length} live vehicles · {stops.length} nearby stops</strong>{updated ? `Updated ${updated.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' })} · about 2–4 blocks` : 'Connecting to live vehicles'}</div></div>;
}
