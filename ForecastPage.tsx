import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type ForecastDay = {
  date: string;
  high: number;
  low: number;
  rain: number;
  code: number;
};

type Props = {
  lat: number;
  lng: number;
  locationLabel: string;
  onBack: () => void;
};

function weatherFor(code: number) {
  if (code === 0) return { label: 'Clear', icon: 'sunny-outline' as const };
  if (code <= 3) return { label: 'Cloudy', icon: 'partly-sunny-outline' as const };
  if (code === 45 || code === 48) return { label: 'Fog', icon: 'cloud-outline' as const };
  if (code >= 51 && code <= 67) return { label: 'Rain', icon: 'rainy-outline' as const };
  if (code >= 71 && code <= 77) return { label: 'Snow', icon: 'snow-outline' as const };
  if (code >= 80 && code <= 82) return { label: 'Showers', icon: 'rainy-outline' as const };
  if (code >= 95) return { label: 'Storms', icon: 'thunderstorm-outline' as const };
  return { label: 'Changing', icon: 'partly-sunny-outline' as const };
}

function riderAdvice(day: ForecastDay) {
  if (day.rain >= 60) return 'Plan for covered stops and shorter outdoor transfers.';
  if (day.high >= 90) return 'Carry water and favor shaded stops when possible.';
  if (day.low <= 35) return 'Allow extra time for cold or slippery conditions.';
  if (day.rain >= 30) return 'A light rain layer may make waits more comfortable.';
  return 'Conditions look comfortable for walking and transfers.';
}

