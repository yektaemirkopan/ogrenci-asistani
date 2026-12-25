import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { AppState, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Segmented } from '@/components/segmented';
import { loadArchiveSummary, loadReportSessions, type ArchiveSummary, type SessionSummary } from '@/db/report';
import { DateField } from '@/features/report/date-field';
import { shortDate } from '@/features/report/date-text';
import { ResultCard } from '@/features/report/result-card';
import { SubjectReport } from '@/features/report/subject-report';
import { TimeChart } from '@/features/report/time-chart';
import { SessionRow } from '@/features/study/session-row';
import { useStrings, type Strings } from '@/i18n';
import {
  addDays,
  buildReport,
  customRange,
  previousStart,
  reportRange,
  type DayRange,
  type RangeKind,
  type Report,
} from '@/lib/report';
import { formatDuration } from '@/lib/time';
import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { fonts, text } from '@/theme/typography';

type Loaded = {
  now: number;
  range: DayRange;
  report: Report;
  sessions: SessionSummary[];
  archive: ArchiveSummary;
};

/** "çalışma süresi, önceki 7 güne göre 1 sa 53 dk fazla" */
function comparison(s: Strings, { durationMs, previousMs }: Report, days: number): string {
  if (previousMs === 0) return s.report.studyTime;
  const difference = durationMs - previousMs;
  if (Math.abs(difference) < 60_000) return s.report.same(days);
  const amount = formatDuration(Math.abs(difference), s.units);
  return difference > 0 ? s.report.more(days, amount) : s.report.less(days, amount);
}

export default function ReportScreen() {
  const s = useStrings();
  const db = useSQLiteContext();
  const [kind, setKind] = useState<RangeKind>('week');
  const [custom, setCustom] = useState(() => ({ from: addDays(Date.now(), -13), to: Date.now() }));
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState<unknown>(null);

  // Loads again when the tab opens, the range changes or the app comes back to the front.
  useFocusEffect(
    useCallback(() => {
      let latest = 0;
      const load = async () => {
        const request = ++latest;
        const now = Date.now();
        const range = kind === 'custom' ? customRange(custom.from, custom.to) : reportRange(kind, now);
        try {
          const all = await loadReportSessions(db, previousStart(range), range.end);
          const archive = await loadArchiveSummary(db, range.start, range.end);
          if (request !== latest) return;
          const sessions = all.filter((x) => x.startedAt >= range.start);
          setData({ now, range, report: buildReport(all, range), sessions, archive });
        } catch (reason) {
          if (request === latest) setError(reason);
        }
      };

      void load();
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') void load();
      });
      return () => {
        latest = -1;
        subscription.remove();
      };
    }, [db, kind, custom]),
  );

  if (error !== null) throw error;

  const header = (
    <View style={styles.header}>
      <Text style={styles.title} accessibilityRole="header">
        {s.report.title}
      </Text>
      <Segmented
        options={[
          { value: 'day', label: s.report.day },
          { value: 'week', label: s.report.week },
          { value: 'month', label: s.report.month },
          { value: 'custom', label: s.report.custom },
        ]}
        value={kind}
        onChange={setKind}
      />
      {kind === 'custom' ? (
        <View style={styles.dates}>
          <DateField
            label={s.report.firstDay}
            value={custom.from}
            max={data?.now ?? custom.to}
            onChange={(from) => setCustom({ from, to: Math.max(from, custom.to) })}
          />
          <DateField
            label={s.report.lastDay}
            value={custom.to}
            max={data?.now ?? custom.to}
            onChange={(to) => setCustom({ from: Math.min(custom.from, to), to })}
          />
        </View>
      ) : null}

      {data && data.sessions.length > 0 ? (
        <>
          <View accessible>
            <Text style={styles.total}>{formatDuration(data.report.durationMs, s.units)}</Text>
            <Text style={styles.muted}>{comparison(s, data.report, data.range.days)}</Text>
          </View>
          {data.range.days > 1 ? <TimeChart key={data.range.start} bars={data.report.bars} /> : null}
          <ResultCard report={data.report} />
          <View style={styles.section}>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              {s.report.subjects}
            </Text>
            {data.report.subjects.map((subject) => (
              <SubjectReport key={subject.id} subject={subject} />
            ))}
          </View>
        </>
      ) : data ? (
        <Text style={styles.muted}>{s.report.empty}</Text>
      ) : null}

      {data ? (
        <View style={styles.archive}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            {s.report.archive}
          </Text>
          <Text style={styles.muted}>
            {data.archive.attempts > 0
              ? s.report.archiveSummary(data.archive.questions, data.archive.attempts, data.archive.repeats)
              : s.report.archiveEmpty}
          </Text>
        </View>
      ) : null}

      {data && data.sessions.length > 0 ? (
        <Text style={styles.sectionTitle} accessibilityRole="header">
          {s.report.sessions}
        </Text>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <FlatList
        data={data?.sessions ?? []}
        keyExtractor={(x) => x.id}
        ListHeaderComponent={header}
        renderItem={({ item }) => (
          <SessionRow
            session={item}
            date={data && data.range.days > 1 ? shortDate(s.locale, item.startedAt) : undefined}
            onPress={() => router.push({ pathname: '/result', params: { sessionId: item.id } })}
          />
        )}
        contentContainerStyle={styles.content}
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
    padding: layout.screenPadding,
    paddingBottom: 28,
    gap: 12,
  },
  header: {
    gap: 20,
  },
  title: {
    ...text.title,
    color: colors.primary,
  },
  dates: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  total: {
    fontFamily: fonts.headingBold,
    fontSize: 40,
    lineHeight: 48,
    color: colors.primary,
  },
  muted: {
    ...text.body,
    color: colors.textSecondary,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    ...text.sectionTitle,
    color: colors.primary,
  },
  archive: {
    gap: 4,
  },
});
