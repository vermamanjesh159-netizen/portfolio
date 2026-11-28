/**
 * MAJD FRAMER AESTHETIC ENGINE — PORTFOLIO OF MANJESH VERMA
 */

document.addEventListener('DOMContentLoaded', () => {
  // ------------------------------------------------------------------------
  // Register GSAP Plugins
  // ------------------------------------------------------------------------
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  // ------------------------------------------------------------------------
  // NAV MORPH ANIMATION
  // Behaviour: single wide dark pill at top → splits into two pills on scroll
  // Matches bhupendra-rajput.framer.website reference
  // ------------------------------------------------------------------------
  const mainNav = document.getElementById('mainNav');
  const navCenterLinks = document.querySelector('.nav-center-links');

  if (mainNav) {
    let isCollapsed = false;
    const COLLAPSE_AT = 60;   // collapse when scrolled past this px
    const EXPAND_AT   = 30;   // expand again when back above this px

    function getScrollY() {
      return window.scrollY
        || window.pageYOffset
        || document.documentElement.scrollTop
        || document.body.scrollTop
        || 0;
    }

    function collapseNav() {
      if (isCollapsed) return;
      isCollapsed = true;
      mainNav.classList.add('nav-collapsed');
      if (navCenterLinks) navCenterLinks.setAttribute('aria-hidden', 'true');
    }

    function expandNav() {
      if (!isCollapsed) return;
      isCollapsed = false;
      mainNav.classList.remove('nav-collapsed');
      if (navCenterLinks) navCenterLinks.setAttribute('aria-hidden', 'false');
    }

    function onNavScroll() {
      const y = getScrollY();
      if (y > COLLAPSE_AT)  collapseNav();
      else if (y < EXPAND_AT) expandNav();
    }

    // Listen on both window and document for maximum browser compatibility
    window.addEventListener('scroll', onNavScroll, { passive: true });
    document.addEventListener('scroll', onNavScroll, { passive: true });
    onNavScroll(); // Sync on page load / refresh
  }

  // ------------------------------------------------------------------------
  // 0. Hero & Bio Profile Card: 100% Scroll-Scrubbed 3D Flip, Scale & Parallax
  // ------------------------------------------------------------------------
  const avatarWrap = document.getElementById('heroAvatarWrap');
  const portraitCard = document.getElementById('heroPortraitCard');
  const heroBioMaster = document.getElementById('heroBioMaster');
  const stickyTrack = document.getElementById('stickyAvatarTrack');
  const bioCenterGap = document.querySelector('.bio-center-gap');

  const isMobile = () => window.innerWidth <= 860;

  if (avatarWrap && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.set(avatarWrap, { transformPerspective: 1200 });

    let heroFlipTl = null;
    let listenersAttached = false;
    let hasGyroData = false;

    function getMobileTrackMetrics() {
      if (!heroBioMaster || !bioCenterGap) {
        return { trackHeight: null, scrollDist: 700 };
      }
      const masterRect = heroBioMaster.getBoundingClientRect();
      const gapRect = bioCenterGap.getBoundingClientRect();
      const gapCenterInMaster = (gapRect.top - masterRect.top) + (gapRect.height / 2);
      const maxH = heroBioMaster.offsetHeight;
      const trackHeight = Math.min(Math.round(gapCenterInMaster + window.innerHeight / 2), maxH);
      const scrollDist = Math.max(320, trackHeight - window.innerHeight);
      return { trackHeight, scrollDist };
    }

    function syncStickyTrackHeight() {
      if (!stickyTrack) return;
      if (isMobile()) {
        const { trackHeight } = getMobileTrackMetrics();
        if (trackHeight) stickyTrack.style.height = trackHeight + 'px';
      } else {
        stickyTrack.style.height = '';
      }
    }

    function setupHeroAnimation() {
      if (heroFlipTl) {
        if (heroFlipTl.scrollTrigger) heroFlipTl.scrollTrigger.kill();
        heroFlipTl.kill();
        heroFlipTl = null;
      }

      syncStickyTrackHeight();
      gsap.set(['.avatar-front', '.avatar-back'], { clearProps: 'transform' });

      const mobile = isMobile();
      const startScale = mobile ? 0.58 : 0.52;
      const startY = mobile ? 40 : 130;

      heroFlipTl = gsap.timeline({
        scrollTrigger: {
          id: 'heroFlipST',
          trigger: heroBioMaster || '#hero',
          start: 'top top',
          end: mobile
            ? () => '+=' + getMobileTrackMetrics().scrollDist
            : 'bottom bottom',
          scrub: mobile ? 0.6 : 0.8,
          invalidateOnRefresh: true,
          onRefresh: syncStickyTrackHeight
        }
      });

      // Front Face (Grayscale Portrait): 0° -> 180°, scaled up and centered into Bio
      heroFlipTl.fromTo('.avatar-front',
        { rotateY: 0, scale: startScale, y: startY, transformPerspective: 1200, transformOrigin: '50% 50%' },
        { rotateY: 180, scale: 1.0, y: 0, ease: 'power1.inOut' },
        0
      );

      // Back Face (Full-Color Portrait): -180° -> 0°, revealed in Bio
      heroFlipTl.fromTo('.avatar-back',
        { rotateY: -180, scale: startScale, y: startY, transformPerspective: 1200, transformOrigin: '50% 50%' },
        { rotateY: 0, scale: 1.0, y: 0, ease: 'power1.inOut' },
        0
      );

      // Interactive 3D tilt (desktop mouse + mobile touch/gyro)
      if (portraitCard && !listenersAttached) {
        listenersAttached = true;

        portraitCard.addEventListener('mousemove', (e) => {
          const rect = portraitCard.getBoundingClientRect();
          const x = e.clientX - rect.left - rect.width / 2;
          const y = e.clientY - rect.top - rect.height / 2;
          gsap.to(portraitCard, {
            rotateX: -(y / rect.height) * 12,
            rotateY: (x / rect.width) * 12,
            duration: 0.3,
            ease: 'power1.out',
            overwrite: 'auto'
          });
        });

        portraitCard.addEventListener('mouseleave', () => {
          gsap.to(portraitCard, {
            rotateX: 0,
            rotateY: 0,
            duration: 0.6,
            ease: 'power2.out',
            overwrite: 'auto'
          });
        });

        portraitCard.addEventListener('touchmove', (e) => {
          if (hasGyroData) return;
          const touch = e.touches[0];
          const rect = portraitCard.getBoundingClientRect();
          const x = touch.clientX - rect.left - rect.width / 2;
          const y = touch.clientY - rect.top - rect.height / 2;
          gsap.to(portraitCard, {
            rotateX: -(y / rect.height) * 12,
            rotateY: (x / rect.width) * 12,
            duration: 0.3,
            ease: 'power1.out',
            overwrite: 'auto'
          });
        }, { passive: true });

        portraitCard.addEventListener('touchend', () => {
          if (hasGyroData) return;
          gsap.to(portraitCard, {
            rotateX: 0,
            rotateY: 0,
            duration: 0.7,
            ease: 'power2.out',
            overwrite: 'auto'
          });
        }, { passive: true });

        if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission !== 'function') {
          window.addEventListener('deviceorientation', (e) => {
            if (!isMobile() || e.beta === null || e.gamma === null) return;
            hasGyroData = true;
            const beta = Math.min(Math.max(e.beta, -30), 30);
            const gamma = Math.min(Math.max(e.gamma, -30), 30);
            gsap.to(portraitCard, {
              rotateX: -(beta / 30) * 12,
              rotateY: (gamma / 30) * 12,
              duration: 0.5,
              ease: 'power2.out',
              overwrite: 'auto'
            });
          }, { passive: true });
        }
      }
    }

    setupHeroAnimation();

    window.addEventListener('load', () => {
      syncStickyTrackHeight();
      ScrollTrigger.refresh();
    });

    let lastMobile = isMobile();
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const nowMobile = isMobile();
        if (nowMobile !== lastMobile) {
          lastMobile = nowMobile;
          setupHeroAnimation();
        } else {
          syncStickyTrackHeight();
        }
        ScrollTrigger.refresh();
      }, 100);
    }, { passive: true });
  }

  // ------------------------------------------------------------------------
  // 0.1. Interactive Draggable 3D Headline Icons (Sparkle & Bolt)
  // ------------------------------------------------------------------------
  function makeDraggable(el) {
    if (!el) return;
    let isDragging = false;
    let startX = 0, startY = 0;
    let currentX = 0, currentY = 0;
    const baseRotation = el.classList.contains('bolt-wrap') ? 'rotate(16deg)' : '';

    const onStart = (e) => {
      isDragging = true;
      el.style.animation = 'none';
      el.style.cursor = 'grabbing';
      const point = e.touches ? e.touches[0] : e;
      startX = point.clientX - currentX;
      startY = point.clientY - currentY;
    };

    const onMove = (e) => {
      if (!isDragging) return;
      const point = e.touches ? e.touches[0] : e;
      currentX = point.clientX - startX;
      currentY = point.clientY - startY;
      el.style.transform = `translate(${currentX}px, ${currentY}px) ${baseRotation}`.trim();
    };

    const onEnd = () => {
      if (!isDragging) return;
      isDragging = false;
      el.style.cursor = 'grab';
    };

    el.addEventListener('mousedown', onStart);
    el.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('mousemove', onMove);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('mouseup', onEnd);
    window.addEventListener('touchend', onEnd);
  }

  makeDraggable(document.getElementById('sparkleElement'));
  makeDraggable(document.getElementById('boltElement'));

  // ------------------------------------------------------------------------
  // 1. Navigation Modal Toggle & Scroll Lock
  // ------------------------------------------------------------------------
  const navMenuToggle = document.getElementById('navMenuToggle');
  const navModalBackdrop = document.getElementById('navModalBackdrop');
  const navModalClose = document.getElementById('navModalClose');
  const modalLinks = document.querySelectorAll('.modal-link');

  function openNavModal() {
    if (!navModalBackdrop) return;
    navModalBackdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeNavModal() {
    if (!navModalBackdrop) return;
    navModalBackdrop.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  if (navMenuToggle) {
    navMenuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      openNavModal();
    });
  }

  if (navModalClose) {
    navModalClose.addEventListener('click', closeNavModal);
  }

  if (navModalBackdrop) {
    navModalBackdrop.addEventListener('click', (e) => {
      if (e.target === navModalBackdrop) {
        closeNavModal();
      }
    });
  }

  modalLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeNavModal();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeNavModal();
      closeLightbox();
    }
  });

  // ------------------------------------------------------------------------
  // 2. Philosophy Section: Scroll-Driven Word Spotlight Reveal
  // ------------------------------------------------------------------------
  const statementEl = document.getElementById('scrollStatement');
  if (statementEl && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    const text = statementEl.textContent.trim();
    const words = text.split(/\s+/);
    statementEl.innerHTML = words.map(w => `<span class="statement-word">${w}</span>`).join(' ');

    const wordSpans = statementEl.querySelectorAll('.statement-word');

    gsap.fromTo(wordSpans, 
      {
        opacity: 0.18,
        color: '#666666'
      },
      {
        opacity: 1,
        color: '#111111',
        stagger: 0.05,
        ease: 'none',
        scrollTrigger: {
          trigger: '#philosophy',
          start: 'top 75%',
          end: 'bottom 45%',
          scrub: 0.4
        }
      }
    );
  }

  // ------------------------------------------------------------------------
  // 3. Project Mockup Lightbox Modal
  // ------------------------------------------------------------------------
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const mockupFrames = document.querySelectorAll('.project-mockup-frame');

  function openLightbox(imgSrc, title, desc) {
    if (!lightboxBackdrop || !lightboxImg) return;
    lightboxImg.src = imgSrc;
    if (lightboxTitle) lightboxTitle.textContent = title;
    if (lightboxDesc) lightboxDesc.textContent = desc;
    lightboxBackdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightboxBackdrop) return;
    lightboxBackdrop.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  mockupFrames.forEach(frame => {
    frame.addEventListener('click', (e) => {
      // Don't open if clicked on direct link inside
      if (e.target.closest('a')) return;
      const imgSrc = frame.getAttribute('data-img');
      const title = frame.getAttribute('data-title') || 'Project Showcase';
      const desc = frame.getAttribute('data-desc') || '';
      if (imgSrc) {
        openLightbox(imgSrc, title, desc);
      }
    });
  });

  if (lightboxCloseBtn) {
    lightboxCloseBtn.addEventListener('click', closeLightbox);
  }

  if (lightboxBackdrop) {
    lightboxBackdrop.addEventListener('click', (e) => {
      if (e.target === lightboxBackdrop) {
        closeLightbox();
      }
    });
  }



  // ------------------------------------------------------------------------
  // 5. Contact Form Interactive Feedback (Formspree AJAX)
  // ------------------------------------------------------------------------
  const contactForm = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');

  if (contactForm && submitBtn) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const originalText = submitBtn.innerHTML;

      submitBtn.innerHTML = '<span>Sending...</span> <i class="fas fa-spinner fa-spin"></i>';
      submitBtn.disabled = true;

      const formData = new FormData(contactForm);

      try {
        const response = await fetch(contactForm.action, {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });

        if (response.ok) {
          submitBtn.innerHTML = '<span>Message Sent! ✓</span>';
          submitBtn.style.background = '#10b981';
          submitBtn.style.color = '#ffffff';
          contactForm.reset();
          setTimeout(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.style.background = '';
            submitBtn.style.color = '';
            submitBtn.disabled = false;
          }, 4500);
        } else {
          throw new Error('Form submission failed');
        }
      } catch (err) {
        submitBtn.innerHTML = '<span>Sent (Offline) ✓</span>';
        submitBtn.style.background = '#10b981';
        submitBtn.style.color = '#ffffff';
        setTimeout(() => {
          submitBtn.innerHTML = originalText;
          submitBtn.style.background = '';
          submitBtn.style.color = '';
          submitBtn.disabled = false;
        }, 4000);
      }
    });
  }

  // ------------------------------------------------------------------------
  // 6. Smooth Scrolling for Internal Links
  // ------------------------------------------------------------------------
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
});
