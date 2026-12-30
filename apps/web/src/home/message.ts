// What another page leaves for Home, after the “#” of its address: location.assign(homeWith('canceled')). It's never saved or sent.
// A canceled test also leaves its counselor's setup there: /#canceled&rounds=20&areas=SCI,ENG&desc=0. Setup.tsx reads that part.
const MESSAGES = ['canceled', 'deleted'] as const;
export type Message = (typeof MESSAGES)[number];

export const homeWith = (message?: Message, setup?: string) => {
  const left = [message, setup].filter(Boolean).join('&');
  return left ? `/#${left}` : '/';
};

/** The message in the address, if there is one. Takes it out, so a reload doesn't show it again. A counselor's setup stays, so a reload keeps it. */
export function takeMessage(): Message | undefined {
  const [first, ...rest] = location.hash.slice(1).split('&');
  const message = MESSAGES.find((m) => m === first);
  if (message) history.replaceState(history.state, '', location.pathname + location.search + (rest.length ? `#${rest.join('&')}` : ''));
  return message;
}
