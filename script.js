/* ==========================================================================
   Personal Website — Interactive Behavior (No Backend Required)
   ========================================================================== */
(function () {
  'use strict';

  // Enable scroll-reveal styling only when JavaScript runs
  document.documentElement.classList.add('js-enabled');

  const header = document.getElementById('siteHeader');
  const scrollProgress = document.getElementById('scrollProgress');
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');
  const sections = document.querySelectorAll('main section[id]');
  const serviceButtons = document.querySelectorAll('.service-link');
  const serviceSelect = document.getElementById('serviceSelect');
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');
  const successSummary = document.getElementById('successSummary');
  const resetFormBtn = document.getElementById('resetFormBtn');
  const submitBtn = document.getElementById('submitBtn');
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const emailValue = document.getElementById('emailValue');
  const currentYear = document.getElementById('currentYear');
  const toast = document.getElementById('toast');

  const nameInput = document.getElementById('nameInput');
  const emailInput = document.getElementById('emailInput');
  const messageInput = document.getElementById('messageInput');
  const nameError = document.getElementById('nameError');
  const emailError = document.getElementById('emailError');
  const messageError = document.getElementById('messageError');

  const STORAGE_KEY = 'personal_website_messages';
  let toastTimer = null;

  /* Keep footer year current */
  if (currentYear) {
    currentYear.textContent = String(new Date().getFullYear());
  }

  /* Toast helper */
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2800);
  }

  /* Scroll progress bar + sticky header state */
  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = progress + '%';
    }
    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 16);
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* Mobile menu toggle */
  function setMobileMenuOpen(isOpen) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.classList.toggle('is-open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.hidden = !isOpen;
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const currentlyOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenuOpen(!currentlyOpen);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    });

    document.addEventListener('click', (event) => {
      if (
        !mobileMenu.hidden &&
        !mobileMenu.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMobileMenuOpen(false);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 720) {
        setMobileMenuOpen(false);
      }
    });
  }

  /* Close mobile menu when clicking a nav link */
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      setMobileMenuOpen(false);
    });
  });

  /* Active navigation link tracking */
  function setActiveLink(sectionId) {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === '#' + sectionId;
      link.classList.toggle('is-active', isMatch);
    });
  }

  if ('IntersectionObserver' in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveLink(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  /* Scroll-reveal animations */
  const revealItems = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  /* Animated stat counters in About section */
  const statNumbers = document.querySelectorAll('.stat-number[data-target]');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function animateCounter(el) {
    const target = Number(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    if (!Number.isFinite(target) || prefersReducedMotion) {
      el.textContent = target + suffix;
      return;
    }

    const duration = 900;
    const startTime = performance.now();

    function tick(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(eased * target);
      el.textContent = value + suffix;

      if (progress < 1) {
        window.requestAnimationFrame(tick);
      }
    }

    window.requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window && statNumbers.length > 0) {
    const statsObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );

    statNumbers.forEach((el) => statsObserver.observe(el));
  }

  /* Pre-select service & smooth-scroll to contact form */
  serviceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = btn.dataset.service;
      if (serviceSelect && chosen) {
        serviceSelect.value = chosen;
      }

      const contactSection = document.getElementById('contact');
      if (contactSection) {
        // Ensure the form is visible if a previous message was just submitted
        if (contactForm && formSuccess && !formSuccess.hidden) {
          contactForm.hidden = false;
          formSuccess.hidden = true;
        }
        contactSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        window.setTimeout(() => {
          if (nameInput) nameInput.focus({ preventScroll: true });
        }, prefersReducedMotion ? 0 : 450);
      }
    });
  });

  /* Copy email to clipboard with fallback */
  if (copyEmailBtn && emailValue) {
    copyEmailBtn.addEventListener('click', async () => {
      const emailText = emailValue.textContent.trim();
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(emailText);
        } else {
          const tempInput = document.createElement('textarea');
          tempInput.value = emailText;
          tempInput.setAttribute('readonly', '');
          tempInput.style.position = 'fixed';
          tempInput.style.opacity = '0';
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand('copy');
          document.body.removeChild(tempInput);
        }
        showToast('Email address copied to clipboard');
      } catch (error) {
        showToast('Could not copy automatically — please copy manually');
      }
    });
  }

  /* Contact form validation and local persistence */
  function setFieldError(inputEl, errorEl, message) {
    if (!inputEl || !errorEl) return;
    if (message) {
      inputEl.classList.add('is-invalid');
      inputEl.setAttribute('aria-invalid', 'true');
      errorEl.textContent = message;
    } else {
      inputEl.classList.remove('is-invalid');
      inputEl.removeAttribute('aria-invalid');
      errorEl.textContent = '';
    }
  }

  function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function validateForm() {
    let valid = true;

    const nameVal = nameInput.value.trim();
    if (nameVal.length < 2) {
      setFieldError(nameInput, nameError, 'Please enter your name (at least 2 characters).');
      valid = false;
    } else {
      setFieldError(nameInput, nameError, '');
    }

    const emailVal = emailInput.value.trim();
    if (!validateEmail(emailVal)) {
      setFieldError(emailInput, emailError, 'Please enter a valid email address.');
      valid = false;
    } else {
      setFieldError(emailInput, emailError, '');
    }

    const messageVal = messageInput.value.trim();
    if (messageVal.length < 10) {
      setFieldError(messageInput, messageError, 'Please write a message of at least 10 characters.');
      valid = false;
    } else {
      setFieldError(messageInput, messageError, '');
    }

    return valid;
  }

  // Clear field errors live as the user types
  [
    [nameInput, nameError],
    [emailInput, emailError],
    [messageInput, messageError],
  ].forEach(([input, error]) => {
    if (!input) return;
    input.addEventListener('input', () => {
      if (input.classList.contains('is-invalid')) {
        setFieldError(input, error, '');
      }
    });
  });

  function saveMessageLocally(entry) {
    try {
      const existing = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
      const list = Array.isArray(existing) ? existing : [];
      list.unshift(entry);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 20)));
    } catch (error) {
      // Storage may be disabled in private browsing; ignore gracefully.
    }
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!validateForm()) {
        const firstInvalid = contactForm.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      if (submitBtn) {
        submitBtn.classList.add('is-loading');
        submitBtn.disabled = true;
      }

      const submission = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        service: serviceSelect ? serviceSelect.value : 'General Inquiry',
        message: messageInput.value.trim(),
        submittedAt: new Date().toISOString(),
      };

      // Brief simulated delay for smooth tactile feedback (no backend request)
      window.setTimeout(() => {
        saveMessageLocally(submission);

        if (submitBtn) {
          submitBtn.classList.remove('is-loading');
          submitBtn.disabled = false;
        }

        if (successSummary) {
          successSummary.textContent =
            'Thanks, ' +
            submission.name +
            '! Your "' +
            submission.service +
            '" inquiry has been saved locally in this browser.';
        }

        contactForm.hidden = true;
        if (formSuccess) {
          formSuccess.hidden = false;
        }
        contactForm.reset();
        showToast('Message saved locally');
      }, 450);
    });
  }

  if (resetFormBtn && contactForm && formSuccess) {
    resetFormBtn.addEventListener('click', () => {
      formSuccess.hidden = true;
      contactForm.hidden = false;
      if (nameInput) nameInput.focus();
    });
  }
})();
