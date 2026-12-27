// The private /dev/components page: every Carotte component, in the states its README describes.
// Labels and set phrases come from data/. Everything else is a made-up sample from fixtures/components.json.
// It uses no layout setting, because components follow the screen by themselves: narrow the window to see them on a phone.
import { Fragment, useState } from 'react';
import * as C from '../carotte.js';
import outlines from '../../../../packages/carotte/components/us-map.mjs';
import fields from '../../../../data/fields.json';
import types from '../../../../data/interest-types.json';
import pairs from '../../../../data/slider-pairs.json';
import S from '../../../../fixtures/components.json';
import photo from '../../../../fixtures/images/sample-photo.svg?url';
import screenDesktop from '../../../../fixtures/images/sample-screen-desktop.svg?url';
import screenPhone from '../../../../fixtures/images/sample-screen-phone.svg?url';
import { w } from './words.js';

const none = () => {};
const typeOf = (letter) => types.find((t) => t.id === letter);

// Keeps one value, so a control on the page really works
function Live({ start, children }) {
  const [value, set] = useState(start);
  return children(value, set);
}

/* ---------- The bigger pieces ---------- */

const headerLinks = [
  { id: 'test', href: '#GlobalHeader' },
  { id: 'results', href: '#GlobalHeader' },
  { id: 'browse', href: '#GlobalHeader' },
  { id: 'help', href: '#GlobalHeader' },
];
const header = (props) => <C.GlobalHeader homeHref="#GlobalHeader" links={headerLinks} {...props} />;

const testCard = ({ number, ...t }) => <C.TestCard key={number} number={number} href="#TestCard" {...t} />;
const streak = (n) => w('lens.beatMany', { number: n });
const pickCards = S.picks.map((p, i) => (
  <C.PickCard key={p.name} name={p.name} href="#PickCard" stat={streak(p.streak)} image={i % 2 ? undefined : photo} />
));

const letters = (fill) => S.letters.map((l, i) => ({ letter: l.letter, name: typeOf(l.letter).name, gloss: typeOf(l.letter).shortPhrase, ...fill(l, i) }));
const summary = (props) => (
  <C.RxSummary label={w('result:pointTo')} headline={S.tests[0].headline} {...props}>
    {S.rx.text}
  </C.RxSummary>
);
const heatRows = S.heat.map(({ field, cells }) => {
  const list = cells.split(' ').map((c) => (c === '-' ? null : { picked: +c.split('/')[0], shown: +c.split('/')[1] }));
  const sum = (key) => list.reduce((n, c) => n + (c ? c[key] : 0), 0);
  return { field, total: `${sum('picked')}/${sum('shown')}`, cells: list };
});

const figureWords = {
  pay: w('major:figurePay', { group: S.group, number: 5 }),
  jobs: w('major:figureJobs', { group: S.group }),
  degree: w('major:figureDegree', { group: S.group }),
};
const figures = S.figures.map((f) => ({ value: f.value, cite: f.cite, label: figureWords[f.kind] }));

const salary = (pay) => <C.SalaryRange {...pay} overText={w('major:payOver', { pay: '{pay}' })} onCite={none} />;
const pays = [S.pay, S.payNoRange, S.payHourly, S.payOver, S.pay];
const jobs = S.jobs.map((name, i) => ({
  name,
  image: i === 1 ? undefined : photo,
  alt: '',
  description: S.jobText,
  descriptionCite: 1,
  line: i === 0 ? S.jobLine : undefined,
  salary: { ...pays[i], overText: w('major:payOver', { pay: '{pay}' }) },
  payNote: i === 3 ? w('major:employeesOnly') : undefined,
  facts: [
    [w('major:toStart'), w('degree.bachelorsDegree')],
    [w('major:license'), S.license, 2],
    [w('major:growth'), w('major:growthValue', { growth: S.aiRows[i].growth, compared: w('major:growthAbout') })],
    [w('ai.exposure'), S.aiRows[i].level ? w('major:aiValue', { level: w(`ai.level${S.aiRows[i].level}`) }) : w('major:notRated')],
  ],
  hires: i === 2 ? undefined : S.hires,
  hiresCite: 1,
}));
const aiWords = ['', w('major:aiLow'), w('major:aiModerate'), w('major:aiHigh'), w('major:aiVeryHigh')];

const facts = [
  { label: w('major:factColleges'), value: S.banner.facts[0] },
  { label: w('major:factGraduates'), value: S.banner.facts[1] },
  { label: w('major:factGrowth', { year: 2019 }), value: S.banner.facts[2] },
];
const credit = { credit: S.banner.credit, creditHref: '#MajorBanner', photoHref: '#MajorBanner' };
const banner = (props) => <C.MajorBanner name={S.banner.name} lede={S.banner.lede} stats={facts} photo={{ src: photo, alt: '', ...credit }} {...props} />;

const pathway = [w('major:grades9And10'), w('major:grade11'), w('major:grade12'), w('major:firstYear')].map((when, i) => ({
  when,
  title: S.pathway[i],
  items: S.pathwayItems,
  ...(i === 3 ? { dest: true, destLabel: w('major:collegeStarts') } : {}),
}));

const rates = { open: w('major:openAdmission'), none: w('major:noRate'), closed: w('major:closed') };
const schoolTypes = { public: w('major:public'), nonprofit: w('major:nonprofit'), forprofit: w('major:forProfit') };
const colleges = S.colleges.map((c) => ({
  id: c.name,
  name: c.name,
  href: c.rate === 'closed' ? undefined : '#SchoolList',
  place: `${c.city}, ${c.state}. ${schoolTypes[c.type]}`,
  grads: c.grads === 'withheld' ? w('major:withheld') : c.grads,
  type: c.type,
  ...(rates[c.rate] ? { admission: rates[c.rate] } : { admitted: c.rate }),
  ...(c.x == null ? {} : { x: c.x, y: c.y }),
}));
const collegeMap = (zoom) => ({
  outlines,
  zoom,
  label: w('major:mapLabel', { major: S.ready.major }),
  typeLabels: Object.values(schoolTypes),
  keyLabel: w('major:mapKey'),
  off: w('major:offMap', { number: 1 }),
});

