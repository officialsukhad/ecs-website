/** Puts static files next to the standalone server, which expects them there when no CDN is used. */
import { cpSync } from 'node:fs';

cpSync('public', '.next/standalone/public', { recursive: true });
cpSync('.next/static', '.next/standalone/.next/static', { recursive: true });
