import { useSidebar } from '@/lib/SidebarContext';
import { Stack } from 'expo-router';
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Menu,
  Plus,
  X,
} from 'lucide-react-native';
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

type TaskStatus = 'pending' | 'in_progress' | 'completed';

interface FieldTask {
  id: string;
  title: string;
  barangay: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  status: TaskStatus;
  assignee: string;
}

const INITIAL_TASKS: FieldTask[] = [
  {
    id: 't-1',
    title: 'Inspect Juan Dela Cruz Riceland (Vegetative Check)',
    barangay: 'Brgy. Poblacion',
    dueDate: 'Today, 9:00 AM',
    priority: 'High',
    status: 'in_progress',
    assignee: 'Engr. Marco Reyes',
  },
  {
    id: 't-2',
    title: 'Verify Typhoon Aghon crop damage entries',
    barangay: 'Brgy. San Isidro',
    dueDate: 'Today, 2:00 PM',
    priority: 'High',
    status: 'pending',
    assignee: 'Engr. Marco Reyes',
  },
  {
    id: 't-3',
    title: 'Release RCEF Certified Seeds to 5 beneficiaries',
    barangay: 'Brgy. Mabuhay',
    dueDate: 'Completed',
    priority: 'Medium',
    status: 'completed',
    assignee: 'Engr. Marco Reyes',
  },
];

export default function TaskManagementScreen() {
  const { openSidebar } = useSidebar();
  const [tasks, setTasks] = useState<FieldTask[]>(INITIAL_TASKS);
  const [filter, setFilter] = useState<'all' | TaskStatus>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBarangay, setNewBarangay] = useState('Brgy. Poblacion');
  const [newPriority, setNewPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');

  const filtered = tasks.filter((t) => filter === 'all' || t.status === filter);

  const cycleStatus = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const next: TaskStatus =
          t.status === 'pending'
            ? 'in_progress'
            : t.status === 'in_progress'
            ? 'completed'
            : 'pending';
        return { ...t, status: next };
      })
    );
  };

  const handleAddTask = () => {
    if (!newTitle.trim()) return;
    setTasks((prev) => [
      {
        id: `t-${Date.now()}`,
        title: newTitle.trim(),
        barangay: newBarangay.trim() || 'Brgy. Poblacion',
        dueDate: 'Scheduled Today',
        priority: newPriority,
        status: 'pending',
        assignee: 'Engr. Marco Reyes',
      },
      ...prev,
    ]);
    setNewTitle('');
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
                <Text style={styles.headerTitle}>Task Management</Text>
                <Text style={styles.headerSub}>Assign, track, and update field tasks</Text>
              </View>
              <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
                <Plus size={15} color="#0F5128" strokeWidth={2.5} />
                <Text style={styles.addBtnText}>New Task</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Filter Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.pillsRow}
          >
            {(['all', 'pending', 'in_progress', 'completed'] as const).map((f) => {
              const active = filter === f;
              const label =
                f === 'all'
                  ? `All (${tasks.length})`
                  : f === 'pending'
                  ? 'Pending'
                  : f === 'in_progress'
                  ? 'In Progress'
                  : 'Completed';
              return (
                <TouchableOpacity
                  key={f}
                  style={[styles.pill, active && styles.pillActive]}
                  onPress={() => setFilter(f)}
                >
                  <Text style={[styles.pillText, active && styles.pillTextActive]}>{label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {filtered.map((task) => {
            const badgeBg =
              task.status === 'completed'
                ? '#DCFCE7'
                : task.status === 'in_progress'
                ? '#DBEAFE'
                : '#FEF3C7';
            const badgeColor =
              task.status === 'completed'
                ? '#15803D'
                : task.status === 'in_progress'
                ? '#1D4ED8'
                : '#B45309';
            return (
              <TouchableOpacity
                key={task.id}
                style={styles.taskCard}
                activeOpacity={0.8}
                onPress={() => cycleStatus(task.id)}
              >
                <View style={styles.taskTop}>
                  <View style={[styles.priorityDot, { backgroundColor: task.priority === 'High' ? '#EF4444' : task.priority === 'Medium' ? '#F59E0B' : '#10B981' }]} />
                  <Text style={styles.taskTitle}>{task.title}</Text>
                </View>

                <View style={styles.taskMetaRow}>
                  <View style={styles.metaItem}>
                    <MapPin size={12} color="#64748B" />
                    <Text style={styles.metaText}>{task.barangay}</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Calendar size={12} color="#64748B" />
                    <Text style={styles.metaText}>{task.dueDate}</Text>
                  </View>
                </View>

                <View style={styles.taskFooter}>
                  <View style={[styles.statusBadge, { backgroundColor: badgeBg }]}>
                    {task.status === 'completed' ? (
                      <CheckCircle2 size={12} color={badgeColor} />
                    ) : (
                      <Clock size={12} color={badgeColor} />
                    )}
                    <Text style={[styles.statusBadgeText, { color: badgeColor }]}>
                      {task.status === 'in_progress'
                        ? 'In Progress'
                        : task.status === 'completed'
                        ? 'Completed'
                        : 'Pending'}
                    </Text>
                  </View>
                  <Text style={styles.tapHint}>Tap to update status</Text>
                </View>
              </TouchableOpacity>
            );
          })}

          <View style={{ height: 100 }} />
        </ScrollView>

        <Modal visible={showAdd} transparent animationType="fade" onRequestClose={() => setShowAdd(false)}>
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Create Field Task</Text>
                <TouchableOpacity onPress={() => setShowAdd(false)}>
                  <X size={20} color="#64748B" />
                </TouchableOpacity>
              </View>
              <Text style={styles.inputLabel}>Task Title *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Conduct soil & crop check at Brgy. Maligaya"
                value={newTitle}
                onChangeText={setNewTitle}
              />
              <Text style={styles.inputLabel}>Barangay</Text>
              <TextInput
                style={styles.input}
                placeholder="Brgy. Poblacion"
                value={newBarangay}
                onChangeText={setNewBarangay}
              />
              <Text style={styles.inputLabel}>Priority</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
                {(['High', 'Medium', 'Low'] as const).map((p) => (
                  <TouchableOpacity
                    key={p}
                    style={[styles.pill, newPriority === p && styles.pillActive]}
                    onPress={() => setNewPriority(p)}
                  >
                    <Text style={[styles.pillText, newPriority === p && styles.pillTextActive]}>{p}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity style={styles.saveBtn} onPress={handleAddTask}>
                <Text style={styles.saveBtnText}>Save Task</Text>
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
  taskCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  taskTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 8 },
  priorityDot: { width: 9, height: 9, borderRadius: 4.5, marginTop: 5 },
  taskTitle: { flex: 1, fontSize: 13.5, fontFamily: 'Poppins_700Bold', color: '#0F172A' },
  taskMetaRow: { flexDirection: 'row', gap: 14, marginBottom: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, fontFamily: 'Poppins_400Regular', color: '#64748B' },
  taskFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 10,
  },
  statusBadgeText: { fontSize: 10.5, fontFamily: 'Poppins_600SemiBold' },
  tapHint: { fontSize: 10, fontFamily: 'Poppins_400Regular', color: '#94A3B8' },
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
