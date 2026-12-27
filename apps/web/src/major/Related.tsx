// “More majors to explore”: the map of related majors
import { useMemo, useState } from 'react';
import catalog from 'virtual:catalog';
import { MajorMap } from '../carotte.js';
import { rules, useTests } from '../student.ts';
import { relatedMap, type Names } from './related.ts';
import { resultFor } from './result.ts';

export default function Related({ id, names }: { id: string; names: Names }) {
  const [center, setCenter] = useState(id);
  const tests = useTests();
  const code = tests && resultFor([], tests, rules)?.letters;
  const mapFor = useMemo(() => relatedMap(catalog, names), []);
  const map = useMemo(() => mapFor(center, id, code), [center, code?.join()]);
  return (
    <MajorMap
      {...map}
      level={3}
      yourCode={code?.join('')}
      onCenter={(name: string) => setCenter(catalog.find((m) => m.name === name)!.id)}
      onBack={() => setCenter(id)}
      backLabel={catalog.find((m) => m.id === id)!.name}
    />
  );
}
