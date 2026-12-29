// Runs once, when the server starts. integrations/feedback-server.mjs puts it there, so the daily cleanup never waits for a visitor.
import { feedback } from './index.ts';

feedback.start();
