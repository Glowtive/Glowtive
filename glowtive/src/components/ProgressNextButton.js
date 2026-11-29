import React, { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View, Animated } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { colors, gradient } from '../theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const SIZE = 100;
const STROKE = 5;
const R = (SIZE - STROKE) / 2;
const CIRC = 2 * Math.PI * R;

// Round "→" button with a progress ring around it (onboarding)
// progress: 0..1
export default function ProgressNextButton({ progress = 0, onPress }) {
  const anim = useRef(new Animated.Value(progress)).current;

  useEffect(() => {
    Animated.timing(anim, { toValue: progress, duration: 400, useNativeDriver: false }).start();
  }, [progress]);

  const dashOffset = anim.interpolate({ inputRange: [0, 1], outputRange: [CIRC, 0] });

  return (
    <View style={styles.wrap}>
      <Svg width={SIZE} height={SIZE} style={StyleSheet.absoluteFill}>
        {/* track */}
        <Circle cx={SIZE / 2} cy={SIZE / 2} r={R} stroke="#EEEBF5" strokeWidth={STROKE} fill="none" />
        {/* progress */}
        <AnimatedCircle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          stroke={colors.lavender}
          strokeWidth={STROKE}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${CIRC} ${CIRC}`}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
      </Svg>
      <Pressable onPress={onPress} style={({ pressed }) => [styles.btnShadow, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
        <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.btn}>
          <Feather name="arrow-right" size={28} color={colors.white} />
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  btnShadow: {
    borderRadius: 35,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  btn: { width: 70, height: 70, borderRadius: 35, alignItems: 'center', justifyContent: 'center' },
});
