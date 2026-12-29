import { Logo } from '@/components/logo';

/** Plays once per visit. Animated entirely in CSS and hidden from assistive technology. */
export function Welcome({ replay }: { replay: boolean }) {
  return (
    <div className="welcome no-print" data-replay={replay || undefined} aria-hidden="true">
      <div className="flex flex-col items-center gap-16">
        <Logo className="size-24" />
        <div className="welcome-track">
          <div className="welcome-bar" />
        </div>
      </div>
    </div>
  );
}
