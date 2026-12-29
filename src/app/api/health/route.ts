import { env } from '@/config/env';

export const dynamic = 'force-dynamic';

/** Used by the container health check, the load balancer and the status widget. */
export function GET() {
  return Response.json(
    {
      status: 'ok',
      environment: env.appEnv,
      version: process.env.NEXT_PUBLIC_APP_VERSION,
      commit: env.commitSha?.slice(0, 7) ?? null,
      uptime: Math.floor(process.uptime()),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
