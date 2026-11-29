import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Image, useWindowDimensions, InteractionManager } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { Feather } from '@expo/vector-icons';
import { ScanFrame, AlertModal, LoadingModal } from '../../components';
import { api } from '../../api/client';
import { useApp } from '../../context/AppContext';
import { colors, fonts } from '../../theme';

// Live camera scanner. params.photoUri → start analyzing that photo immediately (from gallery screen)
export default function ScannerScreen({ navigation, route }) {
  const { width } = useWindowDimensions();
  const frame = Math.min(width - 88, 360);
  const cameraRef = useRef(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [photo, setPhoto] = useState(route.params?.photoUri || null);
  const [analyzing, setAnalyzing] = useState(false);
  const [notProduct, setNotProduct] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);
  const { scanCategory } = useApp();

  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) requestPermission();
  }, [permission]);

  // photo from the gallery screen → analyze once the screen has finished opening
  useEffect(() => {
    if (!route.params?.photoUri) return;
    const task = InteractionManager.runAfterInteractions(() => analyze(route.params.photoUri));
    return () => task.cancel();
  }, []);

  // uploads the photo → server asks the AI (OpenAI) → product or "not a product"
  const analyze = async (uri) => {
    const controller = new AbortController();
    abortRef.current = controller;
    setAnalyzing(true);
    try {
      const result = await api.scan(uri, { category: scanCategory, signal: controller.signal });
      setAnalyzing(false);
      if (result.type === 'not_product') return setNotProduct(true);
      navigation.replace('ProductDetected', { product: result.product, photoUri: uri });
    } catch (e) {
      if (e.name === 'AbortError') return;
      console.warn('[scan] failed:', e.code || e.name, e.message); // shows in the Expo terminal
      setAnalyzing(false);
      setPhoto(null);
      setError(e.message);
    }
  };

  const [capturing, setCapturing] = useState(false);
  const capture = async () => {
    if (analyzing || capturing) return;
    if (photo) return analyze(photo);
    if (!cameraReady || !cameraRef.current) return;
    setCapturing(true);
    try {
      const pic = await cameraRef.current.takePictureAsync({ quality: 0.5, shutterSound: false });
      setPhoto(pic.uri); // camera preview stops, photo is shown
      analyze(pic.uri);
    } catch (e) {
      console.warn('[scan] camera failed:', e.message);
      setError('Could not take the photo. Try again or upload from gallery.');
    } finally {
      setCapturing(false);
    }
  };

  const pickFromGallery = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!res.canceled) {
      setPhoto(res.assets[0].uri);
      analyze(res.assets[0].uri);
    }
  };

  const cancelAnalyzing = () => {
    abortRef.current?.abort();
    setAnalyzing(false);
    setPhoto(null);
  };

  const retry = () => {
    setNotProduct(false);
    setPhoto(null);
    pickFromGallery();
  };

  const showCamera = !photo && permission?.granted;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {/* photo behind everything, dimmed (as in the design) */}
      {photo && (
        <>
          <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} resizeMode="cover" blurRadius={2} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(40,40,40,0.72)' }]} />
        </>
      )}

      <SafeAreaView style={styles.safe}>
        <Pressable onPress={navigation.goBack} hitSlop={12} style={styles.back}>
          <Feather name="arrow-left" size={24} color={colors.white} />
        </Pressable>

        <View style={styles.center}>
          <ScanFrame size={frame}>
            {photo ? (
              <Image source={{ uri: photo }} style={styles.fill} resizeMode="cover" />
            ) : showCamera ? (
              <CameraView ref={cameraRef} style={styles.fill} facing="back" onCameraReady={() => setCameraReady(true)} />
            ) : (
              <View style={[styles.fill, styles.noCam]}>
                <Feather name="camera-off" size={30} color="#9A9A9A" />
                <Text style={styles.noCamText}>
                  {permission?.granted === false ? 'Allow camera access or upload from gallery' : 'Starting camera…'}
                </Text>
              </View>
            )}
          </ScanFrame>

          <Pressable style={({ pressed }) => [styles.upload, pressed && { opacity: 0.8 }]} onPress={pickFromGallery}>
            <Text style={styles.uploadText}>Upload From Gallery</Text>
            <Feather name="upload" size={20} color={colors.text} />
          </Pressable>
        </View>

        <Pressable onPress={capture} style={({ pressed }) => [styles.shutterRing, pressed && { transform: [{ scale: 0.95 }] }]}>
          <View style={styles.shutter} />
        </Pressable>
      </SafeAreaView>

      <LoadingModal inline visible={analyzing || capturing} message={capturing ? 'Taking photo…' : 'Artificial intelligence reads the components'} onCancel={cancelAnalyzing} />
      <AlertModal inline visible={!!error} message={error} actionText="OK" onAction={() => setError(null)} cancelText={null} />
      <AlertModal
        inline
        visible={notProduct}
        message="Unfortunately, a non-product image was uploaded. Please re-upload a product image."
        actionText="Upload"
        onAction={retry}
        onCancel={() => { setNotProduct(false); setPhoto(null); }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#4A4A4A' },
  safe: { flex: 1, alignItems: 'center' },
  back: { alignSelf: 'flex-start', marginLeft: 24, marginTop: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 48, paddingTop: 20 },
  fill: { flex: 1, backgroundColor: colors.white },
  noCam: { alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: '#3A3A3A', padding: 24 },
  noCamText: { fontFamily: fonts.regular, fontSize: 13, color: '#C8C8C8', textAlign: 'center' },
  upload: {
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.white,
    borderRadius: 24, paddingHorizontal: 28, height: 48,
  },
  uploadText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
  shutterRing: {
    width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: colors.white,
    alignItems: 'center', justifyContent: 'center', marginBottom: 30, marginTop: 24,
  },
  shutter: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.white },
});
