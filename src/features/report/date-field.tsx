import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n';
import { colors } from '@/theme/colors';
import { text } from '@/theme/typography';

type Props = {
  label: string;
  value: number;
  /** Latest day that can be chosen. */
  max: number;
  onChange: (value: number) => void;
};

/** A day, chosen with the phone's own calendar. */
export function DateField({ label, value, max, onChange }: Props) {
  const s = useStrings();
  const [open, setOpen] = useState(false);
  const picker = {
    value: new Date(value),
    maximumDate: new Date(max),
    mode: 'date',
    locale: s.locale,
    accentColor: colors.correct,
    themeVariant: 'light',
  } as const;

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {Platform.OS === 'ios' ? (
        // iPhone shows a small button that opens the calendar by itself.
        <DateTimePicker
          {...picker}
          display="compact"
          onValueChange={(_, date) => onChange(date.getTime())}
          style={styles.ios}
        />
      ) : (
        <>
          <Pressable
            onPress={() => setOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`${label}, ${format(s.locale, value)}`}
            style={styles.box}>
            <Text style={styles.value}>{format(s.locale, value)}</Text>
          </Pressable>
          {open ? (
            <DateTimePicker
              {...picker}
              presentation="dialog"
              positiveButton={{ label: s.study.choose }}
              negativeButton={{ label: s.result.cancel }}
              onValueChange={(_, date) => {
                setOpen(false);
                onChange(date.getTime());
              }}
              onDismiss={() => setOpen(false)}
            />
          ) : null}
        </>
      )}
    </View>
  );
}

const format = (locale: string, t: number) =>
  new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(t);

const styles = StyleSheet.create({
  field: {
    flexGrow: 1,
    flexBasis: 140,
    gap: 4,
  },
  label: {
    ...text.smallStrong,
    color: colors.primary,
  },
  ios: {
    minHeight: 44,
    alignSelf: 'flex-start',
  },
  box: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: colors.blankChart,
    borderRadius: 12,
    backgroundColor: colors.card,
  },
  value: {
    ...text.body,
    color: colors.primary,
  },
});
