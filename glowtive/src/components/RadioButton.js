import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '../theme';

// Single radio circle ("Component 7")
export default function RadioButton({ selected, onPress, size = 24 }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      style={[styles.outer, { width: size, height: size, borderRadius: size / 2 }, selected && styles.outerOn]}
    >
      {selected && (
        <View style={{ width: size * 0.42, height: size * 0.42, borderRadius: size, backgroundColor: colors.lavender }} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderWidth: 1.5,
    borderColor: colors.iconGray,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  outerOn: { borderColor: colors.lavender, backgroundColor: colors.lavenderSoft },
});
