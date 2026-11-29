import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, Pressable, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ProgressNextButton } from '../components';
import { colors, fonts } from '../theme';
import { onboarding } from '../api/client';

const SLIDES = [
  {
    key: 'safe',
    image: require('../../assets/images/onboarding1.png'),
    title: 'Safe for Your Skin',
    text: 'Avoid products with ingredients you’re allergic to and shop with confidence.',
  },
  {
    key: 'alternatives',
    image: require('../../assets/images/onboarding2.png'),
    title: 'Find Better Alternatives',
    text: 'Discover cheaper and organic alternatives tailored just for you.',
  },
  {
    key: 'detection',
    image: require('../../assets/images/onboarding3.png'),
    title: 'Smart Product Detection',
    text: 'Snap or upload any product and let AI instantly recognize it.',
  },
];

export default function OnboardingScreen({ navigation, route }) {
  const { width } = useWindowDimensions();
  const listRef = useRef(null);
  const [index, setIndex] = useState(0);

  const finish = () => {
    onboarding.markSeen();
    navigation.replace(route.params?.signedIn ? 'Main' : 'Welcome'); // signed in → main page
  };

  const next = () => {
    if (index < SLIDES.length - 1) {
      listRef.current?.scrollToIndex({ index: index + 1, animated: true });
      setIndex(index + 1);
    } else {
      finish();
    }
  };

  const onScrollEnd = (e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width));

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Pressable onPress={finish} hitSlop={12}>
          <Text style={styles.skip}>Skip</Text>
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(s) => s.key}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <Image source={item.image} style={{ width, height: width / (923 / 870) }} resizeMode="contain" />
            <View style={styles.textBlock}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.text}>{item.text}</Text>
            </View>
          </View>
        )}
      />

      <View style={styles.footer}>
        <ProgressNextButton progress={(index + 1) / SLIDES.length} onPress={next} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  header: { alignItems: 'flex-end', paddingHorizontal: 28, paddingTop: 12, height: 44 },
  skip: { fontFamily: fonts.medium, fontSize: 18, color: colors.skip },
  slide: { flex: 1, justifyContent: 'center' },
  textBlock: { alignItems: 'center', paddingHorizontal: 32, marginTop: 28 },
  title: { fontFamily: fonts.bold, fontSize: 26, color: colors.text, textAlign: 'center' },
  text: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 24,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 14,
  },
  footer: { alignItems: 'center', paddingBottom: 28, paddingTop: 12 },
});
