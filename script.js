/* =========================================================
   UNAN — Hero Section
   Vanilla JS + GSAP
========================================================= */
(function () {
  'use strict';

  document.documentElement.classList.remove('no-js');
  document.documentElement.classList.add('js');

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGSAP = typeof window.gsap !== 'undefined';

  /* -----------------------------------------------------
     0. safeInit — runs each numbered feature below in its
        own try/catch so one broken feature (missing element,
        a CDN script that failed to load, etc.) can never
        again take down every other button on the page with it.
  ----------------------------------------------------- */
  function safeInit(label, fn) {
    try {
      fn();
    } catch (err) {
      if (window.console && console.error) {
        console.error('[UNAN] "' + label + '" failed to initialize:', err);
      }
    }
  }

  /* -----------------------------------------------------
     1. Header: transparent -> solid on scroll
  ----------------------------------------------------- */
  safeInit('Header scroll state', function () {
    var header = document.getElementById('siteHeader');
    if (!header) return;

    function updateHeaderState() {
      if (window.scrollY > 40) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }
    updateHeaderState();
    window.addEventListener('scroll', updateHeaderState, { passive: true });
  });

  /* -----------------------------------------------------
     2. Mobile navigation drawer (hamburger toggle)
  ----------------------------------------------------- */
  safeInit('Mobile navigation drawer', function () {
    var hamburgerBtn = document.getElementById('hamburgerBtn');
    var mobileNav = document.getElementById('mobileNav');
    var mobileNavOverlay = document.getElementById('mobileNavOverlay');
    var mobileNavClose = document.getElementById('mobileNavClose');
    var mobileNavLinks = mobileNav ? mobileNav.querySelectorAll('a') : [];

    function openMobileNav() {
      mobileNav.classList.add('is-open');
      mobileNavOverlay.classList.add('is-open');
      mobileNav.setAttribute('aria-hidden', 'false');
      hamburgerBtn.setAttribute('aria-expanded', 'true');
      document.body.classList.add('no-scroll');
    }

    function closeMobileNav() {
      mobileNav.classList.remove('is-open');
      mobileNavOverlay.classList.remove('is-open');
      mobileNav.setAttribute('aria-hidden', 'true');
      hamburgerBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('no-scroll');
    }

    if (hamburgerBtn) {
      hamburgerBtn.addEventListener('click', function () {
        var isOpen = hamburgerBtn.getAttribute('aria-expanded') === 'true';
        isOpen ? closeMobileNav() : openMobileNav();
      });
    }
    if (mobileNavClose) mobileNavClose.addEventListener('click', closeMobileNav);
    if (mobileNavOverlay) mobileNavOverlay.addEventListener('click', closeMobileNav);

    mobileNavLinks.forEach(function (link) {
      link.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileNav && mobileNav.classList.contains('is-open')) {
        closeMobileNav();
      }
    });
  });

  /* -----------------------------------------------------
     3. Smooth scroll for in-page anchors
  ----------------------------------------------------- */
  safeInit('Smooth scroll anchors', function () {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        var targetId = anchor.getAttribute('href');
        if (targetId.length > 1) {
          var target = document.querySelector(targetId);
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
          }
        }
      });
    });
  });

  /* -----------------------------------------------------
     4. Hero pagination — ambient decorative cycling
        (placeholder for a future multi-slide hero;
        purely visual, does not alter page content)
  ----------------------------------------------------- */
  safeInit('Hero pagination', function () {
    var paginationNums = document.querySelectorAll('#heroPagination .hero__pagination-num');
    var paginationFill = document.querySelector('#heroPagination .hero__pagination-fill');

    if (paginationNums.length && !prefersReducedMotion) {
      var current = 0;
      setInterval(function () {
        paginationNums[current].classList.remove('is-active');
        current = (current + 1) % paginationNums.length;
        paginationNums[current].classList.add('is-active');
        if (paginationFill) {
          paginationFill.style.width = (((current + 1) / paginationNums.length) * 100) + '%';
        }
      }, 4200);
    }
  });

  /* -----------------------------------------------------
     5. GSAP entrance animations
  ----------------------------------------------------- */
  safeInit('GSAP entrance animations', function () {
    function runEntranceAnimations() {
      if (!hasGSAP || prefersReducedMotion) return;

      var header = document.getElementById('siteHeader');
      var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from(header, { y: -40, opacity: 0, duration: 0.7 })
        .from('[data-anim="fade-up"]', {
          y: 28,
          opacity: 0,
          duration: 0.8,
          stagger: 0.12
        }, '-=0.35')
        .from('[data-anim="fade-in"]', {
          opacity: 0,
          scale: 0.94,
          duration: 0.9
        }, '-=0.5')
        .from('.spice', {
          opacity: 0,
          y: -30,
          rotation: 0,
          scale: 0.7,
          duration: 0.7,
          stagger: 0.08
        }, '-=0.5')
        .from('.watch-story', {
          opacity: 0,
          scale: 0.6,
          duration: 0.6
        }, '-=0.4')
        .from('.floating-cta', {
          x: 40,
          opacity: 0,
          duration: 0.6
        }, '-=0.6')
        .from('.scroll-indicator', {
          opacity: 0,
          y: 12,
          duration: 0.6
        }, '-=0.4');
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', runEntranceAnimations);
    } else {
      runEntranceAnimations();
    }
  });

  /* -----------------------------------------------------
     5b. GSAP scroll-reveal animations (sections below the hero)
         Uses [data-reveal] so it never re-triggers the hero's
         one-time [data-anim] entrance timeline above.
  ----------------------------------------------------- */
  safeInit('GSAP scroll-reveal animations', function () {
    function runScrollReveals() {
      if (!hasGSAP || prefersReducedMotion) return;
      if (typeof ScrollTrigger === 'undefined') return;

      gsap.registerPlugin(ScrollTrigger);

      document.querySelectorAll('[data-reveal="up"]').forEach(function (el) {
        gsap.from(el, {
          y: 32,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none reverse'
          }
        });
      });

      document.querySelectorAll('[data-reveal="scale-in"]').forEach(function (el) {
        gsap.from(el, {
          scale: 0.94,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 82%',
            toggleActions: 'play none none reverse'
          }
        });
      });

      // Staggered reveal for each collage image
      var collageItems = gsap.utils.toArray('.story-collage__item');
      if (collageItems.length) {
        gsap.from(collageItems, {
          opacity: 0,
          y: 36,
          scale: 0.92,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.story-collage',
            start: 'top 80%',
            toggleActions: 'play none none reverse'
          }
        });
      }
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', runScrollReveals);
    } else {
      runScrollReveals();
    }
  });

  /* -----------------------------------------------------
     6. Signature Dishes — premium single-dish slider
        Content lives entirely in the thumbnail data-* attributes
        (single source of truth), so this works even if a dish
        has no price/description yet — those fields are hidden,
        never fabricated.
  ----------------------------------------------------- */
  safeInit('Signature dishes slider', function () {
  var dishSection = document.querySelector('.dishes');

  if (dishSection) {
    var dishImage = document.getElementById('dishImage');
    var dishName = document.getElementById('dishName');
    var dishDescription = document.getElementById('dishDescription');
    var dishPrice = document.getElementById('dishPrice');
    var dishCount = document.getElementById('dishCount');
    var dishPrevBtn = document.getElementById('dishPrev');
    var dishNextBtn = document.getElementById('dishNext');
    var dishThumbs = Array.prototype.slice.call(document.querySelectorAll('.dishes__thumb'));
    var dishSpices = document.querySelectorAll('.dishes-spice');
    var thumbList = document.getElementById('dishThumbnails');
    var thumbScrollPrev = document.getElementById('thumbScrollPrev');
    var thumbScrollNext = document.getElementById('thumbScrollNext');

    var totalDishes = dishThumbs.length;
    var currentDishIndex = dishThumbs.findIndex(function (t) {
      return t.classList.contains('is-active');
    });
    if (currentDishIndex < 0) currentDishIndex = 0;

    function padNum(n) { return n < 10 ? '0' + n : String(n); }

    function applyDishContent(index, opts) {
      var thumb = dishThumbs[index];
      if (!thumb) return;
      var data = thumb.dataset;
      var skipScroll = opts && opts.skipScroll;

      if (dishImage) {
        dishImage.src = data.image;
        dishImage.alt = data.imageAlt || (data.name + ' served at UNAN');
      }
      if (dishName) dishName.textContent = data.name;

      if (dishDescription) {
        if (data.description) {
          dishDescription.textContent = data.description;
          dishDescription.classList.remove('is-hidden');
        } else {
          dishDescription.textContent = '';
          dishDescription.classList.add('is-hidden');
        }
      }

      if (dishPrice) {
        if (data.price) {
          dishPrice.textContent = data.price;
          dishPrice.classList.remove('is-hidden');
        } else {
          dishPrice.textContent = '';
          dishPrice.classList.add('is-hidden');
        }
      }

      if (dishCount) dishCount.textContent = padNum(index + 1) + ' / ' + padNum(totalDishes);

      dishThumbs.forEach(function (t, i) {
        var isActive = i === index;
        t.classList.toggle('is-active', isActive);
        t.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });

      if (!skipScroll) {
        var activeThumb = dishThumbs[index];
        if (activeThumb && activeThumb.scrollIntoView) {
          activeThumb.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            inline: 'center',
            block: 'nearest'
          });
        }
      }
    }

    function goToDish(newIndex) {
      newIndex = ((newIndex % totalDishes) + totalDishes) % totalDishes;
      if (newIndex === currentDishIndex) return;

      if (hasGSAP && !prefersReducedMotion) {
        var targets = [dishImage, dishName, dishDescription, dishPrice]
          .concat(Array.prototype.slice.call(dishSpices))
          .filter(Boolean);

        gsap.to(targets, {
          opacity: 0,
          y: 8,
          duration: 0.22,
          ease: 'power2.in',
          onComplete: function () {
            applyDishContent(newIndex);
            gsap.fromTo(targets,
              { opacity: 0, y: 8 },
              { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }
            );
          }
        });
      } else {
        applyDishContent(newIndex);
      }

      currentDishIndex = newIndex;
    }

    if (dishPrevBtn) dishPrevBtn.addEventListener('click', function () { goToDish(currentDishIndex - 1); });
    if (dishNextBtn) dishNextBtn.addEventListener('click', function () { goToDish(currentDishIndex + 1); });

    dishThumbs.forEach(function (thumb, index) {
      thumb.addEventListener('click', function () { goToDish(index); });
    });

    if (thumbList) {
      thumbList.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); goToDish(currentDishIndex + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); goToDish(currentDishIndex - 1); }
      });
    }

    if (thumbScrollPrev) {
      thumbScrollPrev.addEventListener('click', function () {
        thumbList.scrollBy({ left: -160, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }
    if (thumbScrollNext) {
      thumbScrollNext.addEventListener('click', function () {
        thumbList.scrollBy({ left: 160, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }

    // Ensure count label + hidden states are correct on load,
    // even before any interaction (in case markup drifts from data-*).
    applyDishContent(currentDishIndex, { skipScroll: true });
  }
  });

  /* -----------------------------------------------------
     7. The Unan Experience — Swiper card slider
        Navigation is driven by the external prev/next buttons
        that sit in the left text column (per the mockup),
        wired in via navigation.prevEl / nextEl.
  ----------------------------------------------------- */
  safeInit('Experience card slider', function () {
  var experienceSwiperEl = document.querySelector('.experience-swiper');

  if (experienceSwiperEl && typeof Swiper !== 'undefined') {
    new Swiper(experienceSwiperEl, {
      loop: true,
      grabCursor: true,
      watchOverflow: true,
      speed: 700,
      spaceBetween: 20,
      slidesPerView: 1,
      keyboard: { enabled: true, onlyInViewport: true },
      navigation: {
        prevEl: '#expPrev',
        nextEl: '#expNext'
      },
      breakpoints: {
        560: { slidesPerView: 1.4, spaceBetween: 22 },
        860: { slidesPerView: 2, spaceBetween: 24 },
        1180: { slidesPerView: 2.2, spaceBetween: 28 },
        1440: { slidesPerView: 2.6, spaceBetween: 32 }
      }
    });
  }
  });

  /* -----------------------------------------------------
     8. Google Reviews — data-driven review slider
        Content lives in `reviewsData` (single source of truth),
        never in the HTML. Swapping this array for a fetch() call
        against a live Google Reviews API later requires no
        markup changes — just replace how `reviewsData` is filled.
  ----------------------------------------------------- */
  safeInit('Google reviews slider', function () {
  var reviewsSection = document.querySelector('.reviews');

  if (reviewsSection) {
    var reviewsData = [
      {
        name: 'Sourav Das',
        date: '3 days ago',
        rating: 5,
        text: 'Amazing food and great ambience. The staff is very polite and the atmosphere is perfect for family dining.'
      },
      {
        name: 'Puja Chatterjee',
        date: '1 week ago',
        rating: 5,
        text: "One of the best Bengali restaurants I've visited in a long time. The flavours are authentic and the service is top-notch."
      },
      {
        name: 'Anirban Roy',
        date: '2 weeks ago',
        rating: 5,
        text: 'Every dish we tried was delicious. Beautiful interior and a must-visit place in town.'
      }
    ];

    var avatarPalette = ['#7E1F2C', '#CE9F4F', '#4A6B3A', '#8A4D21', '#5A1420'];

    function escapeHtml(str) {
      var div = document.createElement('div');
      div.textContent = str == null ? '' : String(str);
      return div.innerHTML;
    }

    function getInitials(name) {
      return name
        .split(' ')
        .filter(Boolean)
        .map(function (part) { return part[0]; })
        .join('')
        .slice(0, 2)
        .toUpperCase();
    }

    // Placeholder avatar: an inline SVG data URI (initials on a brand-colour
    // circle). No extra image files needed — swap `review.avatarUrl` for a
    // real photo URL later and this falls away automatically.
    function avatarDataUri(name, colorHex) {
      var initials = getInitials(name);
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="88" height="88">' +
        '<rect width="88" height="88" rx="44" fill="' + colorHex + '"/>' +
        '<text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" ' +
        'font-family="Georgia, serif" font-size="30" fill="#F7F3EB" font-weight="600">' +
        escapeHtml(initials) + '</text></svg>';
      return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
    }

    function starsMarkup(rating) {
      var out = '';
      for (var i = 0; i < 5; i++) {
        var filled = i < rating;
        out += '<svg width="14" height="14" viewBox="0 0 24 24" ' +
          (filled ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.5"') +
          ' aria-hidden="true"><use href="#icon-star"></use></svg>';
      }
      return out;
    }

    function buildReviewCard(review, index) {
      var article = document.createElement('article');
      article.className = 'review-card';

      var avatarSrc = review.avatarUrl || avatarDataUri(review.name, avatarPalette[index % avatarPalette.length]);

      article.innerHTML =
        '<span class="review-card__quote" aria-hidden="true"><svg width="32" height="24" viewBox="0 0 32 24" fill="currentColor"><use href="#icon-quote"></use></svg></span>' +
        '<p class="review-card__text">' + escapeHtml(review.text) + '</p>' +
        '<div class="review-card__stars" role="img" aria-label="Rated ' + review.rating + ' out of 5 stars">' + starsMarkup(review.rating) + '</div>' +
        '<div class="review-card__footer">' +
          '<img class="review-card__avatar" src="' + avatarSrc + '" alt="" width="44" height="44" loading="lazy">' +
          '<span class="review-card__meta">' +
            '<span class="review-card__name">' + escapeHtml(review.name) + '</span>' +
            '<span class="review-card__date">' + escapeHtml(review.date) + '</span>' +
          '</span>' +
          '<span class="review-card__google" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 48 48"><use href="#icon-google-g"></use></svg></span>' +
        '</div>';

      return article;
    }

    var reviewsWrapper = document.getElementById('reviewsWrapper');

    if (reviewsWrapper) {
      reviewsData.forEach(function (review, index) {
        var slide = document.createElement('div');
        slide.className = 'swiper-slide';
        slide.appendChild(buildReviewCard(review, index));
        reviewsWrapper.appendChild(slide);
      });

      // Init Swiper only after the data-driven slides exist in the DOM.
      if (typeof Swiper !== 'undefined') {
        new Swiper('.reviews-swiper', {
          loop: true,
          autoHeight: true,
          grabCursor: true,
          watchOverflow: true,
          speed: prefersReducedMotion ? 0 : 700,
          spaceBetween: 24,
          slidesPerView: 1,
          keyboard: { enabled: true, onlyInViewport: true },
          navigation: { nextEl: '#reviewsNext' },
          breakpoints: {
            700: { slidesPerView: 2, spaceBetween: 24 },
            1100: { slidesPerView: 3, spaceBetween: 28 }
          }
        });
      }

      // Staggered entrance for the review cards, separate from the
      // generic [data-reveal] pass above since these nodes didn't
      // exist yet when that pass ran.
      if (hasGSAP && !prefersReducedMotion && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
        gsap.from(reviewsWrapper.querySelectorAll('.review-card'), {
          opacity: 0,
          y: 32,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.reviews-swiper',
            start: 'top 85%',
            toggleActions: 'play none none reverse'
          }
        });
      }
    }
  }
  });

  /* -----------------------------------------------------
     9. Gallery — data-driven grid, filters, view more, lightbox
        All photography lives in `galleryImages` below (single
        source of truth). The grid, filter buttons and footer's
        mini Instagram strip are all generated from this array —
        never hand-write gallery <div> cards in the HTML.
  ----------------------------------------------------- */
  safeInit('Gallery, filters and lightbox', function () {
  var gallerySection = document.querySelector('.gallery');

  if (gallerySection) {

    /* ==========================
       UNAN GALLERY IMAGES
       Add new gallery images here
    ========================== */
    var galleryImages = [
      { image: 'assets/images/gallery/gallery-01.webp', category: 'food', alt: 'Kolkata Mutton Biryani at UNAN' },
      { image: 'assets/images/gallery/gallery-02.webp', category: 'food', alt: 'Bengali style momo at UNAN' },
      { image: 'assets/images/gallery/gallery-03.webp', category: 'interiors', alt: 'Restaurant interior at UNAN' },
      { image: 'assets/images/gallery/gallery-04.webp', category: 'interiors', alt: 'Private dining space at UNAN' },
      { image: 'assets/images/gallery/gallery-05.webp', category: 'food', alt: 'Chicken chaap close-up at UNAN' },
      { image: 'assets/images/gallery/gallery-06.webp', category: 'interiors', alt: 'Premium table setup at UNAN' },
      { image: 'assets/images/gallery/gallery-07.webp', category: 'food', alt: 'Prawn malai curry at UNAN' },
      { image: 'assets/images/gallery/gallery-08.webp', category: 'moments', alt: 'Cherry blossom dining corner at UNAN' },
      { image: 'assets/images/gallery/gallery-09.webp', category: 'moments', alt: 'The entrance at UNAN' }
      // Add more entries here — gallery-10.webp, gallery-11.webp, etc.
      // category must be one of: food, interiors, moments
    ];

    var galleryGrid = document.getElementById('galleryGrid');
    var galleryViewMoreBtn = document.getElementById('galleryViewMoreBtn');
    var galleryFilterBtns = gallerySection.querySelectorAll('.gallery__filter');

    var GALLERY_INITIAL_COUNT = 6;
    var GALLERY_INCREMENT = 6;
    var galleryCurrentFilter = 'all';
    var galleryVisibleCount = GALLERY_INITIAL_COUNT;
    var galleryFilteredItems = galleryImages.slice();

    // Shared card builder reused by the footer's mini Instagram grid.
    // (Kept name/shape unchanged so Section 08's existing code keeps working.)
    function buildInstagramItem(item, className) {
      var link = document.createElement('a');
      link.className = className || 'instagram-item';
      link.href = item.instagram_url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', 'View ' + item.title + ' on Instagram');

      link.innerHTML =
        '<img class="instagram-item__img" src="' + item.image + '" alt="' + item.title + '" ' +
        'width="300" height="300" loading="lazy" decoding="async">' +
        '<span class="instagram-item__overlay" aria-hidden="true">' +
          '<svg viewBox="0 0 24 24"><use href="#icon-instagram"></use></svg>' +
          '<span class="instagram-item__label">View on Instagram</span>' +
        '</span>';

      return link;
    }

    function buildGalleryItem(item, indexInFiltered) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gallery-item';
      btn.setAttribute('data-index', String(indexInFiltered));
      btn.setAttribute('data-category', item.category);
      btn.setAttribute('aria-label', 'Open larger view: ' + item.alt);

      btn.innerHTML =
        '<img class="gallery-item__img" src="' + item.image + '" alt="' + item.alt + '" ' +
        'width="600" height="600" loading="lazy" decoding="async">' +
        '<span class="gallery-item__overlay" aria-hidden="true"></span>' +
        '<span class="gallery-item__category" aria-hidden="true">' + item.category + '</span>';

      btn.addEventListener('click', function () {
        openLightbox(galleryFilteredItems, indexInFiltered, btn);
      });

      return btn;
    }

    function renderGalleryGrid(isInitialRender) {
      if (!galleryGrid) return;

      galleryFilteredItems = galleryCurrentFilter === 'all'
        ? galleryImages.slice()
        : galleryImages.filter(function (item) { return item.category === galleryCurrentFilter; });

      galleryGrid.innerHTML = '';

      galleryFilteredItems.slice(0, galleryVisibleCount).forEach(function (item, i) {
        galleryGrid.appendChild(buildGalleryItem(item, i));
      });

      if (galleryViewMoreBtn) {
        if (galleryVisibleCount >= galleryFilteredItems.length) {
          galleryViewMoreBtn.classList.add('is-hidden');
        } else {
          galleryViewMoreBtn.classList.remove('is-hidden');
        }
      }

      if (hasGSAP && !prefersReducedMotion) {
        var tiles = galleryGrid.querySelectorAll('.gallery-item');
        if (isInitialRender && typeof ScrollTrigger !== 'undefined') {
          // First paint: reveal on scroll into view, like the rest of the site.
          gsap.registerPlugin(ScrollTrigger);
          gsap.from(tiles, {
            opacity: 0, y: 28, scale: 0.96, duration: 0.7, stagger: 0.07, ease: 'power3.out',
            scrollTrigger: { trigger: galleryGrid, start: 'top 85%', toggleActions: 'play none none reverse' }
          });
        } else {
          // Filter switch / "View Gallery" click: content is already in
          // view, so animate in immediately without a new ScrollTrigger.
          gsap.from(tiles, { opacity: 0, y: 18, scale: 0.97, duration: 0.5, stagger: 0.05, ease: 'power3.out' });
        }
      }
    }

    renderGalleryGrid(true);

    galleryFilterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-filter');
        if (filter === galleryCurrentFilter) return;

        galleryCurrentFilter = filter;
        galleryVisibleCount = GALLERY_INITIAL_COUNT;

        galleryFilterBtns.forEach(function (b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');

        renderGalleryGrid(false);
      });
    });

    if (galleryViewMoreBtn) {
      galleryViewMoreBtn.addEventListener('click', function () {
        galleryVisibleCount += GALLERY_INCREMENT;
        renderGalleryGrid(false);
      });
    }

    /* ---------- Lightbox ---------- */
    var lightboxOverlay = document.getElementById('lightboxOverlay');
    var lightboxEl = document.getElementById('lightbox');
    var lightboxImage = document.getElementById('lightboxImage');
    var lightboxClose = document.getElementById('lightboxClose');
    var lightboxPrev = document.getElementById('lightboxPrev');
    var lightboxNext = document.getElementById('lightboxNext');
    var lightboxCounter = document.getElementById('lightboxCounter');

    var lightboxItems = [];
    var lightboxIndex = 0;
    var lightboxTriggerEl = null;

    function padNum(n) { return n < 10 ? '0' + n : String(n); }

    function updateLightboxImage() {
      var item = lightboxItems[lightboxIndex];
      if (!item || !lightboxImage) return;
      lightboxImage.src = item.image;
      lightboxImage.alt = item.alt;
      if (lightboxCounter) {
        lightboxCounter.textContent = padNum(lightboxIndex + 1) + ' / ' + padNum(lightboxItems.length);
      }
    }

    function handleLightboxKeydown(e) {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowRight') showNextLightboxImage();
      else if (e.key === 'ArrowLeft') showPrevLightboxImage();
    }

    function openLightbox(items, index, triggerEl) {
      if (!lightboxOverlay || !lightboxEl) return;
      lightboxItems = items;
      lightboxIndex = index;
      lightboxTriggerEl = triggerEl || null;
      updateLightboxImage();

      lightboxOverlay.hidden = false;
      lightboxEl.hidden = false;
      requestAnimationFrame(function () {
        lightboxOverlay.classList.add('is-open');
        lightboxEl.classList.add('is-open');
      });
      document.body.style.overflow = 'hidden';
      if (lightboxClose) lightboxClose.focus();
      document.addEventListener('keydown', handleLightboxKeydown);
    }

    function closeLightbox() {
      if (!lightboxOverlay || !lightboxEl) return;
      lightboxOverlay.classList.remove('is-open');
      lightboxEl.classList.remove('is-open');
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleLightboxKeydown);

      window.setTimeout(function () {
        lightboxOverlay.hidden = true;
        lightboxEl.hidden = true;
      }, prefersReducedMotion ? 0 : 260);

      if (lightboxTriggerEl && typeof lightboxTriggerEl.focus === 'function') {
        lightboxTriggerEl.focus();
      }
    }

    function showNextLightboxImage() {
      if (!lightboxItems.length) return;
      lightboxIndex = (lightboxIndex + 1) % lightboxItems.length;
      updateLightboxImage();
    }

    function showPrevLightboxImage() {
      if (!lightboxItems.length) return;
      lightboxIndex = (lightboxIndex - 1 + lightboxItems.length) % lightboxItems.length;
      updateLightboxImage();
    }

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxOverlay) lightboxOverlay.addEventListener('click', closeLightbox);
    if (lightboxNext) lightboxNext.addEventListener('click', showNextLightboxImage);
    if (lightboxPrev) lightboxPrev.addEventListener('click', showPrevLightboxImage);

    // Basic mobile swipe support inside the lightbox stage.
    if (lightboxEl) {
      var lbTouchStartX = 0;
      lightboxEl.addEventListener('touchstart', function (e) {
        lbTouchStartX = e.changedTouches[0].clientX;
      }, { passive: true });
      lightboxEl.addEventListener('touchend', function (e) {
        var dx = e.changedTouches[0].clientX - lbTouchStartX;
        if (Math.abs(dx) > 40) {
          if (dx < 0) showNextLightboxImage(); else showPrevLightboxImage();
        }
      }, { passive: true });
    }

    // Exposed so the footer's mini Instagram grid (Section 08) can reuse
    // the exact same photography and card builder instead of duplicating
    // them. Reshaped to the {image, title, instagram_url} form that
    // buildInstagramItem() expects.
    window.UnanGallery = {
      images: galleryImages.map(function (item) {
        return {
          image: item.image,
          title: item.alt,
          instagram_url: 'https://www.instagram.com/unan.restaurant/'
        };
      }),
      buildItem: buildInstagramItem
    };
  }
  });

  /* -----------------------------------------------------
     10. Watch Our Story button — placeholder interaction
  ----------------------------------------------------- */
  safeInit('Watch Our Story button', function () {
  var watchStoryBtn = document.getElementById('watchStoryBtn');
  if (watchStoryBtn) {
    watchStoryBtn.addEventListener('click', function () {
      watchStoryBtn.dispatchEvent(new CustomEvent('unan:watchStory', { bubbles: true }));
    });
  }
  });

  /* -----------------------------------------------------
     11. Footer — dynamic year + 8-image Instagram grid
         Reuses the exact same data source and card builder
         as Section 07 (window.UnanGallery) rather than a
         second copy of the same content.
  ----------------------------------------------------- */
  safeInit('Footer year + Instagram grid', function () {
  var footerYearEl = document.getElementById('footerYear');
  if (footerYearEl) footerYearEl.textContent = String(new Date().getFullYear());

  var footerInstagramGrid = document.getElementById('footerInstagramGrid');
  if (footerInstagramGrid && window.UnanGallery) {
    window.UnanGallery.images.slice(0, 8).forEach(function (item) {
      footerInstagramGrid.appendChild(window.UnanGallery.buildItem(item));
    });

    if (hasGSAP && !prefersReducedMotion && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      gsap.from(footerInstagramGrid.querySelectorAll('.instagram-item'), {
        opacity: 0,
        y: 20,
        duration: 0.6,
        stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: footerInstagramGrid,
          start: 'top 90%',
          toggleActions: 'play none none reverse'
        }
      });
    }
  }
  });

  /* -----------------------------------------------------
     12. Back to top
  ----------------------------------------------------- */
  safeInit('Back to top button', function () {
  var scrollTopBtn = document.getElementById('scrollTopBtn');
  if (scrollTopBtn) {
    var updateScrollTopVisibility = function () {
      if (window.scrollY > 600) {
        scrollTopBtn.classList.add('is-visible');
      } else {
        scrollTopBtn.classList.remove('is-visible');
      }
    };
    updateScrollTopVisibility();
    window.addEventListener('scroll', updateScrollTopVisibility, { passive: true });

    scrollTopBtn.addEventListener('click', function () {
      var target = document.getElementById('home') || document.body;
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    });
  }
  });

  /* -----------------------------------------------------
     13. Reservation modal
          Wired to every `href="#reserve"` link site-wide (nav,
          hero, floating quick-actions, this banner's own button)
          via delegation, plus [data-modal-trigger="reservation"].
          Form submits to Web3Forms via fetch() (see handler below).
  ----------------------------------------------------- */
  safeInit('Reservation modal', function () {
  var reservationOverlay = document.getElementById('reservationOverlay');
  var reservationModal = document.getElementById('reservationModal');
  var reservationModalClose = document.getElementById('reservationModalClose');
  var reservationForm = document.getElementById('reservationForm');
  var reservationFormNote = document.getElementById('reservationFormNote');
  var lastFocusedBeforeModal = null;

  function handleModalKeydown(e) {
    if (e.key === 'Escape') {
      closeReservationModal();
      return;
    }
    if (e.key === 'Tab' && reservationModal) {
      var focusable = reservationModal.querySelectorAll('input, textarea, button, a[href]');
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  function openReservationModal(triggerEl) {
    if (!reservationModal || !reservationOverlay) return;
    lastFocusedBeforeModal = triggerEl || document.activeElement;

    reservationOverlay.hidden = false;
    reservationModal.hidden = false;
    // Let the browser apply hidden -> block before transitioning in.
    window.requestAnimationFrame(function () {
      reservationOverlay.classList.add('is-open');
      reservationModal.classList.add('is-open');
    });

    document.body.classList.add('no-scroll');
    var firstField = reservationModal.querySelector('input, textarea');
    if (firstField) firstField.focus();
    document.addEventListener('keydown', handleModalKeydown);
  }

  function closeReservationModal() {
    if (!reservationModal || !reservationOverlay) return;

    reservationOverlay.classList.remove('is-open');
    reservationModal.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    document.removeEventListener('keydown', handleModalKeydown);

    window.setTimeout(function () {
      reservationOverlay.hidden = true;
      reservationModal.hidden = true;
    }, 500);

    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      lastFocusedBeforeModal.focus();
    }
  }

  document.addEventListener('click', function (e) {
    var trigger = e.target.closest && e.target.closest('a[href="#reserve"], [data-modal-trigger="reservation"]');
    if (trigger) {
      e.preventDefault();
      openReservationModal(trigger);
    }
  });

  if (reservationOverlay) reservationOverlay.addEventListener('click', closeReservationModal);
  if (reservationModalClose) reservationModalClose.addEventListener('click', closeReservationModal);

  if (reservationForm && reservationFormNote) {
    var reservationSubmitBtn = reservationForm.querySelector('.reservation-form__submit');
    var reservationNoteDefaultHTML = reservationFormNote.innerHTML;

    reservationForm.addEventListener('submit', function (e) {
      // Native HTML5 required-field validation runs before this fires.
      e.preventDefault();

      if (reservationSubmitBtn) reservationSubmitBtn.disabled = true;
      reservationFormNote.hidden = true;

      fetch(reservationForm.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(reservationForm)
      })
        .then(function (response) { return response.json(); })
        .then(function (result) {
          if (result.success) {
            reservationFormNote.innerHTML = reservationNoteDefaultHTML;
            reservationFormNote.hidden = false;
            reservationForm.reset();
          } else {
            throw new Error(result.message || 'Submission failed');
          }
        })
        .catch(function () {
          reservationFormNote.innerHTML = 'Sorry, something went wrong sending your request. Please try again, or call us directly at <a href="tel:+919883697907">+91 98836 97907</a>.';
          reservationFormNote.hidden = false;
        })
        .finally(function () {
          if (reservationSubmitBtn) reservationSubmitBtn.disabled = false;
        });
    });
  }
  });

})();
