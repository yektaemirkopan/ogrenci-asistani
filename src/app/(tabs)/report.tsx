import { PlaceholderScreen } from '@/components/placeholder-screen';
import { useStrings } from '@/i18n';

export default function ReportScreen() {
  const s = useStrings();
  return <PlaceholderScreen title={s.report.title} />;
}
