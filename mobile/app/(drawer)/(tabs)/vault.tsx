import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useNavigation } from 'expo-router';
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
  MONO_FONT_MEDIUM,
  UI_FONT,
  UI_FONT_SEMIBOLD,
} from '@/constants/fonts';
import { configureSmoothLayout } from '@/constants/theme';
import { useVaultStore } from '@/store/vaultStore';

type VaultTab = 'Tokens' | 'Shortcuts' | 'Palettes';

export default function VaultScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  const {
    tokens,
    shortcuts,
    palettes,
    isHydrated,
    isLoading,
    hydrate,
    addToken,
    deleteToken,
    addShortcut,
    deleteShortcut,
    addPalette,
    deletePalette,
  } = useVaultStore();

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const [activeTab, setActiveTab] = useState<VaultTab>('Tokens');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Add Modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [tokenTitle, setTokenTitle] = useState('');
  const [tokenBadge, setTokenBadge] = useState('');
  const [tokenProject, setTokenProject] = useState('');
  const [tokenContent, setTokenContent] = useState('');

  const [scTitle, setScTitle] = useState('');
  const [scKeys, setScKeys] = useState('');
  const [scApp, setScApp] = useState('');
  const [scDesc, setScDesc] = useState('');

  const [palName, setPalName] = useState('');
  const [palColors, setPalColors] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const q = query.trim().toLowerCase();

  const filteredTokens = useMemo(() => {
    if (!q) return tokens;
    return tokens.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.project.toLowerCase().includes(q) ||
        s.badge.toLowerCase().includes(q) ||
        s.content.toLowerCase().includes(q)
    );
  }, [q, tokens]);

  const filteredShortcuts = useMemo(() => {
    if (!q) return shortcuts;
    return shortcuts.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.app.toLowerCase().includes(q) ||
        s.keys.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
    );
  }, [q, shortcuts]);

  const filteredPalettes = useMemo(() => {
    if (!q) return palettes;
    return palettes.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.colors.some((c) => c.toLowerCase().includes(q))
    );
  }, [palettes, q]);

  const handleCopy = async (id: string, value: string) => {
    await Clipboard.setStringAsync(value);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((curr) => (curr === id ? null : curr));
    }, 1500);
  };

  const openAddModal = () => {
    setFormError(null);
    setTokenTitle('');
    setTokenBadge('');
    setTokenProject('');
    setTokenContent('');
    setScTitle('');
    setScKeys('');
    setScApp('');
    setScDesc('');
    setPalName('');
    setPalColors('#FAF9F6, #BDE5FC, #9FF0C4');
    setAddModalOpen(true);
  };

  const handleSaveEntry = () => {
    if (activeTab === 'Tokens') {
      if (!tokenTitle.trim() || !tokenContent.trim()) {
        setFormError('Token filename/name and value are required.');
        return;
      }
      configureSmoothLayout();
      addToken({
        title: tokenTitle,
        badge: tokenBadge,
        project: tokenProject,
        content: tokenContent,
      });
    } else if (activeTab === 'Shortcuts') {
      if (!scTitle.trim() || !scKeys.trim()) {
        setFormError('Shortcut name and key combination are required.');
        return;
      }
      configureSmoothLayout();
      addShortcut({
        title: scTitle,
        keys: scKeys,
        description: scDesc,
        app: scApp,
      });
    } else {
      const parsedColors = palColors
        .split(',')
        .map((c) => c.trim())
        .filter((c) => /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(c));
      if (!palName.trim() || parsedColors.length === 0) {
        setFormError('Palette name and at least one valid HEX color (#RRGGBB) are required.');
        return;
      }
      configureSmoothLayout();
      addPalette({ name: palName, colors: parsedColors });
    }
    setAddModalOpen(false);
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
            <View>
              <Text style={styles.title}>Design Vault</Text>
              <View style={styles.subtitleRow}>
                <Ionicons name="color-palette-outline" size={14} color="#059669" />
                <Text style={styles.subtitle}>Tokens, palettes &amp; shortcuts</Text>
              </View>
            </View>

            <View style={styles.headerActions}>
              <Pressable
                onPress={() => {
                  configureSmoothLayout();
                  setSearchOpen((v) => !v);
                }}
                style={({ pressed }) => [styles.searchBtn, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel="Search vault">
                <Ionicons name="search-outline" size={18} color="#1E293B" />
              </Pressable>
              <Pressable
                onPress={openAddModal}
                style={({ pressed }) => [styles.addBlueBtn, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={`Add ${activeTab}`}>
                <Ionicons name="add" size={20} color="#0F172A" />
              </Pressable>
              <Pressable
                onPress={() => navigation.dispatch({ type: 'OPEN_DRAWER' })}
                style={({ pressed }) => [styles.profileBtn, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel="Open profile menu">
                <Ionicons name="person-outline" size={18} color="#1E293B" />
              </Pressable>
            </View>
          </View>

          {searchOpen && (
            <View style={styles.searchBar}>
              <Ionicons name="search-outline" size={16} color="#64748B" />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search tokens, shortcuts, palettes..."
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

          {/* Segmented Control */}
          <View style={styles.segmentedBar}>
            {(['Tokens', 'Shortcuts', 'Palettes'] as VaultTab[]).map((tab) => {
              const active = activeTab === tab;
              return (
                <Pressable
                  key={tab}
                  onPress={() => {
                    configureSmoothLayout();
                    setActiveTab(tab);
                  }}
                  style={[styles.segmentBtn, active && styles.segmentBtnActive]}>
                  <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                    {tab}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {!isHydrated || isLoading ? (
            <View style={styles.loadingState}>
              <ActivityIndicator size="small" color="#0C4A6E" />
            </View>
          ) : (
            <>
              {/* Tokens View */}
              {activeTab === 'Tokens' && (
                <View style={styles.cardsList}>
                  {filteredTokens.length === 0 ? (
                    <View style={styles.emptyCard}>
                      <Text style={styles.emptyTitle}>No tokens found</Text>
                      <Pressable onPress={openAddModal} style={styles.emptyBtn}>
                        <Text style={styles.emptyBtnText}>Add token</Text>
                      </Pressable>
                    </View>
                  ) : (
                    filteredTokens.map((snippet) => {
                      const isCopied = copiedId === snippet.id;
                      return (
                        <View
                          key={snippet.id}
                          style={[
                            styles.snippetCard,
                            { backgroundColor: snippet.bg, borderColor: snippet.border },
                          ]}>
                          <View style={styles.snippetHeader}>
                            <Text style={styles.snippetTitle}>{snippet.title}</Text>
                            <View style={styles.badgeActions}>
                              <View style={styles.badgePill}>
                                <Text style={styles.badgeText}>{snippet.badge}</Text>
                              </View>
                              <Pressable
                                onPress={() => {
                                  Alert.alert('Delete token', `Remove ${snippet.title}?`, [
                                    { text: 'Cancel', style: 'cancel' },
                                    {
                                      text: 'Delete',
                                      style: 'destructive',
                                      onPress: () => {
                                        configureSmoothLayout();
                                        deleteToken(snippet.id);
                                      },
                                    },
                                  ]);
                                }}
                                hitSlop={8}>
                                <Ionicons name="trash-outline" size={16} color="#475569" />
                              </Pressable>
                            </View>
                          </View>

                          <View style={styles.codeBox}>
                            <Text style={styles.codeLine}>{snippet.content}</Text>
                          </View>

                          <View style={styles.snippetFooter}>
                            <Text style={styles.projectLabel}>{snippet.project}</Text>
                            <Pressable
                              onPress={() => void handleCopy(snippet.id, snippet.content)}
                              style={({ pressed }) => [
                                styles.copyBtn,
                                pressed && styles.pressed,
                              ]}>
                              <View style={styles.copyBtnInner}>
                                <Ionicons
                                  name={isCopied ? 'checkmark' : 'copy-outline'}
                                  size={14}
                                  color={isCopied ? '#059669' : '#0F172A'}
                                />
                                <Text style={styles.copyText}>
                                  {isCopied ? 'Copied' : 'Copy'}
                                </Text>
                              </View>
                            </Pressable>
                          </View>
                        </View>
                      );
                    })
                  )}
                </View>
              )}

              {/* Shortcuts View */}
              {activeTab === 'Shortcuts' && (
                <View style={styles.cardsList}>
                  {filteredShortcuts.length === 0 ? (
                    <View style={styles.emptyCard}>
                      <Text style={styles.emptyTitle}>No shortcuts found</Text>
                      <Pressable onPress={openAddModal} style={styles.emptyBtn}>
                        <Text style={styles.emptyBtnText}>Add shortcut</Text>
                      </Pressable>
                    </View>
                  ) : (
                    filteredShortcuts.map((sc) => (
                      <View
                        key={sc.id}
                        style={[
                          styles.shortcutCard,
                          { backgroundColor: sc.bg, borderColor: sc.border },
                        ]}>
                        <View style={styles.shortcutLeft}>
                          <Text style={styles.shortcutTitle}>{sc.title}</Text>
                          <Text style={styles.shortcutTool}>{sc.app}</Text>
                          {Boolean(sc.description) && (
                            <Text style={styles.shortcutDesc}>{sc.description}</Text>
                          )}
                        </View>
                        <View style={styles.shortcutRight}>
                          <View style={styles.kbdPill}>
                            <Text style={styles.kbdText}>{sc.keys}</Text>
                          </View>
                          <Pressable
                            onPress={() => {
                              Alert.alert('Delete shortcut', `Remove ${sc.title}?`, [
                                { text: 'Cancel', style: 'cancel' },
                                {
                                  text: 'Delete',
                                  style: 'destructive',
                                  onPress: () => {
                                    configureSmoothLayout();
                                    deleteShortcut(sc.id);
                                  },
                                },
                              ]);
                            }}
                            hitSlop={8}>
                            <Ionicons name="trash-outline" size={16} color="#475569" />
                          </Pressable>
                        </View>
                      </View>
                    ))
                  )}
                </View>
              )}

              {/* Palettes View */}
              {activeTab === 'Palettes' && (
                <View style={styles.cardsList}>
                  {filteredPalettes.length === 0 ? (
                    <View style={styles.emptyCard}>
                      <Text style={styles.emptyTitle}>No palettes found</Text>
                      <Pressable onPress={openAddModal} style={styles.emptyBtn}>
                        <Text style={styles.emptyBtnText}>Add palette</Text>
                      </Pressable>
                    </View>
                  ) : (
                    filteredPalettes.map((pal) => (
                      <View key={pal.id} style={styles.paletteCard}>
                        <View style={styles.paletteHeader}>
                          <Text style={styles.paletteName}>{pal.name}</Text>
                          <Pressable
                            onPress={() => {
                              Alert.alert('Delete palette', `Remove ${pal.name}?`, [
                                { text: 'Cancel', style: 'cancel' },
                                {
                                  text: 'Delete',
                                  style: 'destructive',
                                  onPress: () => {
                                    configureSmoothLayout();
                                    deletePalette(pal.id);
                                  },
                                },
                              ]);
                            }}
                            hitSlop={8}>
                            <Ionicons name="trash-outline" size={16} color="#94A3B8" />
                          </Pressable>
                        </View>
                        <View style={styles.swatchesRow}>
                          {pal.colors.map((hex) => {
                            const swatchKey = `${pal.id}-${hex}`;
                            return (
                              <Pressable
                                key={swatchKey}
                                onPress={() => void handleCopy(swatchKey, hex)}
                                style={styles.swatchItem}>
                                <View style={[styles.swatchBox, { backgroundColor: hex }]} />
                                <Text style={styles.swatchHex}>
                                  {copiedId === swatchKey ? 'Copied' : hex}
                                </Text>
                              </Pressable>
                            );
                          })}
                        </View>
                      </View>
                    ))
                  )}
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>

      {/* Add Vault Entry Modal */}
      <Modal
        visible={addModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setAddModalOpen(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable
            style={styles.backdropTouch}
            onPress={() => setAddModalOpen(false)}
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
                <Text style={styles.modalTitle}>Add {activeTab.slice(0, -1)}</Text>
                <Pressable onPress={() => setAddModalOpen(false)} style={styles.closeBtn}>
                  <Ionicons name="close" size={18} color="#475569" />
                </Pressable>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.formStack}>
                {formError && <Text style={styles.errorText}>{formError}</Text>}

                {activeTab === 'Tokens' && (
                  <>
                    <TextInput
                      value={tokenTitle}
                      onChangeText={setTokenTitle}
                      placeholder="Token file / name (e.g., colors.css) *"
                      placeholderTextColor="#94A3B8"
                      style={styles.inputBox}
                    />
                    <TextInput
                      value={tokenBadge}
                      onChangeText={setTokenBadge}
                      placeholder="Format badge (e.g., CSS Variables)"
                      placeholderTextColor="#94A3B8"
                      style={styles.inputBox}
                    />
                    <TextInput
                      value={tokenProject}
                      onChangeText={setTokenProject}
                      placeholder="Project (e.g., Kora Pay)"
                      placeholderTextColor="#94A3B8"
                      style={styles.inputBox}
                    />
                    <TextInput
                      value={tokenContent}
                      onChangeText={setTokenContent}
                      placeholder="Token code or values *"
                      placeholderTextColor="#94A3B8"
                      multiline
                      numberOfLines={4}
                      textAlignVertical="top"
                      style={[styles.inputBox, { minHeight: 88, fontFamily: MONO_FONT }]}
                    />
                  </>
                )}

                {activeTab === 'Shortcuts' && (
                  <>
                    <TextInput
                      value={scTitle}
                      onChangeText={setScTitle}
                      placeholder="Shortcut title (e.g., Frame Selection) *"
                      placeholderTextColor="#94A3B8"
                      style={styles.inputBox}
                    />
                    <TextInput
                      value={scKeys}
                      onChangeText={setScKeys}
                      placeholder="Keys (e.g., Cmd + Option + G) *"
                      placeholderTextColor="#94A3B8"
                      style={styles.inputBox}
                    />
                    <TextInput
                      value={scApp}
                      onChangeText={setScApp}
                      placeholder="Application (e.g., Figma, VS Code)"
                      placeholderTextColor="#94A3B8"
                      style={styles.inputBox}
                    />
                    <TextInput
                      value={scDesc}
                      onChangeText={setScDesc}
                      placeholder="Description"
                      placeholderTextColor="#94A3B8"
                      style={styles.inputBox}
                    />
                  </>
                )}

                {activeTab === 'Palettes' && (
                  <>
                    <TextInput
                      value={palName}
                      onChangeText={setPalName}
                      placeholder="Palette name *"
                      placeholderTextColor="#94A3B8"
                      style={styles.inputBox}
                    />
                    <TextInput
                      value={palColors}
                      onChangeText={setPalColors}
                      placeholder="HEX colors (comma-separated: #FAF9F6, #BDE5FC) *"
                      placeholderTextColor="#94A3B8"
                      autoCapitalize="characters"
                      style={styles.inputBox}
                    />
                  </>
                )}

                <Pressable onPress={handleSaveEntry} style={styles.saveBtn}>
                  <Text style={styles.saveBtnText}>Save to Vault</Text>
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
  scrollContent: { paddingHorizontal: 20 },
  pageStack: { gap: 16 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontSize: 30, fontFamily: DISPLAY_FONT, color: '#111827' },
  subtitleRow: { marginTop: 2, flexDirection: 'row', alignItems: 'center', gap: 6 },
  subtitle: { fontSize: 13, color: '#475569' },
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
  profileBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  segmentedBar: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: { backgroundColor: '#BAE6FD' },
  segmentText: { fontSize: 13, fontWeight: '500', color: '#475569' },
  segmentTextActive: { fontWeight: '600', color: '#0F172A' },
  loadingState: { paddingVertical: 40, alignItems: 'center' },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  emptyTitle: { fontSize: 19, fontFamily: DISPLAY_FONT, color: '#111827' },
  emptyBtn: {
    backgroundColor: '#BAE6FD',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  emptyBtnText: { fontSize: 13, fontFamily: UI_FONT_SEMIBOLD, color: '#0C4A6E' },
  cardsList: { gap: 14 },
  snippetCard: { borderRadius: 24, borderWidth: 1, padding: 16, gap: 12 },
  snippetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  snippetTitle: { fontSize: 18, fontFamily: DISPLAY_FONT, color: '#111827' },
  badgeActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badgePill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: { fontSize: 12, fontWeight: '600', color: '#0C4A6E' },
  codeBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.06)',
    padding: 14,
  },
  codeLine: { fontSize: 12, lineHeight: 19, fontFamily: MONO_FONT, color: '#0F172A' },
  snippetFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  projectLabel: { fontSize: 13, color: '#334155', fontWeight: '500' },
  copyBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyBtnInner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  copyText: { fontSize: 13, fontFamily: UI_FONT_SEMIBOLD, color: '#0F172A' },
  shortcutCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  shortcutLeft: { flex: 1, gap: 2 },
  shortcutTitle: { fontSize: 15, fontWeight: '700', color: '#111827' },
  shortcutTool: { fontSize: 12, color: '#475569', fontWeight: '600' },
  shortcutDesc: { fontSize: 12, fontFamily: UI_FONT, color: '#334155', marginTop: 2 },
  shortcutRight: { alignItems: 'flex-end', gap: 8 },
  kbdPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  kbdText: { fontSize: 12, color: '#0F172A', fontFamily: MONO_FONT_MEDIUM },
  paletteCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    gap: 12,
  },
  paletteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  paletteName: { fontSize: 15, fontWeight: '700', color: '#111827' },
  swatchesRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  swatchItem: { flex: 1, alignItems: 'center', gap: 6 },
  swatchBox: {
    width: '100%',
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  swatchHex: { fontSize: 10, color: '#64748B', fontFamily: MONO_FONT },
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
