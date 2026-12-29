// Tests what How it works shows: its sections, FAQs, contents and pictures. How it looks and behaves is checked elsewhere.
import fs from 'node:fs';
import path from 'node:path';
import { howView } from '../apps/web/src/how/view.ts';
let good = 0,
  n = 0;
const same = (what, saw, want) => {
  n++;
  const ok = JSON.stringify(saw) === JSON.stringify(want);
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'How it works', what, ok ? '' : JSON.stringify(saw)?.slice(0, 600));
};
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const how = J('data/how-it-works.json');
const every = Object.fromEntries(how.sections.flatMap((s) => (s.screenshot ? [s.screenshot.desktop, s.screenshot.phone] : [])).map((name) => [name, `/${name}`]));
const view = (change = () => {}, pictures = every, majors = 290) => {
  const mine = structuredClone(how);
  change(mine);
  return howView(mine, majors, pictures, 'FAQs');
};
const refused = (change) => {
  try {
    view(change);
    return 'nothing';
  } catch (e) {
    return e.message;
  }
};
const ids = (list) => list.map((x) => x.id);

let v = view();
same('the sections are in order, and have the addresses other pages use', ids(v.sections), ['what', 'test', 'results', 'history', 'majors', 'privacy', 'adults']);
same('“On this page” lists every section, then the FAQs', v.contents, [...v.sections.map((s) => ({ id: s.id, label: s.title })), { id: 'faq', label: 'FAQs' }]);
same('no two addresses are the same', new Set([...ids(v.contents), ...ids(v.faqs)]).size, v.contents.length + v.faqs.length);
same('the question about interest codes comes right after the one about choosing majors', ids(v.faqs).indexOf('how-is-my-interest-code-worked-out') - ids(v.faqs).indexOf('how-does-a-test-choose-its-majors'), 1);

// ---------- Hidden, and out of order ----------
const hide = (list, id) => (h) => (h[list].find((x) => x.id === id).shown = false);
v = view(hide('sections', 'majors'));
same('a hidden section is left out of the page and “On this page”', [ids(v.sections).includes('majors'), ids(v.contents).includes('majors'), v.sections.length], [false, false, how.sections.length - 1]);
v = view(hide('faqs', 'is-this-a-career-test'));
same('a hidden FAQ is left out', [ids(v.faqs).includes('is-this-a-career-test'), v.faqs.length, ids(v.contents).includes('faq')], [false, how.faqs.length - 1, true]);
same('with every FAQ hidden, “On this page” leaves out FAQs', ids(view((h) => h.faqs.forEach((f) => (f.shown = false))).contents).includes('faq'), false);
same('the order comes from the file’s numbers, not from its lines', ids(view((h) => h.sections.reverse()).sections), ids(view().sections));

// ---------- Words ----------
const words = JSON.stringify(view((h) => h, every, 1234));
same('the number of majors is filled in everywhere, with a comma', [words.match(/1,234 majors/g).length, words.includes('{')  && /\{majors\}/.test(words)], [2, false]);
same('any other blank stops the build', refused((h) => (h.faqs[0].text = [{ bullets: ['Has {fields} fields'] }])), 'Nothing fills in {fields} in how-it-works.json.');
same('what the reviewer needs never reaches the page', /proof|passage|onet-vocational/.test(JSON.stringify(view())), false);

// ---------- Pictures ----------
const shown = (pictures) => view(undefined, pictures).sections.filter((s) => s.screenshot).map((s) => s.id);
same('five sections have a picture, with its description', [shown(every), view().sections[0].screenshot], [['what', 'test', 'results', 'history', 'majors'], { desktop: '/how-what-desktop.webp', phone: '/how-what-phone.webp', description: how.sections[0].screenshot.description }]);
same('with no pictures yet, no section shows one', shown({}), []);
const { 'how-test-phone.webp': _, ...one } = every;
same('with only one of its two pictures, a section shows neither', shown(one), ['what', 'results', 'history', 'majors']);
// HowPage.astro looks only for these names, so a photo that's waiting for approval can't slip in
same('every picture’s name starts with “how-”', Object.keys(every).filter((name) => !/^how-[a-z0-9-]+\.(webp|png|jpg)$/.test(name)), []);
same('the samples have a stand-in for all ten', Object.keys(every).filter((name) => !fs.existsSync(path.join('fixtures/images', name))), []);

console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
