import { useSidebar } from '@/lib/SidebarContext';
import { v1Admin } from '@/lib/api/v1';
import { Stack } from 'expo-router';
import {
  AlertTriangle,
  Clock,
  FileText,
  Folder,
  Menu,
  RotateCcw,
  Trash2,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface TrashItem {
  id: string;
  type: 'Document' | 'Farm' | 'Farmer' | 'Distribution' | 'Damage Record' | 'Monitoring Folder';
  title: string;
  subtitle: string;
  deletedAt: string;
  daysLeft: number;
}

const INITIAL_TRASH: TrashItem[] = [
  {
    id: 'tr-1',
    type: 'Document',
    title: 'RSBSA_Enrollment_Draft_004.pdf',
    subtitle: 'Juan Dela Cruz • Brgy. Poblacion',
    deletedAt: '2 days ago',
    daysLeft: 28,
  },
  {
    id: 'tr-2',
    type: 'Damage Record',
    title: 'Duplicate Pest Report — Parcel 2',
    subtitle: 'Maria Santos • Brgy. San Isidro',
    deletedAt: '5 days ago',
    daysLeft: 25,
  },
  {
    id: 'tr-3',
    type: 'Monitoring Folder',
    title: 'Q3 Dry Season Preliminary Check',
    subtitle: 'Brgy. Mabuhay • 0 active records',
    deletedAt: '12 days ago',
    daysLeft: 18,
  },
];

export default function RecycleBinScreen() {
  const { openSidebar } = useSidebar();
  const [items, setItems] = useState<TrashItem[]>(INITIAL_TRASH);

  React.useEffect(() => {
    v1Admin
      .trash()
      .then((res: any) => {
        const list = res?.data?.data || res?.data;
        if (Array.isArray(list) && list.length > 0) {
          setItems(
            list.map((t: any) => ({
              id: String(t.id),
              type: (t.type || 'Document') as TrashItem['type'],
              title: t.title || t.name || `Item #${t.id}`,
              subtitle: t.subtitle || t.barangay || 'Soft-deleted record',
              deletedAt: t.deleted_at || 'Recently',
              daysLeft: Number(t.days_left ?? 30),
            }))
          );
        }
      })
      .catch(() => {
        // Offline fallback: keep local items
      });
  }, []);

  const handleRestore = async (item: TrashItem) => {
    try {
      await v1Admin.restoreTrashItem(item.id);
    } catch {
      // Offline optimistic update
    }
    setItems((prev) => prev.filter((x) => x.id !== item.id));
    Alert.alert('Restored', `"${item.title}" has been restored to its original module.`);
  };

  const handleDeletePermanent = (item: TrashItem) => {
    Alert.alert(
      'Delete Permanently',
      `Permanently remove "${item.title}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await v1Admin.deleteTrashItem(item.id);
            } catch {
              // Offline optimistic update
            }
            setItems((prev) => prev.filter((x) => x.id !== item.id));
          },
        },
      ]
    );
  };

  const handleEmptyTrash = () => {
    if (items.length === 0) return;
    Alert.alert(
      'Empty Recycle Bin',
      `Permanently delete all ${items.length} item(s) in the Recycle Bin?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Empty Trash', style: 'destructive', onPress: () => setItems([]) },
      ]
    );
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#991B1B" translucent />

        <View style={styles.header}>
          <SafeAreaView edges={['top']} style={styles.headerSafe}>
            <View style={styles.headerRow}>
              <TouchableOpacity onPress={openSidebar} style={styles.menuBtn}>
                <Menu size={22} color="#FFFFFF" strokeWidth={2.4} />
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={styles.headerTitle}>Recycle Bin (Trash)</Text>
                <Text style={styles.headerSub}>30-day soft-delete retention • Auto-purge 02:00 AM</Text>
              </View>
              {items.length > 0 && (
                <TouchableOpacity style={styles.emptyBtn} onPress={handleEmptyTrash}>
                  <Trash2 size={14} color="#991B1B" />
                  <Text style={styles.emptyBtnText}>Empty</Text>
                </TouchableOpacity>
              )}
            </View>
          </SafeAreaView>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.noticeCard}>
            <AlertTriangle size={16} color="#B45309" />
            <Text style={styles.noticeText}>
              Items stay in the Recycle Bin for 30 days before automated permanent purge. Restore any record at any time.
            </Text>
          </View>

          {items.map((item) => (
            <View key={item.id} style={styles.trashCard}>
              <View style={styles.trashTop}>
                <View style={styles.iconBox}>
                  {item.type === 'Monitoring Folder' ? (
                    <Folder size={18} color="#991B1B" />
                  ) : (
                    <FileText size={18} color="#991B1B" />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.typeChip}>
                    <Text style={styles.typeChipText}>{item.type}</Text>
                  </View>
                  <Text style={styles.itemTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.itemSub} numberOfLines={1}>
                    {item.subtitle}
                  </Text>
                </View>
              </View>

              <View style={styles.trashFooter}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Clock size={12} color="#64748B" />
                  <Text style={styles.expiryText}>
                    Deleted {item.deletedAt} • {item.daysLeft}d left
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <TouchableOpacity
                    style={styles.restoreBtn}
                    onPress={() => handleRestore(item)}
                  >
                    <RotateCcw size={13} color="#059669" />
                    <Text style={styles.restoreBtnText}>Restore</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => handleDeletePermanent(item)}
                  >
                    <Trash2 size={13} color="#DC2626" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}

          {items.length === 0 && (
            <View style={styles.emptyState}>
              <Trash2 size={36} color="#CBD5E1" />
              <Text style={styles.emptyStateTitle}>Recycle Bin is Empty</Text>
              <Text style={styles.emptyStateSub}>Deleted records and documents will appear here.</Text>
            </View>
          )}

          <View style={{ height: 100 }} />
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FDF8F8' },
  header: { backgroundColor: '#991B1B', paddingBottom: 16 },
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
  headerSub: { fontSize: 10.5, fontFamily: 'Poppins_400Regular', color: 'rgba(255,255,255,0.85)' },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  emptyBtnText: { fontSize: 11, fontFamily: 'Poppins_600SemiBold', color: '#991B1B' },
  scrollContent: { paddingHorizontal: 16, paddingTop: 16 },
  noticeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
  },
  noticeText: { flex: 1, fontSize: 11, fontFamily: 'Poppins_400Regular', color: '#92400E' },
  trashCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  trashTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 10 },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeChip: {
    alignSelf: 'flex-start',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 3,
  },
  typeChipText: { fontSize: 9.5, fontFamily: 'Poppins_600SemiBold', color: '#475569' },
  itemTitle: { fontSize: 13.5, fontFamily: 'Poppins_700Bold', color: '#0F172A' },
  itemSub: { fontSize: 11, fontFamily: 'Poppins_400Regular', color: '#64748B' },
  trashFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  expiryText: { fontSize: 10.5, fontFamily: 'Poppins_400Regular', color: '#64748B' },
  restoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  restoreBtnText: { fontSize: 11, fontFamily: 'Poppins_600SemiBold', color: '#059669' },
  deleteBtn: {
    backgroundColor: '#FEF2F2',
    padding: 6,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: { alignItems: 'center', paddingVertical: 50, gap: 6 },
  emptyStateTitle: { fontSize: 15, fontFamily: 'Poppins_700Bold', color: '#334155' },
  emptyStateSub: { fontSize: 11.5, fontFamily: 'Poppins_400Regular', color: '#64748B' },
});
