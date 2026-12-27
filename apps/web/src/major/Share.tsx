// Copy link and Print a one-page summary
import { useState } from 'react';
import { ShareBand } from '../carotte.js';
import { printSummary } from './print-summary.ts';
import { say } from './words.ts';

export default function Share() {
  const [status, setStatus] = useState('');
  const copy = async () => {
    setStatus(''); // so a second press is read aloud too
    try {
      await navigator.clipboard.writeText(location.origin + location.pathname);
      setStatus(say('linkCopied'));
    } catch {
      setStatus(say('linkFailed'));
    }
  };
  return <ShareBand onCopy={copy} onPrint={printSummary} status={status}>{say('shareText')}</ShareBand>; // prettier-ignore
}
