import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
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
import { DISPLAY_FONT, MONO_FONT, UI_FONT, UI_FONT_SEMIBOLD } from '@/constants/fonts';
import { configureSmoothLayout } from '@/constants/theme';
import {
  COLLECTION_CATEGORIES,
  COLLECTION_THEME_STYLES,
  CollectionCategory,
  CollectionResource,
  useCollectionsStore,
} from '@/store/collectionsStore';
import { isValidUrl, openExternalUrl } from '@/utils/projectHelpers';

type FilterCat = 'All' | CollectionCategory;
const FILTER_PILLS: FilterCat[] = ['All', 'Site', 'Theme'];

function extractDomain(url: string): string {
  try {
    const cleaned = url.replace(/^https?:\/\//i, '').replace(/^www\./i, '');
    return cleaned.split('/')[0] || url;
  } catch {
    return url;
  }
}

function parseHexColors(raw: string): string[] {
  return raw
    .split(',')
    .map((c) => c.trim())
    .filter((c) => /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(c));
}

export default function CollectionDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();

  const {
    collections,
    isHydrated,
    hydrate,
    addResource,
    updateResource,
    deleteResource,
    toggleFavorite,
  } = useCollectionsStore();

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const collection = useMemo(
    () => collections.find((c) => c.id === id) ?? null,
    [collections, id]
  );

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<FilterCat>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Add / Edit Site or Theme Modal
  const [resModalOpen, setResModalOpen] = useState(false);
  const [editingRes, setEditingRes] = useState<CollectionResource | null>(null);
  const [resCategory, setResCategory] = useState<CollectionCategory>('Site');
  const [resTitle, setResTitle] = useState('');
  const [resValue, setResValue] = useState('');
  const [resNotes, setResNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    if (!collection) return [];
    const q = search.trim().toLowerCase();
    return collection.resources.filter((item) => {
      const catMatch = activeCategory === 'All' || item.category === activeCategory;
      const queryMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [activeCategory, collection, search]);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(drawer)/(tabs)/collections');
    }
  };

  const openAddResource = () => {
    setEditingRes(null);
    setResCategory('Site');
    setResTitle('');
    setResValue('');
    setResNotes('');
    setFormError(null);
    setResModalOpen(true);
  };

  const openEditResource = (item: CollectionResource) => {
    setEditingRes(item);
    setResCategory(item.category === 'Theme' ? 'Theme' : 'Site');
    setResTitle(item.title);
    setResValue(item.url);
    setResNotes(item.description);
    setFormError(null);
    setResModalOpen(true);
  };

  const handleCopy = async (key: string, value: string) => {
    await Clipboard.setStringAsync(value);
    setCopiedId(key);
    setTimeout(() => {
      setCopiedId((curr) => (curr === key ? null : curr));
    }, 1500);
  };

  const handleSaveResource = () => {
    if (!collection) return;
    if (!resTitle.trim()) {
      setFormError('Title is required.');
      return;
    }
    if (!resValue.trim()) {
      setFormError(
        resCategory === 'Site'
          ? 'Site address (URL) is required.'
          : 'Enter theme colors (e.g., #FAF9F6, #BDE5FC) or a theme name.'
      );
      return;
    }
    if (resCategory === 'Site' && !isValidUrl(resValue)) {
      setFormError('Please enter a valid site address (e.g., https://...).');
      return;
    }

    configureSmoothLayout();
    const payload = {
      title: resTitle,
      url: resValue,
      description: resNotes,
      category: resCategory,
      tags: [],
    };

    if (editingRes) {
      updateResource(collection.id, editingRes.id, payload);
    } else {
      addResource(collection.id, payload);
    }
    setResModalOpen(false);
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

  if (!collection) {
    return (
      <View style={styles.root}>
        <DotGridBackground />
        <View style={styles.centerFallback}>
          <Text style={styles.title}>Collection not found</Text>
          <Pressable onPress={handleBack} style={styles.fallbackBtn}>
            <Text style={styles.fallbackBtnText}>Back to Collections</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const palette =
    COLLECTION_THEME_STYLES[collection.theme] ?? COLLECTION_THEME_STYLES.sky;

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <DotGridBackground />

      <ScrollView
        showsVerticalScrollIndicator={false}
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

            <View style={styles.headerTitleCol}>
              <Text style={styles.title} numberOfLines={1}>
                {collection.title}
              </Text>
              {Boolean(collection.description) && (
                <Text style={styles.subtitle} numberOfLines={1}>
                  {collection.description}
                </Text>
              )}
            </View>
          </View>

          <Pressable
            onPress={openAddResource}
            style={({ pressed }) => [styles.addBlueBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Add site or theme">
            <Ionicons name="add" size={20} color="#0F172A" />
          </Pressable>
        </View>

        {/* Search */}
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color="#64748B" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search saved sites or themes..."
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </Pressable>
          )}
        </View>

        {/* Filter Pills: All | Site | Theme */}
        <View style={styles.filterRow}>
          {FILTER_PILLS.map((cat) => {
            const active = activeCategory === cat;
            const label = cat === 'All' ? 'All' : cat === 'Site' ? 'Sites' : 'Themes';
            return (
              <Pressable
                key={cat}
                onPress={() => {
                  configureSmoothLayout();
                  setActiveCategory(cat);
                }}
                style={[styles.filterPill, active && styles.filterPillActive]}>
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Compact Scannable List (20-60+ items friendly) */}
        {filteredItems.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>
              {collection.resources.length === 0
                ? 'Nothing saved yet'
                : 'No matching items'}
            </Text>
            <Text style={styles.emptySub}>
              {collection.resources.length === 0
                ? 'Tap + to save a site address or color theme.'
                : 'Try another search term or filter.'}
            </Text>
            <Pressable
              onPress={() => {
                if (collection.resources.length === 0) {
                  openAddResource();
                } else {
                  setSearch('');
                  setActiveCategory('All');
                }
              }}
              style={styles.emptyBtn}>
              <Text style={styles.emptyBtnText}>
                {collection.resources.length === 0 ? 'Add site or theme' : 'Clear filters'}
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.cardsList}>
            {filteredItems.map((item) => {
              const isTheme = item.category === 'Theme';
              const hexList = isTheme ? parseHexColors(item.url) : [];

              return (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    if (isTheme) {
                      void handleCopy(item.id, item.url);
                    } else {
                      void openExternalUrl(item.url).then((ok) => {
                        if (!ok) Alert.alert('Invalid URL', `Could not open ${item.url}`);
                      });
                    }
                  }}
                  onLongPress={() => {
                    Alert.alert(item.title, 'Choose an action', [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Edit', onPress: () => openEditResource(item) },
                      {
                        text: 'Delete',
                        style: 'destructive',
                        onPress: () => {
                          configureSmoothLayout();
                          deleteResource(collection.id, item.id);
                        },
                      },
                    ]);
                  }}
                  style={({ pressed }) => [
                    styles.compactCard,
                    { borderLeftColor: palette.border },
                    pressed && styles.pressed,
                  ]}>
                  <View style={styles.compactRow}>
                    {/* Left Visual Identity Badge */}
                    <View
                      style={[
                        styles.compactIconBox,
                        { backgroundColor: palette.bg, borderColor: palette.border },
                      ]}>
                      <Ionicons
                        name={isTheme ? 'color-palette-outline' : 'globe-outline'}
                        size={17}
                        color={palette.iconColor}
                      />
                    </View>

                    {/* Middle Title + Domain / Color Swatches */}
                    <View style={styles.compactInfo}>
                      <Text style={styles.compactTitle} numberOfLines={1}>
                        {item.title}
                      </Text>

                      {isTheme && hexList.length > 0 ? (
                        <View style={styles.miniSwatchesRow}>
                          {hexList.slice(0, 5).map((hex, idx) => (
                            <View
                              key={`${item.id}-${idx}`}
                              style={[styles.miniSwatchDot, { backgroundColor: hex }]}
                            />
                          ))}
                          <Text style={styles.compactMeta} numberOfLines={1}>
                            {copiedId === item.id ? 'Copied!' : `${hexList.length} colors`}
                          </Text>
                        </View>
                      ) : (
                        <Text style={styles.compactUrl} numberOfLines={1}>
                          {extractDomain(item.url)}
                        </Text>
                      )}
                    </View>

                    {/* Right Quick Actions */}
                    <View style={styles.compactActions}>
                      <Pressable
                        onPress={() => toggleFavorite(collection.id, item.id)}
                        hitSlop={6}
                        style={styles.compactIconBtn}>
                        <Ionicons
                          name={item.favorite ? 'heart' : 'heart-outline'}
                          size={16}
                          color={item.favorite ? '#E11D48' : '#94A3B8'}
                        />
                      </Pressable>

                      <Pressable
                        onPress={() => void handleCopy(item.id, item.url)}
                        hitSlop={6}
                        style={styles.compactIconBtn}>
                        <Ionicons
                          name={copiedId === item.id ? 'checkmark' : 'copy-outline'}
                          size={15}
                          color={copiedId === item.id ? '#059669' : '#475569'}
                        />
                      </Pressable>

                      <Pressable
                        onPress={() => openEditResource(item)}
                        hitSlop={6}
                        style={styles.compactIconBtn}>
                        <Ionicons name="ellipsis-vertical" size={15} color="#64748B" />
                      </Pressable>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Add / Edit Site or Theme Modal */}
      <Modal
        visible={resModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setResModalOpen(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable
            style={styles.backdropTouch}
            onPress={() => setResModalOpen(false)}
          />
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.sheetAnchor}>
            <View
              style={[
                styles.sheet,
                { paddingBottom: Math.max(insets.bottom, 16) + 8 },
              ]}>
              <View style={styles.handle} />
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingRes ? 'Edit Item' : 'Save Site or Theme'}
                </Text>
                <Pressable onPress={() => setResModalOpen(false)} style={styles.closeBtn}>
                  <Ionicons name="close" size={18} color="#475569" />
                </Pressable>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.formStack}>
                {formError && <Text style={styles.errorText}>{formError}</Text>}

                <View style={styles.typeToggleRow}>
                  {COLLECTION_CATEGORIES.map((cat) => {
                    const active = resCategory === cat;
                    return (
                      <Pressable
                        key={cat}
                        onPress={() => setResCategory(cat)}
                        style={[styles.typePill, active && styles.typePillActive]}>
                        <Text style={[styles.typePillText, active && styles.typePillTextActive]}>
                          {cat === 'Site' ? 'Site Address' : 'Theme'}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Title *</Text>
                  <TextInput
                    value={resTitle}
                    onChangeText={setResTitle}
                    placeholder={
                      resCategory === 'Site' ? 'e.g., Linear' : 'e.g., Pastel Paper Theme'
                    }
                    placeholderTextColor="#94A3B8"
                    style={styles.inputBox}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>
                    {resCategory === 'Site' ? 'Site Address (URL) *' : 'Theme Colors / Name *'}
                  </Text>
                  <TextInput
                    value={resValue}
                    onChangeText={setResValue}
                    placeholder={
                      resCategory === 'Site'
                        ? 'https://linear.app'
                        : '#FAF9F6, #BDE5FC, #9FF0C4'
                    }
                    placeholderTextColor="#94A3B8"
                    autoCapitalize={resCategory === 'Site' ? 'none' : 'characters'}
                    keyboardType={resCategory === 'Site' ? 'url' : 'default'}
                    style={styles.inputBox}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Notes (optional)</Text>
                  <TextInput
                    value={resNotes}
                    onChangeText={setResNotes}
                    placeholder="Optional note..."
                    placeholderTextColor="#94A3B8"
                    multiline
                    numberOfLines={2}
                    textAlignVertical="top"
                    style={[styles.inputBox, { minHeight: 56 }]}
                  />
                </View>

                <Pressable onPress={handleSaveResource} style={styles.saveBtn}>
                  <Text style={styles.saveBtnText}>
                    {editingRes ? 'Save Changes' : 'Save'}
                  </Text>
                </Pressable>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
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
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  headerTitleCol: { flex: 1 },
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
  addBlueBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#BAE6FD',
    borderWidth: 1,
    borderColor: '#93D5FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 25, fontFamily: DISPLAY_FONT, color: '#111827' },
  subtitle: { fontSize: 12, color: '#64748B', marginTop: 1 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    height: 44,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#0F172A' },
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
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: { fontSize: 19, fontFamily: DISPLAY_FONT, color: '#111827' },
  emptySub: { fontSize: 13, fontFamily: UI_FONT, color: '#64748B', textAlign: 'center' },
  emptyBtn: {
    marginTop: 6,
    backgroundColor: '#BAE6FD',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  emptyBtnText: { fontSize: 13, fontFamily: UI_FONT_SEMIBOLD, color: '#0C4A6E' },
  cardsList: { gap: 9 },
  compactCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderLeftWidth: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  compactIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactInfo: { flex: 1, gap: 2 },
  compactTitle: { fontSize: 14, fontFamily: UI_FONT_SEMIBOLD, color: '#111827' },
  compactUrl: { fontSize: 12, fontFamily: MONO_FONT, color: '#0284C7' },
  compactMeta: { fontSize: 11.5, color: '#64748B', marginLeft: 2 },
  miniSwatchesRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  miniSwatchDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.12)',
  },
  compactActions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  compactIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.75 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.25)',
    justifyContent: 'flex-end',
  },
  backdropTouch: { flex: 1 },
  sheetAnchor: { width: '100%' },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 10,
    maxHeight: '88%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalTitle: { fontSize: 24, fontFamily: DISPLAY_FONT, color: '#111827' },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formStack: { gap: 12, paddingBottom: 8 },
  typeToggleRow: { flexDirection: 'row', gap: 8 },
  typePill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  typePillActive: { backgroundColor: '#BAE6FD', borderColor: '#93D5FA' },
  typePillText: { fontSize: 13, fontWeight: '600', color: '#475569' },
  typePillTextActive: { color: '#0C4A6E' },
  fieldGroup: { gap: 5 },
  fieldLabel: { fontSize: 12, fontFamily: UI_FONT_SEMIBOLD, color: '#475569' },
  inputBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    fontFamily: UI_FONT,
    color: '#0F172A',
  },
  errorText: { fontSize: 12, color: '#DC2626' },
  saveBtn: {
    marginTop: 4,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#BAE6FD',
    borderWidth: 1,
    borderColor: '#7DD3FC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: { fontSize: 15, fontFamily: UI_FONT_SEMIBOLD, color: '#0C4A6E' },
});
