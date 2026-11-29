import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';

// Home / Scan / Profile bar. Inactive = gray, active = lavender.
export const TABS = [
  { key: 'home', icon: 'home', activeIcon: 'home' },
  { key: 'scan', icon: 'scan-helper', activeIcon: 'scan-helper' },
  { key: 'profile', icon: 'account-box-outline', activeIcon: 'account-box-outline' },
];

export default function BottomTabBar({ active = 'home', onChange, tabs = TABS }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 14) }]}>
      {tabs.map((t) => {
        const on = t.key === active;
        return (
          <Pressable key={t.key} onPress={() => onChange?.(t.key)} style={styles.item} hitSlop={8}>
            <MaterialCommunityIcons
              name={on ? t.activeIcon : t.icon}
              size={26}
              color={on ? '#B9A6EE' : '#B4BCC8'}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -6 },
    elevation: 12,
  },
  item: { padding: 6, width: 70, alignItems: 'center' },
});
