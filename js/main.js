/* ==========================================================================
   Vaageesh Dhanda — 3D Interactive Developer Sketchbook Controller
   ========================================================================== */

(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  const PAGE_TITLES = [
    'Page 1 of 6 — Cover',
    'Page 2 of 6 — About Me',
    'Page 3 of 6 — Skills',
    'Page 4 of 6 — Projects',
    'Page 5 of 6 — Achievements',
    'Page 6 of 6 — Contact',
  ];

  let currentPage = 0;
  let isFlipping = false;

  const preloader = document.getElementById('preloader');
  const skipPreloaderBtn = document.getElementById('skip-preloader');
  const notebookWrapper = document.getElementById('notebook-wrapper');
  const pages = Array.from(document.querySelectorAll('.notebook-page'));
  const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
  const dots = Array.from(document.querySelectorAll('.page-dots .dot'));
  const prevBtn = document.getElementById('prev-page-btn');
  const nextBtn = document.getElementById('next-page-btn');
  const indicatorText = document.getElementById('page-indicator-text');
  const flipOverlay = document.getElementById('page-flip-overlay');
  const openNotebookBtn = document.getElementById('open-notebook-btn');
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeLabel = themeToggleBtn ? themeToggleBtn.querySelector('.theme-label') : null;

  /* ------------------------------------------------------------------------
     1. Cinematic Notebook-Opening Preloader
     ------------------------------------------------------------------------ */
  function dismissPreloader() {
    if (!preloader || preloader.classList.contains('is-done')) return;
    preloader.classList.add('is-done');
    setTimeout(() => {
      preloader.style.display = 'none';
    }, 680);
  }

  if (preloader) {
    if (prefersReducedMotion) {
      dismissPreloader();
    } else {
      const timer = setTimeout(dismissPreloader, 1650);
      if (skipPreloaderBtn) {
        skipPreloaderBtn.addEventListener('click', () => {
          clearTimeout(timer);
          dismissPreloader();
        });
      }
    }
  }

  /* ------------------------------------------------------------------------
     2. Light / Dark Sketchbook Theme Toggle
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    }
    if (themeLabel) {
      themeLabel.textContent = theme === 'dark' ? 'Charcoal' : 'Paper';
    }
    try {
      localStorage.setItem('vd-sketchbook-theme', theme);
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  let savedTheme = 'light';
  try {
    const stored = localStorage.getItem('vd-sketchbook-theme');
    if (stored === 'dark' || stored === 'light') savedTheme = stored;
  } catch (_) {}
  applyTheme(savedTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', (e) => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'light' ? 'dark' : 'light';
      applyTheme(next);
      emitSparks(e.clientX || window.innerWidth - 80, e.clientY || 40, next === 'dark' ? ['☾', '✦', '✎'] : ['☀', '✦', '✎']);
    });
  }

  /* ------------------------------------------------------------------------
     3. 3D Page-Turn Navigation Engine
     ------------------------------------------------------------------------ */
  function updateNavUI(index) {
    tabBtns.forEach((btn, i) => {
      const isActive = i === index;
      btn.classList.toggle('active', isActive);
      if (isActive) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });

    if (indicatorText) {
      indicatorText.textContent = PAGE_TITLES[index] || '';
    }

    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = index === pages.length - 1;

    if (notebookWrapper) {
      notebookWrapper.setAttribute('data-state', index === 0 ? 'cover' : 'open');
    }
  }

  function goToPage(targetIndex) {
    if (targetIndex < 0 || targetIndex >= pages.length) return;
    if (targetIndex === currentPage || isFlipping) return;

    const direction = targetIndex > currentPage ? 'flip-forward' : 'flip-backward';
    const shouldAnimateFlip = !prefersReducedMotion && flipOverlay && window.innerWidth > 920 && currentPage !== 0 && targetIndex !== 0;

    if (shouldAnimateFlip) {
      isFlipping = true;
      flipOverlay.classList.remove('flip-forward', 'flip-backward');
      flipOverlay.classList.add('is-flipping', direction);

      setTimeout(() => {
        pages[currentPage].classList.remove('active');
        currentPage = targetIndex;
        pages[currentPage].classList.add('active');
        updateNavUI(currentPage);
      }, 260);

      setTimeout(() => {
        flipOverlay.classList.remove('is-flipping', 'flip-forward', 'flip-backward');
        isFlipping = false;
      }, 570);
    } else {
      pages[currentPage].classList.remove('active');
      currentPage = targetIndex;
      pages[currentPage].classList.add('active');
      updateNavUI(currentPage);
    }

    // Scroll gently to top of notebook stage on small viewports
    if (window.innerWidth <= 920) {
      const stage = document.getElementById('notebook-stage');
      if (stage) stage.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-page'));
      goToPage(idx);
    });
  });

  document.querySelectorAll('[data-goto]').forEach((el) => {
    el.addEventListener('click', () => {
      goToPage(Number(el.getAttribute('data-goto')));
    });
  });

  if (openNotebookBtn) {
    openNotebookBtn.addEventListener('click', (e) => {
      emitSparks(e.clientX, e.clientY, ['✦', '✎', '→']);
      goToPage(1);
    });
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goToPage(currentPage - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToPage(currentPage + 1));

  // Keyboard Navigation
  window.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (e.key === 'ArrowRight') goToPage(currentPage + 1);
    else if (e.key === 'ArrowLeft') goToPage(currentPage - 1);
    else if (/^[1-6]$/.test(e.key)) goToPage(Number(e.key) - 1);
  });

  // Touch Swipe Navigation on Mobile / Tablet
  let touchStartX = 0;
  let touchStartY = 0;
  const stageEl = document.getElementById('notebook-stage');
  if (stageEl) {
    stageEl.addEventListener(
      'touchstart',
      (e) => {
        if (e.target && e.target.id === 'mini-sketchpad') return;
        touchStartX = e.changedTouches[0].clientX;
        touchStartY = e.changedTouches[0].clientY;
      },
      { passive: true }
    );

    stageEl.addEventListener(
      'touchend',
      (e) => {
        if (e.target && e.target.id === 'mini-sketchpad') return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0) goToPage(currentPage + 1);
          else goToPage(currentPage - 1);
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     4. Custom Pencil Cursor, Mouse Parallax & 3D Avatar Pupil Tracking
     ------------------------------------------------------------------------ */
  const pencilCursor = document.getElementById('pencil-cursor');
  const parallaxItems = Array.from(document.querySelectorAll('[data-parallax]'));
  const avatarPupils = Array.from(document.querySelectorAll('.avatar-pupil'));

  if (isFinePointer && !prefersReducedMotion) {
    document.body.classList.add('custom-cursor-active');

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;

    window.addEventListener(
      'mousemove',
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;

        if (pencilCursor) {
          pencilCursor.classList.add('visible');
          // Offset so pencil tip aligns right at pointer coordinates
          pencilCursor.style.transform = `translate3d(${targetX - 4}px, ${targetY - 28}px, 0)`;
        }

        const nx = targetX / window.innerWidth - 0.5;
        const ny = targetY / window.innerHeight - 0.5;

        // Subtle 3D perspective tilt on the whole notebook
        if (notebookWrapper) {
          const rotY = nx * 3.2;
          const rotX = -ny * 2.6;
          notebookWrapper.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
        }

        // Parallax on floating stationery
        parallaxItems.forEach((item) => {
          if (item.classList.contains('is-flying')) return;
          const depth = Number(item.getAttribute('data-parallax')) || 16;
          const tx = -nx * depth;
          const ty = -ny * depth;
          item.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
        });

        // 3D Avatar Pupil Gaze Tracking
        avatarPupils.forEach((pupil) => {
          const baseX = Number(pupil.getAttribute('data-base-x'));
          const baseY = Number(pupil.getAttribute('data-base-y'));
          pupil.setAttribute('cx', (baseX + nx * 4.2).toFixed(2));
          pupil.setAttribute('cy', (baseY + ny * 3.8).toFixed(2));
        });
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      if (pencilCursor) pencilCursor.classList.remove('visible');
    });

    window.addEventListener('mousedown', () => {
      if (pencilCursor) pencilCursor.classList.add('is-pressing');
    });

    window.addEventListener('mouseup', () => {
      if (pencilCursor) pencilCursor.classList.remove('is-pressing');
    });

    document.addEventListener('mouseover', (e) => {
      if (!pencilCursor) return;
      const interactive = e.target.closest('a, button, .tilt-card, canvas');
      pencilCursor.classList.toggle('is-hovering', Boolean(interactive));
    });
  }

  /* ------------------------------------------------------------------------
     5. 3D Hover Tilt Effect on Cards & Buttons
     ------------------------------------------------------------------------ */
  if (isFinePointer && !prefersReducedMotion) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const rx = (-y * 9).toFixed(2);
        const ry = (x * 9).toFixed(2);
        card.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px) scale(1.015)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Interactive Doodles, Paper Plane & Skill Inspector
     ------------------------------------------------------------------------ */
  const sparksLayer = document.getElementById('doodle-sparks');

  function emitSparks(x, y, glyphs) {
    if (!sparksLayer || prefersReducedMotion) return;
    const pool = glyphs || ['✦', '★', '✎', '✧'];
    for (let i = 0; i < 6; i++) {
      const el = document.createElement('span');
      el.className = 'spark-particle';
      el.textContent = pool[i % pool.length];
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.fontSize = `${14 + Math.random() * 10}px`;
      el.style.setProperty('--tx', `${(Math.random() - 0.5) * 90}px`);
      el.style.setProperty('--ty', `${-25 - Math.random() * 55}px`);
      el.style.setProperty('--rot', `${(Math.random() - 0.5) * 80}deg`);
      sparksLayer.appendChild(el);
      setTimeout(() => el.remove(), 900);
    }
  }

  // Interactive Cover Doodles
  document.querySelectorAll('.doodle-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const type = btn.getAttribute('data-doodle');
      const glyphs = type === 'game' ? ['🎮', '★', '⚡', '+1'] : ['✦', '✎', '★', '✧'];
      emitSparks(e.clientX, e.clientY, glyphs);
    });
  });

  // Paper Airplane Flight Loop
  const paperPlaneBtn = document.getElementById('paper-plane-btn');
  if (paperPlaneBtn) {
    paperPlaneBtn.addEventListener('click', (e) => {
      if (paperPlaneBtn.classList.contains('is-flying')) return;
      emitSparks(e.clientX, e.clientY, ['✈', '〰', '✦']);
      if (!prefersReducedMotion) {
        paperPlaneBtn.classList.add('is-flying');
        setTimeout(() => {
          paperPlaneBtn.classList.remove('is-flying');
        }, 1500);
      }
    });
  }

  // Page 3 Interactive Skill Stickers Inspector
  const skillStickers = Array.from(document.querySelectorAll('.skill-sticker'));
  const inspectorTitle = document.getElementById('inspector-title');
  const inspectorDesc = document.getElementById('inspector-desc');

  skillStickers.forEach((sticker) => {
    sticker.addEventListener('click', (e) => {
      skillStickers.forEach((s) => s.classList.remove('is-selected'));
      sticker.classList.add('is-selected');
      const name = sticker.getAttribute('data-skill');
      const note = sticker.getAttribute('data-note');
      if (inspectorTitle) inspectorTitle.textContent = name;
      if (inspectorDesc) inspectorDesc.textContent = note;
      emitSparks(e.clientX, e.clientY, ['✎', '✦', '✓']);
    });
  });

  // Page 6 Copy Email Button
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async (e) => {
      const email = 'Vaageeshdhanda2878@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = 'Copied! ✓';
      } catch (_) {
        copyEmailBtn.textContent = email;
      }
      emitSparks(e.clientX, e.clientY, ['✉', '✓', '✦']);
      setTimeout(() => {
        copyEmailBtn.textContent = 'Copy Email';
      }, 2200);
    });
  }

  // Initialize UI
  updateNavUI(0);
})();
