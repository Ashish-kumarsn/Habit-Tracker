// src/navigation/BottomTabs.js
import React, { useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import HomeScreen    from '../screens/HomeScreen';
import StatsScreen   from '../screens/StatsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { spacing, radius, layout } from '../constants/spacing';
import { textPresets, fontWeight, fontSize } from '../constants/typography';

const Tab = createBottomTabNavigator();

// ─── Tab config ───────────────────────────────────────────────────────────────

const TABS = [
  { name: 'Home',    label: 'Today',    icon: '🏠', activeIcon: '🏡' },
  { name: 'Stats',   label: 'Stats',    icon: '📊', activeIcon: '📈' },
  { name: 'Profile', label: 'Profile',  icon: '👤', activeIcon: '👑' },
];

// ─── Custom tab button ────────────────────────────────────────────────────────

const TabButton = ({ tab, isFocused, onPress, theme }) => {
  const scaleAnim  = useRef(new Animated.Value(1)).current;
  const dotAnim    = useRef(new Animated.Value(isFocused ? 1 : 0)).current;
  const glowAnim   = useRef(new Animated.Value(isFocused ? 1 : 0)).current;

  // Animate dot + glow when focus changes
  React.useEffect(() => {
    Animated.parallel([
      Animated.spring(dotAnim, { toValue: isFocused ? 1 : 0, tension: 120, friction: 8, useNativeDriver: true }),
      Animated.timing(glowAnim, { toValue: isFocused ? 1 : 0, duration: 250, useNativeDriver: true }),
    ]).start();
  }, [isFocused]);

  const handlePress = () => {
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 0.80, tension: 300, friction: 6, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1,    tension: 200, friction: 5, useNativeDriver: true }),
    ]).start();
    onPress();
  };

  const dotScale = dotAnim.interpolate({ inputRange: [0,1], outputRange: [0, 1] });
  const labelOpacity = dotAnim.interpolate({ inputRange: [0,1], outputRange: [0.5, 1] });

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={1}
      style={styles.tabButton}
      accessibilityRole="button"
      accessibilityLabel={tab.label}
    >
      <Animated.View style={[styles.tabInner, { transform: [{ scale: scaleAnim }] }]}>
        {/* Glow bg when active */}
        <Animated.View
          style={[
            styles.tabGlow,
            {
              backgroundColor: theme.tabBar.active + '20',
              opacity: glowAnim,
              transform: [{ scale: dotAnim.interpolate({ inputRange: [0,1], outputRange: [0.6, 1] }) }],
            },
          ]}
        />
        {/* Icon */}
        <Text style={styles.tabIcon}>
          {isFocused ? tab.activeIcon : tab.icon}
        </Text>
        {/* Label */}
        <Animated.Text
          style={[
            styles.tabLabel,
            {
              color: isFocused ? theme.tabBar.active : theme.tabBar.inactive,
              opacity: labelOpacity,
              fontWeight: isFocused ? fontWeight.semibold : fontWeight.regular,
            },
          ]}
        >
          {tab.label}
        </Animated.Text>
        {/* Active dot indicator */}
        <Animated.View
          style={[
            styles.tabDot,
            {
              backgroundColor: theme.tabBar.active,
              transform: [{ scale: dotScale }],
              opacity: dotAnim,
            },
          ]}
        />
      </Animated.View>
    </TouchableOpacity>
  );
};

// ─── Custom tab bar ───────────────────────────────────────────────────────────

const CustomTabBar = ({ state, navigation }) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.tabBar,
        {
          backgroundColor: theme.tabBar.bg,
          borderTopColor: theme.tabBar.border,
          paddingBottom: insets.bottom || spacing.sm,
          height: layout.tabBarHeight + (insets.bottom || 0),
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const tab = TABS.find((t) => t.name === route.name);
        if (!tab) return null;
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TabButton
            key={route.key}
            tab={tab}
            isFocused={isFocused}
            onPress={onPress}
            theme={theme}
          />
        );
      })}
    </View>
  );
};

// ─── Bottom tabs navigator ────────────────────────────────────────────────────

const BottomTabs = () => {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home"    component={HomeScreen}    />
      <Tab.Screen name="Stats"   component={StatsScreen}   />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: spacing.sm,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabInner: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    position: 'relative',
  },
  tabGlow: {
    position: 'absolute',
    width: 52, height: 52,
    borderRadius: 26,
    top: -6,
  },
  tabIcon: {
    fontSize: 22,
    lineHeight: 26,
  },
  tabLabel: {
    fontSize: fontSize.xxs,
    letterSpacing: 0.4,
  },
  tabDot: {
    width: 4, height: 4,
    borderRadius: 2,
    marginTop: 1,
  },
});

export default BottomTabs;