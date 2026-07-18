import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';

const groups = [
  {
    title: 'Transit across the region', subtitle: 'Official schedules, fares, alerts and agency information.',
    links: [
      { icon: 'train-outline' as const, name: 'TriMet', detail: 'Bus, MAX and WES', url: 'https://trimet.org/' },
      { icon: 'code-slash-outline' as const, name: 'TriMet Developer Resources', detail: 'Official schedules, arrivals, alerts and vehicle data', url: 'https://developer.trimet.org/' },
      { icon: 'newspaper-outline' as const, name: 'TriMet Newsroom', detail: 'Official TriMet news used by the updates page', url: 'https://news.trimet.org/' },
      { icon: 'trail-sign-outline' as const, name: 'Portland Streetcar', detail: 'A Loop, B Loop and NS Line', url: 'https://portlandstreetcar.org/' },
      { icon: 'bus-outline' as const, name: 'C-TRAN', detail: 'Clark County and Portland service', url: 'https://www.c-tran.com/' },
      { icon: 'code-slash-outline' as const, name: 'C-TRAN Realtime Data', detail: 'Public GTFS-realtime vehicle and trip-update feeds', url: 'http://gtfs-rt.c-tran.org/gtfsrealtime/' },
      { icon: 'business-outline' as const, name: 'City of Vancouver', detail: 'Official Vancouver city information', url: 'https://www.cityofvancouver.us/' },
      { icon: 'map-outline' as const, name: 'Metro', detail: 'Official Portland metropolitan-area information', url: 'https://www.oregonmetro.gov/' },
      { icon: 'map-outline' as const, name: 'SMART', detail: 'Wilsonville regional transit', url: 'https://www.ridesmart.com/' },
      { icon: 'bus-outline' as const, name: 'Cherriots', detail: 'Salem, Keizer and Mid-Willamette Valley service', url: 'https://www.cherriots.org/' },
      { icon: 'bus-outline' as const, name: 'Sandy Area Metro', detail: 'Sandy, Gresham, Estacada and Mount Hood connections', url: 'https://www.ci.sandy.or.us/transit' },
      { icon: 'trail-sign-outline' as const, name: 'Columbia Gorge Express', detail: 'Portland, Multnomah Falls, Cascade Locks and Hood River', url: 'https://www.ridecatbus.org/columbia-gorge-express/' },
      { icon: 'water-outline' as const, name: 'The Wave / NW Connector', detail: 'Tillamook County and Oregon Coast connections', url: 'https://nwconnector.org/agencies/tillamook-county-transportation-district/' },
      { icon: 'navigate-outline' as const, name: 'POINT Intercity Bus', detail: 'State-supported intercity routes across Oregon', url: 'https://www.oregon-point.com/routes' },
      { icon: 'train-outline' as const, name: 'Amtrak Cascades', detail: 'Regional intercity rail', url: 'https://www.amtrakcascades.com/' },
    ],
  },
  {
    title: 'Official public information sources', subtitle: 'Primary sources used for transportation, parks, weather and map context.',
    links: [
      { icon: 'business-outline' as const, name: 'Portland Transportation', detail: 'Official PBOT transportation information', url: 'https://www.portland.gov/transportation' },
      { icon: 'leaf-outline' as const, name: 'Portland Parks & Recreation', detail: 'Official park locations, hours and amenities', url: 'https://www.portland.gov/parks' },
      { icon: 'rainy-outline' as const, name: 'National Weather Service Portland', detail: 'Official regional forecasts and weather alerts', url: 'https://www.weather.gov/pqr/' },
      { icon: 'partly-sunny-outline' as const, name: 'Open-Meteo', detail: 'Current conditions and forecast data', url: 'https://open-meteo.com/' },
      { icon: 'map-outline' as const, name: 'OpenStreetMap', detail: 'Community-maintained map data and attribution', url: 'https://www.openstreetmap.org/' },
      { icon: 'layers-outline' as const, name: 'Leaflet', detail: 'Open-source interactive map display software', url: 'https://leafletjs.com/' },
      { icon: 'trail-sign-outline' as const, name: 'WSDOT Southwest Region', detail: 'Official Washington travel, construction and closure information', url: 'https://wsdot.wa.gov/about/news' },
    ],
  },
  {
    title: 'Bikes and active transportation', subtitle: 'Bike share, adaptive options and official cycling resources.',
    links: [
      { icon: 'bicycle-outline' as const, name: 'BIKETOWN', detail: 'Nike-sponsored e-bikes and scooters', url: 'https://biketownpdx.com/homepage' },
      { icon: 'accessibility-outline' as const, name: 'Adaptive BIKETOWN', detail: 'Accessible cycle rentals', url: 'https://www.portland.gov/transportation/bike-share' },
      { icon: 'map-outline' as const, name: 'Portland Bike Maps', detail: 'PBOT routes and riding resources', url: 'https://www.portland.gov/transportation/walking-biking-transit-safety/bike-and-walk-maps-portland' },
      { icon: 'leaf-outline' as const, name: 'Oregon Bike & Pedestrian', detail: 'State maps, programs and safety', url: 'https://www.oregon.gov/odot/programs/pages/bikeped.aspx' },
    ],
  },
  {
    title: 'Rides, taxis and accessible options', subtitle: 'Useful backups for first mile, last mile and late-night travel.',
    links: [
      { icon: 'car-sport-outline' as const, name: 'Uber Portland', detail: 'Open the official Portland rider page', url: 'https://www.uber.com/global/en/r/cities/portland-or-us/' },
      { icon: 'car-outline' as const, name: 'Lyft', detail: 'Open Lyft rider services', url: 'https://www.lyft.com/rider' },
      { icon: 'accessibility-outline' as const, name: 'PDX WAV', detail: 'Wheelchair-accessible Uber and Lyft guidance', url: 'https://www.portland.gov/transportation/regulatory/order-ride-through-pdx-wav' },
      { icon: 'airplane-outline' as const, name: 'PDX Ground Transportation', detail: 'Transit, rides, shuttles and taxis', url: 'https://www.flypdx.com/groundtransportation' },
    ],
  },
  {
    title: 'Places, events and trip ideas', subtitle: 'Find somewhere worth going, then return here to plan the journey.',
    links: [
      { icon: 'calendar-outline' as const, name: 'Travel Portland Events', detail: 'Official events and city guide', url: 'https://www.travelportland.com/events/' },
      { icon: 'basketball-outline' as const, name: 'Rose Quarter', detail: 'Moda Center and Coliseum events', url: 'https://www.rosequarter.com/events' },
      { icon: 'football-outline' as const, name: 'Providence Park', detail: 'Timbers and Thorns venue information', url: 'https://www.providenceparkpdx.com/events' },
      { icon: 'restaurant-outline' as const, name: 'Portland Food Carts', detail: 'Travel Portland food-cart guide', url: 'https://www.travelportland.com/culture/food-cart-pods/' },
      { icon: 'earth-outline' as const, name: 'Metro Parks & Nature', detail: 'Regional parks, trails and natural areas', url: 'https://www.oregonmetro.gov/parks' },
    ],
  },
];

