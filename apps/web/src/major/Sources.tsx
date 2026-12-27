// The source list. It starts open, and the student can fold it.
import { useState } from 'react';
import { SourceList } from '../carotte.js';
import type { MajorView } from './view.ts';

export default function Sources(props: Pick<MajorView, 'sources' | 'credits'>) {
  const [open, setOpen] = useState(true);
  return <SourceList {...props} open={open} onToggle={setOpen} />;
}
