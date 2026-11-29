import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AuthLayout, TextField, ArrowButton, AlertModal } from '../../components';
import { useApp } from '../../context/AppContext';
import { PASSWORD_RULES, isStrongPassword } from '../../utils/validation';
import { colors, fonts } from '../../theme';

// flow: 'forgot' → back to Sign in | 'change' (from Profile) → go back
export default function ResetPasswordScreen({ navigation, route }) {
  const { flow = 'forgot' } = route.params || {};
  const app = useApp();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const e = {};
    if (!isStrongPassword(password)) e.password = 'Password does not meet the requirements';
    if (confirm !== password) e.confirm = 'Passwords do not match';
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      await app.resetPassword(password);
      setDone(true);
    } catch (err) {
      setErrors({ password: err.message });
    } finally {
      setLoading(false);
    }
  };

  const finish = () => {
    setDone(false);
    if (flow === 'change') navigation.goBack();
    else navigation.reset({ index: 1, routes: [{ name: 'Welcome' }, { name: 'SignIn' }] });
  };

  return (
    <AuthLayout title="Reset Your Password">
      <View style={{ height: 50 }} />
      <TextField
        label="Enter the new password"
        placeholder="*******"
        value={password}
        onChangeText={(v) => { setPassword(v); setErrors((x) => ({ ...x, password: null })); }}
        secure
        error={errors.password}
      />
      <View style={styles.rules}>
        {PASSWORD_RULES.map((r) => {
          const ok = password.length > 0 && r.test(password);
          return (
            <View key={r.key} style={styles.ruleRow}>
              {ok && <Feather name="check" size={12} color={colors.success} />}
              <Text style={[styles.rule, ok && { color: colors.success }]}>{r.label}</Text>
            </View>
          );
        })}
      </View>
      <TextField
        label="Confirm new password"
        placeholder="*******"
        value={confirm}
        onChangeText={(v) => { setConfirm(v); setErrors((x) => ({ ...x, confirm: null })); }}
        secure
        error={errors.confirm}
      />
      <ArrowButton onPress={submit} loading={loading} style={{ marginTop: 48 }} />
      <Text style={styles.caption}>Confirm Password</Text>

      <AlertModal
        visible={done}
        danger={false}
        message="Your password has been updated successfully."
        actionText={flow === 'change' ? 'Done' : 'Sign In'}
        onAction={finish}
        cancelText={null}
      />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  rules: { marginTop: 12, marginBottom: 14, gap: 2 },
  ruleRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rule: { fontFamily: fonts.regular, fontSize: 13, color: colors.placeholder, marginLeft: 4 },
  caption: { textAlign: 'center', marginTop: 16, fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
});
