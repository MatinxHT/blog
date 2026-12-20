(() => {
  const dropdowns = document.querySelectorAll('.menu-dropdown');
  if (!dropdowns.length) return;

  const setOpen = (dropdown, open) => {
    const toggle = dropdown.querySelector('.menu-dropdown-toggle');
    const list = dropdown.querySelector('.menu-dropdown-list');
    dropdown.classList.toggle('is-open', open);
    if (toggle) toggle.setAttribute('aria-expanded', String(open));
    if (open && list) {
      list.classList.remove('align-left');
      if (list.getBoundingClientRect().left < 12) {
        list.classList.add('align-left');
      }
    }
  };

  const closeAll = (except) => {
    dropdowns.forEach((dropdown) => {
      if (dropdown !== except) setOpen(dropdown, false);
    });
  };

  dropdowns.forEach((dropdown) => {
    const toggle = dropdown.querySelector('.menu-dropdown-toggle');
    if (!toggle) return;

    toggle.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = !dropdown.classList.contains('is-open');
      closeAll(dropdown);
      setOpen(dropdown, willOpen);
    });

    dropdown.addEventListener('mouseenter', () => {
      const list = dropdown.querySelector('.menu-dropdown-list');
      if (!list) return;
      list.classList.remove('align-left');
      if (list.getBoundingClientRect().left < 12) {
        list.classList.add('align-left');
      }
    });
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.menu-dropdown')) closeAll();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeAll();
  });
})();
