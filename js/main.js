// 蜉蝣一粟 - Main JavaScript
// Handles: component loading, mobile nav, scroll reveal, typing effect, active nav

(async function () {
  'use strict';

  /* ---- Load Components ---- */
  async function loadComponent(url, placeholderId) {
    const el = document.getElementById(placeholderId);
    if (!el) return;
    try {
      const resp = await fetch(url);
      if (resp.ok) {
        // Replace the placeholder element with the fetched HTML
        el.outerHTML = await resp.text();
      }
    } catch (e) {
      console.error(`Failed to load ${url}:`, e);
    }
  }

  // Load header and footer simultaneously
  await Promise.all([
    loadComponent('components/header.html', 'header-placeholder'),
    loadComponent('components/footer.html', 'footer-placeholder')
  ]);

  /* ---- Mobile Navigation ---- */
  const hamburger = document.querySelector('.hamburger');
  const navMobile = document.querySelector('.nav-mobile');

  if (hamburger && navMobile) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navMobile.classList.toggle('open');
    });

    // Close on link click
    navMobile.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navMobile.classList.remove('open');
      });
    });
  }

  /* ---- Active Nav Link ---- */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .nav-mobile a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });

  /* ---- Scroll Reveal ---- */
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Stagger delay
          const delay = entry.target.dataset.delay || 0;
          setTimeout(() => {
            entry.target.classList.add('visible');
          }, delay * 120);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealEls.forEach((el, i) => {
      el.dataset.delay = el.dataset.delay || i % 4;
      observer.observe(el);
    });
  }

  /* ---- Typing Effect ---- */
  function typewriterEffect(el, text, speed = 80) {
    el.textContent = '';
    let i = 0;
    const timer = setInterval(() => {
      el.textContent += text[i];
      i++;
      if (i >= text.length) clearInterval(timer);
    }, speed);
  }

  const typeTarget = document.getElementById('tagline-type');
  if (typeTarget) {
    const text = typeTarget.dataset.text || typeTarget.textContent;
    typeTarget.textContent = '';
    setTimeout(() => typewriterEffect(typeTarget, text, 90), 600);
  }

  /* ---- Star Pixel Canvas (Hero) ---- */
  const canvas = document.getElementById('star-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let stars = [];
    let w, h;

    function resize() {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    }

    function initStars(count = 120) {
      stars = [];
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: Math.random() < 0.7 ? 2 : 4, // Pixel sizes: 2 or 4px
          phase: Math.random() * Math.PI * 2,
          speed: 0.3 + Math.random() * 0.7,
          color: Math.random() < 0.6 ? '#00ff41' : (Math.random() < 0.5 ? '#ffb800' : '#e8e8ff')
        });
      }
    }

    let frame = 0;
    function draw() {
      ctx.clearRect(0, 0, w, h);
      frame++;
      stars.forEach(s => {
        const alpha = 0.4 + 0.6 * Math.sin(s.phase + frame * 0.01 * s.speed);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.fillRect(
          Math.floor(s.x / s.size) * s.size,
          Math.floor(s.y / s.size) * s.size,
          s.size, s.size
        );
      });
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    }

    resize();
    initStars();
    draw();
    window.addEventListener('resize', () => { resize(); initStars(); });
  }

  /* ---- Pixel counter animation ---- */
  function animateCount(el) {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1500;
    const step = 16;
    const increment = target / (duration / step);
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = Math.floor(current) + (el.dataset.suffix || '');
    }, step);
  }

  const counters = document.querySelectorAll('.stat-count');
  if (counters.length) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          animateCount(e.target);
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(c => obs.observe(c));
  }

  /* ---- Smooth scroll for anchor links ---- */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ---- Contact form handler ---- */
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const orig = btn.textContent;
      btn.textContent = '[ 发送中... ]';
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = '[ ✓ 已发送! ]';
        setTimeout(() => {
          btn.textContent = orig;
          btn.disabled = false;
          form.reset();
        }, 3000);
      }, 1500);
    });
  }

})();
