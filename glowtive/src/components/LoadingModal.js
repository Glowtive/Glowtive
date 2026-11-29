import React from 'react';
import { Modal, View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { colors, fonts } from '../theme';

// "Artificial intelligence reads the components" popup
export default function LoadingModal({ visible, message, onCancel, inline }) {
  if (inline && !visible) return null;
  const Wrap = inline ? InlineWrap : ModalWrap;
  return (
    <Wrap visible={visible} onClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.body}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.message}>{message}</Text>
          </View>
          <Pressable onPress={onCancel} style={styles.cancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Wrap>
  );
}

const ModalWrap = ({ visible, onClose, children }) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>{children}</Modal>
);
const InlineWrap = ({ children }) => <View style={StyleSheet.absoluteFill}>{children}</View>;

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(255,255,255,0.35)', alignItems: 'center', justifyContent: 'center' },
  card: { width: 270, backgroundColor: colors.white, borderRadius: 16, overflow: 'hidden' },
  body: { alignItems: 'center', paddingTop: 30, paddingBottom: 26, paddingHorizontal: 20, gap: 18 },
  message: { fontFamily: fonts.regular, fontSize: 12, color: colors.skip, textAlign: 'center' },
  cancel: { paddingVertical: 12, alignItems: 'center', borderTopWidth: 1, borderTopColor: '#E5E5EA' },
  cancelText: { fontFamily: fonts.regular, fontSize: 15, color: colors.skip },
});
