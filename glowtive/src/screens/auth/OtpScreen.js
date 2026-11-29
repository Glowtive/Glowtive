import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { OtpInput, PrimaryButton, MailboxIllustration } from '../../components';
import { useApp } from '../../context/AppContext';
import { colors, fonts } from '../../theme';

const RESEND_SECONDS = 30;

// flow: 'signup' / 'signin' → main page | 'reset' → Reset password
export default function OtpScreen({ navigation, route }) {
  const { flow = 'signin', phone, devCode: firstDevCode } = route.params || {};
  const app = useApp();
  const [code, setCode] = useState('');
  const [error, setError] = useState(null);
  const [timer, setTimer] = useState(RESEND_SECONDS);
  const [loading, setLoading] = useState(false);
  const [devCode, setDevCode] = useState(firstDevCode);

  useEffect(() => {
    if (timer <= 0) return;
    const id = setTimeout(() => setTimer((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [timer]);

  const verify = async () => {
    setLoading(true);
    try {
      await app.verifyOtp(phone, code, flow);
      if (flow === 'reset') navigation.replace('ResetPassword', { flow: 'forgot' });
      else navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
    } catch (err) {
      setError(err.message);
      setCode('');
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    if (timer > 0) return;
    try {
      const res = await app.resendOtp(phone, flow);
      setDevCode(res.devCode);
      setCode('');
      setError(null);
      setTimer(RESEND_SECONDS);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.center} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <Text style={styles.title}>Entry Your 4 digit code</Text>
            <MailboxIllustration />
            <View style={{ marginTop: 60 }}>
              <OtpInput value={code} onChange={(v) => { setCode(v); setError(null); }} />
            </View>
            {!!error && <Text style={styles.error}>{error}</Text>}
            {!!devCode && <Text style={styles.dev}>Demo mode — your code is {devCode}</Text>}

            <View style={styles.resendRow}>
              <Text style={styles.muted}>Did you don’t get code?  </Text>
              <Text style={[styles.resend, timer > 0 && { opacity: 0.6 }]} onPress={resend}>
                {timer > 0 ? `Resend in ${timer}s` : 'Resend'}
              </Text>
            </View>

            <PrimaryButton title="Verify" onPress={verify} disabled={code.length < 4} loading={loading} height={50}
              textStyle={{ fontFamily: fonts.regular, fontSize: 17 }} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.authBg },
  center: { flexGrow: 1, justifyContent: 'center', padding: 12 },
  card: { backgroundColor: colors.white, borderRadius: 32, paddingHorizontal: 32, paddingTop: 36, paddingBottom: 40 },
  title: { fontFamily: fonts.regular, fontSize: 17, color: colors.text, textAlign: 'center', marginBottom: 16 },
  error: { fontFamily: fonts.semibold, fontSize: 12, color: colors.error, textAlign: 'center', marginTop: 12 },
  dev: { fontFamily: fonts.medium, fontSize: 12, color: colors.primary, textAlign: 'center', marginTop: 14 },
  resendRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 44, marginBottom: 28 },
  muted: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
  resend: { fontFamily: fonts.regular, fontSize: 14, color: colors.skip },
});
