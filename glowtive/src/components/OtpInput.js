import React, { useRef } from 'react';
import { View, TextInput, Pressable, Text, StyleSheet } from 'react-native';
import { colors, fonts } from '../theme';

// 4 boxes backed by one hidden input — supports typing, paste and backspace
export default function OtpInput({ value, onChange, length = 4 }) {
  const ref = useRef(null);
  const digits = value.split('');

  return (
    <Pressable onPress={() => ref.current?.focus()} style={styles.row}>
      {Array.from({ length }).map((_, i) => {
        const active = i === Math.min(value.length, length - 1);
        return (
          <View key={i} style={[styles.box, active && styles.boxActive]}>
            <Text style={styles.digit}>{digits[i] || ''}</Text>
          </View>
        );
      })}
      <TextInput
        ref={ref}
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={length}
        autoFocus
        style={styles.hidden}
        caretHidden
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  box: {
    width: 68,
    height: 68,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DCDCE0',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  boxActive: { borderColor: colors.primary },
  digit: { fontFamily: fonts.regular, fontSize: 28, color: colors.text },
  hidden: { position: 'absolute', width: 1, height: 1, opacity: 0 },
});
