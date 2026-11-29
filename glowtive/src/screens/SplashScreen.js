import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Image, useWindowDimensions } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { StatusBar } from 'expo-status-bar';
import { colors } from '../theme';
import { useApp } from '../context/AppContext';

// 1) dark radial background  2) white fades in with the Glowtive logo
// 3) the 3 onboarding pages are shown every time the app opens (with Skip), then Welcome or the main page
export default function SplashScreen({ navigation }) {
  const { width, height } = useWindowDimensions();
  const whiteOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.85)).current;
  const logoW = Math.min(width * 0.6, 280); // fixed size so it never gets zoomed/cropped

  const { restoreSession } = useApp();

  useEffect(() => {
    const session = restoreSession().catch(() => false);
    Animated.sequence([
      Animated.delay(900),
      Animated.parallel([
        Animated.timing(whiteOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.spring(logoScale, { toValue: 1, friction: 6, useNativeDriver: true }),
      ]),
      Animated.delay(1300),
    ]).start(async () => navigation.replace('Onboarding', { signedIn: await session }));
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="glow" cx="50%" cy="45%" rx="60%" ry="35%">
            <Stop offset="0" stopColor={colors.darkGlow} />
            <Stop offset="1" stopColor={colors.darkBg} />
          </RadialGradient>
        </Defs>
        <Rect width={width} height={height} fill="url(#glow)" />
      </Svg>

      <Animated.View style={[StyleSheet.absoluteFill, styles.white, { opacity: whiteOpacity }]}>
        <Animated.Image
          source={require('../../assets/images/logo.png')}
          style={{ width: logoW, height: logoW * (397 / 519), transform: [{ scale: logoScale }] }}
          resizeMode="contain"
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.darkBg },
  white: { backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
});
