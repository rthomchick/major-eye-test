// Where a college goes on Carotte's map. This is the projection its outlines were drawn with (packages/carotte/components/us-map.mjs).
// It runs only while the site is built.
import { geoAlbersUsa } from 'd3-geo';

const project = geoAlbersUsa().scale(1300).translate([487.5, 305]);
const tenth = (n: number) => Math.round(n * 10) / 10;

/** Nothing for Puerto Rico and other territories, which aren't on the map */
export function placeOnMap(position?: { latitude: number; longitude: number }): { x?: number; y?: number } {
  const xy = position && project([position.longitude, position.latitude]);
  return xy ? { x: tenth(xy[0]), y: tenth(xy[1]) } : {};
}
