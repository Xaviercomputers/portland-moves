import GtfsRealtimeBindings from 'gtfs-realtime-bindings';

const FEEDS = {
  vehicles: 'http://gtfs-rt.c-tran.org/gtfsrealtime/VehiclePositions',
  trips: 'http://gtfs-rt.c-tran.org/gtfsrealtime/TripUpdates',
};

function numberValue(value) {
  if (value == null) return null;
  if (typeof value === 'number') return value;
  if (typeof value.toNumber === 'function') return value.toNumber();
  return Number(value);
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=10, s-maxage=10',
      'access-control-allow-origin': '*',
    },
  });
}

async function ctranFeed(kind) {
  const upstream = await fetch(FEEDS[kind], { headers: { Accept: 'application/x-google-protobuf' } });
  if (!upstream.ok) return json({ error: `C-TRAN feed returned ${upstream.status}` }, 502);
  const decoded = GtfsRealtimeBindings.transit_realtime.FeedMessage.decode(new Uint8Array(await upstream.arrayBuffer()));
  const updated = numberValue(decoded.header?.timestamp) || Math.floor(Date.now() / 1000);
  if (kind === 'vehicles') {
    const vehicles = decoded.entity.flatMap((entity) => {
      const vehicle = entity.vehicle;
      if (!vehicle?.position) return [];
      return [{
        id: vehicle.vehicle?.id || entity.id,
        label: vehicle.vehicle?.label || '',
        routeId: vehicle.trip?.routeId || '',
        tripId: vehicle.trip?.tripId || '',
        latitude: vehicle.position.latitude,
        longitude: vehicle.position.longitude,
        bearing: vehicle.position.bearing ?? null,
        speed: vehicle.position.speed ?? null,
        timestamp: numberValue(vehicle.timestamp),
      }];
    });
    return json({ provider: 'C-TRAN', updated, vehicles });
  }
  const trips = decoded.entity.flatMap((entity) => {
    const update = entity.tripUpdate;
    if (!update?.trip) return [];
    return [{
      id: entity.id,
      tripId: update.trip.tripId || '',
      routeId: update.trip.routeId || '',
      directionId: update.trip.directionId ?? null,
      vehicleId: update.vehicle?.id || '',
      timestamp: numberValue(update.timestamp),
      stops: (update.stopTimeUpdate || []).map((stop) => ({
        stopId: stop.stopId || '',
        sequence: stop.stopSequence ?? null,
        arrival: numberValue(stop.arrival?.time),
        departure: numberValue(stop.departure?.time),
        delay: stop.arrival?.delay ?? stop.departure?.delay ?? null,
        relationship: stop.scheduleRelationship ?? null,
      })),
    }];
  });
  return json({ provider: 'C-TRAN', updated, trips });
}

const worker = {
  async fetch(request, env) {
    const requestUrl = new URL(request.url);
    if (request.method === 'GET' && requestUrl.pathname === '/api/ctran/vehicles') {
      try { return await ctranFeed('vehicles'); } catch (error) { return json({ error: 'C-TRAN vehicle data is temporarily unavailable.' }, 502); }
    }
    if (request.method === 'GET' && requestUrl.pathname === '/api/ctran/trips') {
      try { return await ctranFeed('trips'); } catch (error) { return json({ error: 'C-TRAN arrival data is temporarily unavailable.' }, 502); }
    }
    const response = await env.ASSETS.fetch(request);
    if (response.status !== 404 || request.method !== 'GET') return response;

    requestUrl.pathname = '/index.html';
    return env.ASSETS.fetch(new Request(requestUrl, request));
  },
};

export default worker;