// While a message shows, there's no list, note or map
const noList = { schools: [], moreLabel: undefined, note: undefined, map: undefined };

function Schools(props) {
  const [sort, setSort] = useState('graduates');
  const [state, setState] = useState('');
  const [near, setNear] = useState(false);
  const [on, setOn] = useState([]);
  const [open, setOpen] = useState(false);
  const flip = (v) => setOn(on.includes(v) ? on.filter((x) => x !== v) : [...on, v]);
  const shown = colleges.filter((c) => (!on.length || on.includes(c.type)) && (!state || c.place.includes(`, ${state}.`)));
  if (sort === 'name') shown.sort((a, b) => a.name.localeCompare(b.name));
  return (
    <C.SchoolList
      schools={shown}
      fold={5}
      open={open}
      moreLabel={shown.length > 5 ? (open ? w('major:showFewer') : w('major:showAll', { number: shown.length })) : undefined}
      onMore={() => setOpen(!open)}
      sort={{
        value: sort,
        onChange: setSort,
        options: [
          { value: 'graduates', label: w('major:sortGraduates') },
          { value: 'name', label: w('major:sortName') },
        ],
      }}
      state={{
        value: state,
        onChange: setState,
        options: [{ value: '', label: w('major:allStates') }, ...[...new Set(S.colleges.map((c) => c.state))].sort().map((s) => ({ value: s, label: s }))],
      }}
      near={{ on: near, onChange: setNear }}
      filters={[{ label: w('major:filterType'), on, onChange: flip, options: Object.entries(schoolTypes).map(([value, label]) => ({ value, label })) }]}
      onClear={on.length || state ? () => (setOn([]), setState('')) : undefined}
      message={shown.length ? undefined : w('major:noMatch')}
      note={w('major:withheldNote')}
      map={collegeMap(state && outlines.states[state] ? state : undefined)}
      {...props}
    />
  );
}

const relative = (m) => ({ ...m, href: '#MajorMap', why: [w('major:sameSubjects')], description: S.fieldMajors[0].desc, field: S.breadcrumb[0], math: w('major:mathModerate') });
function RelatedMap(props) {
  const home = { ...S.map.center, math: w('major:mathModerate'), href: '#MajorMap', home: true };
  const [center, setCenter] = useState(home);
  const others = S.map.inner.map((m) => (m.name === center.name ? { ...S.map.center, size: 0.8 } : m));
  return (
    <C.MajorMap
      level={4}
      center={center}
      inner={others.map(relative)}
      outer={S.map.outer.map(relative)}
      yourCode="IRA"
      onCenter={(name) => {
        const next = S.map.inner.find((m) => m.name === name);
        if (next) setCenter({ ...relative(next), home: false });
      }}
      onBack={() => setCenter(home)}
      {...props}
    />
  );
}

// A test you can play: pick five times in a row to retire a major
function PlayPhoropter() {
  const [r, set] = useState({ a: 0, b: 1, next: 2, round: 1, won: null, streak: 0, retired: undefined });
  const pick = (side) => {
    const same = r.won === side;
    const streakNow = same ? r.streak + 1 : 1;
    const at = (n) => (r.next + n) % S.lenses.length;
    const lose = side === 'A' ? 'b' : 'a';
    const win = side === 'A' ? 'a' : 'b';
    const fresh = [0, 1, 2, 3].map(at).filter((i) => i !== r[win] && i !== r[lose]);
    const retired = streakNow >= 5;
    set({ ...r, [lose]: fresh[0], ...(retired ? { [win]: fresh[1] } : {}), next: at(retired ? 2 : 1), round: r.round + 1, won: retired ? null : side, streak: retired ? 0 : streakNow, retired: retired ? S.lenses[r[win]].name : undefined });
  };
  return (
    <C.Phoropter
      a={{ ...S.lenses[r.a], kept: r.won === 'A' ? r.streak : false }}
      b={{ ...S.lenses[r.b], kept: r.won === 'B' ? r.streak : false }}
      retired={r.retired}
      round={r.round}
      newMajorText={w('test:newMajor', { number: '{number}', side: '{side}', major: '{major}' })}
      onPick={pick}
    />
  );
}

function Options({ start, unseen }) {
  const [rounds, setRounds] = useState(25);
  const [on, setOn] = useState(start);
  const [descriptions, setDescriptions] = useState(true);
  const list = fields.map((f) => ({ id: f.id, label: f.name, count: S.fieldCounts[f.id], on: on.includes(f.id) }));
  const count = (all) => all.reduce((n, f) => n + f.count, 0);
  const preset = (k) => setOn(fields.filter((f) => k === 'all' || f.stem === (k === 'stem')).map((f) => f.id));
  return (
    <C.TestOptions
      rounds={rounds}
      roundOptions={[15, 25, 40, { value: 0, label: w('home:untilDone') }]}
      onRounds={setRounds}
      fields={list}
      onField={(id) => setOn(on.includes(id) ? on.filter((x) => x !== id) : [...on, id])}
      onPreset={preset}
      scope={on.length ? w('home:included', { number: count(list.filter((f) => f.on)), total: count(list) }) + (unseen ? ` ${w('home:unseen', { number: 3 })}` : '') : w('home:noFields')}
      scopeNote={unseen && on.length ? w('home:addField') : undefined}
      showDescriptions={descriptions}
      onShowDescriptions={setDescriptions}
    />
  );
}

