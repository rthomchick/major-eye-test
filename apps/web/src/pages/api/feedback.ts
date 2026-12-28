// Takes in feedback notes: POST /api/feedback. What a note holds: schema/records.ts. The spec's rules: docs/spec.md, “Feedback”.
import type { APIRoute } from 'astro';
import catalog from 'virtual:catalog';
import { feedbackSent } from '../../../../../schema/records.ts';
import { feedback } from '../../feedback/server/index.ts';
import { safely } from '../../feedback/server/service.ts';

export const prerender = false;

const LARGEST = 16 * 1024; // bytes. The longest comment in the widest letters is under half of that.
const majors = new Set(catalog.map((m) => m.id));
const answer = (status: number, saved = false) => Response.json({ saved }, { status, headers: { 'Cache-Control': 'no-store' } });

/** The words sent, or undefined if there are too many. It stops reading at the limit. */
async function read(request: Request) {
  if (Number(request.headers.get('content-length')) > LARGEST) return undefined;
  const parts: Uint8Array[] = [];
  let size = 0;
  for await (const part of (request.body ?? []) as AsyncIterable<Uint8Array>) {
    size += part.length;
    if (size > LARGEST) return undefined;
    parts.push(part);
  }
  return new TextDecoder().decode(Buffer.concat(parts));
}
const parse = (words: string) => {
  try {
    return JSON.parse(words);
  } catch {
    return undefined;
  }
};

export const POST: APIRoute = async (context) => {
  try {
    const { request } = context;
    // Another website can't send this type without asking first, and nothing here says yes
    if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return answer(415);
    const words = await read(request);
    if (words === undefined) return answer(413);
    const note = feedbackSent.safeParse(parse(words));
    if (!note.success || (note.data.guide && !majors.has(note.data.guide))) return answer(400);
    // The address of whatever connected. Behind a host's own server, that can be the same for many students: see docs-for-builders.md.
    if (!feedback.allows(context.clientAddress)) return answer(429);
    return (await feedback.save(note.data)) ? answer(200, true) : answer(503);
  } catch (e) {
    feedback.log(`Feedback: a note couldn’t be read. The reason: ${safely(e)}.`);
    return answer(500);
  }
};
export const ALL: APIRoute = () => answer(405);
