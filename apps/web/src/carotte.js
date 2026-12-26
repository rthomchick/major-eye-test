// Carotte with the site's own words. Import components from this file, never straight from Carotte.
import { setText } from '../../../packages/carotte/components/carotte.mjs';
import appText from '../../../data/app-text.json';

setText(appText);

export * from '../../../packages/carotte/components/carotte.mjs';
