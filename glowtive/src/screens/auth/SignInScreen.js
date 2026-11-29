import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AuthLayout, TextField, ArrowButton, AlertModal } from '../../components';
import { useApp } from '../../context/AppContext';
import { isValidPhone } from '../../utils/validation';
import { colors, fonts } from '../../theme';
import s from './styles';

export default function SignInScreen({ navigation }) {
  const app = useApp();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [noAccount, setNoAccount] = useState(false);
  const [alert, setAlert] = useState(null);

  const submit = async () => {
    const e = {};
    if (!isValidPhone(phone)) e.phone = 'Enter a valid Saudi mobile number (05XXXXXXXX)';
    if (!password) e.password = 'Please enter your password';
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      // password OK → the system sends a one-time password (Table 16)
      const res = await app.signIn(phone, password);
      navigation.navigate('Otp', { flow: 'signin', phone, devCode: res.devCode });
    } catch (err) {
      if (err.code === 'not_found') setNoAccount(true);
      else if (err.code === 'wrong_password') setErrors({ password: 'Incorrect password' });
      else setAlert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome Back to Glowtive">
      <Text style={[s.heading, { marginBottom: 28 }]}>Sign in</Text>
      <TextField label="Phone Number" placeholder="05XXXXXXXX" value={phone}
        onChangeText={(v) => { setPhone(v); setErrors((x) => ({ ...x, phone: null })); }}
        keyboardType="phone-pad" maxLength={14} error={errors.phone} style={s.field} />
      <TextField label="Password" placeholder="*******" value={password}
        onChangeText={(v) => { setPassword(v); setErrors((x) => ({ ...x, password: null })); }}
        secure error={errors.password} />
      <Text style={styles.forgot} onPress={() => navigation.navigate('ForgotPassword')}>Forget Password?</Text>

      <ArrowButton onPress={submit} loading={loading} style={{ marginTop: 56 }} />
      <View style={s.footer}>
        <Text style={s.footerText}>Don’t Have Account?  </Text>
        <Text style={s.link} onPress={() => navigation.navigate('SignUp')}>Sign up</Text>
      </View>

      <AlertModal
        visible={noAccount}
        message="You don’t have an account yet. Please sign up to continue"
        actionText="Sign Up"
        onAction={() => { setNoAccount(false); navigation.navigate('SignUp'); }}
        onCancel={() => setNoAccount(false)}
      />
      <AlertModal visible={!!alert} message={alert} actionText="OK" onAction={() => setAlert(null)} cancelText={null} />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  forgot: { alignSelf: 'flex-end', marginTop: 10, fontFamily: fonts.regular, fontSize: 14, color: colors.text },
});
