// The setup card, its options and Start. Changes last for this visit, and Start saves them, unless they came from a counselor's link.
import { Fragment, useEffect, useLayoutEffect, useState } from 'react';
import catalog from 'virtual:catalog';
import { app } from '../app-words.ts';
import { Button, InlineMessage, StartCard, TestOptions, Toast } from '../carotte.js';
import type { Rounds, Setup as TestSetup } from '../history.ts';
import { readLink, toLink } from '../setup-link.ts';
import { student, useTests } from '../student.ts';
import { takeMessage, type Message } from './message.ts';
import { homeView, type Field } from './view.ts';
import { say } from './words.ts';

const MESSAGE_LASTS = 4000; // Carotte's Toast README says about four seconds
// Runs before the page can be pressed. A plain effect runs a moment later on a slow phone, so it could undo a press on Adjust, and Start could
// save the usual setup over the student's own. The server only draws, and React warns if it's asked for a layout effect there.
const useBeforePresses = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const PHONE = '(max-width: 600px)'; // as in home.css

type Props = {
  /** In order */
  fields: Field[];
  /** A first visit's setup, so the first drawing is the same for everyone */
  usual: TestSetup;
  /** On a private state page, the message stays, so there's time to look at it */
  messageStays?: boolean;
};

export default function Setup({ fields, usual, messageStays }: Props) {
  const tests = useTests();
  const [setup, setSetup] = useState(usual);
  const [link, setLink] = useState<Partial<TestSetup>>(); // what a counselor's link asked for
  const [open, setOpen] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [message, setMessage] = useState<Message>();
  const [showing, setShowing] = useState(false);
  const [phone, setPhone] = useState(false);

  useBeforePresses(() => {
    const saved = student();
    const { rounds, fields: chosen, showDescriptions } = saved.settings();
    const ids = fields.map((f) => f.id);
    const asked = readLink(location.search, ids) ?? readLink(location.hash, ids); // a canceled test leaves its counselor's setup after the “#”
    setSetup({ rounds, fields: chosen, showDescriptions, ...asked });
    setLink(asked);
    setOpen(Boolean(asked));
    setBlocked(!saved.canSave());
    // The tester code goes with feedback later. One with a wrong character isn't saved.
    const testerCode = new URLSearchParams(location.search).get('t');
    if (testerCode) saved.saveSettings({ testerCode });
    const left = takeMessage();
    setMessage(left);
    setShowing(Boolean(left));
    delete document.documentElement.dataset.setup; // HomePage.astro hides the card until a counselor's setup is in
  }, []);
  useEffect(() => {
    const narrow = matchMedia(PHONE);
    const look = () => setPhone(narrow.matches);
    look();
    narrow.addEventListener('change', look);
    return () => narrow.removeEventListener('change', look);
  }, []);
  useEffect(() => {
    if (!showing || messageStays) return;
    const timer = setTimeout(() => setShowing(false), MESSAGE_LASTS);
    return () => clearTimeout(timer);
  }, [showing]);

  const change = (changes: Partial<TestSetup>) => setSetup((s) => ({ ...s, ...changes }));
  const choose = (on: (f: Field) => boolean) => change({ fields: fields.filter(on).map((f) => f.id) });
  const start = () => {
    if (link) return location.assign(`/test#${toLink(setup)}`);
    if (student().saveSettings(setup)) location.assign('/test');
    else setBlocked(true);
  };

  const view = homeView({ setup, tests: tests ?? [], linked: Boolean(link), extraRounds: typeof link?.rounds === 'number' ? link.rounds : undefined, fields, majors: catalog });
  const card = (
    <div className="home-card" key="card">
      <StartCard label={view.label} summary={view.summary} open={open} onToggle={setOpen} controls="test-options" />
      {open && (
        <TestOptions
          id="test-options"
          rounds={setup.rounds === 'until-done' ? 0 : setup.rounds}
          roundOptions={view.roundOptions}
          onRounds={(value) => change({ rounds: (value || 'until-done') as Rounds })}
          fields={view.fields}
          onField={(id) => choose((f) => setup.fields.includes(f.id) !== (f.id === id))}
          onPreset={(preset) => choose((f) => preset === 'all' || f.stem === (preset === 'stem'))}
          scope={view.scope}
          scopeNote={view.scopeNote}
          showDescriptions={setup.showDescriptions}
          onShowDescriptions={(showDescriptions) => change({ showDescriptions })}
        />
      )}
    </div>
  );
  const begin = (
    <Fragment key="begin">
      {blocked && (
        <div className="home-blocked">
          <InlineMessage kind="error">{app('common.storageBlocked')}</InlineMessage>
        </div>
      )}
      <div className="home-start">
        <Button size="lg" block disabled={blocked || !view.canStart} onClick={start}>{say('start')}</Button>
        <p>{view.time} {say('saved')}</p>
      </div>
    </Fragment>
  );
  return (
    <div className="home-setup only-with-scripts">
      {/* home.css draws Start above the card on a phone. This gives the Tab key and screen readers the same order. */}
      {phone ? [begin, card] : [card, begin]}
      <Toast visible={showing}>{message && say(message)}</Toast>
    </div>
  );
}