function Questions({ answered }) {
  const [closer, setCloser] = useState(answered ? 4 : null);
  const [fresh, setFresh] = useState(answered ? 'yes' : null);
  return (
    <>
      <C.RatingScale legend={w('feedback.closerLook')} value={closer} onChange={setCloser} lowLabel={w('feedback.closerLookLow')} highLabel={w('feedback.closerLookHigh')} />
      <C.ChipGroup label={w('feedback.newMajor')} mode="radio">
        {[
          ['yes', 'feedback.newMajorYes'],
          ['no', 'feedback.newMajorNo'],
          ['unsure', 'feedback.newMajorNotSure'],
        ].map(([value, label]) => (
          <C.Chip key={value} mode="radio" selected={fresh === value} onClick={() => setFresh(value)}>
            {w(label)}
          </C.Chip>
        ))}
      </C.ChipGroup>
      <C.TextField label={w('feedback.comment')} multiline rows={3} placeholder={w('feedback.commentExample')} />
    </>
  );
}
const sheet = (props, answered = true) => (
  <div className="dev-sheet">
    <C.FeedbackSheet contained height={580} dataHref="#FeedbackSheet" status="" onClose={none} {...props}>
      <Questions answered={answered} />
    </C.FeedbackSheet>
  </div>
);
function LiveFeedback() {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const close = () => (setOpen(false), setSent(false));
  return (
    <>
      <C.FeedbackBar expanded={open} onGiveFeedback={() => setOpen(true)} />
      <C.FeedbackSheet open={open} sent={sent} canSend status="" dataHref="#FeedbackSheet" onClose={close} onCancel={close} onSend={() => setSent(true)}>
        <Questions answered />
      </C.FeedbackSheet>
    </>
  );
}

const jumpOptions = fields.map((f) => ({ value: f.id, label: f.name, count: S.fieldCounts[f.id] }));
const group = (props) => (
  <C.FieldGroup title={fields[0].name} countLabel={w('common.majors', { number: S.fieldMajors.length })} majors={S.fieldMajors} fold={9} moreLabel={w('browse:showAll', { number: S.fieldMajors.length })} {...props} />
);
const tocSections = S.steps.map((s, i) => ({ id: `toc-${i}`, label: s.when }));
const copyLink = w('share.copy');
const promo = { title: w('browse:promoTitle'), text: w('browse:promoText'), note: w('browse:promoNote'), actionLabel: w('common.takeTest'), href: '#TestPromo' };
const segment = [
  { value: 'hs', label: w('route.highSchool') },
  { value: 'cc', label: w('route.communityCollege') },
];

/* ---------- The list: [group, [[component, states, note]]]. A state is [label, element, options] ---------- */

const wide = { bleed: true };
const card = { card: true };
const icons = ['menu', 'close', 'chevron-down', 'chevron-up', 'chevron-left', 'chevron-right', 'info', 'print', 'arrow-right', 'eye', 'play', 'expand', 'reset', 'pin', 'filters', 'check'];

