import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DotGridBackground } from '@/components/DotGridBackground';
import { DISPLAY_FONT, MONO_FONT, UI_FONT, UI_FONT_SEMIBOLD } from '@/constants/fonts';
import { useOnboardingStore } from '@/store/onboardingStore';

WebBrowser.maybeCompleteAuthSession();

interface OnboardingSlide {
  id: string;
  titleLine1: string;
  titleLine2Prefix: string;
  highlightWord: string;
  subtitle: string;
}

const SLIDES: OnboardingSlide[] = [
  {
    id: 'studio',
    titleLine1: 'YOUR CREATIVE',
    titleLine2Prefix: 'STUDIO,',
    highlightWord: 'ORGANIZED.',
    subtitle:
      'Keep your projects, UI inspiration, developer vault, and monthly learning scale together in one calm workspace.',
  },
  {
    id: 'vault',
    titleLine1: 'CURATE YOUR',
    titleLine2Prefix: 'DEV',
    highlightWord: 'VAULT.',
    subtitle:
      'Save snippets, design references, and architecture notes in a fast, searchable space built for builders.',
  },
  {
    id: 'learning',
    titleLine1: 'GROW EVERY',
    titleLine2Prefix: 'SINGLE',
    highlightWord: 'MONTH.',
    subtitle:
      'Track what you ship, capture what you learn, and sync your creative momentum seamlessly across devices.',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const completeOnboarding = useOnboardingStore((s) => s.completeOnboarding);

  const flatListRef = useRef<FlatList<OnboardingSlide>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loadingProvider, setLoadingProvider] = useState<'google' | 'github' | null>(null);

  const cardHeight = Math.min(Math.max(height * 0.3, 195), 270);
  const activeSlide = SLIDES[activeIndex] ?? SLIDES[0];

  const handleSkip = useCallback(async () => {
    await completeOnboarding();
    router.replace('/(drawer)');
  }, [completeOnboarding, router]);

  const handleOAuth = useCallback(
    async (provider: 'google' | 'github') => {
      if (loadingProvider) return;
      setLoadingProvider(provider);

      try {
        const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
        const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

        if (!supabaseUrl || !supabaseAnonKey) {
          Alert.alert(
            'Auth not configured',
            'Supabase environment variables are missing. Continuing in offline preview mode.',
            [
              {
                text: 'Continue',
                onPress: () => {
                  void handleSkip();
                },
              },
              { text: 'Cancel', style: 'cancel' },
            ]
          );
          return;
        }

        const { supabase } = await import('@/utils/supabase');
        const redirectTo = Linking.createURL('/(drawer)');
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider,
          options: {
            redirectTo,
            skipBrowserRedirect: true,
          },
        });

        if (error) throw error;

        if (data?.url) {
          const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
          if (result.type === 'success' && result.url) {
            const parsed = Linking.parse(result.url);
            const accessToken = parsed.queryParams?.access_token;
            const refreshToken = parsed.queryParams?.refresh_token;

            if (typeof accessToken === 'string' && typeof refreshToken === 'string') {
              await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken,
              });
            }

            await completeOnboarding();
            router.replace('/(drawer)');
          }
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to sign in right now.';
        Alert.alert('Sign-in failed', message);
      } finally {
        setLoadingProvider(null);
      }
    },
    [completeOnboarding, handleSkip, loadingProvider, router]
  );

  const handleMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = event.nativeEvent.contentOffset.x;
      const nextIndex = Math.round(offsetX / width);
      if (nextIndex >= 0 && nextIndex < SLIDES.length) {
        setActiveIndex(nextIndex);
      }
    },
    [width]
  );

  const handleSelectSlide = useCallback((index: number) => {
    setActiveIndex(index);
    flatListRef.current?.scrollToIndex({ index, animated: true });
  }, []);

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <DotGridBackground />

      <View
        style={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 12) + 6,
            paddingBottom: Math.max(insets.bottom, 16) + 8,
          },
        ]}>
        {/* Top Header */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoLetter}>D</Text>
            </View>
            <Text style={styles.brandName}>DevSpace</Text>
          </View>

          <Pressable
            onPress={handleSkip}
            style={({ pressed }) => [styles.skipButton, pressed && styles.buttonPressed]}
            accessibilityRole="button"
            accessibilityLabel="Skip onboarding">
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </View>

        {/* Middle Carousel + Copy */}
        <View style={styles.middleSection}>
          <View style={styles.carouselContainer}>
            <FlatList
              ref={flatListRef}
              data={SLIDES}
              keyExtractor={(item) => item.id}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              bounces={false}
              onMomentumScrollEnd={handleMomentumScrollEnd}
              getItemLayout={(_, index) => ({
                length: width,
                offset: width * index,
                index,
              })}
              renderItem={() => (
                <View style={[styles.slideWrapper, { width }]}>
                  <View style={[styles.heroCard, { height: cardHeight }]} />
                </View>
              )}
            />
          </View>

          <View style={styles.copySection}>
            {/* Pagination Dots */}
            <View style={styles.paginationRow}>
              {SLIDES.map((slide, index) => {
                const isActive = index === activeIndex;
                return (
                  <Pressable
                    key={slide.id}
                    onPress={() => handleSelectSlide(index)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={`Go to slide ${index + 1}`}>
                    <View
                      style={[styles.dot, isActive ? styles.dotActive : styles.dotInactive]}
                    />
                  </Pressable>
                );
              })}
            </View>

            {/* Headline */}
            <View style={styles.headlineBlock}>
              <Text style={styles.headlineText}>{activeSlide.titleLine1}</Text>
              <View style={styles.headlineSecondLine}>
                <Text style={styles.headlineText}>{activeSlide.titleLine2Prefix} </Text>
                <View style={styles.highlightPill}>
                  <Text style={styles.highlightText}>{activeSlide.highlightWord}</Text>
                </View>
              </View>
            </View>

            {/* Subtitle */}
            <Text style={styles.subtitleText}>{activeSlide.subtitle}</Text>
          </View>
        </View>

        {/* Bottom Auth Actions */}
        <View style={styles.footerSection}>
          <Pressable
            onPress={() => handleOAuth('google')}
            disabled={loadingProvider !== null}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.primaryButtonPressed,
              loadingProvider !== null && styles.buttonDisabled,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Continue with Google">
            {loadingProvider === 'google' ? (
              <ActivityIndicator size="small" color="#0F172A" />
            ) : (
              <View style={styles.buttonContent}>
                <View style={styles.googleIconWrap}>
                  <Ionicons name="logo-google" size={15} color="#4285F4" />
                </View>
                <Text style={styles.primaryButtonText} numberOfLines={1}>
                  Continue with Google
                </Text>
              </View>
            )}
          </Pressable>

          <Pressable
            onPress={() => handleOAuth('github')}
            disabled={loadingProvider !== null}
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.secondaryButtonPressed,
              loadingProvider !== null && styles.buttonDisabled,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Continue with GitHub">
            {loadingProvider === 'github' ? (
              <ActivityIndicator size="small" color="#0F172A" />
            ) : (
              <View style={styles.buttonContent}>
                <Ionicons name="logo-github" size={20} color="#0F172A" />
                <Text style={styles.secondaryButtonText} numberOfLines={1}>
                  Continue with GitHub
                </Text>
              </View>
            )}
          </Pressable>

          <Text style={styles.footerCaption}>
            Syncs projects, vault &amp; learning across devices
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingBottom: 8,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBadge: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#B4E1FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLetter: {
    fontSize: 21,
    fontFamily: DISPLAY_FONT,
    color: '#111827',
  },
  brandName: {
    fontSize: 22,
    fontFamily: DISPLAY_FONT,
    color: '#18181B',
  },
  skipButton: {
    paddingHorizontal: 15,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#F1F2F4',
    borderWidth: 1,
    borderColor: '#E2E4E9',
  },
  skipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  middleSection: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 28,
  },
  carouselContainer: {
    width: '100%',
  },
  slideWrapper: {
    paddingHorizontal: 22,
  },
  heroCard: {
    width: '100%',
    borderRadius: 26,
    backgroundColor: '#F1F2F4',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  copySection: {
    paddingHorizontal: 22,
    marginTop: 18,
  },
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  dot: {
    height: 6,
    borderRadius: 999,
  },
  dotActive: {
    width: 24,
    backgroundColor: '#8FD3F4',
  },
  dotInactive: {
    width: 6,
    backgroundColor: '#D8DCE2',
  },
  headlineBlock: {
    gap: 2,
  },
  headlineSecondLine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  headlineText: {
    fontSize: 34,
    lineHeight: 40,
    fontFamily: DISPLAY_FONT,
    color: '#111827',
  },
  highlightPill: {
    backgroundColor: '#FCE38A',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  highlightText: {
    fontSize: 34,
    lineHeight: 38,
    fontFamily: DISPLAY_FONT,
    color: '#4A2C00',
  },
  subtitleText: {
    marginTop: 12,
    fontSize: 15,
    lineHeight: 22,
    fontFamily: UI_FONT,
    color: '#525866',
  },
  footerSection: {
    paddingHorizontal: 22,
    paddingTop: 16,
    gap: 12,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  primaryButton: {
    width: '100%',
    height: 54,
    paddingHorizontal: 20,
    borderRadius: 27,
    backgroundColor: '#B4E1FA',
    borderWidth: 1.5,
    borderColor: '#7CC8F2',
    borderBottomWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  primaryButtonPressed: {
    backgroundColor: '#A1D8F7',
    borderBottomWidth: 1.5,
    transform: [{ translateY: 1 }],
  },
  googleIconWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    fontFamily: UI_FONT_SEMIBOLD,
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  secondaryButton: {
    width: '100%',
    height: 54,
    paddingHorizontal: 20,
    borderRadius: 27,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderBottomWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  secondaryButtonPressed: {
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1.5,
    transform: [{ translateY: 1 }],
  },
  secondaryButtonText: {
    fontSize: 16,
    fontFamily: UI_FONT_SEMIBOLD,
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  footerCaption: {
    marginTop: 4,
    textAlign: 'center',
    fontSize: 12,
    color: '#64748B',
    fontFamily: MONO_FONT,
    letterSpacing: -0.2,
  },
});
