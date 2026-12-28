/* menos movimiento si el sistema lo pide: sin pases automáticos ni animaciones */
var CALM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
/* carga una foto que se dejó para más tarde (data-src / data-srcset) */
function srcOf(im){
  if (im.dataset.srcset && !im.getAttribute('srcset')) { im.srcset = im.dataset.srcset; }
  if (!im.getAttribute('src') && im.dataset.src) im.src = im.dataset.src;
}
(function(){
  var views = {};
  document.querySelectorAll('main.view').forEach(function(v){ views[v.id.replace('view-', '')] = v; });

  /* ---------- rutas ---------- */
  function show(){
    var h = location.hash.replace(/^#\/?/, '');
    var anchor = null;
    if (h && !views[h]) { var el = document.getElementById(h); if (el) { anchor = el; h = (el.closest('main.view') || {}).id; h = h ? h.replace('view-', '') : 'home'; } else h = 'home'; }
    var r = h || 'home';
    try { sessionStorage.setItem('gg-ruta', location.hash.replace(/^#\/?/, '')); if (!firstLoad) sessionStorage.setItem('gg-y', '0'); } catch (e) {}
    Object.keys(views).forEach(function(k){ views[k].hidden = k !== r; });
    var v = views[r];
    document.title = v.getAttribute('data-title') || document.title;
    document.body.classList.toggle('on-home', r === 'home');
    document.querySelectorAll('[data-route]').forEach(function(a){ a.classList.toggle('active', a.getAttribute('data-route') === r); });
    closeMenu(); closeDd();
    if (anchor) { setTimeout(function(){ anchor.scrollIntoView({behavior:'smooth'}); }, 30); }
    else window.scrollTo(0, 0);
    setTimeout(function(){ layoutCars(v); reveal(); onScroll(); }, 20);
  }
  window.addEventListener('hashchange', show);

  /* enlaces a un ancla dentro de la página (#formulario, #intro) */
  document.addEventListener('click', function(e){
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (href.charAt(1) !== '/' && href.length > 1) {
      var cur = document.querySelector('main.view:not([hidden])');
      var t = cur && cur.querySelector(href);
      if (t) { e.preventDefault(); t.scrollIntoView({behavior:'smooth'}); }
    }
  });

  /* ---------- cabecera ---------- */
  function onScroll(){ document.body.classList.toggle('scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, {passive:true});
  function closeDd(){ document.querySelectorAll('.dd.open').forEach(function(d){ d.classList.remove('open'); d.querySelector('.dd-btn').setAttribute('aria-expanded', 'false'); }); }
  document.querySelectorAll('.dd-btn').forEach(function(b){
    b.addEventListener('click', function(e){
      if (b.tagName === 'A') { closeDd(); return; }
      e.stopPropagation();
      var d = b.parentNode, open = !d.classList.contains('open');
      closeDd(); if (open) { d.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
    });
  });
  document.addEventListener('click', function(e){ if (!e.target.closest('.dd')) closeDd(); });
  /* al elegir una opción, el desplegable se cierra aunque el ratón siga encima; vuelve a abrirse al salir y entrar */
  document.querySelectorAll('.dd-panel a, a.dd-btn').forEach(function(l){
    l.addEventListener('click', function(){
      var d = l.closest('.dd'); closeDd(); d.classList.add('shut'); if (document.activeElement) document.activeElement.blur();
      d.addEventListener('mouseleave', function(){ d.classList.remove('shut'); }, {once:true});
    });
  });

  var menu = document.querySelector('.m-menu'), burger = document.querySelector('.burger');
  function closeMenu(){ menu.classList.remove('open'); menu.setAttribute('aria-hidden', 'true'); burger.setAttribute('aria-expanded', 'false'); document.body.classList.remove('m-lock'); }
  burger.addEventListener('click', function(){ menu.classList.add('open'); menu.setAttribute('aria-hidden', 'false'); burger.setAttribute('aria-expanded', 'true'); document.body.classList.add('m-lock'); var x = menu.querySelector('.m-close'); setTimeout(function(){ x.focus(); }, 50); });
  menu.querySelector('.m-close').addEventListener('click', closeMenu);
  /* al pulsar un enlace del menú se cierra, aunque sea la página en la que ya está */
  menu.addEventListener('click', function(e){ if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') { if (menu.classList.contains('open')) { closeMenu(); burger.focus(); } closeDd(); } });

  /* ---------- carruseles ---------- */
  var cars = [];
  document.querySelectorAll('.car').forEach(function(c){
    var track = c.querySelector('.car-track'), dots = c.querySelector('.car-dots');
    var st = {c:c, track:track, dots:dots, i:0, pages:1};
    c.querySelector('.car-prev').addEventListener('click', function(){ go(st, st.i - 1); });
    c.querySelector('.car-next').addEventListener('click', function(){ go(st, st.i + 1); });
    /* arrastrar con el dedo o el ratón: la fila sigue al dedo y al soltar va a la tarjeta más cercana */
    var x0 = null, y0 = 0, dx = 0, base = 0, moved = false, pid = null;
    track.addEventListener('pointerdown', function(e){
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      x0 = e.clientX; y0 = e.clientY; dx = 0; moved = false; pid = e.pointerId; base = st.shift || 0;
    });
    track.addEventListener('pointermove', function(e){
      if (x0 === null || e.pointerId !== pid) return;
      dx = e.clientX - x0;
      if (!moved) {
        if (Math.abs(e.clientY - y0) > Math.abs(dx) && Math.abs(e.clientY - y0) > 8) { x0 = null; return; }
        if (Math.abs(dx) < 8) return;
        moved = true; track.classList.add('drag'); try { track.setPointerCapture(pid); } catch (er) {}
      }
      var max = st.max || 0, x = base - dx;
      if (x < 0) x = x / 3; else if (x > max) x = max + (x - max) / 3;   /* resistencia en los extremos */
      track.style.transform = 'translateX(' + (-x) + 'px)';
    });
    function end(){
      if (x0 === null) return;
      x0 = null; track.classList.remove('drag');
      if (!moved) return;
      var step = st.step || 1, k = Math.round((base - dx) / step);
      if (k === st.i && Math.abs(dx) > 40) k += dx < 0 ? 1 : -1;
      go(st, Math.max(0, Math.min(st.pages - 1, k)));
    }
    track.addEventListener('pointerup', end);
    track.addEventListener('pointercancel', end);
    /* tras arrastrar no se abre el enlace ni se arrastra la foto */
    track.addEventListener('click', function(e){ if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    track.addEventListener('dragstart', function(e){ e.preventDefault(); });
    cars.push(st);
  });
  function per(st){ return parseFloat(getComputedStyle(st.track).getPropertyValue('--per')) || 1; }
  function layout(st){
    var n = st.track.children.length, p = per(st);
    st.pages = Math.max(1, Math.ceil(n - p + 1 - 0.001));
    st.dots.innerHTML = '';
    for (var k = 0; k < st.pages; k++) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Ir a ' + (k + 1)); (function(k){ b.addEventListener('click', function(){ go(st, k); }); })(k); st.dots.appendChild(b); }
    go(st, Math.min(st.i, st.pages - 1));
  }
  function go(st, k){
    if (k < 0) k = st.pages - 1; if (k >= st.pages) k = 0;
    st.i = k;
    var item = st.track.children[0];
    var gap = parseFloat(getComputedStyle(st.track).columnGap) || 0;
    /* medida en px de la propia página (no cambia aunque la web esté escalada) */
    var step = 0;
    if (item) { var cs = getComputedStyle(item), w = parseFloat(cs.width) || item.offsetWidth;
      if (cs.boxSizing !== 'border-box') w += parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
      step = w + gap; }
    var maxShift = Math.max(0, st.track.scrollWidth - st.c.clientWidth);
    st.step = step; st.max = maxShift; st.shift = Math.min(k * step, maxShift);
    st.track.style.transform = 'translateX(' + (-st.shift) + 'px)';
    [].forEach.call(st.dots.children, function(d, j){ d.classList.toggle('on', j === k); });
  }
  function layoutCars(root){ cars.forEach(function(st){ if (!root || root.contains(st.c)) layout(st); }); }
  window.addEventListener('resize', function(){ layoutCars(); });
  /* el carrusel de banners pasa solo */
  setInterval(function(){ if (CALM || document.hidden) return; cars.forEach(function(st){ if (st.c.classList.contains('car-banners') && st.c.offsetParent && !st.c.matches(':hover') && !st.track.classList.contains('drag')) go(st, st.i + 1); }); }, 6000);

  /* ---------- aparición y contadores ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); count(e.target); io.unobserve(e.target); } });
  }, {threshold:0.12}) : null;
  function reveal(){
    document.querySelectorAll('main.view:not([hidden]) .reveal:not(.in)').forEach(function(el){ if (io) io.observe(el); else el.classList.add('in'); });
  }
  function count(root){
    root.querySelectorAll('[data-count]').forEach(function(el){
      var to = +el.getAttribute('data-count'), t0 = null;
      if (CALM) { el.textContent = '+' + to; return; }
      function f(t){ if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 1400); el.textContent = '+' + Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); }
      requestAnimationFrame(f);
    });
  }

  /* inicio: fotos de fondo en el orden fijado (HERO_ORDER), cada 4 s */
  /* las fotos se descargan una a una, justo antes de salir */
  function loadImg(im, cb){
    srcOf(im);
    if (!cb) return;
    if (im.complete && im.naturalWidth) cb(); else { im.addEventListener('load', cb, {once:true}); im.addEventListener('error', cb, {once:true}); }
  }
  (function(){
    var box = document.querySelector('.hero-slides'); if (!box) return;
    var imgs = [].slice.call(box.children);
    var i = 0, prev = null, busy = false;
    function next(){
      if (busy) return;
      var view = box.closest('main.view');
      if (prev && (document.hidden || (view && view.hidden))) return;
      var cur = imgs[i % imgs.length]; busy = true;
      loadImg(cur, function(){
        busy = false;
        if (prev) { prev.classList.remove('on'); prev.classList.add('off'); }
        cur.classList.remove('off'); void cur.offsetWidth; cur.classList.add('on');
        var old = prev; setTimeout(function(){ if (old && old !== cur) old.classList.remove('off'); }, 1700);
        prev = cur; i++;
        loadImg(imgs[i % imgs.length]);
      });
    }
    next(); if (!CALM) setInterval(next, 4000);
  })();

  /* al recargar la página (por ejemplo, tras un cambio), volver a la misma página y al mismo punto */
  var firstLoad = true;
  var isReload = false;
  try { var nav = performance.getEntriesByType('navigation')[0]; isReload = nav ? nav.type === 'reload' : (performance.navigation && performance.navigation.type === 1); } catch (e) {}
  try {
    if (isReload && (!location.hash || location.hash === '#' || location.hash === '#/')) {
      var saved = sessionStorage.getItem('gg-ruta');
      if (saved) history.replaceState(null, '', '#/' + saved);
    }
  } catch (e) {}
  show();
  try {
    var y0 = isReload ? (+sessionStorage.getItem('gg-y') || 0) : 0;
    if (y0) { setTimeout(function(){ window.scrollTo(0, y0); }, 60); setTimeout(function(){ window.scrollTo(0, y0); }, 400); }
  } catch (e) {}
  firstLoad = false;
  var yTimer = null;
  window.addEventListener('scroll', function(){ clearTimeout(yTimer); yTimer = setTimeout(function(){ try { sessionStorage.setItem('gg-y', String(Math.round(window.scrollY))); } catch (e) {} }, 150); }, {passive: true});

  /* ---------- ¿Por qué confiar?: un punto abierto cada vez, con ala dorada ---------- */
  var WING = '<span class="why-wing" aria-hidden="true"><svg viewBox="0 0 945 815"><g fill="currentColor"><polygon points="0,0 772.92,221.08 629.64,580.44 140,452.56 122.84,395.72 426.4,458.96 105.48,339.96 80.28,264.68 496.44,357.4 64.44,210.8 43.84,141.84 479.32,232.28 25.32,83.92"/><polygon points="629.64,580.44 941,662.12 635.92,731.52 726.6,808.8 554,766.08"/></g></svg></span>';
  document.querySelectorAll('.why-list').forEach(function(list){
    var grid = list.closest('.why-grid'), img = grid && grid.querySelector('.why-img');
    var items = list.querySelectorAll('.why-i');
    /* cada punto muestra una foto distinta, sacada de la propia página */
    var view = list.closest('main.view'), pic = img && img.querySelector('img'), pool = [], seen = {};
    function addPic(el){ var s = el && el.getAttribute('src'); if (!s || seen[s]) return; seen[s] = 1; pool.push({src:s, set:el.getAttribute('srcset') || el.getAttribute('data-srcset') || '', pos:el.style.objectPosition || 'center 40%'}); }
    addPic(pic);
    if (view) view.querySelectorAll('.phead-bg, .split-img img, .tile img, .sec-svc img, .banner-img img').forEach(addPic);
    var p4 = img && img.getAttribute('data-p4');
    if (p4) { p4 = p4.split('|'); pool = pool.filter(function(p){ return p.src !== p4[0]; }); pool.splice(3, 0, {src:p4[0], pos:p4[1]}); }
    function setPic(k){
      if (!img || !pool.length) return;
      if (!pic) { pic = document.createElement('img'); pic.alt = ''; pic.decoding = 'async'; var ph = img.querySelector('.ph-empty'); if (ph) ph.remove(); img.insertBefore(pic, img.querySelector('.why-bar')); }
      var p = pool[k % pool.length];
      if (p.set) { pic.srcset = p.set; pic.sizes = '(max-width:820px) 100vw, 50vw'; } else pic.removeAttribute('srcset');
      pic.src = p.src; pic.style.objectPosition = p.pos;
    }
    items.forEach(function(d, k){
      d.addEventListener('toggle', function(){ if (d.open) setPic(k); });
      var b = d.querySelector('summary b'); if (b) b.insertAdjacentHTML('afterend', WING);
      /* abrir y cerrar con un deslizamiento suave */
      var sum = d.querySelector('summary'), body = d.querySelector('p');
      sum.addEventListener('click', function(e){
        if (CALM || !body || !body.animate) return;
        e.preventDefault();
        if (d.open) slide(d, false); else { d.open = true; slide(d, true); }
      });
      d.addEventListener('toggle', function(){
        if (!d.open) return;
        items.forEach(function(o){ if (o !== d && o.open) { if (CALM || !o.querySelector('p').animate) o.open = false; else slide(o, false); } });
        if (img) { img.classList.remove('why-play'); void img.offsetWidth; img.classList.add('why-play'); }
      });
    });
  });

  function slide(d, open){
    var p = d.querySelector('p'), h = p.scrollHeight;
    if (d._anim) d._anim.cancel();
    p.style.overflow = 'hidden';
    var a = d._anim = p.animate(open ? [{height:'0px', opacity:0}, {height:h + 'px', opacity:1}] : [{height:h + 'px', opacity:1}, {height:'0px', opacity:0}], {duration:320, easing:'cubic-bezier(.2,.7,.2,1)'});
    a.onfinish = function(){ d._anim = null; p.style.overflow = ''; if (!open) d.open = false; };
  }

  /* ---------- sectores: zoom por turnos en las fichas de servicio ---------- */
  if (!CALM) (function(){var t=-1;function tick(){t++;document.querySelectorAll('.sec-svc-grid').forEach(function(g){var c=g.querySelectorAll('.sec-svc');if(!c.length)return;c.forEach(function(e,i){e.classList.toggle('zoom',i===t%c.length)})})}tick();setInterval(tick,3000)})();
})();
/* ---------- formulario de contacto (empresa / particular) ---------- */
(function(){
  var SVC = window.GG_SVC || {};
  function fill(form){
    var g = form.querySelector('[data-gen]'), s = form.querySelector('[data-spec]');
    var list = SVC[g.value] || [];
    s.innerHTML = '<option value="" selected></option>' + list.map(function(x){ return '<option>' + x + '</option>'; }).join('');
    s.disabled = !list.length;
    s.closest('.cf-f').classList.toggle('is-off', !list.length);
  }
  function setTipo(form, tipo){
    form.dataset.tipo = tipo;
    form.querySelectorAll('[data-only]').forEach(function(el){
      var on = el.getAttribute('data-only') === tipo;
      el.hidden = !on;
      el.querySelectorAll('input,select,textarea').forEach(function(i){ i.disabled = !on; });
    });
  }
  function valid(form){
    var ok = true, first = null;
    form.querySelectorAll('input,select,textarea').forEach(function(i){
      if (i.disabled) return;
      var bad = !i.checkValidity();
      var box = i.closest('.cf-f,.cf-chk,.cf-q');
      if (box && !box.classList.contains('cf-q')) box.classList.toggle('is-err', bad);
      if (bad){ ok = false; if (!first) first = i; }
    });
    if (first){ var t = first.closest('.cf-f,.cf-chk,.cf-q') || first; t.scrollIntoView({behavior:'smooth', block:'center'}); if (first.type !== 'radio' && first.type !== 'checkbox') setTimeout(function(){ first.focus({preventScroll:true}); }, 350); }
    return ok;
  }
  document.querySelectorAll('[data-cf]').forEach(function(form){
    form.querySelectorAll('input[name=tipo]').forEach(function(r){
      r.addEventListener('change', function(){ setTipo(form, r.value); form.querySelector('.cf-q').classList.remove('is-err'); });
    });
    var g = form.querySelector('[data-gen]');
    g.addEventListener('change', function(){ fill(form); });
    fill(form);
    form.querySelectorAll('[data-only]').forEach(function(el){ el.querySelectorAll('input,select,textarea').forEach(function(i){ i.disabled = true; }); });
    var nif = form.querySelector('[data-nif]');
    if (nif) nif.addEventListener('input', function(){ nif.value = nif.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
    form.addEventListener('input', function(e){ var b = e.target.closest('.cf-f,.cf-chk'); if (b && e.target.checkValidity()) b.classList.remove('is-err'); });
    form.addEventListener('change', function(e){ var b = e.target.closest('.cf-f,.cf-chk'); if (b && e.target.checkValidity()) b.classList.remove('is-err'); });
    form.addEventListener('submit', function(e){
      e.preventDefault();
      if (!form.dataset.tipo){ form.querySelector('.cf-q').classList.add('is-err'); form.querySelector('.cf-q').scrollIntoView({behavior:'smooth', block:'center'}); return; }
      if (!valid(form)) return;
      var lines = [];
      new FormData(form).forEach(function(v, k){ if (v) lines.push(k + ': ' + v); });
      try { window.location.href = ('mailto:info@greengroupsl.com?subject=' + encodeURIComponent('Solicitud web (' + form.dataset.tipo + ')') + '&body=' + encodeURIComponent(lines.join('\n'))); } catch (err) {}
      form.querySelector('.cf-body').hidden = true; form.querySelector('.cf-q').hidden = true; form.querySelector('.cf-ok').hidden = false;
    });
  });
})();

/* ---------- carrusel de Inicio en la cabecera de Contacto ---------- */
document.querySelectorAll('main.view .phead-slides').forEach(function(box){
  var imgs = box.querySelectorAll('img'), i = 0, started = false;
  if (!imgs.length) return;
  var src = srcOf;
  function tick(){
    var view = box.closest('main.view');
    if (view.hidden || document.hidden) return;
    if (!started) { started = true; src(imgs[0]); imgs[0].classList.add('on'); src(imgs[1 % imgs.length]); return; }
    var nxt = imgs[(i + 1) % imgs.length];
    if (!nxt.complete) return;
    var cur = imgs[i]; i = (i + 1) % imgs.length;
    imgs.forEach(function(im){ im.classList.remove('off'); });
    cur.classList.remove('on'); cur.classList.add('off');
    nxt.classList.add('on');
    src(imgs[(i + 1) % imgs.length]);
  }
  window.addEventListener('hashchange', function(){ setTimeout(tick, 30); });
  setTimeout(tick, 30);
  if (!CALM) setInterval(tick, 5000);
});

/* ---------- formulario de empleo (Nosotros) ---------- */
(function(){
  var f = document.querySelector('[data-job]'); if (!f) return;
  var file = f.querySelector('input[type=file]'), box = f.querySelector('.cf-file'), fn = f.querySelector('.cf-file-n'), jobs = f.querySelector('.cf-jobs');
  file.addEventListener('change', function(){ var x = file.files && file.files[0]; fn.textContent = x ? x.name : 'Adjunte su currículum'; if (!x) fn.insertAdjacentHTML('beforeend', '<i>*</i>'); box.classList.toggle('has', !!x); if (x) box.classList.remove('is-err'); });
  function clr(e){ var t = e.target; if (t.name === 'puesto') jobs.classList.remove('is-err'); var b = t.closest('.cf-f,.cf-chk'); if (b && t.checkValidity()) b.classList.remove('is-err'); }
  f.addEventListener('input', clr); f.addEventListener('change', clr);
  f.addEventListener('submit', function(e){
    e.preventDefault();
    var first = null;
    f.querySelectorAll('input,select,textarea').forEach(function(i){
      var bad = !i.checkValidity();
      var b = i.type === 'radio' ? jobs : (i.type === 'file' ? box : i.closest('.cf-f,.cf-chk'));
      if (b) b.classList.toggle('is-err', bad);
      if (bad && !first) first = b || i;
    });
    if (first){ first.scrollIntoView({behavior:'smooth', block:'center'}); return; }
    var lines = [];
    new FormData(f).forEach(function(v, k){ if (k === 'cv') { if (v && v.name) lines.push('cv: ' + v.name + ' (adjuntar a este correo)'); } else if (v) lines.push(k + ': ' + v); });
    try { window.location.href = ('mailto:info@greengroupsl.com?subject=' + encodeURIComponent('Candidatura web: ' + (f.puesto.value || '')) + '&body=' + encodeURIComponent(lines.join('\n'))); } catch (err) {}
    f.querySelector('.cf-body').hidden = true; f.querySelector('.cf-ok').hidden = false;
  });
})();
