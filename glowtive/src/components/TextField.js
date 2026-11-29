import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts } from '../theme';

// Labelled input with optional password eye toggle, right icon button and error message
export default function TextField({
  label,
  error,
  secure,
  rightIcon,
  onRightPress,
  style,
  inputStyle,
  ...inputProps
}) {
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);

  return (
    <View style={style}>
      {!!label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.box,
          focused && styles.boxFocused,
          !!error && styles.boxError,
        ]}
      >
        <TextInput
          placeholderTextColor={colors.placeholder}
          secureTextEntry={secure && hidden}
          autoCapitalize="none"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, inputStyle]}
          {...inputProps}
        />
        {secure && (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={10} style={styles.iconBtn}>
            <Ionicons name={hidden ? 'eye' : 'eye-off'} size={20} color={colors.text} />
          </Pressable>
        )}
        {!secure && rightIcon && (
          <Pressable onPress={onRightPress} hitSlop={10} style={styles.iconBtn}>
            <Ionicons name={rightIcon} size={24} color={colors.text} />
          </Pressable>
        )}
      </View>
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontFamily: fonts.regular, fontSize: 14, color: colors.label, marginBottom: 8 },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    backgroundColor: colors.white,
    paddingHorizontal: 16,
  },
  boxFocused: { borderColor: colors.primary },
  boxError: { borderColor: colors.error },
  input: {
    flex: 1,
    height: '100%',
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
    paddingHorizontal: 12,
    outlineStyle: 'none',
  },
  iconBtn: { paddingLeft: 8 },
  error: { fontFamily: fonts.semibold, fontSize: 12, color: colors.error, marginTop: 8, marginLeft: 2 },
});
