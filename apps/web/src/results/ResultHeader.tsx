// The header of a Test result page. My results is marked once the test is found. A test that isn't in this browser is a page not found, so nothing is marked.
import SiteHeader from '../shell/SiteHeader.tsx';
import { useTests } from '../student.ts';

export default function ResultHeader({ number }: { number: number }) {
  return <SiteHeader current={useTests()?.some((t) => t.number === number) ? 'results' : undefined} />;
}
