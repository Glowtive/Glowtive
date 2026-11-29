import React from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { imageUri } from '../api/client';
import { colors, fonts } from '../theme';

export const formatPrice = (p) => (p == null ? 'Price not available' : `${Number(p).toFixed(2)} SAR`);
export const categoryIcon = (c) => (c === 'skincare' ? 'spa' : 'lipstick');

// List row in Search results / Home history
export default function ProductCard({ product, onPress, subtitle, showSafety }) {
  const uri = imageUri(product.imageUrl);
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { backgroundColor: '#FAF8FF' }]}>
      {uri ? (
        <Image source={{ uri }} style={styles.image} resizeMode="contain" />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <MaterialCommunityIcons name={categoryIcon(product.category)} size={30} color="#B9A6EE" />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{product.brand} {product.name}</Text>
        <Text style={styles.variant}>{subtitle || product.type}</Text>
        <Text style={styles.price}>{formatPrice(product.price)}</Text>
        {showSafety && (
          // alternatives never contain the user's allergens (FR-5.2)
          <View style={styles.safeBox}>
            <Text style={styles.safeTitle}>✓ Safe for you</Text>
            <Text style={styles.safeText}>
              {product.irritants?.length ? `No known allergens · contains ${product.irritants.join(', ').toLowerCase()}` : 'No known allergens detected'}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}


const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#DDDDE2',
    borderRadius: 8,
    backgroundColor: colors.white,
    marginBottom: 12,
  },
  image: { width: 80, height: 80, borderRadius: 6, backgroundColor: '#F4F4F6' },
  placeholder: { backgroundColor: '#F3EEFD', alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 21, color: colors.text },
  variant: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted, marginTop: 4 },
  price: { fontFamily: fonts.medium, fontSize: 14, color: colors.text, marginTop: 6 },
  safeBox: { backgroundColor: '#9EE0A9', borderRadius: 6, paddingVertical: 5, paddingHorizontal: 8, marginTop: 8 },
  safeTitle: { fontFamily: fonts.semibold, fontSize: 11, color: '#14532D' },
  safeText: { fontFamily: fonts.regular, fontSize: 10, color: '#14532D', marginTop: 1 },
});
