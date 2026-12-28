import { useSidebar } from '@/lib/SidebarContext';
import { v1Admin } from '@/lib/api/v1';
import { getAllFarmers, getAllFarms, LocalFarm, LocalFarmer, subscribeDatabaseChanges } from '@/lib/db/database';
import { Stack, useRouter } from 'expo-router';
import {
  ChevronRight,
  Layers,
  MapPin,
  Menu,
  Plus,
  Search,
  Sprout,
  X,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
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

export default function FarmsDirectoryScreen() {
  const router = useRouter();
  const { openSidebar } = useSidebar();

  const [farms, setFarms] = useState<LocalFarm[]>([]);
  const [farmersMap, setFarmersMap] = useState<Record<string, LocalFarmer>>({});
  const [search, setSearch] = useState('');
  const [barangayFilter, setBarangayFilter] = useState<string>('All');

  const loadData = useCallback(async () => {
    const [dbFarms, dbFarmers] = await Promise.all([getAllFarms(), getAllFarmers()]);
    setFarms(dbFarms);
    const map: Record<string, LocalFarmer> = {};
    dbFarmers.forEach((f) => {
      map[f.id] = f;
    });
    setFarmersMap(map);

    // Fetch live farms from /api/v1/admin/farms when online
    try {
      const res: any = await v1Admin.farms({ per_page: 50 });
      const payload = res?.data && !Array.isArray(res.data) ? res.data : res;
      const liveList = Array.isArray(payload?.data) ? payload.data : Array.isArray(payload) ? payload : null;
      if (Array.isArray(liveList)) {
        setFarms(
          liveList.map((f: any) => ({
            id: String(f.id),
            server_id: Number(f.id),
            fid: f.fid || `FID-${f.id}`,
            farmer_id: String(f.farmer_id || ''),
            farmer_lfid: f.farmer?.lfid || '',
            farmer_name: f.farmer
              ? `${f.farmer.first_name || ''} ${f.farmer.last_name || ''}`.trim()
              : 'Assigned Farmer',
            name: f.name || f.farm_name || `Farm #${f.id}`,
            barangay: f.barangay || f.farmer?.barangay || 'Poblacion',
            total_area: Number(f.total_area || 0),
            tenure_type: f.tenure_type || 'Owned',
            soil_type: f.soil_type || '',
            topography: f.topography || '',
            irrigation_type: f.irrigation_type || '',
            latitude: f.latitude ?? null,
            longitude: f.longitude ?? null,
            qr_code: f.qr_code || f.fid || `QR-FARM-${f.id}`,
            parcels: Array.isArray(f.parcels) ? f.parcels : [],
            sync_status: 'synced',
            updated_at: f.updated_at || new Date().toISOString(),
          }))
        );
      }
    } catch {
      // Offline fallback: keep SQLite farms
    }
  }, []);

  useEffect(() => {
    loadData();
    return subscribeDatabaseChanges(loadData);
  }, [loadData]);

  const barangays = ['All', ...Array.from(new Set(farms.map((f) => f.barangay).filter(Boolean)))];

  const filtered = farms.filter((fm) => {
    if (barangayFilter !== 'All' && fm.barangay !== barangayFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const owner = farmersMap[fm.farmer_id];
    const ownerName = owner ? `${owner.first_name} ${owner.last_name}`.toLowerCase() : '';
    return (
      fm.name.toLowerCase().includes(q) ||
      fm.barangay.toLowerCase().includes(q) ||
      (fm.fid || '').toLowerCase().includes(q) ||
      (fm.tenure_type || '').toLowerCase().includes(q) ||
      ownerName.includes(q)
    );
  });

  const totalArea = farms.reduce((sum, f) => sum + Number(f.total_area || 0), 0);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0F5128" translucent />

        {/* Header */}
        <View style={styles.header}>
          <SafeAreaView edges={['top']} style={styles.headerSafe}>
            <View style={styles.headerRow}>
              <TouchableOpacity onPress={openSidebar} style={styles.menuBtn}>
                <Menu size={22} color="#FFFFFF" strokeWidth={2.4} />
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={styles.headerTitle}>Farms Directory</Text>
                <Text style={styles.headerSub}>FID-based farms & parcels across barangays</Text>
              </View>
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => router.push('/(dashboard)/add-farm' as any)}
              >
                <Plus size={15} color="#0F5128" strokeWidth={2.6} />
                <Text style={styles.addBtnText}>Add Farm</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* KPI Bento Row */}
          <View style={styles.kpiRow}>
            <View style={[styles.kpiCard, { backgroundColor: '#ECFDF5', borderColor: '#D1FAE5' }]}>
              <Text style={[styles.kpiValue, { color: '#047857' }]}>{farms.length}</Text>
              <Text style={[styles.kpiLabel, { color: '#065F46' }]}>Total Farms</Text>
            </View>
            <View style={[styles.kpiCard, { backgroundColor: '#EFF6FF', borderColor: '#DBEAFE' }]}>
              <Text style={[styles.kpiValue, { color: '#1D4ED8' }]}>{totalArea.toFixed(1)} ha</Text>
              <Text style={[styles.kpiLabel, { color: '#1E40AF' }]}>Total Area</Text>
            </View>
            <View style={[styles.kpiCard, { backgroundColor: '#FEF3C7', borderColor: '#FDE68A' }]}>
              <Text style={[styles.kpiValue, { color: '#B45309' }]}>{Math.max(0, barangays.length - 1)}</Text>
              <Text style={[styles.kpiLabel, { color: '#92400E' }]}>Barangays</Text>
            </View>
          </View>

          {/* Search Bar */}
          <View style={styles.searchBar}>
            <Search size={16} color="#94A3B8" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search farm name, owner, commodity, or barangay..."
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

          {/* Barangay Filter Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.pillsRow}
          >
            {barangays.map((brgy) => {
              const active = barangayFilter === brgy;
              return (
                <TouchableOpacity
                  key={brgy}
                  style={[styles.pill, active && styles.pillActive]}
                  onPress={() => setBarangayFilter(brgy)}
                >
                  <Text style={[styles.pillText, active && styles.pillTextActive]}>
                    {brgy}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Farm Cards */}
          {filtered.map((fm) => {
            const owner = farmersMap[fm.farmer_id];
            return (
              <TouchableOpacity
                key={fm.id}
                style={styles.farmCard}
                activeOpacity={0.8}
                onPress={() =>
                  router.push({
                    pathname: '/(dashboard)/farm-details',
                    params: { farmId: fm.id },
                  } as any)
                }
              >
                <View style={styles.farmCardTop}>
                  <View style={styles.farmIconBox}>
                    <Sprout size={20} color="#059669" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.farmName} numberOfLines={1}>
                      {fm.name}
                    </Text>
                    <Text style={styles.farmOwner} numberOfLines={1}>
                      {owner ? `${owner.first_name} ${owner.last_name} (${owner.lfid})` : 'Assigned Farmer'}
                    </Text>
                  </View>
                  <View style={styles.areaBadge}>
                    <Text style={styles.areaBadgeText}>{fm.total_area || 0} ha</Text>
                  </View>
                </View>

                <View style={styles.farmMetaRow}>
                  <View style={styles.metaChip}>
                    <MapPin size={12} color="#64748B" />
                    <Text style={styles.metaChipText}>Brgy. {fm.barangay}</Text>
                  </View>
                  <View style={styles.metaChip}>
                    <Layers size={12} color="#059669" />
                    <Text style={styles.metaChipText}>
                      {fm.fid || fm.tenure_type || 'Registered Farm'}
                    </Text>
                  </View>
                  <ChevronRight size={16} color="#94A3B8" style={{ marginLeft: 'auto' }} />
                </View>
              </TouchableOpacity>
            );
          })}

          {filtered.length === 0 && (
            <View style={styles.emptyBox}>
              <Sprout size={32} color="#94A3B8" />
              <Text style={styles.emptyTitle}>No farms match your filter</Text>
              <Text style={styles.emptySub}>Try another search term or add a new farm parcel.</Text>
            </View>
          )}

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
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
  },
  addBtnText: { fontSize: 11.5, fontFamily: 'Poppins_600SemiBold', color: '#0F5128' },
  scrollContent: { paddingHorizontal: 16, paddingTop: 16 },
  kpiRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  kpiCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  kpiValue: { fontSize: 18, fontFamily: 'Poppins_700Bold' },
  kpiLabel: { fontSize: 10, fontFamily: 'Poppins_500Medium', marginTop: 2 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    height: 44,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 12, fontFamily: 'Poppins_400Regular', color: '#0F172A' },
  pillsRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pillActive: { backgroundColor: '#0F5128', borderColor: '#0F5128' },
  pillText: { fontSize: 11.5, fontFamily: 'Poppins_600SemiBold', color: '#475569' },
  pillTextActive: { color: '#FFFFFF' },
  farmCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 1.5,
  },
  farmCardTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  farmIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  farmName: { fontSize: 14, fontFamily: 'Poppins_700Bold', color: '#0F172A' },
  farmOwner: { fontSize: 11, fontFamily: 'Poppins_400Regular', color: '#64748B' },
  areaBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  areaBadgeText: { fontSize: 11, fontFamily: 'Poppins_700Bold', color: '#059669' },
  farmMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  metaChip: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaChipText: { fontSize: 11, fontFamily: 'Poppins_500Medium', color: '#475569' },
  emptyBox: { alignItems: 'center', paddingVertical: 40, gap: 6 },
  emptyTitle: { fontSize: 14, fontFamily: 'Poppins_700Bold', color: '#334155' },
  emptySub: { fontSize: 11.5, fontFamily: 'Poppins_400Regular', color: '#64748B' },
});
