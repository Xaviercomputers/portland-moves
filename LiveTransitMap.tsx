import React, { useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';

const LIVE_MAP_URL = 'https://portlandmoves.org/?page=map';
const FOCUS_LIVE_MAP_SCRIPT = `
  (function () {
    var attempts = 0;
    var focusMap = function () {
      var map = document.querySelector('.leaflet-container');
      if (!map) return false;
      map.style.touchAction = 'none';
      map.style.overscrollBehavior = 'contain';
      map.scrollIntoView({ block: 'center', inline: 'nearest' });
      return true;
    };
    focusMap();
    var timer = setInterval(function () {
      attempts += 1;
      if (focusMap() || attempts >= 40) clearInterval(timer);
    }, 250);
  })();
  true;
`;

export default function LiveTransitMap({
  expanded = false,
  onOpenFullMap,
  onInteractionChange,
  routeFocus,
  onClearRoute: _onClearRoute,
}: {
  expanded?: boolean;
  onOpenFullMap?: () => void;
  onInteractionChange?: (active: boolean) => void;
  routeFocus?: { routeId: string; routeLabel: string; provider?: 'TriMet' | 'C-TRAN' };
  onClearRoute?: () => void;
}) {
  const [failed, setFailed] = useState(false);
  const mapUrl = routeFocus ? `${LIVE_MAP_URL}&route=${encodeURIComponent(routeFocus.routeId)}&routeLabel=${encodeURIComponent(routeFocus.routeLabel)}&provider=${encodeURIComponent(routeFocus.provider || 'TriMet')}` : LIVE_MAP_URL;

  if (failed) {
    return (
      <View style={[styles.card, expanded && styles.expandedCard]}>
        <Text style={styles.kicker}>LIVE REGIONAL MAP</Text>
        <Text style={styles.title}>The map could not load in the app.</Text>
        <Text style={styles.body}>Your connection may be temporarily unavailable. Open the full Portland Moves map to see current TriMet and C-TRAN vehicles.</Text>
        <TouchableOpacity style={styles.button} onPress={() => Linking.openURL(LIVE_MAP_URL)}>
          <Text style={styles.buttonText}>Open live map</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.shell, expanded && styles.expandedShell]}>
      <View style={styles.heading}>
        <View>
          <Text style={styles.kicker}>TRIMET + C-TRAN</Text>
          <Text style={styles.title}>Live buses and trains</Text>
        </View>
        {!expanded && (
          <TouchableOpacity onPress={onOpenFullMap ?? (() => Linking.openURL(LIVE_MAP_URL))} accessibilityLabel="Open full live map">
            <Text style={styles.fullMap}>FULL MAP ↗</Text>
          </TouchableOpacity>
        )}
      </View>
      <View style={[styles.mapFrame, expanded && styles.expandedMap]}>
        <WebView
          source={{ uri: mapUrl }}
          originWhitelist={['https://*']}
          javaScriptEnabled
          domStorageEnabled
          nestedScrollEnabled
          startInLoadingState
          injectedJavaScript={FOCUS_LIVE_MAP_SCRIPT}
          onTouchStart={() => onInteractionChange?.(true)}
          onTouchEnd={() => onInteractionChange?.(false)}
          onTouchCancel={() => onInteractionChange?.(false)}
          setSupportMultipleWindows={false}
          onError={() => setFailed(true)}
          onHttpError={({ nativeEvent }) => {
            if (nativeEvent.statusCode >= 400) setFailed(true);
          }}
          renderLoading={() => (
            <View style={styles.loading}>
              <ActivityIndicator size="large" color="#A84C3A" />
              <Text style={styles.loadingText}>Loading regional vehicles…</Text>
            </View>
          )}
        />
      </View>
      <Text style={styles.attribution}>Live vehicle information from TriMet and C-TRAN · Map © OpenStreetMap contributors</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { margin: 20, padding: 16, borderRadius: 22, backgroundColor: '#F7F4EE', borderWidth: 1, borderColor: '#D9DED9' },
  expandedShell: { marginHorizontal: 12, minHeight: 720 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  kicker: { color: '#A84C3A', fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  title: { color: '#173D33', fontSize: 22, fontWeight: '900', marginTop: 4 },
  body: { color: '#60736C', fontSize: 14, lineHeight: 21, marginTop: 10 },
  fullMap: { color: '#A84C3A', fontSize: 11, fontWeight: '900', letterSpacing: 0.8 },
  mapFrame: { height: 560, overflow: 'hidden', borderRadius: 16, backgroundColor: '#DDE8E3' },
  expandedMap: { height: 720 },
  loading: { position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: '#DDE8E3' },
  loadingText: { color: '#466159', fontSize: 13, fontWeight: '700', marginTop: 12 },
  attribution: { color: '#75847F', fontSize: 9, lineHeight: 13, marginTop: 9, textAlign: 'center' },
  card: { margin: 20, padding: 24, borderRadius: 20, backgroundColor: '#DDE8E3' },
  expandedCard: { minHeight: 560, justifyContent: 'center' },
  button: { alignSelf: 'flex-start', backgroundColor: '#A84C3A', borderRadius: 999, paddingHorizontal: 18, paddingVertical: 12, marginTop: 18 },
  buttonText: { color: '#FFF', fontSize: 13, fontWeight: '900' },
});
