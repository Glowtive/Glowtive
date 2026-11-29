import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { SelectableCard, PrimaryButton, ScreenHeader } from '../../components';
import { colors, fonts } from '../../theme';

// Shared layout: big question + cards + "continue" (multi-select)
export default function ChoiceQuestion({ title, options, selected, onToggle, onContinue, loading, onBack, onSkip, embedded }) {
  return (
    <SafeAreaView style={styles.root} edges={embedded ? ['top'] : ['top', 'bottom']}>
      <StatusBar style="dark" />
      {onBack && <ScreenHeader title="My preferences" onBack={onBack} />}
      {onSkip && <ScreenHeader title="" rightText="Skip" onRightPress={onSkip} />}
      <Text style={[styles.title, (onBack || onSkip) && { marginTop: 30 }]}>{title}</Text>
      <View style={styles.row}>
        {options.map((o) => (
          <SelectableCard
            key={o.key}
            size="lg"
            label={o.label}
            icon={o.icon}
            selected={selected.includes(o.key)}
            onPress={() => onToggle(o.key)}
          />
        ))}
      </View>
      <View style={{ flex: 1 }} />
      <PrimaryButton title="continue" onPress={onContinue} disabled={!selected.length} loading={loading} style={styles.button} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg },
  title: {
    fontFamily: fonts.bold,
    fontSize: 30,
    lineHeight: 48,
    color: colors.text,
    paddingHorizontal: 40,
    marginTop: 80,
    maxWidth: 320,
  },
  row: { flexDirection: 'row', justifyContent: 'center', gap: 36, marginTop: 50 },
  button: { marginHorizontal: 20, marginBottom: 20 },
});
