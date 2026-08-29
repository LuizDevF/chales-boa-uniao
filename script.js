(function(){
  "use strict";

  /* ---------- NAV: scroll state ---------- */
  var nav = document.getElementById('nav');
  function onScroll(){
    if(window.scrollY > 40){ nav.classList.add('is-scrolled'); }
    else{ nav.classList.remove('is-scrolled'); }
  }
  window.addEventListener('scroll', onScroll, { passive:true });
  onScroll();

  /* ---------- NAV: mobile drawer ---------- */
  var burger = document.getElementById('navBurger');
  var drawer = document.getElementById('navDrawer');
  var scrim = document.getElementById('navScrim');

  function closeDrawer(){
    burger.classList.remove('is-open');
    drawer.classList.remove('is-open');
    scrim.classList.remove('is-open');
    document.body.style.overflow = '';
  }
  function toggleDrawer(){
    var open = drawer.classList.toggle('is-open');
    burger.classList.toggle('is-open', open);
    scrim.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', toggleDrawer);
  scrim.addEventListener('click', closeDrawer);
  drawer.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', closeDrawer);
  });

  /* ---------- HERO: entrance ---------- */
  var hero = document.querySelector('.hero');
  window.requestAnimationFrame(function(){
    setTimeout(function(){ hero.classList.add('is-loaded'); }, 80);
  });

  /* ---------- SCROLL REVEAL (inclui os cards da galeria, com stagger) ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  var popEls = document.querySelectorAll('.card-pop');
  popEls.forEach(function(el, i){
    el.style.transitionDelay = (i % 6) * 90 + 'ms';
  });
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold:0.14, rootMargin:'0px 0px -40px 0px' });
    revealEls.forEach(function(el){ io.observe(el); });
    popEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add('is-visible'); });
    popEls.forEach(function(el){ el.classList.add('is-visible'); });
  }

  /* ---------- GALLERY: accordion gallery (hover/click/teclado expande) ---------- */
  var agGallery = document.getElementById('agGallery');
  var agPanels = agGallery ? Array.prototype.slice.call(agGallery.querySelectorAll('.ag-panel')) : [];
  var agActive = agPanels.findIndex(function(p){ return p.classList.contains('ag-panel--active'); });
  if(agActive < 0) agActive = 0;

  function agSetActive(index){
    if(index === agActive) return;
    agActive = index;
    agPanels.forEach(function(panel, i){
      panel.classList.toggle('ag-panel--active', i === agActive);
      panel.setAttribute('aria-current', i === agActive ? 'true' : 'false');
    });
  }

  agPanels.forEach(function(panel, index){
    panel.addEventListener('mouseenter', function(){ agSetActive(index); });
    panel.addEventListener('focus', function(){ agSetActive(index); });
    panel.addEventListener('click', function(){
      if(index !== agActive){ agSetActive(index); }
      else { openLightboxFrom(panel); }
    });
    panel.addEventListener('keydown', function(event){
      if(event.key === 'ArrowRight' || event.key === 'ArrowDown'){
        event.preventDefault();
        var next = (index + 1) % agPanels.length;
        agSetActive(next);
        agPanels[next].focus();
      } else if(event.key === 'ArrowLeft' || event.key === 'ArrowUp'){
        event.preventDefault();
        var prev = (index - 1 + agPanels.length) % agPanels.length;
        agSetActive(prev);
        agPanels[prev].focus();
      } else if(event.key === 'Enter' || event.key === ' '){
        event.preventDefault();
        if(index !== agActive){ agSetActive(index); } else { openLightboxFrom(panel); }
      }
    });
  });

  /* ---------- LIGHTBOX (fotos da galeria) ---------- */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var closeBtn = document.getElementById('lightboxClose');
  var prevBtn = document.getElementById('lightboxPrev');
  var nextBtn = document.getElementById('lightboxNext');
  var currentIndex = 0;

  function openLightboxFrom(panel){
    var index = agPanels.indexOf(panel);
    if(index < 0) return;
    openLightbox(index);
  }
  function openLightbox(index){
    currentIndex = index;
    var el = agPanels[currentIndex];
    lightboxImg.src = el.getAttribute('data-full');
    lightboxImg.alt = el.getAttribute('aria-label') || '';
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox(){
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  }
  function showRelative(delta){
    currentIndex = (currentIndex + delta + agPanels.length) % agPanels.length;
    var el = agPanels[currentIndex];
    lightboxImg.src = el.getAttribute('data-full');
    lightboxImg.alt = el.getAttribute('aria-label') || '';
  }

  if(lightbox){
    closeBtn.addEventListener('click', closeLightbox);
    nextBtn.addEventListener('click', function(){ showRelative(1); });
    prevBtn.addEventListener('click', function(){ showRelative(-1); });
    lightbox.addEventListener('click', function(e){
      if(e.target === lightbox){ closeLightbox(); }
    });
    document.addEventListener('keydown', function(e){
      if(!lightbox.classList.contains('is-open')) return;
      if(e.key === 'Escape'){ closeLightbox(); }
      if(e.key === 'ArrowRight'){ showRelative(1); }
      if(e.key === 'ArrowLeft'){ showRelative(-1); }
    });
  }

  /* ---------- CTA: background video — play as soon as it's ready ---------- */
  var ctaVideo = document.querySelector('.cta-video');
  if(ctaVideo){
    var showVideo = function(){ ctaVideo.classList.add('is-ready'); };
    ctaVideo.addEventListener('loadeddata', showVideo);
    ctaVideo.addEventListener('playing', showVideo);
    var tryPlay = function(){
      var p = ctaVideo.play();
      if(p && typeof p.catch === 'function'){
        p.then(showVideo).catch(function(){ /* autoplay bloqueado — o poster permanece visível */ });
      }
    };
    if(ctaVideo.readyState >= 2){ showVideo(); }
    tryPlay();
    setTimeout(showVideo, 1200); /* garante exibição mesmo se o evento de carregamento não disparar */
  }

  /* ---------- HERO: subtle parallax (desktop only, respects reduced motion) ---------- */
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var heroImg = document.querySelector('.hero-media img');
  if(!prefersReduced && window.innerWidth > 860 && heroImg){
    setTimeout(function(){
      window.addEventListener('scroll', function(){
        var y = window.scrollY;
        if(y < window.innerHeight){
          heroImg.style.transform = 'translateY(' + (y * 0.12) + 'px) scale(1.03)';
        }
      }, { passive:true });
    }, 1900);
  }

})();
