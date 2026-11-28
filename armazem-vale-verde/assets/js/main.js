/* ==========================================================================
   Armazém Vale Verde — movimento e interface
   Bibliotecas (carregadas antes, em arquivos próprios): GSAP 3 +
   ScrollTrigger (licença padrão sem custo da GSAP) e Lenis (MIT).

   Ordem deste arquivo:
   1. utilidades            5. palco do início (hero + produção + farinha)
   2. interface sem motion  6. detalhes (mil-folhas em camadas)
   3. farinha (canvas)      7. cinema (quentinho + cada pedaço)
   4. arranque do motion    8. produtos, diferenciais, entradas
   ========================================================================== */
(function () {
  'use strict';

  /* --------------------------------------------------------- 1. utilidades */
  var html = document.documentElement;
  var MOTION = html.classList.contains('motion');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lenis = null;

  /* ------------------------------------------- 2. interface (sempre ativa) */
  var header = $('.header');
  var burger = $('.burger');
  var waFloat = $('.wa-float');
  var stage = $('.stage');

  // menu do celular
  function setMenu(open) {
    header.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = open ? 'hidden' : '';
    if (lenis) { open ? lenis.stop() : lenis.start(); }
    if (open) { var first = $('#menu a'); if (first) first.focus(); }
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && header.classList.contains('menu-open')) { setMenu(false); burger.focus(); }
  });

  // âncoras: rolagem suave (Lenis quando há) e foco no destino
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    var target = id === '#inicio' ? document.body : $(id);
    if (!target) return;
    e.preventDefault();
    if (header.classList.contains('menu-open')) setMenu(false);
    var top = id === '#inicio' ? 0 : target.getBoundingClientRect().top + window.scrollY;
    if (lenis) lenis.scrollTo(top, { duration: 1.4 });
    else window.scrollTo({ top: top, behavior: MOTION ? 'smooth' : 'auto' });
    var focusEl = id === '#inicio' ? $('#hero-title') : target;
    focusEl.setAttribute('tabindex', '-1');
    focusEl.focus({ preventScroll: true });
    history.replaceState(null, '', id);
  });

  // cor do cabeçalho e do botão flutuante conforme o fundo embaixo deles
  var themed = $$('[data-header]');
  var hideFloatOn = $$('#localizacao, #contato, .footer');
  function themeAt(y) {
    var theme = 'light';
    for (var i = 0; i < themed.length; i++) {
      var r = themed[i].getBoundingClientRect();
      if (r.top <= y && r.bottom > y) theme = themed[i].getAttribute('data-header');
    }
    return theme;
  }
  var ticking = false;
  var lastScrollAt = 0;
  function onScroll() {
    lastScrollAt = Date.now();
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      header.setAttribute('data-theme', themeAt(30));
      header.classList.toggle('is-solid', window.scrollY > 40 && !inPinnedStage());
      var vh = window.innerHeight;
      var show = window.scrollY > vh * 0.9;
      for (var i = 0; i < hideFloatOn.length; i++) {
        var r = hideFloatOn[i].getBoundingClientRect();
        if (r.top < vh * 0.92 && r.bottom > 0) show = false;
      }
      waFloat.classList.toggle('is-on', show);
      waFloat.classList.toggle('on-dark', themeAt(vh - 40) === 'dark');
    });
  }
  // dentro do palco fixo o fundo é a própria cena: cabeçalho sem faixa
  function inPinnedStage() {
    if (!MOTION) return false;
    var r = stage.getBoundingClientRect();
    return r.top <= 0 && r.bottom > window.innerHeight * 0.5;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // vídeos: só carregam perto da tela, só tocam visíveis e com movimento
  var videos = $$('.lazy-video');
  if ('IntersectionObserver' in window) {
    var loader = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var v = en.target;
        loader.unobserve(v);
        if (!MOTION) return; // sem movimento: fica o pôster, que é o primeiro quadro
        $$('source[data-src]', v).forEach(function (s) { s.src = s.getAttribute('data-src'); });
        v.load();
        player.observe(v);
      });
    }, { rootMargin: '600px 0px' });
    var player = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting && !document.hidden) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.15 });
    videos.forEach(function (v) { loader.observe(v); });
  }

  // alternativa manual para quem quer menos movimento
  var toggle = $('.motion-toggle');
  toggle.setAttribute('aria-pressed', String(!MOTION));
  toggle.textContent = MOTION ? 'Reduzir animações' : 'Ativar animações';
  toggle.addEventListener('click', function () {
    try { localStorage.setItem('avv-motion', MOTION ? 'off' : 'on'); } catch (e) {}
    location.reload();
  });

  // faixa de produtos: arrastar com o mouse quando ela rola nativamente
  var viewport = $('.menu__viewport');
  (function dragScroll() {
    var down = false, startX = 0, startLeft = 0, moved = false;
    viewport.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || viewport.scrollWidth <= viewport.clientWidth) return;
      if (getComputedStyle(viewport).overflowX === 'visible') return;
      down = true; moved = false; startX = e.clientX; startLeft = viewport.scrollLeft;
      viewport.style.scrollSnapType = 'none';
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      viewport.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false; viewport.style.scrollSnapType = '';
    });
    viewport.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
  })();

  if (!MOTION || !window.gsap || !window.ScrollTrigger) {
    // sem GSAP ou com movimento reduzido: o layout estático já está completo
    html.classList.remove('motion');
    html.classList.add('reduce');
    return;
  }

  /* ------------------------------------------------- 3. farinha (canvas) */
  function Flour(canvas) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    this.parts = [];
    this.intensity = 0;
    this.boost = 0;
    this.acc = 0;
    this.dust = 0;
    this.t = 0;
    this.sx = 0; this.top = 0; this.bottom = 0; this.half = 60;
    this.sprite = (function () {
      var s = document.createElement('canvas');
      s.width = s.height = 64;
      var g = s.getContext('2d');
      var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,252,245,1)');
      gr.addColorStop(0.3, 'rgba(250,245,232,0.8)');
      gr.addColorStop(1, 'rgba(245,240,229,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      return s;
    })();
    this.resize();
  }
  Flour.prototype.resize = function () {
    var small = window.innerWidth < 760;
    var dpr = Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.5);
    this.w = this.c.clientWidth; this.h = this.c.clientHeight;
    this.c.width = Math.round(this.w * dpr); this.c.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.max = small ? 220 : 420;
    this.rate = small ? 190 : 340; // grãos por segundo no fio principal
  };
  // a farinha cai sobre o arco: x do centro, topo e base da janela
  Flour.prototype.aim = function (rect) {
    this.sx = rect.left + rect.width / 2;
    this.top = rect.top + rect.width * 0.18;
    this.bottom = rect.bottom - 12;
    this.half = rect.width / 2;
  };
  function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; }
  Flour.prototype.spawn = function (dust) {
    if (this.parts.length >= this.max) return;
    if (dust) {
      this.parts.push({
        d: 1, x: Math.random() * this.w, y: -10 - Math.random() * 40,
        vx: gauss() * 8, vy: 14 + Math.random() * 22, r: 1.6 + Math.random() * 3.6,
        a: 0.1 + Math.random() * 0.22, sway: 6 + Math.random() * 14, f: 0.6 + Math.random(), ph: Math.random() * 6
      });
    } else {
      // fio estreito que abre um pouco ao cair, como farinha peneirada
      this.parts.push({
        d: 0, x: this.sx + gauss() * 10, y: -8 - Math.random() * 20,
        vx: gauss() * 22, vy: 60 + Math.random() * 120, r: 0.8 + Math.random() * 2.2,
        a: 0.45 + Math.random() * 0.5, sway: 3 + Math.random() * 8, f: 1 + Math.random() * 2, ph: Math.random() * 6,
        stop: this.bottom - Math.random() * this.half * 0.6
      });
    }
  };
  Flour.prototype.tick = function (dt) {
    dt = Math.min(dt, 0.05);
    this.t += dt;
    var ctx = this.ctx, p, i, a, fade, s;
    ctx.clearRect(0, 0, this.w, this.h);
    this.boost *= 0.9;
    this.acc += dt * this.rate * this.intensity;
    while (this.acc >= 1) { this.spawn(false); this.acc -= 1; }
    this.dust += dt * 16 * this.intensity;
    while (this.dust >= 1) { this.spawn(true); this.dust -= 1; }
    for (i = this.parts.length - 1; i >= 0; i--) {
      p = this.parts[i];
      if (p.d) {
        p.vy = Math.min(p.vy + 6 * dt, 46);
      } else {
        p.vy = Math.min(p.vy + 980 * dt, 1100);
      }
      p.x += (p.vx + Math.sin(this.t * p.f + p.ph) * p.sway) * dt;
      p.y += (p.vy + this.boost * (p.d ? 0.4 : 1)) * dt;
      if (p.d) {
        fade = 1;
        if (p.y > this.h + 20) { this.parts.splice(i, 1); continue; }
      } else {
        // some atrás da janela, perto do fundo dela
        if (p.y > p.stop) { this.parts.splice(i, 1); continue; }
        fade = clamp((p.stop - p.y) / 40, 0, 1) * clamp((p.y + 8) / 60, 0, 1);
      }
      a = p.a * fade;
      if (a < 0.01) continue;
      s = p.r * 2.4;
      ctx.globalAlpha = a;
      ctx.drawImage(this.sprite, p.x - s / 2, p.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
  };

  /* ------------------------------------------------ 4. arranque do motion */
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.defaults({ ease: 'none' });

  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && window.Lenis) {
    lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  // as linhas escondidas pelo CSS passam a ser controladas em yPercent
  function prepLines(sel) {
    var els = typeof sel === 'string' ? $$(sel) : Array.prototype.slice.call(sel);
    gsap.set(els, { y: 0, yPercent: 150 });
    return els;
  }
  // entrada por máscara, ao chegar na tela (seções sem palco fixo)
  function revealOnEnter(scope, opts) {
    var lines = $$('.line__in', scope);
    if (lines.length) gsap.set(lines, { yPercent: 150 });
    var extra = opts && opts.extra ? $$(opts.extra, scope) : [];
    if (extra.length) gsap.set(extra, { autoAlpha: 0, y: 24 });
    ScrollTrigger.create({
      trigger: scope, start: (opts && opts.start) || 'top 78%', once: true,
      onEnter: function () {
        if (lines.length) gsap.to(lines, { yPercent: 0, duration: 1.15, ease: 'expo.out', stagger: 0.09 });
        if (extra.length) gsap.to(extra, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.25 });
      }
    });
  }

  var mm = gsap.matchMedia();
  var flour = new Flour($('.flour'));
  var craft = $('.craft');
  craft.removeAttribute('data-header');
  themed = $$('[data-header]');

  function build() {
    mm.add({
      desk: '(min-width: 761px)',
      mob: '(max-width: 760px)',
      wide: '(min-width: 961px) and (hover: hover) and (pointer: fine)',
      values: '(min-width: 861px)'
    }, function (ctx) {
      var c = ctx.conditions;
      buildStage(c.mob);
      buildDetail(c.mob);
      buildCinema(c.mob);
      if (c.wide) buildMenuPinned(); else buildMenuNative();
      if (c.values) buildValuesPinned(); else buildValuesStacked();
      buildEntrances();
      return function () { flour.intensity = 0; flour.parts.length = 0; };
    });
  }

  /* -------------------------------------- 5. palco do início + farinha */
  function buildStage(mob) {
    var pin = $('.stage__pin');
    var arch = $('.hero__arch');
    var archImg = $('img', arch);
    var archWin = $('.arch__window', arch);
    var archLine = $('.hero__arch-line');
    var lines = prepLines('.hero__title .line__in');
    var meta = $$('.hero__meta > *');
    var cue = $('.scroll-cue');
    var front = $('.float--front');
    var items = $$('.craft__item');
    items.forEach(function (it) { prepLines(it.querySelectorAll('.line__in')); });

    // onde o arco para na cena verde
    var tx = function () { return mob ? 0.5 : 0.68; };
    var ty = function () { return mob ? 0.34 : 0.53; };
    var dx = function () { return window.innerWidth * tx() - (arch.offsetLeft + arch.offsetWidth / 2); };
    var dy = function () { return window.innerHeight * ty() - (arch.offsetTop + arch.offsetHeight / 2); };
    var circle = function (r) { return 'circle(' + r + '% at ' + (tx() * 100) + '% ' + (ty() * 100) + '%)'; };

    // abertura: a frase sobe pela máscara, o pão entra pelo arco
    var intro = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.15 });
    intro
      .fromTo(archWin, { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 0px 0px)' }, { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 0px 0px)', duration: 1.6, ease: 'power4.inOut' }, 0)
      .fromTo(archImg, { scale: 1.35, yPercent: 6 }, { scale: 1, yPercent: 0, duration: 2.2 }, 0.1)
      .to(lines, { yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.35)
      .fromTo(front, { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 1.4 }, 1.0)
      .fromTo(archLine, { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 0.45, scale: 1, duration: 1.6 }, 0.6)
      .fromTo(meta, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 1.05)
      .fromTo(cue, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 1.5);
    // flutuação lenta, fora de fase, dos dois doces (camada ambiente)
    gsap.to($('picture', front), { y: 9, rotation: 2, duration: 5.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.2 });

    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: stage, start: 'top top', pin: pin, scrub: 1, anticipatePin: 1,
        end: function () { return '+=' + window.innerHeight * (mob ? 2.2 : 2.6); },
        invalidateOnRefresh: true,
        onUpdate: function (self) {
          stage.setAttribute('data-header', self.progress > 0.2 ? 'dark' : 'light');
          var v = self.getVelocity();
          if (v > 0) flour.boost = Math.max(flour.boost, Math.min(v * 0.35, 700));
          if (intro.progress() < 1 && self.progress > 0.01) intro.progress(1);
        },
        onToggle: function (self) { self.isActive ? startFlour() : stopFlour(); }
      }
    });

    // 0 → 2.4: a cena do hero se transforma (não some): frase se abre,
    // doces saem em velocidades diferentes, o pão vai para o centro da nova cena
    tl.to(lines[0], { xPercent: -14, duration: 2.4 }, 0)
      .to(lines[1], { xPercent: 10, duration: 2.4 }, 0)
      .to(lines[2], { xPercent: -6, duration: 2.4 }, 0)
      .to('.hero__meta', { y: -60, autoAlpha: 0, duration: 1.1 }, 0)
      .to(cue, { autoAlpha: 0, duration: 0.4 }, 0)
      .to(front, { y: function () { return -window.innerHeight * 0.9; }, x: function () { return -window.innerWidth * 0.08; }, rotation: -12, duration: 2.4 }, 0)
      .to(archLine, { y: function () { return -window.innerHeight * 0.25; }, autoAlpha: 0, duration: 1.2 }, 0)
      .to(arch, { x: dx, y: dy, scale: mob ? 1.06 : 1.12, duration: 2.4, ease: 'power2.inOut' }, 0)
      .fromTo(archImg, { scale: 1, yPercent: 0 }, { scale: 1.12, duration: 2.4, immediateRender: false }, 0)
      // 1.3 → 3.2: o verde nasce do pão e cobre a tela
      .fromTo(craft, { clipPath: circle(0) }, { clipPath: circle(150), duration: 1.9, ease: 'power2.in' }, 1.3)
      .to(flour, { intensity: 1, duration: 1.2 }, 2.6);

    // 3.2 → 10: o pão fica; o texto troca três vezes
    var t0 = 3.3;
    items.forEach(function (it, i) {
      var ln = $$('.line__in', it);
      var note = $('.craft__note', it);
      var at = t0 + i * 2.3;
      tl.to(ln, { yPercent: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out' }, at)
        .fromTo(note, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5 }, at + 0.35);
      if (i < items.length - 1) {
        tl.to(ln, { yPercent: -150, duration: 0.6, stagger: 0.08, ease: 'power2.in' }, at + 1.7)
          .to(note, { autoAlpha: 0, y: -10, duration: 0.4 }, at + 1.7);
      }
    });
    tl.to(arch, { scale: mob ? 0.98 : 1.02, duration: 7, ease: 'sine.inOut' }, t0)
      .to(archImg, { scale: 1, yPercent: -4, duration: 7 }, t0)
      .to({}, { duration: 0.6 });

    // a farinha mira o arco a cada quadro
    var loop = function (time, delta) {
      flour.aim(arch.getBoundingClientRect());
      flour.tick(delta / 1000);
    };
    var on = false;
    function startFlour() { if (!on) { on = true; gsap.ticker.add(loop); } }
    function stopFlour() { if (on) { on = false; gsap.ticker.remove(loop); flour.ctx.clearRect(0, 0, flour.w, flour.h); flour.parts.length = 0; } }
    ScrollTrigger.addEventListener('refresh', function () { flour.resize(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopFlour();
      else if (tl.scrollTrigger && tl.scrollTrigger.isActive) startFlour();
    });
  }

  /* ------------------------------------ 6. detalhes: camadas do mil-folhas */
  function buildDetail(mob) {
    var sec = $('.detail');
    var pin = $('.detail__pin');
    var slices = $$('.stack__slice');
    var lines = $$('.detail__title .line__in');
    var notes = $$('.note');
    var cap = $('.stack__cap');
    var layers = $('.stack__layers');
    var spread = function () { return layers.offsetHeight * (mob ? 0.2 : 0.3); };
    var offX = [-0.14, 0.09, -0.05, 0.12, -0.08];
    var rot = [-3.5, 2.2, -1.4, 2.8, -2];
    var depth = [0.94, 1.05, 0.97, 1.06, 0.95]; // umas mais perto, outras mais longe

    gsap.set(lines, { y: 0, yPercent: 0 });
    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: sec, start: 'top top', pin: pin, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
        end: function () { return '+=' + window.innerHeight * (mob ? 1.3 : 1.6); }
      }
    });
    // as camadas chegam separadas (já na entrada da seção) e se encaixam
    slices.forEach(function (s, i) {
      tl.fromTo(s,
        { y: function () { return (i - 2) * spread(); }, x: function () { return offX[i] * layers.offsetWidth; }, rotation: rot[i], scale: depth[i] },
        { y: 0, x: 0, rotation: 0, scale: 1, duration: 5, ease: 'power3.inOut' }, i * 0.12);
    });
    tl.fromTo(lines[0], { xPercent: -120 }, { xPercent: 0, duration: 3, ease: 'power3.out' }, 0)
      .fromTo(lines[1], { xPercent: 120 }, { xPercent: 0, duration: 3, ease: 'power3.out' }, 0.5)
      .fromTo(lines[2], { xPercent: -120 }, { xPercent: 0, duration: 3, ease: 'power3.out' }, 1)
      // depois do encaixe: a foto inteira respira um pouco e as notas entram
      .fromTo(layers, { scale: 1 }, { scale: 1.03, duration: 1.2, ease: 'power2.out' }, 5.5)
      .fromTo(notes, { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: 0.8, stagger: 0.5 }, 5.7)
      .fromTo(cap, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 6.9)
      .to({}, { duration: 1.2 });

    // antes do pino, as fatias já se movem um pouco com a rolagem (profundidade)
    gsap.fromTo($('.stack'), { y: 80 }, {
      y: 0, scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: true }
    });
  }

  /* --------------------------------- 7. cinema: quentinho + cada pedaço */
  function buildCinema(mob) {
    var sec = $('.cinema');
    var pin = $('.cinema__pin');
    var portal = $('.portal');
    var frame = $('.portal__frame');
    var m = $$('.portal__media');
    var shade = $('.portal__shade');
    var warm = prepLines('.warm__title .line__in');
    var note = $('.warm__note');
    var piece = prepLines('.piece__title .line__in');
    var caps = $$('.piece__caps li');

    // a janela em arco, em pixels, para o clip-path poder abrir até a tela
    function archBox() {
      var W = window.innerWidth, H = window.innerHeight;
      var w = mob ? Math.min(W * 0.64, H * 0.32) : clamp(W * 0.3, 260, 500);
      var h = w * 1.3;
      var cx = mob ? W / 2 : W * 0.68;
      var cy = mob ? H * 0.5 : H * 0.55;
      return { W: W, H: H, w: w, h: h, cx: cx, cy: cy, l: cx - w / 2, t: cy - h / 2 };
    }
    function archClip() {
      var a = archBox();
      return 'inset(' + a.t + 'px ' + (a.W - a.l - a.w) + 'px ' + (a.H - a.t - a.h) + 'px ' + a.l + 'px round ' + (a.w / 2) + 'px ' + (a.w / 2) + 'px 0px 0px)';
    }
    // escala em que o vídeo, que cobre a tela, cobre só o arco: a xícara
    // aparece inteira e a imagem não é ampliada além do necessário
    function fitScale() {
      var a = archBox();
      var img = $('img', m[0]);
      var nw = img.naturalWidth || +img.getAttribute('width');
      var nh = img.naturalHeight || +img.getAttribute('height');
      var cover = Math.max(a.W / nw, a.H / nh);
      return clamp(Math.max(a.w / nw, a.h / nh) / cover * 1.15, 0.3, 1);
    }
    function origin() { var a = archBox(); return a.cx + 'px ' + a.cy + 'px'; }
    var full = 'inset(0px 0px 0px 0px round 0px 0px 0px 0px)';

    gsap.set(note, { autoAlpha: 0, y: 18 });
    ScrollTrigger.create({
      trigger: sec, start: 'top 55%',
      onEnter: function () {
        gsap.to(warm, { yPercent: 0, duration: 1.2, stagger: 0.14, ease: 'expo.out', overwrite: 'auto' });
        gsap.to(note, { autoAlpha: 1, y: 0, duration: 0.9, delay: 0.4, ease: 'power3.out', overwrite: 'auto' });
      },
      onLeaveBack: function () {
        gsap.to(warm, { yPercent: 150, duration: 0.5, ease: 'power2.in', overwrite: 'auto' });
        gsap.to(note, { autoAlpha: 0, duration: 0.3, overwrite: 'auto' });
      }
    });
    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: sec, start: 'top top', pin: pin, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
        end: function () { return '+=' + window.innerHeight * (mob ? 3 : 3.8); }
      }
    });
    tl.fromTo(frame, { clipPath: archClip }, { clipPath: archClip, duration: 0.01 }, 0)
      // a janela sobe mais devagar que o texto: são dois planos
      .fromTo(portal, { y: function () { return window.innerHeight * 0.3; } }, { y: 0, duration: 2.4, ease: 'power2.out' }, 0)
      .fromTo(m[0], { scale: function () { return fitScale() * 1.18; }, transformOrigin: origin }, { scale: fitScale, transformOrigin: origin, duration: 3.4, ease: 'none' }, 0)
      .to(m[0], { scale: 1.02, duration: 1.9, ease: 'power3.inOut' }, 3.4)
      // a frase sai, a janela abre até a tela inteira
      .fromTo(warm, { yPercent: 0 }, { yPercent: -150, duration: 0.8, stagger: 0.1, ease: 'power2.in', immediateRender: false }, 3.1)
      .fromTo(note, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.5, immediateRender: false }, 3.1)
      .to(frame, { clipPath: full, duration: 1.9, ease: 'power3.inOut' }, 3.4)
      .to(shade, { opacity: 1, duration: 1.2 }, 4.2)
      // CADA PEDAÇO CONTA fica; o close troca por baixo
      .to(piece, { yPercent: 0, duration: 0.9, stagger: 0.14, ease: 'power3.out' }, 5.0);

    var at = [4.8, 7.3, 9.8];
    [1, 2, 3].forEach(function (k, i) {
      var z = parseFloat(m[k].getAttribute('data-zoom')) || 1.12;
      tl.fromTo(m[k], { autoAlpha: 0, scale: z }, { autoAlpha: 1, scale: z, duration: 0.8, ease: 'power1.inOut' }, at[i])
        .to(m[k], { scale: 1, duration: 3, ease: 'none' }, at[i])
        .fromTo($('img', m[k]), { xPercent: i % 2 ? 2 : -2 }, { xPercent: 0, duration: 3, ease: 'none' }, at[i])
        .fromTo(caps[i], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5 }, at[i] + 0.4);
      if (i > 0) tl.to(caps[i - 1], { autoAlpha: 0, y: -10, duration: 0.4 }, at[i]);
    });
    tl.to({}, { duration: 1 });

    // saída: a cena recua enquanto a seção de produtos sobe por cima
    gsap.to(frame, {
      scale: 0.92, borderRadius: 28,
      scrollTrigger: { trigger: '.menu', start: 'top bottom', end: 'top top', scrub: true }
    });
  }

  /* ------------------------------------------------------- 8. produtos */
  function buildMenuPinned() {
    var sec = $('.menu');
    var pin = $('.menu__pin');
    var track = $('.menu__track');
    var cards = $$('.card');
    var bar = $('.menu__progress span');
    var distance = function () {
      return Math.max(0, track.scrollWidth - (window.innerWidth - viewport.getBoundingClientRect().left));
    };
    var h = gsap.to(track, {
      x: function () { return -distance(); },
      scrollTrigger: {
        trigger: sec, start: 'top top', pin: pin, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
        end: function () { return '+=' + distance() * 1.15; },
        onUpdate: function (self) { gsap.set(bar, { scaleX: self.progress }); }
      }
    });
    // cada cartão entra com aproximação da foto, conforme cruza a tela
    cards.forEach(function (card, i) {
      if (i < 2) return;
      gsap.fromTo($('.card__img', card), { y: 70, rotation: 2.5 }, {
        y: 0, rotation: 0, ease: 'power2.out',
        scrollTrigger: { trigger: card, containerAnimation: h, start: 'left 105%', end: 'left 60%', scrub: true }
      });
      gsap.fromTo($('.card__img > *', card), { scale: 1.25 }, {
        scale: 1, ease: 'power2.out',
        scrollTrigger: { trigger: card, containerAnimation: h, start: 'left 105%', end: 'left 40%', scrub: true }
      });
    });
    // teclado: focar um cartão fora da tela rola até ele
    track.addEventListener('focusin', function (e) {
      var card = e.target.closest('.card');
      var st = h.scrollTrigger;
      if (!card || !st) return;
      var p = clamp((card.offsetLeft - 40) / Math.max(1, distance()), 0, 1);
      var y = st.start + p * (st.end - st.start);
      if (lenis) lenis.scrollTo(y, { immediate: true }); else window.scrollTo(0, y);
    });
    revealOnEnter($('.menu__head'), { start: 'top 80%', extra: '.menu__lede' });
    revealOnEnter($('.voices'), { start: 'top 85%', extra: '.voices__text, .voices .btn' });
  }
  function buildMenuNative() {
    revealOnEnter($('.menu__head'), { extra: '.menu__lede' });
    // no toque, os cartões só sobem de leve ao entrar
    gsap.fromTo($$('.card'), { y: 40, autoAlpha: 0 }, {
      y: 0, autoAlpha: 1, duration: 0.9, ease: 'power3.out', stagger: 0.08,
      scrollTrigger: { trigger: viewport, start: 'top 85%', once: true }
    });
    revealOnEnter($('.voices'), { start: 'top 85%', extra: '.voices__text, .voices .btn' });
  }

  /* --------------------------------------------------- diferenciais */
  function buildValuesPinned() {
    var sec = $('.values');
    var pin = $('.values__pin');
    var vals = $$('.value');
    var media = $$('.vm');
    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: sec, start: 'top top', pin: pin, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
        end: function () { return '+=' + window.innerHeight * 2.2; }
      }
    });
    vals.forEach(function (v, i) {
      var word = $('.value__word', v);
      var text = $('.value__text', v);
      var at = i * 2;
      tl.to(v, { opacity: 1, duration: 0.6 }, at)
        .fromTo(word, { x: 0 }, { x: '0.12em', duration: 0.6, ease: 'power2.out' }, at)
        .fromTo(text, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6 }, at + 0.2);
      if (i > 0) {
        // a nova entra de baixo, crescendo para o lugar; a anterior recua e some
        tl.fromTo(media[i], { autoAlpha: 0, scale: 1.12, yPercent: 5 },
          { autoAlpha: 1, scale: 1, yPercent: 0, duration: 1.1, ease: 'power2.out' }, at - 0.2)
          .to(media[i - 1], { autoAlpha: 0, scale: 1.04, yPercent: -3, duration: 0.9, ease: 'power2.in' }, at - 0.1);
      } else {
        tl.fromTo(media[0], { scale: 1.12 }, { scale: 1, duration: 1.4 }, 0);
      }
      if (i < vals.length - 1) {
        tl.to(v, { opacity: 0.16, duration: 0.6 }, at + 1.6)
          .to(word, { x: 0, duration: 0.6 }, at + 1.6)
          .to(text, { autoAlpha: 0, duration: 0.4 }, at + 1.6);
      }
    });
    tl.to({}, { duration: 0.8 });
  }
  function buildValuesStacked() {
    $$('.value').forEach(function (v) {
      gsap.fromTo(v, { opacity: 0.2, x: -16 }, {
        opacity: 1, x: 0,
        scrollTrigger: { trigger: v, start: 'top 88%', end: 'top 58%', scrub: true }
      });
      var thumb = $('.value__thumb', v);
      if (thumb) {
        gsap.fromTo(thumb, { clipPath: 'inset(40% 0% 0% 0% round 999px 999px 12px 12px)', scale: 1.12 }, {
          clipPath: 'inset(0% 0% 0% 0% round 999px 999px 12px 12px)', scale: 1, ease: 'power2.out',
          scrollTrigger: { trigger: v, start: 'top 92%', end: 'top 55%', scrub: true }
        });
      }
    });
  }

  /* ---------------------------- entradas das seções sem palco fixo */
  function buildEntrances() {
    var ess = $('.essence');
    revealOnEnter(ess, { start: 'top 70%', extra: '.essence__text > *' });
    // três planos em velocidades diferentes
    gsap.fromTo('.essence__film-in', { clipPath: 'inset(34% 16% 0% 16% round 999px 999px 22px 22px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 999px 999px 22px 22px)', ease: 'power2.out',
      scrollTrigger: { trigger: '.essence__film', start: 'top 92%', end: 'top 30%', scrub: true }
    });
    gsap.fromTo('.essence__film video', { scale: 1.35, yPercent: -4 }, {
      scale: 1.02, yPercent: 4,
      scrollTrigger: { trigger: '.essence__film', start: 'top bottom', end: 'bottom top', scrub: true }
    });
    // o selo gira devagar com a rolagem e sobe num plano próprio
    gsap.fromTo('.essence__stamp svg:first-child', { rotation: -40 }, {
      rotation: 200,
      scrollTrigger: { trigger: ess, start: 'top bottom', end: 'bottom top', scrub: true }
    });
    gsap.fromTo('.essence__stamp', { y: 90 }, {
      y: -50,
      scrollTrigger: { trigger: ess, start: 'top bottom', end: 'bottom top', scrub: true }
    });
    gsap.to('.essence__film-in', {
      scale: 1.06, filter: 'brightness(0.86)', ease: 'none',
      scrollTrigger: { trigger: ess, start: 'bottom 85%', end: 'bottom top', scrub: true }
    });
    gsap.fromTo('.essence__title', { y: 40 }, {
      y: -40,
      scrollTrigger: { trigger: ess, start: 'top bottom', end: 'bottom top', scrub: true }
    });

    var place = $('.place');
    revealOnEnter(place, { start: 'top 70%', extra: '.place__info > *' });
    gsap.fromTo('.place__media img', { yPercent: 0 }, {
      yPercent: -5,
      scrollTrigger: { trigger: '.place__media', start: 'top bottom', end: 'bottom top', scrub: true }
    });
    gsap.fromTo('.place__media', { clipPath: 'inset(12% 8% 12% 8% round 22px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 22px)', ease: 'power2.out',
      scrollTrigger: { trigger: '.place__media', start: 'top 95%', end: 'top 40%', scrub: true }
    });

    revealOnEnter($('.contact'), { start: 'top 75%', extra: '.contact__lede, .contact .btn' });
  }

  // as medidas dependem da fonte: só monta as cenas depois dela
  var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  ready.then(function () {
    build();
    ScrollTrigger.refresh();
    onScroll();
  });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  var refreshTimer = null;
  document.addEventListener('load', function (e) {
    if (!e.target || (e.target.tagName !== 'IMG' && e.target.tagName !== 'VIDEO')) return;
    clearTimeout(refreshTimer);
    // só recalcula parado: recalcular no meio da rolagem pode dar um tranco
    (function wait() {
      refreshTimer = setTimeout(function () {
        if (Date.now() - lastScrollAt < 600) return wait();
        ScrollTrigger.refresh();
      }, 400);
    })();
  }, true);
})();
