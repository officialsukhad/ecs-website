/** Runs the production build the same way the container does. Works on Windows, macOS and Linux. */
import { existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const server = path.join(root, '.next', 'standalone', 'server.js');

if (!existsSync(server)) {
  console.error('No production build found. Run "npm run build" first.');
  process.exit(1);
}

// The standalone server does not read .env.local. Variables that are already set win.
const envFile = path.join(root, '.env.local');
if (existsSync(envFile)) process.loadEnvFile(envFile);

process.env.PORT ??= '3000';
process.env.HOSTNAME = process.env.BIND_ADDRESS ?? 'localhost';
await import(pathToFileURL(server).href);
