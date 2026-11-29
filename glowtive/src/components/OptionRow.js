import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import RadioButton from './RadioButton';
import { colors, fonts } from '../theme';

// Bordered row with radio ("No allergies" / "Yes, I have allergies")
export default function OptionRow({ label, selected, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.row, selected && styles.rowOn]}>
      <RadioButton selected={selected} onPress={onPress} size={22} />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    backgroundColor: colors.white,
    paddingHorizontal: 26,
    gap: 26,
  },
  rowOn: { borderColor: colors.lavender, backgroundColor: '#FCFAFF' },
  label: { fontFamily: fonts.regular, fontSize: 16, color: colors.textMuted },
});
