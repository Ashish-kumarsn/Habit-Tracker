// src/screens/RegisterScreen.js
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView,
  Platform, ActivityIndicator, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useAuth }  from '../context/AuthContext';
import { spacing, radius } from '../constants/spacing';
import { textPresets, fontWeight, fontSize } from '../constants/typography';

const RegisterScreen = ({ onGoLogin }) => {
  const { theme }    = useTheme();
  const { register } = useAuth();
  const insets       = useSafeAreaInsets();

  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);

  const handleRegister = async () => {
    if (!email || !password)
      return Alert.alert('Error', 'Please enter email and password');
    if (password.length < 6)
      return Alert.alert('Error', 'Password must be at least 6 characters');
    try {
      setLoading(true);
      await register(email.trim(), password, name.trim());
    } catch (err) {
      Alert.alert('Register Failed', err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.screen, { backgroundColor: theme.bg.primary }]}
    >
      <View style={[styles.inner, { paddingTop: insets.top + spacing['3xl'] }]}>

        <Text style={[styles.title, { color: theme.text.primary }]}>Create Account</Text>
        <Text style={[styles.sub,   { color: theme.text.tertiary }]}>Start building better habits</Text>

        <View style={styles.form}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Display Name (optional)"
            placeholderTextColor={theme.text.muted}
            style={[styles.input, { backgroundColor: theme.bg.secondary, borderColor: theme.border.default, color: theme.text.primary }]}
          />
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
            placeholder="Password (min 6 characters)"
            placeholderTextColor={theme.text.muted}
            secureTextEntry
            style={[styles.input, { backgroundColor: theme.bg.secondary, borderColor: theme.border.default, color: theme.text.primary }]}
          />

          <TouchableOpacity
            onPress={handleRegister}
            disabled={loading}
            style={[styles.btn, { backgroundColor: theme.accent.primary }]}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.btnText}>Create Account</Text>
            }
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={onGoLogin} style={styles.switchRow}>
          <Text style={[styles.switchText, { color: theme.text.tertiary }]}>
            Already have an account?{'  '}
            <Text style={{ color: theme.accent.primary, fontWeight: fontWeight.semibold }}>
              Sign In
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
  title:  { ...textPresets.h2, marginBottom: spacing.xs },
  sub:    { ...textPresets.body, marginBottom: spacing['3xl'] },
  form:   { width: '100%', gap: spacing.md },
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
  btnText:   { ...textPresets.button, color: '#fff' },
  switchRow: { marginTop: spacing.xl },
  switchText: { ...textPresets.body },
});

export default RegisterScreen;