export default function LinksPage({ onHome, onAbout }: { onHome: () => void; onAbout: () => void }) {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  const open = async (url: string) => { if (await Linking.canOpenURL(url)) await Linking.openURL(url); };
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={[styles.nav, desktop && styles.max]}>
            <TouchableOpacity onPress={onHome} style={styles.brand}><View style={styles.mark}><Ionicons name="rose-outline" size={21} color="#FFF" /></View><View><Text style={styles.brandTop}>PORTLAND</Text><Text style={styles.brandBottom}>MOVES</Text></View></TouchableOpacity>
            <View style={styles.navActions}><TouchableOpacity onPress={onAbout}><Text style={styles.navLink}>About</Text></TouchableOpacity><TouchableOpacity onPress={onHome} style={styles.back}><Ionicons name="arrow-back" size={17} color="#FFF" /><Text style={styles.backText}>Back home</Text></TouchableOpacity></View>
          </View>
          <View style={[styles.heroCopy, desktop && styles.max]}><Text style={styles.kicker}>REGIONAL RESOURCE DIRECTORY</Text><Text style={[styles.heroTitle, desktop && styles.heroTitleDesktop]}>More ways to move—and more reasons to go.</Text><Text style={styles.heroText}>Official links for transit, BIKETOWN, rideshare, accessible transportation, events and destinations across the Portland–Vancouver region.</Text></View>
        </View>
        <View style={[styles.content, desktop && styles.max]}>
          <View style={styles.independent}><Ionicons name="shield-checkmark-outline" size={24} color="#FFF" /><View style={{ flex: 1 }}><Text style={styles.independentTitle}>Independent app — not a government service</Text><Text style={styles.independentText}>Portland Moves is operated by Nextstop Training & Consulting LLC. It does not represent, and is not affiliated with, endorsed by, or an official application of any government entity or public transportation agency.</Text></View></View>
          <View style={styles.note}><Ionicons name="open-outline" size={21} color="#A84C3A" /><View style={{ flex: 1 }}><Text style={styles.noteTitle}>Complete source and external-link directory</Text><Text style={styles.noteText}>The sources used for transit, maps, weather, news and public destination information are identified below. Links open the original provider. Portland Moves does not control their availability, prices, policies or information.</Text></View></View>
          {groups.map((group) => <View key={group.title} style={styles.group}><Text style={styles.groupTitle}>{group.title}</Text><Text style={styles.groupSub}>{group.subtitle}</Text><View style={[styles.grid, desktop && styles.gridDesktop]}>{group.links.map((item) => <TouchableOpacity key={item.name} onPress={() => open(item.url)} style={[styles.card, desktop && styles.cardDesktop]} activeOpacity={0.75}><View style={styles.icon}><Ionicons name={item.icon} size={23} color="#FFF" /></View><View style={styles.cardCopy}><Text style={styles.cardTitle}>{item.name}</Text><Text style={styles.cardDetail}>{item.detail}</Text></View><Ionicons name="open-outline" size={18} color="#9A4B3B" /></TouchableOpacity>)}</View></View>)}
        </View>
        <View style={styles.footer}><View style={[styles.footerInner, desktop && styles.max]}><Text style={styles.footerBrand}>PORTLAND MOVES</Text><Text style={styles.owner}>Created by Richard Wade through Nextstop Training & Consulting LLC</Text><Text style={styles.footerText}>Independent regional mobility information. Portland Moves is not affiliated with, endorsed by, or an official application of TriMet, C-TRAN, Portland Streetcar, Metro, the cities of Portland or Vancouver, Clark County, the states of Oregon or Washington, or any government or public transportation agency. External trademarks belong to their respective owners.</Text></View></View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F3EC' }, max: { width: '100%', maxWidth: 1180, alignSelf: 'center' }, hero: { backgroundColor: '#173D33', minHeight: 430 }, nav: { height: 84, marginHorizontal: 20, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(255,255,255,.3)', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, brand: { flexDirection: 'row', alignItems: 'center', gap: 10 }, mark: { width: 39, height: 39, borderRadius: 20, backgroundColor: '#B6513D', alignItems: 'center', justifyContent: 'center' }, brandTop: { color: '#FFF', fontSize: 13, fontWeight: '900', letterSpacing: 2.3 }, brandBottom: { color: '#E3C5B6', fontSize: 10, fontWeight: '800', letterSpacing: 4 }, navActions: { flexDirection: 'row', alignItems: 'center', gap: 18 }, navLink: { color: '#FFF', fontSize: 12, fontWeight: '800' }, back: { flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderColor: 'rgba(255,255,255,.45)', borderRadius: 22, paddingHorizontal: 14, paddingVertical: 9 }, backText: { color: '#FFF', fontSize: 12, fontWeight: '800' },
  heroCopy: { paddingHorizontal: 20, paddingVertical: 70 }, kicker: { color: '#EFB89E', fontSize: 10, fontWeight: '900', letterSpacing: 1.8 }, heroTitle: { color: '#FFF', fontSize: 40, lineHeight: 44, fontWeight: '900', letterSpacing: -1.4, maxWidth: 800, marginTop: 13 }, heroTitleDesktop: { fontSize: 61, lineHeight: 64, letterSpacing: -2.5 }, heroText: { color: 'rgba(255,255,255,.75)', fontSize: 16, lineHeight: 25, maxWidth: 720, marginTop: 17 },
  content: { paddingHorizontal: 20, paddingTop: 35, paddingBottom: 75 }, independent: { backgroundColor: '#6C352D', borderRadius: 17, padding: 18, flexDirection: 'row', gap: 12, marginBottom: 12 }, independentTitle: { color: '#FFF', fontSize: 14, fontWeight: '900' }, independentText: { color: 'rgba(255,255,255,.78)', fontSize: 11.5, lineHeight: 18, marginTop: 4 }, note: { backgroundColor: '#E6ECE8', borderRadius: 17, padding: 17, flexDirection: 'row', gap: 12, marginBottom: 52 }, noteTitle: { color: '#24483E', fontSize: 13, fontWeight: '900' }, noteText: { color: '#6B7974', fontSize: 11.5, lineHeight: 18, marginTop: 3 }, group: { marginBottom: 54 }, groupTitle: { color: '#173D33', fontSize: 28, fontWeight: '900', letterSpacing: -.8 }, groupSub: { color: '#71807B', fontSize: 13, marginTop: 6, marginBottom: 18 }, grid: { gap: 11 }, gridDesktop: { flexDirection: 'row', flexWrap: 'wrap' }, card: { minHeight: 84, backgroundColor: '#FFF', borderRadius: 17, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 13 }, cardDesktop: { width: '32.5%', flexGrow: 1, maxWidth: '49%' }, icon: { width: 45, height: 45, borderRadius: 14, backgroundColor: '#28594B', alignItems: 'center', justifyContent: 'center' }, cardCopy: { flex: 1 }, cardTitle: { color: '#173D33', fontSize: 14, fontWeight: '900' }, cardDetail: { color: '#75827E', fontSize: 11, lineHeight: 16, marginTop: 3 }, footer: { backgroundColor: '#102F27', paddingHorizontal: 20, paddingVertical: 36 }, footerInner: { gap: 8 }, footerBrand: { color: '#FFF', fontWeight: '900', letterSpacing: 2 }, owner: { color: '#E8B9A5', fontSize: 12, fontWeight: '800' }, footerText: { color: 'rgba(255,255,255,.5)', fontSize: 9.5, lineHeight: 15 },
});
