import { Ionicons } from '@expo/vector-icons';
import { Href, useNavigation, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CircularProgressRing } from '@/components/CircularProgressRing';
import { DotGridBackground } from '@/components/DotGridBackground';
import { DISPLAY_FONT, UI_FONT, UI_FONT_MEDIUM, UI_FONT_SEMIBOLD } from '@/constants/fonts';
import { COLORS, SHADOWS, configureSmoothLayout } from '@/constants/theme';
import { DayKey, TaskItem, useHomeStore } from '@/store/homeStore';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useProjectsStore } from '@/store/projectsStore';

const DEFAULT_TAG_STYLE = { bg: '#E0F2FE', text: '#0C4A6E' };

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_KEYS: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const DAY_SHORT_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_FULL_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

interface WeekDayMeta {
  key: DayKey;
  shortDate: string;
  fullDate: string;
}

function getWeekSummary(weekOffset: number): { label: string; days: WeekDayMeta[] } {
  const baseStart = new Date(2026, 11, 27 + weekOffset * 7);
  const baseEnd = new Date(baseStart);
  baseEnd.setDate(baseStart.getDate() + 6);

  const startStr = `${SHORT_MONTHS[baseStart.getMonth()]} ${baseStart.getDate()}`;
  const endStr = `${SHORT_MONTHS[baseEnd.getMonth()]} ${baseEnd.getDate()}`;
  const weekNum = (((51 + weekOffset) % 52) + 52) % 52 + 1;

  const days: WeekDayMeta[] = DAY_KEYS.map((key, idx) => {
    const d = new Date(baseStart);
    d.setDate(baseStart.getDate() + idx);
    return {
      key,
      shortDate: `${DAY_SHORT_NAMES[idx]} ${d.getDate()}`,
      fullDate: `${DAY_FULL_NAMES[idx]}, ${SHORT_MONTHS[d.getMonth()]} ${d.getDate()}`,
    };
  });

  return {
    label: `Week ${weekNum} • ${startStr} – ${endStr}`,
    days,
  };
}

interface TaskRowCardProps {
  task: TaskItem;
  onToggle: () => void;
  onDelete: () => void;
  onOpenProject: (projectName: string) => void;
}

function TaskRowCard({ task, onToggle, onDelete, onOpenProject }: TaskRowCardProps) {
  const tagStyle = task.project ? DEFAULT_TAG_STYLE : null;
  return (
    <View style={styles.taskRow}>
      <Pressable
        onPress={onToggle}
        onLongPress={() => {
          Alert.alert('Remove task', `Delete "${task.title}"?`, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: onDelete },
          ]);
        }}
        style={styles.taskRowInner}>
        <View style={[styles.checkbox, task.done && styles.checkboxDone]}>
          {task.done && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
        </View>
        <Text
          numberOfLines={1}
          style={[styles.taskTitle, task.done && styles.taskTitleDone]}>
          {task.title}
        </Text>
        {Boolean(task.project) && tagStyle && (
          <Pressable
            onPress={() => onOpenProject(task.project!)}
            hitSlop={4}
            style={[styles.tagPill, { backgroundColor: tagStyle.bg }]}>
            <Text style={[styles.tagText, { color: tagStyle.text }]}>{task.project}</Text>
          </Pressable>
        )}
      </Pressable>
    </View>
  );
}

