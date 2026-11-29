import { StyleSheet } from 'react-native';
import { colors, fonts } from '../../theme';

// shared styles for the auth screens
export default StyleSheet.create({
  heading: { fontFamily: fonts.bold, fontSize: 22, color: colors.text, marginBottom: 20 },
  field: { marginBottom: 20 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  footerText: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
  link: { fontFamily: fonts.semibold, fontSize: 14, color: colors.skip },
  formError: { fontFamily: fonts.semibold, fontSize: 13, color: colors.error, textAlign: 'center', marginTop: 12 },
});
