// Tests the rules for a printed summary, on made-up pages. scripts/check-print.ts holds real printed pages to the same rules.
import { problemsWith } from '../scripts/printed.ts';
let good = 0,
  n = 0;
const says = (what, pages, why, short = false) => {
  n++;
  const saw = problemsWith(pages, { ...wanted, short });
  const ok = why ? saw.length > 0 && why.test(saw.join(' ')) : !saw.length;
  if (ok) good++;
  console.log(ok ? '  ok ' : ' BAD ', 'Printed  ', what, ok ? '' : JSON.stringify(saw));
};
const LETTER = '0 0 612 792';
const paper = (...texts) => texts.map((text) => ({ size: LETTER, text }));
const foot = 'Sources and address';
const wanted = { whole: ['Tagline Overview', 'Love it Think twice', 'Jobs table', `Get ready ${foot}`], foot, all: `Geology Tagline Overview Love it Think twice Jobs table Get ready ${foot}` };
const [top, lists, jobs, last] = ['GeologyTaglineOverview', 'LoveitThinktwice', 'Jobstable', 'GetreadySourcesandaddress'];

says('one page passes', paper(top + lists + jobs + last));
says('two pages pass', paper(top + lists + jobs, last));
says('two lines in each list pass on one page', paper(top + lists + jobs + last), undefined, true);
says('two lines in each list fail on two pages', paper(top + lists + jobs, last), /all three lines/, true);
says('three pages fail', paper(top + lists, jobs, last), /two pages at most\. It takes 3/);
says('four pages fail', paper(top, lists, jobs, last), /two pages at most\. It takes 4/);
says('a split section fails', paper(top + lists + 'Jobs', 'table' + last), /starts “Jobstable” is split/);
says('a heading alone at the bottom fails', paper(top + lists + jobs + 'Getready', 'Sourcesandaddress'), /starts “Getready.*is split/);
says('only the sources and address on page two fails', paper(top + lists + jobs + 'Getready', 'Sourcesandaddress'), /more than the sources and address/);
says('a missing section fails', paper(top + lists, last), /missing, all or part: “Jobstable/);
says('a missing title fails', paper(top.slice(7) + lists + jobs, last), /prints, once/);
says('something printed twice fails', paper(top + lists + jobs, jobs + last), /prints, once/);
says('another paper size fails', [{ size: LETTER, text: top + lists + jobs }, { size: '0 0 595 842', text: last }], /US Letter\. A page is 0 0 595 842/);

console.log(`\n${good} of ${n} came out right`);
process.exitCode = good === n ? 0 : 1;
