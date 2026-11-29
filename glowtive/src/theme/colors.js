// Glowtive design tokens — taken from the Figma screens
export const colors = {
  primary: '#7B3FF0',        // gradient start
  primaryEnd: '#A052F5',     // gradient end
  lavender: '#D9CCF5',       // light accent (rings, selected borders, badges)
  lavenderSoft: '#F1EBFD',   // soft fills
  authBg: '#D7CDF1',         // lavender header on auth / profile screens

  text: '#14142B',           // headings
  textMuted: '#6E6E82',      // body copy
  label: '#5E4B5A',          // form labels
  placeholder: '#A3A3AE',
  skip: '#B8BBA6',           // "Skip", "Sign in", "Resend" links
  border: '#C9C9C9',         // card borders
  inputBorder: '#D5D5DA',    // input borders
  iconGray: '#9A9A9A',
  icon: '#4A4A4A',
  error: '#D0021B',
  success: '#2E9E5B',

  white: '#FFFFFF',
  pageBg: '#FAFBFC',         // off-white page background (questions / scanning)
  canvas: '#E8ECF1',
  darkBg: '#0C0C2A',
  darkGlow: '#1E1046',
};

export const gradient = [colors.primary, colors.primaryEnd];
