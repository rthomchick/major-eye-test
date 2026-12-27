// “Get ready”: how you get in, then the pathway and tips for the route the student picks. The browser remembers the route.
// The page is built with both routes in it, so they can both be read with JavaScript off.
import { useEffect, useState } from 'react';
import { GetReadyHero, Pathway, SegmentedControl } from '../carotte.js';
import { student } from '../student.ts';
import Cited from './Cited.tsx';
import type { Guide } from './view.ts';
import { say } from './words.ts';

type Ready = Guide['ready'];
type Route = keyof Ready['routes'];

const Steps = ({ route }: { route: Ready['routes'][Route] }) => (
  <Pathway variant="track" steps={route.steps.map((s) => ({ ...s, items: s.items.map((item, i) => <Cited key={i} parts={item} />) }))} />
);
const Tips = ({ route }: { route: Ready['routes'][Route] }) => (
  <ul className="major-tips">
    {route.tips.map((t) => (
      <li key={t.question}>
        <h5>{t.question}</h5>
        <p><Cited parts={t.answer} /></p>
      </li>
    ))}
  </ul>
); // prettier-ignore

export default function GetReady({ inText, ready }: { inText: string; ready: Ready }) {
  const [route, setRoute] = useState<Route>('high-school');
  const [open, setOpen] = useState(false); // false in the built page, which carries both routes
  useEffect(() => {
    setRoute(student().settings().route);
    setOpen(true);
  }, []);
  const pick = (next: Route) => {
    setRoute(next);
    student().saveSettings({ route: next });
  };
  const now = ready.routes[route];
  const other = ready.routes['community-college'];
  return (
    <>
      <div className="ct-page major-ready">
        <GetReadyHero
          major={inText}
          answer={<Cited parts={ready.answer} />}
          summary={<Cited parts={now.summary} />}
          check={ready.check}
          traits={now.traits.map((t) => ({ title: t.title, text: <Cited parts={t.text} /> }))}
        />
        {!open && (
          <div className="only-without-scripts major-other">
            <h3 className="major-h3">{other.label}</h3>
            <p><Cited parts={other.summary} /></p>
            <ul>{other.traits.map((t) => <li key={t.title}><b>{t.title}</b> <Cited parts={t.text} /></li>)}</ul>
          </div>
        )}
      </div>
      <div className="major-band">
        <div className="ct-page">
          <div className="major-pathhead">
            <div>
              <h3 className="major-h3">{say('pathTitle', { major: inText })}</h3>
              <p className="major-soft">{now.intro}</p>
            </div>
            <div className="only-with-scripts">
              <SegmentedControl
                variant="quiet"
                label={say('routeLabel')}
                labelHidden
                options={Object.entries(ready.routes).map(([value, r]) => ({ value, label: r.label }))}
                value={route}
                onChange={(value) => pick(value as Route)}
              />
            </div>
          </div>
          <Steps route={now} />
          {!open && (
            <div className="only-without-scripts major-other">
              <p className="major-soft">{other.intro}</p>
              <Steps route={other} />
            </div>
          )}
          <div className="major-tipsbox">
            <h4>{say('tipsTitle')}</h4>
            <Tips route={now} />
            {!open && (
              <div className="only-without-scripts major-other">
                <p className="major-soft">{other.label}</p>
                <Tips route={other} />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  ); // prettier-ignore
}
