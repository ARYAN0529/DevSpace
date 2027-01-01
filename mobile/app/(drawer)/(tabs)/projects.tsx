import { Ionicons } from '@expo/vector-icons';
import { Href, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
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
  UI_FONT,
  UI_FONT_MEDIUM,
  UI_FONT_SEMIBOLD,
} from '@/constants/fonts';
import { configureSmoothLayout } from '@/constants/theme';
import { Project, ProjectStatus, useProjectsStore } from '@/store/projectsStore';
import {
  PROJECT_THEME_STYLES,
  formatShortDate,
} from '@/utils/projectHelpers';

type FilterTab = 'All' | ProjectStatus;
const FILTERS: FilterTab[] = ['All', 'Active', 'Planning', 'Completed'];

const STATUS_COLORS: Record<ProjectStatus, string> = {
  Active: '#047857',
  Planning: '#B45309',
  Completed: '#1E293B',
};

export default function ProjectsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { projects, isHydrated, isLoading, hydrate, createProject, deleteProject } =
    useProjectsStore();

  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterTab>('All');
  const [compactGrid, setCompactGrid] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesFilter = activeFilter === 'All' || p.status === activeFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      return matchesFilter && matchesQuery;
    });
  }, [activeFilter, projects, search]);

  const gridRows = useMemo(() => {
    if (!compactGrid) return [];
    const rows: Project[][] = [];
    for (let i = 0; i < filteredProjects.length; i += 2) {
      rows.push(filteredProjects.slice(i, i + 2));
    }
    return rows;
  }, [compactGrid, filteredProjects]);

  const handleDelete = (project: Project) => {
    Alert.alert('Delete project', `Delete "${project.name}" and its saved secrets?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          configureSmoothLayout();
          void deleteProject(project.id);
        },
      },
    ]);
  };

  const renderProjectCard = (project: Project, isGrid = false) => {
    const palette = PROJECT_THEME_STYLES[project.theme] ?? PROJECT_THEME_STYLES.sky;
    const statusColor = STATUS_COLORS[project.status];

    return (
      <View
        key={project.id}
        style={[
          styles.projectBlock,
          isGrid && styles.projectBlockGrid,
          { backgroundColor: palette.bg, borderColor: palette.border },
        ]}>
        <Pressable
          onPress={() => router.push(`/project/${project.id}` as Href)}
          onLongPress={() => handleDelete(project)}
          style={styles.fillPressable}>
          <View
            style={[
              styles.projectCardInner,
              isGrid && styles.projectCardInnerGrid,
            ]}>
          <View style={styles.cardTopRow}>
            <View style={styles.cardIdentity}>
              <View style={[styles.cardIconBox, isGrid && styles.cardIconBoxGrid]}>
                {project.iconImage ? (
                  <Image
                    source={{ uri: project.iconImage }}
                    style={styles.cardIconImg}
                    resizeMode="cover"
                  />
                ) : (
                  <Ionicons
                    name={(project.icon as keyof typeof Ionicons.glyphMap) || 'folder-outline'}
                    size={isGrid ? 20 : 22}
                    color={palette.iconColor}
                  />
                )}
              </View>
              {!isGrid && (
                <View style={styles.nameMetaCol}>
                  <Text style={styles.projectName} numberOfLines={1}>
                    {project.name}
                  </Text>
                  <Text style={styles.updatedAt} numberOfLines={1}>
                    Created {formatShortDate(project.createdAt)}
                  </Text>
                </View>
              )}
            </View>

            <View style={[styles.statusPill, isGrid && styles.statusPillGrid]}>
              <Text style={[styles.statusText, { color: statusColor }]}>
                {project.status}
              </Text>
            </View>
          </View>

          {isGrid ? (
            <>
              <View style={styles.gridTitleWrap}>
                <Text style={styles.projectNameGrid} numberOfLines={1}>
                  {project.name}
                </Text>
                <Text style={styles.gridDesc} numberOfLines={1}>
                  {project.description}
                </Text>
              </View>

              <View style={styles.gridFooter}>
                {project.tags[0] ? (
                  <View style={styles.tagPill}>
                    <Text style={styles.tagText} numberOfLines={1}>
                      {project.tags[0]}
                    </Text>
                  </View>
                ) : (
                  <View />
                )}
                <View style={styles.gridArrowCircle}>
                  <Ionicons name="arrow-forward" size={13} color="#0F172A" />
                </View>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.descriptionText} numberOfLines={2}>
                {project.description}
              </Text>

              <View style={styles.tagsRow}>
                {project.tags.map((tag) => (
                  <View key={tag} style={styles.tagPill}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </>
          )}
          </View>
        </Pressable>
      </View>
    );
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <DotGridBackground />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: 14,
            paddingBottom: Math.max(insets.bottom, 16) + 92,
          },
        ]}>
        {/* Header */}
        <View style={styles.headerRow}>
          <Text style={styles.title}>My Projects</Text>
          <View style={styles.headerActions}>
            <View style={styles.gridBtn}>
              <Pressable
                onPress={() => {
                  configureSmoothLayout();
                  setCompactGrid((v) => !v);
                }}
                style={styles.centerPressable}
                accessibilityRole="button"
                accessibilityLabel="Toggle layout">
                <Ionicons
                  name={compactGrid ? 'list-outline' : 'grid-outline'}
                  size={18}
                  color="#1E293B"
                />
              </Pressable>
            </View>
            <View style={styles.newProjectBtn}>
              <Pressable
                onPress={() => setFormOpen(true)}
                style={styles.newProjectInner}>
                <Ionicons name="add" size={17} color="#0F172A" />
                <Text style={styles.newProjectText}>New project</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color="#64748B" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search design projects or tools..."
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </Pressable>
          )}
        </View>

        {/* Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={styles.filterRow}>
          {FILTERS.map((filter) => {
            const active = activeFilter === filter;
            return (
              <Pressable
                key={filter}
                onPress={() => {
                  configureSmoothLayout();
                  setActiveFilter(filter);
                }}
                style={[styles.filterPill, active && styles.filterPillActive]}>
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Loading / Empty / List or Grid */}
        {!isHydrated || isLoading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="small" color="#0C4A6E" />
            <Text style={styles.loadingText}>Loading projects...</Text>
          </View>
        ) : filteredProjects.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconBox}>
              <Ionicons name="folder-open-outline" size={24} color="#0C4A6E" />
            </View>
            <Text style={styles.emptyTitle}>
              {projects.length === 0 ? 'No projects yet' : 'No matching projects'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {projects.length === 0
                ? 'Create your first workspace to track tasks, links, notes, and env vars.'
                : 'Try another search term or reset your status filter.'}
            </Text>
            <View style={styles.emptyBtn}>
              <Pressable
                onPress={() => {
                  if (projects.length === 0) {
                    setFormOpen(true);
                  } else {
                    setSearch('');
                    setActiveFilter('All');
                  }
                }}
                style={styles.emptyBtnInner}>
                <Text style={styles.emptyBtnText}>
                  {projects.length === 0 ? 'Create project' : 'Clear filters'}
                </Text>
              </Pressable>
            </View>
          </View>
        ) : compactGrid ? (
          <View style={styles.gridWrap}>
            {gridRows.map((row, idx) => (
              <View key={idx} style={styles.gridRow}>
                {row.map((project) => (
                  <View key={project.id} style={styles.gridCell}>
                    {renderProjectCard(project, true)}
                  </View>
                ))}
                {row.length === 1 && <View style={styles.gridCell} />}
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.cardsList}>
            {filteredProjects.map((project) => renderProjectCard(project, false))}
          </View>
        )}
      </ScrollView>

      <ProjectFormModal
        visible={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={(data) => {
          configureSmoothLayout();
          createProject(data);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAF9F6' },
  scrollContent: { paddingHorizontal: 20 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontSize: 30,
    fontFamily: DISPLAY_FONT,
    color: '#111827',
    letterSpacing: -0.2,
  },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  gridBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  centerPressable: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newProjectBtn: {
    backgroundColor: '#BAE6FD',
    borderWidth: 1,
    borderColor: '#93D5FA',
    borderRadius: 999,
    paddingHorizontal: 14,
    height: 38,
    justifyContent: 'center',
  },
  newProjectInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  newProjectText: { fontSize: 13, fontFamily: UI_FONT_SEMIBOLD, color: '#0F172A' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    height: 46,
    gap: 8,
    marginBottom: 14,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#0F172A' },
  filterScroll: { marginBottom: 18 },
  filterRow: { flexDirection: 'row', gap: 8, paddingVertical: 2 },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterPillActive: { backgroundColor: '#BAE6FD', borderColor: '#93D5FA' },
  filterText: { fontSize: 13, fontWeight: '500', color: '#475569' },
  filterTextActive: { fontWeight: '600', color: '#0F172A' },
  loadingState: { paddingVertical: 40, alignItems: 'center', gap: 10 },
  loadingText: { fontSize: 13, fontFamily: UI_FONT, color: '#64748B' },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  emptyIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 20, fontFamily: DISPLAY_FONT, color: '#111827' },
  emptySubtitle: {
    fontSize: 13,
    fontFamily: UI_FONT,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 19,
  },
  emptyBtn: {
    marginTop: 8,
    backgroundColor: '#BAE6FD',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#93D5FA',
    overflow: 'hidden',
  },
  emptyBtnInner: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBtnText: { fontSize: 13, fontFamily: UI_FONT_SEMIBOLD, color: '#0C4A6E' },
  cardsList: { width: '100%' },
  gridWrap: { gap: 12 },
  gridRow: { flexDirection: 'row', gap: 12 },
  gridCell: { flex: 1 },
  projectBlock: {
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  fillPressable: { flex: 1 },
  projectBlockGrid: { marginBottom: 0, height: 170 },
  projectCardInner: { padding: 18 },
  projectCardInnerGrid: { flex: 1, padding: 15, justifyContent: 'space-between' },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  cardIdentity: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  nameMetaCol: { flex: 1 },
  cardIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  cardIconImg: {
    width: '100%',
    height: '100%',
  },
  cardIconBoxGrid: { width: 40, height: 40, borderRadius: 13 },
  projectName: { fontSize: 20, fontFamily: DISPLAY_FONT, color: '#111827' },
  projectNameGrid: { fontSize: 19, fontFamily: DISPLAY_FONT, color: '#111827' },
  gridTitleWrap: { gap: 2 },
  gridDesc: { fontSize: 12, fontFamily: UI_FONT, color: '#475569' },
  gridFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  gridArrowCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  updatedAt: { marginTop: 2, fontSize: 11.5, color: '#475569' },
  statusPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusPillGrid: { paddingHorizontal: 9, paddingVertical: 3 },
  statusText: { fontSize: 11.5, fontWeight: '600' },
  descriptionText: {
    fontSize: 13.5,
    lineHeight: 20,
    fontFamily: UI_FONT,
    color: '#1E293B',
    marginBottom: 14,
  },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tagPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: { fontSize: 11.5, fontFamily: UI_FONT_MEDIUM, color: '#334155' },
});
