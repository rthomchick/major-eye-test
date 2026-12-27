// The section menu. It marks the section being read, and keeps Get ready marked while the student explores other majors.
import { useEffect, useState } from 'react';
import { SectionNav } from '../carotte.js';
import { app } from '../app-words.ts';
import { say } from './words.ts';

export const SECTIONS = [
  { id: 'what-its-like', label: say('menuLike') },
  { id: 'who-it-fits', label: app('sections.whoItFits') },
  { id: 'careers', label: app('sections.careers') },
  { id: 'get-ready', label: say('menuReady') },
];

export default function SectionMenu() {
  const [current, setCurrent] = useState<string>();
  useEffect(() => {
    const look = () => {
      const menu = document.querySelector<HTMLElement>('[data-section-menu]')!;
      const pinned = parseFloat(getComputedStyle(menu).top) + menu.offsetHeight;
      // A section counts once it starts in the top third of the screen, below the pinned bars
      const line = pinned + (window.innerHeight - pinned) / 3;
      const passed = SECTIONS.filter((s) => {
        const box = document.getElementById(s.id)?.getClientRects()[0];
        return box && box.top <= line;
      });
      setCurrent(passed.at(-1)?.id);
    };
    look();
    window.addEventListener('scroll', look, { passive: true });
    window.addEventListener('resize', look);
    return () => {
      window.removeEventListener('scroll', look);
      window.removeEventListener('resize', look);
    };
  }, []);
  return <SectionNav sections={SECTIONS} current={current} />;
}
