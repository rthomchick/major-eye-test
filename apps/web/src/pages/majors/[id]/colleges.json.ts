// Every college that awards one major: /majors/geology/colleges.json. The page loads it for sorting, filters and the map.
import { loadContent } from '../../../content.ts';
import { collegesFor } from '../../../major/view.ts';

export const prerender = true;
export async function getStaticPaths() {
  return Object.keys((await loadContent()).majorColleges).map((id) => ({ params: { id } }));
}
export async function GET({ params }: { params: { id: string } }) {
  return Response.json(collegesFor(params.id, await loadContent()));
}
