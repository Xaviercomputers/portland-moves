import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image, ImageBackground, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';

const hero = require('./assets/images/st-johns-bridge.jpg');
const city = require('./assets/images/portland-mount-hood.jpg');

const differences = [
  { icon: 'location-outline' as const, title: 'Landmarks, not coordinates', text: 'Directions use the places Portlanders know—Powell’s, the Rose Quarter, the Schnitz—and explain which side of the street or station to use.' },
  { icon: 'rainy-outline' as const, title: 'Weather changes the route', text: 'Rain, heat and ice influence walking distance, exposed waits and transfer recommendations instead of appearing as a decorative forecast.' },
  { icon: 'ticket-outline' as const, title: 'The whole night out', text: 'Plan for doors, kickoff or dinner—and confirm the last practical trip home before committing to an event.' },
  { icon: 'accessibility-outline' as const, title: 'Access is a route choice', text: 'Step-free paths, less walking, added transfer time, larger text and spoken guidance belong in trip planning from the beginning.' },
  { icon: 'pulse-outline' as const, title: 'Honest live information', text: 'Clearly label live, scheduled, delayed and uncertain information, including when a vehicle has stopped reporting.' },
  { icon: 'git-merge-outline' as const, title: 'One regional journey', text: 'Connect TriMet, Streetcar, C-TRAN, bikes, walking and last-mile options around the trip—not around agency boundaries.' },
];

