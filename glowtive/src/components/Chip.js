import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, fonts } from '../theme';

// Removable tag (added allergy ingredient)
export default function Chip({ label, onRemove }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.text}>{label}</Text>
      {onRemove && (
        <Pressable onPress={onRemove} hitSlop={8}>
          <Feather name="x" size={14} color={colors.primary} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.lavenderSoft,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  text: { fontFamily: fonts.medium, fontSize: 13, color: colors.primary },
});
