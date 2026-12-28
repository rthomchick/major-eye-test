// Tests what Browse majors works out: its order, its counts, its search, and the place Back brings back. How it looks and behaves is checked elsewhere.
import fs from 'node:fs';
import { readPlace } from '../apps/web/src/browse/place.ts';
import { wordsIn } from '../apps/web/src/browse/search.ts';
import { count, find, listMajors, streak } from '../apps/web/src/browse/view.ts';
import { linkPreview, say } from '../apps/web/src/browse/words.ts';
import { ownPhoto } from '../apps/web/src/photos.ts';
import { sampleContent } from './helpers/content.mjs';
let good = 0,
  n = 0;
const same = (what, saw, want) => {
  n++;
  const ok = JSON.stringify(saw) === JSON.stringify(want);
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Browse   ', what, ok ? '' : JSON.stringify(saw)?.slice(0, 600));
};
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const fields = J('data/fields.json').sort((a, b) => a.order - b.order);
const real = J('data/majors.json').map((m) => ({ ...m, description: m.longerDescription, hasGuide: false }));
const having = (changes) => real.map((m) => ({ ...m, ...changes[m.id] }));
const all = listMajors(fields, real);

// ---------- The list ----------
same('every field, in order', all.map((g) => g.id), fields.map((f) => f.id));
same('every major, once', [count(all), new Set(all.flatMap((g) => g.majors.map((m) => m.id))).size], [real.length, real.length]);
same('each in its own field, with its address and longer description', all.every((g) => g.majors.every((m) => real.some((r) => r.id === m.id && r.field === g.id && r.longerDescription === m.desc) && m.href === `/majors/${m.id}`)), true);
same('A to Z', all.every((g) => g.majors.every((m, i) => !i || g.majors[i - 1].name.localeCompare(m.name, 'en') < 0)), true);
const guides = listMajors(fields, having({ zoology: { hasGuide: true }, geology: { hasGuide: true } }))[0].majors;
same('finished guides come first, A to Z, then the rest', guides.slice(0, 3).map((m) => [m.id, m.guide]), [['geology', true], ['zoology', true], [all[0].majors[0].id, false]]);
const off = listMajors(fields, having({ geology: { inTheTest: false } }));
same('a switched-off major isn’t listed, counted or found', [count(off), off[0].majors.some((m) => m.id === 'geology'), find(off, 'geology').groups.some((g) => g.majors.some((m) => m.id === 'geology'))], [real.length - 1, false, false]);
same('a field with nothing left in it doesn’t show', listMajors(fields, real.map((m) => ({ ...m, inTheTest: m.field !== 'AGR' }))).length, fields.length - 1);
same('the introduction counts from the data, and the link preview says the same', [say('intro', { total: count(all), fields: all.length }), linkPreview({ total: count(all), fields: all.length }).description], Array(2).fill(`${real.length} majors across ${fields.length} fields, from Nursing to Toy Design.`));
same('it names two majors that are really there', ['nursing', 'toy-design'].every((id) => real.some((m) => m.id === id)), true);

// ---------- Search ----------
// Made-up majors, so each rule is tested on its own
const made = (name, description = '', field = 'X') => ({ id: name, name, description, field, inTheTest: true, hasGuide: false });
const finds = (search, ...majors) => find(listMajors([{ id: 'X', name: 'Arts & Crafts' }], majors), search).groups.flatMap((g) => g.majors.map((m) => m.name));
const hit = (search, text) => finds(search, made('Name', text)).length === 1;
same('the start of a word, in the name, the description or the field', [finds('geo', made('Geology')), finds('roc', made('Geology', 'Study rocks')), finds('craf', made('Geology'))], [['Geology'], ['Geology'], ['Geology']]);
same('not the middle of a word', [hit('ology', 'geology'), hit('mart', 'smart')].concat(finds('eology', made('Geology')).length), [false, false, 0]);
same('capital letters, accents and spaces around it don’t matter', [hit('ROCKS', 'rocks'), hit('  rocks  ', 'Rocks'), hit('cafe', 'Café'), hit('café', 'cafe')], [true, true, true, true]);
same('every word has to match', [hit('rocks water', 'Study rocks and water'), hit('rocks fire', 'Study rocks and water')], [true, false]);
same('in any order, and in different places', [hit('water rocks', 'Study rocks and water'), finds('crafts rocks geology', made('Geology', 'Study rocks'))], [true, ['Geology']]);
const PAIRS = [['animal', 'animals'], ['study', 'studies'], ['city', 'cities'], ['class', 'classes'], ['box', 'boxes'], ['virus', 'viruses'], ['crisis', 'crises'], ['child', 'children'], ['woman', 'women'], ['person', 'people'], ['tooth', 'teeth'], ['wolf', 'wolves'], ['life', 'lives'], ['movie', 'movies'], ['horse', 'horses'], ['hero', 'heroes'], ['ad', 'ads'], ['menu', 'menus'], ['taxi', 'taxis'], ['fungus', 'fungi'], ['bacterium', 'bacteria']];
same('one and many are the same, both ways', PAIRS.filter(([one, many]) => !hit(one, `the ${many} here`) || !hit(many, `the ${one} here`)), []);
same('many still has to be the whole word', [hit('farms', 'farming'), hit('animals', 'animated')], [false, false]);
same('words that only look like many aren’t shortened', [hit('news', 'new things'), hit('business', 'busines'), hit('physics', 'physicians')], [false, false, false]);
same('“&” and “and” are the same', [hit('food & farms', 'food and farms'), hit('food and farms', 'food & farms'), finds('arts and crafts', made('Geology')), finds('arts & crafts', made('Geology'))], [true, true, ['Geology'], ['Geology']]);
same('punctuation doesn’t matter', [hit('pre-med', 'a pre-med path'), hit('women’s', "women's health"), hit("women's", 'women’s health'), hit('womens', 'women’s health'), hit('earth', 'Earth’s story'), hit('(ux)', 'Experience (UX)')], Array(6).fill(true));
same('a search with no word in it finds nothing', [hit('?!', 'rocks'), find(all, '…').searching], [false, true]);
same('only spaces is an empty search', [find(all, '   ').searching, find(all, '').searching, count(find(all, ' ').groups)], [false, false, real.length]);
same('only fields with matches are left, in order', find(all, 'animals').groups.every((g, i, l) => g.majors.length && (!i || fields.findIndex((f) => f.id === l[i - 1].id) < fields.findIndex((f) => f.id === g.id))), true);

