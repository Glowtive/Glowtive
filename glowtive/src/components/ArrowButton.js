import React from 'react';
import { Pressable, StyleSheet, View, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { colors, gradient } from '../theme';

// Pill "→" submit button used on Sign up / Sign in / Reset password
export default function ArrowButton({ onPress, disabled, loading, style }) {
  return (
    <View style={[styles.glow, style]}>
      <Pressable
        onPress={onPress}
        disabled={disabled || loading}
        style={({ pressed }) => [{ opacity: disabled ? 0.5 : 1, transform: [{ scale: pressed ? 0.95 : 1 }] }]}
      >
        <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.btn}>
          {loading ? <ActivityIndicator color={colors.white} /> : <Feather name="arrow-right" size={28} color={colors.white} />}
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  glow: {
    alignSelf: 'center',
    borderRadius: 28,
    shadowColor: colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  btn: { width: 80, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
});
