import { useSidebar } from '@/lib/SidebarContext';
import { Stack } from 'expo-router';
import { Layers, Leaf, Menu, Plus, Search, Sprout, X } from 'lucide-react-native';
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

type TabKey = 'categories' | 'commodities' | 'varieties';

interface LibraryItem {
  id: string;
  name: string;
  parent?: string;
  code: string;
}

const INITIAL_DATA: Record<TabKey, LibraryItem[]> = {
  categories: [
    { id: 'cat-1', name: 'Cereals & Grains', code: 'CAT-CER' },
    { id: 'cat-2', name: 'High-Value Vegetables', code: 'CAT-VEG' },
    { id: 'cat-3', name: 'Fruit Crops & Plantation', code: 'CAT-FRT' },
    { id: 'cat-4', name: 'Livestock & Poultry', code: 'CAT-LVS' },
  ],
  commodities: [
    { id: 'com-1', name: 'Rice (Palay)', parent: 'Cereals & Grains', code: 'COM-RICE' },
    { id: 'com-2', name: 'Yellow / White Corn', parent: 'Cereals & Grains', code: 'COM-CORN' },
    { id: 'com-3', name: 'Cavendish / Cardava Banana', parent: 'Fruit Crops & Plantation', code: 'COM-BAN' },
    { id: 'com-4', name: 'Eggplant / Tomato', parent: 'High-Value Vegetables', code: 'COM-VEG' },
  ],
  varieties: [
    { id: 'var-1', name: 'NSIC Rc 222 (Tubigan 18)', parent: 'Rice (Palay)', code: 'VAR-RC222' },
    { id: 'var-2', name: 'NSIC Rc 160 (Tubigan 14)', parent: 'Rice (Palay)', code: 'VAR-RC160' },
    { id: 'var-3', name: 'IPB Var 6 (OPV Corn)', parent: 'Yellow / White Corn', code: 'VAR-IPB6' },
  ],
};

export default function SuperAdminCropLibraryScreen() {
  const { openSidebar } = useSidebar();
  const [tab, setTab] = useState<TabKey>('categories');
  const [data, setData] = useState(INITIAL_DATA);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [parent, setParent] = useState('');

  const items = data[tab].filter((i) =>
    i.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  const handleAdd = () => {
    if (!name.trim()) return;
    const prefix = tab === 'categories' ? 'CAT' : tab === 'commodities' ? 'COM' : 'VAR';
    const next: LibraryItem = {
      id: `${prefix.toLowerCase()}-${Date.now()}`,
      name: name.trim(),
      parent: parent.trim() || undefined,
      code: `${prefix}-${Math.floor(100 + Math.random() * 900)}`,
    };
    setData((prev) => ({ ...prev, [tab]: [next, ...prev[tab]] }));
    setName('');
    setParent('');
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
                <Text style={styles.headerTitle}>Crop Library</Text>
                <Text style={styles.headerSub}>Super Admin • Categories, Commodities & Varieties</Text>
              </View>
              <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
                <Plus size={15} color="#1E293B" strokeWidth={2.5} />
                <Text style={styles.addBtnText}>Add</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.tabRow}>
            {(
              [
                { key: 'categories', label: 'Categories', icon: Layers },
                { key: 'commodities', label: 'Commodities', icon: Leaf },
                { key: 'varieties', label: 'Varieties', icon: Sprout },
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

          <View style={styles.searchBar}>
            <Search size={16} color="#94A3B8" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder={`Search ${tab}...`}
              placeholderTextColor="#94A3B8"
              value={search}
              onChangeText={setSearch}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <X size={15} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          {items.map((item) => (
            <View key={item.id} style={styles.card}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                {item.parent && <Text style={styles.cardSub}>Linked to: {item.parent}</Text>}
              </View>
              <View style={styles.codeBadge}>
                <Text style={styles.codeBadgeText}>{item.code}</Text>
              </View>
            </View>
          ))}
          <View style={{ height: 100 }} />
        </ScrollView>

        <Modal visible={showAdd} transparent animationType="fade" onRequestClose={() => setShowAdd(false)}>
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Add {tab.slice(0, -1)}</Text>
                <TouchableOpacity onPress={() => setShowAdd(false)}>
                  <X size={20} color="#64748B" />
                </TouchableOpacity>
              </View>
              <Text style={styles.inputLabel}>Name *</Text>
              <TextInput style={styles.input} placeholder="Enter name" value={name} onChangeText={setName} />
              {tab !== 'categories' && (
                <>
                  <Text style={styles.inputLabel}>Parent Group</Text>
                  <TextInput
                    style={styles.input}
                    placeholder={tab === 'commodities' ? 'e.g. Cereals & Grains' : 'e.g. Rice (Palay)'}
                    value={parent}
                    onChangeText={setParent}
                  />
                </>
              )}
              <TouchableOpacity style={styles.saveBtn} onPress={handleAdd}>
                <Text style={styles.saveBtnText}>Save Entry</Text>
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
  headerTitle: { fontSize: 18, fontFamily: 'Poppins_700Bold', color: '#FFFFFF' },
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
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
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
  tabBtnActive: { backgroundColor: '#1E293B', borderColor: '#1E293B' },
  tabBtnText: { fontSize: 11, fontFamily: 'Poppins_600SemiBold', color: '#475569' },
  tabBtnTextActive: { color: '#FFFFFF' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    height: 44,
    marginBottom: 14,
  },
  searchInput: { flex: 1, fontSize: 12, fontFamily: 'Poppins_400Regular', color: '#0F172A' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardTitle: { fontSize: 13.5, fontFamily: 'Poppins_700Bold', color: '#0F172A' },
  cardSub: { fontSize: 11, fontFamily: 'Poppins_400Regular', color: '#64748B' },
  codeBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  codeBadgeText: { fontSize: 10, fontFamily: 'Poppins_600SemiBold', color: '#334155' },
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
  modalTitle: { fontSize: 16, fontFamily: 'Poppins_700Bold', color: '#0F172A', textTransform: 'capitalize' },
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
