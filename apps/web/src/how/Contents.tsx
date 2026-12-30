// “On this page”. It marks the section being read, except on phones, where it doesn't stay on the screen.
import { useEffect, useState } from 'react';
import { PageToc } from '../carotte.js';
import { onArrive, openedThere, place } from './arrive.ts';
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
    // "unsure" is when they may not be there. Then it counts only if the page is where the link goes: just under the header, or at the end of the page.
    let link: { to: Element; section: string; there: boolean; unsure: boolean } | undefined;
    const look = () => {
      if (phone.matches) return setCurrent(undefined);
      if (reading) return setCurrent(reading);
      const top = document.querySelector('[data-header]')!.getBoundingClientRect().bottom;
      const bottom = Math.min(window.innerHeight, document.querySelector('.site-feedback')!.getBoundingClientRect().top);
      const left = Math.max(0, document.documentElement.scrollHeight - window.innerHeight - window.scrollY);
      if (link) {
        const at = link.to.getBoundingClientRect().top;
        const seen = at >= top - 2 && at < bottom;
        if (seen && (at <= top + 40 || left <= 1)) link.unsure = false;
        if (seen) link.there = true;
        else if (link.there) link = undefined; // they've read past it
      }
      if (link && !link.unsure) return setCurrent(link.section);
      // A section counts once it starts in the top third of the screen. Near the end of the page that line moves down, so the last ones count too.
      const rest = ((bottom - top) * 2) / 3;
      const line = bottom - Math.min(rest, left);
      setCurrent((sections.filter((s) => document.getElementById(s.id)!.getBoundingClientRect().top <= line).at(-1) ?? sections[0])?.id);
    };
    const arrive = (id: string, unsure = false) => {
      const to = document.getElementById(id);
      const section = to?.closest('.how-text section')?.id;
      link = to && section ? { to, section, there: false, unsure } : undefined;
      look();
    };
    const own = () => (link = undefined); // they're scrolling by themselves
    const opened = openedThere();
    arrive(place(), !opened);
    // When the page's fonts arrive, the text gets shorter and the page is no longer where the link goes. So it goes there again, unless they've scrolled.
    void document.fonts.ready.then(() => {
      if (opened && openedThere()) {
        document.getElementById(place())?.scrollIntoView();
        arrive(place());
      }
      // It has arrived, so links on the page can glide from here on
      requestAnimationFrame(() => requestAnimationFrame(() => delete document.documentElement.dataset.arriving));
    });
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
