import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import {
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

import { CircleIconButton } from '@/components/CircleIconButton';
import { DISPLAY_FONT, UI_FONT, UI_FONT_SEMIBOLD } from '@/constants/fonts';
import { Project, ProjectStatus, ProjectTheme } from '@/store/projectsStore';

interface ProjectFormModalProps {
  visible: boolean;
  initialProject?: Project;
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    description: string;
    status: ProjectStatus;
    tags: string[];
    theme: ProjectTheme;
    iconImage?: string;
  }) => void;
}

const STATUSES: ProjectStatus[] = ['Active', 'Planning', 'Completed'];
const THEMES: { key: ProjectTheme; color: string }[] = [
  { key: 'pink', color: '#FFD8DF' },
  { key: 'sky', color: '#C4E7FD' },
  { key: 'lavender', color: '#E5DBFE' },
  { key: 'mint', color: '#B2F3CE' },
  { key: 'yellow', color: '#FCE89D' },
  { key: 'peach', color: '#FED7AA' },
  { key: 'indigo', color: '#C7D2FE' },
  { key: 'sage', color: '#D9F99D' },
];

export function ProjectFormModal({
  visible,
  initialProject,
  onClose,
  onSubmit,
}: ProjectFormModalProps) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('Active');
  const [tagsText, setTagsText] = useState('');
  const [theme, setTheme] = useState<ProjectTheme>('sky');
  const [iconImage, setIconImage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleShow = () => {
    setError(null);
    if (initialProject) {
      setName(initialProject.name);
      setDescription(initialProject.description);
      setStatus(initialProject.status);
      setTagsText(initialProject.tags.join(', '));
      setTheme(initialProject.theme);
      setIconImage(initialProject.iconImage ?? '');
    } else {
      setName('');
      setDescription('');
      setStatus('Active');
      setTagsText('React Native, TypeScript');
      setTheme('sky');
      setIconImage('');
    }
  };

  const handlePickIcon = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Allow photo library access to upload a project icon.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        setIconImage(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Unable to open gallery', 'Please try again.');
    }
  };

  const handleSave = () => {
    if (!name.trim()) {
      setError('Project name is required.');
      return;
    }
    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onSubmit({
      name: name.trim(),
      description: description.trim(),
      status,
      tags,
      theme,
      iconImage,
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onShow={handleShow}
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

            <View style={styles.headerRow}>
              <Text style={styles.title}>
                {initialProject ? 'Edit Project' : 'New Project'}
              </Text>
              <CircleIconButton
                icon="close"
                size={32}
                iconColor="#475569"
                backgroundColor="#F1F5F9"
                borderColor="#F1F5F9"
                onPress={onClose}
                accessibilityLabel="Close project form"
              />
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.formStack}>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Project Name *</Text>
                <TextInput
                  value={name}
                  onChangeText={(val) => {
                    setName(val);
                    if (error) setError(null);
                  }}
                  placeholder="e.g., DevSpace Mobile"
                  placeholderTextColor="#94A3B8"
                  style={[styles.inputBox, error && styles.inputError]}
                />
                {error && <Text style={styles.errorText}>{error}</Text>}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Description</Text>
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="What are you building?"
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  style={[styles.inputBox, styles.textArea]}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Status</Text>
                <View style={styles.statusRow}>
                  {STATUSES.map((s) => {
                    const active = status === s;
                    return (
                      <Pressable
                        key={s}
                        onPress={() => setStatus(s)}
                        style={[styles.statusChip, active && styles.statusChipActive]}>
                        <Text
                          style={[
                            styles.statusChipText,
                            active && styles.statusChipTextActive,
                          ]}>
                          {s}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Tech Stack (comma-separated)</Text>
                <TextInput
                  value={tagsText}
                  onChangeText={setTagsText}
                  placeholder="Figma, React Native, Supabase"
                  placeholderTextColor="#94A3B8"
                  style={styles.inputBox}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Project Icon (optional)</Text>
                <View style={styles.iconPickerRow}>
                  {iconImage ? (
                    <Image
                      source={{ uri: iconImage }}
                      style={styles.iconPreview}
                      resizeMode="cover"
                    />
                  ) : null}
                  <View style={styles.pickIconBtn}>
                    <Pressable onPress={() => void handlePickIcon()} style={styles.pickIconInner}>
                      <Ionicons name="image-outline" size={16} color="#0C4A6E" />
                      <Text style={styles.pickIconText}>
                        {iconImage ? 'Change Icon' : 'Upload Icon'}
                      </Text>
                    </Pressable>
                  </View>
                  {iconImage ? (
                    <View style={styles.removeIconBtn}>
                      <Pressable onPress={() => setIconImage('')} style={styles.removeIconInner}>
                        <Text style={styles.removeIconText}>Remove</Text>
                      </Pressable>
                    </View>
                  ) : null}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Card Pastel</Text>
                <View style={styles.themeRow}>
                  {THEMES.map((t) => {
                    const active = theme === t.key;
                    return (
                      <Pressable
                        key={t.key}
                        onPress={() => setTheme(t.key)}
                        style={[
                          styles.themeDot,
                          { backgroundColor: t.color },
                          active && styles.themeDotActive,
                        ]}
                      />
                    );
                  })}
                </View>
              </View>

              <View style={styles.saveBtn}>
                <Pressable
                  onPress={handleSave}
                  style={styles.saveBtnFill}
                  accessibilityRole="button">
                  <View style={styles.saveBtnInner}>
                    <Ionicons
                      name={initialProject ? 'checkmark-circle-outline' : 'add-circle-outline'}
                      size={19}
                      color="#0C4A6E"
                    />
                    <Text style={styles.saveBtnText}>
                      {initialProject ? 'Save Changes' : 'Create Project'}
                    </Text>
                  </View>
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: { fontSize: 24, fontFamily: DISPLAY_FONT, color: '#111827' },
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
  textArea: { minHeight: 72 },
  statusRow: { flexDirection: 'row', gap: 8 },
  statusChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  statusChipActive: { backgroundColor: '#BAE6FD', borderColor: '#93D5FA' },
  statusChipText: { fontSize: 13, fontFamily: UI_FONT_SEMIBOLD, color: '#475569' },
  statusChipTextActive: { color: '#0C4A6E' },
  themeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingVertical: 2 },
  themeDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(15,23,42,0.12)',
  },
  themeDotActive: { borderWidth: 2.5, borderColor: '#0F172A' },
  iconPickerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconPreview: {
    width: 44,
    height: 44,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pickIconBtn: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#E0F2FE',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    justifyContent: 'center',
  },
  pickIconInner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pickIconText: { fontSize: 13, fontFamily: UI_FONT_SEMIBOLD, color: '#0C4A6E' },
  removeIconBtn: {
    height: 38,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    justifyContent: 'center',
  },
  removeIconInner: { flex: 1, justifyContent: 'center' },
  removeIconText: { fontSize: 12.5, fontFamily: UI_FONT_SEMIBOLD, color: '#DC2626' },
  saveBtn: {
    width: '100%',
    marginTop: 8,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#BAE6FD',
    borderWidth: 1.5,
    borderColor: '#7CC8F2',
    borderBottomWidth: 3,
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  saveBtnFill: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  saveBtnText: { fontSize: 15.5, fontFamily: UI_FONT_SEMIBOLD, color: '#0C4A6E' },
});
