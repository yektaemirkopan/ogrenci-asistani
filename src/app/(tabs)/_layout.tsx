import { Tabs } from 'expo-router';

import { TAB_ICON_BOX, TabIcon } from '@/components/tab-icon';
import { useStrings } from '@/i18n';
import { colors } from '@/theme/colors';
import { text } from '@/theme/typography';

export default function TabLayout() {
  const s = useStrings();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondarySmall,
        tabBarLabelStyle: text.tabLabel,
        tabBarIconStyle: TAB_ICON_BOX,
        tabBarItemStyle: { minHeight: 52, paddingTop: 6 },
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.divider,
          borderTopWidth: 1,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: s.tabs.study,
          tabBarIcon: ({ color, focused }) => <TabIcon name="study" color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="archive"
        options={{
          title: s.tabs.archive,
          tabBarIcon: ({ color, focused }) => <TabIcon name="archive" color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="report"
        options={{
          title: s.tabs.report,
          tabBarIcon: ({ color, focused }) => <TabIcon name="report" color={color} focused={focused} />,
        }}
      />
    </Tabs>
  );
}
