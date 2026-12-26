import { useSidebar } from '@/lib/SidebarContext';
import { Stack } from 'expo-router';
import { Calendar as CalendarIcon, Clock, MapPin, Menu, Plus, X } from 'lucide-react-native';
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

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  barangay: string;
  category: 'Inspection' | 'Distribution' | 'Damage Audit' | 'Meeting';
}

const INITIAL_EVENTS: CalendarEvent[] = [
  {
    id: 'ev-1',
    title: 'Rice Vegetative Stage Field Inspection',
    date: 'Today',
    time: '09:00 AM',
    barangay: 'Brgy. Poblacion',
    category: 'Inspection',
  },
  {
    id: 'ev-2',
    title: 'RCEF Certified Seed Distribution Batch #4',
    date: 'Tomorrow',
    time: '08:30 AM',
    barangay: 'Brgy. San Isidro',
    category: 'Distribution',
  },
  {
    id: 'ev-3',
    title: 'Municipal Agriculture Coordination Briefing',
    date: 'Next Monday',
    time: '01:30 PM',
    barangay: 'MAO Office',
    category: 'Meeting',
  },
];

export default function ActivityCalendarScreen() {
  const { openSidebar } = useSidebar();
  const [events, setEvents] = useState<CalendarEvent[]>(INITIAL_EVENTS);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [barangay, setBarangay] = useState('Brgy. Poblacion');
  const [time, setTime] = useState('09:00 AM');

  const handleAdd = () => {
    if (!title.trim()) return;
    setEvents((prev) => [
      {
        id: `ev-${Date.now()}`,
        title: title.trim(),
        date: 'Scheduled',
        time: time.trim() || '09:00 AM',
        barangay: barangay.trim() || 'Brgy. Poblacion',
        category: 'Inspection',
      },
      ...prev,
    ]);
    setTitle('');
    setShowAdd(false);
  };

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
                <Text style={styles.headerTitle}>Activity Calendar</Text>
                <Text style={styles.headerSub}>Field inspections, distributions & events</Text>
              </View>
              <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
                <Plus size={15} color="#0F5128" strokeWidth={2.5} />
                <Text style={styles.addBtnText}>Add</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {events.map((ev) => (
            <View key={ev.id} style={styles.card}>
              <View style={styles.dateBadge}>
                <CalendarIcon size={13} color="#059669" />
                <Text style={styles.dateBadgeText}>{ev.date}</Text>
              </View>
              <Text style={styles.eventTitle}>{ev.title}</Text>
              <View style={styles.metaRow}>
                <View style={styles.metaItem}>
                  <Clock size={12} color="#64748B" />
                  <Text style={styles.metaText}>{ev.time}</Text>
                </View>
                <View style={styles.metaItem}>
                  <MapPin size={12} color="#64748B" />
                  <Text style={styles.metaText}>{ev.barangay}</Text>
                </View>
                <View style={styles.catChip}>
                  <Text style={styles.catChipText}>{ev.category}</Text>
                </View>
              </View>
            </View>
          ))}
          <View style={{ height: 100 }} />
        </ScrollView>

        <Modal visible={showAdd} transparent animationType="fade" onRequestClose={() => setShowAdd(false)}>
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Schedule Field Activity</Text>
                <TouchableOpacity onPress={() => setShowAdd(false)}>
                  <X size={20} color="#64748B" />
                </TouchableOpacity>
              </View>
              <Text style={styles.inputLabel}>Activity Title *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Corn Harvest Monitoring"
                value={title}
                onChangeText={setTitle}
              />
              <Text style={styles.inputLabel}>Location / Barangay</Text>
              <TextInput style={styles.input} value={barangay} onChangeText={setBarangay} />
              <Text style={styles.inputLabel}>Time</Text>
              <TextInput style={styles.input} value={time} onChangeText={setTime} />
              <TouchableOpacity style={styles.saveBtn} onPress={handleAdd}>
                <Text style={styles.saveBtnText}>Add to Calendar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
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
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 6,
  },
  dateBadgeText: { fontSize: 10.5, fontFamily: 'Poppins_600SemiBold', color: '#059669' },
  eventTitle: { fontSize: 14, fontFamily: 'Poppins_700Bold', color: '#0F172A', marginBottom: 8 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, fontFamily: 'Poppins_400Regular', color: '#64748B' },
  catChip: {
    marginLeft: 'auto',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  catChipText: { fontSize: 10, fontFamily: 'Poppins_600SemiBold', color: '#475569' },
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
    backgroundColor: '#059669',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveBtnText: { fontSize: 13, fontFamily: 'Poppins_600SemiBold', color: '#FFFFFF' },
});
