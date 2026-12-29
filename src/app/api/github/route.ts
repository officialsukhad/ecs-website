import { getGitHubOverview } from '@/integrations/github';

export const dynamic = 'force-dynamic';

export async function GET() {
  const overview = await getGitHubOverview();
  const maxAge = overview.source === 'live' ? 300 : 60;
  return Response.json(overview, {
    headers: { 'Cache-Control': `public, max-age=${maxAge}, stale-while-revalidate=600` },
  });
}
