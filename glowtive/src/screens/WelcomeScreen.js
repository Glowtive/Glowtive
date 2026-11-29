import React from 'react';
import { View, Text, StyleSheet, Image, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { PrimaryButton } from '../components';
import { colors, fonts } from '../theme';

export default function WelcomeScreen({ navigation }) {
  const { width } = useWindowDimensions();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <Text style={styles.title}>Welcome to our{'\n'}Glowtive</Text>

      <View style={styles.imageWrap}>
        <Image
          source={require('../../assets/images/welcome.png')}
          style={{ width, height: width / (923 / 900) }}
          resizeMode="contain"
        />
      </View>

      <PrimaryButton
        title="Let's get started"
        style={styles.button}
        
        onPress={() => navigation.navigate('SignUp')}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  title: {
    fontFamily: fonts.bold,
    fontSize: 34,
    lineHeight: 50,
    color: colors.text,
    paddingHorizontal: 44,
    marginTop: 60,
  },
  imageWrap: { flex: 1, justifyContent: 'center' },
  button: { marginHorizontal: 22, marginBottom: 28 },
});
