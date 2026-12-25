import { StyleSheet, View } from 'react-native';

import { subjectLook } from '@/lib/subject-look';
import { colors, subjectTones } from '@/theme/colors';

import { Icon, type IconName } from './icon';

type Props = { icon: IconName; color?: string; background?: string };

/** Icon on a small rounded square. */
export function IconBox({ icon, color = colors.brand, background = colors.brandSoft }: Props) {
  return (
    <View style={[styles.box, { backgroundColor: background }]}>
      <Icon name={icon} color={color} size={22} />
    </View>
  );
}

/** The square of a subject. Known subjects have their own drawing. */
export function SubjectIcon({ name }: { name: string }) {
  const { icon, tone } = subjectLook(name);
  return <IconBox icon={icon} {...subjectTones[tone]} />;
}

const styles = StyleSheet.create({
  box: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
