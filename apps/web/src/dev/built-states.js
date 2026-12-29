// The states that are built, and the address that opens each one. Add a state here when its page is built.
// "npm run check" then checks its page and takes its screenshots.
// The page and state have to be spelled as in docs/state-checks.md. For example:
//   Home: { 'First visit': '/dev/states/home/first-visit' },
// A state with several images on different pages gives each image its own address. A state with no image can have several too, each with
// a short name: { loading: '/dev/…', failed: '/dev/…' }.
const major = (name) => `/dev/states/major/${name}`;
const how = (name) => `/dev/states/how-it-works/${name}`;
const home = (name) => `/dev/states/home/${name}`;
const browse = (name) => `/dev/states/browse-majors/${name}`;
const test = (name) => `/dev/states/test/${name}`;
const shared = (name) => `/dev/states/shared/${name}`;
const nav = (images) => Object.fromEntries(Object.entries(images).map(([image, name]) => [`global-navigation/${image}`, shared(name)]));
const crumbs = ['microbiology', 'geology', 'horticulture', 'music-education', 'studio-art', 'industrial-and-systems-engineering'];
const menus = ['what-its-like', 'who-it-fits', 'careers', 'get-ready'];

export default {
  'Shared parts': {
    'No tests': nav({ 'header-no-tests-yet': 'no-tests', 'header-menu-open-no-tests-yet': 'no-tests-menu' }),
    'One or more tests': nav({
      'header-12-tests-browse-majors-marked': 'browse-majors-12',
      'header-menu-closed-12-tests-browse-majors-marked': 'browse-majors-12',
      'header-take-the-test': 'take-the-test',
      'header-my-results': 'my-results',
      'header-browse-majors': 'browse-majors',
      'header-how-it-works': 'how-it-works',
      'header-no-page-marked': 'no-page-marked',
    }),
    'Menu open': nav({
      'header-menu-open-take-the-test': 'take-the-test-menu',
      'header-menu-open-my-results': 'my-results-menu',
      'header-menu-open-browse-majors': 'browse-majors-menu',
      'header-menu-open-how-it-works': 'how-it-works-menu',
      'header-menu-open-no-page-marked': 'no-page-marked-menu',
    }),
    'Links don’t fit': shared('browse-majors-12'),
    'During a test': test('round-1'),
    'Scrolling a Major page': nav({
      ...Object.fromEntries(crumbs.flatMap((m) => [[`breadcrumb-${m}-top-of-the-page`, `${m}-top`], [`breadcrumb-${m}-pinned`, `${m}-pinned`]])),
      'section-menu-at-the-top-of-the-page': 'menu-top',
      ...Object.fromEntries(menus.map((m) => [`section-menu-pinned-${m}-marked`, `menu-${m}`])),
    }),
    Closed: { 'feedback/footer-closed': '/majors/geology', 'global-navigation/feedback-footer': shared('bar') },
  },
  Home: {
    'First visit': home('first-visit'),
    Returning: { 'home/returning-same-as-last-time': home('returning'), 'home/menu-open': home('menu') },
    'Setup changed': home('setup-changed'),
    'Options open': home('options-open'),
    'Until done': home('until-done'),
    'STEM preset': home('stem-preset'),
    'Few new majors': home('few-new'),
    'No new majors': home('none-new'),
    'No fields': home('no-fields'),
    'Counselor link': home('counselor-link'),
    'Bad counselor link': home('bad-counselor-link'),
    'Tester link': home('tester-link'),
    'Test canceled': home('test-canceled'),
    'All tests deleted': home('tests-deleted'),
    'Saved data blocked': home('storage-blocked'),
    'JavaScript off': home('no-scripts'),
  },
  'Browse majors': {
    'No tests': browse('no-tests'),
    'One or more tests': browse('twelve-tests'),
    'Recent picks scrolled': browse('picks-scrolled'),
    'Major with no photo': browse('no-photos'),
    'Major with no streak': browse('no-streak'),
    'Field opened': browse('field-opened'),
    'Nine or fewer majors': browse('nine-majors'),
    'Guide not finished': browse('field-opened'),
    'Switched-off major': browse('switched-off'),
    Searching: browse('searching'),
    'No matches': browse('no-matches'),
    'Only spaces typed': browse('only-spaces'),
    'Field list open': browse('list-open'),
    'Field list open while searching': browse('list-open-searching'),
    'Jumped to a field': browse('jumped'),
    'Jumped to a field while searching': browse('jumped-searching'),
    'Wrong field in the address': browse('wrong-field'),
    // Back needs a page to come back from, so these two are the real page. scripts/behavior/browse.ts goes there and back.
    'Back from a major': '/majors',
    'Opened from the header or a link': '/majors',
    'JavaScript off': browse('no-scripts'),
  },
  Test: {
    'Round 1': test('round-1'),
    'After a pick': test('after-a-pick'),
    'Three picks': test('round-12'),
    'Five in a row': test('five-in-a-row'),
    'Second test on': test('second-test'),
    Playoff: test('playoff'),
    'Descriptions off': test('descriptions-off'),
    'Until done': test('until-done'),
    'Last round': test('last-round'),
    'Cancel, no picks': test('round-1'),
    'Cancel, with picks': test('cancel'),
    'Reload, Back or close': test('after-a-pick'),
    'Feedback sheet open': test('paused'),
    'Student in another tab': test('paused'),
    'Few majors, many rounds': test('one-field'),
    'Saved data blocked': test('storage-blocked'),
    'JavaScript off': test('no-scripts'),
  },
  Major: {
    'No test yet': major('no-test'),
    'One or two tests': major('one-test'),
    'With a video': major('video'),
    'No video': { 'major/no-video-for-this-major': major('no-video'), 'major/top-of-the-page': major('top') },
    'No quote or photo for the major': { 'major/top-of-the-page': major('no-quote-or-photo'), 'major/no-video-for-this-major': major('no-quote') },
    'No banner figures': major('no-banner-figures'),
    'An outcome figure is missing': major('outcome-missing'),
    'Every outcome figure is missing': major('outcomes-missing'),
    'Job: no pay range': major('no-pay-range'),
    'Job: no employers listed': major('no-employers'),
    'Some jobs not rated': major('some-not-rated'),
    'No jobs rated': major('none-rated'),
    'AI text out of date': major('ai-text-old'),
    Route: { 'major/starting-in-high-school': major('high-school'), 'major/starting-at-community-college': major('community-college'), 'major/tips-under-the-steps': major('high-school') },
    'College list': { loading: major('colleges-loading'), failed: major('colleges-failed'), 'no-match': major('colleges-no-match'), 'location-refused': major('colleges-location-refused') },
    'Five or fewer colleges': major('few-colleges'),
    'No colleges': { 'no-code': major('no-code'), 'none-reported': major('none-reported') },
    'Major selected on the map': major('map-major'),
    'Map legend open': major('map-legend'),
    'Interest types explained': major('interest-types'),
    'Another career path opened': { 'major/first-career-path': major('first-job'), 'major/another-career-path-opened': major('second-job') },
    'Sources collapsed': { 'major/sources-open': major('sources'), 'major/sources-collapsed': major('sources-folded') },
    'Under construction': major('under-construction'),
    'JavaScript off': major('no-scripts'),
  },
  'How it works': {
    'No tests, or some tests': { 'how-it-works/no-tests-yet': how('no-tests'), 'how-it-works/with-saved-tests': how('saved-tests') },
    'Reading a section': how('reading-your-data'),
    'FAQ opened': how('question-opened'),
    'Link to one FAQ': how('question-link'),
    'Section or FAQ hidden': how('hidden'),
    'JavaScript off': how('no-scripts'),
  },
}; // prettier-ignore

// Real pages, as a student gets them. "npm run check" measures these too: Home, Test, a full guide, one with parts missing, one with no guide, and one
// with no colleges.
export const realPages = ['/', '/test', '/how-it-works', '/majors/geology', '/majors/italian', '/majors/microbiology', '/majors/motorsport-engineering', major('colleges-all'), '/majors'];
