(() => {
  const initReadingProgressAndToc = () => {
    const progressBar = document.querySelector('.reading-progress-bar');
    const articleBody = document.querySelector('.post-content') || document.querySelector('.post-single');
    const tocNav = document.querySelector('.toc-sidebar');
    const tocLinks = tocNav ? Array.from(tocNav.querySelectorAll('.toc-sidebar-list a[href^="#"]')) : [];

    const tocEntries = tocLinks
      .map((link) => {
        const rawId = link.getAttribute('href').slice(1);
        let target = document.getElementById(rawId);
        if (!target) {
          try {
            target = document.getElementById(decodeURIComponent(rawId));
          } catch (_) {
            target = null;
          }
        }
        return target ? { link, target } : null;
      })
      .filter(Boolean);

    if (!progressBar && tocEntries.length === 0) return;

    let activeLink = null;
    let ticking = false;

    const setActiveLink = (nextLink) => {
      if (activeLink === nextLink) return;
      if (activeLink) {
        activeLink.classList.remove('is-active');
        activeLink.removeAttribute('aria-current');
      }
      activeLink = nextLink;
      if (activeLink) {
        activeLink.classList.add('is-active');
        activeLink.setAttribute('aria-current', 'location');
        if (tocNav && tocNav.scrollHeight > tocNav.clientHeight) {
          const linkRect = activeLink.getBoundingClientRect();
          const navRect = tocNav.getBoundingClientRect();
          if (linkRect.top < navRect.top + 36 || linkRect.bottom > navRect.bottom - 24) {
            activeLink.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          }
        }
      }
    };

    const update = () => {
      ticking = false;

      if (progressBar && articleBody) {
        const rect = articleBody.getBoundingClientRect();
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const bodyTop = rect.top + scrollTop;
        const bodyBottom = bodyTop + articleBody.offsetHeight;
        const viewportHeight = window.innerHeight;
        const total = Math.max(1, bodyBottom - viewportHeight - Math.max(0, bodyTop - 120));
        const current = scrollTop - Math.max(0, bodyTop - 120);
        const ratio = Math.min(1, Math.max(0, current / total));
        progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      if (tocEntries.length > 0 && tocNav && tocNav.offsetParent !== null) {
        const docHeight = document.documentElement.scrollHeight;
        const nearBottom = window.scrollY + window.innerHeight >= docHeight - 6;

        if (nearBottom) {
          setActiveLink(tocEntries[tocEntries.length - 1].link);
          return;
        }

        const offset = 120;
        let current = null;
        for (const entry of tocEntries) {
          if (entry.target.getBoundingClientRect().top <= offset) {
            current = entry.link;
          } else {
            break;
          }
        }
        setActiveLink(current || tocEntries[0].link);
      }
    };

    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    window.addEventListener('load', requestUpdate, { passive: true });
    update();
  };

  const initImageLightbox = () => {
    const images = Array.from(document.querySelectorAll('.post-content img')).filter(
      (img) => !img.closest('a') && !img.hasAttribute('data-no-lightbox')
    );
    if (images.length === 0) return;

    const dialog = document.createElement('dialog');
    dialog.className = 'image-lightbox';
    dialog.setAttribute('aria-label', 'Image preview');
    dialog.innerHTML = `
      <button type="button" class="image-lightbox-close" aria-label="Close image preview">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
      <figure class="image-lightbox-figure">
        <img class="image-lightbox-img" alt="">
        <figcaption class="image-lightbox-caption"></figcaption>
      </figure>
    `;
    document.body.appendChild(dialog);

    const previewImg = dialog.querySelector('.image-lightbox-img');
    const caption = dialog.querySelector('.image-lightbox-caption');
    const closeBtn = dialog.querySelector('.image-lightbox-close');
    let lastTrigger = null;

    const closeLightbox = () => {
      if (dialog.open) {
        dialog.close();
      }
    };

    const openLightbox = (img) => {
      const src = img.currentSrc || img.src;
      if (!src) return;
      lastTrigger = img;
      previewImg.src = src;
      previewImg.alt = img.alt || '';
      const altText = (img.alt || '').trim();
      caption.textContent = altText;
      caption.hidden = !altText;
      dialog.showModal();
    };

    closeBtn.addEventListener('click', closeLightbox);
    previewImg.addEventListener('click', closeLightbox);
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        closeLightbox();
      }
    });
    dialog.addEventListener('close', () => {
      previewImg.removeAttribute('src');
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus({ preventScroll: true });
      }
    });

    images.forEach((img) => {
      img.classList.add('lightbox-trigger');
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      const altText = (img.alt || '').trim();
      img.setAttribute('aria-label', altText ? `Zoom image: ${altText}` : 'Zoom image');
      img.addEventListener('click', () => openLightbox(img));
      img.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openLightbox(img);
        }
      });
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initReadingProgressAndToc();
      initImageLightbox();
    });
  } else {
    initReadingProgressAndToc();
    initImageLightbox();
  }
})();
