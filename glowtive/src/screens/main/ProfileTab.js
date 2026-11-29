import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { ScreenHeader } from '../../components';
import { useApp } from '../../context/AppContext';
import EditProfile from './EditProfile';
import { colors, fonts } from '../../theme';

// Profile summary (name + phone, sign out). Tap the card to edit.
export default function ProfileTab({ navigation, onBack }) {
  const app = useApp();
  const [editing, setEditing] = useState(false);
  const user = app.user || { name: '', phone: '' };

  if (editing) return <EditProfile navigation={navigation} onBack={() => setEditing(false)} />;

  const signOut = async () => {
    await app.signOut();
    // redirect to the sign-in page (Sign out use case)
    navigation.reset({ index: 1, routes: [{ name: 'Welcome' }, { name: 'SignIn' }] });
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <StatusBar style="dark" />
      <ScreenHeader title="Profile" onBack={onBack} />
      <View style={{ flex: 1 }} />
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <View style={styles.head}>
          <Text style={styles.title}>Profile</Text>
          <Pressable onPress={onBack} hitSlop={12}>
            <Feather name="x" size={22} color="#B9BCC6" />
          </Pressable>
        </View>

        <Pressable style={({ pressed }) => [styles.card, pressed && { backgroundColor: '#FAF8FF' }]} onPress={() => setEditing(true)}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{user.name}</Text>
            <Text style={styles.phone}>{user.phone ? `0${user.phone}` : ''}</Text>
          </View>
          <Feather name="edit-2" size={16} color={colors.iconGray} />
        </Pressable>

        <Row icon="alert-circle-outline" label="My allergies" sub={app.allergies.length ? app.allergies.join(', ') : 'No allergy information yet'}
          onPress={() => navigation.navigate('Allergies', { edit: true })} />

        <Pressable style={({ pressed }) => [styles.signOut, pressed && { backgroundColor: '#F7F7F9' }]} onPress={signOut}>
          <MaterialCommunityIcons name="logout" size={18} color={colors.skip} />
          <Text style={styles.signOutText}>sign out</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function Row({ icon, label, sub, onPress }) {
  return (
    <Pressable style={({ pressed }) => [styles.row, pressed && { backgroundColor: '#FAF8FF' }]} onPress={onPress}>
      <View style={styles.rowIcon}><MaterialCommunityIcons name={icon} size={20} color={colors.primary} /></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowSub}>{sub}</Text>
      </View>
      <Feather name="chevron-right" size={20} color={colors.iconGray} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1, borderColor: '#DDDDE2', borderRadius: 14, padding: 16, marginTop: 14 },
  rowIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.lavenderSoft, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  rowSub: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted, marginTop: 2 },
  root: { flex: 1, backgroundColor: colors.authBg },
  sheet: {
    backgroundColor: colors.white, borderTopLeftRadius: 40, borderTopRightRadius: 40,
    paddingHorizontal: 32, paddingTop: 14, paddingBottom: 44, minHeight: 400,
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: '#E1E1E6' },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, marginBottom: 30 },
  title: { fontFamily: fonts.bold, fontSize: 22, color: colors.text },
  card: {
    flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#DDDDE2', borderRadius: 14,
    paddingHorizontal: 24, paddingVertical: 34,
  },
  name: { fontFamily: fonts.semibold, fontSize: 16, color: colors.text },
  phone: { fontFamily: fonts.regular, fontSize: 16, color: colors.text, marginTop: 2 },
  signOut: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderWidth: 1, borderColor: '#D5D5DA', borderRadius: 12, height: 50, marginTop: 28, marginHorizontal: 4,
  },
  signOutText: { fontFamily: fonts.regular, fontSize: 15, color: colors.text },
});
