// The server's one feedback service. /api/feedback, /api/health and the daily cleanup share it.
// The live build has no trace of the sample site's stand-in, and the sample build doesn't know Notion's address, because each build keeps
// only its own half of this line. scripts/behavior/feedback-server.ts looks through both.
import { notionAt } from './notion.ts';
import { feedbackService } from './service.ts';
import { TIMES, liveSettings, sampleSettings } from './settings.ts';

const { to, off, times: changed } = import.meta.env.SAMPLES ? sampleSettings(process.env) : liveSettings(process.env);
const times = { ...TIMES, ...changed };

export const feedback = feedbackService({ notion: to && notionAt(to, times.wait), off, times });
