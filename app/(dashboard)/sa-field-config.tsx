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

type FieldTab = 'damage_categories' | 'damage_types' | 'monitoring_categories';

const INITIAL: Record<FieldTab, { id: string; name: string; sub: string }[]> = {
  damage_categories: [
    { id: 'dc1', name: 'Weather & Hydro-Meteorological', sub: 'Typhoons, floods, drought' },
    { id: 'dc2', name: 'Pest Infestation', sub: 'Insects, rodents, invasive species' },
    { id: 'dc3', name: 'Plant Disease', sub: 'Bacterial, fungal, viral blights' },
  ],
  damage_types: [
    { id: 'dt1', name: 'Flash Flood / Submergence', sub: 'Category: Weather' },
    { id: 'dt2', name: 'Brown Planthopper (BPH)', sub: 'Category: Pest Infestation' },
    { id: 'dt3', name: 'Rice Blast / Tungro', sub: 'Category: Plant Disease' },
  ],
  monitoring_categories: [
    { id: 'mc1', name: 'Wet Season Cropping Cycle', sub: 'Standard vegetative to harvest tracking' },
    { id: 'mc2', name: 'Post-Typhoon Recovery Check', sub: 'Emergency field validation' },
  ],
};

export default function SuperAdminFieldConfigScreen() {
  const { openSidebar } = useSidebar();
  const [tab, setTab] = useState<FieldTab>('damage_categories');
  const [data, setData] = useState(INITIAL);
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [sub, setSub] = useState('');

  const handleAdd = () => {
    if (!name.trim()) return;
    setData((prev) => ({
      ...prev,
      [tab]: [{ id: `fc-${Date.now()}`, name: name.trim(), sub: sub.trim() || 'Active classification' }, ...prev[tab]],
    }));
    setName('');
    setSub('');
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
                <Text style={styles.headerTitle}>Damage & Monitoring Config</Text>
                <Text style={styles.headerSub}>Super Admin • Damage types & monitoring categories</Text>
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
            {(
              [
                { key: 'damage_categories', label: 'Damage Categories' },
                { key: 'damage_types', label: 'Damage Types' },
                { key: 'monitoring_categories', label: 'Monitoring Categories' },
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

          {data[tab].map((item) => (
            <View key={item.id} style={styles.card}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardSub}>{item.sub}</Text>
            </View>
          ))}
          <View style={{ height: 100 }} />
        </ScrollView>

        <Modal visible={showAdd} transparent animationType="fade" onRequestClose={() => setShowAdd(false)}>
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Add Classification</Text>
                <TouchableOpacity onPress={() => setShowAdd(false)}>
                  <X size={20} color="#64748B" />
                </TouchableOpacity>
              </View>
              <Text style={styles.inputLabel}>Name *</Text>
              <TextInput style={styles.input} placeholder="Enter classification name" value={name} onChangeText={setName} />
              <Text style={styles.inputLabel}>Description</Text>
              <TextInput style={styles.input} placeholder="Enter description" value={sub} onChangeText={setSub} />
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
