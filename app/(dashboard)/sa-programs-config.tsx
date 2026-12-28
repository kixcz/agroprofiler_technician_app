import { useSidebar } from '@/lib/SidebarContext';
import { Stack } from 'expo-router';
import { Menu, Plus, X } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type ConfigTab =
  | 'programs'
  | 'funding'
  | 'categories'
  | 'allocation_types'
  | 'eligibility_rules'
  | 'policies'
  | 'formulas';

const TAB_LABELS: { key: ConfigTab; label: string }[] = [
  { key: 'programs', label: 'Programs' },
  { key: 'funding', label: 'Funding Sources' },
  { key: 'categories', label: 'Assistance Categories' },
  { key: 'allocation_types', label: 'Allocation Types' },
  { key: 'eligibility_rules', label: 'Eligibility Rules' },
  { key: 'policies', label: 'Allocation Policies' },
  { key: 'formulas', label: 'Formula Types' },
];

const INITIAL_CONFIG: Record<ConfigTab, { id: string; title: string; detail: string }[]> = {
  programs: [
    { id: 'p1', title: 'RCEF Seed Program', detail: 'Certified inbred rice seeds for RSBSA farmers' },
    { id: 'p2', title: 'National Corn Program', detail: 'Hybrid corn seed & fertilizer subsidy' },
  ],
  funding: [
    { id: 'f1', title: 'DA Regional Field Office XI', detail: 'National GAA Allocation' },
    { id: 'f2', title: 'Municipal Agriculture Trust Fund', detail: 'LGU Local Counterpart' },
  ],
  categories: [
    { id: 'ac1', title: 'Certified Seeds', detail: 'Planting material assistance' },
    { id: 'ac2', title: 'Fertilizers & Soil Ameliorants', detail: 'Organic and inorganic inputs' },
  ],
  allocation_types: [
    { id: 'at1', title: 'Inbred Rice Seeds (20kg/bag)', detail: 'Unit: bags' },
    { id: 'at2', title: 'Complete Fertilizer 14-14-14 (50kg)', detail: 'Unit: bags' },
  ],
  eligibility_rules: [
    { id: 'er1', title: 'Active RSBSA Verified Farmer', detail: 'Required for all national programs' },
    { id: 'er2', title: 'Verified Farm Parcel ≥ 0.25 ha', detail: 'Spatial GPS boundary verified' },
  ],
  policies: [
    { id: 'ap1', title: 'Max 4 Bags Seeds / Hectare', detail: 'Cap per cropping season' },
  ],
  formulas: [
    { id: 'ft1', title: 'Per Hectare Multiplier', detail: 'qty = ceil(parcel_area_ha * rate)' },
    { id: 'ft2', title: 'Flat Per Beneficiary', detail: 'Fixed quantity per eligible farmer' },
  ],
};

export default function SuperAdminProgramsConfigScreen() {
  const { openSidebar } = useSidebar();
  const [tab, setTab] = useState<ConfigTab>('programs');
  const [items, setItems] = useState(INITIAL_CONFIG);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');

  const handleAdd = () => {
    if (!title.trim()) return;
    setItems((prev) => ({
      ...prev,
      [tab]: [{ id: `cfg-${Date.now()}`, title: title.trim(), detail: detail.trim() || 'Configured via mobile' }, ...prev[tab]],
    }));
    setTitle('');
    setDetail('');
    setShowAdd(false);
  };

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
                <Text style={styles.headerTitle}>Programs & Assistance Config</Text>
                <Text style={styles.headerSub}>Super Admin • Master policies, rules & formulas</Text>
              </View>
              <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
                <Plus size={15} color="#1E293B" strokeWidth={2.5} />
                <Text style={styles.addBtnText}>Add</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsRow}>
            {TAB_LABELS.map((t) => {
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

          {items[tab].map((item) => (
            <View key={item.id} style={styles.card}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardSub}>{item.detail}</Text>
            </View>
          ))}
          <View style={{ height: 100 }} />
        </ScrollView>

        <Modal visible={showAdd} transparent animationType="fade" onRequestClose={() => setShowAdd(false)}>
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Add Master Config</Text>
                <TouchableOpacity onPress={() => setShowAdd(false)}>
                  <X size={20} color="#64748B" />
                </TouchableOpacity>
              </View>
              <Text style={styles.inputLabel}>Title *</Text>
              <TextInput style={styles.input} placeholder="Enter name" value={title} onChangeText={setTitle} />
              <Text style={styles.inputLabel}>Description / Formula</Text>
              <TextInput style={styles.input} placeholder="Enter details" value={detail} onChangeText={setDetail} />
              <TouchableOpacity style={styles.saveBtn} onPress={handleAdd}>
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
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
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
  },
  addBtnText: { fontSize: 11.5, fontFamily: 'Poppins_600SemiBold', color: '#1E293B' },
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
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardTitle: { fontSize: 13.5, fontFamily: 'Poppins_700Bold', color: '#0F172A' },
  cardSub: { fontSize: 11, fontFamily: 'Poppins_400Regular', color: '#64748B', marginTop: 2 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18 },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: { fontSize: 16, fontFamily: 'Poppins_700Bold', color: '#0F172A' },
  inputLabel: { fontSize: 11.5, fontFamily: 'Poppins_600SemiBold', color: '#334155', marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 12.5,
    fontFamily: 'Poppins_400Regular',
    marginBottom: 12,
  },
  saveBtn: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveBtnText: { fontSize: 13, fontFamily: 'Poppins_600SemiBold', color: '#FFFFFF' },
});
