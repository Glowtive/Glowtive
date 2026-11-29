import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { AuthLayout, TextField, ArrowButton, AlertModal } from '../../components';
import { useApp } from '../../context/AppContext';
import { isValidName, isValidPhone, isStrongPassword } from '../../utils/validation';
import s from './styles';

export default function SignUpScreen({ navigation }) {
  const app = useApp();
  const [form, setForm] = useState({ name: '', phone: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null); // { message, action }

  const set = (k) => (v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: null }));
  };

  const submit = async () => {
    const e = {};
    if (!form.name.trim() || !form.phone.trim() || !form.password) {
      setAlert({ message: 'Please fill in all required fields' });
      return;
    }
    if (!isValidName(form.name)) e.name = 'Please enter your name (letters only)';
    if (!isValidPhone(form.phone)) e.phone = 'Enter a valid Saudi mobile number (05XXXXXXXX)';
    if (!isStrongPassword(form.password)) e.password = 'Min 8 chars with upper & lower case, a number and a symbol';
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      // account created → 4-digit code sent → OTP page → main page (Table 15)
      const res = await app.signUp(form);
      navigation.navigate('Otp', { flow: 'signup', phone: res.phone, devCode: res.devCode });
    } catch (err) {
      if (err.code === 'phone_exists') setAlert({ message: err.message, action: 'signin' });
      else if (Object.keys(err.fields || {}).length) setErrors(err.fields);
      else setAlert({ message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome to Glowtive">
      <Text style={s.heading}>Sign Up</Text>
      <TextField label="Name" placeholder="Enter your name here" value={form.name} onChangeText={set('name')}
        autoCapitalize="words" error={errors.name} style={s.field} />
      <TextField label="Phone Number" placeholder="+966 000 000 00" value={form.phone} onChangeText={set('phone')}
        keyboardType="phone-pad" maxLength={14} error={errors.phone} style={s.field} />
      <TextField label="Password" placeholder="*******" value={form.password} onChangeText={set('password')}
        secure error={errors.password} style={s.field} />
      <ArrowButton onPress={submit} loading={loading} style={{ marginTop: 8 }} />
      <View style={s.footer}>
        <Text style={s.footerText}>Already Have Account?  </Text>
        <Text style={s.link} onPress={() => navigation.navigate('SignIn')}>Sign in</Text>
      </View>

      <AlertModal
        visible={!!alert}
        message={alert?.message}
        actionText={alert?.action === 'signin' ? 'Sign In' : 'OK'}
        onAction={() => { const a = alert?.action; setAlert(null); if (a === 'signin') navigation.navigate('SignIn'); }}
        cancelText={alert?.action ? 'Cancel' : null}
        onCancel={() => setAlert(null)}
      />
    </AuthLayout>
  );
}
