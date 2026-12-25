import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SubjectIcon } from '@/components/icon-box';
import { SessionButton } from '@/features/session/session-button';
import { SessionClock } from '@/features/session/session-clock';
import { useLiveSession } from '@/features/session/use-live-session';
import { TopicPicker } from '@/features/topics/topic-picker';
import { useStrings } from '@/i18n';
import { formatDuration } from '@/lib/time';
import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { text } from '@/theme/typography';

export default function SessionScreen() {
  const s = useStrings();
  const [picking, setPicking] = useState(false);
  const leave = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, []);
  const { session, stop, resume, changeTopic, finish } = useLiveSession(leave, (groupId) =>
    router.replace({ pathname: '/result', params: { groupId } }),
  );

  // Android's back button leaves the app like Home does; the session goes on.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      BackHandler.exitApp();
      return true;
    });
    return () => subscription.remove();
  }, []);

  if (session === null) return <View style={styles.safe} />;

  const stopped = session.breaks.some((b) => b.endedAt === null);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <SubjectIcon name={session.subjectName} />
          <View style={styles.names}>
            <Text style={styles.subject} accessibilityRole="header">
              {session.subjectName}
            </Text>
            {session.topicName ? <Text style={styles.muted}>{session.topicName}</Text> : null}
          </View>
          <Pressable
            onPress={() => setPicking(true)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.change, pressed && styles.pressed]}>
            <Text style={styles.changeLabel}>{s.session.changeSubject}</Text>
          </Pressable>
        </View>

        <SessionClock key={session.id} session={session} />

        {session.parts.length > 0 ? (
          <View style={styles.parts}>
            {session.parts.map((part) => (
              <View key={part.id} style={styles.part}>
                <Text style={[styles.muted, styles.partTitle]}>{part.title}</Text>
                <Text style={styles.muted}>{formatDuration(part.durationMs, s.units)}</Text>
              </View>
            ))}
          </View>
        ) : null}

        <View style={styles.buttons}>
          {stopped ? (
            <SessionButton label={s.session.resume} tone="main" onPress={resume} />
          ) : (
            <>
              <SessionButton label={s.session.pause} tone="soft" onPress={() => stop('pause')} />
              <SessionButton label={s.session.rest} tone="soft" onPress={() => stop('rest')} />
            </>
          )}
        </View>
        <View style={[styles.buttons, styles.finish]}>
          <SessionButton label={s.session.finish} tone={stopped ? 'outline' : 'main'} onPress={finish} />
        </View>
      </ScrollView>

      <TopicPicker
        visible={picking}
        initialTopicId={session.topicId}
        confirmLabel={s.session.switchTo}
        onClose={() => setPicking(false)}
        onConfirm={async (topicId) => {
          await changeTopic(topicId);
          setPicking(false);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    padding: layout.screenPadding,
    paddingVertical: 24,
    gap: layout.sectionGap,
  },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
  },
  names: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 120,
  },
  subject: {
    ...text.cardTitle,
    color: colors.primary,
  },
  muted: {
    ...text.body,
    color: colors.textSecondary,
  },
  change: {
    minHeight: layout.minTouch,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: colors.brandSoft,
  },
  changeLabel: {
    ...text.bodyStrong,
    color: colors.primary,
  },
  parts: {
    gap: 6,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  part: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  partTitle: {
    flexShrink: 1,
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  finish: {
    // Closer to the row above than the section gap.
    marginTop: 12 - layout.sectionGap,
  },
  pressed: {
    opacity: 0.85,
  },
});
