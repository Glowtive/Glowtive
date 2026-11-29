import React from 'react';
import { Pressable, Text, StyleSheet, View, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradient, fonts } from '../theme';

// Full-width pill button with purple gradient + soft glow ("continue", "Verify", ...)
export default function PrimaryButton({ title, onPress, style, disabled, loading, height = 58, textStyle }) {
  disabled = disabled || loading;
  return (
    <View style={[styles.glow, disabled && styles.noGlow, style]}>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        style={({ pressed }) => [{ opacity: disabled && !loading ? 0.5 : pressed ? 0.85 : 1 }]}
      >
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.button, { height, borderRadius: height / 2 }]}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={[styles.text, textStyle]}>{title}</Text>}
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  glow: {
    borderRadius: 40,
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  noGlow: { shadowOpacity: 0, elevation: 0 },
  button: { alignItems: 'center', justifyContent: 'center' },
  text: { color: colors.white, fontSize: 17, fontFamily: fonts.semibold, letterSpacing: 0.6 },
});
