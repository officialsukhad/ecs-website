/**
 * The monogram: an S laid out as three stacked slabs, like terraces or blades in a rack,
 * with one lamp lit at the end of the top one.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" fill="currentColor">
      <path d="M13 10h25a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H22v6H11V12a2 2 0 0 1 2-2Z" />
      <path d="M11 26h40a2 2 0 0 1 2 2v10H13a2 2 0 0 1-2-2V26Z" />
      <path d="M42 36h11v16a2 2 0 0 1-2 2H13a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h29v-6Z" />
      <rect x="44" y="10" width="9" height="12" rx="2" fill="#f5ac42" />
    </svg>
  );
}
