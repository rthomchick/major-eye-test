// The plain copy of the whole college list, for when JavaScript is off. The page builds it once, and it needs no scripts.
import { SchoolList } from '../carotte.js';
import { schoolRow, withheldNote, type College } from './colleges.ts';

export default function CollegeCopy({ colleges }: { colleges: College[] }) {
  return <SchoolList schools={colleges.map(schoolRow)} note={withheldNote(colleges)} />;
}
