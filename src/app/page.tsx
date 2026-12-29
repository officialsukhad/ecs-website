import { Shell } from '@/desktop/shell';
import { isResumeAvailable } from '@/lib/resume';

export default function HomePage() {
  return <Shell resumeAvailable={isResumeAvailable()} />;
}
