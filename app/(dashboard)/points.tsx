import { useSidebar } from '@/lib/SidebarContext';
import { Stack } from 'expo-router';
import { Award, Gift, Menu, Sliders, Star } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type PointsTab = 'dashboard' | 'rules' | 'redemptions';

export default function PointsManagementScreen() {
  const { openSidebar } = useSidebar();
  const [tab, setTab] = useState<PointsTab>('dashboard');

  const tiers = [
    { name: 'Gold', count: 2, minPts: '1,000+ pts', bg: '#FEF3C7', color: '#B45309' },
    { name: 'Silver', count: 3, minPts: '500+ pts', bg: '#F1F5F9', color: '#475569' },
    { name: 'Bronze', count: 4, minPts: '200+ pts', bg: '#FFEDD5', color: '#C2410C' },
    { name: 'Seedling', count: 6, minPts: '0+ pts', bg: '#DCFCE7', color: '#15803D' },
  ];

  const rules = [
    { id: 'r1', action: 'RSBSA Profile Verified', pts: '+100 pts', active: true },
    { id: 'r2', action: 'On-Time Crop Monitoring Check', pts: '+50 pts', active: true },
    { id: 'r3', action: 'QR Assistance Acknowledgement', pts: '+25 pts', active: true },
    { id: 'r4', action: 'Geotagged Farm Parcel Mapping', pts: '+75 pts', active: true },
  ];

  const redemptions = [
    { id: 'rd1', farmer: 'Juan Dela Cruz', reward: 'Organic Fertilizer Pack (2 bags)', pts: '500 pts', status: 'Approved' },
    { id: 'rd2', farmer: 'Maria Santos', reward: 'Vegetable Seed Starter Kit', pts: '250 pts', status: 'Pending' },
  ];

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0F5128" translucent />
        <View style={styles.header}>
          <SafeAreaView edges={['top']} style={styles.headerSafe}>
            <View style={styles.headerRow}>
              <TouchableOpacity onPress={openSidebar} style={styles.menuBtn}>
                <Menu size={22} color="#FFFFFF" strokeWidth={2.4} />
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={styles.headerTitle}>Points Management</Text>
                <Text style={styles.headerSub}>Farmer tiers, earning rules & reward redemptions</Text>
              </View>
            </View>
          </SafeAreaView>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Tabs */}
          <View style={styles.tabRow}>
            {(
              [
                { key: 'dashboard', label: 'Dashboard', icon: Award },
                { key: 'rules', label: 'Point Rules', icon: Sliders },
                { key: 'redemptions', label: 'Redemptions', icon: Gift },
              ] as const
            ).map((t) => {
              const active = tab === t.key;
              const Icon = t.icon;
              return (
                <TouchableOpacity
                  key={t.key}
                  style={[styles.tabBtn, active && styles.tabBtnActive]}
                  onPress={() => setTab(t.key)}
                >
                  <Icon size={14} color={active ? '#FFFFFF' : '#475569'} />
                  <Text style={[styles.tabBtnText, active && styles.tabBtnTextActive]}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {tab === 'dashboard' && (
            <View style={styles.tierGrid}>
              {tiers.map((tier) => (
                <View key={tier.name} style={[styles.tierCard, { backgroundColor: tier.bg }]}>
                  <Star size={18} color={tier.color} />
                  <Text style={[styles.tierCount, { color: tier.color }]}>{tier.count}</Text>
                  <Text style={[styles.tierName, { color: tier.color }]}>{tier.name}</Text>
                  <Text style={styles.tierMin}>{tier.minPts}</Text>
                </View>
              ))}
            </View>
          )}

          {tab === 'rules' &&
            rules.map((r) => (
              <View key={r.id} style={styles.listCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.listTitle}>{r.action}</Text>
                  <Text style={styles.listSub}>Automatic award upon verified sync</Text>
                </View>
                <View style={styles.ptsBadge}>
                  <Text style={styles.ptsBadgeText}>{r.pts}</Text>
                </View>
              </View>
            ))}

          {tab === 'redemptions' &&
            redemptions.map((rd) => (
              <View key={rd.id} style={styles.listCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.listTitle}>{rd.reward}</Text>
                  <Text style={styles.listSub}>
                    {rd.farmer} • {rd.pts}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusChip,
                    { backgroundColor: rd.status === 'Approved' ? '#DCFCE7' : '#FEF3C7' },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusChipText,
                      { color: rd.status === 'Approved' ? '#15803D' : '#B45309' },
                    ]}
                  >
                    {rd.status}
                  </Text>
                </View>
              </View>
            ))}

          <View style={{ height: 100 }} />
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3FAF5' },
  header: { backgroundColor: '#0F5128', paddingBottom: 16 },
  headerSafe: { paddingHorizontal: 16, paddingTop: Platform.OS === 'android' ? 10 : 4 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  menuBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontFamily: 'Poppins_700Bold', color: '#FFFFFF' },
  headerSub: { fontSize: 11, fontFamily: 'Poppins_400Regular', color: 'rgba(255,255,255,0.85)' },
  scrollContent: { paddingHorizontal: 16, paddingTop: 16 },
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tabBtnActive: { backgroundColor: '#0F5128', borderColor: '#0F5128' },
  tabBtnText: { fontSize: 11, fontFamily: 'Poppins_600SemiBold', color: '#475569' },
  tabBtnTextActive: { color: '#FFFFFF' },
  tierGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tierCard: {
    width: '48%',
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    gap: 2,
  },
  tierCount: { fontSize: 22, fontFamily: 'Poppins_700Bold', marginTop: 4 },
  tierName: { fontSize: 13, fontFamily: 'Poppins_700Bold' },
  tierMin: { fontSize: 10.5, fontFamily: 'Poppins_400Regular', color: '#64748B' },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  listTitle: { fontSize: 13, fontFamily: 'Poppins_700Bold', color: '#0F172A' },
  listSub: { fontSize: 11, fontFamily: 'Poppins_400Regular', color: '#64748B' },
  ptsBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  ptsBadgeText: { fontSize: 11, fontFamily: 'Poppins_700Bold', color: '#059669' },
  statusChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusChipText: { fontSize: 10.5, fontFamily: 'Poppins_600SemiBold' },
});
