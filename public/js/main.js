/* ============================================================
   MONSTER ENERGY — Main JS
   Frame Scrubbing + GSAP Animations + Cart System
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  /* ── Config ────────────────────────────────────────────── */
  const FRAME_COUNT = 160;
  const FRAME_FORMAT = 'jpg';
  const FRAME_PREFIX = 'assets/frames/ezgif-frame-';
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Products Data ─────────────────────────────────────── */
  const PRODUCTS = {
    'mango-loco': {
      id: 'mango-loco',
      name: 'Juice Monster Mango Loco',
      price: 12.90,
      img: 'assets/frames/ezgif-frame-014.jpg'
    },
    'ultra-paradise': {
      id: 'ultra-paradise',
      name: 'Monster Ultra Paradise',
      price: 11.90,
      img: 'assets/frames/ezgif-frame-040.jpg'
    },
    'original': {
      id: 'original',
      name: 'Monster Energy Original',
      price: 10.90,
      img: 'assets/frames/ezgif-frame-080.jpg'
    },
    'ultra-watermelon': {
      id: 'ultra-watermelon',
      name: 'Monster Ultra Watermelon',
      price: 11.90,
      img: 'assets/frames/ezgif-frame-100.jpg'
    },
    'pipeline-punch': {
      id: 'pipeline-punch',
      name: 'Monster Pipeline Punch',
      price: 12.90,
      img: 'assets/frames/ezgif-frame-120.jpg'
    },
    'ultra-rosa': {
      id: 'ultra-rosa',
      name: 'Monster Ultra Rosá',
      price: 11.90,
      img: 'assets/frames/ezgif-frame-140.jpg'
    }
  };

  /* ── Cart State ────────────────────────────────────────── */
  let cart = [];

  /* ── Preloader ─────────────────────────────────────────── */
  const preloader = document.getElementById('preloader');
  const preloaderBar = document.getElementById('preloader-bar');
  const preloaderText = document.getElementById('preloader-text');

  /* ── Hero Canvas Setup ─────────────────────────────────── */
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas.getContext('2d');
  const container = document.getElementById('hero-canvas-wrap');
  const images = [];
  let currentFrame = 0;
  let loadedCount = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvas() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    // Reset transform before re-scaling to prevent accumulation
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
  }

  function drawFrame(index) {
    const img = images[index];
    if (!img || !img.complete || !img.naturalWidth) return;

    const cw = container.clientWidth;
    const ch = container.clientHeight;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    // Cover-fit algorithm
    const scale = Math.max(cw / iw, ch / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (cw - dw) / 2;
    const dy = (ch - dh) / 2;

    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function framePath(i) {
    const num = String(i + 1).padStart(3, '0');
    return `${FRAME_PREFIX}${num}.${FRAME_FORMAT}`;
  }

  function preloadFrames() {
    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      // BUG-007: onload BEFORE src
      img.onload = (function(index) {
        return function() {
          loadedCount++;
          const pct = Math.round((loadedCount / FRAME_COUNT) * 100);
          if (preloaderBar) preloaderBar.style.width = pct + '%';
          if (preloaderText) preloaderText.textContent = `CARREGANDO ${pct}%`;

          if (index === 0) {
            drawFrame(0);
          }

          if (loadedCount === FRAME_COUNT) {
            onAllFramesLoaded();
          }
        };
      })(i);
      img.src = framePath(i);
      images.push(img);
    }

    // Check if frame 0 is already cached
    if (images[0] && images[0].complete && images[0].naturalWidth > 0) {
      drawFrame(0);
    }
  }

  function onAllFramesLoaded() {
    // Dismiss preloader
    setTimeout(() => {
      if (preloader) preloader.classList.add('loaded');
    }, 400);

    // Init GSAP animations after preloader
    setTimeout(() => {
      initScrollAnimations(); // Call regardless of reduced motion
      if (REDUCED_MOTION) {
        // Still show reveal elements immediately to prevent them being hidden forever
        document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-scale').forEach(el => {
          el.style.opacity = '1';
          el.style.transform = 'none';
        });
      }
      initHeroTextAnimation();
    }, 800);
  }

  /* ── Init Canvas ───────────────────────────────────────── */
  resizeCanvas();
  preloadFrames();

  // BUG-016: Canvas resize handler
  window.addEventListener('resize', () => {
    resizeCanvas();
    drawFrame(currentFrame);
  });

  /* ── GSAP ScrollTrigger — Frame Scrubbing ──────────────── */
  function initScrollAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Use a proxy object for smooth frame interpolation
    const frameProxy = { frame: 0 };

    gsap.to(frameProxy, {
      frame: FRAME_COUNT - 1,
      snap: 'frame',
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero-canvas-section',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.5
      },
      onUpdate: () => {
        const idx = Math.round(frameProxy.frame);
        if (idx !== currentFrame) {
          currentFrame = idx;
          drawFrame(currentFrame);
        }
      }
    });

    // Hero Text Sequence
    const textTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#hero-canvas-section',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1
      }
    });

    // Make all text blocks except the first one visible but transparent for animation
    gsap.set(['#hero-text-2', '#hero-text-3', '#hero-text-4'], { autoAlpha: 0, y: 50 });

    textTl
      .to('#hero-text-1', { autoAlpha: 0, y: -50, duration: 1 }, 1)
      .to('#hero-text-2', { autoAlpha: 1, y: 0, duration: 1 }, 2)
      .to('#hero-text-2', { autoAlpha: 0, y: -50, duration: 1 }, 4)
      .to('#hero-text-3', { autoAlpha: 1, y: 0, duration: 1 }, 5)
      .to('#hero-text-3', { autoAlpha: 0, y: -50, duration: 1 }, 7)
      .to('#hero-text-4', { autoAlpha: 1, y: 0, duration: 1 }, 8);

    // Navbar show/hide & scroll state
    const nav = document.querySelector('.pill-nav');
    ScrollTrigger.create({
      trigger: '#hero-canvas-section',
      start: 'top top',
      end: 'bottom top',
      onUpdate: (self) => {
        if (self.progress > 0.1) {
          nav.classList.add('scrolled');
        } else {
          nav.classList.remove('scrolled');
        }
      }
    });

    // Scroll reveals
    gsap.utils.toArray('.reveal-up').forEach(el => {
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none'
        }
      });
    });

    gsap.utils.toArray('.reveal-left').forEach(el => {
      gsap.to(el, {
        opacity: 1,
        x: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none'
        }
      });
    });

    gsap.utils.toArray('.reveal-right').forEach(el => {
      gsap.to(el, {
        opacity: 1,
        x: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none'
        }
      });
    });

    gsap.utils.toArray('.reveal-scale').forEach(el => {
      gsap.to(el, {
        opacity: 1,
        scale: 1,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none'
        }
      });
    });

    // Stagger product cards
    gsap.utils.toArray('.product-card').forEach((card, i) => {
      gsap.from(card, {
        opacity: 0,
        y: 60,
        duration: 0.8,
        delay: i * 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 90%',
          toggleActions: 'play none none none'
        }
      });
    });

    // Stagger benefit cards
    gsap.utils.toArray('.benefit-card').forEach((card, i) => {
      gsap.from(card, {
        opacity: 0,
        y: 40,
        duration: 0.8,
        delay: i * 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 90%',
          toggleActions: 'play none none none'
        }
      });
    });

    // Parallax effect
    gsap.utils.toArray('.parallax-break__img').forEach(img => {
      gsap.to(img, {
        yPercent: 20,
        ease: 'none',
        scrollTrigger: {
          trigger: img.closest('.parallax-break'),
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      });
    });
  }

  /* ── Hero Text Animation ───────────────────────────────── */
  function initHeroTextAnimation() {
    const lines = document.querySelectorAll('.hero-headline__line');
    const sub = document.querySelector('.hero-headline__sub');
    const cue = document.querySelector('.hero-scroll-cue');

    if (!REDUCED_MOTION) {
      lines.forEach((line, i) => {
        gsap.to(line, {
          opacity: 1,
          y: 0,
          duration: 1.2,
          delay: 0.3 + i * 0.2,
          ease: 'power3.out'
        });
      });

      if (sub) {
        gsap.to(sub, {
          opacity: 1,
          y: 0,
          duration: 1,
          delay: 1,
          ease: 'power3.out'
        });
      }

      if (cue) {
        gsap.to(cue, {
          opacity: 1,
          duration: 1,
          delay: 1.5
        });
      }
    } else {
      lines.forEach(l => { l.style.opacity = '1'; l.style.transform = 'none'; });
      if (sub) { sub.style.opacity = '1'; sub.style.transform = 'none'; }
      if (cue) { cue.style.opacity = '1'; }
    }
  }

  /* ── Stats Counter Animation ───────────────────────────── */
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target); // BUG-012
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-item__number').forEach(el => {
    counterObserver.observe(el);
  });

  function animateCounter(el) {
    const target = parseInt(el.dataset.target) || 0;
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const duration = 1400;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Cubic ease out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);
      el.textContent = prefix + current.toLocaleString('pt-BR') + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  /* ── Mobile Navigation ─────────────────────────────────── */
  const burger = document.getElementById('nav-burger');
  const mobileOverlay = document.getElementById('mobile-nav-overlay');

  if (burger && mobileOverlay) {
    burger.addEventListener('click', () => {
      mobileOverlay.classList.toggle('open');
      burger.classList.toggle('active');
    });

    mobileOverlay.querySelectorAll('.mobile-nav-overlay__link').forEach(link => {
      link.addEventListener('click', () => {
        mobileOverlay.classList.remove('open');
        burger.classList.remove('active');
      });
    });
  }

  /* ── Cart System ───────────────────────────────────────── */
  const cartDrawer = document.getElementById('cart-drawer');
  const cartOverlay = document.getElementById('cart-overlay');
  const cartBody = document.getElementById('cart-body');
  const cartBadge = document.getElementById('cart-badge');
  const cartTotal = document.getElementById('cart-total');
  const cartCount = document.getElementById('cart-count');

  function openCart() {
    if (cartDrawer) cartDrawer.classList.add('open');
    if (cartOverlay) cartOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    if (cartDrawer) cartDrawer.classList.remove('open');
    if (cartOverlay) cartOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  function addToCart(productId) {
    const product = PRODUCTS[productId];
    if (!product) return;

    const existing = cart.find(item => item.id === productId);
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ ...product, qty: 1 });
    }

    updateCartUI();
    openCart();
  }

  function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
  }

  function updateCartUI() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    // BUG-009: Use style.display, not class
    if (cartBadge) {
      cartBadge.style.display = totalItems > 0 ? 'flex' : 'none';
      cartBadge.textContent = totalItems;
    }

    if (cartCount) cartCount.textContent = totalItems;
    if (cartTotal) cartTotal.textContent = `R$ ${totalPrice.toFixed(2).replace('.', ',')}`;

    if (cartBody) {
      if (cart.length === 0) {
        cartBody.innerHTML = `
          <div class="cart-drawer__empty">
            <svg class="cart-drawer__empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/>
            </svg>
            <p>Seu carrinho está vazio</p>
          </div>`;
      } else {
        // BUG-014: Using createElement instead of innerHTML with user input
        cartBody.innerHTML = '';
        cart.forEach(item => {
          const cartItem = document.createElement('div');
          cartItem.className = 'cart-item';
          
          const img = document.createElement('img');
          img.className = 'cart-item__image';
          img.src = item.img;
          img.alt = item.name;
          
          const info = document.createElement('div');
          info.className = 'cart-item__info';
          
          const name = document.createElement('div');
          name.className = 'cart-item__name';
          name.textContent = item.name;
          
          const variant = document.createElement('div');
          variant.className = 'cart-item__variant';
          variant.textContent = `Qtd: ${item.qty}`;
          
          const price = document.createElement('div');
          price.className = 'cart-item__price';
          price.textContent = `R$ ${(item.price * item.qty).toFixed(2).replace('.', ',')}`;
          
          const remove = document.createElement('button');
          remove.className = 'cart-item__remove';
          remove.textContent = 'Remover';
          remove.setAttribute('aria-label', `Remover ${item.name} do carrinho`);
          remove.addEventListener('click', () => removeFromCart(item.id));
          
          info.appendChild(name);
          info.appendChild(variant);
          info.appendChild(price);
          info.appendChild(remove);
          
          cartItem.appendChild(img);
          cartItem.appendChild(info);
          cartBody.appendChild(cartItem);
        });
      }
    }
  }

  // Cart event listeners
  document.getElementById('cart-btn')?.addEventListener('click', openCart);
  document.getElementById('cart-close')?.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);
  document.getElementById('checkout-btn')?.addEventListener('click', () => {
    alert('🛒 Demo Mode — Este é um site de demonstração. O checkout não está ativo.');
  });

  // Add to Cart buttons
  document.querySelectorAll('[data-product-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      addToCart(btn.dataset.productId);
    });
  });

  /* ── Search Panel ──────────────────────────────────────── */
  const searchPanel = document.getElementById('search-panel');
  const searchInput = document.getElementById('search-input');

  function openSearch() {
    if (searchPanel) {
      searchPanel.classList.add('open');
      setTimeout(() => searchInput?.focus(), 300);
    }
  }

  function closeSearch() {
    if (searchPanel) searchPanel.classList.remove('open');
  }

  document.getElementById('search-btn')?.addEventListener('click', openSearch);
  document.getElementById('search-close')?.addEventListener('click', closeSearch);

  /* ── Global Escape Handler (BUG-011) ───────────────────── */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCart();
      closeSearch();
      if (mobileOverlay) {
        mobileOverlay.classList.remove('open');
        burger?.classList.remove('active');
      }
    }
  });

  /* ── Email Capture ─────────────────────────────────────── */
  const emailForm = document.getElementById('email-form');
  if (emailForm) {
    emailForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = emailForm.querySelector('input[type="email"]');
      if (emailInput && emailInput.value) {
        const submitBtn = emailForm.querySelector('button');
        if (submitBtn) {
          submitBtn.textContent = '✓ INSCRITO!';
          submitBtn.style.background = 'rgba(149,214,0,0.2)';
          submitBtn.style.color = '#95D600';
        }
        emailInput.value = '';
        setTimeout(() => {
          if (submitBtn) {
            submitBtn.textContent = 'INSCREVER';
            submitBtn.style.background = '';
            submitBtn.style.color = '';
          }
        }, 3000);
      }
    });
  }

  /* ── Smooth Scroll for Anchor Links ────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
});
