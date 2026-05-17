// src/screens/LoginScreen.js
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Animated, KeyboardAvoidingView,
  Platform, ActivityIndicator, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useAuth }  from '../context/AuthContext';
import { spacing, radius } from '../constants/spacing';
import { textPresets, fontWeight, fontSize } from '../constants/typography';

const LoginScreen = ({ onGoRegister }) => {
  const { theme }          = useTheme();
  const { login }          = useAuth();
  const insets             = useSafeAreaInsets();

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);

  const handleLogin = async () => {
    if (!email || !password)
      return Alert.alert('Error', 'Please enter email and password');
    try {
      setLoading(true);
      await login(email.trim(), password);
    } catch (err) {
      Alert.alert('Login Failed', err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.screen, { backgroundColor: theme.bg.primary }]}
    >
      <View style={[styles.inner, { paddingTop: insets.top + spacing['4xl'] }]}>

        {/* Logo */}
        <View style={[styles.logoWrap, { backgroundColor: 'rgba(124,111,247,0.18)', borderColor: 'rgba(124,111,247,0.4)' }]}>
          <Text style={styles.logoEmoji}>🏆</Text>
        </View>
        <Text style={[styles.title, { color: theme.text.primary }]}>HabitFlow</Text>
        <Text style={[styles.sub,   { color: theme.text.tertiary }]}>Sign in to continue</Text>

        {/* Inputs */}
        <View style={styles.form}>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor={theme.text.muted}
            keyboardType="email-address"
            autoCapitalize="none"
            style={[styles.input, { backgroundColor: theme.bg.secondary, borderColor: theme.border.default, color: theme.text.primary }]}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor={theme.text.muted}
            secureTextEntry
            style={[styles.input, { backgroundColor: theme.bg.secondary, borderColor: theme.border.default, color: theme.text.primary }]}
          />

          <TouchableOpacity
            onPress={handleLogin}
            disabled={loading}
            style={[styles.btn, { backgroundColor: theme.accent.primary }]}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.btnText}>Sign In</Text>
            }
          </TouchableOpacity>
        </View>

        {/* Switch to register */}
        <TouchableOpacity onPress={onGoRegister} style={styles.switchRow}>
          <Text style={[styles.switchText, { color: theme.text.tertiary }]}>
            Don't have an account?{'  '}
            <Text style={{ color: theme.accent.primary, fontWeight: fontWeight.semibold }}>
              Sign Up
            </Text>
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  inner:  { flex: 1, paddingHorizontal: spacing['3xl'], alignItems: 'center' },
  logoWrap: {
    width: 80, height: 80, borderRadius: 24,
    borderWidth: 1.5, alignItems: 'center',
    justifyContent: 'center', marginBottom: spacing.lg,
  },
  logoEmoji: { fontSize: 40 },
  title: { ...textPresets.h1, marginBottom: spacing.xs },
  sub:   { ...textPresets.body, marginBottom: spacing['4xl'] },
  form:  { width: '100%', gap: spacing.md },
  input: {
    borderRadius: radius.lg, borderWidth: 1.5,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
    fontSize: fontSize.base, height: 52,
  },
  btn: {
    borderRadius: radius.xl, height: 52,
    alignItems: 'center', justifyContent: 'center',
    marginTop: spacing.sm,
  },
  btnText: { ...textPresets.button, color: '#fff' },
  switchRow: { marginTop: spacing.xl },
  switchText: { ...textPresets.body },
});

export default LoginScreen;