export default function HomeDashboard() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const router = useRouter();

  const { tasksByDay, hydrate, toggleTask, addTask, deleteTask } = useHomeStore();
  const { projects, hydrate: hydrateProjects } = useProjectsStore();
  const userName = useOnboardingStore((s) => s.userName);
  const displayName = userName.trim() || 'Aryan';
  const avatarInitial = displayName.charAt(0).toUpperCase();

  const [weekOffset, setWeekOffset] = useState(0);
  const [expandedDays, setExpandedDays] = useState<Record<DayKey, boolean>>({
    sun: false,
    mon: true,
    tue: true,
    wed: false,
    thu: false,
    fri: false,
    sat: false,
  });

  const [activeInputDay, setActiveInputDay] = useState<DayKey | null>(null);
  const [inlineTaskText, setInlineTaskText] = useState('');
  const [newTaskText, setNewTaskText] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | undefined>(undefined);

  useEffect(() => {
    void hydrate();
    void hydrateProjects();
  }, [hydrate, hydrateProjects]);

  const weekInfo = useMemo(() => getWeekSummary(weekOffset), [weekOffset]);

  const toggleDayExpand = (dayKey: DayKey) => {
    configureSmoothLayout();
    setExpandedDays((prev) => ({ ...prev, [dayKey]: !prev[dayKey] }));
  };

  const handleOpenProject = (projectName: string) => {
    const match = projects.find(
      (p) => p.name.toLowerCase() === projectName.toLowerCase()
    );
    if (match) {
      router.push(`/project/${match.id}` as Href);
    } else {
      router.push('/(drawer)/(tabs)/projects');
    }
  };

  const handleAddTodayTask = () => {
    if (!newTaskText.trim()) return;
    configureSmoothLayout();
    addTask('mon', newTaskText, selectedTag);
    setNewTaskText('');
    setSelectedTag(undefined);
  };

  const handleOpenInlineAdd = (day: DayKey) => {
    configureSmoothLayout();
    setExpandedDays((prev) => ({ ...prev, [day]: true }));
    setActiveInputDay((curr) => (curr === day ? null : day));
    setInlineTaskText('');
  };

  const handleSubmitInlineAdd = (day: DayKey) => {
    if (!inlineTaskText.trim()) return;
    configureSmoothLayout();
    addTask(day, inlineTaskText);
    setInlineTaskText('');
    setActiveInputDay(null);
  };

  const renderTask = (day: DayKey, task: TaskItem) => (
    <TaskRowCard
      key={task.id}
      task={task}
      onToggle={() => toggleTask(day, task.id)}
      onDelete={() => deleteTask(day, task.id)}
      onOpenProject={handleOpenProject}
    />
  );

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <DotGridBackground />

      <KeyboardAvoidingView
        style={styles.flexOne}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: 14,
              paddingBottom: Math.max(insets.bottom, 16) + 92,
            },
          ]}>
          <View style={styles.pageStack}>
            {/* Top Greeting Header */}
            <View style={styles.headerRow}>
              <View style={styles.headerTextCol}>
                <Text style={styles.greetingTitle}>Hy, {displayName}</Text>
                <Text style={styles.greetingSubtitle}>What are you designing today?</Text>
              </View>

              <View style={styles.headerActions}>
                <View style={styles.iconCircleBtn}>
                  <Pressable
                    onPress={() => router.push('/search')}
                    style={styles.centerFill}
                    accessibilityRole="button"
                    accessibilityLabel="Global search">
                    <Ionicons name="search-outline" size={20} color="#1E293B" />
                  </Pressable>
                </View>

                <View style={[styles.iconCircleBtn, styles.profileCircleBtn]}>
                  <Pressable
                    onPress={() => navigation.dispatch({ type: 'OPEN_DRAWER' })}
                    style={styles.centerFill}
                    accessibilityRole="button"
                    accessibilityLabel="Open profile menu">
                    <Text style={styles.profileLetter}>{avatarInitial}</Text>
                  </Pressable>
                </View>
              </View>
            </View>

            {/* Week Selector Row */}
            <View style={styles.weekRow}>
              <Pressable onPress={() => setWeekOffset(0)}>
                <Text style={styles.weekLabel}>{weekInfo.label}</Text>
              </Pressable>
              <View style={styles.weekNavButtons}>
                <View style={styles.weekNavBtn}>
                  <Pressable
                    onPress={() => setWeekOffset((w) => w - 1)}
                    style={styles.centerFill}
                    accessibilityRole="button"
                    accessibilityLabel="Previous week">
                    <Ionicons name="chevron-back" size={16} color="#475569" />
                  </Pressable>
                </View>
                <View style={styles.weekNavBtn}>
                  <Pressable
                    onPress={() => setWeekOffset((w) => w + 1)}
                    style={styles.centerFill}
                    accessibilityRole="button"
                    accessibilityLabel="Next week">
                    <Ionicons name="chevron-forward" size={16} color="#475569" />
                  </Pressable>
                </View>
              </View>
            </View>

            {/* All 7 Days: Sun -> Sat */}
            {weekInfo.days.map((day) => {
              const dayTasks = tasksByDay[day.key];
              const isExpanded = !!expandedDays[day.key];
              const completedCount = dayTasks.filter((t) => t.done).length;
              const progress = dayTasks.length > 0 ? completedCount / dayTasks.length : 0;

              // TODAY (Monday)
              if (day.key === 'mon') {
                return (
                  <View key={day.key} style={styles.todayCard}>
                    <Pressable
                      onPress={() => toggleDayExpand('mon')}
                      style={styles.todayHeader}>
                      <View>
                        <Text style={styles.todayEyebrow}>TODAY</Text>
                        <Text style={styles.todayDate}>{day.fullDate}</Text>
                      </View>

                      <View style={styles.todayProgressRow}>
                        <Text style={styles.todayRatio}>
                          {completedCount} / {dayTasks.length}
                        </Text>
                        <CircularProgressRing
                          progress={progress}
                          size={30}
                          strokeWidth={3.5}
                        />
                      </View>
                    </Pressable>

                    {isExpanded && (
                      <>
                        <View style={styles.taskList}>
                          {dayTasks.map((task) => renderTask('mon', task))}
                        </View>

                        {newTaskText.length > 0 && projects.length > 0 && (
                          <View style={styles.tagPickerRow}>
                            {projects.slice(0, 3).map((proj) => {
                              const active = selectedTag === proj.name;
                              const tagStyle = DEFAULT_TAG_STYLE;
                              return (
                                <Pressable
                                  key={proj.id}
                                  onPress={() =>
                                    setSelectedTag((curr) =>
                                      curr === proj.name ? undefined : proj.name
                                    )
                                  }
                                  style={[
                                    styles.tagPickerChip,
                                    {
                                      backgroundColor: active
                                        ? tagStyle.bg
                                        : 'rgba(255,255,255,0.65)',
                                    },
                                    active && styles.tagPickerChipActive,
                                  ]}>
                                  <Text style={[styles.tagText, { color: tagStyle.text }]}>
                                    {proj.name}
                                  </Text>
                                </Pressable>
                              );
                            })}
                          </View>
                        )}

                        <View style={styles.addTaskRow}>
                          <TextInput
                            value={newTaskText}
                            onChangeText={setNewTaskText}
                            onSubmitEditing={handleAddTodayTask}
                            returnKeyType="done"
                            placeholder="Add task for today..."
                            placeholderTextColor="#94A3B8"
                            style={styles.addTaskInput}
                          />
                          <View style={styles.addButton}>
                            <Pressable
                              onPress={handleAddTodayTask}
                              style={styles.centerFill}>
                              <Text style={styles.addButtonText}>Add</Text>
                            </Pressable>
                          </View>
                        </View>
                      </>
                    )}
                  </View>
                );
              }

              // TOMORROW (Tuesday)
              if (day.key === 'tue') {
                return (
                  <View key={day.key} style={styles.tomorrowCard}>
                    <Pressable
                      onPress={() => toggleDayExpand('tue')}
                      style={styles.tomorrowHeader}>
                      <View style={styles.tomorrowTitleRow}>
                        <Text style={styles.tomorrowDate}>{day.shortDate}</Text>
                        <View style={styles.tomorrowBadge}>
                          <Text style={styles.tomorrowBadgeText}>Tomorrow</Text>
                        </View>
                      </View>

                      <View style={styles.tomorrowRight}>
                        <Text style={styles.plannedText}>{dayTasks.length} planned</Text>
                        <View style={styles.smallPlusBtn}>
                          <Pressable
                            onPress={() => handleOpenInlineAdd('tue')}
                            style={styles.centerFill}
                            accessibilityRole="button"
                            accessibilityLabel="Add task for tomorrow">
                            <Ionicons
                              name={activeInputDay === 'tue' ? 'close' : 'add'}
                              size={18}
                              color="#0F172A"
                            />
                          </Pressable>
                        </View>
                      </View>
                    </Pressable>

                    {isExpanded && (
                      <>
                        {dayTasks.length > 0 && (
                          <View style={styles.taskList}>
                            {dayTasks.map((task) => renderTask('tue', task))}
                          </View>
                        )}

                        {activeInputDay === 'tue' && (
                          <View style={styles.addTaskRow}>
                            <TextInput
                              value={inlineTaskText}
                              onChangeText={setInlineTaskText}
                              onSubmitEditing={() => handleSubmitInlineAdd('tue')}
                              returnKeyType="done"
                              placeholder="Plan task for tomorrow..."
                              placeholderTextColor="#94A3B8"
                              style={styles.addTaskInput}
                              autoFocus
                            />
                            <View style={styles.addButton}>
                              <Pressable
                                onPress={() => handleSubmitInlineAdd('tue')}
                                style={styles.centerFill}>
                                <Text style={styles.addButtonText}>Add</Text>
                              </Pressable>
                            </View>
                          </View>
                        )}
                      </>
                    )}
                  </View>
                );
              }

              // SUN, WED, THU, FRI, SAT
              const isSunday = day.key === 'sun';
              return (
                <Pressable
                  key={day.key}
                  onPress={() => toggleDayExpand(day.key)}
                  style={styles.collapsedCard}>
                  <View style={styles.collapsedHeader}>
                    <View style={styles.collapsedLeft}>
                      <Text style={styles.dayShortText}>{day.shortDate}</Text>
                      {isSunday && <Text style={styles.yesterdayLabel}>Yesterday</Text>}
                    </View>

                    <View style={styles.collapsedRight}>
                      {isSunday ? (
                        <View style={styles.doneBadge}>
                          <Text style={styles.doneBadgeText}>
                            {completedCount} / {dayTasks.length} done
                          </Text>
                        </View>
                      ) : (
                        <View style={styles.zeroTasksPill}>
                          <Text style={styles.zeroTasksText}>
                            {dayTasks.length} {dayTasks.length === 1 ? 'task' : 'tasks'}
                          </Text>
                        </View>
                      )}

                      {!isSunday && (
                        <Pressable
                          onPress={() => handleOpenInlineAdd(day.key)}
                          hitSlop={8}
                          accessibilityRole="button"
                          accessibilityLabel={`Add task for ${day.shortDate}`}>
                          <Ionicons
                            name={activeInputDay === day.key ? 'close' : 'add'}
                            size={20}
                            color="#334155"
                          />
                        </Pressable>
                      )}
                    </View>
                  </View>

                  {isExpanded && (
                    <>
                      {dayTasks.length > 0 ? (
                        <View style={styles.expandedTasksList}>
                          {dayTasks.map((task) => renderTask(day.key, task))}
                        </View>
                      ) : (
                        activeInputDay !== day.key && (
                          <Text style={styles.emptyDayHint}>
                            No tasks scheduled. Tap + to add one.
                          </Text>
                        )
                      )}

                      {activeInputDay === day.key && (
                        <View style={styles.addTaskRow}>
                          <TextInput
                            value={inlineTaskText}
                            onChangeText={setInlineTaskText}
                            onSubmitEditing={() => handleSubmitInlineAdd(day.key)}
                            returnKeyType="done"
                            placeholder={`Add task for ${day.shortDate}...`}
                            placeholderTextColor="#94A3B8"
                            style={styles.addTaskInput}
                            autoFocus
                          />
                          <View style={styles.addButton}>
                            <Pressable
                              onPress={() => handleSubmitInlineAdd(day.key)}
                              style={styles.centerFill}>
                              <Text style={styles.addButtonText}>Add</Text>
                            </Pressable>
                          </View>
                        </View>
                      )}
                    </>
                  )}
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAF9F6' },
  flexOne: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },
  pageStack: { gap: 14 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerTextCol: { flex: 1 },
  greetingTitle: { fontSize: 30, fontFamily: DISPLAY_FONT, color: COLORS.inkPrimary },
  greetingSubtitle: { marginTop: 2, fontSize: 13.5, fontFamily: UI_FONT, color: COLORS.inkMuted },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E5EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCircleBtn: {
    backgroundColor: '#FFF8E7',
    borderColor: '#F3E1B6',
    overflow: 'hidden',
  },
  profileLetter: {
    fontSize: 21,
    fontFamily: DISPLAY_FONT,
    color: '#78350F',
    lineHeight: 24,
  },
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  weekLabel: { fontSize: 17, fontFamily: DISPLAY_FONT, color: '#334155' },
  weekNavButtons: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  weekNavBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E5EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  collapsedCard: {
    backgroundColor: '#F3F4F6',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  collapsedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  collapsedLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dayShortText: { fontSize: 15, fontWeight: '600', color: '#1E293B' },
  yesterdayLabel: { fontSize: 14, color: '#64748B' },
  collapsedRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  doneBadge: {
    backgroundColor: '#9FF0C4',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  doneBadgeText: { fontSize: 13, fontWeight: '600', color: '#065F46' },
  zeroTasksPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  zeroTasksText: { fontSize: 13, fontWeight: '500', color: '#334155' },
  expandedTasksList: { marginTop: 12, gap: 8 },
  emptyDayHint: {
    marginTop: 10,
    fontSize: 12.5,
    fontFamily: UI_FONT,
    color: '#64748B',
  },
  todayCard: {
    backgroundColor: COLORS.skyPastel,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#A3D8F7',
    padding: 16,
    ...SHADOWS.subtle,
  },
  todayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  todayEyebrow: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.8,
    color: '#1E4E6E',
  },
  todayDate: { marginTop: 2, fontSize: 24, fontFamily: DISPLAY_FONT, color: '#0F2942' },
  todayProgressRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  todayRatio: { fontSize: 14, fontWeight: '600', color: '#0F2942' },
  taskList: { marginTop: 14, gap: 9 },
  taskRow: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  taskRowInner: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  taskRowPressed: { opacity: 0.85 },
  checkbox: {
    width: 21,
    height: 21,
    borderRadius: 10.5,
    borderWidth: 1.5,
    borderColor: '#64748B',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: { backgroundColor: '#066E51', borderColor: '#066E51' },
  taskTitle: { flex: 1, fontSize: 13.5, fontFamily: UI_FONT_MEDIUM, color: '#1E293B' },
  taskTitleDone: { textDecorationLine: 'line-through', color: COLORS.inkMuted },
  tagPill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  tagText: { fontSize: 11.5, fontFamily: UI_FONT_SEMIBOLD },
  tagPickerRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  tagPickerChip: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  tagPickerChipActive: { borderColor: '#0F172A' },
  addTaskRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addTaskInput: {
    flex: 1,
    height: 44,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#0F172A',
  },
  addButton: {
    height: 44,
    paddingHorizontal: 18,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
  tomorrowCard: {
    backgroundColor: '#9FF0C4',
    borderRadius: 26,
    borderWidth: 1,
    borderColor: '#84E3B0',
    padding: 16,
  },
  tomorrowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tomorrowTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tomorrowDate: { fontSize: 16, fontWeight: '700', color: '#064E3B' },
  tomorrowBadge: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  tomorrowBadgeText: { fontSize: 12, fontWeight: '600', color: '#059669' },
  tomorrowRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  plannedText: { fontSize: 13, fontWeight: '600', color: '#064E3B' },
  centerFill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallPlusBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
});
