import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image, ImageBackground, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { DestinationKind } from './DestinationPage';
import { pmTheme } from './theme';

const places: Array<{
  kind: DestinationKind;
  image: any;
  eyebrow: string;
  title: string;
  description: string;
  detail: string;
  credit: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}> = [
  { kind: 'waterfront', image: require('./assets/images/burnside-bridge.jpg'), eyebrow: 'TONIGHT · WATERFRONT', title: 'Summer evening downtown', description: 'River paths, public art and Portland landmarks with frequent transit nearby.', detail: '12 min by MAX · Direct', credit: 'Richard Hedrick', icon: 'water-outline' },
  { kind: 'food', image: require('./assets/images/food-carts.jpg'), eyebrow: 'TASTE PORTLAND', title: 'Food carts worth the trip', description: 'Start with Portland pods that are easy to reach by bus, MAX, bike or a short walk.', detail: '16 min · 4 min walk', credit: 'Sean Benesh', icon: 'restaurant-outline' },
  { kind: 'stjohns', image: require('./assets/images/st-johns-bridge.jpg'), eyebrow: 'EXPLORE OUTDOORS', title: 'St. Johns & Cathedral Park', description: 'A neighborhood day beneath the bridge, with river views and local businesses uphill.', detail: '38 min · One transfer', credit: 'J Lopes', icon: 'leaf-outline' },
];

export default function ExplorePage({ onHome, onDestination, onPlan, onStopAssistant }: { onHome: () => void; onDestination: (kind: DestinationKind) => void; onPlan: (destination: string) => void; onStopAssistant: () => void }) {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  return <SafeAreaView style={styles.safe}>
    <ScrollView showsVerticalScrollIndicator={false}>
      <ImageBackground source={require('./assets/images/portland-mount-hood.jpg')} style={[styles.hero, desktop && styles.heroDesktop]} imageStyle={styles.heroImage}>
        <View style={styles.heroShade} />
        <View style={[styles.nav, desktop && styles.max]}>
          <TouchableOpacity onPress={onHome} style={styles.back} accessibilityRole="button"><Ionicons name="arrow-back" size={18} color="#FFF" /><Text style={styles.backText}>Portland Moves</Text></TouchableOpacity>
          <TouchableOpacity onPress={onStopAssistant} style={styles.stopButton} accessibilityRole="button"><Ionicons name="locate" size={17} color="#FFF" /><Text style={styles.stopButtonText}>Stop Assistant</Text></TouchableOpacity>
        </View>
        <View style={[styles.heroCopy, desktop && styles.max]}>
          <Text style={styles.kickerLight}>EXPLORE WITHOUT DRIVING</Text>
          <Text style={[styles.heroTitle, desktop && styles.heroTitleDesktop]}>Portland is closer than it looks.</Text>
          <Text style={[styles.heroBody, desktop && styles.heroBodyDesktop]}>Choose a place worth going, learn what makes it special, then connect the outing to live regional transit.</Text>
        </View>
      </ImageBackground>

      <View style={[styles.content, desktop && styles.max]}>
        <View style={[styles.intro, desktop && styles.introDesktop]}>
          <View style={styles.introIcon}><Ionicons name="compass-outline" size={27} color="#FFF" /></View>
          <View style={styles.introCopy}><Text style={styles.kicker}>PORTLAND, ONE GOOD TRIP AT A TIME</Text><Text style={styles.introTitle}>Find the experience first. We’ll help with the ride.</Text><Text style={styles.introText}>These guides combine trusted local information with nearby transit. More neighborhoods, events, food carts and regional destinations will rotate into this space.</Text></View>
        </View>

        <View style={styles.sectionHead}><Text style={styles.kicker}>FEATURED NOW</Text><Text style={styles.sectionTitle}>Three ways to go somewhere memorable.</Text></View>
        <View style={styles.placeList}>
          {places.map((place, index) => <View key={place.kind} style={[styles.placeCard, desktop && styles.placeCardDesktop, desktop && index % 2 === 1 && styles.placeCardReverse]}>
            <View style={[styles.imageWrap, desktop && styles.imageWrapDesktop]}><Image source={place.image} style={styles.image} /><View style={styles.imageShade} /><Text style={styles.credit}>Photo: {place.credit} · Unsplash</Text></View>
            <View style={[styles.placeCopy, desktop && styles.placeCopyDesktop]}>
              <View style={styles.icon}><Ionicons name={place.icon} size={22} color="#FFF" /></View>
              <Text style={styles.placeEyebrow}>{place.eyebrow}</Text>
              <Text style={styles.placeTitle}>{place.title}</Text>
              <Text style={styles.placeDescription}>{place.description}</Text>
              <View style={styles.tripPill}><Ionicons name="train-outline" size={15} color={pmTheme.colors.evergreen} /><Text style={styles.tripText}>{place.detail}</Text></View>
              <View style={styles.placeActions}><TouchableOpacity onPress={() => onDestination(place.kind)} style={styles.guideButton} accessibilityRole="button"><Text style={styles.guideButtonText}>Open local guide</Text><Ionicons name="arrow-forward" size={16} color="#FFF" /></TouchableOpacity><TouchableOpacity onPress={() => onPlan(place.title)} style={styles.planButton} accessibilityRole="button"><Ionicons name="navigate-outline" size={16} color={c.evergreen} /><Text style={styles.planButtonText}>Plan this trip</Text></TouchableOpacity></View>
            </View>
          </View>)}
        </View>

        <View style={[styles.nextPanel, desktop && styles.nextPanelDesktop]}><View style={styles.nextIcon}><Ionicons name="sparkles-outline" size={28} color="#FFF" /></View><View style={styles.nextCopy}><Text style={styles.nextKicker}>THE COLLECTION WILL KEEP GROWING</Text><Text style={styles.nextTitle}>Neighborhoods, events and food worth the ride.</Text><Text style={styles.nextText}>Future editions will add rotating neighborhood spotlights, a deeper food-cart finder and event guides connected to the best transit options.</Text></View><TouchableOpacity onPress={onStopAssistant} style={styles.nextButton}><Text style={styles.nextButtonText}>What’s near me?</Text><Ionicons name="arrow-forward" size={17} color="#FFF" /></TouchableOpacity></View>
      </View>

      <View style={styles.footer}><View style={[styles.footerInner, desktop && styles.max]}><Text style={styles.footerBrand}>PORTLAND MOVES</Text><Text style={styles.owner}>Created by Richard Wade through Nextstop Training & Consulting LLC</Text><Text style={styles.footerText}>Local discovery connected to live regional transit.</Text></View></View>
    </ScrollView>
  </SafeAreaView>;
}

