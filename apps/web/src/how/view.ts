// Works out what How it works shows, from data/how-it-works.json: which sections and FAQs, in what order, with which pictures.
export type Block = { paragraph: string } | { bullets: string[] } | { highlight: string };
type Part = { id: string; title: string; text: Block[]; order: number; shown: boolean };
export type HowItWorks = { sections: (Part & { screenshot?: { desktop: string; phone: string; description: string } })[]; faqs: Part[] };
export type Faq = Pick<Part, 'id' | 'title' | 'text'>;

export const FAQS = 'faq'; // the address of the list of FAQs

/** `majors` is how many are in the test. `pictures` gives the address of each file there is, by its name. */
export function howView({ sections, faqs }: HowItWorks, majors: number, pictures: Record<string, string>, faqsTitle: string) {
  const fill = (words: string) =>
    words.replace(/\{(\w+)\}/g, (blank) => {
      if (blank !== '{majors}') throw new Error(`Nothing fills in ${blank} in how-it-works.json.`);
      return majors.toLocaleString('en-US');
    });
  const block = (b: Block): Block => ('bullets' in b ? { bullets: b.bullets.map(fill) } : 'highlight' in b ? { highlight: fill(b.highlight) } : { paragraph: fill(b.paragraph) });
  const part = ({ id, title, text }: Part): Faq => ({ id, title: fill(title), text: text.map(block) });
  const inOrder = <T extends Part>(parts: T[]) => parts.filter((p) => p.shown).sort((a, b) => a.order - b.order);

  const shown = inOrder(sections).map(({ screenshot: s, ...section }) => {
    const [desktop, phone] = [s && pictures[s.desktop], s && pictures[s.phone]];
    // Until both pictures are there, the text closes the gap
    return { ...part(section), screenshot: s && desktop && phone ? { desktop, phone, description: s.description } : undefined };
  });
  const questions = inOrder(faqs).map(part);
  return {
    sections: shown,
    faqs: questions,
    contents: [...shown.map((s) => ({ id: s.id, label: s.title })), ...(questions.length ? [{ id: FAQS, label: faqsTitle }] : [])],
  };
}