const groups = [
  ['Actions', [
    ['Button', [
      ['Primary, secondary and text', <div className="dev-row"><C.Button>{w('test:seeResults')}</C.Button><C.Button variant="secondary">{w('test:undo')}</C.Button><C.Button variant="text">{w('test:cancel')}</C.Button></div>],
      ['Small', <C.Button variant="secondary" size="sm">{w('feedbackBar.give')}</C.Button>],
      ['Disabled', <div className="dev-row"><C.Button disabled>{w('feedback.send')}</C.Button><C.Button variant="secondary" disabled>{w('test:undo')}</C.Button></div>],
      ['As a link', <C.Button href="#Button">{w('common.takeTest')}</C.Button>],
      ['Large, full width', <C.Button size="lg" block>{w('home:start')}</C.Button>],
      ['Sparkle: press to play it once', <Live start={false}>{(on, set) => <C.Button sparkle={on} onClick={() => { set(false); setTimeout(() => set(true), 50); }}>{w('test:seeResults')}</C.Button>}</Live>],
    ]],
    ['Link', [['In a sentence', <p>{S.linkText[0]}<C.Link href="#Link">{w('major:seeCode')}</C.Link>{S.linkText[1]}</p>]]],
    ['IconButton', [
      ['Plain', <div className="dev-row"><C.IconButton icon="close" label={w('feedback.close')} /><C.IconButton icon="print" label={w('result:print')} /></div>],
      ['Round', <div className="dev-row"><C.IconButton icon="chevron-left" variant="round" label={w('history.newer')} /><C.IconButton icon="chevron-right" variant="round" label={w('history.older')} /></div>],
    ]],
    ['ConfirmButton', [
      ['Before the first press: press it to try', <C.ConfirmButton label={w('results:delete')} armedLabel={w('results:deleteConfirm')} onConfirm={none} />],
      ['After the first press', <C.ConfirmButton label={w('test:cancel')} armedLabel={w('test:discard', { number: 11 })} armed onArmedChange={none} />],
    ]],
    ['Chip', [
      ['On and off, with a count', <Live start>{(on, set) => <div className="dev-row"><C.Chip selected={on} count={S.fieldCounts.SCI} onClick={() => set(!on)}>{fields[0].name}</C.Chip><C.Chip count={S.fieldCounts.CMP}>{fields[1].name}</C.Chip></div>}</Live>],
      ['Without a count', <div className="dev-row"><C.Chip selected>{w('major:sizeUnder1000')}</C.Chip><C.Chip>{w('major:size1000')}</C.Chip></div>],
    ]],
    ['ChipGroup', [
      ['Any number', <Live start={['SCI', 'ENG']}>{(on, set) => <C.ChipGroup label={w('options.fields')}>{fields.map((f) => <C.Chip key={f.id} selected={on.includes(f.id)} count={S.fieldCounts[f.id]} onClick={() => set(on.includes(f.id) ? on.filter((x) => x !== f.id) : [...on, f.id])}>{f.name}</C.Chip>)}</C.ChipGroup>}</Live>],
      ['One answer', <Live start={0}>{(on, set) => <C.ChipGroup label={w('feedback.whereNow')} mode="radio">{['route.highSchool', 'route.communityCollege', 'feedback.whereNowFourYear', 'feedback.whereNowWorking', 'feedback.whereNowElse'].map((id, i) => <C.Chip key={id} mode="radio" selected={on === i} onClick={() => set(i)}>{w(id)}</C.Chip>)}</C.ChipGroup>}</Live>],
    ]],
    ['SegmentedControl', [
      ['Outline', <Live start={25}>{(v, set) => <C.SegmentedControl label={w('options.rounds')} value={v} onChange={set} options={[15, 25, 40, { value: 0, label: w('home:untilDone') }]} />}</Live>],
      ['Outline, five options', <C.SegmentedControl label={w('options.rounds')} value={20} onChange={none} options={[15, 20, 25, 40, { value: 0, label: w('home:untilDone') }]} />],
      ['Quiet', <Live start="hs">{(v, set) => <C.SegmentedControl variant="quiet" label={w('major:routeLabel')} value={v} onChange={set} options={segment} />}</Live>],
      ['Quiet, label only read aloud', <C.SegmentedControl variant="quiet" label={w('major:routeLabel')} labelHidden value="cc" onChange={none} options={segment} />],
    ]],
    ['TextField', [
      ['Search', <C.TextField label={w('browse:search')} type="search" strong placeholder={w('browse:searchHint')} />],
      ['One line, with a hint', <C.TextField label={w('feedback.testerCode')} hint={w('feedback.testerCodeExample')} width={220} />],
      ['With an error', <C.TextField label={w('feedback.testerCode')} defaultValue="T 07!" width={220} error={w('feedback.testerCodeError')} />],
      ['Several lines', <C.TextField label={w('feedback.comment')} multiline rows={3} placeholder={w('feedback.commentExample')} />],
      ['Several lines, with a status', <C.TextField label={w('feedback.comment')} multiline rows={3} status={w('feedback.commentFull', { number: 1000 })} />],
    ]],
    ['Select', [
      ['Nothing chosen', <Live start="">{(v, set) => <C.Select label={w('browse:jump')} placeholder={w('browse:jumpPrompt')} value={v} onChange={set} options={jumpOptions} />}</Live>],
      ['Chosen', <C.Select label={w('browse:jump')} value="ENG" onChange={none} options={jumpOptions} />],
    ]],
    ['Checkbox', [
      ['On and off', <Live start>{(v, set) => <><C.Checkbox label={w('options.descriptions')} checked={v} onChange={set} /><C.Checkbox label={w('options.descriptions')} checked={!v} onChange={(x) => set(!x)} /></>}</Live>],
    ]],
    ['RatingScale', [
      ['Nothing chosen', <Live start={null}>{(v, set) => <C.RatingScale legend={w('feedback.recommend')} value={v} onChange={set} lowLabel={w('feedback.recommendLow')} highLabel={w('feedback.recommendHigh')} />}</Live>],
      ['Chosen: press it again to clear it', <Live start={4}>{(v, set) => <C.RatingScale legend={w('feedback.easyToUse')} value={v} onChange={set} lowLabel={w('feedback.easyToUseLow')} highLabel={w('feedback.easyToUseHigh')} />}</Live>],
    ]],
  ]],
  ['Navigation', [
    ['Wordmark', [
      ['Header, phone and test sizes', <div className="dev-row"><C.Wordmark size="header" /><C.Wordmark size="phone" /><C.Wordmark size="test" /></div>],
      ['As a link', <C.Wordmark size="header" href="#Wordmark" />],
    ]],
    ['GlobalHeader', [
      ['First visit, no saved tests', header({ current: 'test' }), wide],
      ['12 saved tests, on My results', header({ current: 'results', testsCount: 12 }), wide],
      ['On Browse majors', header({ current: 'browse', testsCount: 12 }), wide],
      ['On How it works', header({ current: 'help', testsCount: 12 }), wide],
      ['Phone menu open (shows below 800px)', <div className="dev-menu">{header({ current: 'test', testsCount: 12, menuOpen: true, onMenuToggle: none })}</div>, wide],
    ]],
    ['Breadcrumb', [false, true].map((pinned) => [pinned ? 'Pinned' : 'Top of the page', <C.Breadcrumb pinned={pinned} items={[{ label: w('breadcrumb.majors'), href: '#Breadcrumb' }, { label: S.breadcrumb[0], href: '#Breadcrumb' }, { label: S.breadcrumb[1] }]} />, wide])],
    ['SectionNav', [['Select a section to mark it', <Live start="fits">{(v, set) => <C.SectionNav current={v} onSelect={set} />}</Live>, wide]]],
    ['PageToc', [['Select a section to mark it', <Live start="toc-0">{(v, set) => <C.PageToc title={w('help:contents')} sections={tocSections} current={v} onSelect={set} />}</Live>]]],
    ['FeedbackBar', [['Give feedback opens the sheet over this page', <LiveFeedback />, wide]]],
  ]],
  ['Feedback', [
    ['FeedbackSheet', [
      ['Nothing answered', sheet({}, false)],
      ['Ready to send', sheet({ canSend: true })],
      ['Sending', sheet({ canSend: true, sending: true })],
      ['Couldn’t send', sheet({ canSend: true, status: w('feedback.failed'), statusKind: 'error' })],
      ['Sent', sheet({ sent: true })],
      ['Saved to send later', sheet({ waiting: true })],
    ]],
    ['InlineMessage', [
      ['Error, with an action', <C.InlineMessage kind="error" action={{ label: w('common.tryAgain'), onClick: none }}>{w('major:loadFailed')}</C.InlineMessage>],
      ['Success', <C.InlineMessage kind="success" title={w('feedback.sentTitle')}>{w('feedback.sentText')}</C.InlineMessage>],
      ['Info', <C.InlineMessage kind="info">{w('unlock.one')}</C.InlineMessage>],
      ['Warning', <C.InlineMessage kind="warning">{w('common.storageBlocked')}</C.InlineMessage>],
    ]],
    ['FieldError', [['Default', <C.FieldError>{w('feedback.testerCodeError')}</C.FieldError>]]],
    ['Toast', [
      ['Still', <C.Toast inline>{w('major:linkCopied')}</C.Toast>],
      ['Press to show it', <Live start={false}>{(on, set) => <><C.Button variant="secondary" size="sm" onClick={() => { set(true); setTimeout(() => set(false), 4000); }}>{copyLink}</C.Button><C.Toast visible={on}>{w('major:linkCopied')}</C.Toast></>}</Live>],
    ]],
    ['Placeholder', [
      ['Three lines', <C.Placeholder />, card],
      ['One block, for a chart', <C.Placeholder height={120} />, card],
    ]],
  ]],
  ['Test', [
    ['GameHead', [
      ['Round 1', <C.GameHead round={1} total={25} hint={w('test:pickMore', { number: 3 })} />],
      ['Round 12 of 25', <C.GameHead round={12} total={25} />],
      ['Last round', <C.GameHead round={25} total={25} />],
      ['Until done', <C.GameHead round={12} total={0} />],
    ]],
    ['GameNote', [
      ['Playoff', <C.GameNote>{w('test:playoff')}</C.GameNote>],
      ['Familiar majors', <C.GameNote>{w('test:familiar')}</C.GameNote>],
    ]],
    ['Phoropter', [
      ['Pick a lens to play. A major retires after 5 in a row', <PlayPhoropter />],
      ['One major kept', <C.Phoropter a={{ ...S.lenses[0], kept: 1 }} b={S.lenses[1]} onPick={none} />],
      ['Descriptions off: the field shows instead', <C.Phoropter showDescriptions={false} a={S.lenses[2]} b={S.lenses[3]} onPick={none} />],
      ['The longest name', <C.Phoropter a={S.longLens} b={{ ...S.lenses[4], kept: 4 }} onPick={none} />],
    ]],
    ['Lens', [
      ['New, with a description', <div className="dev-lenses"><C.Lens side="A" {...S.lenses[0]} onPick={none} /><C.Lens side="B" {...S.lenses[1]} onPick={none} /></div>],
      ['Kept once, and three in a row', <div className="dev-lenses"><C.Lens side="A" {...S.lenses[2]} kept={1} onPick={none} /><C.Lens side="B" {...S.lenses[3]} kept={3} onPick={none} /></div>],
      ['No description, and retiring', <div className="dev-lenses"><C.Lens side="A" {...S.lenses[4]} showDescription={false} onPick={none} /><C.Lens side="B" {...S.lenses[5]} retiredPop={5} onPick={none} /></div>],
    ]],
  ]],
  ['Home', [
    ['EyeChart', [['Default', <C.EyeChart lines={w('home:chart').split(' / ')} label={w('home:chartLabel')} />]]],
    ['StartCard', [
      ['First visit', <C.StartCard label={w('home:yourTest')} summary={w('home:summaryAll', { number: 25, total: 290 })} onToggle={none} />],
      ['Returning, options open', <C.StartCard label={w('home:sameAsLast')} summary={w('home:summaryFields', { number: 25, fields: w('common.fields', { number: 5 }), majors: w('common.majors', { number: 136 }) })} open onToggle={none} />],
    ]],
    ['TestOptions', [
      ['All fields', <Options start={fields.map((f) => f.id)} />],
      ['One field, mostly seen', <Options start={['SCI']} unseen />],
      ['No fields', <Options start={[]} />],
    ]],
  ]],
  ['Guide', [
    ['Prose', [['Headings, list, table, key, card and note', (
      <C.Prose>
        <section>
          <h2>{S.prose.h2}</h2>
          <h3>{S.prose.h3}</h3>
          <p>{S.prose.p}</p>
          <ul>{S.prose.li.map((t) => <li key={t}>{t}</li>)}</ul>
          <table><tbody>{['A', 'Z'].map((k) => <tr key={k}><th scope="row">{S.prose.row}</th><td><kbd>{k}</kbd></td></tr>)}</tbody></table>
          <div className="ct-prose__card"><p>{S.prose.card}</p></div>
          <p className="ct-prose__note">{S.prose.note}</p>
        </section>
      </C.Prose>
    )]]],
    ['Question', [['Closed and open', <Live start={{ 1: true }}>{(on, set) => S.questions.map((q, i) => <C.Question key={q.q} question={q.q} open={!!on[i]} onToggle={(v) => set({ ...on, [i]: v })}><p>{q.a}</p></C.Question>)}</Live>]]],
    ['Screenshot', [
      ['The screen picks the picture', <C.Screenshot src={screenDesktop} width={1280} height={735} phone={{ src: screenPhone, width: 390, height: 779 }} alt={S.shot} />],
      ['With a caption', <C.Screenshot src={screenDesktop} width={1280} height={735} phone={{ src: screenPhone, width: 390, height: 779 }} alt={S.shot} caption={S.shot} />],
    ]],
  ]],
  ['Browse', [
    ['TestPromo', [
      ['Full width', <C.TestPromo {...promo} />],
      ['As a card', <C.TestPromo {...promo} bleed={false} />],
    ]],
    ['CardRow', [['Recent picks', <C.CardRow label={w('recent.title')} prevLabel={w('browse:newerPicks')} nextLabel={w('browse:olderPicks')}><C.PickTestCard number={12} date={S.tests[0].date} headline={S.tests[0].headline} href="#CardRow" />{pickCards}</C.CardRow>]]],
    ['PickCard', [['With a photo, and without', <div className="dev-row">{pickCards.slice(0, 2).map((c) => <div key={c.key} className="dev-tile">{c}</div>)}</div>]]],
    ['PickTestCard', [['Default', <div className="dev-tile dev-tile--test"><C.PickTestCard number={12} date={S.tests[0].date} headline={S.tests[0].headline} href="#PickTestCard" /></div>]]],
    ['JumpMenu', [
      ['Closed', <C.JumpMenu label={w('browse:jump')} placeholder={w('browse:jumpPrompt')} options={jumpOptions} onSelect={none} />],
      ['Open', <Live start>{(open, set) => <div className="dev-sheet"><C.JumpMenu label={w('browse:jump')} placeholder={w('browse:jumpPrompt')} options={jumpOptions} open={open} onOpenChange={set} highlighted="ENG" onSelect={none} /></div>}</Live>],
    ]],
    ['FieldGroup', [
      ['Folded', <Live start={false}>{(open, set) => group({ open, onToggle: set, onMore: () => set(true) })}</Live>],
      ['Open', group({ open: true, onToggle: none })],
      ['While searching', group({ countLabel: w('browse:matches', { number: 1 }), majors: S.fieldMajors.slice(4, 5), fold: undefined, moreLabel: undefined, open: true, onToggle: none })],
    ]],
  ]],
  ['Results', [
    ['RxCard', [
      ['Test result', <C.RxCard level={4} title={w('result:title')} meta={[S.rx.date, w('results.picks', { number: 25 }), w('results.allFields')]} handout={<C.Handout printLabel={w('result:print')} onPrint={none} />}>{summary()}<C.RxSection title={w('results.yourPicks')}><p>{S.rx.text}</p></C.RxSection></C.RxCard>],
      ['Combined results', <C.RxCard level={4} title={w('unlock.label')} meta={[w('results:tests', { number: 12 }), w('results:dates', { first: S.rx.dates[0], last: S.rx.dates[1] })]}>{summary({ label: w('results:pointTo'), ring: 'scroll' })}</C.RxCard>],
    ]],
    ['RxSection', [['First, and later', <C.RxCard level={4} title={w('unlock.label')}><C.RxSection first><p>{S.rx.text}</p></C.RxSection><C.RxSection title={w('results.next')}><p>{S.rx.text}</p></C.RxSection></C.RxCard>]]],
    ['RxSummary', [
      ['Moving rim', summary(), card],
      ['Waits for the first scroll', summary({ ring: 'scroll' }), card],
      ['Still', summary({ still: true }), card],
    ]],
    ['InterestCode', [
      ['One test, with a toss-up', <C.InterestCode intro={w('result:codeThree')} letters={letters((_, i) => ({ tossUp: i === 2 }))} />, card],
      ['Many tests, with the note', <C.InterestCode intro={w('results:codeThree')} info={<p>{w('interest.typesIntro')}</p>} letters={letters((l) => ({ detail: w('results:topThree', { count: l.tests, number: 12 }), stable: l.stable }))} />, card],
      ['Two letters', <C.InterestCode intro={w('result:codeFewer')} letters={letters(() => ({})).slice(0, 2)} />, card],
    ]],
    ['InfoTip', [
      ['Closed: press it', <h4 className="ct-subhead">{w('code.title')}<C.InfoTip label={w('code.what')}><p>{w('interest.typesIntro')}</p></C.InfoTip></h4>, card],
      ['Open', <Live start>{(open, set) => <div className="dev-tip"><h4 className="ct-subhead">{w('code.title')}<C.InfoTip label={w('code.what')} open={open} onOpenChange={set}><p>{w('interest.typesIntro')}</p><a href="#InfoTip">{w('results.moreCodes')}</a></C.InfoTip></h4></div>}</Live>, card],
    ]],
    ['FocusMeter', [
      ['One test', <C.FocusMeter level={1}><b>{w('results.early')}</b> {w('result:firstLook')}</C.FocusMeter>],
      ['2–3 tests', <C.FocusMeter level={2}><b>{w('results.clearer')}</b> {w('results.testsIn', { number: 3 })}</C.FocusMeter>],
      ['4 or more tests', <C.FocusMeter level={3}><b>{w('results.sharp')}</b> {w('results.testsIn', { number: 12 })} {w('results:steady')}</C.FocusMeter>],
    ]],
    ['LeanMeters', [['Default', <C.LeanMeters title={w('results.leanTitle')} note={w('results.neutral')} rows={S.lean} />, card]]],
    ['CodeStrip', [
      ['All tests', <C.CodeStrip title={w('results:history')} tests={S.codes.slice(3)} />, card],
      ['With earlier tests folded', <C.CodeStrip title={w('results:history')} tests={S.codes} earlier={6} />, card],
    ]],
    ['PickList', [
      ['Picked the most', <C.PickList title={w('result:mostPicked')} items={S.picks.slice(0, 4).map((p) => ({ name: p.name, href: '#PickList', detail: streak(p.streak), count: w('picks.times', { number: p.streak }) }))} />, card],
      ['Ranked', <C.PickList ranked title={w('results:topMajors')} items={S.picks.map((p) => ({ name: p.name, href: '#PickList', detail: w('results:pickedIn', { number: p.streak }) }))} />, card],
      ['With a number', <C.PickList title={w('recent.title')} items={S.picks.slice(0, 3).map((p) => ({ name: p.name, href: '#PickList', times: p.streak }))} />, card],
    ]],
    ['FieldDots', [['Dots, a bar past 12, and a field seen once', <C.FieldDots title={w('result:fieldsTitle')} note={w('result:fieldsNote')} rows={S.fieldDots.rows.map((r) => (r.shown === 1 ? { ...r, label: w('result:seenOnce') } : r))} unpicked={S.fieldDots.unpicked} />, card]]],
    ['GuideCard', [['With a guide, and without', <div className="ct-guidegrid"><C.GuideCard name={S.picks[0].name} href="#GuideCard" /><C.GuideCard name={S.picks[1].name} href="#GuideCard" /><C.GuideCard name={S.picks[2].name} href="#GuideCard" line={w('map.see')} /></div>]]],
    ['TestCard', [['Latest, one with a toss-up, and one with a long name', <div className="dev-row">{[0, 2, 3].map((i) => <div key={i} className="dev-tile">{testCard(S.tests[i])}</div>)}</div>]]],
    ['RecentTests', [
      ['Five tests', <C.RecentTests count={12} takeHref="#RecentTests">{S.tests.map(testCard)}</C.RecentTests>],
      ['One test', <C.RecentTests count={1} takeHref="#RecentTests">{testCard(S.tests[0])}</C.RecentTests>],
    ]],
    ['ExploredMeter', [
      ['Part way', <C.ExploredMeter title={w('results:explored')} seen={215} total={290} />, card],
      ['All seen', <C.ExploredMeter title={w('results:explored')} seen={290} total={290} />, card],
    ]],
    ['Heatmap', [['Show all fields opens the rest', <Live start={false}>{(all, set) => <C.Heatmap title={w('results:fieldsTitle')} tests={[12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]} rows={all ? heatRows : heatRows.slice(0, 5)} expanded={all} onShowAll={() => set(!all)} showAllLabel={all ? w('results:showFewer') : w('results:showAll', { number: heatRows.length })} />}</Live>, card]]],
    ['Handout', [
      ['Test result', <C.Handout printLabel={w('result:print')} onPrint={none} address={S.address} />, card],
      ['Combined results', <C.Handout printLabel={w('results:print')} onPrint={none} address={S.address} />, card],
    ]],
    ['UnlockPanel', [
      ['After one test', <C.UnlockPanel testsTaken={1} href="#UnlockPanel" />],
      ['After two tests', <C.UnlockPanel testsTaken={2} href="#UnlockPanel" />],
    ]],
    ['UnlockNote', [
      ['With sparkle', <C.UnlockNote title={w('result:unlockTitle')} action={w('result:unlockButton')} href="#UnlockNote">{w('result:unlockText')}</C.UnlockNote>],
      ['Without', <C.UnlockNote celebrate={false} title={w('result:unlockTitle')} action={w('result:unlockButton')} href="#UnlockNote">{w('result:unlockText')}</C.UnlockNote>],
    ]],
  ]],
  ['Major content', [
    ['MajorBanner', [
      ['Photo and three figures', banner()],
      ['Growth has no number', banner({ stats: [facts[0], facts[1], { ...facts[2], value: null }] })],
      ['No figures', banner({ stats: [] })],
    ]],
    ['PullQuote', [['Default', <C.PullQuote quote={S.quote.quote}>{S.quote.by}<a href="#PullQuote">{S.quote.source}</a></C.PullQuote>]]],
    ['VideoFrame', [
      ['With a still', <C.VideoFrame title={S.video.title} credit={S.video.credit} note={S.video.note} still={photo} />],
      ['Without', <C.VideoFrame title={S.video.title} credit={S.video.credit} />],
    ], 'Play does nothing here, because this page has no video address and must not contact another site.'],
    ['QuickFacts', [['Default', <C.QuickFacts items={[{ title: w('major:studyFirst'), text: S.jobText }, { title: w('major:jobsCard'), text: S.jobs.slice(0, 3).join(', ') }, { title: w('fit.loveTitle'), text: S.love[0] }]} />]]],
    ['TagCard', [['A pair', <div className="dev-pair"><C.TagCard title={w('major:inCollege')} tags={S.tags.inCollege} /><C.TagCard title={w('major:atWork')} tags={S.tags.atWork} /></div>]]],
    ['Spectrum', [['All five positions', <C.Spectrum note={w('major:sliderNote')} rows={S.sliders.map((s, i) => ({ left: pairs[i].left, right: pairs[i].right, ...s }))} />]]],
    ['DayTimeline', [['Five stops', <C.DayTimeline title={S.day.title} note={w('major:dayNote')} items={S.day.stops} />]]],
    ['FitBars', [
      ['Test taken', <C.FitBars rows={S.fit.map((r) => ({ ...r, you: S.shape.types.includes(r.type[0]) }))} />],
      ['No test', <C.FitBars rows={S.fit} />],
    ]],
    ['InterestMap', [
      ['Test taken', <C.InterestMap major={S.shape.major} you={S.shape.you} yourTypes={S.shape.types} majorName={S.banner.name} majorInText={S.ready.major} />],
      ['No test', <C.InterestMap major={S.shape.major} majorName={S.banner.name} majorInText={S.ready.major} />],
    ]],
    ['FitList', [['Love it, and think twice', <div className="dev-pair"><C.FitList variant="love" items={S.love} /><C.FitList variant="twice" items={S.twice} /></div>]]],
    ['KeyFigures', [3, 2, 1].map((n) => [`Figures: ${n}`, <C.KeyFigures figures={figures.slice(0, n)} note={w('major:figureNote')} onCite={none} />])],
    ['SalaryRange', [
      ['Median and range', salary(S.pay)],
      ['No range published', salary(S.payNoRange)],
      ['By the hour', salary(S.payHourly)],
      ['High end over the cap', salary(S.payOver)],
      ['Median over the cap', salary(S.payOverMedian)],
      ['Small, without the key', salary({ ...S.pay, big: false, showKey: false })],
    ]],
    ['WhoHires', [['Default', <C.WhoHires rows={S.hires} cite={1} onCite={none} />]]],
    ['CareerPaths', [
      ['Five jobs: with and without a photo, a pay range and employers', <C.CareerPaths paths={jobs} onCite={none} />],
      ['Two jobs', <C.CareerPaths paths={jobs.slice(0, 2)} onCite={none} />],
    ]],
    ['AIExposureTable', [
      ['All four levels, and one not rated', <C.AIExposureTable year={S.growthYear} cite={1} onCite={none} notRated={w('major:notRated')} rows={S.aiRows.map((r) => (r.level ? { ...r, text: aiWords[r.level] } : { career: r.career, growth: r.growth }))} />],
      ['No year', <C.AIExposureTable rows={S.aiRows.slice(0, 2).map((r) => ({ ...r, text: aiWords[r.level] }))} />],
    ]],
    ['StatCallout', [['Default', <C.StatCallout value={S.stat.value} cite={2} onCite={none}>{w('major:hiredStat', { group: S.group, all: S.stat.all })}</C.StatCallout>]]],
    ['Pathway', [
      ['Arrow', <C.Pathway variant="arrow" steps={S.steps.map((s) => ({ ...s, body: <p>{s.body}</p> }))} />, card],
      ['Track', <C.Pathway variant="track" steps={pathway} />, card],
    ]],
    ['ShareBand', [
      ['Default', <C.ShareBand status="" onCopy={none} onPrint={none}>{w('major:shareText')}</C.ShareBand>],
      ['Link copied', <C.ShareBand status={w('major:linkCopied')} onCopy={none} onPrint={none}>{w('major:shareText')}</C.ShareBand>],
    ]],
    ['GetReadyHero', [['Default', <C.GetReadyHero {...S.ready} answerCite={1} summaryCite={2} checkCite={3} onCite={none} />]]],
    ['SchoolList', [
      ['Seven sample colleges: sort, filter and zoom work', <Schools />],
      ['Loading', <Schools message={<C.Placeholder label={w('major:loading')} />} {...noList} />],
      ['No matches', <Schools message={w('major:noMatch')} {...noList} />],
      ['Couldn’t load', <Schools message={<C.InlineMessage kind="error" action={{ label: w('common.tryAgain'), onClick: none }}>{w('major:loadFailed')}</C.InlineMessage>} {...noList} />],
    ]],
    ['MajorMap', [
      ['Select a major, then center the map on it', <RelatedMap />],
      ['A major selected, legend open', <RelatedMap selected={S.map.inner[2].name} onSelect={none} legendOpen />],
    ]],
    ['Cite', [['After a sentence', <p>{S.cite}<C.Cite n={1} onClick={none} /><C.Cite n={2} onClick={none} /></p>]]],
    ['SourceList', [
      ['Folded: press it', <C.SourceList sources={S.sources} credits={[credit]} />],
      ['Open, with a photo credit', <C.SourceList open onToggle={none} sources={S.sources} credits={[credit]} />],
    ]],
    ['AskPanel', [
      ['Ready', <C.AskPanel major={S.banner.name} suggestions={S.ask} onAsk={none} />],
      ['Waiting for an answer', <C.AskPanel major={S.banner.name} suggestions={S.ask} onAsk={none} busy />],
    ], 'Not used in the app: it belongs to the AI features, which aren’t being built. Nothing is sent from here.'],
    ['Checklist', [['One item done', <Live start={{ Chemistry: true }}>{(on, set) => <C.Checklist groups={S.checklist} checked={on} onToggle={(name, v) => set({ ...on, [name]: v })} />}</Live>]], 'Not used in the app: Carotte keeps it in case a checklist is needed later. Nothing is saved from here.'],
  ]],
  ['Foundations', [
    ['Badge', [['Solid, you, outline and quiet', <div className="dev-row"><C.Badge>{w('code.stable')}</C.Badge><C.Badge variant="you">{w('fit.you')}</C.Badge><C.Badge variant="outline">{w('testCard.latest')}</C.Badge><C.Badge variant="quiet">{w('browse.underConstruction')}</C.Badge></div>]]],
    ['Icon', [['All 16', <div className="dev-row">{icons.map((name) => <C.Icon key={name} name={name} />)}</div>]]],
    ['StateIcon', [['Error, success, info and warning', <div className="dev-row dev-icons">{['error', 'success', 'info', 'warning'].map((kind) => <C.StateIcon key={kind} kind={kind} />)}</div>]]],
  ]],
];

