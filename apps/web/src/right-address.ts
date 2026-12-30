// Runs before the server looks up an address (integrations/right-address.mjs). It only sees to two kinds that Astro's own server gets wrong,
// before any page of ours could: one with an extra slash in the middle, and one with a stray % in it.
import type { IncomingMessage, ServerResponse } from 'node:http';
import catalog from 'virtual:catalog';
import { meant } from './addresses.ts';

const canRead = (part: string) => {
  try {
    decodeURIComponent(part);
    return true;
  } catch {
    return false;
  }
};
/** With each % written as %25, which means a plain %. No page has one in its address, so the student gets Page not found. */
const readable = (part: string) => (canRead(part) ? part : part.replaceAll('%', '%25'));

/** Says whether it already answered. It only ever sends anyone to an address from the site's own list. */
export function rightAddress(request: IncomingMessage, response: ServerResponse): boolean {
  const [, path, search] = request.url!.match(/^([^?#]*)(.*)$/s)!;
  request.url = readable(path) + readable(search);
  const right = path.includes('//') && ['GET', 'HEAD'].includes(request.method!) ? meant(path, catalog) : undefined;
  if (!right) return false;
  response.writeHead(301, { Location: right + readable(search) }).end();
  return true;
}
