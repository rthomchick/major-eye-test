// Every saved test, and from the third on, what they say together. With no tests there's nothing here, so it goes Home.
import { useEffect, useRef, useState } from 'react';
import catalog from 'virtual:catalog';
import { app } from '../app-words.ts';
import { ConfirmButton, ExploredMeter, Handout, Heatmap, PickList, RecentTests, RxCard, RxSection, TestCard, UnlockPanel } from '../carotte.js';
import { waitingNotes } from '../feedback/waiting.ts';
import { homeWith } from '../home/message.ts';
import { rules, student, useTests } from '../student.ts';
import Lead, { Talk } from './Lead.tsx';
import NeedsScripts from './NeedsScripts.tsx';
import PrintButton, { print, siteAddress } from './PrintButton.tsx';
import { FIELDS_FIRST, combinedView, historyView, type Names } from './view.ts';
import { mine } from './words.ts';

const ASKS_FOR = 3500; // ms, between the two presses on Delete all my tests

/** The browser looks for the “#combined” in an address before the card is there, so this goes to it: on arriving, after a reload and after Back.
 * If the browser has already put the student back where they were, that place stays. */
const goToCombined = (card: HTMLElement | null) => {
  if (card && window.location.hash === `#${card.id}` && !window.scrollY) card.scrollIntoView({ behavior: 'instant' });
};

export default function MyResults({ names }: { names: Names }) {
  const tests = useTests();
  const [allFields, setAllFields] = useState(false);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!tests) return;
    if (tests.length) goToCombined(card.current);
    else window.location.replace('/');
  }, [tests && tests.length > 0]);

  if (!tests?.length) return <main className="ct-page results">{!tests && <NeedsScripts title={app('common.myResults')} />}</main>;

  const deleteAll = () => {
    student().deleteAll();
    // If the browser refused, the tests are still here, and so is the student
    if (student().tests().length) return;
    waitingNotes().removeAll();
    window.location.assign(homeWith('deleted'));
  };
  const asked = { tests, majors: catalog, rules, names };
  const view = combinedView(asked);
  const number = view?.fields.length ?? 0;

  return (
    <main className="ct-page results results--mine">
      <h1 className="results-title">{app('common.myResults')}</h1>
      <p className="results-saved">{mine('saved')}</p>
      <RecentTests title={mine('history')} count={tests.length} takeHref="/">
        {historyView(asked).map((t) => <TestCard key={t.number} {...t} />)}
      </RecentTests>
      {view ? (
        <>
          <div className="results-bar results-bar--end"><PrintButton label={mine('print')} /></div>
          <div id="combined" ref={card}>
            <RxCard level={2} title={app('unlock.label')} meta={view.meta} handout={<Handout title={app('results.handout')} printLabel={mine('print')} onPrint={print} address={siteAddress()} />}>
              <Lead view={view} ring="scroll" />
              <RxSection title={app('results.yourPicks')}>
                <div className="ct-cols">
                  <PickList ranked title={mine('topMajors')} items={view.top} />
                  <PickList title={app('recent.title')} items={view.recent} />
                </div>
                <div className="results-part"><ExploredMeter title={mine('explored')} seen={view.seen} total={view.total} /></div>
                <div className="results-part">
                  <Heatmap
                    title={mine('fieldsTitle')}
                    tests={view.tests}
                    rows={allFields ? view.fields : view.fields.slice(0, FIELDS_FIRST)}
                    expanded={allFields}
                    onShowAll={number > FIELDS_FIRST ? () => setAllFields(!allFields) : undefined}
                    showAllLabel={allFields ? mine('showFewer') : mine('showAll', { number })}
                  />
                </div>
              </RxSection>
              <RxSection title={app('results.next')}><Talk level="h4" /></RxSection>
            </RxCard>
          </div>
        </>
      ) : (
        <div className="results-unlock"><UnlockPanel testsTaken={tests.length} href="/" /></div>
      )}
      <div className="results-delete">
        <ConfirmButton label={mine('delete')} armedLabel={mine('deleteConfirm')} timeout={ASKS_FOR} onConfirm={deleteAll} />
      </div>
    </main>
  ); // prettier-ignore
}
