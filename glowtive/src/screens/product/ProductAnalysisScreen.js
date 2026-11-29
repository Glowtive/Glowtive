import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenHeader, BottomTabBar, PrimaryButton } from '../../components';
import { categoryIcon } from '../../components/ProductCard';
import { api, imageUri } from '../../api/client';
import { useApp } from '../../context/AppContext';
import { colors, fonts } from '../../theme';

const unique = (arr) => [...new Set(arr)];
const join = (arr) => (arr.length > 1 ? `${arr.slice(0, -1).join(', ')} and ${arr[arr.length - 1]}` : arr[0]);

/*
  Product analysis page (Table 62) — shown after the AI recognized the scanned product.
  FR-2.4  view the ingredients extracted from the product image
  FR-4.1  request an analysis of the ingredients        (done automatically when the page opens)
  FR-4.2  view the analyzed product ingredients
  FR-4.3  check whether the product contains ingredients that match the allergy information
  FR-4.4  view the ingredients that may cause allergies or skin sensitivity
  FR-5.1  request alternative products                  ("Find alternatives" button)
*/
export default function ProductAnalysisScreen({ navigation, route }) {
  const { productId, photoUri } = route.params;
  const { allergies } = useApp();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  // FR-4.1: the analysis is requested automatically as soon as the photo is processed
  // (server compares the extracted ingredients with the user's allergy list)
  useFocusEffect(useCallback(() => {
    let alive = true;
    api.product(productId)
      .then((d) => alive && (setData(d), setError(null)))
      .catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [productId, allergies.join('|')]));

  const goTab = (tab) => (tab === 'scan' ? navigation.navigate('Scanner') : navigation.navigate('Main', { tab }));

  if (!data) {
    return (
      <SafeAreaView style={[styles.root, styles.center]}>
        {error ? <Text style={styles.errorText}>{error}</Text> : <ActivityIndicator color={colors.primary} size="large" />}
      </SafeAreaView>
    );
  }

  const { product, analysis } = data;
  const uri = photoUri ? imageUri(photoUri) : imageUri(product.imageUrl);
  const allergenSet = new Set(analysis.allergens.map((a) => a.ingredient));
  const allergens = unique(analysis.allergens.map((a) => a.ingredient));

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ScreenHeader title="Search results" onBack={navigation.goBack} />
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
          <View style={styles.hero}>
            {uri ? (
              <Image source={{ uri }} style={styles.heroImg} resizeMode="contain" />
            ) : (
              <View style={styles.heroPh}><MaterialCommunityIcons name={categoryIcon(product.category)} size={56} color="#B7A4EC" /></View>
            )}
          </View>

          <View style={styles.sheet}>
            <Text style={styles.brand}>{product.brand}</Text>
            <Text style={styles.name}>{product.name}</Text>

            {/* FR-2.4 extracted ingredients */}
            <Text style={styles.section}>Extracted ingredients</Text>
            {product.ingredients.length ? (
              <View style={styles.chips}>
                {product.ingredients.map((i, idx) => {
                  const bad = allergenSet.has(i);
                  return (
                    <View key={`${i}-${idx}`} style={[styles.chip, bad && styles.chipBad]}>
                      {bad && <Ionicons name="alert-circle" size={13} color={colors.error} />}
                      <Text style={[styles.chipText, bad && { color: colors.error }]}>{i}</Text>
                    </View>
                  );
                })}
              </View>
            ) : (
              <Text style={styles.muted}>The ingredients of this product could not be extracted from the image.</Text>
            )}

            <>
                {/* FR-4.2 / 4.3 / 4.4 analysis result */}
                <Text style={styles.section}>Analysis result</Text>
                {allergens.length > 0 ? (
                  <Alert icon="warning" danger title="Allergy match found"
                    text={`This product contains ${join(allergens)}, which matches your allergy information.`} />
                ) : allergies.length > 0 ? (
                  <Alert icon="checkmark-circle" title="No allergy match"
                    text={`None of the ingredients match your allergy information (${allergies.join(', ')}).`} />
                ) : null}
                {analysis.safe && allergies.length > 0 && (
                  <Alert icon="checkmark-circle" title="Safe for you" text="No allergens or common irritants were found." />
                )}
                {/* warning: the results may not be 100% accurate */}
                <Alert icon="warning" danger title="Warning"
                  text="Please note that these results may not be 100% accurate. Always check the product label and consult a dermatologist if you are unsure." />

                {/* FR-5.1 request alternatives */}
                <PrimaryButton
                  title="Find alternatives"
                  height={52}
                  style={{ marginTop: 24 }}
                  onPress={() => navigation.navigate('SearchResults', { productId: product.id })}
                />
            </>
          </View>
        </ScrollView>
      </SafeAreaView>
      <BottomTabBar active="home" onChange={goTab} />
    </View>
  );
}

function Alert({ icon, title, text, danger }) {
  return (
    <View style={[styles.alert, danger ? styles.alertDanger : styles.alertSafe]}>
      <Ionicons name={icon} size={18} color={danger ? '#F4B400' : colors.success} />
      <View style={{ flex: 1 }}>
        <Text style={styles.alertTitle}>{title}</Text>
        <Text style={styles.alertText}>{text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#E9E4F8' },
  center: { alignItems: 'center', justifyContent: 'center', padding: 30 },
  errorText: { fontFamily: fonts.medium, fontSize: 15, color: colors.error, textAlign: 'center' },
  hero: { height: 250, alignItems: 'center', justifyContent: 'flex-end' },
  heroImg: { width: 230, height: 220, marginBottom: 16 },
  heroPh: { width: 160, height: 160, borderRadius: 24, backgroundColor: '#DCD4F2', alignItems: 'center', justifyContent: 'center', marginBottom: 30 },
  sheet: {
    flexGrow: 1, backgroundColor: colors.white, borderTopLeftRadius: 40, borderTopRightRadius: 40,
    paddingHorizontal: 30, paddingTop: 36, paddingBottom: 32,
  },
  brand: { fontFamily: fonts.semibold, fontSize: 26, color: colors.text },
  name: { fontFamily: fonts.semibold, fontSize: 15, color: '#5A5A66', marginTop: 4 },
  meta: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted, marginTop: 6 },
  section: { fontFamily: fonts.semibold, fontSize: 16, color: colors.text, marginTop: 26, marginBottom: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.lavenderSoft, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 12 },
  chipBad: { backgroundColor: '#FDECEC', borderWidth: 1, borderColor: '#F3A5A5' },
  chipText: { fontFamily: fonts.medium, fontSize: 13, color: colors.primary },
  muted: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
  alert: { flexDirection: 'row', gap: 10, borderWidth: 1, borderRadius: 8, padding: 14, marginBottom: 12 },
  alertDanger: { borderColor: '#F0303A', backgroundColor: '#FAFAFA' },
  alertSafe: { borderColor: '#9FD9B4', backgroundColor: '#F4FBF6' },
  alertTitle: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  alertText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: '#3A3A45', marginTop: 2 },
});
