// What Page not found says. Test result shows it too, for a test that isn't in this browser.
import { Button } from '../carotte.js';
import { say } from './words.ts';

export default function NotFound() {
  // The address can't say which page this is, so a feedback note takes the page's name from here
  return (
    <main className="ct-page lost" data-feedback-page="page-not-found">
      <h1>{say('title')}</h1>
      <p>{say('text')}</p>
      <Button href="/">{say('home')}</Button>
    </main>
  );
}
