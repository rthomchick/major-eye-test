// One saved test's result, or Page not found if this browser doesn't have that test. Until it has looked, it shows neither, so nothing wrong
// ever flashes up, not even in the tab's title.
import { useEffect, useLayoutEffect, useState } from 'react';
import catalog from 'virtual:catalog';
import { app } from '../app-words.ts';
import { Button, FieldDots, GuideCard, Handout, Link, PickList, RxCard, RxSection, UnlockNote } from '../carotte.js';
import NotFound from '../not-found/NotFound.tsx';
import { tabTitle as notFoundTitle } from '../not-found/words.ts';
import { rules, student, useTests } from '../student.ts';
import Lead, { Talk } from './Lead.tsx';
import NeedsScripts from './NeedsScripts.tsx';
import PrintButton, { print, siteAddress } from './PrintButton.tsx';
import { showsUnlock, testResultView, type Names } from './view.ts';
import { say, tabTitles } from './words.ts';

// The title changes together with the page. The server only draws, and React warns if it's asked for a layout effect there.
const useWithPage = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export default function TestResult({ number, names }: { number: number; names: Names }) {
  const tests = useTests();
  const test = tests?.find((t) => t.number === number);
  const [unlocked, setUnlocked] = useState(false);

  useWithPage(() => {
    if (tests) document.title = test ? tabTitles.result : notFoundTitle;
  }, [tests, test]);
  // “Combined results unlocked” shows the first time only, so showing it saves that it was seen
  useWithPage(() => {
    if (!test || !showsUnlock(test, tests!, student().settings().unlockSeen)) return;
    setUnlocked(true);
    student().saveSettings({ unlockSeen: true });
  }, [Boolean(test)]);
  // Going back can bring the page back as it was, and that's a second visit
  useEffect(() => {
    const again = (e: PageTransitionEvent) => e.persisted && setUnlocked(false);
    window.addEventListener('pageshow', again);
    return () => window.removeEventListener('pageshow', again);
  }, []);

  if (!tests) return <main className="ct-page results"><NeedsScripts title={say('title')} /></main>;
  if (!test) return <NotFound />;

  const view = testResultView(test, { tests, majors: catalog, rules, names });
  return (
    <main className="ct-page results results--one">
      <div className="results-bar">
        <a className="results-back" href="/my-results">{view.back}</a>
        <PrintButton label={say('print')} />
      </div>
      <RxCard title={say('title')} meta={view.meta} handout={<Handout title={app('results.handout')} printLabel={say('print')} onPrint={print} address={siteAddress()} />}>
        {unlocked && <UnlockNote title={say('unlockTitle')} action={say('unlockButton')} href="/my-results#combined">{say('unlockText')}</UnlockNote>}
        <Lead view={view} />
        <RxSection title={app('results.yourPicks')}>
          <div className="results-cols">
            <PickList title={say('mostPicked')} items={view.picked} />
            <FieldDots title={say('fieldsTitle')} note={say('fieldsNote')} rows={view.fields} unpicked={view.unpicked} />
          </div>
        </RxSection>
        <RxSection title={app('results.next')}>
          <div className="results-explore">
            <h3 className="ct-subhead">{say('exploreTitle')}</h3>
            {view.exploreText && <p>{view.exploreText}</p>}
            <div className="ct-guidegrid">{view.explore.map((m) => <GuideCard key={m.href} {...m} />)}</div>
          </div>
          <Talk level="h3" />
          <div className="results-actions">
            <Button variant="secondary" href="/">{app('common.takeAnother')}</Button>
            <Link href="/feedback" data-open-feedback>{app('feedbackBar.give')}</Link>
          </div>
        </RxSection>
      </RxCard>
    </main>
  ); // prettier-ignore
}
