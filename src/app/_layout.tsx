import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider, type SQLiteDatabase } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { migrate } from '@/db/migrations';
import { cleanTrash } from '@/db/trash';
import { photoFiles } from '@/features/archive/question-images';
import { colors } from '@/theme/colors';

SplashScreen.preventAutoHideAsync();

async function openDatabase(db: SQLiteDatabase) {
  await migrate(db);
  // Cleaning must never keep the app from opening.
  await cleanTrash(db, photoFiles, Date.now()).catch(() => {});
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const ready = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <>
      <StatusBar style="dark" />
      <SQLiteProvider databaseName="ogrenci-asistani.db" onInit={openDatabase}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="session"
            options={{ gestureEnabled: false, contentStyle: { backgroundColor: colors.primary } }}
          />
        </Stack>
      </SQLiteProvider>
    </>
  );
}
