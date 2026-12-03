(function () {
  var D = window.DANE, P = D.p;
  var top = document.getElementById('top');
  function przewin() { top.classList.toggle('tlo', window.scrollY > 40); }
  window.addEventListener('scroll', przewin, { passive: true }); przewin();

  // menu mobilne
  var burger = document.getElementById('burger');
  burger.addEventListener('click', function () {
    var o = top.classList.toggle('otw'); burger.setAttribute('aria-expanded', o);
  });
  document.querySelectorAll('#menu a').forEach(function (a) {
    a.addEventListener('click', function () { top.classList.remove('otw'); burger.setAttribute('aria-expanded', false); });
  });

  // pas kategorii: przeciaganie mysza
  var pas = document.getElementById('pas'), x0 = 0, s0 = 0, ciag = false, ruch = 0;
  pas.addEventListener('mousedown', function (e) { ciag = true; ruch = 0; x0 = e.pageX; s0 = pas.scrollLeft; pas.classList.add('ciag'); e.preventDefault(); });
  window.addEventListener('mousemove', function (e) { if (!ciag) return; ruch = Math.abs(e.pageX - x0); pas.scrollLeft = s0 - (e.pageX - x0); });
  window.addEventListener('mouseup', function () { ciag = false; pas.classList.remove('ciag'); });
  pas.querySelectorAll('.kafel').forEach(function (k) {
    k.addEventListener('click', function (e) {
      if (ruch > 6) { e.preventDefault(); return; }
      var v = k.getAttribute('data-kat');
      wyczysc();
      var c = document.querySelector('[data-f="kat"] input[value="' + v + '"]');
      if (c) c.checked = true;
      rysuj();
    });
  });

  // katalog
  var siatka = document.getElementById('siatka'), q = document.getElementById('q'), sort = document.getElementById('sort'), licznik = document.getElementById('licznik');
  var KOL = { bialy: '#ffffff', grafit: '#3a3d40', zielony: '#B0CB1F', czerwony: '#d52b1e', ecru: '#e9e1cf' };
  function zazn(f) { return Array.prototype.map.call(document.querySelectorAll('[data-f="' + f + '"] input:checked'), function (i) { return i.value; }); }
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l'); }
  function rysuj() {
    var fk = zazn('kat'), fc = zazn('kol'), fm = zazn('mat'), fh = zazn('hurt'), t = norm(q.value.trim());
    var l = D.prod.filter(function (p) {
      if (fk.length && fk.indexOf(p.kat) < 0) return false;
      if (fc.length && !p.kol.some(function (k) { return fc.indexOf(k) >= 0; })) return false;
      if (fm.length && fm.indexOf(p.mat) < 0) return false;
      if (fh.length && fh.indexOf(String(p.hurt)) < 0) return false;
      if (t) {
        var tekst = norm(p.n + ' ' + p.o + ' ' + p.kod + ' ' + D.kat[p.kat]);
        if (!t.split(/\s+/).every(function (s) { return tekst.indexOf(s) >= 0 || tekst.indexOf(s.slice(0, Math.max(4, s.length - 2))) >= 0; })) return false;
      }
      return true;
    });
    if (sort.value === '1') l = l.slice().sort(function (a, b) { return a.n.localeCompare(b.n); });
    licznik.textContent = l.length + ' ' + D.wynikow;
    if (!l.length) { siatka.innerHTML = '<p class="brak">' + D.brak + '</p>'; return; }
    siatka.innerHTML = l.map(function (p) {
      return '<article class="prod" tabindex="0" data-kod="' + p.kod + '"><div class="fot"><img src="' + P + 'img/' + p.img + '-640.webp" width="640" height="427" alt="' + p.n + '" loading="lazy" decoding="async"></div>' +
        '<div class="op"><span class="kod">' + D.kod + ' ' + p.kod + ' &middot; ' + D.hurt + ' ' + p.hurt + '</span><h3>' + p.n + '</h3>' +
        '<div class="kropki">' + p.kol.map(function (k) { return '<i style="background:' + KOL[k] + '" title="' + D.kol[k] + '"></i>'; }).join('') + '</div>' +
        '<span class="cena">' + D.cena + '</span><span class="zap">' + D.zapytaj + '</span></div></article>';
    }).join('');
  }
  function wyczysc() { document.querySelectorAll('#filtry input').forEach(function (i) { i.checked = false; }); q.value = ''; }
  document.getElementById('filtry').addEventListener('change', rysuj);
  document.getElementById('wyczysc').addEventListener('click', function () { wyczysc(); rysuj(); });
  q.addEventListener('input', rysuj); sort.addEventListener('change', rysuj);
  var fb = document.getElementById('f-btn'), filtry = document.getElementById('filtry');
  fb.addEventListener('click', function () { var o = filtry.classList.toggle('otw'); fb.setAttribute('aria-expanded', o); });
  document.getElementById('hero-szukaj').addEventListener('submit', function (e) {
    e.preventDefault(); wyczysc(); q.value = document.getElementById('q-hero').value; rysuj();
    document.getElementById('katalog').scrollIntoView();
  });
  rysuj();

  // karta produktu
  var modal = document.getElementById('modal'), ostatni = null;
  function otworz(kod) {
    var p = D.prod.filter(function (x) { return x.kod === kod; })[0]; if (!p) return;
    var im = document.getElementById('m-img');
    im.src = P + 'img/' + p.img + '-960.webp'; im.alt = p.n;
    document.getElementById('m-kod').textContent = D.kod + ' ' + p.kod + ' · ' + D.hurt + ' ' + p.hurt;
    document.getElementById('m-n').textContent = p.n;
    document.getElementById('m-o').textContent = p.o + ' ' + D.matl + ': ' + D.mat[p.mat] + '.';
    document.getElementById('m-zn').innerHTML = p.zn.map(function (z) { return '<span>' + D.zn[z] + '</span>'; }).join('');
    modal.querySelector('.info-podglad').classList.remove('pokaz');
    ostatni = document.activeElement;
    modal.classList.add('otw'); document.body.style.overflow = 'hidden';
    document.getElementById('m-zamknij').focus();
  }
  function zamknij() { modal.classList.remove('otw'); document.body.style.overflow = ''; if (ostatni) ostatni.focus(); }
  siatka.addEventListener('click', function (e) { var a = e.target.closest('.prod'); if (a) otworz(a.getAttribute('data-kod')); });
  siatka.addEventListener('keydown', function (e) { var a = e.target.closest('.prod'); if (a && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); otworz(a.getAttribute('data-kod')); } });
  document.getElementById('m-zamknij').addEventListener('click', zamknij);
  modal.addEventListener('click', function (e) { if (e.target === modal) zamknij(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('otw')) zamknij(); });

  // formularze w podgladzie nie wysylaja
  document.querySelectorAll('form.zap-f').forEach(function (f) {
    f.addEventListener('submit', function (e) { e.preventDefault(); f.querySelector('.info-podglad').classList.add('pokaz'); });
  });

  // mapa po kliknieciu
  document.getElementById('mapa-btn').addEventListener('click', function () {
    document.getElementById('mapa').innerHTML = '<iframe title="Mapa: ul. Wrzosowa 28, Tarnowo Podgórne" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=ul.+Wrzosowa+28,+62-080+Tarnowo+Podg%C3%B3rne&output=embed"></iframe>';
  });

  // cookies
  document.querySelectorAll('#cookies button').forEach(function (b) {
    b.addEventListener('click', function () { try { localStorage.setItem('dampa-cookies', b.getAttribute('data-c')); } catch (e) {} document.getElementById('cookies').hidden = true; });
  });
})();
