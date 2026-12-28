import { useSidebar } from '@/lib/SidebarContext';
import { Stack } from 'expo-router';
import { Building2, CheckCircle2, Menu, Scale } from 'lucide-react-native';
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

type InfraTab = 'organizations' | 'units' | 'eligibilities';

export default function SuperAdminInfrastructureScreen() {
  const { openSidebar } = useSidebar();
  const [tab, setTab] = useState<InfraTab>('organizations');

  const orgs = [
    { id: 'o1', name: 'Poblacion Irrigators Association (IA)', members: '42 farmers', barangay: 'Brgy. Poblacion' },
    { id: 'o2', name: 'San Isidro Multi-Purpose Farmers Coop (FCA)', members: '68 farmers', barangay: 'Brgy. San Isidro' },
  ];
  const units = [
    { id: 'u1', name: 'Bags (20kg / 50kg)', symbol: 'bags' },
    { id: 'u2', name: 'Kilograms', symbol: 'kg' },
    { id: 'u3', name: 'Liters', symbol: 'L' },
    { id: 'u4', name: 'Hectares', symbol: 'ha' },
    { id: 'u5', name: 'Heads (Livestock)', symbol: 'heads' },
  ];
  const eligibilities = [
    { id: 'e1', farmer: 'Juan Dela Cruz (LFID-2026-001)', program: 'RCEF Seed Program', status: 'Eligible' },
    { id: 'e2', farmer: 'Maria Santos (LFID-2026-002)', program: 'National Corn Program', status: 'Eligible' },
  ];

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#1E293B" translucent />
        <View style={styles.header}>
          <SafeAreaView edges={['top']} style={styles.headerSafe}>
            <View style={styles.headerRow}>
              <TouchableOpacity onPress={openSidebar} style={styles.menuBtn}>
                <Menu size={22} color="#FFFFFF" strokeWidth={2.4} />
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={styles.headerTitle}>Supporting Infrastructure</Text>
                <Text style={styles.headerSub}>Super Admin • Organizations, Units & Eligibilities</Text>
              </View>
            </View>
          </SafeAreaView>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsRow}>
            {(
              [
                { key: 'organizations', label: 'Organizations' },
                { key: 'units', label: 'Unit of Measures' },
                { key: 'eligibilities', label: 'Farmer Eligibilities' },
              ] as const
            ).map((t) => {
              const active = tab === t.key;
              return (
                <TouchableOpacity
                  key={t.key}
                  style={[styles.pill, active && styles.pillActive]}
                  onPress={() => setTab(t.key)}
                >
                  <Text style={[styles.pillText, active && styles.pillTextActive]}>{t.label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {tab === 'organizations' &&
            orgs.map((o) => (
              <View key={o.id} style={styles.card}>
                <View style={styles.iconBox}>
                  <Building2 size={18} color="#1E293B" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{o.name}</Text>
                  <Text style={styles.cardSub}>
                    {o.barangay} • {o.members}
                  </Text>
                </View>
              </View>
            ))}

          {tab === 'units' &&
            units.map((u) => (
              <View key={u.id} style={styles.card}>
                <View style={styles.iconBox}>
                  <Scale size={18} color="#1E293B" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{u.name}</Text>
                </View>
                <View style={styles.codeBadge}>
                  <Text style={styles.codeBadgeText}>{u.symbol}</Text>
                </View>
              </View>
            ))}

          {tab === 'eligibilities' &&
            eligibilities.map((e) => (
              <View key={e.id} style={styles.card}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{e.farmer}</Text>
                  <Text style={styles.cardSub}>{e.program}</Text>
                </View>
                <View style={styles.eligibleBadge}>
                  <CheckCircle2 size={12} color="#15803D" />
                  <Text style={styles.eligibleText}>{e.status}</Text>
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
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { backgroundColor: '#1E293B', paddingBottom: 16 },
  headerSafe: { paddingHorizontal: 16, paddingTop: Platform.OS === 'android' ? 10 : 4 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  menuBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontFamily: 'Poppins_700Bold', color: '#FFFFFF' },
  headerSub: { fontSize: 10.5, fontFamily: 'Poppins_400Regular', color: 'rgba(255,255,255,0.8)' },
  scrollContent: { paddingHorizontal: 16, paddingTop: 16 },
  pillsRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  pill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pillActive: { backgroundColor: '#1E293B', borderColor: '#1E293B' },
  pillText: { fontSize: 11, fontFamily: 'Poppins_600SemiBold', color: '#475569' },
  pillTextActive: { color: '#FFFFFF' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { fontSize: 13, fontFamily: 'Poppins_700Bold', color: '#0F172A' },
  cardSub: { fontSize: 11, fontFamily: 'Poppins_400Regular', color: '#64748B' },
  codeBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  codeBadgeText: { fontSize: 11, fontFamily: 'Poppins_600SemiBold', color: '#334155' },
  eligibleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  eligibleText: { fontSize: 10.5, fontFamily: 'Poppins_600SemiBold', color: '#15803D' },
});
