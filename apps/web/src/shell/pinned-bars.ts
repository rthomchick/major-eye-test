// The bars at the top of the page. The first bar under the header, a breadcrumb or a section menu, pushes the header out of view as the
// reader scrolls down. Scrolling up a little brings it back. With neither bar, the header stays put. The rule is in docs/spec.md, under
// “Navigation”. --hdr is how much of the header shows, so the bars below always sit right under it.
const root = document.documentElement;
const header = document.querySelector<HTMLElement>('[data-header]');
const crumb = document.querySelector<HTMLElement>('[data-crumb]');
const menu = document.querySelector<HTMLElement>('[data-section-menu]');
const FEW = 4; // how far up counts as scrolling up

if (header) {
  let hidden = 0; // how much of the header is pushed out of view
  let last = window.scrollY;
  let up = 0;
  let jumping = false; // on the way to a section, after a press on the section menu
  let jumped = false; // the jump has started moving, so the next time scrolling ends, it's the jump that ended

  const height = () => header.offsetHeight;
  // Where the header sits before any scrolling. It's 0, except under the sample site's bar.
  const start = () => {
    const before = header.previousElementSibling as HTMLElement | null;
    return before ? before.offsetTop + before.offsetHeight : 0;
  };
  const show = (gliding: boolean) => {
    header.toggleAttribute('data-gliding', gliding);
    for (const bar of [crumb, menu]) bar?.toggleAttribute('data-gliding', gliding);
    header.style.transform = hidden ? `translateY(${-hidden}px)` : '';
    root.style.setProperty('--hdr', `${height() - hidden}px`);
  };
  const place = () => {
    root.style.setProperty('--header-full', `${height()}px`);
    if (crumb) root.style.setProperty('--crumb', `${crumb.offsetHeight}px`);
    if (menu) root.style.setProperty('--menu', `${menu.offsetHeight}px`);
  };
  const scroll = () => {
    const y = Math.max(0, window.scrollY);
    const moved = y - last;
    last = y;
    if (jumping && moved) jumped = true;
    if ((crumb || menu) && moved) {
      const open = header.querySelector('[aria-expanded="true"]');
      if (moved > 0) {
        up = 0;
        if (!open) {
          hidden = Math.min(height(), Math.max(0, y - start()), hidden + moved);
          show(false);
        }
      } else if (!jumping) {
        up -= moved;
        if (hidden && (up >= FEW || y <= start())) {
          hidden = 0;
          show(true);
        }
      }
    }
    // Under the section menu, the breadcrumb gives up its bottom line, so there's one line between them
    if (crumb && menu) {
      const joined = menu.getBoundingClientRect().top <= crumb.getBoundingClientRect().bottom + 0.5;
      crumb.toggleAttribute('data-joined', joined);
      crumb.firstElementChild?.classList.toggle('ct-crumb--pinned', joined);
    }
  };

  place();
  show(false);
  scroll();
  window.addEventListener('scroll', scroll, { passive: true });
  window.addEventListener('resize', () => {
    hidden = Math.min(hidden, height());
    place();
    show(false);
    scroll();
  });
  const arrived = () => (jumping = false);
  menu?.addEventListener('click', (e) => {
    if (!(e.target as Element).closest('a')) return;
    jumping = true;
    jumped = false;
  });
  window.addEventListener('scrollend', () => jumped && arrived());
  for (const own of ['wheel', 'touchstart', 'keydown'] as const) window.addEventListener(own, arrived, { passive: true });
}
export {};
