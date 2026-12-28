// The temporary scoring check, for one saved test. Every figure comes from the shared scoring module, and nothing here is worked out twice.
import catalog from 'virtual:catalog';
import { rules, useTests } from '../student.ts';
import { replay } from './replay.ts';

const major = new Map(catalog.map((m) => [m.id, m]));
const name = (id: string) => major.get(id)?.name ?? id;

export default function ScoringCheck({ number, fields }: { number: number; fields: Record<string, string> }) {
  const tests = useTests();
  const test = tests?.find((t) => t.number === number);
  const title = <h1 className="ct-type-page-title">Temporary: scoring check</h1>;
  if (!tests) return title;
  if (!test) return <>{title}<p>This browser has no test {number}.</p></>;

  const { rounds, setup } = test;
  const code = rules.interestCode(rounds);
  const { arrivals, wrong } = replay(rules, tests.filter((t) => t.number < number), test);
  const why = (round: number, id: string) => arrivals.find((x) => x.round === round && x.major === id)?.kind ?? 'stayed';
  return (
    <>
      <div className="dev-intro">
        {title}
        <p>Test {number}: {rounds.length} picks of {setup.rounds === 'until-done' ? 'until done' : setup.rounds}, {setup.fields.length} fields, descriptions {setup.showDescriptions ? 'on' : 'off'}. The real results page will take this one’s place.</p>
        {wrong && <p role="alert">This test doesn’t follow the rules. {wrong}</p>}
      </div>
      <section>
        <h2 className="ct-type-section-title">Interest code</h2>
        <p data-code>{code.letters.join('')}{code.tossUp ? ' (the third letter is a toss-up)' : ''}</p>
        <table data-types>
          <thead><tr><th scope="col">Type</th><th scope="col">Picked</th><th scope="col">Shown</th></tr></thead>
          <tbody>{Object.entries(code.types).map(([t, c]) => <tr key={t}><th scope="row">{t}</th><td>{c.picks}</td><td>{c.showings}</td></tr>)}</tbody>
        </table>
      </section>
      <section>
        <h2 className="ct-type-section-title">Fields</h2>
        <table data-fields>
          <thead><tr><th scope="col">Field</th><th scope="col">Picked</th><th scope="col">Shown</th><th scope="col">Stands out?</th></tr></thead>
          <tbody>{rules.fieldList(rounds).map((f) => <tr key={f.field}><th scope="row">{fields[f.field]}</th><td>{f.picks}</td><td>{f.showings}</td><td>{rules.standoutFields(rounds).includes(f.field) ? 'Yes' : ''}</td></tr>)}</tbody>
        </table>
      </section>
      <section>
        <h2 className="ct-type-section-title">Majors, in order</h2>
        <table data-majors>
          <thead><tr><th scope="col">Major</th><th scope="col">Picked</th><th scope="col">Longest run</th></tr></thead>
          <tbody>{rules.majorsPicked(rounds).map((m) => <tr key={m.major}><th scope="row">{name(m.major)}</th><td>{m.picks}</td><td>{rules.longestRuns(rounds).get(m.major)}</td></tr>)}</tbody>
        </table>
      </section>
      <section>
        <h2 className="ct-type-section-title">Every round</h2>
        <p>The major picked is in bold, with why each one came up.</p>
        <table data-rounds>
          <thead><tr><th scope="col">Round</th><th scope="col">Lens A</th><th scope="col">Why</th><th scope="col">Lens B</th><th scope="col">Why</th><th scope="col">Seconds</th></tr></thead>
          <tbody>
            {rounds.map((r, i) => (
              <tr key={i}>
                <th scope="row">{i + 1}</th>
                {(['a', 'b'] as const).flatMap((side) => [
                  <td key={side}>{r.pick === side ? <b>{name(r[side])}</b> : name(r[side])}</td>,
                  <td key={`${side} why`}>{why(i + 1, r[side])}</td>,
                ])}
                <td>{(r.ms / 1000).toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
