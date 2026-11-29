import React, { useState } from 'react';
import { Text } from 'react-native';
import { AuthLayout, TextField, PrimaryButton, AlertModal } from '../../components';
import { useApp } from '../../context/AppContext';
import { isValidPhone } from '../../utils/validation';
import { fonts } from '../../theme';
import s from './styles';

export default function ForgotPasswordScreen({ navigation }) {
  const app = useApp();
  const [phone, setPhone] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null); // { message, signup }

  const submit = async () => {
    if (!isValidPhone(phone)) return setError('Enter a valid Saudi mobile number (05XXXXXXXX)');
    setLoading(true);
    try {
      const res = await app.requestPasswordReset(phone);
      navigation.navigate('Otp', { flow: 'reset', phone, devCode: res.devCode });
    } catch (err) {
      setAlert({ message: err.message, signup: err.code === 'not_found' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Forgot password" headerHeight={220}>
      <Text style={[s.heading, { lineHeight: 34, maxWidth: 240 }]}>Enter your phone number</Text>
      <TextField label="Phone Number" placeholder="+966 ___ _______" value={phone}
        onChangeText={(v) => { setPhone(v); setError(null); }} keyboardType="phone-pad" maxLength={14} error={error} autoFocus />
      <PrimaryButton title="Reset password" onPress={submit} loading={loading} height={46}
        textStyle={{ fontFamily: fonts.regular, fontSize: 16, letterSpacing: 0 }} style={{ marginTop: 36, marginHorizontal: 18 }} />
      <AlertModal
        visible={!!alert}
        message={alert?.message}
        actionText={alert?.signup ? 'Sign Up' : 'OK'}
        onAction={() => { const up = alert?.signup; setAlert(null); if (up) navigation.navigate('SignUp'); }}
        cancelText={alert?.signup ? 'Cancel' : null}
        onCancel={() => setAlert(null)}
      />
    </AuthLayout>
  );
}
