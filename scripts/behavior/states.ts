// The private state pages: on a slow computer, a page has to start, and every press its state needs has to count, before it says it's ready.
// If not, its screenshot shows the wrong thing.
import { homeStates } from '../../apps/web/src/dev/states/home.ts';
import { howStates } from '../../apps/web/src/dev/states/how.ts';
import { majorStates } from '../../apps/web/src/dev/states/major.ts';
import { sharedStates } from '../../apps/web/src/dev/states/shared.ts';
import type { Acts } from '../../apps/web/src/dev/states/steps.ts';
import { testStates } from '../../apps/web/src/dev/states/test.ts';
import { PHONE, check, must } from './kit.ts';

const SLOWER = 20; // times
const PATIENCE = 60_000; // ms, because every page takes longer when it's slowed

const pages: Record<string, Record<string, Acts>> = { home: homeStates, 'how-it-works': howStates, major: majorStates, shared: sharedStates, test: testStates };
for (const [page, states] of Object.entries(pages))
  for (const [state, { shows }] of Object.entries(states)) {
    if (!shows) continue;
    const address = `/dev/states/${page}/${state}`;
    check(`${address}, on a computer ${SLOWER} times slower: it shows what it should`, address, async (tab) => {
      await tab.waitForSelector('html[data-staged="ready"]', { state: 'attached' });
      must(shows.length, 'It doesn’t say what it should show');
      // Looks for itself, and doesn't take the page's word for it
      for (const { find, saying, count } of shows) {
        const texts = await tab.locator(find).locator('visible=true').allInnerTexts();
        const found = texts.map((t) => t.trim().replace(/\s+/g, ' ')).filter((t) => !saying || `${t} `.startsWith(`${saying} `));
        must(count === undefined ? found.length : found.length === count, `It wasn’t ready, or a press was lost. ${find} shows “${texts.join(' | ').slice(0, 80)}”, not ${count ?? ''} ${saying ? `“${saying}”` : ''}`);
      }
    }, {
      viewport: PHONE,
      before: async (tab) => {
        tab.setDefaultTimeout(PATIENCE);
        const tools = await tab.context().newCDPSession(tab);
        await tools.send('Emulation.setCPUThrottlingRate', { rate: SLOWER });
      },
    }); // prettier-ignore
  }
