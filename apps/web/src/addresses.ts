// The site's own addresses, from “Page addresses” in docs/spec.md, and which one a mistyped address means.
const PAGES = ['/', '/test', '/my-results', '/majors', '/how-it-works', '/feedback'];
/** Tests are numbered from 1, with no zeros in front */
export const TEST_NUMBER = /^[1-9]\d*$/;

/**
 * The page's right address, if this one only has capital letters or extra slashes. Nothing if it's already right, or if there's no such page.
 * It only ever gives back an address from this site's own list, so it can't send anyone to another site, or around in circles.
 */
export function meant(address: string, majors: { id: string }[]): string | undefined {
  const [first, second, ...more] = address.toLowerCase().split('/').filter(Boolean);
  const right = `/${[first, second].filter(Boolean).join('/')}`;
  const exists =
    !more.length &&
    (PAGES.includes(right) || (first === 'majors' && majors.some((m) => m.id === second)) || (first === 'my-results' && !!second?.startsWith('test-') && TEST_NUMBER.test(second.slice(5))));
  return exists && right !== address ? right : undefined;
}
