import { PlaceholderScreen } from '@/components/placeholder-screen';
import { useStrings } from '@/i18n';

export default function ArchiveScreen() {
  const s = useStrings();
  return <PlaceholderScreen title={s.archive.title} />;
}
