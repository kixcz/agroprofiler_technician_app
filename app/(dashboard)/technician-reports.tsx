import { useSidebar } from '@/lib/SidebarContext';
import { Stack } from 'expo-router';
import {
  CheckCircle2,
  Clock,
  FileCheck2,
  MapPin,
  Menu,
  ShieldCheck,
  User,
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

interface TechReport {
  id: string;
  title: string;
  technician: string;
  barangay: string;
  submittedAt: string;
  evidenceCount: number;
  status: 'pending_review' | 'validated';
}

const INITIAL_REPORTS: TechReport[] = [
  {
    id: 'rep-1',
    title: 'Weekly Crop Monitoring Summary — Rice (NSIC Rc 222)',
    technician: 'Engr. Marco Reyes',
    barangay: 'Brgy. Poblacion',
    submittedAt: 'Today, 10:15 AM',
    evidenceCount: 4,
    status: 'pending_review',
  },
  {
    id: 'rep-2',
    title: 'Typhoon Aghon Post-Flood Damage Verification',
    technician: 'Engr. Marco Reyes',
    barangay: 'Brgy. San Isidro',
    submittedAt: 'Yesterday, 4:30 PM',
    evidenceCount: 6,
    status: 'validated',
  },
];

export default function TechnicianReportsScreen() {
  const { openSidebar } = useSidebar();
  const [reports, setReports] = useState<TechReport[]>(INITIAL_REPORTS);

  const handleValidate = (id: string) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'validated' } : r))
    );
    Alert.alert('Report Validated', 'Field report has been marked as validated.');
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
                <Text style={styles.headerTitle}>Technician Reports</Text>
                <Text style={styles.headerSub}>Review and validate submitted field reports</Text>
              </View>
            </View>
          </SafeAreaView>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {reports.map((rep) => {
            const isValidated = rep.status === 'validated';
            return (
              <View key={rep.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.iconBox}>
                    <FileCheck2 size={20} color="#059669" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.title}>{rep.title}</Text>
                    <View style={styles.metaRow}>
                      <User size={12} color="#64748B" />
                      <Text style={styles.metaText}>{rep.technician}</Text>
                      <MapPin size={12} color="#64748B" style={{ marginLeft: 8 }} />
                      <Text style={styles.metaText}>{rep.barangay}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.footer}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <ShieldCheck size={13} color="#059669" />
                    <Text style={styles.evidenceText}>
                      {rep.evidenceCount} SHA-256 Geotagged Photos
                    </Text>
                  </View>

                  {isValidated ? (
                    <View style={styles.validatedBadge}>
                      <CheckCircle2 size={12} color="#15803D" />
                      <Text style={styles.validatedText}>Validated</Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={styles.validateBtn}
                      onPress={() => handleValidate(rep.id)}
                    >
                      <Clock size={12} color="#FFFFFF" />
                      <Text style={styles.validateBtnText}>Validate</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })}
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
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardTop: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 13.5, fontFamily: 'Poppins_700Bold', color: '#0F172A', marginBottom: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  metaText: { fontSize: 11, fontFamily: 'Poppins_400Regular', color: '#64748B' },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  evidenceText: { fontSize: 10.5, fontFamily: 'Poppins_600SemiBold', color: '#059669' },
  validatedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  validatedText: { fontSize: 10.5, fontFamily: 'Poppins_600SemiBold', color: '#15803D' },
  validateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#059669',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  validateBtnText: { fontSize: 11, fontFamily: 'Poppins_600SemiBold', color: '#FFFFFF' },
});
