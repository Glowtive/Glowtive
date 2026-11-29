import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Rect } from 'react-native-svg';
import { colors, gradient } from '../theme';

// Purple pill with a mailbox + envelope (OTP screen)
export default function MailboxIllustration() {
  return (
    <View style={styles.glow}>
      <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.pill}>
        <Svg width={110} height={90} viewBox="0 0 110 90">
          {/* post */}
          <Rect x="62" y="48" width="12" height="40" fill="#FDECEE" stroke="#1B1B2F" strokeWidth="3" />
          {/* box back (rounded top) */}
          <Path d="M44 50 V26 a20 20 0 0 1 20 -20 h14 a20 20 0 0 1 20 20 V50 Z" fill="#FDECEE" stroke="#1B1B2F" strokeWidth="3" strokeLinejoin="round" />
          {/* box front / door */}
          <Path d="M24 50 V26 a20 20 0 0 1 40 0 V50 Z" fill="#E7DCF9" stroke="#1B1B2F" strokeWidth="3" strokeLinejoin="round" />
          {/* envelope */}
          <Rect x="6" y="28" width="38" height="26" fill="#FDECEE" stroke="#1B1B2F" strokeWidth="3" />
          <Path d="M6 28 L25 44 L44 28" fill="none" stroke="#1B1B2F" strokeWidth="3" strokeLinejoin="round" />
        </Svg>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  glow: {
    alignSelf: 'center',
    borderRadius: 80,
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  pill: { width: 240, height: 160, borderRadius: 80, alignItems: 'center', justifyContent: 'center' },
});
