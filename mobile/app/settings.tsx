import { Ionicons } from '@expo/vector-icons';
import { Href, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DotGridBackground } from '@/components/DotGridBackground';
import { DISPLAY_FONT, UI_FONT, UI_FONT_SEMIBOLD } from '@/constants/fonts';
import { useOnboardingStore } from '@/store/onboardingStore';

type ThemeOption = 'Light' | 'Dark' | 'System';

const ACCENT_COLORS = ['#BAE6FD', '#A7F3D0', '#FDE68A', '#DDD6FE'];

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const resetOnboarding = useOnboardingStore((s) => s.resetOnboarding);
  const userName = useOnboardingStore((s) => s.userName);
  const displayName = userName.trim() || 'Aryan Sharma';
  const avatarInitial = displayName.charAt(0).toUpperCase();

  const [theme, setTheme] = useState<ThemeOption>('Light');
  const [accent, setAccent] = useState('#BAE6FD');
  const [startMonday, setStartMonday] = useState(true);
  const [autoRollover, setAutoRollover] = useState(true);
  const [autoSyncTokens, setAutoSyncTokens] = useState(true);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(drawer)/(tabs)');
    }
  };

  const handleSignOut = () => {
    Alert.alert('Sign out', 'Return to the DevSpace onboarding screen?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: () => {
          void resetOnboarding().then(() => {
            router.replace('/onboarding' as Href);
          });
        },
      },
    ]);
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
            paddingBottom: Math.max(insets.bottom, 16) + 28,
          },
        ]}>
        <View style={styles.pageStack}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.circleBtn}>
              <Pressable
                onPress={handleBack}
                style={styles.centerFill}
                accessibilityRole="button"
                accessibilityLabel="Go back">
                <Ionicons name="arrow-back" size={18} color="#1E293B" />
              </Pressable>
            </View>
            <Text style={styles.title}>Settings</Text>
          </View>

          {/* Profile Card */}
          <View style={styles.profileCard}>
            <View style={styles.profileLeft}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>{avatarInitial}</Text>
              </View>
              <View>
                <Text style={styles.profileName}>{displayName}</Text>
                <Text style={styles.profileEmail}>aryan@designspace.co</Text>
              </View>
            </View>
            <View style={styles.devPill}>
              <Text style={styles.devPillText}>Dev</Text>
            </View>
          </View>

          {/* Appearance */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Appearance</Text>
            <View style={styles.groupCard}>
              <Text style={styles.settingTitle}>Theme</Text>
              <View style={styles.themeSegment}>
                {(['Light', 'Dark', 'System'] as ThemeOption[]).map((opt) => {
                  const active = theme === opt;
                  return (
                    <Pressable
                      key={opt}
                      onPress={() => setTheme(opt)}
                      style={[styles.themeBtn, active && styles.themeBtnActive]}>
                      <Text style={[styles.themeText, active && styles.themeTextActive]}>
                        {opt}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.divider} />

              <View style={styles.accentRow}>
                <View>
                  <Text style={styles.settingTitle}>Pastel accent</Text>
                  <Text style={styles.settingSub}>Today card &amp; active pills</Text>
                </View>

                <View style={styles.swatchesRow}>
                  {ACCENT_COLORS.map((color) => {
                    const selected = accent === color;
                    return (
                      <Pressable
                        key={color}
                        onPress={() => setAccent(color)}
                        style={[
                          styles.swatchCircle,
                          { backgroundColor: color },
                          selected && styles.swatchSelected,
                        ]}
                      />
                    );
                  })}
                </View>
              </View>
            </View>
          </View>

          {/* Studio & Canvas */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Studio &amp; Canvas</Text>
            <View style={styles.groupCard}>
              <View style={styles.toggleRow}>
                <View style={styles.toggleTextCol}>
                  <Text style={styles.settingTitle}>Start week on Monday</Text>
                  <Text style={styles.settingSub}>Matches Weekstack sprint view</Text>
                </View>
                <Switch
                  value={startMonday}
                  onValueChange={setStartMonday}
                  trackColor={{ false: '#CBD5E1', true: '#0F172A' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={styles.divider} />

              <View style={styles.toggleRow}>
                <View style={styles.toggleTextCol}>
                  <Text style={styles.settingTitle}>Auto-rollover critique tasks</Text>
                  <Text style={styles.settingSub}>Move unfinished reviews to today</Text>
                </View>
                <Switch
                  value={autoRollover}
                  onValueChange={setAutoRollover}
                  trackColor={{ false: '#CBD5E1', true: '#0F172A' }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
          </View>

          {/* Figma & Sync */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Figma &amp; Sync</Text>
            <View style={styles.groupCard}>
              <View style={styles.toggleRow}>
                <View style={styles.iconTitleRow}>
                  <View style={[styles.smallIconBox, { backgroundColor: '#D1FAE5' }]}>
                    <Ionicons name="color-palette-outline" size={16} color="#065F46" />
                  </View>
                  <View style={styles.toggleTextCol}>
                    <Text style={styles.settingTitle}>Auto-sync color tokens</Text>
                    <Text style={styles.settingSub}>Push pastel palettes to Design Vault</Text>
                  </View>
                </View>
                <Switch
                  value={autoSyncTokens}
                  onValueChange={setAutoSyncTokens}
                  trackColor={{ false: '#CBD5E1', true: '#0F172A' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={styles.divider} />

              <Pressable
                onPress={() => Alert.alert('Figma Token Sync', 'Connected as @aryan-design')}
                style={styles.syncLinkRow}>
                <View style={styles.iconTitleRow}>
                  <View style={[styles.smallIconBox, { backgroundColor: '#E0F2FE' }]}>
                    <Ionicons name="sync-outline" size={16} color="#0369A1" />
                  </View>
                  <View>
                    <Text style={styles.settingTitle}>Figma Token Sync</Text>
                    <Text style={styles.settingSub}>@aryan-design • Connected</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={17} color="#64748B" />
              </Pressable>
            </View>
          </View>

          {/* Sign Out */}
          <View style={styles.signOutBtn}>
            <Pressable
              onPress={handleSignOut}
              style={styles.centerFill}
              accessibilityRole="button"
              accessibilityLabel="Sign out">
              <View style={styles.signOutInner}>
                <View style={styles.signOutIconBox}>
                  <Ionicons name="log-out-outline" size={17} color="#BE123C" />
                </View>
                <Text style={styles.signOutText} numberOfLines={1}>
                  Sign out
                </Text>
              </View>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAF9F6' },
  scrollContent: { paddingHorizontal: 20, flexGrow: 1 },
  pageStack: { gap: 20 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  centerFill: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  title: { fontSize: 30, fontFamily: DISPLAY_FONT, color: '#111827' },
  profileCard: {
    backgroundColor: '#BAE6FD',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#93D5FA',
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#93D5FA',
  },
  avatarText: { fontSize: 22, fontFamily: DISPLAY_FONT, color: '#0C4A6E' },
  profileName: { fontSize: 22, fontFamily: DISPLAY_FONT, color: '#0F172A' },
  profileEmail: { fontSize: 13, color: '#1E4E6E', marginTop: 1 },
  devPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  devPillText: { fontSize: 12.5, fontWeight: '600', color: '#0C4A6E' },
  section: { gap: 10 },
  sectionLabel: {
    fontSize: 13,
    fontFamily: UI_FONT_SEMIBOLD,
    color: '#475569',
    paddingLeft: 4,
  },
  groupCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    gap: 14,
  },
  settingTitle: { fontSize: 14.5, fontFamily: UI_FONT_SEMIBOLD, color: '#111827' },
  settingSub: { fontSize: 12.5, fontFamily: UI_FONT, color: '#64748B', marginTop: 2 },
  themeSegment: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 14,
    padding: 4,
  },
  themeBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  themeBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  themeText: { fontSize: 13, fontWeight: '500', color: '#64748B' },
  themeTextActive: { fontWeight: '600', color: '#111827' },
  divider: { height: 1, backgroundColor: '#F1F5F9' },
  accentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  swatchesRow: { flexDirection: 'row', gap: 10 },
  swatchCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: 'rgba(15,23,42,0.1)',
  },
  swatchSelected: { borderWidth: 2.5, borderColor: '#0F172A' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    minHeight: 44,
  },
  toggleTextCol: { flex: 1 },
  iconTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  smallIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  syncLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  signOutBtn: {
    alignSelf: 'center',
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFF1F2',
    borderWidth: 1.5,
    borderColor: '#FECDD3',
    borderBottomWidth: 3,
    overflow: 'hidden',
    marginTop: 8,
  },
  signOutInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 10,
  },
  signOutIconBox: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: '#FFE4E6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutText: {
    fontSize: 15,
    fontFamily: UI_FONT_SEMIBOLD,
    color: '#9F1239',
  },
});