export default function AboutPage({ onHome, onExplore }: { onHome: () => void; onExplore: () => void }) {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ImageBackground source={hero} style={[styles.hero, desktop && styles.heroDesktop]} imageStyle={styles.heroImage}>
          <View style={styles.shade} />
          <View style={[styles.nav, desktop && styles.max]}>
            <TouchableOpacity onPress={onHome} style={styles.brand}>
              <View style={styles.mark}><Ionicons name="rose-outline" size={21} color="#FFF" /></View>
              <View><Text style={styles.brandTop}>PORTLAND</Text><Text style={styles.brandBottom}>MOVES</Text></View>
            </TouchableOpacity>
            <TouchableOpacity onPress={onHome} style={styles.back}><Ionicons name="arrow-back" size={17} color="#FFF" /><Text style={styles.backText}>Back to live map</Text></TouchableOpacity>
          </View>
          <View style={[styles.heroCopy, desktop && styles.max]}>
            <View style={[styles.heroTextPanel, desktop && styles.heroTextPanelDesktop]}>
              <Text style={styles.kickerLight}>WHY PORTLAND MOVES</Text>
              <Text style={[styles.heroTitle, desktop && styles.heroTitleDesktop]}>A transit app should know the city it serves.</Text>
              <Text style={[styles.heroText, desktop && styles.heroTextDesktop]}>Portland Moves is a local mobility companion designed around how people actually experience this region: through neighborhoods, landmarks, weather, events and the need to get home.</Text>
            </View>
          </View>
          <Text style={styles.credit}>Photo: J Lopes · Unsplash</Text>
        </ImageBackground>

        <View style={[styles.content, desktop && styles.max]}>
          <View style={[styles.manifesto, desktop && styles.manifestoDesktop]}>
            <View style={styles.manifestoNumber}><Text style={styles.manifestoNumberText}>01</Text></View>
            <View style={styles.manifestoCopy}>
              <Text style={styles.kicker}>OUR PURPOSE</Text>
              <Text style={[styles.sectionTitle, desktop && styles.sectionTitleDesktop]}>Make the region feel easier to reach.</Text>
              <Text style={styles.longText}>Most transit tools begin with routes and schedules. We begin with a person asking a more human question: “Can I get there comfortably, understand the trip, and still get home?” The answer should include more than minutes. It should include confidence.</Text>
            </View>
          </View>

          <View style={styles.themeBlock}>
            <View style={[styles.themeImageWrap, desktop && styles.themeImageDesktop]}><Image source={city} style={styles.themeImage} /><Text style={styles.imageCredit}>Photo: Jo Heubeck & Domi Pfenninger · Unsplash</Text></View>
            <View style={[styles.themeCopy, desktop && styles.themeCopyDesktop]}>
              <Text style={styles.kicker}>THE OVERALL THEME</Text>
              <Text style={styles.themeTitle}>Local knowledge. Calm confidence. More possibility.</Text>
              <Text style={styles.longText}>The visual identity comes from Portland itself: evergreen forests, warm brick, river blue and the City of Roses. The experience should feel welcoming and grounded—not like an operations dashboard, and not like a generic map with Portland data placed on top.</Text>
              <View style={styles.values}>
                {['Useful before clever', 'Honest about uncertainty', 'Accessible by default', 'Regional, not fragmented'].map((x) => <View key={x} style={styles.value}><Ionicons name="checkmark-circle" size={18} color="#A84C3A" /><Text style={styles.valueText}>{x}</Text></View>)}
              </View>
            </View>
          </View>

          <View style={styles.differenceHeader}><Text style={styles.kicker}>WHAT SETS IT APART</Text><Text style={[styles.sectionTitle, desktop && styles.sectionTitleDesktop]}>Not more features. Better local decisions.</Text><Text style={styles.headerText}>Real-time maps and trip planning are expected. These six ideas are the Portland Moves promise.</Text></View>
          <View style={[styles.grid, desktop && styles.gridDesktop]}>
            {differences.map((item, index) => <View key={item.title} style={[styles.difference, desktop && styles.differenceDesktop]}><View style={styles.icon}><Ionicons name={item.icon} size={24} color="#FFF" /></View><Text style={styles.cardNumber}>0{index + 1}</Text><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.cardText}>{item.text}</Text></View>)}
          </View>

          <View style={[styles.trust, desktop && styles.trustDesktop]}>
            <View style={styles.trustIcon}><Ionicons name="shield-checkmark-outline" size={30} color="#FFF" /></View>
            <View style={styles.trustCopy}><Text style={styles.kickerWarm}>THE RIDER TRUST STANDARD</Text><Text style={styles.trustTitle}>Show what we know—and what we don’t.</Text><Text style={styles.trustText}>Official agency information, inferred conditions and community reports will always be labeled separately. Portland Moves will never promise safety, accessibility or arrival precision that the available data cannot support.</Text></View>
          </View>

          <View style={[styles.creator, desktop && styles.creatorDesktop]}><View style={styles.creatorMark}><Ionicons name="person-outline" size={26} color="#FFF" /></View><View style={styles.creatorCopy}><Text style={styles.kicker}>INDEPENDENTLY CREATED IN THE REGION</Text><Text style={styles.creatorTitle}>A local project with a person and purpose behind it.</Text><Text style={styles.creatorText}>Portland Moves was created by Richard Wade through Nextstop Training & Consulting LLC to make regional transit information more understandable, useful and connected to the places riders actually want to go.</Text><Text style={styles.disclaimer}>Portland Moves is not affiliated with, endorsed by, or an official application of TriMet, C-TRAN, Portland Streetcar, Metro, the cities of Portland or Vancouver, Clark County, the states of Oregon or Washington, or any government or public transportation agency. Every data and public-information source is identified on the Regional Links page.</Text></View></View>

          <View style={styles.cta}><Text style={styles.kicker}>START WITH THE CITY</Text><Text style={styles.ctaTitle}>See Portland moving right now.</Text><Text style={styles.ctaText}>Explore the live fleet, then help shape the Portland-first features that come next.</Text><TouchableOpacity onPress={onExplore} style={styles.ctaButton}><Text style={styles.ctaButtonText}>Explore the live map</Text><Ionicons name="arrow-forward" size={18} color="#FFF" /></TouchableOpacity></View>
        </View>
        <View style={styles.footer}><View style={[styles.footerInner, desktop && styles.max]}><Text style={styles.footerBrand}>PORTLAND MOVES</Text><Text style={styles.owner}>Created by Richard Wade through Nextstop Training & Consulting LLC</Text><Text style={styles.footerText}>Made for riders across the Portland region.</Text></View></View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F3EC' }, max: { width: '100%', maxWidth: 1180, alignSelf: 'center' }, hero: { minHeight: 600, backgroundColor: '#183D33' }, heroDesktop: { minHeight: 690 }, heroImage: { resizeMode: 'cover' }, shade: { position: 'absolute', inset: 0, backgroundColor: 'rgba(9,35,29,.61)' },
  nav: { height: 84, marginHorizontal: 20, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(255,255,255,.35)', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, brand: { flexDirection: 'row', alignItems: 'center', gap: 10 }, mark: { width: 39, height: 39, borderRadius: 20, backgroundColor: '#B6513D', alignItems: 'center', justifyContent: 'center' }, brandTop: { color: '#FFF', fontSize: 13, fontWeight: '900', letterSpacing: 2.3 }, brandBottom: { color: '#E3C5B6', fontSize: 10, fontWeight: '800', letterSpacing: 4 }, back: { flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderColor: 'rgba(255,255,255,.45)', borderRadius: 22, paddingHorizontal: 14, paddingVertical: 9 }, backText: { color: '#FFF', fontSize: 12, fontWeight: '800' },
  heroCopy: { flex: 1, justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 80 }, heroTextPanel: { alignSelf: 'flex-start', backgroundColor: 'rgba(9,35,29,.66)', borderWidth: 1, borderColor: 'rgba(255,255,255,.16)', borderRadius: 23, padding: 22, maxWidth: 900 }, heroTextPanelDesktop: { padding: 32 }, kickerLight: { color: '#F0BDA5', fontSize: 10, fontWeight: '900', letterSpacing: 1.8 }, heroTitle: { color: '#FFF', fontSize: 43, lineHeight: 47, fontWeight: '900', letterSpacing: -1.5, maxWidth: 850, marginTop: 14 }, heroTitleDesktop: { fontSize: 68, lineHeight: 70, letterSpacing: -2.8 }, heroText: { color: 'rgba(255,255,255,.9)', fontSize: 17, lineHeight: 26, maxWidth: 740, marginTop: 20 }, heroTextDesktop: { fontSize: 20, lineHeight: 30 }, credit: { position: 'absolute', right: 12, bottom: 9, color: 'rgba(255,255,255,.6)', fontSize: 8 },
  content: { paddingHorizontal: 20, paddingTop: 62 }, manifesto: { gap: 20, padding: 24, marginBottom: 65, backgroundColor: 'rgba(255,255,255,.94)', borderWidth: 1, borderColor: 'rgba(201,211,206,.85)', borderRadius: 24 }, manifestoDesktop: { flexDirection: 'row', gap: 48, alignItems: 'flex-start', padding: 34 }, manifestoNumber: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#A84C3A', alignItems: 'center', justifyContent: 'center' }, manifestoNumberText: { color: '#FFF', fontWeight: '900' }, manifestoCopy: { flex: 1, maxWidth: 820, backgroundColor: 'rgba(255,255,255,.72)', borderRadius: 16, padding: 16 }, kicker: { color: '#A84C3A', fontSize: 10, fontWeight: '900', letterSpacing: 1.7, marginBottom: 9 }, sectionTitle: { color: '#173D33', fontSize: 34, lineHeight: 38, fontWeight: '900', letterSpacing: -1.2 }, sectionTitleDesktop: { fontSize: 47, lineHeight: 51, letterSpacing: -2 }, longText: { color: '#566B64', fontSize: 15, lineHeight: 25, marginTop: 18 },
  themeBlock: { position: 'relative', backgroundColor: '#E3EBE6', borderRadius: 26, overflow: 'hidden', marginBottom: 80 }, themeImageWrap: { height: 300 }, themeImageDesktop: { height: 430, width: '52%', position: 'absolute', top: 0, bottom: 0, left: 0 }, themeImage: { width: '100%', height: '100%', resizeMode: 'cover' }, imageCredit: { position: 'absolute', left: 9, bottom: 7, color: 'rgba(255,255,255,.72)', fontSize: 7.5 }, themeCopy: { padding: 27, backgroundColor: 'rgba(227,235,230,.94)' }, themeCopyDesktop: { marginLeft: '52%', minHeight: 430, padding: 45, justifyContent: 'center' }, themeTitle: { color: '#173D33', fontSize: 30, lineHeight: 34, fontWeight: '900', letterSpacing: -1 }, values: { marginTop: 21, gap: 10 }, value: { flexDirection: 'row', alignItems: 'center', gap: 9 }, valueText: { color: '#31544A', fontSize: 12.5, fontWeight: '800' },
  differenceHeader: { maxWidth: 760, marginBottom: 28 }, headerText: { color: '#687973', fontSize: 14, lineHeight: 22, marginTop: 13 }, grid: { gap: 14 }, gridDesktop: { flexDirection: 'row', flexWrap: 'wrap' }, difference: { backgroundColor: '#FFF', borderRadius: 20, padding: 24, minHeight: 250 }, differenceDesktop: { width: '31.9%', flexGrow: 1 }, icon: { width: 47, height: 47, borderRadius: 15, backgroundColor: '#28594B', alignItems: 'center', justifyContent: 'center' }, cardNumber: { position: 'absolute', right: 20, top: 20, color: '#D6DED9', fontSize: 24, fontWeight: '900' }, cardTitle: { color: '#173D33', fontSize: 20, fontWeight: '900', marginTop: 22 }, cardText: { color: '#6A7974', fontSize: 13, lineHeight: 21, marginTop: 10 },
  trust: { backgroundColor: '#244D58', borderRadius: 24, padding: 27, marginTop: 60, gap: 18 }, trustDesktop: { flexDirection: 'row', alignItems: 'center', padding: 38, gap: 28 }, trustIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,.12)', alignItems: 'center', justifyContent: 'center' }, trustCopy: { flex: 1 }, kickerWarm: { color: '#9ED0D1', fontSize: 9, fontWeight: '900', letterSpacing: 1.6 }, trustTitle: { color: '#FFF', fontSize: 27, fontWeight: '900', marginTop: 6 }, trustText: { color: 'rgba(255,255,255,.72)', fontSize: 13, lineHeight: 21, maxWidth: 780, marginTop: 7 },
  creator: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#D7E0DC', borderRadius: 24, padding: 27, marginTop: 18, gap: 18 }, creatorDesktop: { flexDirection: 'row', alignItems: 'flex-start', padding: 38, gap: 28 }, creatorMark: { width: 58, height: 58, borderRadius: 20, backgroundColor: '#A84C3A', alignItems: 'center', justifyContent: 'center' }, creatorCopy: { flex: 1 }, creatorTitle: { color: '#173D33', fontSize: 25, lineHeight: 29, fontWeight: '900' }, creatorText: { color: '#566B64', fontSize: 13.5, lineHeight: 22, marginTop: 10, maxWidth: 820 }, disclaimer: { color: '#6D5A53', fontSize: 11.5, lineHeight: 19, marginTop: 14, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#DFE5E2', fontWeight: '700' },
  cta: { alignItems: 'center', paddingVertical: 90 }, ctaTitle: { color: '#173D33', fontSize: 39, lineHeight: 43, textAlign: 'center', fontWeight: '900', letterSpacing: -1.5 }, ctaText: { color: '#687973', fontSize: 14, lineHeight: 22, textAlign: 'center', maxWidth: 560, marginTop: 12 }, ctaButton: { backgroundColor: '#A84C3A', borderRadius: 24, paddingHorizontal: 22, paddingVertical: 13, flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 24 }, ctaButtonText: { color: '#FFF', fontWeight: '900', fontSize: 13 }, footer: { backgroundColor: '#173D33', paddingHorizontal: 20, paddingVertical: 35 }, footerInner: { gap: 8 }, footerBrand: { color: '#FFF', fontWeight: '900', letterSpacing: 2 }, owner: { color: '#E8B9A5', fontSize: 12, fontWeight: '800' }, footerText: { color: 'rgba(255,255,255,.6)', fontSize: 11 },
});