export default function ForecastPage({ lat, lng, locationLabel, onBack }: Props) {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  const [days, setDays] = useState<ForecastDay[]>([]);
  const [status, setStatus] = useState('Loading the seven-day forecast…');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&temperature_unit=fahrenheit&timezone=America%2FLos_Angeles&forecast_days=7`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Forecast request failed');
        const data = await response.json();
        const dates: string[] = data.daily?.time || [];
        const next = dates.map((date, index) => ({
          date,
          high: Math.round(Number(data.daily?.temperature_2m_max?.[index] ?? 0)),
          low: Math.round(Number(data.daily?.temperature_2m_min?.[index] ?? 0)),
          rain: Math.round(Number(data.daily?.precipitation_probability_max?.[index] ?? 0)),
          code: Number(data.daily?.weather_code?.[index] ?? 3),
        }));
        if (active) {
          setDays(next);
          setStatus(`Updated ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`);
        }
      } catch {
        if (active) setStatus('The forecast is temporarily unavailable. Please try again shortly.');
      }
    };
    load();
    return () => { active = false; };
  }, [lat, lng]);

  const lead = days[0];
  const leadWeather = useMemo(() => weatherFor(lead?.code ?? 3), [lead?.code]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.hero}>
          <View style={[styles.nav, desktop && styles.max]}>
            <TouchableOpacity onPress={onBack} style={styles.back} accessibilityRole="button" accessibilityLabel="Back to Portland Moves">
              <Ionicons name="arrow-back" size={18} color="#FFF" />
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>
            <Text style={styles.brand}>PORTLAND MOVES</Text>
          </View>
          <View style={[styles.heroCopy, desktop && styles.max]}>
            <Text style={styles.kicker}>SEVEN-DAY RIDER FORECAST</Text>
            <Text style={[styles.title, desktop && styles.titleDesktop]}>Plan for the wait—not just the ride.</Text>
            <Text style={styles.intro}>Weather guidance for walking, transfers and time at the stop around {locationLabel}.</Text>
            <View style={styles.updated}><View style={styles.dot} /><Text style={styles.updatedText}>{status}</Text></View>
          </View>
        </View>

        <View style={[styles.content, desktop && styles.max]}>
          {lead ? (
            <View style={[styles.today, desktop && styles.todayDesktop]}>
              <View style={styles.todayIcon}><Ionicons name={leadWeather.icon} size={42} color="#FFF" /></View>
              <View style={styles.todayCopy}>
                <Text style={styles.todayKicker}>TODAY</Text>
                <Text style={styles.todayTitle}>{leadWeather.label}</Text>
                <Text style={styles.todayAdvice}>{riderAdvice(lead)}</Text>
              </View>
              <View style={styles.todayTemps}><Text style={styles.todayHigh}>{lead.high}°</Text><Text style={styles.todayLow}>{lead.low}° low</Text></View>
            </View>
          ) : null}

          <View style={[styles.grid, desktop && styles.gridDesktop]}>
            {days.map((day, index) => {
              const condition = weatherFor(day.code);
              const date = new Date(`${day.date}T12:00:00`);
              return (
                <View key={day.date} style={[styles.day, desktop && styles.dayDesktop]}>
                  <Text style={styles.dayName}>{index === 0 ? 'Today' : date.toLocaleDateString([], { weekday: 'long' })}</Text>
                  <Text style={styles.dayDate}>{date.toLocaleDateString([], { month: 'short', day: 'numeric' })}</Text>
                  <View style={styles.dayIcon}><Ionicons name={condition.icon} size={29} color="#FFF" /></View>
                  <Text style={styles.condition}>{condition.label}</Text>
                  <Text style={styles.temps}>{day.high}° <Text style={styles.low}>/ {day.low}°</Text></Text>
                  <View style={styles.rainRow}><Ionicons name="water-outline" size={15} color="#44756B" /><Text style={styles.rain}>{day.rain}% precipitation</Text></View>
                  <Text style={styles.advice}>{riderAdvice(day)}</Text>
                </View>
              );
            })}
          </View>

          <View style={styles.sourceBox}>
            <Ionicons name="information-circle-outline" size={24} color="#FFF" />
            <View style={{ flex: 1 }}><Text style={styles.sourceTitle}>Forecast source</Text><Text style={styles.sourceText}>Forecast data is provided by Open-Meteo. Check the National Weather Service for watches, warnings and official safety information.</Text></View>
            <TouchableOpacity onPress={() => Linking.openURL('https://www.weather.gov/pqr/')} style={styles.sourceLink}><Text style={styles.sourceLinkText}>NWS Portland ↗</Text></TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F3EC' },
  page: { flexGrow: 1, backgroundColor: '#F5F3EC' },
  max: { width: '100%', maxWidth: 1180, alignSelf: 'center' },
  hero: { backgroundColor: '#244D58', minHeight: 440 },
  nav: { height: 78, marginHorizontal: 20, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(255,255,255,.25)', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderColor: 'rgba(255,255,255,.38)', borderRadius: 22, paddingHorizontal: 14, paddingVertical: 9 },
  backText: { color: '#FFF', fontWeight: '900', fontSize: 12 },
  brand: { color: '#FFF', fontSize: 12, fontWeight: '900', letterSpacing: 2 },
  heroCopy: { paddingHorizontal: 20, paddingVertical: 64 },
  kicker: { color: '#A9D0D3', fontSize: 10, fontWeight: '900', letterSpacing: 1.7 },
  title: { color: '#FFF', fontSize: 43, lineHeight: 47, fontWeight: '900', letterSpacing: -1.6, maxWidth: 800, marginTop: 12 },
  titleDesktop: { fontSize: 62, lineHeight: 66, letterSpacing: -2.5 },
  intro: { color: 'rgba(255,255,255,.77)', fontSize: 16, lineHeight: 25, maxWidth: 720, marginTop: 16 },
  updated: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 22 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#61D5A1' },
  updatedText: { color: 'rgba(255,255,255,.72)', fontSize: 11, fontWeight: '800' },
  content: { padding: 20, paddingTop: 48, paddingBottom: 70 },
  today: { backgroundColor: '#173D33', borderRadius: 22, padding: 22, flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 18 },
  todayDesktop: { padding: 28 },
  todayIcon: { width: 70, height: 70, borderRadius: 22, backgroundColor: 'rgba(255,255,255,.12)', alignItems: 'center', justifyContent: 'center' },
  todayCopy: { flex: 1 },
  todayKicker: { color: '#E6B7A3', fontSize: 9, fontWeight: '900', letterSpacing: 1.5 },
  todayTitle: { color: '#FFF', fontSize: 25, fontWeight: '900', marginTop: 5 },
  todayAdvice: { color: 'rgba(255,255,255,.68)', fontSize: 12, lineHeight: 18, marginTop: 6 },
  todayTemps: { alignItems: 'flex-end' },
  todayHigh: { color: '#FFF', fontSize: 35, fontWeight: '900' },
  todayLow: { color: 'rgba(255,255,255,.65)', fontSize: 11, fontWeight: '800' },
  grid: { gap: 12 },
  gridDesktop: { flexDirection: 'row', flexWrap: 'wrap' },
  day: { backgroundColor: '#FFF', borderRadius: 19, padding: 19, minHeight: 250 },
  dayDesktop: { width: '23.9%', flexGrow: 1 },
  dayName: { color: '#173D33', fontSize: 17, fontWeight: '900' },
  dayDate: { color: '#87938F', fontSize: 10, marginTop: 2 },
  dayIcon: { width: 50, height: 50, borderRadius: 16, backgroundColor: '#44756B', alignItems: 'center', justifyContent: 'center', marginTop: 17 },
  condition: { color: '#24483E', fontSize: 14, fontWeight: '900', marginTop: 12 },
  temps: { color: '#173D33', fontSize: 23, fontWeight: '900', marginTop: 5 },
  low: { color: '#82908B', fontSize: 15 },
  rainRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 12 },
  rain: { color: '#44756B', fontSize: 10, fontWeight: '800' },
  advice: { color: '#74817D', fontSize: 10.5, lineHeight: 16, marginTop: 10 },
  sourceBox: { backgroundColor: '#A84C3A', borderRadius: 20, padding: 20, marginTop: 24, flexDirection: 'row', alignItems: 'center', gap: 13 },
  sourceTitle: { color: '#FFF', fontSize: 14, fontWeight: '900' },
  sourceText: { color: 'rgba(255,255,255,.76)', fontSize: 10.5, lineHeight: 16, marginTop: 4 },
  sourceLink: { borderWidth: 1, borderColor: 'rgba(255,255,255,.4)', borderRadius: 16, paddingHorizontal: 11, paddingVertical: 8 },
  sourceLinkText: { color: '#FFF', fontSize: 10, fontWeight: '900' },
});
