// “On this page”. It marks the section being read, except on phones, where it doesn't stay on the screen.
import { useEffect, useState } from 'react';
import { PageToc } from '../carotte.js';
import { onArrive, place } from './arrive.ts';
import { say } from './words.ts';

interface Props {
  sections: { id: string; label: string }[];
  /** For the private state page, whose picture is taken from the top: the section to mark */
  reading?: string;
}

export default function Contents({ sections, reading }: Props) {
  const [current, setCurrent] = useState<string>();
  useEffect(() => {
    const phone = matchMedia('(max-width: 600px)');
    // Where a link went, and the section it's in. On a tall screen the last sections can't reach the top, so the link says which one is read.
    let link: { to: Element; section: string; there: boolean } | undefined;
    const look = () => {
      if (phone.matches) return setCurrent(undefined);
      if (reading) return setCurrent(reading);
      const top = document.querySelector('[data-header]')!.getBoundingClientRect().bottom;
      const bottom = Math.min(window.innerHeight, document.querySelector('.site-feedback')!.getBoundingClientRect().top);
      if (link) {
        const at = link.to.getBoundingClientRect().top;
        const seen = at >= top - 2 && at < bottom;
        if (seen) link.there = true;
        else if (link.there) link = undefined; // they've read past it
      }
      if (link) return setCurrent(link.section);
      // A section counts once it starts in the top third of the screen. Near the end of the page that line moves down, so the last ones count too.
      const rest = ((bottom - top) * 2) / 3;
      const left = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      const line = bottom - Math.min(rest, Math.max(0, left));
      setCurrent((sections.filter((s) => document.getElementById(s.id)!.getBoundingClientRect().top <= line).at(-1) ?? sections[0])?.id);
    };
    const arrive = (id: string) => {
      const to = document.getElementById(id);
      const section = to?.closest('.how-text section')?.id;
      link = to && section ? { to, section, there: false } : undefined;
      look();
    };
    const own = () => (link = undefined); // they're scrolling by themselves
    arrive(place());
    const stop = onArrive(arrive);
    window.addEventListener('scroll', look, { passive: true });
    window.addEventListener('resize', look);
    const OWN = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    for (const way of OWN) window.addEventListener(way, own, { passive: true });
    return () => {
      window.removeEventListener('scroll', look);
      window.removeEventListener('resize', look);
      stop();
      for (const way of OWN) window.removeEventListener(way, own);
    };
  }, []);
  return <PageToc title={say('contents')} sections={sections} current={current} />;
}
