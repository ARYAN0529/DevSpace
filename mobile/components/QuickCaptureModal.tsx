import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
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

import { CircleIconButton } from '@/components/CircleIconButton';
import { DISPLAY_FONT, UI_FONT, UI_FONT_SEMIBOLD } from '@/constants/fonts';
import { useCollectionsStore } from '@/store/collectionsStore';
import { useHomeStore } from '@/store/homeStore';
import { useProjectsStore } from '@/store/projectsStore';
import { useVaultStore } from '@/store/vaultStore';

export type CaptureType = 'Project' | 'Reference' | 'Note' | 'Task' | 'Token';

interface QuickCaptureModalProps {
  visible: boolean;
  onClose: () => void;
  initialType?: CaptureType;
}

const CAPTURE_TYPES: { type: CaptureType; icon: keyof typeof Ionicons.glyphMap }[] = [
  { type: 'Project', icon: 'folder-outline' },
  { type: 'Reference', icon: 'link-outline' },
  { type: 'Note', icon: 'document-text-outline' },
  { type: 'Task', icon: 'checkmark-circle-outline' },
  { type: 'Token', icon: 'pricetag-outline' },
];

export function QuickCaptureModal({
  visible,
  onClose,
  initialType = 'Reference',
}: QuickCaptureModalProps) {
  const insets = useSafeAreaInsets();
  const [selectedType, setSelectedType] = useState<CaptureType>(initialType);
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>('');
  const [projectName, setProjectName] = useState('');

  const addTask = useHomeStore((s) => s.addTask);
  const { projects, createProject, hydrate: hydrateProjects } = useProjectsStore();
  const { collections, addResource, hydrate: hydrateCollections } = useCollectionsStore();
  const { addToken, hydrate: hydrateVault } = useVaultStore();

  useEffect(() => {
    void hydrateProjects();
    void hydrateCollections();
    void hydrateVault();
  }, [hydrateCollections, hydrateProjects, hydrateVault]);

  const activeCollection =
    collections.find((c) => c.id === selectedCollectionId) ?? collections[0] ?? null;

  const handleModalShow = () => {
    setSelectedType(initialType);
    setUrl('');
    setTitle('');
    setNotes('');
    setSelectedCollectionId(collections[0]?.id ?? '');
    setProjectName('');
  };

  const handleSave = () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      Alert.alert('Validation', 'Please enter a title first.');
      return;
    }

    if (selectedType === 'Task') {
      addTask('mon', cleanTitle, projectName || undefined);
      Alert.alert('Saved!', `Task "${cleanTitle}" added to Home.`);
    } else if (selectedType === 'Project') {
      createProject({
        name: cleanTitle,
        description: notes.trim(),
        status: 'Active',
        tags: ['Design'],
        theme: 'sky',
      });
      Alert.alert('Saved!', `Project "${cleanTitle}" created.`);
    } else if (selectedType === 'Token') {
      addToken({
        title: cleanTitle,
        badge: 'Token',
        content: notes.trim() || url.trim() || ':root { --token: 16px; }',
        project: projectName || 'Design Vault',
      });
      Alert.alert('Saved!', `Token "${cleanTitle}" added to Design Vault.`);
    } else if (activeCollection) {
      addResource(activeCollection.id, {
        title: cleanTitle,
        url: url.trim() || notes.trim() || 'https://',
        description: notes.trim(),
        category: 'Site',
        tags: [],
      });
      Alert.alert('Saved!', `${selectedType} "${cleanTitle}" saved to ${activeCollection.title}.`);
    } else {
      Alert.alert('No collection', 'Create a collection first to save references.');
      return;
    }
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onShow={handleModalShow}
      onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={styles.backdropTouch} onPress={onClose} />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.sheetAnchor}>
          <View
            style={[
              styles.sheet,
              { paddingBottom: Math.max(insets.bottom, 16) + 8 },
            ]}>
            <View style={styles.handle} />

            {/* Header */}
            <View style={styles.headerRow}>
              <Text style={styles.title}>Quick Capture</Text>
              <CircleIconButton
                icon="close"
                size={32}
                iconColor="#475569"
                backgroundColor="#F1F5F9"
                borderColor="#F1F5F9"
                onPress={onClose}
                accessibilityLabel="Close quick capture"
              />
            </View>

            {/* Type Selector */}
            <View style={styles.typesRow}>
              {CAPTURE_TYPES.map((item) => {
                const active = selectedType === item.type;
                return (
                  <Pressable
                    key={item.type}
                    onPress={() => setSelectedType(item.type)}
                    style={styles.typeBtn}>
                    <View style={[styles.typeIconBox, active && styles.typeIconBoxActive]}>
                      <Ionicons
                        name={item.icon}
                        size={19}
                        color={active ? '#0C4A6E' : '#475569'}
                      />
                    </View>
                    <Text style={[styles.typeLabel, active && styles.typeLabelActive]}>
                      {item.type}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.formStack}>
              {/* URL */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>URL</Text>
                <View style={styles.urlInputWrap}>
                  <Ionicons name="link-outline" size={16} color="#0369A1" />
                  <TextInput
                    value={url}
                    onChangeText={setUrl}
                    placeholder="https://..."
                    placeholderTextColor="#64748B"
                    autoCapitalize="none"
                    keyboardType="url"
                    style={styles.urlInput}
                  />
                </View>
              </View>

              {/* Title */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Title</Text>
                <TextInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Enter title..."
                  placeholderTextColor="#94A3B8"
                  style={styles.inputBox}
                />
              </View>

              {/* Design Notes */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Design Notes</Text>
                <TextInput
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Write quick design notes..."
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  style={[styles.inputBox, styles.notesBox]}
                />
              </View>

              {/* Collection & Project */}
              <View style={styles.twoColRow}>
                <View style={styles.colHalf}>
                  <Text style={styles.fieldLabel}>Collection</Text>
                  <View style={[styles.selectPill, styles.collectionSelect]}>
                    <Pressable
                      onPress={() => {
                        if (collections.length === 0) return;
                        const idx = collections.findIndex((c) => c.id === activeCollection?.id);
                        const next = collections[(idx + 1) % collections.length];
                        if (next) setSelectedCollectionId(next.id);
                      }}
                      style={styles.selectInner}>
                      <Text style={styles.selectText} numberOfLines={1}>
                        {activeCollection?.title ?? 'None'}
                      </Text>
                      <Ionicons name="chevron-down" size={15} color="#065F46" />
                    </Pressable>
                  </View>
                </View>

                <View style={styles.colHalf}>
                  <Text style={styles.fieldLabel}>Project (optional)</Text>
                  <View style={[styles.selectPill, styles.projectSelect]}>
                    <Pressable
                      onPress={() => {
                        const names = ['', ...projects.map((p) => p.name)];
                        const nextIdx = (names.indexOf(projectName) + 1) % names.length;
                        setProjectName(names[nextIdx] ?? '');
                      }}
                      style={styles.selectInner}>
                      <Text style={styles.selectText} numberOfLines={1}>
                        {projectName || 'None'}
                      </Text>
                      <Ionicons name="chevron-down" size={15} color="#92400E" />
                    </Pressable>
                  </View>
                </View>
              </View>

              <View style={styles.saveBtn}>
                <Pressable onPress={handleSave} style={styles.saveBtnFill}>
                  <Text style={styles.saveBtnText}>
                    Save {selectedType.toLowerCase()}
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.25)',
    justifyContent: 'flex-end',
  },
  backdropTouch: {
    flex: 1,
  },
  sheetAnchor: {
    width: '100%',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 10,
    maxHeight: '88%',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontSize: 24,
    fontFamily: DISPLAY_FONT,
    color: '#111827',
  },
  typesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  typeBtn: {
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },
  typeIconBox: {
    width: 44,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeIconBoxActive: {
    backgroundColor: '#BAE6FD',
    borderColor: '#7DD3FC',
  },
  typeLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: '#64748B',
  },
  typeLabelActive: {
    fontWeight: '600',
    color: '#0C4A6E',
  },
  formStack: {
    gap: 12,
    paddingBottom: 6,
  },
  fieldGroup: {
    gap: 5,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  urlInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E0F2FE',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
  },
  urlInput: {
    flex: 1,
    fontSize: 13,
    color: '#0C4A6E',
  },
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
  notesBox: {
    minHeight: 72,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 10,
  },
  colHalf: {
    flex: 1,
    gap: 5,
  },
  selectPill: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 42,
    justifyContent: 'center',
  },
  selectInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  collectionSelect: {
    backgroundColor: '#D1FAE5',
    borderColor: '#A7F3D0',
  },
  projectSelect: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
  },
  selectText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
    flex: 1,
  },
  saveBtn: {
    marginTop: 4,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#BAE6FD',
    borderWidth: 1,
    borderColor: '#7DD3FC',
    overflow: 'hidden',
  },
  saveBtnFill: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontSize: 15,
    fontFamily: UI_FONT_SEMIBOLD,
    color: '#0C4A6E',
  },
});
