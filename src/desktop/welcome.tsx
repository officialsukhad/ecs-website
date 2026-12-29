import { Logo } from '@/components/logo';
import { site } from '@/config/site';

/** Plays once per visit. Animated entirely in CSS and hidden from assistive technology. */
export function Welcome({ replay }: { replay: boolean }) {
  return (
    <div className="welcome no-print" data-replay={replay || undefined} aria-hidden="true">
      <div className="flex flex-col items-center gap-5">
        <Logo animated className="size-24" />
        <span className="welcome-word text-lg font-semibold tracking-tight">{site.name}</span>
      </div>
    </div>
  );
}
