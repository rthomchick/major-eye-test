// The browser build: esbuild turns this into components/bundle.js, which assigns window.Carotte and uses
// the page's own React. The app doesn't need it; it imports carotte.jsx, or the built components/carotte.mjs.
import * as Carotte from './carotte.jsx';

window.Carotte = { ...Carotte };
