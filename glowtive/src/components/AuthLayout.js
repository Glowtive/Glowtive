import React from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { colors, fonts } from '../theme';

// Lavender top with big title + white rounded sheet (Sign up, Sign in, Forgot, Reset)
export default function AuthLayout({ title, children, headerHeight = 250 }) {
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          bounces={false}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.header, { minHeight: headerHeight }]}>
            <Text style={styles.title}>{title}</Text>
          </View>
          <SafeAreaView edges={['bottom']} style={styles.sheet}>
            {children}
          </SafeAreaView>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.authBg },
  header: { paddingHorizontal: 40, paddingTop: 50 },
  title: { fontFamily: fonts.bold, fontSize: 30, lineHeight: 48, color: colors.text, maxWidth: 280 },
  sheet: {
    flexGrow: 1,
    backgroundColor: colors.white,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingHorizontal: 44,
    paddingTop: 36,
    paddingBottom: 24,
  },
});
