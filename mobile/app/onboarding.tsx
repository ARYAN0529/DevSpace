import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DotGridBackground } from '@/components/DotGridBackground';
import { DISPLAY_FONT, MONO_FONT, UI_FONT, UI_FONT_MEDIUM } from '@/constants/fonts';
import { useOnboardingStore } from '@/store/onboardingStore';

const HERO_IMAGE = require('../assets/Gemini_Generated_Image_cffe347a1bacce62.png');
const GOOGLE_LOGO = require('../assets/google-logo.png');

WebBrowser.maybeCompleteAuthSession();

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const completeOnboarding = useOnboardingStore((s) => s.completeOnboarding);
  const setUserName = useOnboardingStore((s) => s.setUserName);
  const existingUserName = useOnboardingStore((s) => s.userName);

  const [loadingProvider, setLoadingProvider] = useState<'google' | null>(null);
  const [nameModalVisible, setNameModalVisible] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);

  const cardHeight = Math.min(width - 44, Math.max(height * 0.37, 255));

  const entranceOpacity = useSharedValue(0);
  const entranceScale = useSharedValue(0.9);
  const floatY = useSharedValue(0);
  const tiltDeg = useSharedValue(0);
  const tapBounce = useSharedValue(1);

  useEffect(() => {
    entranceOpacity.value = withTiming(1, { duration: 480, easing: Easing.out(Easing.cubic) });
    entranceScale.value = withSpring(1, { damping: 12, stiffness: 120 });

    floatY.value = withRepeat(
      withSequence(
        withTiming(-6, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
        withTiming(6, { duration: 1800, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );

    tiltDeg.value = withRepeat(
      withSequence(
        withTiming(-1.4, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
        withTiming(1.4, { duration: 2200, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
  }, [entranceOpacity, entranceScale, floatY, tiltDeg]);

  const heroImageAnimatedStyle = useAnimatedStyle(() => ({
    opacity: entranceOpacity.value,
    transform: [
      { translateY: floatY.value },
      { rotate: `${tiltDeg.value}deg` },
      { scale: entranceScale.value * tapBounce.value * 1.05 },
    ],
  }));

  const handleHeroPress = useCallback(() => {
    tapBounce.set(
      withSequence(
        withSpring(1.06, { damping: 8, stiffness: 260 }),
        withSpring(1, { damping: 10, stiffness: 180 })
      )
    );
  }, [tapBounce]);

  const handleSkip = useCallback(async () => {
    await completeOnboarding();
    router.replace('/(drawer)');
  }, [completeOnboarding, router]);

  const openNamePrompt = useCallback(() => {
    setNameDraft(existingUserName);
    setNameError(null);
    setNameModalVisible(true);
  }, [existingUserName]);

  const handleSaveName = useCallback(async () => {
    const trimmed = nameDraft.trim();
    if (!trimmed) {
      setNameError('Please enter your name.');
      return;
    }
    setNameError(null);
    await setUserName(trimmed);
    setNameModalVisible(false);
    await completeOnboarding();
    router.replace('/(drawer)');
  }, [completeOnboarding, nameDraft, router, setUserName]);

  const handleOAuth = useCallback(
    async (provider: 'google') => {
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
                  openNamePrompt();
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

            openNamePrompt();
          }
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to sign in right now.';
        Alert.alert('Sign-in failed', message);
      } finally {
        setLoadingProvider(null);
      }
    },
    [loadingProvider, openNamePrompt]
  );

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <DotGridBackground />

      <View
        style={[
          styles.container,
          {
            paddingTop: 12,
            paddingBottom: Math.max(insets.bottom, 16) + 22,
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

          <View style={styles.skipButton}>
            <Pressable
              onPress={handleSkip}
              style={styles.skipInner}
              accessibilityRole="button"
              accessibilityLabel="Skip onboarding">
              <Text style={styles.skipText}>Skip</Text>
            </Pressable>
          </View>
        </View>

        {/* Middle Hero + Copy */}
        <View style={styles.middleSection}>
          <View style={styles.slideWrapper}>
            <View style={[styles.heroCard, { height: cardHeight }]}>
              <Pressable
                onPress={handleHeroPress}
                style={styles.heroPressFill}
                accessibilityRole="button"
                accessibilityLabel="Animate illustration">
                <Animated.Image
                  source={HERO_IMAGE}
                  style={[styles.heroImage, heroImageAnimatedStyle]}
                  resizeMode="cover"
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.copySection}>
            {/* Headline */}
            <View style={styles.headlineBlock}>
              <Text style={styles.headlineText}>YOUR CREATIVE</Text>
              <View style={styles.headlineSecondLine}>
                <Text style={styles.headlineText}>STUDIO, </Text>
                <View style={styles.highlightPill}>
                  <Text style={styles.highlightText}>ORGANIZED.</Text>
                </View>
              </View>
            </View>

            {/* Subtitle */}
            <Text style={styles.subtitleText}>
              Keep your projects, UI inspiration, developer vault, and monthly learning scale
              together in one calm workspace.
            </Text>
          </View>
        </View>

        {/* Bottom Auth Actions */}
        <View style={styles.footerSection}>
          <View
            style={[
              styles.primaryButton,
              loadingProvider !== null && styles.buttonDisabled,
            ]}>
            <Pressable
              onPress={() => handleOAuth('google')}
              disabled={loadingProvider !== null}
              style={styles.buttonFill}
              accessibilityRole="button"
              accessibilityLabel="Sign in with Google">
              {loadingProvider === 'google' ? (
                <ActivityIndicator size="small" color="#1F1F1F" />
              ) : (
                <View style={styles.buttonContent}>
                  <Image
                    source={GOOGLE_LOGO}
                    style={styles.googleLogo}
                    resizeMode="contain"
                  />
                  <Text style={styles.primaryButtonText} numberOfLines={1}>
                    Sign in with Google
                  </Text>
                </View>
              )}
            </Pressable>
          </View>

          <Text style={styles.footerCaption}>
            Syncs projects, vault &amp; learning across devices
          </Text>
        </View>
      </View>

      {/* Post-Google Sign-In Username Pop-up */}
      <Modal
        visible={nameModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setNameModalVisible(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}>
          <View style={styles.nameCard}>
            <Text style={styles.nameTitle}>Add your name</Text>
            <Text style={styles.nameSubtitle}>
              This will appear on your home screen and profile.
            </Text>

            <TextInput
              value={nameDraft}
              onChangeText={(val) => {
                setNameDraft(val);
                if (nameError) setNameError(null);
              }}
              placeholder="Enter your name..."
              placeholderTextColor="#94A3B8"
              autoFocus
              autoCapitalize="words"
              returnKeyType="done"
              onSubmitEditing={() => void handleSaveName()}
              style={[styles.nameInput, nameError && styles.nameInputError]}
            />
            {nameError ? <Text style={styles.nameErrorText}>{nameError}</Text> : null}

            <View style={styles.nameSaveBtn}>
              <Pressable
                onPress={() => void handleSaveName()}
                style={styles.buttonFill}
                accessibilityRole="button"
                accessibilityLabel="Save name and continue">
                <Text style={styles.primaryButtonText}>Continue</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
    borderRadius: 999,
    backgroundColor: '#F1F2F4',
    borderWidth: 1,
    borderColor: '#E2E4E9',
    overflow: 'hidden',
  },
  skipInner: {
    paddingHorizontal: 15,
    paddingVertical: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  middleSection: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 12,
  },
  slideWrapper: {
    paddingHorizontal: 22,
  },
  heroCard: {
    width: '100%',
    borderRadius: 26,
    backgroundColor: '#F4F7FB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  heroPressFill: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  copySection: {
    paddingHorizontal: 22,
    marginTop: 24,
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
    paddingTop: 8,
    gap: 10,
  },
  buttonFill: {
    flex: 1,
    width: '100%',
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  primaryButton: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    backgroundColor: '#B4E1FA',
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#7CC8F2',
    overflow: 'hidden',
  },
  googleLogo: {
    width: 20,
    height: 20,
  },
  primaryButtonText: {
    fontSize: 15,
    lineHeight: 20,
    fontFamily: UI_FONT_MEDIUM,
    color: '#1F1F1F',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  footerCaption: {
    marginTop: 4,
    textAlign: 'center',
    fontSize: 11,
    color: '#64748B',
    fontFamily: MONO_FONT,
    letterSpacing: -0.3,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  nameCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 22,
    gap: 10,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
  nameTitle: {
    fontSize: 26,
    fontFamily: DISPLAY_FONT,
    color: '#111827',
  },
  nameSubtitle: {
    fontSize: 13.5,
    lineHeight: 20,
    fontFamily: UI_FONT,
    color: '#64748B',
    marginBottom: 4,
  },
  nameInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 15,
    fontFamily: UI_FONT,
    color: '#0F172A',
  },
  nameInputError: {
    borderColor: '#EF4444',
  },
  nameErrorText: {
    fontSize: 12,
    fontFamily: UI_FONT,
    color: '#DC2626',
  },
  nameSaveBtn: {
    marginTop: 4,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#B4E1FA',
    borderWidth: 1,
    borderColor: '#7CC8F2',
    overflow: 'hidden',
  },
});
