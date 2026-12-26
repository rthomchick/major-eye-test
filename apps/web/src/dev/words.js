// The site's own words, for the /dev pages. w('feedback.title') reads the App text list and w('home:start') reads a page's list.
// A name that doesn't exist, or a {bracket} left unfilled, stops the build.
import app from '../../../../data/app-text.json';
import browse from '../../../../data/pages/browse-majors.json';
import help from '../../../../data/pages/how-it-works.json';
import home from '../../../../data/pages/home.json';
import major from '../../../../data/pages/major.json';
import results from '../../../../data/pages/my-results.json';
import result from '../../../../data/pages/test-result.json';
import test from '../../../../data/pages/test.json';

const lists = { app, browse: browse.text, help: help.text, home: home.text, major: major.text, results: results.text, result: result.text, test: test.text };

export function w(name, fill = {}) {
  const [list, id] = name.includes(':') ? name.split(':') : ['app', name];
  const entry = lists[list]?.find((x) => x.id === id);
  if (!entry) throw new Error(`There’s no text named “${name}”.`);
  const words = fill.number === 1 && entry.one ? entry.one : entry.text;
  return words.replace(/\{(\w+)\}/g, (_, key) => {
    if (fill[key] == null) throw new Error(`“${name}” needs a value for {${key}}.`);
    return fill[key];
  });
}
