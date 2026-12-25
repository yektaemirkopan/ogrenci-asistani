import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useStrings } from '@/i18n';
import { colors } from '@/theme/colors';

type Props = {
  uri: string | null;
  fit: 'cover' | 'contain';
  style: StyleProp<ViewStyle>;
};

/** A question's photo, or a camera drawing when the file is not on this phone. */
export function QuestionPhoto({ uri, fit, style }: Props) {
  const s = useStrings();
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const missing = uri === null || uri === failedUri;

  return (
    <View
      style={[styles.frame, style]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={missing ? s.archive.photoMissing : s.archive.photo}>
      {missing ? (
        <CameraIcon />
      ) : (
        <Image source={{ uri }} contentFit={fit} style={styles.image} onError={() => setFailedUri(uri)} />
      )}
    </View>
  );
}

export function CameraIcon() {
  return (
    <Svg width={40} height={40} viewBox="0 0 40 40" fill="none">
      <Path d="M5 12h7l3-5h10l3 5h7v20H5z" stroke={colors.primary} strokeWidth={2.4} strokeLinejoin="round" />
      <Circle cx={20} cy={21.5} r={6} stroke={colors.primary} strokeWidth={2.4} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
    backgroundColor: colors.unselected,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