// On the real majors
const ids = (search) => find(all, search).groups.flatMap((g) => g.majors.map((m) => m.id)).sort();
const byHand = (test) => real.filter(test).map((m) => m.id).sort();
same('“animals” finds exactly the majors with “animal” or “animals” in them', [ids('animals'), ids('animals').length > 3], [byHand((m) => /\banimals?\b/i.test(`${m.name} ${m.longerDescription}`)), true]);
same('“menus” finds what “menu” does, and “fungus” what “fungi” does', [ids('menus'), ids('menu').length > 0, ids('fungus').length > 0], [ids('menu'), true, true]);
const endsLikeMany = [...new Set(real.flatMap((m) => wordsIn(`${m.name} ${m.longerDescription}`)))].filter((w) => /[iu]s$/.test(w));
same('a word like “campus” or “crisis” finds only majors with that word in them', [endsLikeMany.length > 3, endsLikeMany.filter((w) => ids(w).join() !== byHand((m) => wordsIn(`${m.name} ${m.longerDescription} ${fields.find((f) => f.id === m.field).name}`).some((x) => x.startsWith(w) || (w === 'crisis' && x === 'crises'))).join())], [true, []]);
same('a field’s whole name finds all of it', fields.every((f) => real.filter((m) => m.field === f.id).every((m) => ids(f.name).includes(m.id))), true);
same('“&” in a field’s name can be typed as “and”', fields.every((f) => ids(f.name).join() === ids(f.name.replace('&', 'and')).join()), true);
same('every major’s own name finds it', real.filter((m) => !ids(m.name).includes(m.id)).map((m) => m.id), []);
same('the three words in the search box all find something', ['animals', 'building', 'writing'].map((w) => say('searchHint').includes(w) && ids(w).length > 0), [true, true, true]);
same('nothing found', [ids('quidditch'), say('noMatch', { search: 'quidditch' })], [[], 'No majors match “quidditch”. Try a broader word, like “animals” or “building”.']);
same('one match has its own words', [say('matches', { number: 1 }), say('matches', { number: 2 }), say('found', { number: 1 }), say('found', { number: 2 })], ['1 match', '2 matches', '1 major matches.', '2 majors match.']);
same('words', wordsIn('User Experience (UX) Design & Women’s Café'), ['user', 'experience', 'ux', 'design', 'and', 'women', 'cafe']);

// ---------- Recent picks ----------
same('a streak shows from two wins in a row', [streak(1), streak(2), streak(5)], [undefined, 'Beat 2 majors in a row', 'Beat 5 majors in a row']);
const samples = sampleContent();
same('only a major’s own approved photo shows, never its field’s', [ownPhoto('geology', samples)?.subject, ownPhoto('italian', samples)], ['major-geology', undefined]);

// ---------- The place that Back brings back ----------
const place = { search: 'animals', opened: ['SCI'], folded: ['AGR'], y: 640 };
const FIELDS = fields.map((f) => f.id);
same('a place survives', readPlace({ browse: place, index: 3 }, FIELDS), place);
same('nothing kept, so it starts fresh', [readPlace(null, FIELDS), readPlace({}, FIELDS), readPlace({ browse: 'x' }, FIELDS)], [undefined, undefined, undefined]);
same('a damaged one is repaired', readPlace({ browse: { search: 5, opened: ['SCI', 'LAW', 7], folded: 'AGR', y: -4 } }, FIELDS), { search: '', opened: ['SCI'], folded: [], y: 0 });

console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
