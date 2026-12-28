// The FAQs. Any number can be open. Each has its own address, which goes to it and opens it.
import { useEffect, useLayoutEffect, useState } from 'react';
import { Question } from '../carotte.js';
import { onArrive, place } from './arrive.ts';
import Blocks from './Blocks.tsx';
import type { Faq } from './view.ts';

export default function Faqs({ faqs }: { faqs: Faq[] }) {
  const [open, setOpen] = useState<string[]>([]);
  const [goTo, setGoTo] = useState<{ id: string }>();
  useEffect(() => {
    const arrive = (id: string, go = true) => {
      if (!faqs.some((f) => f.id === id)) return;
      setOpen((all) => (all.includes(id) ? all : [...all, id]));
      if (go) setGoTo({ id });
    };
    // After a reload or Back, the browser puts the reader where they were
    const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    arrive(place(), !visit || visit.type === 'navigate');
    return onArrive(arrive);
  }, []);
  // The browser goes there too, but before the answer is open. For a question near the end of the page, that leaves its answer off the screen.
  useLayoutEffect(() => {
    if (goTo) document.getElementById(goTo.id)!.scrollIntoView();
  }, [goTo]);
  return (
    <>
      {faqs.map((f) => (
        <div key={f.id} id={f.id} className="how-faq">
          <Question question={f.title} open={open.includes(f.id)} onToggle={(on) => setOpen((all) => (on ? [...all, f.id] : all.filter((id) => id !== f.id)))}>
            <div><Blocks text={f.text} /></div>
          </Question>
        </div>
      ))}
    </>
  );
}
