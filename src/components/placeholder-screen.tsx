import { StyleSheet, Text } from 'react-native';

import { useStrings } from '@/i18n';
import { colors } from '@/theme/colors';
import { text } from '@/theme/typography';

import { Screen } from './screen';

/** Temporary page for tabs that are not built yet. */
export function PlaceholderScreen({ title }: { title: string }) {
  const s = useStrings();
  return (
    <Screen>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.body}>{s.common.underConstruction}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    ...text.title,
    color: colors.primary,
  },
  body: {
    ...text.body,
    color: colors.textSecondary,
  },
});
