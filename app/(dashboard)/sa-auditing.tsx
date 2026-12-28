import { useSidebar } from '@/lib/SidebarContext';
import { v1SuperAdmin } from '@/lib/api/v1';
import { Stack } from 'expo-router';
import { Activity, LogOut, Menu, ShieldCheck, Smartphone } from 'lucide-react-native';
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

type AuditTab = 'sessions' | 'audit_logs';

export default function SuperAdminAuditingScreen() {
  const { openSidebar } = useSidebar();
  const [tab, setTab] = useState<AuditTab>('sessions');

  const [sessions, setSessions] = useState([
    { id: 's1', user: 'Engr. Marco Reyes', device: 'Android Mobile • AgroProfiler v2.0', ip: '192.168.1.45', active: 'Active now' },
    { id: 's2', user: 'Municipal Admin', device: 'Chrome Desktop • Web Portal', ip: '192.168.1.12', active: '14m ago' },
  ]);

  const [auditLogs, setAuditLogs] = useState([
    { id: 'a1', action: 'CREATED', entity: 'Crop Monitoring #TX-MON-2026-0001', actor: 'Engr. Marco Reyes', time: 'Today, 10:15 AM' },
    { id: 'a2', action: 'VERIFIED', entity: 'Damage Assessment — Brgy. San Isidro', actor: 'Municipal Admin', time: 'Yesterday, 4:40 PM' },
    { id: 'a3', action: 'SOFT_DELETED', entity: 'RSBSA_Enrollment_Draft_004.pdf', actor: 'Engr. Marco Reyes', time: '2 days ago' },
  ]);

  React.useEffect(() => {
    v1SuperAdmin
      .auditLogs()
      .then((res: any) => {
        const list = res?.data?.data || res?.data;
        if (Array.isArray(list) && list.length > 0) {
          setAuditLogs(
            list.map((a: any) => ({
              id: String(a.id),
              action: String(a.action || 'UPDATED').toUpperCase(),
              entity: a.entity || a.description || `Record #${a.id}`,
              actor: a.actor || a.user?.name || 'System',
              time: a.created_at || 'Recently',
            }))
          );
        }
      })
      .catch(() => {
        // Offline fallback
      });
  }, []);

  const terminateSession = (id: string, user: string) => {
    Alert.alert('Terminate Session', `Force sign out ${user}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Terminate',
        style: 'destructive',
        onPress: () => setSessions((prev) => prev.filter((s) => s.id !== id)),
      },
    ]);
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
                <Text style={styles.headerTitle}>Monitoring & Auditing</Text>
                <Text style={styles.headerSub}>Super Admin • Active Sessions & Immutable Audit Trail</Text>
              </View>
            </View>
          </SafeAreaView>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.tabRow}>
            {(
              [
                { key: 'sessions', label: 'Session Monitoring', icon: Smartphone },
                { key: 'audit_logs', label: 'Audit Logs', icon: Activity },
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
                  <Text style={[styles.tabBtnText, active && styles.tabBtnTextActive]}>{t.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {tab === 'sessions' &&
            sessions.map((s) => (
              <View key={s.id} style={styles.card}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{s.user}</Text>
                  <Text style={styles.cardSub}>{s.device}</Text>
                  <Text style={styles.metaText}>
                    IP: {s.ip} • {s.active}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.terminateBtn}
                  onPress={() => terminateSession(s.id, s.user)}
                >
                  <LogOut size={13} color="#DC2626" />
                  <Text style={styles.terminateText}>End</Text>
                </TouchableOpacity>
              </View>
            ))}

          {tab === 'audit_logs' &&
            auditLogs.map((a) => (
              <View key={a.id} style={styles.card}>
                <View style={{ flex: 1 }}>
                  <View style={styles.actionRow}>
                    <ShieldCheck size={13} color="#059669" />
                    <Text style={styles.actionTag}>{a.action}</Text>
                    <Text style={styles.metaText}>• {a.time}</Text>
                  </View>
                  <Text style={styles.cardTitle}>{a.entity}</Text>
                  <Text style={styles.cardSub}>Actor: {a.actor}</Text>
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
  cardTitle: { fontSize: 13, fontFamily: 'Poppins_700Bold', color: '#0F172A' },
  cardSub: { fontSize: 11, fontFamily: 'Poppins_400Regular', color: '#64748B', marginTop: 1 },
  metaText: { fontSize: 10, fontFamily: 'Poppins_400Regular', color: '#94A3B8', marginTop: 2 },
  terminateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  terminateText: { fontSize: 11, fontFamily: 'Poppins_600SemiBold', color: '#DC2626' },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 3 },
  actionTag: { fontSize: 10, fontFamily: 'Poppins_700Bold', color: '#059669' },
});