const c = pmTheme.colors;
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: c.cream }, max: { width: '100%', maxWidth: 1180, alignSelf: 'center' },
  hero: { minHeight: 520, backgroundColor: c.evergreen }, heroDesktop: { minHeight: 660 }, heroImage: { resizeMode: 'cover' }, heroShade: { position: 'absolute', inset: 0, backgroundColor: 'rgba(8,35,28,.64)' },
  nav: { height: 82, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, back: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,.45)', borderRadius: pmTheme.radius.pill, paddingHorizontal: 14, paddingVertical: 10 }, backText: { color: '#FFF', fontSize: 12, fontWeight: '900' }, stopButton: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: c.rose, borderRadius: pmTheme.radius.pill, paddingHorizontal: 14, paddingVertical: 10 }, stopButtonText: { color: '#FFF', fontSize: 11, fontWeight: '900' },
  heroCopy: { paddingHorizontal: 20, paddingTop: 82, paddingBottom: 72 }, kickerLight: { color: '#F2C3B5', fontSize: 10, fontWeight: '900', letterSpacing: 1.9 }, heroTitle: { color: '#FFF', fontSize: 47, lineHeight: 49, fontWeight: '900', letterSpacing: -2, maxWidth: 900, marginTop: 16 }, heroTitleDesktop: { fontSize: 82, lineHeight: 80, letterSpacing: -4 }, heroBody: { color: 'rgba(255,255,255,.84)', fontSize: 17, lineHeight: 27, maxWidth: 690, marginTop: 22 }, heroBodyDesktop: { fontSize: 22, lineHeight: 33 },
  content: { paddingHorizontal: 20, paddingVertical: 48 }, intro: { backgroundColor: c.paper, borderWidth: 1, borderColor: c.line, borderRadius: pmTheme.radius.feature, padding: 24, gap: 18 }, introDesktop: { flexDirection: 'row', alignItems: 'center', padding: 34 }, introIcon: { width: 58, height: 58, borderRadius: 20, backgroundColor: c.evergreenSoft, alignItems: 'center', justifyContent: 'center' }, introCopy: { flex: 1 }, kicker: { color: c.rose, fontSize: 10, fontWeight: '900', letterSpacing: 1.6 }, introTitle: { color: c.text, fontSize: 27, lineHeight: 31, fontWeight: '900', letterSpacing: -1, marginTop: 8 }, introText: { color: c.muted, fontSize: 13.5, lineHeight: 22, marginTop: 10, maxWidth: 850 },
  sectionHead: { marginTop: 72, marginBottom: 24 }, sectionTitle: { color: c.text, fontSize: 36, lineHeight: 40, fontWeight: '900', letterSpacing: -1.5, maxWidth: 760, marginTop: 8 }, placeList: { gap: 18 }, placeCard: { overflow: 'hidden', backgroundColor: c.paper, borderWidth: 1, borderColor: c.line, borderRadius: pmTheme.radius.feature }, placeCardDesktop: { minHeight: 390, flexDirection: 'row' }, placeCardReverse: { flexDirection: 'row-reverse' }, imageWrap: { height: 270, backgroundColor: c.evergreen }, imageWrapDesktop: { width: '48%', height: 'auto' }, image: { width: '100%', height: '100%', resizeMode: 'cover' }, imageShade: { position: 'absolute', inset: 0, backgroundColor: 'rgba(8,28,23,.15)' }, credit: { position: 'absolute', right: 10, bottom: 9, color: 'rgba(255,255,255,.78)', fontSize: 8, fontWeight: '700' }, placeCopy: { padding: 24 }, placeCopyDesktop: { flex: 1, padding: 42, justifyContent: 'center' }, icon: { width: 46, height: 46, borderRadius: 15, backgroundColor: c.evergreenSoft, alignItems: 'center', justifyContent: 'center' }, placeEyebrow: { color: c.rose, fontSize: 9.5, fontWeight: '900', letterSpacing: 1.4, marginTop: 22 }, placeTitle: { color: c.text, fontSize: 30, lineHeight: 34, fontWeight: '900', letterSpacing: -1.2, marginTop: 8 }, placeDescription: { color: c.muted, fontSize: 14, lineHeight: 23, maxWidth: 520, marginTop: 11 }, tripPill: { alignSelf: 'flex-start', marginTop: 20, flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: c.mist, borderRadius: pmTheme.radius.pill, paddingHorizontal: 12, paddingVertical: 9 }, tripText: { color: c.evergreen, fontSize: 11, fontWeight: '900' }, placeActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 15 }, guideButton: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: c.rose, borderRadius: pmTheme.radius.pill, paddingHorizontal: 15, paddingVertical: 11 }, guideButtonText: { color: '#FFF', fontSize: 11, fontWeight: '900' }, planButton: { flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderColor: c.line, borderRadius: pmTheme.radius.pill, paddingHorizontal: 15, paddingVertical: 11 }, planButtonText: { color: c.evergreen, fontSize: 11, fontWeight: '900' },
  nextPanel: { marginTop: 64, padding: 26, gap: 18, borderRadius: pmTheme.radius.feature, backgroundColor: c.river }, nextPanelDesktop: { flexDirection: 'row', alignItems: 'center', padding: 38 }, nextIcon: { width: 58, height: 58, borderRadius: 20, backgroundColor: 'rgba(255,255,255,.13)', alignItems: 'center', justifyContent: 'center' }, nextCopy: { flex: 1 }, nextKicker: { color: '#A9D0D3', fontSize: 9, fontWeight: '900', letterSpacing: 1.5 }, nextTitle: { color: '#FFF', fontSize: 25, lineHeight: 29, fontWeight: '900', marginTop: 6 }, nextText: { color: 'rgba(255,255,255,.7)', fontSize: 12.5, lineHeight: 20, marginTop: 7, maxWidth: 690 }, nextButton: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,.48)', borderRadius: pmTheme.radius.pill, paddingHorizontal: 16, paddingVertical: 11 }, nextButtonText: { color: '#FFF', fontSize: 11.5, fontWeight: '900' },
  footer: { backgroundColor: c.evergreenDeep, paddingHorizontal: 20, paddingVertical: 38 }, footerInner: { gap: 8 }, footerBrand: { color: '#FFF', fontWeight: '900', letterSpacing: 2 }, owner: { color: c.roseWarm, fontSize: 12, fontWeight: '800' }, footerText: { color: 'rgba(255,255,255,.56)', fontSize: 11 },
});
