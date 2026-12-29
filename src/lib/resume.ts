import 'server-only';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { RESUME_PUBLIC_PATH } from '@/config/site';

/** Checked while pages are prerendered, so the download button only exists when the file does. */
export function isResumeAvailable(): boolean {
  return existsSync(path.join(process.cwd(), 'public', RESUME_PUBLIC_PATH));
}
