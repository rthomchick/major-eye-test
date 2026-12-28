// The names a results page needs from the content: every field, and each interest type's name and meaning
import type { Content } from '../content.ts';
import type { InterestType, Names } from './view.ts';

export const namesFor = ({ fields, interestTypes }: Content): Names => ({
  fields: Object.fromEntries(Object.values(fields).map((f) => [f.id, f.name])),
  types: Object.fromEntries(Object.values(interestTypes).map(({ id, name, definition, shortPhrase }): [string, InterestType] => [id, { name, definition, shortPhrase }])),
});
