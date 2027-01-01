import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { Href, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CircleIconButton } from '@/components/CircleIconButton';
import { DotGridBackground } from '@/components/DotGridBackground';
import { DISPLAY_FONT, UI_FONT, UI_FONT_SEMIBOLD } from '@/constants/fonts';
import { COLLECTION_THEME_STYLES, useCollectionsStore } from '@/store/collectionsStore';
import { useProjectsStore } from '@/store/projectsStore';
import { useVaultStore } from '@/store/vaultStore';

const QUICK_FILTERS = ['react', 'pastel', 'figma', 'auto layout'];

const PROJECT_THEME_BADGE: Record<string, { bg: string; color: string }> = {
  pink: { bg: '#FFE4E8', color: '#9F1239' },
  sky: { bg: '#E0F2FE', color: '#0369A1' },
  lavender: { bg: '#EDE9FE', color: '#5B21B6' },
  mint: { bg: '#D1FAE5', color: '#065F46' },
  yellow: { bg: '#FEF3C7', color: '#92400E' },
  peach: { bg: '#FFEDD5', color: '#9A3412' },
  indigo: { bg: '#E0E7FF', color: '#3730A3' },
  sage: { bg: '#ECFCCB', color: '#3F6212' },
};

export default function GlobalSearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { projects: allProjects, hydrate: hydrateProjects } = useProjectsStore();
  const { collections: allCollections, hydrate: hydrateCollections } = useCollectionsStore();
  const { tokens, shortcuts, hydrate: hydrateVault } = useVaultStore();

  useEffect(() => {
    void hydrateProjects();
    void hydrateCollections();
    void hydrateVault();
  }, [hydrateCollections, hydrateProjects, hydrateVault]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(drawer)/(tabs)');
    }
  };

  const q = query.trim().toLowerCase();

  const projects = useMemo(
    () =>
      allProjects.filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      ),
    [allProjects, q]
  );

  const references = useMemo(() => {
    const items: {
      id: string;
      boardId: string;
      title: string;
      meta: string;
      bg: string;
      color: string;
    }[] = [];

    for (const board of allCollections) {
      const style = COLLECTION_THEME_STYLES[board.theme] ?? COLLECTION_THEME_STYLES.sky;
      if (
        !q ||
        board.title.toLowerCase().includes(q) ||
        board.description.toLowerCase().includes(q)
      ) {
        items.push({
          id: `board-${board.id}`,
          boardId: board.id,
          title: board.title,
          meta: board.description || 'Collection',
          bg: style.bg,
          color: style.iconColor,
        });
      }

      for (const res of board.resources) {
        if (
          !q ||
          res.title.toLowerCase().includes(q) ||
          res.url.toLowerCase().includes(q) ||
          res.description.toLowerCase().includes(q)
        ) {
          items.push({
            id: `res-${board.id}-${res.id}`,
            boardId: board.id,
            title: res.title,
            meta: `${board.title} • ${res.url}`,
            bg: style.bg,
            color: style.iconColor,
          });
        }
      }
    }

    return items.slice(0, q ? 20 : 6);
  }, [allCollections, q]);

  const vaultItems = useMemo(() => {
    const items: {
      id: string;
      title: string;
      meta: string;
      copyValue: string;
      bg: string;
      color: string;
      icon: 'code-slash-outline' | 'flash-outline';
    }[] = [];

    for (const tok of tokens) {
      if (
        !q ||
        tok.title.toLowerCase().includes(q) ||
        tok.badge.toLowerCase().includes(q) ||
        tok.project.toLowerCase().includes(q) ||
        tok.content.toLowerCase().includes(q)
      ) {
        items.push({
          id: tok.id,
          title: tok.title,
          meta: `${tok.badge} • ${tok.project}`,
          copyValue: tok.content,
          bg: '#E0F2FE',
          color: '#0369A1',
          icon: 'code-slash-outline',
        });
      }
    }

    for (const sc of shortcuts) {
      if (
        !q ||
        sc.title.toLowerCase().includes(q) ||
        sc.keys.toLowerCase().includes(q) ||
        sc.app.toLowerCase().includes(q)
      ) {
        items.push({
          id: sc.id,
          title: `${sc.title} (${sc.keys})`,
          meta: `Shortcut • ${sc.app}`,
          copyValue: sc.keys,
          bg: '#FEF3C7',
          color: '#B45309',
          icon: 'flash-outline',
        });
      }
    }

    return items.slice(0, q ? 20 : 6);
  }, [q, shortcuts, tokens]);

  const handleCopy = async (id: string, value: string) => {
    await Clipboard.setStringAsync(value);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((curr) => (curr === id ? null : curr));
    }, 1400);
  };

  const hasResults =
    projects.length > 0 || references.length > 0 || vaultItems.length > 0;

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
            paddingTop: 14,
            paddingBottom: Math.max(insets.bottom, 16) + 28,
          },
        ]}>
        <View style={styles.pageStack}>
          {/* Search Header */}
          <View style={styles.headerRow}>
            <CircleIconButton
              icon="arrow-back"
              onPress={handleBack}
              accessibilityLabel="Go back"
            />

            <View style={styles.searchPill}>
              <Ionicons name="search-outline" size={17} color="#64748B" />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search projects, collections, vault..."
                placeholderTextColor="#94A3B8"
                style={styles.searchInput}
                autoFocus
              />
              {query.length > 0 && (
                <Pressable onPress={() => setQuery('')} hitSlop={8}>
                  <Ionicons name="close-circle" size={17} color="#94A3B8" />
                </Pressable>
              )}
            </View>
          </View>

          {/* Quick Filters */}
          <View style={styles.section}>
            <Text style={styles.sectionMutedLabel}>Quick filters</Text>
            <View style={styles.chipsRow}>
              {QUICK_FILTERS.map((term) => (
                <View key={term} style={styles.recentChip}>
                  <Pressable onPress={() => setQuery(term)} style={styles.recentChipInner}>
                    <Text style={styles.recentChipText}>{term}</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          </View>

          {!hasResults ? (
            <View style={styles.emptyCard}>
              <Ionicons name="search-outline" size={24} color="#94A3B8" />
              <Text style={styles.emptyTitle}>No matches found</Text>
              <Text style={styles.emptySub}>
                Try searching by project name, collection, tag, or shortcut.
              </Text>
            </View>
          ) : (
            <>
              {/* Projects Results */}
              {projects.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.groupTitle}>Projects ({projects.length})</Text>
                  <View style={styles.cardsStack}>
                    {projects.map((p) => {
                      const badge = PROJECT_THEME_BADGE[p.theme] ?? PROJECT_THEME_BADGE.sky;
                      return (
                        <View key={p.id} style={styles.resultCard}>
                          <Pressable
                            onPress={() => router.push(`/project/${p.id}` as Href)}
                            style={styles.resultInner}>
                            <View style={[styles.iconBox, { backgroundColor: badge.bg }]}>
                              <Ionicons
                                name="folder-outline"
                                size={18}
                                color={badge.color}
                              />
                            </View>
                            <View style={styles.resultMeta}>
                              <Text style={styles.resultTitle} numberOfLines={1}>
                                {p.name}
                              </Text>
                              <Text style={styles.resultSub} numberOfLines={1}>
                                {p.status}
                                {p.tags.length > 0 ? ` • ${p.tags.slice(0, 3).join(', ')}` : ''}
                              </Text>
                            </View>
                            <Ionicons name="chevron-forward" size={17} color="#64748B" />
                          </Pressable>
                        </View>
                      );
                    })}
                  </View>
                </View>
              )}

              {/* Collections & Saved Items Results */}
              {references.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.groupTitle}>
                    Collections &amp; Saved ({references.length})
                  </Text>
                  <View style={styles.cardsStack}>
                    {references.map((r) => (
                      <View key={r.id} style={styles.resultCard}>
                        <Pressable
                          onPress={() => router.push(`/collection/${r.boardId}` as Href)}
                          style={styles.resultInner}>
                          <View style={[styles.iconBox, { backgroundColor: r.bg }]}>
                            <Ionicons name="bookmarks-outline" size={18} color={r.color} />
                          </View>
                          <View style={styles.resultMeta}>
                            <Text style={styles.resultTitle} numberOfLines={1}>
                              {r.title}
                            </Text>
                            <Text style={styles.resultSub} numberOfLines={1}>
                              {r.meta}
                            </Text>
                          </View>
                          <Ionicons name="chevron-forward" size={17} color="#64748B" />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Vault Tokens & Shortcuts Results */}
              {vaultItems.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.groupTitle}>
                    Tokens &amp; Shortcuts ({vaultItems.length})
                  </Text>
                  <View style={styles.cardsStack}>
                    {vaultItems.map((t) => {
                      const isCopied = copiedId === t.id;
                      return (
                        <View key={t.id} style={styles.resultCard}>
                          <Pressable
                            onPress={() => void handleCopy(t.id, t.copyValue)}
                            style={styles.resultInner}>
                            <View style={[styles.iconBox, { backgroundColor: t.bg }]}>
                              <Ionicons name={t.icon} size={18} color={t.color} />
                            </View>
                            <View style={styles.resultMeta}>
                              <Text style={styles.resultTitle} numberOfLines={1}>
                                {t.title}
                              </Text>
                              <Text style={styles.resultSub} numberOfLines={1}>
                                {t.meta}
                              </Text>
                            </View>
                            <Ionicons
                              name={isCopied ? 'checkmark' : 'copy-outline'}
                              size={17}
                              color={isCopied ? '#059669' : '#475569'}
                            />
                          </Pressable>
                        </View>
                      );
                    })}
                  </View>
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAF9F6' },
  scrollContent: { paddingHorizontal: 20 },
  pageStack: { gap: 18 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  searchPill: {
    flex: 1,
    height: 42,
    backgroundColor: '#FFFFFF',
    borderRadius: 21,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, fontFamily: UI_FONT, color: '#0F172A' },
  section: { gap: 10 },
  sectionMutedLabel: { fontSize: 12.5, fontFamily: UI_FONT_SEMIBOLD, color: '#64748B' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  recentChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 999,
    overflow: 'hidden',
  },
  recentChipInner: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  recentChipText: { fontSize: 12.5, fontFamily: UI_FONT, color: '#334155' },
  groupTitle: { fontSize: 18, fontFamily: DISPLAY_FONT, color: '#111827' },
  cardsStack: { gap: 10 },
  resultCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  resultInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultMeta: { flex: 1 },
  resultTitle: { fontSize: 14.5, fontFamily: UI_FONT_SEMIBOLD, color: '#111827' },
  resultSub: { fontSize: 12, fontFamily: UI_FONT, color: '#64748B', marginTop: 1 },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 26,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { fontSize: 19, fontFamily: DISPLAY_FONT, color: '#111827' },
  emptySub: { fontSize: 13, fontFamily: UI_FONT, color: '#64748B', textAlign: 'center' },
});
