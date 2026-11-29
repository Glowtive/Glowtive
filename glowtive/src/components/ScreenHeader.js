import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, fonts } from '../theme';

// Back arrow + centered title + optional right action ("Skip")
export default function ScreenHeader({ title, onBack, rightText, onRightPress, divider }) {
  return (
    <View style={[styles.row, divider && styles.divider]}>
      <View style={styles.side}>
        {onBack && (
          <Pressable onPress={onBack} hitSlop={12}>
            <Feather name="arrow-left" size={24} color={colors.icon} />
          </Pressable>
        )}
      </View>
      <Text style={styles.title} numberOfLines={1}>{title}</Text>
      <View style={[styles.side, { alignItems: 'flex-end' }]}>
        {rightText && (
          <Pressable onPress={onRightPress} hitSlop={12}>
            <Text style={styles.right}>{rightText}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 28, height: 56 },
  divider: { borderBottomWidth: 1, borderBottomColor: '#EEEEF2', marginHorizontal: 0, paddingBottom: 0, height: 72 },
  side: { width: 60 },
  title: { flex: 1, textAlign: 'center', fontFamily: fonts.bold, fontSize: 18, color: '#2B2B35' },
  right: { fontFamily: fonts.semibold, fontSize: 16, color: colors.skip },
});
