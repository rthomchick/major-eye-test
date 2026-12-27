// What this student's own tests say, for any part of a page that shows it. Nothing here leaves the browser.
import { useEffect, useState } from 'react';
import catalog from 'virtual:catalog';
import { browserHistory, type SavedTest } from './history.ts';
import { testRules } from './test-rules/index.ts';

export const student = () => browserHistory(catalog);
export const rules = testRules(catalog);

/** The saved tests, oldest first. Undefined on the server and until the page has looked, so the first drawing is the same for everyone. */
export function useTests(): SavedTest[] | undefined {
  const [tests, setTests] = useState<SavedTest[]>();
  useEffect(() => {
    const look = () => setTests(student().tests());
    look();
    // Going back to a page can show it as it was, so look again
    window.addEventListener('pageshow', look);
    return () => window.removeEventListener('pageshow', look);
  }, []);
  return tests;
}
