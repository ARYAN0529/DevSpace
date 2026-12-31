import { Ionicons } from '@expo/vector-icons';
import { Href, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DotGridBackground } from '@/components/DotGridBackground';
import { CaptureType, QuickCaptureModal } from '@/components/QuickCaptureModal';
import { DISPLAY_FONT } from '@/constants/fonts';

interface TemplateItem {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  cardBg: string;
  border: string;
  isNew?: boolean;
  captureType?: CaptureType;
  route?: Href;
}

const TEMPLATES: TemplateItem[] = [
  {
    id: 'new-project',
    title: 'New Project',
    icon: 'folder-outline',
    iconBg: '#BAE6FD',
    iconColor: '#0C4A6E',
    cardBg: '#EAF6FE',
    border: '#BAE6FD',
    captureType: 'Project',
  },
  {
    id: 'moodboard',
    title: 'Moodboard',
    icon: 'image-outline',
    iconBg: '#FECDD3',
    iconColor: '#9F1239',
    cardBg: '#FFF1F3',
    border: '#FECDD3',
    route: '/(drawer)/(tabs)/collections',
  },
  {
    id: 'prototype-flow',
    title: 'Prototype Flow',
    icon: 'git-network-outline',
    iconBg: '#A7F3D0',
    iconColor: '#065F46',
    cardBg: '#ECFDF5',
    border: '#A7F3D0',
    captureType: 'Reference',
  },
  {
    id: 'color-palette',
    title: 'Color Palette',
    icon: 'color-palette-outline',
    iconBg: '#DDD6FE',
    iconColor: '#5B21B6',
    cardBg: '#F5F3FF',
    border: '#DDD6FE',
    route: '/(drawer)/(tabs)/vault',
  },
  {
    id: 'component-spec',
    title: 'Component Spec',
    icon: 'grid-outline',
    iconBg: '#FDE68A',
    iconColor: '#92400E',
    cardBg: '#FFFBEB',
    border: '#FDE68A',
    isNew: true,
    captureType: 'Note',
  },
  {
    id: 'design-token',
    title: 'Design Token',
    icon: 'code-slash-outline',
    iconBg: '#E0E7FF',
    iconColor: '#3730A3',
    cardBg: '#F5F7FF',
    border: '#C7D2FE',
    isNew: true,
    captureType: 'Token',
  },
];

export default function NewWorkspaceScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [captureType, setCaptureType] = useState<CaptureType | null>(null);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(drawer)/(tabs)');
    }
  };

  const handleSelect = (item: TemplateItem) => {
    if (item.captureType) {
      setCaptureType(item.captureType);
    } else if (item.route) {
      router.push(item.route);
    }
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
            paddingBottom: Math.max(insets.bottom, 16) + 32,
          },
        ]}>
        <View style={styles.pageStack}>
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
              <Text style={styles.title}>New</Text>
            </View>

            <Pressable
              onPress={() => router.push('/settings' as Href)}
              style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Settings">
              <Ionicons name="settings-outline" size={18} color="#475569" />
            </Pressable>
          </View>

          {/* Subtitle */}
          <View style={styles.subtitleRow}>
            <Text style={styles.subtitleText}>Start from </Text>
            <View style={styles.scratchPill}>
              <Text style={styles.scratchText}>scratch</Text>
            </View>
          </View>

          {/* Template Pills */}
          <View style={styles.listStack}>
            {TEMPLATES.map((item) => (
              <View
                key={item.id}
                style={[
                  styles.templateShell,
                  { backgroundColor: item.cardBg, borderColor: item.border },
                ]}>
                {item.isNew && (
                  <View style={styles.newBadge}>
                    <Text style={styles.newBadgeText}>NEW</Text>
                  </View>
                )}

                <Pressable
                  onPress={() => handleSelect(item)}
                  style={({ pressed }) => [styles.templateInner, pressed && styles.pressed]}>
                  <View style={styles.templateLeft}>
                    <View style={[styles.iconBadge, { backgroundColor: item.iconBg }]}>
                      <Ionicons name={item.icon} size={18} color={item.iconColor} />
                    </View>
                    <Text style={styles.templateTitle}>{item.title}</Text>
                  </View>

                  <View style={styles.miniPreview}>
                    <View style={[styles.miniBar, { backgroundColor: item.iconBg }]} />
                    <View style={styles.miniDot} />
                  </View>
                </Pressable>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <QuickCaptureModal
        visible={captureType !== null}
        initialType={captureType ?? 'Project'}
        onClose={() => setCaptureType(null)}
      />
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
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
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
  title: { fontSize: 32, fontFamily: DISPLAY_FONT, color: '#111827' },
  subtitleRow: { flexDirection: 'row', alignItems: 'center' },
  subtitleText: { fontSize: 15, color: '#475569' },
  scratchPill: {
    backgroundColor: '#BAE6FD',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  scratchText: { fontSize: 14, fontWeight: '600', color: '#0C4A6E' },
  listStack: { gap: 12 },
  templateShell: {
    borderRadius: 999,
    borderWidth: 1,
    position: 'relative',
  },
  templateInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  templateLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  templateTitle: { fontSize: 19, fontFamily: DISPLAY_FONT, color: '#111827' },
  miniPreview: {
    width: 58,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.06)',
    padding: 6,
    justifyContent: 'space-between',
  },
  miniBar: { width: '75%', height: 6, borderRadius: 3 },
  miniDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E2E8F0',
    alignSelf: 'flex-end',
  },
  newBadge: {
    position: 'absolute',
    top: -6,
    right: 18,
    zIndex: 2,
    backgroundColor: '#EA580C',
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  newBadgeText: { fontSize: 9, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.5 },
  pressed: { opacity: 0.8 },
});
