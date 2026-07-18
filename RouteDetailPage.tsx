import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';

export type RouteArrival = {
  id: string;
  route: string;
  routeId: string;
  to: string;
  stop: string;
  stopId?: string;
  lat?: number;
  lng?: number;
  min: number;
  color: string;
  live: boolean;
  detoured?: boolean;
  provider?: 'TriMet' | 'C-TRAN';
};

type Props = {
  selected: RouteArrival;
  arrivals: RouteArrival[];
  locationLabel: string;
  onBack: () => void;
  onMap: () => void;
  onPlan: (stop: string) => void;
  onWalk: () => void;
  onSelectRoute: (arrival: RouteArrival) => void;
};

function sameRoute(a: RouteArrival, b: RouteArrival) {
  return a.provider === b.provider && String(a.routeId || a.route) === String(b.routeId || b.route);
}

export default function RouteDetailPage({ selected, arrivals, locationLabel, onBack, onMap, onPlan, onWalk, onSelectRoute }: Props) {
  const { width } = useWindowDimensions();
  const desktop = width >= 800;
  const routeArrivals = useMemo(() => arrivals.filter((item) => sameRoute(item, selected)).sort((a, b) => a.min - b.min), [arrivals, selected]);
  const directions = useMemo(() => {
    const groups = new Map<string, RouteArrival[]>();
    (routeArrivals.length ? routeArrivals : [selected]).forEach((item) => {
      const key = item.to || 'In service';
      groups.set(key, [...(groups.get(key) || []), item]);
    });
    return [...groups.entries()];
  }, [routeArrivals, selected]);
  const nearbyRoutes = useMemo(() => {
    const routes = new Map<string, RouteArrival>();
    arrivals.forEach((item) => routes.set(`${item.provider}-${item.routeId || item.route}`, item));
    return [...routes.values()].slice(0, 10);
  }, [arrivals]);
  const liveCount = routeArrivals.filter((item) => item.live).length;
  const proximityLabel = locationLabel.replace(/^near\s+/i, '').trim();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.back} accessibilityRole="button" accessibilityLabel="Back to nearby departures">
            <Ionicons name="arrow-back" size={19} color="#173D33" /><Text style={styles.backText}>Nearby</Text>
          </TouchableOpacity>
          <View style={styles.livePill}><View style={styles.liveDot} /><Text style={styles.livePillText}>REGIONAL LIVE DATA</Text></View>
        </View>

        <View style={[styles.content, desktop && styles.contentDesktop]}>
          <View style={[styles.hero, { backgroundColor: selected.color || '#28594B' }]}>
            <View style={styles.heroTop}>
              <View style={styles.modeIcon}><Ionicons name={selected.route.startsWith('MAX') ? 'train-outline' : 'bus-outline'} size={24} color="#173D33" /></View>
              <View style={styles.providerPill}><Text style={styles.providerText}>{selected.provider || 'Regional transit'}</Text></View>
            </View>
            <Text style={styles.routeLabel}>{selected.route}</Text>
            <Text style={styles.routeHeading}>Toward {selected.to}</Text>
            <Text style={styles.routeSub}>From {selected.stop}</Text>
            <View style={styles.heroStatus}>
              <View style={styles.heroStatusItem}><Ionicons name="time-outline" size={16} color="#FFF" /><Text style={styles.heroStatusText}>{selected.min} min</Text></View>
              <View style={styles.heroStatusItem}><View style={styles.whiteDot} /><Text style={styles.heroStatusText}>{selected.detoured ? 'Detour reported' : selected.live ? 'Live estimate' : 'Scheduled time'}</Text></View>
            </View>
          </View>

          <View style={styles.summaryRow}>
            <View style={styles.summaryCard}><Text style={styles.summaryNumber}>{directions.length}</Text><Text style={styles.summaryLabel}>{directions.length === 1 ? 'direction nearby' : 'directions nearby'}</Text></View>
            <View style={styles.summaryCard}><Text style={styles.summaryNumber}>{routeArrivals.length || 1}</Text><Text style={styles.summaryLabel}>departures in the next hour</Text></View>
            <View style={styles.summaryCard}><Text style={styles.summaryNumber}>{liveCount}</Text><Text style={styles.summaryLabel}>live estimates</Text></View>
          </View>

          <View style={styles.sectionHeading}>
            <View><Text style={styles.eyebrow}>NEAR {proximityLabel.toUpperCase()}</Text><Text style={styles.title}>Upcoming by direction</Text></View>
            <Text style={styles.refresh}>Refreshes every 30 sec</Text>
          </View>

          <View style={[styles.directionGrid, desktop && styles.directionGridDesktop]}>
            {directions.map(([direction, items]) => (
              <View key={direction} style={[styles.directionCard, desktop && styles.directionCardDesktop]}>
                <View style={styles.directionTop}><View style={[styles.routeMini, { backgroundColor: selected.color || '#28594B' }]}><Ionicons name="navigate" size={15} color="#FFF" /></View><View style={{ flex: 1 }}><Text style={styles.directionEyebrow}>DIRECTION</Text><Text style={styles.directionTitle}>{direction}</Text></View></View>
                {items.slice(0, 5).map((item) => (
                  <View key={item.id} style={styles.timeRow}>
                    <View style={{ flex: 1 }}><Text style={styles.stopName}>{item.stop}</Text><Text style={styles.dataLabel}>{item.live ? 'Live vehicle estimate' : 'Published schedule'}{item.detoured ? ' · Detour' : ''}</Text></View>
                    <View style={styles.timePill}><Text style={styles.timeNumber}>{item.min}</Text><Text style={styles.timeUnit}>min</Text></View>
                  </View>
                ))}
              </View>
            ))}
          </View>

          <View style={styles.actions}>
            <TouchableOpacity onPress={onMap} style={styles.primaryAction}><Ionicons name="map-outline" size={19} color="#FFF" /><View><Text style={styles.primaryActionText}>View this route on the live map</Text><Text style={styles.primaryActionSub}>Only matching vehicles will be shown</Text></View><Ionicons name="arrow-forward" size={18} color="#FFF" /></TouchableOpacity>
            <TouchableOpacity onPress={onWalk} style={styles.secondaryAction}><Ionicons name="walk-outline" size={19} color="#173D33" /><View style={{ flex: 1 }}><Text style={styles.secondaryActionText}>Walk to this stop</Text><Text style={styles.secondaryActionSub}>Open pedestrian directions in OpenStreetMap</Text></View><Ionicons name="open-outline" size={17} color="#60736C" /></TouchableOpacity>
            <TouchableOpacity onPress={() => onPlan(selected.stop)} style={styles.secondaryAction}><Ionicons name="navigate-outline" size={19} color="#173D33" /><Text style={styles.secondaryActionText}>Plan a trip to {selected.stop}</Text></TouchableOpacity>
          </View>

          <View style={styles.routesSection}>
            <Text style={styles.eyebrow}>OTHER SERVICE NEARBY</Text><Text style={styles.routesTitle}>Switch routes</Text>
            <View style={styles.routeChips}>{nearbyRoutes.map((item) => {
              const active = sameRoute(item, selected);
              return <TouchableOpacity key={`${item.provider}-${item.routeId || item.route}`} onPress={() => onSelectRoute(item)} style={[styles.routeChip, active && { backgroundColor: selected.color, borderColor: selected.color }]}><Text style={[styles.routeChipText, active && styles.routeChipTextActive]}>{item.route}</Text></TouchableOpacity>;
            })}</View>
          </View>

          <Text style={styles.note}>Arrival predictions can change with traffic, operations and data availability. Confirm posted stop information when traveling.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F3EC' }, page: { minHeight: '100%', paddingBottom: 54 },
  header: { minHeight: 72, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#D7DEDA', backgroundColor: 'rgba(255,255,255,.88)' },
  back: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 10 }, backText: { color: '#173D33', fontSize: 13, fontWeight: '900' },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#E3EEE9', borderRadius: 18, paddingHorizontal: 11, paddingVertical: 8 }, liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#2F9B6B' }, livePillText: { color: '#315A4D', fontSize: 8.5, fontWeight: '900', letterSpacing: 1 },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', padding: 20 }, contentDesktop: { maxWidth: 1120, paddingTop: 34 },
  hero: { borderRadius: 26, padding: 24, minHeight: 290, justifyContent: 'flex-end', shadowColor: '#173D33', shadowOpacity: .18, shadowRadius: 24, shadowOffset: { width: 0, height: 12 } },
  heroTop: { position: 'absolute', left: 24, right: 24, top: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, modeIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,.92)' }, providerPill: { backgroundColor: 'rgba(255,255,255,.92)', borderRadius: 18, paddingHorizontal: 13, paddingVertical: 8 }, providerText: { color: '#173D33', fontSize: 9.5, fontWeight: '900', letterSpacing: .8 },
  routeLabel: { color: '#FFF', fontSize: 13, fontWeight: '900', letterSpacing: 1.6, textTransform: 'uppercase' }, routeHeading: { color: '#FFF', fontSize: 35, lineHeight: 40, fontWeight: '900', letterSpacing: -1.2, marginTop: 8 }, routeSub: { color: 'rgba(255,255,255,.82)', fontSize: 14, lineHeight: 20, fontWeight: '700', marginTop: 5 },
  heroStatus: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 22 }, heroStatusItem: { flexDirection: 'row', alignItems: 'center', gap: 7 }, heroStatusText: { color: '#FFF', fontSize: 11, fontWeight: '900' }, whiteDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#FFF' },
  summaryRow: { flexDirection: 'row', gap: 9, marginTop: 14 }, summaryCard: { flex: 1, minHeight: 98, backgroundColor: '#FFF', borderRadius: 17, padding: 14, justifyContent: 'center', borderWidth: 1, borderColor: '#E0E5E2' }, summaryNumber: { color: '#173D33', fontSize: 25, fontWeight: '900' }, summaryLabel: { color: '#71807B', fontSize: 9.5, lineHeight: 14, fontWeight: '700', marginTop: 3 },
  sectionHeading: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 14, marginTop: 40, marginBottom: 15 }, eyebrow: { color: '#A84C3A', fontSize: 9, fontWeight: '900', letterSpacing: 1.5 }, title: { color: '#173D33', fontSize: 26, lineHeight: 31, fontWeight: '900', letterSpacing: -.8, marginTop: 6 }, refresh: { color: '#82908B', fontSize: 9.5, paddingBottom: 3 },
  directionGrid: { gap: 12 }, directionGridDesktop: { flexDirection: 'row', alignItems: 'flex-start' }, directionCard: { backgroundColor: '#FFF', borderRadius: 20, padding: 17, borderWidth: 1, borderColor: '#DCE3DF' }, directionCardDesktop: { flex: 1 }, directionTop: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingBottom: 12 }, routeMini: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' }, directionEyebrow: { color: '#86928E', fontSize: 7.5, fontWeight: '900', letterSpacing: 1.1 }, directionTitle: { color: '#173D33', fontSize: 15, lineHeight: 20, fontWeight: '900', marginTop: 2 },
  timeRow: { minHeight: 74, flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#E0E5E2' }, stopName: { color: '#284C42', fontSize: 12.5, lineHeight: 17, fontWeight: '800' }, dataLabel: { color: '#7C8985', fontSize: 9.5, marginTop: 3 }, timePill: { minWidth: 57, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', backgroundColor: '#EDF3F0', borderRadius: 13, paddingHorizontal: 9, paddingVertical: 8 }, timeNumber: { color: '#173D33', fontSize: 21, fontWeight: '900' }, timeUnit: { color: '#62736D', fontSize: 8.5, marginLeft: 2 },
  actions: { gap: 10, marginTop: 20 }, primaryAction: { backgroundColor: '#173D33', borderRadius: 18, minHeight: 72, paddingHorizontal: 17, flexDirection: 'row', alignItems: 'center', gap: 12 }, primaryActionText: { color: '#FFF', fontSize: 13, fontWeight: '900' }, primaryActionSub: { color: 'rgba(255,255,255,.6)', fontSize: 9.5, marginTop: 3 }, secondaryAction: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#CED9D4', borderRadius: 17, minHeight: 54, paddingHorizontal: 17, flexDirection: 'row', alignItems: 'center', gap: 10 }, secondaryActionText: { color: '#173D33', fontSize: 11.5, fontWeight: '900', flex: 1 }, secondaryActionSub: { color: '#7B8984', fontSize: 9, marginTop: 3 },
  routesSection: { marginTop: 38, backgroundColor: '#E9EFEC', borderRadius: 20, padding: 19 }, routesTitle: { color: '#173D33', fontSize: 20, fontWeight: '900', marginTop: 5 }, routeChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }, routeChip: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#D1DCD7', borderRadius: 17, paddingHorizontal: 13, paddingVertical: 9 }, routeChipText: { color: '#315A4D', fontSize: 10.5, fontWeight: '900' }, routeChipTextActive: { color: '#FFF' },
  note: { color: '#7B8783', fontSize: 9.5, lineHeight: 15, textAlign: 'center', marginTop: 24, paddingHorizontal: 12 },
});
