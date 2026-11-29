import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors } from '../theme';

// Rounded square checkbox ("Component 8")
export default function CheckBox({ checked, onPress, size = 24 }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      style={[styles.box, { width: size, height: size }, checked && styles.boxOn]}
    >
      {checked && <Feather name="check" size={size * 0.65} color={colors.white} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.iconGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.lavender, borderColor: colors.lavender },
});
