import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DotGridBackground } from '@/components/DotGridBackground';
import { ProjectFormModal } from '@/components/ProjectFormModal';
import {
  DISPLAY_FONT,
  MONO_FONT,
  UI_FONT,
  UI_FONT_MEDIUM,
  UI_FONT_SEMIBOLD,
} from '@/constants/fonts';
import { configureSmoothLayout } from '@/constants/theme';
import { DayKey, useHomeStore } from '@/store/homeStore';
import { useProjectsStore } from '@/store/projectsStore';
import {
  formatRelativeUpdated,
  formatShortDate,
  isValidUrl,
  openExternalUrl,
} from '@/utils/projectHelpers';

const DAY_KEYS: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export default function ProjectDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();

  const {
    projects,
    isHydrated,
    hydrate,
    updateProject,
    deleteProject,
    updateResources,
    addOtherLink,
    deleteOtherLink,
    addProjectTask,
    updateProjectTask,
    toggleProjectTask,
    deleteProjectTask,
    addNote,
    updateNote,
    deleteNote,
    addEnvVar,
    deleteEnvVar,
    getEnvVarValue,
  } = useProjectsStore();

  const { tasksByDay, hydrate: hydrateHome, toggleTask: toggleHomeTask } = useHomeStore();

  useEffect(() => {
    void hydrate();
    void hydrateHome();
  }, [hydrate, hydrateHome]);

  const project = useMemo(
    () => projects.find((p) => p.id === id) ?? null,
    [id, projects]
  );

  // Linked Home tasks matching this project name (no duplicate storage)
  const homeLinkedTasks = useMemo(() => {
    if (!project) return [];
    const results: { day: DayKey; id: string; title: string; done: boolean }[] = [];
    for (const day of DAY_KEYS) {
      for (const task of tasksByDay[day]) {
        if ((task.project ?? '').toLowerCase() === project.name.toLowerCase()) {
          results.push({ day, id: task.id, title: task.title, done: task.done });
        }
      }
    }
    return results;
  }, [project, tasksByDay]);

  const [editProjectOpen, setEditProjectOpen] = useState(false);

  // Resources edit state
  const [editingResources, setEditingResources] = useState(false);
  const [githubDraft, setGithubDraft] = useState('');
  const [figmaDraft, setFigmaDraft] = useState('');
  const [liveDraft, setLiveDraft] = useState('');
  const [newLinkTitle, setNewLinkTitle] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [resourceError, setResourceError] = useState<string | null>(null);

  // Tasks state
  const [newTaskText, setNewTaskText] = useState('');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTaskText, setEditingTaskText] = useState('');

  // Notes state
  const [addingNote, setAddingNote] = useState(false);
  const [noteTitleDraft, setNoteTitleDraft] = useState('');
  const [noteBodyDraft, setNoteBodyDraft] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  // Env vars state (only revealed secrets live transiently in memory)
  const [revealedSecrets, setRevealedSecrets] = useState<Record<string, string>>({});
  const [copiedVarId, setCopiedVarId] = useState<string | null>(null);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);
  const [addingEnv, setAddingEnv] = useState(false);
  const [envKeyDraft, setEnvKeyDraft] = useState('');
  const [envValDraft, setEnvValDraft] = useState('');

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(drawer)/(tabs)/projects');
    }
  };

  if (!isHydrated) {
    return (
      <View style={styles.root}>
        <DotGridBackground />
        <View style={styles.centerFallback}>
          <ActivityIndicator size="small" color="#0C4A6E" />
        </View>
      </View>
    );
  }

  if (!project) {
    return (
      <View style={styles.root}>
        <DotGridBackground />
        <View style={styles.centerFallback}>
          <Text style={styles.title}>Project not found</Text>
          <Pressable onPress={handleBack} style={styles.fallbackBtn}>
            <Text style={styles.fallbackBtnText}>Back to Projects</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const totalTasks = project.tasks.length + homeLinkedTasks.length;
  const completedTasks =
    project.tasks.filter((t) => t.done).length +
    homeLinkedTasks.filter((t) => t.done).length;
  const progressPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const handleOpenLink = async (url: string, label: string) => {
    if (!url.trim()) {
      Alert.alert(`${label} URL not set`, `Tap Edit on Resources to add a ${label} URL.`);
      return;
    }
    const ok = await openExternalUrl(url);
    if (!ok) {
      Alert.alert('Unable to open link', `Could not open ${url}`);
    }
  };

  const startEditResources = () => {
    configureSmoothLayout();
    setGithubDraft(project.resources.githubUrl);
    setFigmaDraft(project.resources.figmaUrl);
    setLiveDraft(project.resources.liveUrl);
    setResourceError(null);
    setEditingResources(true);
  };

  const saveResources = () => {
    if (
      !isValidUrl(githubDraft) ||
      !isValidUrl(figmaDraft) ||
      !isValidUrl(liveDraft)
    ) {
      setResourceError('Please enter valid URLs (e.g., https://...).');
      return;
    }
    configureSmoothLayout();
    updateResources(project.id, {
      githubUrl: githubDraft.trim(),
      figmaUrl: figmaDraft.trim(),
      liveUrl: liveDraft.trim(),
    });
    setEditingResources(false);
    setResourceError(null);
  };

  const handleAddOtherLink = () => {
    if (!newLinkTitle.trim() || !newLinkUrl.trim()) {
      setResourceError('Both link title and URL are required.');
      return;
    }
    if (!isValidUrl(newLinkUrl)) {
      setResourceError('Please enter a valid URL.');
      return;
    }
    configureSmoothLayout();
    addOtherLink(project.id, newLinkTitle, newLinkUrl);
    setNewLinkTitle('');
    setNewLinkUrl('');
    setResourceError(null);
  };

  const handleDeleteProject = () => {
    Alert.alert('Project options', `Manage "${project.name}"`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Edit Project',
        onPress: () => setEditProjectOpen(true),
      },
      {
        text: 'Delete Project',
        style: 'destructive',
        onPress: () => {
          void deleteProject(project.id).then(() => {
            router.replace('/(drawer)/(tabs)/projects');
          });
        },
      },
    ]);
  };

  const handleToggleReveal = async (varId: string) => {
    configureSmoothLayout();
    if (revealedSecrets[varId] !== undefined) {
      setRevealedSecrets((prev) => {
        const next = { ...prev };
        delete next[varId];
        return next;
      });
      return;
    }
    const secret = await getEnvVarValue(project.id, varId);
    setRevealedSecrets((prev) => ({ ...prev, [varId]: secret || '(empty)' }));
  };

  const handleCopyResourceUrl = async (linkId: string, url: string) => {
    await Clipboard.setStringAsync(url);
    setCopiedLinkId(linkId);
    setTimeout(() => {
      setCopiedLinkId((curr) => (curr === linkId ? null : curr));
    }, 1500);
  };

  const handleCopyEnvVar = async (varId: string) => {
    const val = revealedSecrets[varId] ?? (await getEnvVarValue(project.id, varId));
    await Clipboard.setStringAsync(val);
    setCopiedVarId(varId);
    setTimeout(() => {
      setCopiedVarId((curr) => (curr === varId ? null : curr));
    }, 1500);
  };

  const handleSaveEnvVar = async () => {
    if (!envKeyDraft.trim() || !envValDraft.trim()) {
      Alert.alert('Validation', 'Both variable name and value are required.');
      return;
    }
    configureSmoothLayout();
    await addEnvVar(project.id, envKeyDraft, envValDraft);
    setEnvKeyDraft('');
    setEnvValDraft('');
    setAddingEnv(false);
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <DotGridBackground />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, 12) + 8,
            paddingBottom: Math.max(insets.bottom, 16) + 28,
          },
        ]}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <Pressable
              onPress={handleBack}
              style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Go back">
              <Ionicons name="arrow-back" size={18} color="#1E293B" />
            </Pressable>

            <Text style={styles.title} numberOfLines={1}>
              {project.name}
            </Text>

            <View style={styles.statusPill}>
              <Text style={styles.statusText}>{project.status}</Text>
            </View>
          </View>

          <View style={styles.headerRight}>
            <Pressable
              onPress={() => setEditProjectOpen(true)}
              hitSlop={8}
              style={styles.iconAction}
              accessibilityRole="button"
              accessibilityLabel="Edit project">
              <Ionicons name="pencil-outline" size={18} color="#475569" />
            </Pressable>
            <Pressable
              onPress={handleDeleteProject}
              hitSlop={8}
              style={styles.iconAction}
              accessibilityRole="button"
              accessibilityLabel="Project options">
              <Ionicons name="ellipsis-vertical" size={18} color="#475569" />
            </Pressable>
          </View>
        </View>

        {/* Overview Card */}
        <View style={styles.overviewCard}>
          <Text style={styles.overviewText}>{project.description}</Text>

          <Text style={styles.datesMeta}>
            Created {formatShortDate(project.createdAt)} •{' '}
            {formatRelativeUpdated(project.updatedAt)}
          </Text>

          <View style={styles.tagsRow}>
            {project.tags.map((tag) => (
              <View key={tag} style={styles.tagPill}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>

          <View style={styles.quickLinksRow}>
            <Pressable
              onPress={() => void handleOpenLink(project.resources.githubUrl, 'GitHub')}
              style={({ pressed }) => [styles.quickPill, pressed && styles.pressed]}>
              <View style={styles.quickPillInner}>
                <Ionicons name="logo-github" size={15} color="#1E293B" />
                <Text style={styles.quickPillText}>GitHub</Text>
              </View>
            </Pressable>
            <Pressable
              onPress={() => void handleOpenLink(project.resources.figmaUrl, 'Figma')}
              style={({ pressed }) => [styles.quickPill, pressed && styles.pressed]}>
              <View style={styles.quickPillInner}>
                <Ionicons name="color-palette-outline" size={15} color="#1E293B" />
                <Text style={styles.quickPillText}>Figma</Text>
              </View>
            </Pressable>
            <Pressable
              onPress={() => void handleOpenLink(project.resources.liveUrl, 'Live Site')}
              style={({ pressed }) => [styles.quickPill, pressed && styles.pressed]}>
              <View style={styles.quickPillInner}>
                <Ionicons name="globe-outline" size={15} color="#1E293B" />
                <Text style={styles.quickPillText}>Live</Text>
              </View>
            </Pressable>
          </View>
        </View>

        {/* Resources */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Resources</Text>
          <Pressable
            onPress={() => (editingResources ? saveResources() : startEditResources())}>
            <Text style={styles.sectionActionText}>
              {editingResources ? 'Save' : 'Edit'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          {editingResources ? (
            <View style={styles.editBlock}>
              {resourceError && <Text style={styles.errorText}>{resourceError}</Text>}
              <Text style={styles.inputLabel}>GitHub Repository URL</Text>
              <TextInput
                value={githubDraft}
                onChangeText={setGithubDraft}
                placeholder="https://github.com/..."
                autoCapitalize="none"
                style={styles.inlineInput}
              />
              <Text style={styles.inputLabel}>Figma URL</Text>
              <TextInput
                value={figmaDraft}
                onChangeText={setFigmaDraft}
                placeholder="https://figma.com/..."
                autoCapitalize="none"
                style={styles.inlineInput}
              />
              <Text style={styles.inputLabel}>Live Website URL</Text>
              <TextInput
                value={liveDraft}
                onChangeText={setLiveDraft}
                placeholder="https://..."
                autoCapitalize="none"
                style={styles.inlineInput}
              />
              <Text style={styles.inputLabel}>Add Other Link</Text>
              <View style={styles.addRow}>
                <TextInput
                  value={newLinkTitle}
                  onChangeText={setNewLinkTitle}
                  placeholder="Title"
                  style={[styles.inlineInput, { flex: 0.9 }]}
                />
                <TextInput
                  value={newLinkUrl}
                  onChangeText={setNewLinkUrl}
                  placeholder="https://..."
                  autoCapitalize="none"
                  style={[styles.inlineInput, { flex: 1.3 }]}
                />
                <Pressable onPress={handleAddOtherLink} style={styles.miniAddBtn}>
                  <Ionicons name="add" size={18} color="#0C4A6E" />
                </Pressable>
              </View>
            </View>
          ) : (
            <>
              {[
                {
                  id: 'gh',
                  title: 'GitHub Repository',
                  url: project.resources.githubUrl,
                  icon: 'logo-github' as const,
                  color: '#0F172A',
                },
                {
                  id: 'fg',
                  title: 'Figma Design',
                  url: project.resources.figmaUrl,
                  icon: 'color-palette-outline' as const,
                  color: '#059669',
                },
                {
                  id: 'lv',
                  title: 'Live Website',
                  url: project.resources.liveUrl,
                  icon: 'globe-outline' as const,
                  color: '#0284C7',
                },
              ]
                .filter((r) => Boolean(r.url))
                .map((res, idx, arr) => (
                  <Pressable
                    key={res.id}
                    onPress={() => void handleOpenLink(res.url, res.title)}
                    style={[
                      styles.linkRow,
                      (idx < arr.length - 1 || project.resources.otherLinks.length > 0) &&
                      styles.rowDivider,
                    ]}>
                    <View style={styles.linkRowInner}>
                      <View style={styles.linkLeft}>
                        <Ionicons name={res.icon} size={18} color={res.color} />
                        <View style={styles.linkTextCol}>
                          <Text style={styles.linkTitle}>{res.title}</Text>
                          <Text style={styles.linkUrl} numberOfLines={1}>
                            {res.url}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.linkActions}>
                        <Pressable
                          onPress={() => void handleCopyResourceUrl(res.id, res.url)}
                          hitSlop={8}
                          style={styles.copyLinkBtn}
                          accessibilityLabel={`Copy ${res.title} URL`}>
                          <Ionicons
                            name={copiedLinkId === res.id ? 'checkmark' : 'copy-outline'}
                            size={15}
                            color={copiedLinkId === res.id ? '#059669' : '#475569'}
                          />
                        </Pressable>
                        <Ionicons name="open-outline" size={17} color="#475569" />
                      </View>
                    </View>
                  </Pressable>
                ))}

              {project.resources.otherLinks.map((link, idx) => (
                <Pressable
                  key={link.id}
                  onPress={() => void handleOpenLink(link.url, link.title)}
                  style={[
                    styles.linkRow,
                    idx < project.resources.otherLinks.length - 1 && styles.rowDivider,
                  ]}>
                  <View style={styles.linkRowInner}>
                    <View style={styles.linkLeft}>
                      <Ionicons name="link-outline" size={18} color="#6D28D9" />
                      <View style={styles.linkTextCol}>
                        <Text style={styles.linkTitle}>{link.title}</Text>
                        <Text style={styles.linkUrl} numberOfLines={1}>
                          {link.url}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.linkActions}>
                      <Pressable
                        onPress={() => void handleCopyResourceUrl(link.id, link.url)}
                        hitSlop={8}
                        style={styles.copyLinkBtn}
                        accessibilityLabel={`Copy ${link.title} URL`}>
                        <Ionicons
                          name={copiedLinkId === link.id ? 'checkmark' : 'copy-outline'}
                          size={15}
                          color={copiedLinkId === link.id ? '#059669' : '#475569'}
                        />
                      </Pressable>
                      <Pressable
                        onPress={() => deleteOtherLink(project.id, link.id)}
                        hitSlop={8}>
                        <Ionicons name="trash-outline" size={16} color="#94A3B8" />
                      </Pressable>
                      <Ionicons name="open-outline" size={17} color="#475569" />
                    </View>
                  </View>
                </Pressable>
              ))}

              {!project.resources.githubUrl &&
                !project.resources.figmaUrl &&
                !project.resources.liveUrl &&
                project.resources.otherLinks.length === 0 && (
                  <Text style={styles.emptySectionText}>
                    No resources yet. Tap Edit to add GitHub, Figma, or Live URLs.
                  </Text>
                )}
            </>
          )}
        </View>

        {/* Tasks */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Tasks</Text>
          <Text style={styles.sectionMeta}>
            {completedTasks} / {totalTasks} ({progressPct}%)
          </Text>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
        </View>

        <View style={styles.card}>
          {homeLinkedTasks.map((task) => (
            <Pressable
              key={`home-${task.id}`}
              onPress={() => {
                configureSmoothLayout();
                toggleHomeTask(task.day, task.id);
              }}
              style={[styles.taskRow, styles.rowDivider]}>
              <View style={styles.taskRowInner}>
                <View style={[styles.checkbox, task.done && styles.checkboxDone]}>
                  {task.done && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                </View>
                <Text style={[styles.taskText, task.done && styles.taskTextDone]}>
                  {task.title}
                </Text>
                <View style={styles.homeLinkBadge}>
                  <Text style={styles.homeLinkBadgeText}>Home</Text>
                </View>
              </View>
            </Pressable>
          ))}

          {project.tasks.map((task, idx) => (
            <View
              key={task.id}
              style={[
                styles.taskRow,
                idx < project.tasks.length - 1 && styles.rowDivider,
              ]}>
              {editingTaskId === task.id ? (
                <View style={styles.addRow}>
                  <TextInput
                    value={editingTaskText}
                    onChangeText={setEditingTaskText}
                    style={[styles.inlineInput, { flex: 1 }]}
                    autoFocus
                  />
                  <Pressable
                    onPress={() => {
                      updateProjectTask(project.id, task.id, editingTaskText);
                      setEditingTaskId(null);
                    }}
                    style={styles.miniAddBtn}>
                    <Ionicons name="checkmark" size={18} color="#065F46" />
                  </Pressable>
                </View>
              ) : (
                <Pressable
                  onPress={() => {
                    configureSmoothLayout();
                    toggleProjectTask(project.id, task.id);
                  }}
                  style={styles.taskRowInner}>
                  <View style={[styles.checkbox, task.done && styles.checkboxDone]}>
                    {task.done && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                  </View>
                  <Text style={[styles.taskText, task.done && styles.taskTextDone]}>
                    {task.title}
                  </Text>
                  <Pressable
                    onPress={() => {
                      setEditingTaskId(task.id);
                      setEditingTaskText(task.title);
                    }}
                    hitSlop={8}>
                    <Ionicons name="pencil-outline" size={15} color="#94A3B8" />
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      configureSmoothLayout();
                      deleteProjectTask(project.id, task.id);
                    }}
                    hitSlop={8}>
                    <Ionicons name="trash-outline" size={15} color="#94A3B8" />
                  </Pressable>
                </Pressable>
              )}
            </View>
          ))}

          {totalTasks === 0 && (
            <Text style={styles.emptySectionText}>No tasks yet for this project.</Text>
          )}

          <View style={styles.inlineAddWrap}>
            <TextInput
              value={newTaskText}
              onChangeText={setNewTaskText}
              onSubmitEditing={() => {
                if (!newTaskText.trim()) return;
                configureSmoothLayout();
                addProjectTask(project.id, newTaskText);
                setNewTaskText('');
              }}
              placeholder="Add project task..."
              placeholderTextColor="#94A3B8"
              style={[styles.inlineInput, { flex: 1 }]}
            />
            <Pressable
              onPress={() => {
                if (!newTaskText.trim()) return;
                configureSmoothLayout();
                addProjectTask(project.id, newTaskText);
                setNewTaskText('');
              }}
              style={styles.miniAddBtn}>
              <Text style={styles.miniAddText}>Add</Text>
            </Pressable>
          </View>
        </View>

        {/* Notes */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Notes</Text>
          <Pressable
            onPress={() => {
              configureSmoothLayout();
              setEditingNoteId(null);
              setNoteTitleDraft('');
              setNoteBodyDraft('');
              setAddingNote((v) => !v);
            }}>
            <Text style={styles.sectionActionText}>
              {addingNote ? 'Cancel' : '+ Add note'}
            </Text>
          </Pressable>
        </View>

        {addingNote && (
          <View style={styles.card}>
            <View style={styles.editBlock}>
              <TextInput
                value={noteTitleDraft}
                onChangeText={setNoteTitleDraft}
                placeholder="Note title"
                style={styles.inlineInput}
              />
              <TextInput
                value={noteBodyDraft}
                onChangeText={setNoteBodyDraft}
                placeholder="Write project notes..."
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                style={[styles.inlineInput, { minHeight: 68 }]}
              />
              <Pressable
                onPress={() => {
                  if (!noteTitleDraft.trim() && !noteBodyDraft.trim()) return;
                  configureSmoothLayout();
                  if (editingNoteId) {
                    updateNote(project.id, editingNoteId, noteTitleDraft, noteBodyDraft);
                  } else {
                    addNote(project.id, noteTitleDraft, noteBodyDraft);
                  }
                  setAddingNote(false);
                  setEditingNoteId(null);
                  setNoteTitleDraft('');
                  setNoteBodyDraft('');
                }}
                style={styles.saveFullBtn}>
                <Text style={styles.saveFullBtnText}>
                  {editingNoteId ? 'Update Note' : 'Save Note'}
                </Text>
              </Pressable>
            </View>
          </View>
        )}

        {project.notes.length === 0 && !addingNote ? (
          <View style={styles.card}>
            <Text style={styles.emptySectionText}>No notes yet.</Text>
          </View>
        ) : (
          project.notes.map((note) => (
            <View key={note.id} style={styles.noteCard}>
              <View style={styles.noteHeader}>
                <Text style={styles.noteTitle}>{note.title}</Text>
                <View style={styles.noteActions}>
                  <Text style={styles.noteDate}>{note.date}</Text>
                  <Pressable
                    onPress={() => {
                      configureSmoothLayout();
                      setEditingNoteId(note.id);
                      setNoteTitleDraft(note.title);
                      setNoteBodyDraft(note.body);
                      setAddingNote(true);
                    }}
                    hitSlop={8}>
                    <Ionicons name="pencil-outline" size={14} color="#78350F" />
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      Alert.alert('Delete note', `Delete "${note.title}"?`, [
                        { text: 'Cancel', style: 'cancel' },
                        {
                          text: 'Delete',
                          style: 'destructive',
                          onPress: () => {
                            configureSmoothLayout();
                            deleteNote(project.id, note.id);
                          },
                        },
                      ]);
                    }}
                    hitSlop={8}>
                    <Ionicons name="trash-outline" size={14} color="#78350F" />
                  </Pressable>
                </View>
              </View>
              <Text style={styles.noteBody}>{note.body}</Text>
            </View>
          ))
        )}

        {/* Environment Variables */}
        <View style={styles.sectionHeader}>
          <View style={styles.envHeaderLeft}>
            <Text style={styles.sectionTitle}>Environment Variables</Text>
            <Ionicons name="shield-checkmark-outline" size={15} color="#059669" />
          </View>
          <Pressable
            onPress={() => {
              configureSmoothLayout();
              setAddingEnv((v) => !v);
            }}>
            <Text style={styles.sectionActionText}>{addingEnv ? 'Cancel' : '+ Add var'}</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          {addingEnv && (
            <View style={[styles.editBlock, styles.rowDivider]}>
              <TextInput
                value={envKeyDraft}
                onChangeText={setEnvKeyDraft}
                placeholder="KEY_NAME (e.g., API_SECRET)"
                autoCapitalize="characters"
                style={styles.inlineInput}
              />
              <TextInput
                value={envValDraft}
                onChangeText={setEnvValDraft}
                placeholder="Secret value"
                secureTextEntry
                autoCapitalize="none"
                style={styles.inlineInput}
              />
              <Pressable onPress={() => void handleSaveEnvVar()} style={styles.saveFullBtn}>
                <Text style={styles.saveFullBtnText}>Save Securely</Text>
              </Pressable>
            </View>
          )}

          {project.envVarKeys.length === 0 ? (
            <Text style={styles.emptySectionText}>
              No environment variables stored. Values are encrypted in SecureStore.
            </Text>
          ) : (
            project.envVarKeys.map((ev, index) => {
              const revealed = revealedSecrets[ev.id];
              const isCopied = copiedVarId === ev.id;
              return (
                <View
                  key={ev.id}
                  style={[
                    styles.tokenRow,
                    index < project.envVarKeys.length - 1 && styles.rowDivider,
                  ]}>
                  <View style={styles.tokenInfo}>
                    <Text style={styles.tokenName}>{ev.key}</Text>
                    <Text style={styles.tokenValue} numberOfLines={1}>
                      {revealed !== undefined ? revealed : '••••••••••••'}
                    </Text>
                  </View>
                  <View style={styles.envActions}>
                    <Pressable
                      onPress={() => void handleToggleReveal(ev.id)}
                      style={styles.copyIconBtn}
                      accessibilityLabel={revealed ? 'Hide secret' : 'Reveal secret'}>
                      <Ionicons
                        name={revealed !== undefined ? 'eye-off-outline' : 'eye-outline'}
                        size={16}
                        color="#475569"
                      />
                    </Pressable>
                    <Pressable
                      onPress={() => void handleCopyEnvVar(ev.id)}
                      style={styles.copyIconBtn}
                      accessibilityLabel="Copy value">
                      <Ionicons
                        name={isCopied ? 'checkmark' : 'copy-outline'}
                        size={16}
                        color={isCopied ? '#059669' : '#475569'}
                      />
                    </Pressable>
                    <Pressable
                      onPress={() => {
                        Alert.alert('Delete variable', `Remove ${ev.key}?`, [
                          { text: 'Cancel', style: 'cancel' },
                          {
                            text: 'Delete',
                            style: 'destructive',
                            onPress: () => {
                              configureSmoothLayout();
                              void deleteEnvVar(project.id, ev.id);
                            },
                          },
                        ]);
                      }}
                      style={styles.copyIconBtn}
                      accessibilityLabel="Delete variable">
                      <Ionicons name="trash-outline" size={15} color="#DC2626" />
                    </Pressable>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <ProjectFormModal
        visible={editProjectOpen}
        initialProject={project}
        onClose={() => setEditProjectOpen(false)}
        onSubmit={(data) => {
          configureSmoothLayout();
          updateProject(project.id, data);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAF9F6' },
  centerFallback: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  fallbackBtn: {
    backgroundColor: '#BAE6FD',
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  fallbackBtnText: { fontSize: 14, fontFamily: UI_FONT_SEMIBOLD, color: '#0C4A6E' },
  scrollContent: { paddingHorizontal: 18, gap: 12 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 26, fontFamily: DISPLAY_FONT, color: '#111827', flexShrink: 1 },
  statusPill: {
    backgroundColor: '#9FF0C4',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  statusText: { fontSize: 12, fontWeight: '600', color: '#065F46' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  iconAction: { padding: 6 },
  overviewCard: {
    backgroundColor: '#E0F2FE',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    padding: 16,
    gap: 10,
  },
  overviewText: { fontSize: 13.5, lineHeight: 20, fontFamily: UI_FONT, color: '#1E293B' },
  datesMeta: { fontSize: 11.5, color: '#475569' },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tagPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: { fontSize: 12, fontFamily: UI_FONT_MEDIUM, color: '#0C4A6E' },
  quickLinksRow: { flexDirection: 'row', gap: 8, marginTop: 2 },
  quickPill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.06)',
  },
  quickPillInner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  quickPillText: { fontSize: 13, fontWeight: '600', color: '#0F172A' },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionTitle: { fontSize: 20, fontFamily: DISPLAY_FONT, color: '#111827' },
  sectionActionText: { fontSize: 13, fontFamily: UI_FONT_SEMIBOLD, color: '#0284C7' },
  sectionMeta: { fontSize: 12.5, fontFamily: MONO_FONT, color: '#64748B' },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#066E51', borderRadius: 3 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
  },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  editBlock: { paddingVertical: 12, gap: 8 },
  inputLabel: { fontSize: 11.5, fontFamily: UI_FONT_SEMIBOLD, color: '#475569' },
  inlineInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: '#0F172A',
  },
  errorText: { fontSize: 12, color: '#DC2626' },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  inlineAddWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  miniAddBtn: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#BAE6FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniAddText: { fontSize: 12.5, fontFamily: UI_FONT_SEMIBOLD, color: '#0C4A6E' },
  saveFullBtn: {
    height: 40,
    borderRadius: 12,
    backgroundColor: '#BAE6FD',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  saveFullBtnText: { fontSize: 13, fontFamily: UI_FONT_SEMIBOLD, color: '#0C4A6E' },
  emptySectionText: {
    paddingVertical: 14,
    fontSize: 13,
    fontFamily: UI_FONT,
    color: '#64748B',
  },
  taskRow: { paddingVertical: 12 },
  taskRowInner: { flexDirection: 'row', alignItems: 'center', gap: 10 },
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
  taskText: { fontSize: 13.5, fontFamily: UI_FONT_MEDIUM, color: '#1E293B', flex: 1 },
  taskTextDone: { textDecorationLine: 'line-through', color: '#64748B' },
  homeLinkBadge: {
    backgroundColor: '#E0F2FE',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  homeLinkBadgeText: { fontSize: 10.5, fontFamily: UI_FONT_SEMIBOLD, color: '#0C4A6E' },
  linkRow: { paddingVertical: 12 },
  linkRowInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  linkLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  linkTextCol: { flex: 1 },
  linkTitle: { fontSize: 13.5, fontFamily: UI_FONT_SEMIBOLD, color: '#111827' },
  linkUrl: { fontSize: 12, color: '#64748B', marginTop: 1 },
  linkActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  copyLinkBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteCard: {
    backgroundColor: '#FCE89D',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F6D86E',
    padding: 14,
    gap: 6,
  },
  noteHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  noteTitle: { fontSize: 15, fontWeight: '700', color: '#78350F', flex: 1 },
  noteActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  noteDate: { fontSize: 11.5, color: '#92400E' },
  noteBody: { fontSize: 13, lineHeight: 19, color: '#78350F' },
  envHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tokenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    gap: 8,
  },
  tokenInfo: { flex: 1, gap: 2 },
  tokenName: { fontSize: 11.5, color: '#64748B', fontFamily: MONO_FONT },
  tokenValue: { fontSize: 13, color: '#0F172A', fontFamily: MONO_FONT },
  envActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  copyIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.75 },
});
