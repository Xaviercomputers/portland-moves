import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';

const sections = [
  {
    icon: 'location-outline' as const,
    title: 'Location information',
    body: 'Location access is optional and used only while you use Portland Moves. Nearby stops are selected on your device from bundled public stop data; precise GPS coordinates are not automatically sent to transit or weather providers. If you choose an external trip-planning or walking link, the information needed for that request may be passed to the service you opened. Portland Moves does not use background location, create a movement history, or store your precise location in an account.',
  },
  {
    icon: 'create-outline' as const,
    title: 'Information you choose to enter',
    body: 'Destination searches and travel preferences are used to provide the feature you requested. The current app does not create user accounts, and these entries are not saved to a Portland Moves user profile. If you email support, we receive the address and information you include and may retain that correspondence as reasonably necessary to respond, maintain records, and protect the service.',
  },
  {
    icon: 'phone-portrait-outline' as const,
    title: 'Technical information',
    body: 'Web hosting, network, and third-party service providers may automatically process limited technical information such as IP address, browser or device type, timestamps, request URLs, and diagnostic server logs. Portland Moves does not currently include advertising SDKs, cross-app tracking, or a dedicated user analytics service.',
  },
  {
    icon: 'git-network-outline' as const,
    title: 'Transit, maps, weather, and news services',
    body: 'Portland Moves obtains information from TriMet developer services and newsroom, C-TRAN public GTFS-realtime data, OpenStreetMap, Open-Meteo, the National Weather Service, and sources identified in the Official Regional Sources directory. Transit requests may include public stop or route identifiers but not your precise GPS coordinates. Providers may receive ordinary network and request information under their own policies. External links open services Portland Moves does not control.',
  },
  {
    icon: 'shield-checkmark-outline' as const,
    title: 'How information is used and shared',
    body: 'Information is used to operate requested features, provide support, prevent misuse, maintain security, and comply with law. Portland Moves does not sell personal information. We do not share personal information for targeted advertising. Information may be processed by service providers that help deliver the app or website, or disclosed when legally required or necessary to protect people, rights, and services.',
  },
  {
    icon: 'time-outline' as const,
    title: 'Retention and security',
    body: 'Portland Moves does not retain a user location history. Support correspondence may be retained while needed for support, legal, or operational purposes. Hosting providers may retain security and server logs according to their own schedules. We use reasonable safeguards, but no internet or mobile service can guarantee absolute security.',
  },
  {
    icon: 'people-outline' as const,
    title: 'Children and families',
    body: 'Portland Moves is a general-audience transportation service and is not directed to children under 13. We do not knowingly collect personal information from children. A parent or guardian who believes a child supplied personal information may contact us to request review and deletion.',
  },
  {
    icon: 'options-outline' as const,
    title: 'Your choices',
    body: 'You may deny or revoke location access in your device settings and continue using features that do not require your location. You may avoid entering a destination, decline to open external links, or contact us about support correspondence. Location permission can be changed at any time in Android, iOS, or browser settings.',
  },
];

