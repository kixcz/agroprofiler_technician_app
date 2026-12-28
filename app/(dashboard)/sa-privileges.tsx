import { useSidebar } from '@/lib/SidebarContext';
import { Stack } from 'expo-router';
import { CheckCircle2, Key, Menu, Shield, Users } from 'lucide-react-native';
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

type PrivTab = 'roles' | 'privileges' | 'users';

export default function SuperAdminPrivilegesScreen() {
  const { openSidebar } = useSidebar();
  const [tab, setTab] = useState<PrivTab>('roles');

  const roles = [
    { id: 'r1', name: 'Super Admin', perms: 'Full System Governance & Security', count: 1 },
    { id: 'r2', name: 'Municipal Admin', perms: 'Operational & Field Management', count: 2 },
    { id: 'r3', name: 'Agricultural Technician', perms: 'Offline Field Capture & Sync', count: 5 },
  ];

  const [users, setUsers] = useState([
    { id: 'u1', name: 'Engr. Marco Reyes', email: 'technician@agroprofiler.com', role: 'Agricultural Technician', status: 'Active' },
    { id: 'u2', name: 'Engr. Kaye Villanueva', email: 'kaye.tech@agroprofiler.com', role: 'Agricultural Technician', status: 'Pending' },
  ]);

  const approveUser = (id: string) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status: 'Active' } : u)));
    Alert.alert('User Approved', 'Account has been activated and assigned field permissions.');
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
                <Text style={styles.headerTitle}>Privilege Management</Text>
                <Text style={styles.headerSub}>Super Admin • Roles, Permissions & User Monitoring</Text>
              </View>
            </View>
          </SafeAreaView>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.tabRow}>
            {(
              [
                { key: 'roles', label: 'Roles', icon: Shield },
                { key: 'privileges', label: 'Privileges', icon: Key },
                { key: 'users', label: 'Users', icon: Users },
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

          {tab === 'roles' &&
            roles.map((r) => (
              <View key={r.id} style={styles.card}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{r.name}</Text>
                  <Text style={styles.cardSub}>{r.perms}</Text>
                </View>
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>{r.count} users</Text>
                </View>
              </View>
            ))}

          {tab === 'privileges' && (
            <View style={styles.card}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>Granular Per-User Overrides</Text>
                <Text style={styles.cardSub}>
                  Grant or revoke custom permissions (e.g., approve distributions, permanent trash purge, export audit logs) per user account.
                </Text>
              </View>
            </View>
          )}

          {tab === 'users' &&
            users.map((u) => (
              <View key={u.id} style={styles.card}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{u.name}</Text>
                  <Text style={styles.cardSub}>
                    {u.email} • {u.role}
                  </Text>
                </View>
                {u.status === 'Active' ? (
                  <View style={styles.activeBadge}>
                    <CheckCircle2 size={12} color="#15803D" />
                    <Text style={styles.activeText}>Active</Text>
                  </View>
                ) : (
                  <TouchableOpacity style={styles.approveBtn} onPress={() => approveUser(u.id)}>
                    <Text style={styles.approveBtnText}>Approve</Text>
                  </TouchableOpacity>
                )}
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
  cardSub: { fontSize: 11, fontFamily: 'Poppins_400Regular', color: '#64748B', marginTop: 2 },
  countBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  countBadgeText: { fontSize: 10.5, fontFamily: 'Poppins_600SemiBold', color: '#334155' },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  activeText: { fontSize: 10.5, fontFamily: 'Poppins_600SemiBold', color: '#15803D' },
  approveBtn: {
    backgroundColor: '#059669',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  approveBtnText: { fontSize: 11, fontFamily: 'Poppins_600SemiBold', color: '#FFFFFF' },
});
