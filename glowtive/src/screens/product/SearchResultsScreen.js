import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { ScreenHeader, ProductCard, BottomSheet, CheckBox, PrimaryButton, BottomTabBar } from '../../components';
import { api } from '../../api/client';
import { colors, fonts } from '../../theme';

const CATEGORIES = [
  { key: 'cosmetics', label: 'Cosmetics' },
  { key: 'skincare', label: 'Skincare' },
];
// FR-6.1 cheaper · FR-6.2 organic · FR-6.3 both can be selected
const TYPES = [
  { key: 'cheaper', label: 'Cheaper' },
  { key: 'organic', label: 'Organic' },
];
const SORTS = [
  { key: 'recommended', label: 'Recommended' },
  { key: 'price_asc', label: 'Price: low to high' },
  { key: 'price_desc', label: 'Price: high to low' },
];
const PAGE = 10;

/*
  Alternative list page (Table 65) + Filter result page (Table 66)
  FR-5.1/5.3 view recommended alternatives (same product type as the scanned product)
  FR-5.2     alternatives never contain ingredients from the user's allergy list
  FR-6.1–6.4 filter by cheaper / organic / both and view the filtered list
*/
export default function SearchResultsScreen({ navigation, route }) {
  const { productId } = route.params;
  const [filters, setFilters] = useState([]);
  const [draft, setDraft] = useState([]);
  const [sort, setSort] = useState('recommended');
  const [sheet, setSheet] = useState(null); // 'filter' | 'sort'
  const [state, setState] = useState({ items: [], count: 0, page: 0, hasMore: false, loading: true, error: null, type: '', similarTypes: [] });
  const [product, setProduct] = useState(null);

  useEffect(() => { api.product(productId).then((d) => setProduct(d.product)).catch(() => {}); }, [productId]);

  const load = async (page, reset) => {
    setState((s) => ({ ...s, loading: true, error: null, ...(reset ? { items: [] } : {}) }));
    try {
      const r = await api.alternatives(productId, { filters, sort, page, limit: PAGE });
      setState((s) => ({
        items: reset ? r.results : [...s.items, ...r.results],
        count: r.count, page, hasMore: r.hasMore, loading: false, error: null, type: r.type, similarTypes: r.similarTypes || [],
      }));
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: e.message }));
    }
  };

  useEffect(() => { load(1, true); }, [productId, filters.join(','), sort]);

  const toggle = (key) => setDraft((d) => (d.includes(key) ? d.filter((x) => x !== key) : [...d, key]));
  const goTab = (tab) => (tab === 'scan' ? navigation.navigate('Scanner') : navigation.navigate('Main', { tab }));

  const header = (
    <View style={styles.listHead}>
      <Text style={styles.count}>{state.loading && !state.items.length ? 'Searching…' : `${state.count} results found`}</Text>
      <Pressable style={styles.sortBtn} onPress={() => setSheet('sort')} hitSlop={8}>
        <Ionicons name="swap-vertical" size={14} color={colors.text} />
        <Text style={styles.sortText}>Sort by</Text>
      </Pressable>
    </View>
  );

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScreenHeader title="results" onBack={navigation.goBack} />
        <View style={styles.sheet}>
          <View style={styles.toolbar}>
            <Pressable style={styles.filterBtn} onPress={() => { setDraft(filters); setSheet('filter'); }}>
              <Ionicons name="options-outline" size={18} color={colors.text} />
              <Text style={styles.filterText}>Filter</Text>
              {filters.length > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{filters.length}</Text></View>}
            </Pressable>
            {CATEGORIES.map((c) => {
              const on = product?.category === c.key;
              return (
                <View key={c.key} style={[styles.chip, on && styles.chipOn]}>
                  <Text style={[styles.chipText, on && styles.chipTextOn]}>{c.label}</Text>
                </View>
              );
            })}
          </View>
          {!!state.type && <Text style={styles.typeNote}>Alternatives for: {product ? `${product.brand} ${product.name}` : ''} ({state.type}){state.similarTypes.length ? `\nIncludes similar products: ${state.similarTypes.join(', ')}` : ''}</Text>}

          <FlatList
            data={state.items}
            keyExtractor={(p) => p.id}
            contentContainerStyle={styles.list}
            ListHeaderComponent={header}
            ListEmptyComponent={!state.loading && (
              <View style={styles.empty}>
                <Ionicons name="search-outline" size={36} color="#C9C9D3" />
                <Text style={styles.emptyTitle}>No results found</Text>
                <Text style={styles.emptyText}>{state.error || 'No safe alternatives match the selected filters.'}</Text>
              </View>
            )}
            renderItem={({ item }) => (
              <ProductCard product={item} showSafety onPress={() => navigation.push('ProductDetail', { productId: item.id })} />
            )}
            ListFooterComponent={
              state.loading ? <ActivityIndicator color={colors.primary} style={{ marginTop: 16 }} />
                : state.hasMore ? (
                  <Pressable style={styles.more} onPress={() => load(state.page + 1, false)}>
                    <Text style={styles.moreText}>Load More Results</Text>
                  </Pressable>
                ) : null
            }
          />
        </View>
      </SafeAreaView>
      <BottomTabBar active="home" onChange={goTab} />

      <BottomSheet visible={sheet === 'filter'} title="Filter Results" onClose={() => setSheet(null)}>
        <View style={styles.sheetChips}>
          {CATEGORIES.map((c) => {
            const on = product?.category === c.key;
            return (
              <View key={c.key} style={[styles.chip, on && styles.chipOn]}>
                <Text style={[styles.chipText, on && styles.chipTextOn]}>{c.label}</Text>
              </View>
            );
          })}
        </View>
        <Text style={styles.typeTitle}>Type <Text style={styles.hint}>(you can choose both)</Text></Text>
        {TYPES.map((t) => (
          <Pressable key={t.key} style={styles.radioRow} onPress={() => toggle(t.key)}>
            <CheckBox checked={draft.includes(t.key)} size={20} onPress={() => toggle(t.key)} />
            <Text style={styles.radioLabel}>{t.label}</Text>
          </Pressable>
        ))}
        <View style={styles.divider} />
        <PrimaryButton title="Apply Filters" onPress={() => { setFilters(draft); setSheet(null); }} height={48} style={styles.apply}
          textStyle={{ fontFamily: fonts.regular, fontSize: 15, letterSpacing: 0 }} />
      </BottomSheet>

      <BottomSheet visible={sheet === 'sort'} title="Sort by" onClose={() => setSheet(null)}>
        {SORTS.map((s) => (
          <Pressable key={s.key} style={styles.sortRow} onPress={() => { setSort(s.key); setSheet(null); }}>
            <Text style={[styles.radioLabel, sort === s.key && { color: colors.primary, fontFamily: fonts.semibold }]}>{s.label}</Text>
            {sort === s.key && <Ionicons name="checkmark" size={18} color={colors.primary} />}
          </Pressable>
        ))}
        <View style={{ height: 20 }} />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.authBg },
  sheet: { flex: 1, marginTop: 30, backgroundColor: colors.white, borderTopLeftRadius: 40, borderTopRightRadius: 40, overflow: 'hidden' },
  toolbar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 22, paddingTop: 30, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: '#EEEEF2' },
  filterBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: '#E3E3E8', borderRadius: 20, paddingHorizontal: 14, height: 36 },
  filterText: { fontFamily: fonts.regular, fontSize: 14, color: colors.text },
  badge: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#C62828', alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: fonts.semibold, fontSize: 11, color: colors.white },
  chip: { paddingHorizontal: 16, height: 34, borderRadius: 17, borderWidth: 1, borderColor: '#EFE9F7', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontFamily: fonts.medium, fontSize: 13, color: colors.text },
  chipTextOn: { fontFamily: fonts.semibold, color: colors.text },
  typeNote: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted, paddingHorizontal: 30, paddingTop: 10 },
  list: { paddingHorizontal: 30, paddingBottom: 30 },
  listHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 16 },
  count: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
  sortBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sortText: { fontFamily: fonts.medium, fontSize: 13, color: colors.text },
  empty: { alignItems: 'center', marginTop: 40, gap: 8 },
  emptyTitle: { fontFamily: fonts.semibold, fontSize: 16, color: colors.text },
  emptyText: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted, textAlign: 'center' },
  more: { alignSelf: 'center', borderWidth: 1, borderColor: '#D5D5DA', borderRadius: 8, paddingHorizontal: 18, paddingVertical: 9, marginTop: 8 },
  moreText: { fontFamily: fonts.medium, fontSize: 13, color: colors.text },
  sheetChips: { flexDirection: 'row', gap: 12 },
  typeTitle: { fontFamily: fonts.medium, fontSize: 16, color: colors.text, marginTop: 24, marginBottom: 10, paddingLeft: 16 },
  hint: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted },
  radioRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 6, paddingLeft: 16 },
  radioLabel: { fontFamily: fonts.regular, fontSize: 14, color: '#3A3A45' },
  sortRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#F0F0F4' },
  divider: { height: 1, backgroundColor: '#EEEEF2', marginTop: 30, marginLeft: 84 },
  apply: { alignSelf: 'center', width: 164, marginTop: 16 },
});
