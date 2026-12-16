(() => {
  const navLinks = Array.from(document.querySelectorAll('.family-nav .nav-pill'));
  const sections = Array.from(document.querySelectorAll('.member-section'));
  const scroller = document.querySelector('.family-nav-scroller');

  if (!navLinks.length || !sections.length) {
    return;
  }

  const linkById = new Map(
    navLinks.map((link) => [link.getAttribute('href')?.slice(1), link])
  );

  let activeId = sections[0].id;

  const setActiveLink = (id) => {
    if (!id || id === activeId) return;
    activeId = id;

    for (const link of navLinks) {
      const isCurrent = link.getAttribute('href') === `#${id}`;
      if (isCurrent) {
        link.setAttribute('aria-current', 'true');
        if (scroller && scroller.scrollWidth > scroller.clientWidth) {
          const targetLeft =
            link.offsetLeft - scroller.clientWidth / 2 + link.offsetWidth / 2;
          scroller.scrollTo({
            left: Math.max(0, targetLeft),
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
              ? 'auto'
              : 'smooth',
          });
        }
      } else {
        link.removeAttribute('aria-current');
      }
    }
  };

  // Highlight the active family member while scrolling
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (visible.length > 0) {
        setActiveLink(visible[0].target.id);
      }
    },
    {
      rootMargin: '-25% 0px -55% 0px',
      threshold: [0.1, 0.35, 0.6],
    }
  );

  for (const section of sections) {
    sectionObserver.observe(section);
  }

  // Immediate feedback on tap/click
  for (const link of navLinks) {
    link.addEventListener('click', () => {
      const targetId = link.getAttribute('href')?.slice(1);
      if (targetId && linkById.has(targetId)) {
        setActiveLink(targetId);
      }
    });
  }

  // Fallback edge-fade indicators for browsers without scroll-driven animations
  if (scroller && !CSS.supports('animation-timeline', 'scroll()')) {
    const first = scroller.firstElementChild;
    const last = scroller.lastElementChild;

    if (first && last) {
      const fadeObserver = new IntersectionObserver(
        (entries) => {
          for (const { target, intersectionRatio } of entries) {
            scroller.classList.toggle(
              target === first ? 'more-start' : 'more-end',
              intersectionRatio < 1
            );
          }
        },
        { root: scroller, threshold: 1, rootMargin: '1px' }
      );

      fadeObserver.observe(first);
      fadeObserver.observe(last);
    }
  }
})();
