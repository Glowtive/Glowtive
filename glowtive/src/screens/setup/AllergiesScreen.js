import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ScreenHeader, OptionRow, TextField, Chip, PrimaryButton, AlertModal } from '../../components';
import { useApp } from '../../context/AppContext';
import { isLettersOnly } from '../../utils/validation';
import { colors, fonts } from '../../theme';

// Set Allergy Information (FR-3.1, FR-3.2 · Table 20 · Table 58/59)
// scan flow: Choose Category → Allergies → Smart scanning      edit: Profile → My allergies
export default function AllergiesScreen({ navigation, route }) {
  const edit = !!route.params?.edit;
  const app = useApp();
  const [hasAllergies, setHasAllergies] = useState(app.allergies.length ? true : null);
  const [items, setItems] = useState(app.allergies);
  const [saved, setSaved] = useState(null); // confirmation message
  const [text, setText] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // next step after saving / skipping
  const goNext = () => (edit ? navigation.goBack() : navigation.navigate('ScanUpload'));

  const onChangeText = (v) => {
    setText(v);
    setError(v && !isLettersOnly(v) ? 'Please enter letters only' : null);
  };

  const add = () => {
    const value = text.trim();
    if (!value) return;
    if (!isLettersOnly(value)) return setError('Please enter letters only'); // Invalid input (Table 59)
    if (items.some((i) => i.toLowerCase() === value.toLowerCase())) return setError('Ingredient already added');
    setItems((list) => [...list, value]);
    setHasAllergies(true);
    setText('');
  };

  const choose = (v) => {
    setHasAllergies(v);
    if (!v) { setItems([]); setText(''); setError(null); }
  };

  const submit = async () => {
    // an ingredient typed but not added with "+" is added automatically
    const pending = text.trim();
    if (pending && !isLettersOnly(pending)) return setError('Please enter letters only');
    const list = hasAllergies ? [...items, ...(pending && !items.includes(pending) ? [pending] : [])] : [];
    setLoading(true);
    try {
      const message = await app.saveAllergies(list); // FR-3.2 submit allergy information
      setText('');
      setSaved(message || 'Allergy information saved');
    } catch (e) {
      Alert.alert('Glowtive', e.message);
    } finally {
      setLoading(false);
    }
  };

  const disabledInput = hasAllergies === false;

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="dark" />
      <ScreenHeader title="allergies" onBack={navigation.goBack} divider />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.question}>Do you have any allergies?</Text>
          <View style={{ gap: 12 }}>
            <OptionRow label="No allergies" selected={hasAllergies === false} onPress={() => choose(false)} />
            <OptionRow label="Yes, I have allergies" selected={hasAllergies === true} onPress={() => choose(true)} />
          </View>

          <View style={[styles.section, disabledInput && { opacity: 0.4 }]} pointerEvents={disabledInput ? 'none' : 'auto'}>
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>Allergy Ingredients</Text>
              <Text style={styles.optional}>Optional</Text>
            </View>
            <Text style={styles.hint}>Add ingredients you're allergic to for personalized alerts</Text>
            <TextField
              placeholder="Enter ingredient name..."
              value={text}
              onChangeText={onChangeText}
              onSubmitEditing={add}
              returnKeyType="done"
              rightIcon="add"
              onRightPress={add}
              error={error}
              inputStyle={{ fontSize: 14, paddingHorizontal: 0 }}
            />
            {items.length > 0 && (
              <View style={styles.chips}>
                {items.map((i) => (
                  <Chip key={i} label={i} onRemove={() => setItems((l) => l.filter((x) => x !== i))} />
                ))}
              </View>
            )}
          </View>
        </ScrollView>
        <PrimaryButton title={edit ? 'save' : 'continue'} onPress={submit} disabled={hasAllergies === null} loading={loading} style={styles.button} />
      </KeyboardAvoidingView>
      <AlertModal
        visible={!!saved}
        danger={false}
        message={saved}
        actionText="OK"
        cancelText={null}
        onAction={() => { setSaved(null); goNext(); }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg },
  content: { paddingHorizontal: 40, paddingTop: 20, paddingBottom: 30 },
  question: { fontFamily: fonts.medium, fontSize: 17, color: colors.text, marginBottom: 14 },
  section: { marginTop: 60 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontFamily: fonts.medium, fontSize: 18, color: colors.text },
  optional: { fontFamily: fonts.semibold, fontSize: 11, color: colors.skip },
  hint: { fontFamily: fonts.regular, fontSize: 11, color: colors.textMuted, marginTop: 8, marginBottom: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  button: { marginHorizontal: 20, marginBottom: 20 },
});
