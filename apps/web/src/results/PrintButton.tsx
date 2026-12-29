// Print, above a results card. It looks like the one in the card's counselor band, which Carotte draws. Both print the card alone: see styles/results.css.
import { Icon } from '../carotte.js';

export const print = () => window.print();
/** Where the site is, such as www.major-eye-test.com, for the foot of a printed card. It's wherever the student has it open. */
export const siteAddress = () => window.location.host;

export default function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" className="ct-printlink" onClick={print}>
      <Icon name="print" size={18} />
      {label}
    </button>
  );
}
