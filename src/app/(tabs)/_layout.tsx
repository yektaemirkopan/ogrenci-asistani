import { Tabs } from 'expo-router';
import { useWindowDimensions, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { useStrings } from '@/i18n';
import { colors } from '@/theme/colors';
import { text } from '@/theme/typography';

export default function TabLayout() {
  const s = useStrings();
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();

  const tab = (title: string, icon: IconName) => ({
    title,
    tabBarIcon: ({ color }: { color: ColorValue }) => <Icon name={icon} color={color} />,
  });

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.textSecondarySmall,
        tabBarActiveBackgroundColor: colors.brandSoft,
        tabBarLabelStyle: text.tabLabel,
        tabBarLabelPosition: 'below-icon',
        tabBarItemStyle: { marginHorizontal: 8, marginVertical: 6, borderRadius: 14, overflow: 'hidden' },
        tabBarStyle: {
          // Room for the icon and a label that grows with the phone's text size.
          height: 52 + text.tabLabel.lineHeight * Math.max(1, fontScale) + insets.bottom,
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          borderTopWidth: 1,
        },
      }}>
      <Tabs.Screen name="index" options={tab(s.tabs.study, 'book')} />
      <Tabs.Screen name="archive" options={tab(s.tabs.archive, 'jar')} />
      <Tabs.Screen name="report" options={tab(s.tabs.report, 'report')} />
    </Tabs>
  );
}
