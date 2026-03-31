import { Platform } from 'react-native';

const baseSans = Platform.select({
  ios: 'Avenir Next',
  android: 'sans-serif',
  default: 'System',
});

const fontType = {
  regular: baseSans,
  medium: baseSans,
  bold: baseSans,
};

export default fontType;
