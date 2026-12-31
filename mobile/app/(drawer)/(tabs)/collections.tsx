import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Href, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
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
import { DISPLAY_FONT, UI_FONT, UI_FONT_SEMIBOLD } from '@/constants/fonts';
import { configureSmoothLayout } from '@/constants/theme';
import {
  COLLECTION_THEME_STYLES,
  CollectionBoard,
  CollectionTheme,
  useCollectionsStore,
} from '@/store/collectionsStore';

const THEMES: { key: CollectionTheme; color: string }[] = [
  { key: 'pink', color: '#FFD8DF' },
  { key: 'lavender', color: '#E5DBFE' },
  { key: 'sky', color: '#C4E7FD' },
  { key: 'mint', color: '#B2F3CE' },
  { key: 'yellow', color: '#FCE89D' },
];

export default function CollectionsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const {
    collections,
    isHydrated,
    isLoading,
    hydrate,
    createCollection,
    updateCollection,
    deleteCollection,
  } = useCollectionsStore();

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  // Create/Edit collection modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBoard, setEditingBoard] = useState<CollectionBoard | null>(null);
  const [titleDraft, setTitleDraft] = useState('');
  const [descDraft, setDescDraft] = useState('');
  const [themeDraft, setThemeDraft] = useState<CollectionTheme>('sky');
  const [bgImageDraft, setBgImageDraft] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Manage Collections modal + typed "delete" confirmation
  const [manageOpen, setManageOpen] = useState(false);
  const [confirmDeleteBoard, setConfirmDeleteBoard] = useState<CollectionBoard | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const filteredCollections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return collections;
    return collections.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
    );
  }, [collections, query]);

  const gridRows = useMemo(() => {
    const items: (CollectionBoard | { id: '__add__'; isAdd: true })[] = [
      ...filteredCollections,
      { id: '__add__', isAdd: true },
    ];
    const rows: (typeof items)[] = [];
    for (let i = 0; i < items.length; i += 2) {
      rows.push(items.slice(i, i + 2));
    }
    return rows;
  }, [filteredCollections]);

  const openCreateModal = () => {
    setEditingBoard(null);
    setTitleDraft('');
    setDescDraft('');
    setThemeDraft('sky');
    setBgImageDraft('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (board: CollectionBoard) => {
    setEditingBoard(board);
    setTitleDraft(board.title);
    setDescDraft(board.description);
    setThemeDraft(board.theme);
    setBgImageDraft(board.backgroundImage ?? '');
    setFormError(null);
    setModalOpen(true);
  };

  const handlePickBackgroundImage = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Allow photo library access to pick a background image.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        setBgImageDraft(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Image picker unavailable', 'You can paste an image URL instead.');
    }
  };

  const handleSaveCollection = () => {
    if (!titleDraft.trim()) {
      setFormError('Collection name is required.');
      return;
    }
    configureSmoothLayout();
    if (editingBoard) {
      updateCollection(editingBoard.id, {
        title: titleDraft,
        description: descDraft,
        theme: themeDraft,
        backgroundImage: bgImageDraft,
      });
    } else {
      createCollection({
        title: titleDraft,
        description: descDraft,
        theme: themeDraft,
        backgroundImage: bgImageDraft,
      });
    }
    setModalOpen(false);
  };

  const startDeleteFlow = (board: CollectionBoard) => {
    setConfirmDeleteBoard(board);
    setDeleteConfirmText('');
    setManageOpen(true);
  };

  const handleConfirmTypedDelete = () => {
    if (!confirmDeleteBoard) return;
    if (deleteConfirmText.trim().toLowerCase() !== 'delete') return;
    configureSmoothLayout();
    deleteCollection(confirmDeleteBoard.id);
    setConfirmDeleteBoard(null);
    setDeleteConfirmText('');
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
            paddingTop: Math.max(insets.top, 12) + 8,
            paddingBottom: Math.max(insets.bottom, 16) + 92,
          },
        ]}>
        <View style={styles.pageStack}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.headerTitleCol}>
              <Text style={styles.title}>Your Collections</Text>
              <Text style={styles.subtitle}>
                {collections.length} {collections.length === 1 ? 'collection' : 'collections'}
              </Text>
            </View>

            <View style={styles.headerActions}>
              <Pressable
                onPress={() => {
                  configureSmoothLayout();
                  setSearchOpen((v) => !v);
                }}
                style={({ pressed }) => [styles.searchBtn, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel="Search collections">
                <Ionicons name="search-outline" size={18} color="#1E293B" />
              </Pressable>
              <Pressable
                onPress={openCreateModal}
                style={({ pressed }) => [styles.newBtn, pressed && styles.pressed]}>
                <View style={styles.newBtnInner}>
                  <Ionicons name="add" size={17} color="#0F172A" />
                  <Text style={styles.newBtnText}>New</Text>
                </View>
              </Pressable>
            </View>
          </View>

          {searchOpen && (
            <View style={styles.searchBar}>
              <Ionicons name="search-outline" size={16} color="#64748B" />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search collections..."
                placeholderTextColor="#94A3B8"
                style={styles.searchInput}
                autoFocus
              />
              {query.length > 0 && (
                <Pressable onPress={() => setQuery('')} hitSlop={8}>
                  <Ionicons name="close-circle" size={18} color="#94A3B8" />
                </Pressable>
              )}
            </View>
          )}

          {!isHydrated || isLoading ? (
            <View style={styles.loadingState}>
              <ActivityIndicator size="small" color="#0C4A6E" />
            </View>
          ) : filteredCollections.length === 0 && query.trim().length > 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No matching collections</Text>
              <Text style={styles.emptySub}>Try a different search term.</Text>
              <Pressable onPress={() => setQuery('')} style={styles.emptyBtn}>
                <Text style={styles.emptyBtnText}>Clear search</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.grid}>
              {gridRows.map((row, rowIndex) => (
                <View key={rowIndex} style={styles.gridRow}>
                  {row.map((entry) => {
                  if ('isAdd' in entry) {
                    return (
                      <View key={entry.id} style={styles.gridCell}>
                        <View style={styles.addCard}>
                          <Pressable
                            onPress={openCreateModal}
                            style={styles.addCardPressable}>
                            <View style={styles.addCircle}>
                              <Ionicons name="add" size={22} color="#1E293B" />
                            </View>
                            <Text style={styles.addCardText}>Add collection</Text>
                          </Pressable>
                        </View>
                      </View>
                    );
                  }

                  const palette =
                    COLLECTION_THEME_STYLES[entry.theme] ?? COLLECTION_THEME_STYLES.sky;

                  return (
                    <View
                      key={entry.id}
                      style={[
                        styles.gridCell,
                        styles.cardShell,
                        { backgroundColor: palette.bg, borderColor: palette.border },
                      ]}>
                      {Boolean(entry.backgroundImage) && (
                        <>
                          <Image
                            source={{ uri: entry.backgroundImage }}
                            style={styles.cardBgImage}
                            resizeMode="cover"
                          />
                          <View style={styles.cardScrim} />
                        </>
                      )}
                      <Pressable
                        onPress={() => router.push(`/collection/${entry.id}` as Href)}
                        onLongPress={() => openEditModal(entry)}
                        style={styles.fillPressable}>
                        <View style={styles.cardInner}>
                          <View style={styles.cardTopRow}>
                            <View />
                            <Pressable
                              onPress={(e) => {
                                e.stopPropagation();
                                openEditModal(entry);
                              }}
                              hitSlop={8}
                              style={styles.smallActionBtn}
                              accessibilityLabel={`Edit ${entry.title}`}>
                              <Ionicons name="ellipsis-horizontal" size={16} color="#475569" />
                            </Pressable>
                          </View>

                          <View style={styles.cardBottom}>
                            <Text
                              style={[
                                styles.cardTitle,
                                Boolean(entry.backgroundImage) && styles.cardTitleOnImage,
                              ]}
                              numberOfLines={2}>
                              {entry.title}
                            </Text>
                          </View>
                        </View>
                      </Pressable>
                    </View>
                  );
                  })}
                  {row.length === 1 && <View style={styles.gridCell} />}
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Floating Manage Icon Button (Bottom Right above Navbar) */}
      <View
        style={[
          styles.floatingManageWrap,
          { bottom: Math.max(insets.bottom, 12) + 82 },
        ]}>
        <Pressable
          onPress={() => {
            setConfirmDeleteBoard(null);
            setDeleteConfirmText('');
            setManageOpen(true);
          }}
          style={styles.floatingManageBtn}
          accessibilityRole="button"
          accessibilityLabel="Manage collections">
          <Ionicons name="settings-outline" size={20} color="#0C4A6E" />
        </Pressable>
      </View>

      {/* Create / Edit Collection Modal */}
      <Modal
        visible={modalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setModalOpen(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable style={styles.backdropTouch} onPress={() => setModalOpen(false)} />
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
                  {editingBoard ? 'Edit Collection' : 'New Collection'}
                </Text>
                <Pressable onPress={() => setModalOpen(false)} style={styles.closeBtn}>
                  <Ionicons name="close" size={18} color="#475569" />
                </Pressable>
              </View>

              <View style={styles.formStack}>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Collection Name *</Text>
                  <TextInput
                    value={titleDraft}
                    onChangeText={(v) => {
                      setTitleDraft(v);
                      if (formError) setFormError(null);
                    }}
                    placeholder="e.g., AI Tools & Agents"
                    placeholderTextColor="#94A3B8"
                    style={[styles.inputBox, formError && styles.inputError]}
                  />
                  {formError && <Text style={styles.errorText}>{formError}</Text>}
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Description</Text>
                  <TextInput
                    value={descDraft}
                    onChangeText={setDescDraft}
                    placeholder="What resources belong here?"
                    placeholderTextColor="#94A3B8"
                    multiline
                    numberOfLines={2}
                    textAlignVertical="top"
                    style={[styles.inputBox, { minHeight: 60 }]}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Pastel Color</Text>
                  <View style={styles.themeRow}>
                    {THEMES.map((t) => (
                      <Pressable
                        key={t.key}
                        onPress={() => setThemeDraft(t.key)}
                        style={[
                          styles.themeDot,
                          { backgroundColor: t.color },
                          themeDraft === t.key && styles.themeDotActive,
                        ]}
                      />
                    ))}
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Background Image (optional)</Text>
                  <View style={styles.bgPickerRow}>
                    <Pressable
                      onPress={() => void handlePickBackgroundImage()}
                      style={styles.pickImgBtn}>
                      <View style={styles.pickImgInner}>
                        <Ionicons name="image-outline" size={16} color="#0C4A6E" />
                        <Text style={styles.pickImgText}>Choose Image</Text>
                      </View>
                    </Pressable>

                    {Boolean(bgImageDraft) && (
                      <Pressable
                        onPress={() => setBgImageDraft('')}
                        style={styles.clearImgBtn}>
                        <Text style={styles.clearImgText}>Remove</Text>
                      </Pressable>
                    )}
                  </View>

                  <TextInput
                    value={bgImageDraft}
                    onChangeText={setBgImageDraft}
                    placeholder="Or paste image URL (https://...)"
                    placeholderTextColor="#94A3B8"
                    autoCapitalize="none"
                    style={styles.inputBox}
                  />

                  {Boolean(bgImageDraft) && (
                    <Image
                      source={{ uri: bgImageDraft }}
                      style={styles.bgPreviewThumb}
                      resizeMode="cover"
                    />
                  )}
                </View>

                <Pressable onPress={handleSaveCollection} style={styles.saveBtn}>
                  <Text style={styles.saveBtnText}>
                    {editingBoard ? 'Save Changes' : 'Create Collection'}
                  </Text>
                </Pressable>

                {editingBoard && (
                  <Pressable
                    onPress={() => {
                      const target = editingBoard;
                      setModalOpen(false);
                      startDeleteFlow(target);
                    }}
                    style={styles.deleteBtn}>
                    <Text style={styles.deleteBtnText}>Delete Collection</Text>
                  </Pressable>
                )}
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* Manage Collections Modal */}
      <Modal
        visible={manageOpen}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setManageOpen(false);
          setConfirmDeleteBoard(null);
          setDeleteConfirmText('');
        }}>
        <View style={styles.modalBackdrop}>
          <Pressable
            style={styles.backdropTouch}
            onPress={() => {
              setManageOpen(false);
              setConfirmDeleteBoard(null);
              setDeleteConfirmText('');
            }}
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
                <Text style={styles.modalTitle}>Manage Collections</Text>
                <Pressable
                  onPress={() => {
                    setManageOpen(false);
                    setConfirmDeleteBoard(null);
                    setDeleteConfirmText('');
                  }}
                  style={styles.closeBtn}>
                  <Ionicons name="close" size={18} color="#475569" />
                </Pressable>
              </View>

              {confirmDeleteBoard ? (
                <View style={styles.deleteConfirmBox}>
                  <Text style={styles.deleteConfirmTitle}>
                    Delete &ldquo;{confirmDeleteBoard.title}&rdquo;?
                  </Text>
                  <Text style={styles.deleteConfirmSub}>
                    Type <Text style={styles.deleteWord}>delete</Text> below to permanently
                    remove this collection and its saved items.
                  </Text>
                  <TextInput
                    value={deleteConfirmText}
                    onChangeText={setDeleteConfirmText}
                    placeholder='Type "delete" to confirm'
                    placeholderTextColor="#94A3B8"
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={styles.inputBox}
                    autoFocus
                  />
                  <View style={styles.confirmActionsRow}>
                    <Pressable
                      onPress={() => {
                        setConfirmDeleteBoard(null);
                        setDeleteConfirmText('');
                      }}
                      style={styles.cancelConfirmBtn}>
                      <Text style={styles.cancelConfirmText}>Cancel</Text>
                    </Pressable>
                    <Pressable
                      onPress={handleConfirmTypedDelete}
                      disabled={deleteConfirmText.trim().toLowerCase() !== 'delete'}
                      style={[
                        styles.confirmDeleteBtn,
                        deleteConfirmText.trim().toLowerCase() !== 'delete' &&
                        styles.confirmDeleteDisabled,
                      ]}>
                      <Text style={styles.confirmDeleteText}>Confirm Delete</Text>
                    </Pressable>
                  </View>
                </View>
              ) : (
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  style={styles.manageListScroll}
                  contentContainerStyle={styles.manageListContent}>
                  {collections.length === 0 ? (
                    <Text style={styles.emptyManageText}>No collections to manage.</Text>
                  ) : (
                    collections.map((board) => {
                      const palette =
                        COLLECTION_THEME_STYLES[board.theme] ?? COLLECTION_THEME_STYLES.sky;
                      return (
                        <View key={board.id} style={styles.manageRow}>
                          <View
                            style={[
                              styles.manageDot,
                              { backgroundColor: palette.bg, borderColor: palette.border },
                            ]}
                          />
                          <Text style={styles.manageRowTitle} numberOfLines={1}>
                            {board.title}
                          </Text>
                          <Pressable
                            onPress={() => {
                              setManageOpen(false);
                              openEditModal(board);
                            }}
                            style={styles.manageEditBtn}>
                            <Text style={styles.manageEditText}>Edit</Text>
                          </Pressable>
                          <Pressable
                            onPress={() => {
                              setConfirmDeleteBoard(board);
                              setDeleteConfirmText('');
                            }}
                            style={styles.manageDeleteBtn}>
                            <Text style={styles.manageDeleteText}>Delete</Text>
                          </Pressable>
                        </View>
                      );
                    })
                  )}
                </ScrollView>
              )}
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAF9F6' },
  scrollContent: { paddingHorizontal: 20 },
  pageStack: { gap: 16 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  headerTitleCol: { flex: 1 },
  title: { fontSize: 29, fontFamily: DISPLAY_FONT, color: '#111827' },
  subtitle: { marginTop: 2, fontSize: 13, fontFamily: UI_FONT, color: '#64748B' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  newBtn: {
    backgroundColor: '#BAE6FD',
    borderWidth: 1,
    borderColor: '#93D5FA',
    borderRadius: 999,
    paddingHorizontal: 14,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newBtnInner: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  newBtnText: { fontSize: 13, fontFamily: UI_FONT_SEMIBOLD, color: '#0F172A' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#0F172A' },
  loadingState: { paddingVertical: 40, alignItems: 'center' },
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
  emptySub: { fontSize: 13, fontFamily: UI_FONT, color: '#64748B' },
  emptyBtn: {
    marginTop: 6,
    backgroundColor: '#BAE6FD',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  emptyBtnText: { fontSize: 13, fontFamily: UI_FONT_SEMIBOLD, color: '#0C4A6E' },
  grid: { gap: 12 },
  gridRow: { flexDirection: 'row', gap: 12 },
  gridCell: { flex: 1 },
  cardShell: {
    height: 162,
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  fillPressable: { flex: 1 },
  cardInner: { flex: 1, padding: 16, justifyContent: 'space-between' },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: { fontSize: 17, fontWeight: '800', letterSpacing: -0.5 },
  cardTopActions: { flexDirection: 'row', gap: 4 },
  smallActionBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBottom: { gap: 2 },
  cardTitle: { fontSize: 19, lineHeight: 23, fontFamily: DISPLAY_FONT, color: '#111827' },
  cardTitleOnImage: {
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  cardBgImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  cardScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.36)',
  },
  bgPickerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pickImgBtn: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#E0F2FE',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickImgInner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pickImgText: { fontSize: 13, fontFamily: UI_FONT_SEMIBOLD, color: '#0C4A6E' },
  clearImgBtn: {
    height: 38,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearImgText: { fontSize: 12.5, fontFamily: UI_FONT_SEMIBOLD, color: '#DC2626' },
  bgPreviewThumb: {
    width: '100%',
    height: 84,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  addCard: {
    height: 162,
    borderRadius: 24,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    backgroundColor: 'rgba(255,255,255,0.65)',
    overflow: 'hidden',
  },
  addCardPressable: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 16,
  },
  addCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addCardText: { fontSize: 14, fontWeight: '500', color: '#334155' },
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
    marginBottom: 14,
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
  fieldGroup: { gap: 6 },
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
  inputError: { borderColor: '#EF4444' },
  errorText: { fontSize: 12, color: '#DC2626' },
  themeRow: { flexDirection: 'row', gap: 12 },
  themeDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(15,23,42,0.1)',
  },
  themeDotActive: { borderWidth: 2.5, borderColor: '#0F172A' },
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
  deleteBtn: {
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: '#FFF1F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtnText: { fontSize: 14, fontFamily: UI_FONT_SEMIBOLD, color: '#DC2626' },
  floatingManageWrap: {
    position: 'absolute',
    right: 20,
    zIndex: 50,
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8,
    overflow: 'hidden',
  },
  floatingManageBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  manageListScroll: { maxHeight: 340 },
  manageListContent: { gap: 10, paddingBottom: 8 },
  emptyManageText: {
    textAlign: 'center',
    paddingVertical: 20,
    fontSize: 13.5,
    color: '#64748B',
  },
  manageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  manageDot: { width: 16, height: 16, borderRadius: 8, borderWidth: 1 },
  manageRowTitle: { flex: 1, fontSize: 14, fontFamily: UI_FONT_SEMIBOLD, color: '#111827' },
  manageEditBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#E0F2FE',
  },
  manageEditText: { fontSize: 12, fontFamily: UI_FONT_SEMIBOLD, color: '#0C4A6E' },
  manageDeleteBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  manageDeleteText: { fontSize: 12, fontFamily: UI_FONT_SEMIBOLD, color: '#DC2626' },
  deleteConfirmBox: { gap: 12, paddingBottom: 8 },
  deleteConfirmTitle: { fontSize: 17, fontFamily: UI_FONT_SEMIBOLD, color: '#111827' },
  deleteConfirmSub: { fontSize: 13, lineHeight: 19, color: '#475569' },
  deleteWord: { fontWeight: '700', color: '#DC2626' },
  confirmActionsRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  cancelConfirmBtn: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelConfirmText: { fontSize: 14, fontFamily: UI_FONT_SEMIBOLD, color: '#334155' },
  confirmDeleteBtn: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmDeleteDisabled: { opacity: 0.4 },
  confirmDeleteText: { fontSize: 14, fontFamily: UI_FONT_SEMIBOLD, color: '#FFFFFF' },
});
