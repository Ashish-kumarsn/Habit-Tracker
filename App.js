// App.js
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  StatusBar,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ThemeProvider, useTheme }  from './src/context/ThemeContext';
import { AuthProvider, useAuth }    from './src/context/AuthContext';
import { HabitProvider }            from './src/context/HabitContext';
import BottomTabs                   from './src/navigation/BottomTabs';
import EditHabitScreen              from './src/screens/EditHabitScreen';
import LoginScreen                  from './src/screens/LoginScreen';
import RegisterScreen               from './src/screens/RegisterScreen';

const Stack = createNativeStackNavigator();

// ─── Splash screen ────────────────────────────────────────────────────────────

const SplashScreen = ({ onDone }) => {
  const scaleAnim   = useRef(new Animated.Value(0.6)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const exitAnim    = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(scaleAnim,   { toValue: 1,    tension: 80,  friction: 8, useNativeDriver: true }),
        Animated.timing(opacityAnim, { toValue: 1,    duration: 400,             useNativeDriver: true }),
      ]),
      Animated.delay(900),
      Animated.parallel([
        Animated.timing(exitAnim,  { toValue: 0,    duration: 350,             useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1.15, tension: 100, friction: 8, useNativeDriver: true }),
      ]),
    ]).start(() => onDone());
  }, []);

  return (
    <Animated.View style={[styles.splash, { opacity: exitAnim }]}>
      <Animated.View style={{ transform: [{ scale: scaleAnim }], opacity: opacityAnim, alignItems: 'center', gap: 16 }}>
        <View style={styles.splashIconWrap}>
          <Text style={styles.splashIcon}>🏆</Text>
        </View>
        <Text style={styles.splashTitle}>HabitFlow</Text>
        <Text style={styles.splashSub}>Build your best self</Text>
      </Animated.View>
    </Animated.View>
  );
};

// ─── Auth screens wrapper (login / register toggle) ───────────────────────────

const AuthScreens = () => {
  const [showRegister, setShowRegister] = useState(false);
  return showRegister
    ? <RegisterScreen onGoLogin={() => setShowRegister(false)} />
    : <LoginScreen    onGoRegister={() => setShowRegister(true)} />;
};

// ─── Root navigator (shown after login) ──────────────────────────────────────

const RootNavigator = () => {
  const { theme, isDark } = useTheme();

  return (
    <>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.bg.primary}
        translucent={Platform.OS === 'android'}
      />
      <NavigationContainer
        theme={{
          dark: isDark,
          colors: {
            primary:      theme.accent.primary,
            background:   theme.bg.primary,
            card:         theme.bg.secondary,
            text:         theme.text.primary,
            border:       theme.border.default,
            notification: theme.accent.tertiary,
          },
          fonts: {
            regular: { fontFamily: 'System', fontWeight: '400' },
            medium:  { fontFamily: 'System', fontWeight: '500' },
            bold:    { fontFamily: 'System', fontWeight: '700' },
            heavy:   { fontFamily: 'System', fontWeight: '900' },
          },
        }}
      >
        <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
          <Stack.Screen name="Main" component={BottomTabs} />
          <Stack.Screen
            name="EditHabit"
            component={EditHabitScreen}
            options={{
              animation: 'slide_from_bottom',
              gestureEnabled: true,
              gestureDirection: 'vertical',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
};

// ─── App shell: decides splash → auth → app ───────────────────────────────────

const AppShell = () => {
  const { theme }                   = useTheme();
  const { user, isLoading }         = useAuth();
  const [splashDone, setSplashDone] = useState(false);

  // Show splash while animating; keep it up while token check runs
  if (!splashDone || isLoading) {
    return (
      <View style={[styles.splashBg, { backgroundColor: theme.bg.primary }]}>
        <SplashScreen onDone={() => setSplashDone(true)} />
        {splashDone && isLoading && (
          <ActivityIndicator
            style={StyleSheet.absoluteFill}
            color={theme.accent.primary}
          />
        )}
      </View>
    );
  }

  // Not logged in → show auth screens (no HabitProvider needed)
  if (!user) return <AuthScreens />;

  // Logged in → wrap app in HabitProvider so habits load per-user
  return (
    <HabitProvider>
      <RootNavigator />
    </HabitProvider>
  );
};

// ─── Root export ──────────────────────────────────────────────────────────────

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <AppShell />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  splashBg: { flex: 1 },
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashIconWrap: {
    width: 96, height: 96,
    borderRadius: 28,
    backgroundColor: 'rgba(124,111,247,0.18)',
    borderWidth: 1.5,
    borderColor: 'rgba(124,111,247,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7C6FF7',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 12,
  },
  splashIcon:  { fontSize: 48 },
  splashTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: '#F0F0FF',
    letterSpacing: -0.8,
  },
  splashSub: {
    fontSize: 15,
    color: '#60607A',
    letterSpacing: 0.4,
    fontWeight: '500',
  },
});