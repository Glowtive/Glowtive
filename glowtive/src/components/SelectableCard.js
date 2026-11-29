import React from 'react';
import { Pressable, Text, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { colors, fonts } from '../theme';

// Choice card ("Skincare", "organic", "Cosmetics") with a check badge when selected
export default function SelectableCard({ label, icon = 'spa', selected, onPress, style, size = 'md' }) {
  const lg = size === 'lg';
  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, lg && styles.cardLg, selected && styles.cardSelected, style]}
    >
      {selected && (
        <View style={styles.badge}>
          <Feather name="check" size={12} color={colors.white} />
        </View>
      )}
      <MaterialCommunityIcons name={icon} size={lg ? 32 : 30} color={colors.icon} />
      <Text style={styles.label} numberOfLines={1}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 100,
    height: 104,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  cardLg: { width: 138, height: 140, gap: 14 },
  cardSelected: { borderColor: colors.primary, backgroundColor: '#FCFAFF' },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontFamily: fonts.medium, fontSize: 15, color: colors.text },
});
