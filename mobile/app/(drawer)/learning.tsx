import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DotGridBackground } from '@/components/DotGridBackground';
import {
  DISPLAY_FONT,
  MONO_FONT,
  UI_FONT,
  UI_FONT_MEDIUM,
  UI_FONT_SEMIBOLD,
} from '@/constants/fonts';
import { configureSmoothLayout } from '@/constants/theme';
import {
  ActualLearningEntry,
  LearningPriority,
  LearningStatus,
  MONTHS_2027,
  PlannedGoal,
  useLearningStore,
} from '@/store/learningStore';
import { isValidUrl, openExternalUrl } from '@/utils/projectHelpers';

const PRIORITIES: LearningPriority[] = ['High', 'Medium', 'Low'];
const STATUSES: LearningStatus[] = ['Completed', 'In Progress', 'Reviewed'];

const PRIORITY_COLORS: Record<LearningPriority, { bg: string; text: string }> = {
  High: { bg: '#FFE4E8', text: '#9F1239' },
  Medium: { bg: '#FEF3C7', text: '#92400E' },
  Low: { bg: '#D1FAE5', text: '#065F46' },
};

const LOG_STATUS_COLORS: Record<LearningStatus, { bg: string; text: string }> = {
  Completed: { bg: '#A7F3D0', text: '#065F46' },
  'In Progress': { bg: '#BAE6FD', text: '#0C4A6E' },
  Reviewed: { bg: '#EDE9FE', text: '#5B21B6' },
};

