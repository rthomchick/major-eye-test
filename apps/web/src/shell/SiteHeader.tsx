// The header on every page. It counts the student's tests once the page is open, because the server never sees them.
import { GlobalHeader } from '../carotte.js';
import { useTests } from '../student.ts';

const LINKS = [
  { id: 'test', href: '/' },
  { id: 'results', href: '/my-results' },
  { id: 'browse', href: '/majors' },
  { id: 'help', href: '/how-it-works' },
];
export type Current = 'test' | 'results' | 'browse' | 'help';

export default function SiteHeader({ current }: { current?: Current }) {
  return <GlobalHeader homeHref="/" links={LINKS} current={current} testsCount={useTests()?.length ?? 0} />;
}