export default function PrivacyPage({ onHome, onSupport }: { onHome: () => void; onSupport: () => void }) {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  return <SafeAreaView style={styles.safe}><ScrollView showsVerticalScrollIndicator={false}>
    <View style={styles.hero}>
      <View style={[styles.nav, desktop && styles.max]}>
        <TouchableOpacity onPress={onHome} style={styles.brand} accessibilityLabel="Portland Moves home"><View style={styles.mark}><Ionicons name="rose-outline" size={21} color="#FFF" /></View><View><Text style={styles.brandTop}>PORTLAND</Text><Text style={styles.brandBottom}>MOVES</Text></View></TouchableOpacity>
        <TouchableOpacity onPress={onHome} style={styles.back}><Ionicons name="arrow-back" size={17} color="#FFF" /><Text style={styles.backText}>Back home</Text></TouchableOpacity>
      </View>
      <View style={[styles.heroCopy, desktop && styles.max]}><Text style={styles.kicker}>YOUR PRIVACY</Text><Text style={[styles.heroTitle, desktop && styles.heroTitleDesktop]}>Clear information. Meaningful choices.</Text><Text style={styles.heroText}>This policy explains how Portland Moves handles information across its website and mobile apps.</Text><View style={styles.datePill}><Ionicons name="calendar-outline" size={15} color="#173D33" /><Text style={styles.dateText}>Effective July 16, 2026</Text></View></View>
    </View>
    <View style={[styles.content, desktop && styles.max]}>
      <View style={styles.summary}><Ionicons name="lock-closed-outline" size={27} color="#A84C3A" /><View style={{ flex: 1 }}><Text style={styles.summaryTitle}>Privacy in plain language</Text><Text style={styles.summaryText}>No Portland Moves account is required. We do not sell personal information, run targeted ads, or track your location in the background. Location is optional and supports nearby-transit results.</Text></View></View>
      <View style={[styles.grid, desktop && styles.gridDesktop]}>{sections.map((section) => <View key={section.title} style={[styles.card, desktop && styles.cardDesktop]}><View style={styles.icon}><Ionicons name={section.icon} size={22} color="#FFF" /></View><Text style={styles.cardTitle}>{section.title}</Text><Text style={styles.cardText}>{section.body}</Text></View>)}</View>
      <View style={styles.changes}><Text style={styles.sectionKicker}>POLICY UPDATES</Text><Text style={styles.changesTitle}>We will keep this page current.</Text><Text style={styles.changesText}>We may revise this policy as Portland Moves adds features or legal requirements change. The effective date above will be updated, and material changes will be communicated through the website, app, or another appropriate notice.</Text></View>
      <View style={styles.contact}><View style={styles.contactIcon}><Ionicons name="mail-outline" size={26} color="#FFF" /></View><View style={{ flex: 1 }}><Text style={styles.contactTitle}>Questions or privacy requests?</Text><Text style={styles.contactText}>Contact Nextstop Training & Consulting LLC at support@portlandmoves.org.</Text></View><TouchableOpacity onPress={() => Linking.openURL('mailto:support@portlandmoves.org?subject=Portland%20Moves%20privacy%20request')} style={styles.contactButton}><Text style={styles.contactButtonText}>Email support</Text><Ionicons name="arrow-forward" size={17} color="#FFF" /></TouchableOpacity></View>
    </View>
    <View style={styles.footer}><View style={[styles.footerInner, desktop && styles.max]}><Text style={styles.footerBrand}>PORTLAND MOVES</Text><Text style={styles.owner}>Created by Richard Wade through Nextstop Training & Consulting LLC</Text><View style={styles.footerLinks}><TouchableOpacity onPress={onSupport}><Text style={styles.footerLink}>Support</Text></TouchableOpacity><TouchableOpacity onPress={onHome}><Text style={styles.footerLink}>Home</Text></TouchableOpacity></View><Text style={styles.footerText}>Independent app — not a government service. Portland Moves is not affiliated with, endorsed by, or an official application of any government entity or public transportation agency.</Text></View></View>
  </ScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:'#F5F3EC'},max:{width:'100%',maxWidth:1180,alignSelf:'center'},hero:{backgroundColor:'#173D33'},nav:{height:84,marginHorizontal:20,borderBottomWidth:StyleSheet.hairlineWidth,borderBottomColor:'rgba(255,255,255,.3)',flexDirection:'row',justifyContent:'space-between',alignItems:'center'},brand:{flexDirection:'row',alignItems:'center',gap:10},mark:{width:39,height:39,borderRadius:20,backgroundColor:'#B6513D',alignItems:'center',justifyContent:'center'},brandTop:{color:'#FFF',fontSize:13,fontWeight:'900',letterSpacing:2.3},brandBottom:{color:'#E3C5B6',fontSize:10,fontWeight:'800',letterSpacing:4},back:{flexDirection:'row',alignItems:'center',gap:7,borderWidth:1,borderColor:'rgba(255,255,255,.45)',borderRadius:22,paddingHorizontal:14,paddingVertical:9},backText:{color:'#FFF',fontSize:12,fontWeight:'800'},heroCopy:{paddingHorizontal:20,paddingVertical:68},kicker:{color:'#EFB89E',fontSize:10,fontWeight:'900',letterSpacing:1.8},heroTitle:{color:'#FFF',fontSize:40,lineHeight:44,fontWeight:'900',letterSpacing:-1.4,maxWidth:820,marginTop:13},heroTitleDesktop:{fontSize:62,lineHeight:65,letterSpacing:-2.5},heroText:{color:'rgba(255,255,255,.78)',fontSize:16,lineHeight:25,maxWidth:720,marginTop:17},datePill:{alignSelf:'flex-start',marginTop:23,backgroundColor:'#F2D7C9',borderRadius:18,paddingHorizontal:12,paddingVertical:8,flexDirection:'row',alignItems:'center',gap:7},dateText:{color:'#173D33',fontSize:11,fontWeight:'900'},content:{paddingHorizontal:20,paddingVertical:46},summary:{backgroundColor:'#FFF',borderRadius:20,padding:22,flexDirection:'row',gap:15,marginBottom:30,borderWidth:1,borderColor:'#E2E6E2'},summaryTitle:{color:'#173D33',fontSize:20,fontWeight:'900'},summaryText:{color:'#65756F',fontSize:13,lineHeight:21,marginTop:6},grid:{gap:14},gridDesktop:{flexDirection:'row',flexWrap:'wrap'},card:{backgroundColor:'#FFF',borderRadius:20,padding:23,borderWidth:1,borderColor:'#E5E8E4'},cardDesktop:{width:'48.9%',flexGrow:1},icon:{width:45,height:45,borderRadius:14,backgroundColor:'#28594B',alignItems:'center',justifyContent:'center'},cardTitle:{color:'#173D33',fontSize:19,fontWeight:'900',marginTop:17},cardText:{color:'#63736D',fontSize:13,lineHeight:21,marginTop:9},changes:{marginTop:48,backgroundColor:'#E2EBE6',borderRadius:22,padding:26},sectionKicker:{color:'#A84C3A',fontSize:9,fontWeight:'900',letterSpacing:1.5},changesTitle:{color:'#173D33',fontSize:25,fontWeight:'900',marginTop:7},changesText:{color:'#5E7069',fontSize:13,lineHeight:21,marginTop:9},contact:{marginTop:22,backgroundColor:'#244D58',borderRadius:22,padding:23,flexDirection:'row',alignItems:'center',gap:15,flexWrap:'wrap'},contactIcon:{width:52,height:52,borderRadius:26,backgroundColor:'rgba(255,255,255,.13)',alignItems:'center',justifyContent:'center'},contactTitle:{color:'#FFF',fontSize:20,fontWeight:'900'},contactText:{color:'rgba(255,255,255,.72)',fontSize:12,lineHeight:18,marginTop:4},contactButton:{backgroundColor:'#A84C3A',borderRadius:20,paddingHorizontal:16,paddingVertical:11,flexDirection:'row',alignItems:'center',gap:8},contactButtonText:{color:'#FFF',fontSize:12,fontWeight:'900'},footer:{backgroundColor:'#102F27',paddingHorizontal:20,paddingVertical:36},footerInner:{gap:8},footerBrand:{color:'#FFF',fontWeight:'900',letterSpacing:2},owner:{color:'#E8B9A5',fontSize:12,fontWeight:'800'},footerLinks:{flexDirection:'row',gap:20,marginVertical:5},footerLink:{color:'#FFF',fontSize:12,fontWeight:'900'},footerText:{color:'rgba(255,255,255,.5)',fontSize:9.5},
});
