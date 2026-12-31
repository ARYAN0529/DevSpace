import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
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

import { DISPLAY_FONT, UI_FONT, UI_FONT_SEMIBOLD } from '@/constants/fonts';
import { useHomeStore } from '@/store/homeStore';
import { useProjectsStore } from '@/store/projectsStore';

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
  const [url, setUrl] = useState('https://mobbin.com/flows/onboarding');
  const [title, setTitle] = useState('Mobbin — Mobile Onboarding Patterns');
  const [notes, setNotes] = useState(
    'Clean progressive disclosure and micro-copy for fintech welcome flows.'
  );
  const [collectionName, setCollectionName] = useState('UI/UX Patterns');
  const [projectName, setProjectName] = useState('');

  const addTask = useHomeStore((s) => s.addTask);
  const { projects, createProject } = useProjectsStore();

  const handleModalShow = () => {
    setSelectedType(initialType);
    if (initialType === 'Project') {
      setTitle('');
      setNotes('');
    }
  };

  const handleSave = () => {
    const cleanTitle = title.trim() || 'Untitled';
    if (selectedType === 'Task') {
      addTask('mon', cleanTitle, projectName || undefined);
    } else if (selectedType === 'Project') {
      createProject({
        name: cleanTitle,
        description: notes.trim(),
        status: 'Active',
        tags: ['Design'],
        theme: 'sky',
      });
    }
    Alert.alert(
      'Saved!',
      selectedType === 'Task'
        ? `Task "${cleanTitle}" added to Today on Home.`
        : selectedType === 'Project'
          ? `Project "${cleanTitle}" created.`
          : `${selectedType} "${cleanTitle}" added to ${collectionName}.`
    );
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
              <Pressable
                onPress={onClose}
                style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel="Close quick capture">
                <Ionicons name="close" size={18} color="#475569" />
              </Pressable>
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
                  <Pressable
                    onPress={() =>
                      setCollectionName((c) =>
                        c === 'UI/UX Patterns' ? 'Website Inspiration' : 'UI/UX Patterns'
                      )
                    }
                    style={[styles.selectPill, styles.collectionSelect]}>
                    <View style={styles.selectInner}>
                      <Text style={styles.selectText} numberOfLines={1}>
                        {collectionName}
                      </Text>
                      <Ionicons name="chevron-down" size={15} color="#065F46" />
                    </View>
                  </Pressable>
                </View>

                <View style={styles.colHalf}>
                  <Text style={styles.fieldLabel}>Project (optional)</Text>
                  <Pressable
                    onPress={() => {
                      const names = ['', ...projects.map((p) => p.name)];
                      const nextIdx = (names.indexOf(projectName) + 1) % names.length;
                      setProjectName(names[nextIdx] ?? '');
                    }}
                    style={[styles.selectPill, styles.projectSelect]}>
                    <View style={styles.selectInner}>
                      <Text style={styles.selectText} numberOfLines={1}>
                        {projectName || 'None'}
                      </Text>
                      <Ionicons name="chevron-down" size={15} color="#92400E" />
                    </View>
                  </Pressable>
                </View>
              </View>

              <Pressable
                onPress={handleSave}
                style={({ pressed }) => [styles.saveBtn, pressed && styles.pressed]}>
                <Text style={styles.saveBtnText}>
                  Save {selectedType.toLowerCase()}
                </Text>
              </Pressable>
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
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontSize: 15,
    fontFamily: UI_FONT_SEMIBOLD,
    color: '#0C4A6E',
  },
  pressed: {
    opacity: 0.8,
  },
});
