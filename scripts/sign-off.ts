// Saves a person's approval of one guide or job: who, when and which version. Only Richard runs it. Claude never does.
//   npm run sign-off -- guide geology "Richard"    also marks the guide published
//   npm run sign-off -- job hydrologist "Richard"
// The rules are in sign-off-rules.ts, and tests/sign-off.mjs tries them on made-up files.
import path from 'node:path';
import { signOff } from './sign-off-rules.ts';

const at = (folder: string) => path.join(import.meta.dirname, '..', folder);
const { ok, lines } = signOff(process.argv.slice(2), { data: at('data'), research: at('research'), samples: at('fixtures') });
console.log(lines.join('\n'));
process.exit(ok ? 0 : 1);
