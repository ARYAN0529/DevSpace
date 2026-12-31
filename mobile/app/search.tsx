import { Ionicons } from '@expo/vector-icons';
import { Href, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DotGridBackground } from '@/components/DotGridBackground';
import { DISPLAY_FONT } from '@/constants/fonts';

const RECENT_SEARCHES = ['figma tokens', 'pastel palette', 'auto layout'];

const SEARCH_PROJECTS = [
  {
    id: 'kora-pay',
    name: 'Kora Pay',
    meta: 'Figma • Design System',
    bg: '#FFE4E8',
    color: '#9F1239',
    icon: 'wallet-outline' as const,
  },
  {
    id: 'looma-ui',
    name: 'Looma UI',
    meta: 'Design System • Tokens',
    bg: '#E0F2FE',
    color: '#0369A1',
    icon: 'color-palette-outline' as const,
  },
];

const SEARCH_REFERENCES = [
  {
    id: 'ui-ux-patterns',
    title: 'UI/UX Patterns — Micro-interactions',
    meta: 'UI/UX Patterns • mobbin.com',
    bg: '#D1FAE5',
    color: '#065F46',
    icon: 'grid-outline' as const,
  },
];

const SEARCH_TOKENS = [
  {
    id: 'tokens-css',
    title: 'tokens.css',
    meta: 'CSS Variables • Kora Pay',
    bg: '#E0F2FE',
    color: '#0369A1',
    icon: 'code-slash-outline' as const,
  },
  {
    id: 'figma-auto-layout',
    title: 'Figma Auto Layout (Shift + A)',
    meta: 'Shortcut • Design Vault',
    bg: '#FEF3C7',
    color: '#B45309',
    icon: 'flash-outline' as const,
  },
];

export default function GlobalSearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('figma');
  const [copiedId, setCopiedId] = useState<string | null>(null);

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
      SEARCH_PROJECTS.filter(
        (p) => !q || p.name.toLowerCase().includes(q) || p.meta.toLowerCase().includes(q)
      ),
    [q]
  );

  const references = useMemo(
    () =>
      SEARCH_REFERENCES.filter(
        (r) => !q || r.title.toLowerCase().includes(q) || r.meta.toLowerCase().includes(q)
      ),
    [q]
  );

  const tokens = useMemo(
    () =>
      SEARCH_TOKENS.filter(
        (t) =>
          !q ||
          t.title.toLowerCase().includes(q) ||
          t.meta.toLowerCase().includes(q) ||
          q === 'figma'
      ),
    [q]
  );

  const handleCopy = (id: string) => {
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((curr) => (curr === id ? null : curr));
    }, 1400);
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
        <View style={styles.pageStack}>
          {/* Search Header */}
          <View style={styles.headerRow}>
            <Pressable
              onPress={handleBack}
              style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Go back">
              <Ionicons name="arrow-back" size={18} color="#1E293B" />
            </Pressable>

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

          {/* Recent Searches */}
          <View style={styles.section}>
            <Text style={styles.sectionMutedLabel}>Recent searches</Text>
            <View style={styles.chipsRow}>
              {RECENT_SEARCHES.map((term) => (
                <Pressable
                  key={term}
                  onPress={() => setQuery(term)}
                  style={({ pressed }) => [styles.recentChip, pressed && styles.pressed]}>
                  <Text style={styles.recentChipText}>{term}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Projects Results */}
          {projects.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.groupTitle}>Projects ({projects.length})</Text>
              <View style={styles.cardsStack}>
                {projects.map((p) => (
                  <Pressable
                    key={p.id}
                    onPress={() => router.push(`/project/${p.id}` as Href)}
                    style={({ pressed }) => [styles.resultCard, pressed && styles.pressed]}>
                    <View style={styles.resultInner}>
                      <View style={[styles.iconBox, { backgroundColor: p.bg }]}>
                        <Ionicons name={p.icon} size={18} color={p.color} />
                      </View>
                      <View style={styles.resultMeta}>
                        <Text style={styles.resultTitle}>{p.name}</Text>
                        <Text style={styles.resultSub}>{p.meta}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={17} color="#64748B" />
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {/* References & Collections Results */}
          {references.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.groupTitle}>
                References &amp; Collections ({references.length})
              </Text>
              <View style={styles.cardsStack}>
                {references.map((r) => (
                  <Pressable
                    key={r.id}
                    onPress={() => router.push(`/collection/${r.id}` as Href)}
                    style={({ pressed }) => [styles.resultCard, pressed && styles.pressed]}>
                    <View style={styles.resultInner}>
                      <View style={[styles.iconBox, { backgroundColor: r.bg }]}>
                        <Ionicons name={r.icon} size={18} color={r.color} />
                      </View>
                      <View style={styles.resultMeta}>
                        <Text style={styles.resultTitle} numberOfLines={1}>
                          {r.title}
                        </Text>
                        <Text style={styles.resultSub}>{r.meta}</Text>
                      </View>
                      <Ionicons name="open-outline" size={17} color="#475569" />
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {/* Tokens & Shortcuts Results */}
          {tokens.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.groupTitle}>Tokens &amp; Shortcuts ({tokens.length})</Text>
              <View style={styles.cardsStack}>
                {tokens.map((t) => {
                  const isCopied = copiedId === t.id;
                  return (
                    <Pressable
                      key={t.id}
                      onPress={() => handleCopy(t.id)}
                      style={({ pressed }) => [styles.resultCard, pressed && styles.pressed]}>
                      <View style={styles.resultInner}>
                        <View style={[styles.iconBox, { backgroundColor: t.bg }]}>
                          <Ionicons name={t.icon} size={18} color={t.color} />
                        </View>
                        <View style={styles.resultMeta}>
                          <Text style={styles.resultTitle} numberOfLines={1}>
                            {t.title}
                          </Text>
                          <Text style={styles.resultSub}>{t.meta}</Text>
                        </View>
                        <Ionicons
                          name={isCopied ? 'checkmark' : 'copy-outline'}
                          size={17}
                          color={isCopied ? '#059669' : '#475569'}
                        />
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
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
  searchInput: { flex: 1, fontSize: 14, color: '#0F172A' },
  section: { gap: 10 },
  sectionMutedLabel: { fontSize: 12.5, color: '#64748B', fontWeight: '500' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  recentChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  recentChipText: { fontSize: 12.5, color: '#334155', fontWeight: '500' },
  groupTitle: { fontSize: 17, fontFamily: DISPLAY_FONT, color: '#111827' },
  cardsStack: { gap: 10 },
  resultCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  resultInner: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultMeta: { flex: 1 },
  resultTitle: { fontSize: 14.5, fontWeight: '600', color: '#111827' },
  resultSub: { fontSize: 12, color: '#64748B', marginTop: 1 },
  pressed: { opacity: 0.78 },
});