// A component that Carotte has and this page doesn't, or the other way around, stops the build
const listed = groups.flatMap(([, list]) => list.map(([name]) => name)).sort();
const exported = Object.keys(C).filter((name) => /^[A-Z][a-z]|^AI/.test(name)).sort();
const odd = [...listed.filter((n) => !exported.includes(n)), ...exported.filter((n) => !listed.includes(n))];
if (odd.length) throw new Error(`/dev/components and Carotte don’t list the same components: ${odd.join(', ')}`);

function State({ name, label, options = {}, children }) {
  const inside = options.card ? <div className="dev-card">{children}</div> : children;
  return (
    <div className="dev-state" data-state={`${name}: ${label}`}>
      <p className="dev-label ct-type-secondary ct-page">{label}</p>
      {options.bleed ? inside : <div className="ct-page">{inside}</div>}
    </div>
  );
}

export default function Components() {
  return (
    <main>
      <div className="dev-intro ct-page">
        <h1 className="ct-type-page-title">Components</h1>
        <p>
          <b>Sample content.</b> A private page with all {listed.length} Carotte components in their states. Every major, name, number and quote is made up. The labels are the
          site’s real words.
        </p>
        <p>Narrow the window to see the phone versions. To see dark or high contrast, change your device’s setting.</p>
        {groups.map(([title, list]) => (
          <Fragment key={title}>
            <h2 className="ct-type-card-title">{title}</h2>
            <ul className="dev-index">
              {list.map(([name]) => (
                <li key={name}>
                  <C.Link href={`#${name}`}>{name}</C.Link>
                </li>
              ))}
            </ul>
          </Fragment>
        ))}
      </div>
      {groups.map(([title, list]) => (
        <div key={title} className="dev-group">
          <h2 className="ct-type-section-title ct-page">{title}</h2>
          {list.map(([name, states, note]) => (
            <section key={name} id={name} className="dev-comp">
              <h3 className="ct-type-subhead ct-page">{name}</h3>
              {note && (
                <div className="ct-page">
                  <p className="dev-note">{note}</p>
                </div>
              )}
              {states.map(([label, element, options]) => (
                <State key={label} name={name} label={label} options={options}>
                  {element}
                </State>
              ))}
            </section>
          ))}
        </div>
      ))}
    </main>
  );
}