export default function LearningScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const {
    months,
    selectedMonth,
    isHydrated,
    hydrate,
    setSelectedMonth,
    addPlannedGoal,
    updatePlannedGoal,
    togglePlannedGoal,
    deletePlannedGoal,
    addActualLog,
    updateActualLog,
    deleteActualLog,
  } = useLearningStore();

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const [scaleOpen, setScaleOpen] = useState(false);

  // Planned Goal Form state
  const [goalFormOpen, setGoalFormOpen] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTech, setGoalTech] = useState('');
  const [goalPriority, setGoalPriority] = useState<LearningPriority>('Medium');

  // Actual Learning Form state
  const [logFormOpen, setLogFormOpen] = useState(false);
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [logTopic, setLogTopic] = useState('');
  const [logDate, setLogDate] = useState('');
  const [logNotes, setLogNotes] = useState('');
  const [logResource, setLogResource] = useState('');
  const [logStatus, setLogStatus] = useState<LearningStatus>('Completed');

  const monthIndex = useMemo(
    () => Math.max(0, MONTHS_2027.findIndex((m) => m.key === selectedMonth)),
    [selectedMonth]
  );
  const activeMonthMeta = MONTHS_2027[monthIndex] ?? MONTHS_2027[0];
  const activeData = months[selectedMonth] ?? { plannedGoals: [], actualLogs: [] };

  const totalGoals = activeData.plannedGoals.length;
  const completedGoals = activeData.plannedGoals.filter((g) => g.completed).length;
  const pendingGoals = totalGoals - completedGoals;
  const completionPct =
    totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(drawer)/(tabs)');
    }
  };

  const handleSelectMonth = (key: string) => {
    configureSmoothLayout();
    setSelectedMonth(key);
    setGoalFormOpen(false);
    setLogFormOpen(false);
  };

  const handleStepMonth = (delta: -1 | 1) => {
    const nextIdx = Math.max(0, Math.min(MONTHS_2027.length - 1, monthIndex + delta));
    handleSelectMonth(MONTHS_2027[nextIdx].key);
  };

  const openNewGoalForm = () => {
    configureSmoothLayout();
    setEditingGoalId(null);
    setGoalTitle('');
    setGoalTech('');
    setGoalPriority('Medium');
    setGoalFormOpen((v) => !v);
  };

  const openEditGoalForm = (goal: PlannedGoal) => {
    configureSmoothLayout();
    setEditingGoalId(goal.id);
    setGoalTitle(goal.title);
    setGoalTech(goal.tech);
    setGoalPriority(goal.priority);
    setGoalFormOpen(true);
  };

  const handleSaveGoal = () => {
    if (!goalTitle.trim()) {
      Alert.alert('Validation', 'Please enter a learning goal title.');
      return;
    }
    configureSmoothLayout();
    if (editingGoalId) {
      updatePlannedGoal(selectedMonth, editingGoalId, {
        title: goalTitle,
        tech: goalTech,
        priority: goalPriority,
      });
    } else {
      addPlannedGoal(selectedMonth, {
        title: goalTitle,
        tech: goalTech,
        priority: goalPriority,
      });
    }
    setGoalFormOpen(false);
    setEditingGoalId(null);
    setGoalTitle('');
    setGoalTech('');
  };

  const openNewLogForm = () => {
    configureSmoothLayout();
    setEditingLogId(null);
    setLogTopic('');
    setLogDate(`${activeMonthMeta.short} 2027`);
    setLogNotes('');
    setLogResource('');
    setLogStatus('Completed');
    setLogFormOpen((v) => !v);
  };

  const openEditLogForm = (entry: ActualLearningEntry) => {
    configureSmoothLayout();
    setEditingLogId(entry.id);
    setLogTopic(entry.topic);
    setLogDate(entry.dateCompleted);
    setLogNotes(entry.notes);
    setLogResource(entry.resourceUrl);
    setLogStatus(entry.status);
    setLogFormOpen(true);
  };

  const handleSaveLog = () => {
    if (!logTopic.trim()) {
      Alert.alert('Validation', 'Please enter the topic you learned.');
      return;
    }
    if (logResource.trim() && !isValidUrl(logResource)) {
      Alert.alert('Validation', 'Please enter a valid resource URL (https://...).');
      return;
    }
    configureSmoothLayout();
    const payload = {
      topic: logTopic,
      dateCompleted: logDate,
      notes: logNotes,
      resourceUrl: logResource,
      status: logStatus,
    };
    if (editingLogId) {
      updateActualLog(selectedMonth, editingLogId, payload);
    } else {
      addActualLog(selectedMonth, payload);
    }
    setLogFormOpen(false);
    setEditingLogId(null);
  };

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
              paddingTop: Math.max(insets.top, 12) + 8,
              paddingBottom: Math.max(insets.bottom, 16) + 32,
            },
          ]}>
          <View style={styles.pageStack}>
            {/* Header */}
            <View style={styles.headerRow}>
              <View style={styles.headerLeft}>
                <Pressable
                  onPress={handleBack}
                  style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel="Go back">
                  <Ionicons name="arrow-back" size={18} color="#1E293B" />
                </Pressable>
                <View>
                  <Text style={styles.title}>Learning</Text>
                  <Text style={styles.subtitle}>2027 Personal Tracker</Text>
                </View>
              </View>

              <Pressable
                onPress={() => setScaleOpen(true)}
                style={({ pressed }) => [styles.scaleBtn, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel="Open 2027 Scale">
                <View style={styles.scaleBtnInner}>
                  <Ionicons name="calendar-outline" size={15} color="#5B21B6" />
                  <Text style={styles.scaleBtnText}>2027 Scale</Text>
                </View>
              </Pressable>
            </View>

            {/* 2027 Calendar Month Strip */}
            <View style={styles.calendarBar}>
              <Pressable
                onPress={() => handleStepMonth(-1)}
                disabled={monthIndex === 0}
                style={[styles.calArrowBtn, monthIndex === 0 && styles.disabledBtn]}
                accessibilityLabel="Previous month">
                <Ionicons name="chevron-back" size={16} color="#334155" />
              </Pressable>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.monthStrip}>
                {MONTHS_2027.map((m) => {
                  const active = m.key === selectedMonth;
                  return (
                    <Pressable
                      key={m.key}
                      onPress={() => handleSelectMonth(m.key)}
                      style={[styles.monthChip, active && styles.monthChipActive]}>
                      <Text
                        style={[
                          styles.monthChipText,
                          active && styles.monthChipTextActive,
                        ]}>
                        {m.short}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <Pressable
                onPress={() => handleStepMonth(1)}
                disabled={monthIndex === MONTHS_2027.length - 1}
                style={[
                  styles.calArrowBtn,
                  monthIndex === MONTHS_2027.length - 1 && styles.disabledBtn,
                ]}
                accessibilityLabel="Next month">
                <Ionicons name="chevron-forward" size={16} color="#334155" />
              </Pressable>
            </View>

            {!isHydrated ? (
              <View style={styles.loadingWrap}>
                <ActivityIndicator size="small" color="#6D28D9" />
              </View>
            ) : (
              <>
                {/* Monthly Overview Card */}
                <View style={styles.overviewCard}>
                  <View style={styles.overviewTop}>
                    <Text style={styles.overviewTitle}>
                      {activeMonthMeta.name} 2027 Overview
                    </Text>
                    <Text style={styles.overviewPct}>{completionPct}%</Text>
                  </View>

                  <View style={styles.progressTrack}>
                    <View
                      style={[styles.progressFill, { width: `${completionPct}%` }]}
                    />
                  </View>

                  <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                      <Text style={styles.statNum}>{totalGoals}</Text>
                      <Text style={styles.statLabel}>Total Goals</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={[styles.statNum, { color: '#065F46' }]}>
                        {completedGoals}
                      </Text>
                      <Text style={styles.statLabel}>Completed</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={[styles.statNum, { color: '#6D28D9' }]}>
                        {pendingGoals}
                      </Text>
                      <Text style={styles.statLabel}>Pending</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={[styles.statNum, { color: '#0369A1' }]}>
                        {activeData.actualLogs.length}
                      </Text>
                      <Text style={styles.statLabel}>Logged</Text>
                    </View>
                  </View>
                </View>

                {/* Planned Learning Card */}
                <View style={styles.monthlyCard}>
                  <View style={styles.cardHeader}>
                    <View style={styles.cardTitleRow}>
                      <Text style={styles.cardHeading}>Planned Learning</Text>
                      <View style={styles.monthPill}>
                        <Text style={styles.monthPillText}>
                          {activeMonthMeta.name}
                        </Text>
                      </View>
                    </View>
                    <Pressable onPress={openNewGoalForm} style={styles.headerActionBtn}>
                      <Ionicons
                        name={goalFormOpen ? 'close' : 'add'}
                        size={16}
                        color="#5B21B6"
                      />
                      <Text style={styles.headerActionText}>
                        {goalFormOpen ? 'Close' : 'Add'}
                      </Text>
                    </Pressable>
                  </View>

                  {goalFormOpen && (
                    <View style={styles.formCard}>
                      <TextInput
                        value={goalTitle}
                        onChangeText={setGoalTitle}
                        placeholder="Learning goal (e.g., Framer Motion)"
                        placeholderTextColor="#94A3B8"
                        style={styles.formInput}
                      />
                      <TextInput
                        value={goalTech}
                        onChangeText={setGoalTech}
                        placeholder="Topic / Technology (e.g., Figma, React)"
                        placeholderTextColor="#94A3B8"
                        style={styles.formInput}
                      />
                      <View style={styles.chipsSelectorRow}>
                        {PRIORITIES.map((p) => {
                          const active = goalPriority === p;
                          return (
                            <Pressable
                              key={p}
                              onPress={() => setGoalPriority(p)}
                              style={[
                                styles.selectorChip,
                                active && styles.selectorChipActive,
                              ]}>
                              <Text
                                style={[
                                  styles.selectorChipText,
                                  active && styles.selectorChipTextActive,
                                ]}>
                                {p}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                      <Pressable onPress={handleSaveGoal} style={styles.formSaveBtn}>
                        <Text style={styles.formSaveText}>
                          {editingGoalId ? 'Update Goal' : 'Save Goal'}
                        </Text>
                      </Pressable>
                    </View>
                  )}

                  {activeData.plannedGoals.length === 0 ? (
                    <View style={styles.emptyBox}>
                      <Text style={styles.emptyText}>
                        No planned goals for {activeMonthMeta.name} 2027 yet.
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.itemsList}>
                      {activeData.plannedGoals.map((goal) => {
                        const pStyle = PRIORITY_COLORS[goal.priority];
                        return (
                          <View key={goal.id} style={styles.topicRow}>
                            <Pressable
                              onPress={() => {
                                configureSmoothLayout();
                                togglePlannedGoal(selectedMonth, goal.id);
                              }}
                              style={styles.topicRowInner}>
                              <View
                                style={[
                                  styles.checkbox,
                                  goal.completed && styles.checkboxDone,
                                ]}>
                                {goal.completed && (
                                  <Ionicons
                                    name="checkmark"
                                    size={14}
                                    color="#FFFFFF"
                                  />
                                )}
                              </View>
                              <View style={styles.goalTextCol}>
                                <Text
                                  style={[
                                    styles.topicTitle,
                                    goal.completed && styles.topicTitleDone,
                                  ]}>
                                  {goal.title}
                                </Text>
                                <View style={styles.goalMetaRow}>
                                  <View style={styles.techChip}>
                                    <Text style={styles.techChipText}>
                                      {goal.tech}
                                    </Text>
                                  </View>
                                  <View
                                    style={[
                                      styles.statusBadge,
                                      { backgroundColor: pStyle.bg },
                                    ]}>
                                    <Text
                                      style={[
                                        styles.statusBadgeText,
                                        { color: pStyle.text },
                                      ]}>
                                      {goal.priority}
                                    </Text>
                                  </View>
                                </View>
                              </View>
                            </Pressable>

                            <View style={styles.rowIcons}>
                              <Pressable
                                onPress={() => openEditGoalForm(goal)}
                                hitSlop={8}>
                                <Ionicons
                                  name="pencil-outline"
                                  size={15}
                                  color="#64748B"
                                />
                              </Pressable>
                              <Pressable
                                onPress={() => {
                                  Alert.alert('Delete goal', `Remove "${goal.title}"?`, [
                                    { text: 'Cancel', style: 'cancel' },
                                    {
                                      text: 'Delete',
                                      style: 'destructive',
                                      onPress: () => {
                                        configureSmoothLayout();
                                        deletePlannedGoal(selectedMonth, goal.id);
                                      },
                                    },
                                  ]);
                                }}
                                hitSlop={8}>
                                <Ionicons
                                  name="trash-outline"
                                  size={15}
                                  color="#94A3B8"
                                />
                              </Pressable>
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  )}
                </View>

                {/* Actual Learning (History) Card */}
                <View style={styles.futureCard}>
                  <View style={styles.cardHeader}>
                    <View style={styles.cardTitleRow}>
                      <Text style={styles.cardHeading}>Actual Learning</Text>
                      <View style={styles.upNextPill}>
                        <Text style={styles.upNextText}>History</Text>
                      </View>
                    </View>
                    <Pressable onPress={openNewLogForm} style={styles.headerActionBlue}>
                      <Ionicons
                        name={logFormOpen ? 'close' : 'add'}
                        size={16}
                        color="#0C4A6E"
                      />
                      <Text style={styles.headerActionBlueText}>
                        {logFormOpen ? 'Close' : 'Log'}
                      </Text>
                    </Pressable>
                  </View>

                  {logFormOpen && (
                    <View style={styles.formCard}>
                      <TextInput
                        value={logTopic}
                        onChangeText={setLogTopic}
                        placeholder="Topic really learned *"
                        placeholderTextColor="#94A3B8"
                        style={styles.formInput}
                      />
                      <TextInput
                        value={logDate}
                        onChangeText={setLogDate}
                        placeholder="Date completed (e.g., Jan 18, 2027)"
                        placeholderTextColor="#94A3B8"
                        style={styles.formInput}
                      />
                      <TextInput
                        value={logNotes}
                        onChangeText={setLogNotes}
                        placeholder="Key takeaways & notes..."
                        placeholderTextColor="#94A3B8"
                        multiline
                        numberOfLines={2}
                        textAlignVertical="top"
                        style={[styles.formInput, { minHeight: 56 }]}
                      />
                      <TextInput
                        value={logResource}
                        onChangeText={setLogResource}
                        placeholder="Resource URL (https://...)"
                        placeholderTextColor="#94A3B8"
                        autoCapitalize="none"
                        style={styles.formInput}
                      />
                      <View style={styles.chipsSelectorRow}>
                        {STATUSES.map((s) => {
                          const active = logStatus === s;
                          return (
                            <Pressable
                              key={s}
                              onPress={() => setLogStatus(s)}
                              style={[
                                styles.selectorChip,
                                active && styles.selectorChipBlue,
                              ]}>
                              <Text
                                style={[
                                  styles.selectorChipText,
                                  active && styles.selectorChipBlueText,
                                ]}>
                                {s}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                      <Pressable onPress={handleSaveLog} style={styles.formSaveBlueBtn}>
                        <Text style={styles.formSaveBlueText}>
                          {editingLogId ? 'Update Entry' : 'Save Learning'}
                        </Text>
                      </Pressable>
                    </View>
                  )}

                  {activeData.actualLogs.length === 0 ? (
                    <View style={styles.emptyBox}>
                      <Text style={styles.emptyText}>
                        No completed learning logged in {activeMonthMeta.name} 2027.
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.itemsList}>
                      {activeData.actualLogs.map((entry) => {
                        const sStyle = LOG_STATUS_COLORS[entry.status];
                        return (
                          <View key={entry.id} style={styles.logCard}>
                            <View style={styles.logTop}>
                              <Text style={styles.logTopic}>{entry.topic}</Text>
                              <View
                                style={[
                                  styles.statusBadge,
                                  { backgroundColor: sStyle.bg },
                                ]}>
                                <Text
                                  style={[
                                    styles.statusBadgeText,
                                    { color: sStyle.text },
                                  ]}>
                                  {entry.status}
                                </Text>
                              </View>
                            </View>

                            <Text style={styles.logDate}>{entry.dateCompleted}</Text>

                            {Boolean(entry.notes) && (
                              <Text style={styles.logNotes}>{entry.notes}</Text>
                            )}

                            <View style={styles.logFooter}>
                              {entry.resourceUrl ? (
                                <Pressable
                                  onPress={() => void openExternalUrl(entry.resourceUrl)}
                                  style={styles.resourceLink}>
                                  <Ionicons
                                    name="link-outline"
                                    size={14}
                                    color="#0284C7"
                                  />
                                  <Text style={styles.resourceText} numberOfLines={1}>
                                    Open resource
                                  </Text>
                                </Pressable>
                              ) : (
                                <View />
                              )}

                              <View style={styles.rowIcons}>
                                <Pressable
                                  onPress={() => openEditLogForm(entry)}
                                  hitSlop={8}>
                                  <Ionicons
                                    name="pencil-outline"
                                    size={15}
                                    color="#64748B"
                                  />
                                </Pressable>
                                <Pressable
                                  onPress={() => {
                                    Alert.alert('Delete entry', `Remove "${entry.topic}"?`, [
                                      { text: 'Cancel', style: 'cancel' },
                                      {
                                        text: 'Delete',
                                        style: 'destructive',
                                        onPress: () => {
                                          configureSmoothLayout();
                                          deleteActualLog(selectedMonth, entry.id);
                                        },
                                      },
                                    ]);
                                  }}
                                  hitSlop={8}>
                                  <Ionicons
                                    name="trash-outline"
                                    size={15}
                                    color="#94A3B8"
                                  />
                                </Pressable>
                              </View>
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  )}
                </View>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* 2027 Scale Slide-Out Modal */}
      <Modal
        visible={scaleOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setScaleOpen(false)}>
        <View style={styles.scaleBackdrop}>
          <Pressable style={styles.scaleOutside} onPress={() => setScaleOpen(false)} />

          <View
            style={[
              styles.scaleDrawer,
              {
                paddingTop: Math.max(insets.top, 16) + 8,
                paddingBottom: Math.max(insets.bottom, 16) + 8,
              },
            ]}>
            <View style={styles.scaleHeader}>
              <View>
                <View style={styles.scaleTitleRow}>
                  <Ionicons name="calendar-outline" size={18} color="#6D28D9" />
                  <Text style={styles.scaleTitle}>2027 Scale</Text>
                </View>
                <Text style={styles.scaleSubtitle}>Jan – Dec 2027 Learning</Text>
              </View>
              <Pressable
                onPress={() => setScaleOpen(false)}
                style={styles.scaleCloseBtn}>
                <Ionicons name="close" size={18} color="#475569" />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.monthsList}>
              {MONTHS_2027.map((m) => {
                const mData = months[m.key] ?? { plannedGoals: [], actualLogs: [] };
                const mTotal = mData.plannedGoals.length;
                const mDone = mData.plannedGoals.filter((g) => g.completed).length;
                const isSelected = m.key === selectedMonth;
                const isDone = mTotal > 0 && mDone === mTotal;
                const isEmpty = mTotal === 0 && mData.actualLogs.length === 0;

                return (
                  <Pressable
                    key={m.key}
                    onPress={() => {
                      handleSelectMonth(m.key);
                      setScaleOpen(false);
                    }}
                    style={[
                      styles.monthRow,
                      isDone && styles.monthRowDone,
                      isSelected && styles.monthRowActive,
                      isEmpty && !isSelected && styles.monthRowSkipped,
                    ]}>
                    <View style={styles.monthRowInner}>
                      <View style={styles.monthLeft}>
                        <View
                          style={[
                            styles.statusDot,
                            isDone && styles.dotDone,
                            isSelected && styles.dotActive,
                            isEmpty && !isSelected && styles.dotSkipped,
                          ]}
                        />
                        <Text
                          style={[
                            styles.monthName,
                            isSelected && styles.monthNameActive,
                          ]}>
                          {m.name}
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.monthRatio,
                          isSelected && styles.monthRatioActive,
                        ]}>
                        {mDone}/{mTotal}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.scaleLegend}>
              <View style={styles.legendItem}>
                <View style={[styles.statusDot, styles.dotDone]} />
                <Text style={styles.legendText}>Done</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.statusDot, styles.dotActive]} />
                <Text style={styles.legendText}>Active</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.statusDot, styles.dotSkipped]} />
                <Text style={styles.legendText}>Empty</Text>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAF9F6' },
  flexOne: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },
  pageStack: { gap: 18 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 30, fontFamily: DISPLAY_FONT, color: '#111827' },
  subtitle: { fontSize: 13, fontFamily: UI_FONT, color: '#64748B' },
  scaleBtn: {
    backgroundColor: '#EDE9FE',
    borderWidth: 1,
    borderColor: '#CFC0FA',
    borderRadius: 999,
    paddingHorizontal: 12,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scaleBtnInner: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  scaleBtnText: { fontSize: 12.5, fontFamily: UI_FONT_SEMIBOLD, color: '#5B21B6' },
  calendarBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  calArrowBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledBtn: { opacity: 0.4 },
  monthStrip: { gap: 6, paddingHorizontal: 2 },
  monthChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  monthChipActive: { backgroundColor: '#E5DBFE', borderColor: '#7C3AED' },
  monthChipText: { fontSize: 13, fontFamily: UI_FONT_MEDIUM, color: '#475569' },
  monthChipTextActive: { fontFamily: UI_FONT_SEMIBOLD, color: '#5B21B6' },
  loadingWrap: { paddingVertical: 40, alignItems: 'center' },
  overviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 18,
    gap: 14,
  },
  overviewTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  overviewTitle: { fontSize: 18, fontFamily: DISPLAY_FONT, color: '#111827' },
  overviewPct: { fontSize: 14, fontFamily: MONO_FONT, color: '#5B21B6', fontWeight: '700' },
  progressTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#7C3AED', borderRadius: 4 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  statBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  statNum: { fontSize: 17, fontWeight: '700', color: '#111827' },
  statLabel: { fontSize: 11, color: '#64748B', marginTop: 1 },
  monthlyCard: {
    backgroundColor: '#E5DBFE',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#CFC0FA',
    padding: 16,
    gap: 12,
  },
  futureCard: {
    backgroundColor: '#F3F6FA',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardHeading: { fontSize: 19, fontFamily: DISPLAY_FONT, color: '#1E1B4B' },
  monthPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  monthPillText: { fontSize: 12, fontWeight: '600', color: '#6D28D9' },
  upNextPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  upNextText: { fontSize: 12, fontWeight: '600', color: '#0284C7' },
  headerActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  headerActionText: { fontSize: 12, fontFamily: UI_FONT_SEMIBOLD, color: '#5B21B6' },
  headerActionBlue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#BAE6FD',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  headerActionBlueText: { fontSize: 12, fontFamily: UI_FONT_SEMIBOLD, color: '#0C4A6E' },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    gap: 8,
  },
  formInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: '#0F172A',
  },
  chipsSelectorRow: { flexDirection: 'row', gap: 6 },
  selectorChip: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  selectorChipActive: { backgroundColor: '#EDE9FE', borderColor: '#7C3AED' },
  selectorChipBlue: { backgroundColor: '#E0F2FE', borderColor: '#0284C7' },
  selectorChipText: { fontSize: 11.5, fontFamily: UI_FONT_SEMIBOLD, color: '#64748B' },
  selectorChipTextActive: { color: '#5B21B6' },
  selectorChipBlueText: { color: '#0C4A6E' },
  formSaveBtn: {
    height: 38,
    borderRadius: 10,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formSaveText: { fontSize: 13, fontFamily: UI_FONT_SEMIBOLD, color: '#FFFFFF' },
  formSaveBlueBtn: {
    height: 38,
    borderRadius: 10,
    backgroundColor: '#BAE6FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formSaveBlueText: { fontSize: 13, fontFamily: UI_FONT_SEMIBOLD, color: '#0C4A6E' },
  emptyBox: {
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
  },
  emptyText: { fontSize: 13, fontFamily: UI_FONT, color: '#475569', textAlign: 'center' },
  itemsList: { gap: 8 },
  topicRow: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    paddingHorizontal: 12,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  topicRowInner: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#64748B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: { backgroundColor: '#066E51', borderColor: '#066E51' },
  goalTextCol: { flex: 1, gap: 4 },
  topicTitle: { fontSize: 13.5, fontFamily: UI_FONT_MEDIUM, color: '#1E293B' },
  topicTitleDone: { textDecorationLine: 'line-through', color: '#64748B' },
  goalMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  techChip: {
    backgroundColor: '#F1F5F9',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  techChipText: { fontSize: 11, color: '#334155', fontWeight: '500' },
  statusBadge: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  statusBadgeText: { fontSize: 11, fontWeight: '600' },
  rowIcons: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 13,
    gap: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  logTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  logTopic: { fontSize: 14, fontFamily: UI_FONT_SEMIBOLD, color: '#111827', flex: 1 },
  logDate: { fontSize: 11.5, color: '#64748B' },
  logNotes: { fontSize: 13, lineHeight: 18, fontFamily: UI_FONT, color: '#334155' },
  logFooter: {
    marginTop: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resourceLink: { flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 },
  resourceText: { fontSize: 12, fontFamily: UI_FONT_SEMIBOLD, color: '#0284C7' },
  pressed: { opacity: 0.78 },
  scaleBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.25)',
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  scaleOutside: { flex: 1 },
  scaleDrawer: {
    width: '78%',
    maxWidth: 320,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    justifyContent: 'space-between',
    shadowColor: '#0F172A',
    shadowOffset: { width: -4, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 10,
  },
  scaleHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  scaleTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  scaleTitle: { fontSize: 22, fontFamily: DISPLAY_FONT, color: '#111827' },
  scaleSubtitle: { fontSize: 12, color: '#64748B', marginTop: 2 },
  scaleCloseBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthsList: { gap: 7, paddingBottom: 12 },
  monthRow: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  monthRowDone: { backgroundColor: '#C8F5DC' },
  monthRowActive: { backgroundColor: '#E5DBFE', borderColor: '#7C3AED' },
  monthRowSkipped: { backgroundColor: '#F1F5F9' },
  monthRowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#7C3AED' },
  dotDone: { backgroundColor: '#065F46' },
  dotActive: { backgroundColor: '#6D28D9' },
  dotSkipped: { backgroundColor: '#94A3B8' },
  monthName: { fontSize: 13.5, fontWeight: '500', color: '#1E293B' },
  monthNameActive: { fontWeight: '700', color: '#5B21B6' },
  monthRatio: { fontSize: 12.5, fontWeight: '600', color: '#334155' },
  monthRatioActive: { color: '#5B21B6' },
  scaleLegend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendText: { fontSize: 12, color: '#475569' },
});
