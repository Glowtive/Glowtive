import React from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, fonts } from '../theme';

// iOS-style alert card ("You don't have an account yet...")
// inline = draw inside the screen instead of a native Modal (safe during screen transitions / over the camera)
export default function AlertModal({ visible, message, actionText, onAction, cancelText = 'Cancel', onCancel, danger = true, inline }) {
  if (inline && !visible) return null;
  const Wrap = inline ? InlineWrap : ModalWrap;
  return (
    <Wrap visible={visible} onClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={[styles.message, !danger && { color: colors.text }]}>{message}</Text>
          {actionText && (
            <Pressable onPress={onAction} style={styles.action}>
              <Text style={styles.actionText}>{actionText}</Text>
            </Pressable>
          )}
          {cancelText && (
            <Pressable onPress={onCancel} style={styles.cancel}>
              <Text style={styles.cancelText}>{cancelText}</Text>
            </Pressable>
          )}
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
  backdrop: { flex: 1, backgroundColor: 'rgba(40,40,50,0.5)', alignItems: 'center', justifyContent: 'center' },
  card: { width: 270, backgroundColor: colors.white, borderRadius: 16, paddingTop: 24, overflow: 'hidden' },
  message: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 21,
    color: colors.error,
    textAlign: 'center',
    paddingHorizontal: 28,
  },
  action: { paddingVertical: 14, alignItems: 'center' },
  actionText: { fontFamily: fonts.semibold, fontSize: 16, color: colors.text },
  cancel: { paddingVertical: 12, alignItems: 'center', borderTopWidth: 1, borderTopColor: '#E5E5EA' },
  cancelText: { fontFamily: fonts.regular, fontSize: 14, color: colors.skip },
});
