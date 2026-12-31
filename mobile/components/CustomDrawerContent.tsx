import { Ionicons } from '@expo/vector-icons';
import { Href, usePathname, useRouter } from 'expo-router';
import type { Drawer } from 'expo-router/drawer';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DotGridBackground } from '@/components/DotGridBackground';
import { DISPLAY_FONT } from '@/constants/fonts';

type CustomDrawerContentProps = Parameters<
  NonNullable<React.ComponentProps<typeof Drawer>['drawerContent']>
>[0];

interface DrawerLinkItem {
  label: string;
  subtitle?: string;
  icon: keyof typeof Ionicons.glyphMap;
  href: Href;
  badgeBg: string;
  iconColor: string;
}

const MENU_LINKS: DrawerLinkItem[] = [
  {
    label: 'Learning',
    subtitle: 'Monthly focus & roadmap',
    icon: 'school-outline',
    href: '/(drawer)/learning',
    badgeBg: '#E5DBFE',
    iconColor: '#5B21B6',
  },
  {
    label: 'Settings',
    subtitle: 'Theme, canvas & sync',
    icon: 'settings-outline',
    href: '/settings',
    badgeBg: '#E0F2FE',
    iconColor: '#0369A1',
  },
];

export function CustomDrawerContent({ navigation }: CustomDrawerContentProps) {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const isRouteActive = (href: Href) => {
    const target = typeof href === 'string' ? href.replace('/(drawer)/(tabs)', '').replace('/(drawer)', '') : '';
    if (!target || target === '/') {
      return pathname === '/' || pathname === '/index';
    }
    return pathname.startsWith(target);
  };

  const handleNavigate = (href: Href) => {
    navigation.closeDrawer();
    router.push(href);
  };

  return (
    <View style={styles.root}>
      <DotGridBackground />

      <View
        style={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 16) + 8,
            paddingBottom: Math.max(insets.bottom, 16) + 8,
          },
        ]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          {/* Top Brand + Close */}
          <View style={styles.topBar}>
            <View style={styles.brandRow}>
              <View style={styles.logoBadge}>
                <Text style={styles.logoLetter}>D</Text>
              </View>
              <Text style={styles.brandName}>DevSpace</Text>
            </View>

            <Pressable
              onPress={() => navigation.closeDrawer()}
              style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Close menu">
              <Ionicons name="close" size={18} color="#475569" />
            </Pressable>
          </View>

          {/* Profile Card */}
          <View style={styles.profileCard}>
            <View style={styles.profileTop}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>A</Text>
              </View>
              <View style={styles.profileMeta}>
                <Text style={styles.profileName}>Aryan</Text>
                <Text style={styles.profileEmail}>Creative Studio</Text>
              </View>
              <View style={styles.syncedPill}>
                <View style={styles.syncedDot} />
                <Text style={styles.syncedText}>Synced</Text>
              </View>
            </View>
          </View>

          {/* Menu Options */}
          <View style={styles.section}>
            <View style={styles.linksGroup}>
              {MENU_LINKS.map((item) => {
                const active = isRouteActive(item.href);
                return (
                  <Pressable
                    key={item.label}
                    onPress={() => handleNavigate(item.href)}
                    style={({ pressed }) => [
                      styles.linkRow,
                      active && styles.linkRowActive,
                      pressed && styles.linkPressed,
                    ]}>
                    <View style={styles.linkInner}>
                      <View style={[styles.linkIconBox, { backgroundColor: item.badgeBg }]}>
                        <Ionicons name={item.icon} size={18} color={item.iconColor} />
                      </View>
                      <View style={styles.linkTextCol}>
                        <Text style={[styles.linkLabel, active && styles.linkLabelActive]}>
                          {item.label}
                        </Text>
                        {item.subtitle && (
                          <Text style={styles.linkSub}>{item.subtitle}</Text>
                        )}
                      </View>
                      <Ionicons
                        name="chevron-forward"
                        size={16}
                        color={active ? '#0C4A6E' : '#94A3B8'}
                      />
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.versionText}>DevSpace Mobile • v1.0</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAF9F6' },
  container: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 18 },
  scrollContent: { gap: 24, paddingBottom: 20, flexGrow: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#B4E1FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLetter: { fontSize: 19, fontFamily: DISPLAY_FONT, color: '#111827' },
  brandName: { fontSize: 21, fontFamily: DISPLAY_FONT, color: '#18181B' },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: {
    backgroundColor: '#E0F2FE',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    padding: 18,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#93D5FA',
  },
  avatarText: { fontSize: 22, fontFamily: DISPLAY_FONT, color: '#0C4A6E' },
  profileMeta: { flex: 1 },
  profileName: { fontSize: 20, fontFamily: DISPLAY_FONT, color: '#0F172A' },
  profileEmail: { fontSize: 12, color: '#475569' },
  syncedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#A7F3D0',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  syncedDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#059669' },
  syncedText: { fontSize: 11, fontWeight: '600', color: '#065F46' },
  section: { gap: 12 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: '#64748B',
    paddingLeft: 4,
  },
  linksGroup: {
    gap: 16,
  },
  linkRow: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  linkRowActive: { backgroundColor: '#E0F2FE', borderColor: '#93D5FA' },
  linkPressed: { backgroundColor: '#F8FAFC' },
  linkInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  linkIconBox: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkTextCol: { flex: 1 },
  linkLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: '#1E293B' },
  linkLabelActive: { color: '#0C4A6E' },
  linkSub: { fontSize: 11.5, color: '#64748B', marginTop: 1 },
  footer: { gap: 10, paddingTop: 8 },
  onboardingBtn: {
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  onboardingInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  onboardingText: { fontSize: 13, fontWeight: '600', color: '#0C4A6E' },
  versionText: {
    textAlign: 'center',
    fontSize: 11,
    color: '#94A3B8',
  },
  pressed: { opacity: 0.78 },
});
