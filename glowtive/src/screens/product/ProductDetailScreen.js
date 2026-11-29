import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenHeader, BottomTabBar, Chip, PrimaryButton } from '../../components';
import { formatPrice, categoryIcon } from '../../components/ProductCard';
import { api, imageUri } from '../../api/client';
import { colors, fonts } from '../../theme';

const join = (arr) => (arr.length > 1 ? `${arr.slice(0, -1).join(', ')} and ${arr[arr.length - 1]}` : arr[0]);
const unique = (arr) => [...new Set(arr)];

export default function ProductDetailScreen({ navigation, route }) {
  const { productId, scanned } = route.params;
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  // reload when coming back (allergies may have changed)
  useFocusEffect(useCallback(() => {
    let alive = true;
    api.product(productId)
      .then((d) => alive && (setData(d), setError(null)))
      .catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [productId]));

  const goTab = (tab) => (tab === 'scan' ? navigation.navigate('Scanner') : navigation.navigate('Main', { tab }));

  if (!data) {
    return (
      <SafeAreaView style={[styles.root, styles.center]}>
        {error ? <Text style={styles.errorText}>{error}</Text> : <ActivityIndicator color={colors.primary} size="large" />}
      </SafeAreaView>
    );
  }

  const { product, analysis } = data;
  const uri = imageUri(product.imageUrl);
  const allergens = unique(analysis.allergens.map((a) => a.ingredient));
  const irritantGroups = unique(analysis.irritants.map((i) => i.group));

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
            <Text style={styles.type}>{product.name}{product.type ? ` · ${product.type}` : ''}</Text>
            <Text style={styles.price}>{formatPrice(product.price)}{product.organic ? '  ·  organic' : ''}</Text>

            {allergens.length > 0 && (
              <Alert icon="warning" title="Allergy warning" danger
                text={`This product contains ${join(allergens)}, which is on your allergy list.`} />
            )}
            {irritantGroups.length > 0 && (
              <Alert icon="warning" title="Warning" danger
                text={`This product contains ${join(irritantGroups)}, which may cause irritation for sensitive users.`} />
            )}
            {analysis.safe && product.ingredients.length > 0 && (
              <Alert icon="checkmark-circle" title="Safe for you" text="No allergens or common irritants were found." />
            )}

            <Text style={styles.section}>Ingredients</Text>
            {product.ingredients.length ? (
              <View style={styles.chips}>
                {product.ingredients.map((i, idx) => <Chip key={`${i}-${idx}`} label={i} />)}
              </View>
            ) : (
              <Text style={styles.muted}>The ingredient list for this product is not available yet.</Text>
            )}

            {scanned && (
              <PrimaryButton title="Find alternatives" height={52} style={{ marginTop: 32 }}
                onPress={() => navigation.navigate('SearchResults', { productId: product.id })} />
            )}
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
  hero: { height: 230, alignItems: 'center', justifyContent: 'flex-end' },
  heroImg: { width: 220, height: 210, borderRadius: 16, marginBottom: 10 },
  heroPh: { width: 160, height: 160, borderRadius: 24, backgroundColor: '#DCD4F2', alignItems: 'center', justifyContent: 'center', marginBottom: 30 },
  sheet: {
    flexGrow: 1, backgroundColor: colors.white, borderTopLeftRadius: 40, borderTopRightRadius: 40,
    paddingHorizontal: 32, paddingTop: 44, paddingBottom: 32, marginTop: -10,
  },
  brand: { fontFamily: fonts.medium, fontSize: 24, color: colors.text },
  type: { fontFamily: fonts.semibold, fontSize: 15, color: '#5A5A66', marginTop: 6 },
  price: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted, marginTop: 8 },
  alert: { flexDirection: 'row', gap: 10, borderWidth: 1, borderRadius: 8, padding: 16, marginTop: 20 },
  alertDanger: { borderColor: '#F0303A', backgroundColor: '#FAFAFA' },
  alertSafe: { borderColor: '#9FD9B4', backgroundColor: '#F4FBF6' },
  alertTitle: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  alertText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: '#3A3A45', marginTop: 2 },
  section: { fontFamily: fonts.semibold, fontSize: 16, color: colors.text, marginTop: 28, marginBottom: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  muted: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
});
