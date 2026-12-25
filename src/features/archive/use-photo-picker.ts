import * as ImagePicker from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import { Alert, Linking } from 'react-native';

import { useStrings } from '@/i18n';

const OPTIONS: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7 };

/** A photo from the camera or the gallery. `uri` is a temporary copy. */
export function usePhotoPicker() {
  const s = useStrings();
  const [uri, setUri] = useState<string | null>(null);
  const busy = useRef(false);

  // Android may close the app while the camera is open; this brings that photo back.
  useEffect(() => {
    ImagePicker.getPendingResultAsync().then(
      (pending) => {
        const photo = pending && 'assets' in pending ? pending.assets?.[0] : undefined;
        if (photo) setUri((current) => current ?? photo.uri);
      },
      () => {},
    );
  }, []);

  const pick = async (open: () => Promise<ImagePicker.ImagePickerResult | null>) => {
    if (busy.current) return;
    busy.current = true;
    try {
      const picked = await open();
      if (picked && !picked.canceled) setUri(picked.assets[0].uri);
    } catch {
      Alert.alert(s.common.errorTitle, s.addQuestion.photoError);
    }
    busy.current = false;
  };

  const takePhoto = () =>
    pick(async () => {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (permission.granted) return ImagePicker.launchCameraAsync(OPTIONS);
      Alert.alert(s.addQuestion.cameraOffTitle, s.addQuestion.cameraOffBody, [
        { text: s.common.close, style: 'cancel' },
        { text: s.addQuestion.openSettings, onPress: () => void Linking.openSettings() },
      ]);
      return null;
    });

  const choosePhoto = () => pick(() => ImagePicker.launchImageLibraryAsync(OPTIONS));

  return { uri, takePhoto, choosePhoto };
}
