// Says whether feedback is working: GET /api/health. 200 means yes and 503 means no, so a service that watches the site can warn Richard.
import type { APIRoute } from 'astro';
import { feedback } from '../../feedback/server/index.ts';

export const prerender = false;

// What to look at. The server's log has the reason.
const WHY = {
  off: 'Its settings aren’t complete',
  columns: 'A column in its Notion database is missing or has the wrong type',
  notes: 'The last note wasn’t saved',
  cleanup: 'The last cleanup of old notes failed',
};
export const GET: APIRoute = async () => {
  const now = await feedback.health();
  return Response.json(now.working ? { feedback: 'working' } : { feedback: 'not working', why: WHY[now.why] }, {
    status: now.working ? 200 : 503,
    headers: { 'Cache-Control': 'no-store' },
  });
};
