// A message another page leaves for Home, after the “#” of its address: location.assign(homeWith('canceled')). It's never saved or sent.
const MESSAGES = ['canceled', 'deleted'] as const;
export type Message = (typeof MESSAGES)[number];

export const homeWith = (message: Message) => `/#${message}`;

/** The message in the address, if there is one. Takes it out, so a reload doesn't show it again. */
export function takeMessage(): Message | undefined {
  const message = MESSAGES.find((m) => location.hash === `#${m}`);
  if (message) history.replaceState(history.state, '', location.pathname + location.search);
  return message;
}
