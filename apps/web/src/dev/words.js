// The site's own words, for the /dev pages. w('feedback.title') reads the App text list and w('home:start') reads a page's list.
import app from '../../../../data/app-text.json';
import browse from '../../../../data/pages/browse-majors.json';
import help from '../../../../data/pages/how-it-works.json';
import home from '../../../../data/pages/home.json';
import major from '../../../../data/pages/major.json';
import results from '../../../../data/pages/my-results.json';
import result from '../../../../data/pages/test-result.json';
import test from '../../../../data/pages/test.json';

import { wordsFrom } from '../words.ts';

const lists = Object.fromEntries(
  Object.entries({ app, browse: browse.text, help: help.text, home: home.text, major: major.text, results: results.text, result: result.text, test: test.text }).map(([name, list]) => [name, wordsFrom(list, name)]),
);

export function w(name, fill = {}) {
  const [list, id] = name.includes(':') ? name.split(':') : ['app', name];
  return lists[list](id, fill);
}
