import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import { ScreenHeader, PrimaryButton } from '../../components';
import { useApp } from '../../context/AppContext';
import { isValidName, isValidPhone } from '../../utils/validation';
import { colors, fonts } from '../../theme';

const formatPhone = (p = '') => (p ? `0${p}` : '');

export default function EditProfile({ navigation, onBack }) {
  const app = useApp();
  const user = app.user || { name: '', phone: '' };
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(formatPhone(user.phone));
  const [errors, setErrors] = useState({});

  const dirty = name !== user.name || phone !== formatPhone(user.phone);

  const reset = () => { setName(user.name); setPhone(formatPhone(user.phone)); setErrors({}); };

  const [saving, setSaving] = useState(false);

  const save = async () => {
    const e = {};
    if (!isValidName(name)) e.name = 'Letters only, at least 2 characters';
    if (!isValidPhone(phone)) e.phone = 'Enter a valid Saudi mobile number';
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      await app.updateProfile({ name: name.trim(), phone });
      onBack();
    } catch (err) {
      if (err.code === 'phone_exists') setErrors({ phone: err.message });
      else setErrors({ name: err.message });
    } finally {
      setSaving(false);
    }
  };


  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <StatusBar style="dark" />
      <ScreenHeader title="Profile" onBack={onBack} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={styles.sheet} contentContainerStyle={styles.sheetContent} keyboardShouldPersistTaps="handled">
          <View style={styles.sheetHead}>
            <Text style={styles.sheetTitle}>Edit Profile</Text>
            <Pressable onPress={() => { reset(); onBack(); }} hitSlop={12} style={styles.close}>
              <Feather name="x" size={22} color="#B9BCC6" />
            </Pressable>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardLabel}>Name</Text>
            <TextInput value={name} onChangeText={setName} style={styles.cardValue} placeholder="Your name" />
            {!!errors.name && <Text style={styles.error}>{errors.name}</Text>}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardLabel}>Phone Number</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              maxLength={14}
              style={[styles.cardValue, { fontSize: 16, color: colors.text }]}
            />
            {!!errors.phone && <Text style={styles.error}>{errors.phone}</Text>}
          </View>

          <Pressable style={styles.card} onPress={() => navigation.navigate('ResetPassword', { flow: 'change' })}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={styles.cardLabel}>Password</Text>
                <Text style={styles.cardValue}>**********</Text>
              </View>
              <Feather name="chevron-right" size={20} color={colors.iconGray} />
            </View>
          </Pressable>

          {dirty && <PrimaryButton title="Save changes" onPress={save} loading={saving} height={50} style={{ marginTop: 8 }} />}

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.authBg },
  sheet: { flex: 1, marginTop: 80, backgroundColor: colors.white, borderTopLeftRadius: 40, borderTopRightRadius: 40 },
  sheetContent: { paddingHorizontal: 46, paddingTop: 20, paddingBottom: 30 },
  sheetHead: { alignItems: 'center', marginBottom: 56 },
  sheetTitle: { fontFamily: fonts.bold, fontSize: 22, color: colors.text },
  close: { position: 'absolute', right: -14, top: 12 },
  card: {
    borderWidth: 1,
    borderColor: '#DDDDE2',
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 26,
    marginBottom: 44,
    backgroundColor: colors.white,
  },
  cardLabel: { fontFamily: fonts.semibold, fontSize: 16, color: colors.text },
  cardValue: { fontFamily: fonts.regular, fontSize: 13, color: '#3A3A45', marginTop: 4, padding: 0, outlineStyle: 'none' },
  error: { fontFamily: fonts.semibold, fontSize: 12, color: colors.error, marginTop: 6 },
});
