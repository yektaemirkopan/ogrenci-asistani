import { StyleSheet, Text, TextInput, View } from 'react-native';

import { clockInput } from '@/lib/edit-times';
import { colors } from '@/theme/colors';
import { text } from '@/theme/typography';

type Props = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
};

/** Clock time typed as four digits, "1730" becomes "17:30". */
export function TimeField({ label, value, onChangeText }: Props) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={(typed) => onChangeText(clockInput(typed))}
        inputMode="numeric"
        selectTextOnFocus
        placeholder="00:00"
        placeholderTextColor={colors.textSecondarySmall}
        accessibilityLabel={label}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flex: 1,
    gap: 4,
  },
  label: {
    ...text.smallStrong,
    color: colors.primary,
  },
  input: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: colors.blankChart,
    borderRadius: 12,
    backgroundColor: colors.card,
    fontFamily: text.body.fontFamily,
    fontSize: text.body.fontSize,
    color: colors.primary,
  },
});
