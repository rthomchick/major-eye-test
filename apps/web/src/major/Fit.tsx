// “Who it fits”: how this major lines up with the six interest types, and with the student's own code once they have a test.
import { useState } from 'react';
import { Button, FitBars, InterestMap } from '../carotte.js';
import { app } from '../app-words.ts';
import { rules, useTests } from '../student.ts';
import { listOf } from '../words.ts';
import Cited from './Cited.tsx';
import { resultFor } from './result.ts';
import type { Guide } from './view.ts';
import { say } from './words.ts';

const ORDER = ['R', 'I', 'A', 'S', 'E', 'C'];
type Props = { name: string; inText: string; interestTypes: string[]; fit: Guide['fit'] };

export default function Fit({ name, inText, interestTypes, fit }: Props) {
  const tests = useTests();
  const mine = tests && resultFor(interestTypes, tests, rules);
  const [explained, setExplained] = useState(false);
  const typeName = (letter: string) => fit.rows.find((r) => r.letter === letter)!.type;
  const names = (letters: string[]) => listOf(letters.map(typeName));

  const answer = mine && say(['shareNone', 'shareOne', 'shareTwo'][mine.shared.length], { major: inText, types: names(mine.shared) });
  // The code is bold, and so the sentence is split around it
  const [beforeCode, afterCode] = mine ? say('yourCode', { code: '\n', types: names(mine.letters), majorTypes: names(interestTypes) }).split('\n') : [];
  const takeTest = app('common.takeTest');
  const [beforeLink, afterLink] = say('shapeNoTest', { major: inText }).split(takeTest);

  return (
    <>
      {mine ? (
        <p className="major-answer">{answer}</p>
      ) : (
        <div className="major-answer major-answer--test only-with-scripts">
          <p>{say('noTest')}</p>
          <Button href="/">{takeTest}</Button>
        </div>
      )}
      <div className="major-fit">
        <div>
          <h3 className="major-h3">{app('sections.whoItFits')}</h3>
          <p className="major-soft">
            <Cited parts={fit.intro} />{' '}
            <button type="button" className="major-more only-with-scripts" aria-expanded={explained} aria-controls="interest-types" onClick={() => setExplained(!explained)}>
              {say('typesQuestion')}
            </button>
          </p>
          <div id="interest-types" className={explained ? 'major-types' : 'major-types only-without-scripts'}>
            <p>{app('interest.typesIntro')}</p>
            <dl>
              {fit.rows.map((r) => (
                <div key={r.letter}>
                  <dt>{r.type}</dt> <dd>{r.definition}</dd>
                </div>
              ))}
            </dl>
          </div>
          <FitBars rows={fit.rows.map((r) => ({ type: r.type, step: r.step, text: r.text, you: mine?.letters.includes(r.letter) }))} />
        </div>
        <div>
          <h3 className="major-h3">{say('alignTitle')}</h3>
          <p className="major-soft only-with-scripts">
            {mine ? <>{beforeCode}<b>{mine.letters.join('')}</b>{afterCode}</> : <>{beforeLink}<a className="ct-link" href="/">{takeTest}</a>{afterLink}</>}
          </p>
          <InterestMap major={fit.shape} majorName={name} majorInText={inText} you={mine && ORDER.map((t) => mine.shape[t])} yourTypes={mine?.letters} />
          {mine && <p className="major-code"><a className="ct-link" href="/my-results">{say('seeCode')}</a></p>}
        </div>
      </div>
    </>
  ); // prettier-ignore
}
