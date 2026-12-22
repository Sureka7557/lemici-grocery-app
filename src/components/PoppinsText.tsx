import { Text as NativeText, StyleSheet, type TextProps, type TextStyle } from 'react-native';
import { POPPINS } from '../theme/typography';

export function PoppinsText({ style, ...props }: TextProps) {
  const resolvedStyle: TextStyle = { ...(StyleSheet.flatten(style) || {}) };
  const weight = resolvedStyle.fontWeight;
  const fontFamily = weight === 'bold' || (typeof weight === 'string' && Number(weight) >= 800)
    ? POPPINS.bold
    : typeof weight === 'string' && Number(weight) >= 600
      ? POPPINS.semiBold
      : typeof weight === 'string' && Number(weight) >= 500
        ? POPPINS.medium
        : POPPINS.regular;

  return <NativeText {...props} style={[resolvedStyle, { fontFamily, fontWeight: undefined }]} />;
}
