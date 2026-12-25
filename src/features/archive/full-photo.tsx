import { Image } from 'expo-image';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useStrings } from '@/i18n';
import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { text } from '@/theme/typography';

import { QuestionPhoto } from './question-photo';

/** A photo that opens over the whole screen when tapped. iPhones can also zoom in with two fingers. */
export function FullPhoto({ uri, style }: { uri: string | null; style: StyleProp<ViewStyle> }) {
  const s = useStrings();
  const { width, height } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        disabled={uri === null}
        accessibilityRole="imagebutton"
        accessibilityLabel={uri === null ? s.archive.photoMissing : s.archive.enlarge}>
        <QuestionPhoto uri={uri} fit="contain" style={style} />
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="fade"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={close}>
        <SafeAreaView style={styles.page}>
          <Pressable onPress={close} accessibilityRole="button" style={styles.close}>
            <Text style={styles.closeLabel}>{s.common.close}</Text>
          </Pressable>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.center}
            maximumZoomScale={4}
            minimumZoomScale={1}
            centerContent
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}>
            <Image
              source={{ uri: uri ?? undefined }}
              contentFit="contain"
              accessibilityLabel={s.archive.photo}
              style={{ width, height: height * 0.8 }}
            />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  close: {
    alignSelf: 'flex-end',
    minHeight: layout.minTouch,
    justifyContent: 'center',
    paddingHorizontal: layout.screenPadding,
  },
  closeLabel: {
    ...text.bodyStrong,
    color: colors.textOnPrimary,
  },
  scroll: {
    flex: 1,
  },
  center: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
