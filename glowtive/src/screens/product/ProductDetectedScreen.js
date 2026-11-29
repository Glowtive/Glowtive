import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Image, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ScreenHeader } from '../../components';
import { imageUri } from '../../api/client';
import { colors, fonts } from '../../theme';

// "BLUSH HOUR" — shows what the AI recognized, then moves to the details
export default function ProductDetectedScreen({ navigation, route }) {
  const { product, photoUri } = route.params;
  const image = { uri: photoUri || imageUri(product.imageUrl) };
  const next = () => navigation.replace('ProductAnalysis', { productId: product.id, photoUri });

  useEffect(() => {
    const id = setTimeout(next, 2200);
    return () => clearTimeout(id);
  }, []);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <StatusBar style="dark" />
      <ScreenHeader title="Product detected" onBack={navigation.goBack} />
      <Pressable style={styles.sheet} onPress={next}>
        <Text style={styles.name}>{product.name}</Text>
        <Image source={image} style={styles.image} resizeMode="contain" />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#E9E4F8' },
  sheet: {
    flex: 1, marginTop: 40, backgroundColor: colors.white,
    borderTopLeftRadius: 40, borderTopRightRadius: 40, alignItems: 'center', paddingTop: 30,
  },
  name: { fontFamily: fonts.bold, fontSize: 20, color: '#000', textTransform: 'uppercase' },
  image: { width: '82%', height: 420, marginTop: 40 },
});
