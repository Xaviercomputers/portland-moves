import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import LiveTransitMap from './LiveTransitMap';

export default function LiveMapPage({ onHome, onAbout, onLinks, routeFocus, onClearRoute }: { onHome: () => void; onAbout: () => void; onLinks: () => void; routeFocus?: { routeId: string; routeLabel: string; provider?: 'TriMet' | 'C-TRAN' }; onClearRoute?: () => void }) {
  const { width } = useWindowDimensions(); const desktop = width >= 900;
  const [pageScrollEnabled, setPageScrollEnabled] = useState(true);
  return <SafeAreaView style={styles.safe}><ScrollView scrollEnabled={pageScrollEnabled} showsVerticalScrollIndicator={false} contentContainerStyle={styles.page}>
    <View style={styles.header}><View style={[styles.headerInner, desktop && styles.max]}>
      <TouchableOpacity onPress={onHome} style={styles.brand}><View style={styles.mark}><Ionicons name="rose-outline" size={21} color="#FFF" /></View><View><Text style={styles.brandTop}>PORTLAND</Text><Text style={styles.brandBottom}>MOVES</Text></View></TouchableOpacity>
      <View style={styles.nav}><TouchableOpacity onPress={onHome}><Text style={styles.navText}>Discover</Text></TouchableOpacity>{desktop && <><TouchableOpacity onPress={onAbout}><Text style={styles.navText}>About</Text></TouchableOpacity><TouchableOpacity onPress={onLinks}><Text style={styles.navText}>Links</Text></TouchableOpacity></>}<View style={styles.livePill}><View style={styles.dot} /><Text style={styles.liveText}>LIVE MAP</Text></View></View>
    </View></View>
    <View style={styles.mapArea}><LiveTransitMap expanded routeFocus={routeFocus} onClearRoute={onClearRoute} onInteractionChange={(active) => setPageScrollEnabled(!active)} /></View>
    <View style={styles.footer}><Text style={styles.footerBrand}>PORTLAND MOVES</Text><Text style={styles.owner}>Created by Richard Wade through Nextstop Training & Consulting LLC</Text><Text style={styles.note}>Vehicle locations are supplied by TriMet and may be delayed or temporarily unavailable.</Text></View>
  </ScrollView></SafeAreaView>;
}
const styles=StyleSheet.create({safe:{flex:1,backgroundColor:'#EEF2EF'},page:{minHeight:'100%'},max:{width:'100%',maxWidth:1500,alignSelf:'center'},header:{backgroundColor:'#173D33',paddingHorizontal:20},headerInner:{height:78,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},brand:{flexDirection:'row',alignItems:'center',gap:10},mark:{width:39,height:39,borderRadius:20,backgroundColor:'#B6513D',alignItems:'center',justifyContent:'center'},brandTop:{color:'#FFF',fontSize:13,fontWeight:'900',letterSpacing:2.3},brandBottom:{color:'#E3C5B6',fontSize:10,fontWeight:'800',letterSpacing:4},nav:{flexDirection:'row',alignItems:'center',gap:22},navText:{color:'rgba(255,255,255,.8)',fontSize:12,fontWeight:'800'},livePill:{flexDirection:'row',alignItems:'center',gap:7,backgroundColor:'rgba(255,255,255,.12)',borderRadius:18,paddingHorizontal:12,paddingVertical:8},dot:{width:7,height:7,borderRadius:4,backgroundColor:'#48C68A'},liveText:{color:'#FFF',fontSize:9,fontWeight:'900',letterSpacing:1.2},mapArea:{flex:1},footer:{backgroundColor:'#102F27',padding:24,paddingHorizontal:28,gap:6},footerBrand:{color:'#FFF',fontWeight:'900',letterSpacing:2},owner:{color:'#E8B9A5',fontSize:12,fontWeight:'800'},note:{color:'rgba(255,255,255,.5)',fontSize:9.5}});
