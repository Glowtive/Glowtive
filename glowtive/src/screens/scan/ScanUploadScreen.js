import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as ImagePicker from 'expo-image-picker';
import { MaterialIcons, Feather } from '@expo/vector-icons';
import { ScreenHeader, PrimaryButton, AlertModal } from '../../components';
import { colors, fonts } from '../../theme';

export default function ScanUploadScreen({ navigation }) {
  const [photo, setPhoto] = useState(null);
  const [alert, setAlert] = useState(null);

  const pick = async (source) => {
    try {
      const perm =
        source === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        return setAlert(`Please allow ${source === 'camera' ? 'camera' : 'photo'} access in your settings.`);
      }
      const options = { mediaTypes: ['images'], quality: 0.8, allowsEditing: true };
      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(options)
          : await ImagePicker.launchImageLibraryAsync(options);
      if (!result.canceled) setPhoto(result.assets[0]);
    } catch (e) {
      setAlert('Camera is not available on this device. Try Gallery instead.');
    }
  };

  // hand the photo to the scanner screen, which runs the AI analysis
  const submit = () => navigation.navigate('Scanner', { photoUri: photo.uri });

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="dark" />
      <ScreenHeader title="Smart scanning" onBack={navigation.goBack} />
      <View style={styles.body}>
        <Pressable style={styles.dropzone} onPress={() => pick('gallery')}>
          {photo ? (
            <>
              <Image source={{ uri: photo.uri }} style={styles.preview} resizeMode="cover" />
              <Pressable style={styles.remove} onPress={() => setPhoto(null)} hitSlop={8}>
                <Feather name="x" size={16} color={colors.white} />
              </Pressable>
            </>
          ) : (
            <>
              <View style={styles.circle}>
                <MaterialIcons name="photo-camera" size={26} color="#4A4A4A" />
              </View>
              <Text style={styles.dzTitle}>Scan Product</Text>
              <Text style={styles.dzHint}>Take a photo or upload from gallery</Text>
            </>
          )}
        </Pressable>

        <View style={styles.row}>
          <Pressable style={styles.sourceBtn} onPress={() => navigation.navigate('Scanner')}>
            <MaterialIcons name="photo-camera" size={20} color={colors.text} />
            <Text style={styles.sourceText}>Camera</Text>
          </Pressable>
          <Pressable style={styles.sourceBtn} onPress={() => pick('gallery')}>
            <MaterialIcons name="image" size={20} color={colors.text} />
            <Text style={styles.sourceText}>Gallery</Text>
          </Pressable>
        </View>
      </View>

      <PrimaryButton title="continue" onPress={submit} disabled={!photo} style={styles.button} />

      <AlertModal
        inline
        visible={!!alert}
        danger={false}
        message={alert}
        actionText="OK"
        onAction={() => setAlert(null)}
        cancelText={null}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.pageBg },
  body: { flex: 1, paddingHorizontal: 42, paddingTop: 40 },
  dropzone: {
    height: 184,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#C4C4C8',
    borderRadius: 6,
    backgroundColor: '#F4F4F5',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  circle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#E4E4E6', alignItems: 'center', justifyContent: 'center' },
  dzTitle: { fontFamily: fonts.regular, fontSize: 15, color: colors.text, marginTop: 16 },
  dzHint: { fontFamily: fonts.regular, fontSize: 11, color: colors.textMuted, marginTop: 10 },
  preview: { width: '100%', height: '100%' },
  remove: {
    position: 'absolute', top: 10, right: 10, width: 28, height: 28, borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center',
  },
  row: { flexDirection: 'row', gap: 12, marginTop: 12 },
  sourceBtn: {
    flex: 1, height: 48, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.inputBorder, borderRadius: 6, backgroundColor: colors.white,
  },
  sourceText: { fontFamily: fonts.regular, fontSize: 14, color: colors.text },
  button: { marginHorizontal: 20, marginBottom: 20 },
});
