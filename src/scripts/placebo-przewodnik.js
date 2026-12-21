// Placebo-przewodnik, krok 1: postać 3D prowadzi po stronie, szuka w tekstach i ma gotowe odpowiedzi z artykułów.
// Bez AI i bez wysyłania czegokolwiek do sieci. Zasady marki:
// - na tematach z przyciskiem „Wyjdź szybko” nie ma postaci w fartuchu ani żartów, tylko spokojny przycisk z kroplą,
// - przy słowach o kryzysie zawsze najpierw numery pomocy,
// - Placebo nie diagnozuje i nie zastępuje specjalisty.
(() => {
  const el0 = document.getElementById('pa-dane');
  if (!el0 || document.getElementById('pa')) return;
  let D = { art: [], soon: [] };
  try { D = JSON.parse(el0.textContent || '{}'); } catch (e) {}
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const st = {
    get: (k, s) => { try { return (s ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } },
    set: (k, v, s) => { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) {} },
    del: (k, s) => { try { (s ? sessionStorage : localStorage).removeItem(k); } catch (e) {} },
  };
  const P = (n) => '/placebo/' + n;
  const glowa = (n) => P(n + '.webp');

  // Typ strony
  const home = !!document.querySelector('.hero-photo');
  const trudna = !!document.querySelector('[data-wyjdz]');
  const art = !!document.querySelector('.art-toc, #zrodla, #zrodla-lista');
  const phone = () => innerWidth < 700;
  if (trudna) document.body.classList.add('pa-trudna');
  const KROPLA = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3s-6 7-6 11a6 6 0 0 0 12 0c0-4-6-11-6-11z" fill="#4FB3BF"/></svg>';

  // Postać
  const pa = document.createElement('button');
  pa.id = 'pa'; pa.type = 'button';
  pa.setAttribute('aria-label', 'Placebo, przewodnik po stronie. Otwórz pomoc w nawigacji');
  pa.setAttribute('aria-haspopup', 'dialog');
  pa.setAttribute('aria-expanded', 'false');
  if (trudna) { pa.classList.add('bez'); pa.innerHTML = KROPLA; }
  else pa.innerHTML = '<img alt="" width="318" height="400" src="' + P('przewodnik/stoi.webp') + '">';
  const face = pa.querySelector('img');
  document.body.append(pa);
  // Plakietka „Powered by Netlify” pojawia się z opóźnieniem; gdy jest, Placebo przenosi się do lewego rogu.
  const nl = () => document.body.classList.toggle('pa-nl', !!document.getElementById('nl-badge-frame'));
  nl(); new MutationObserver(nl).observe(document.body, { childList: true });
  if (!trudna) { const i = new Image(); i.src = P('przewodnik/zza.webp'); }

  let X = innerWidth + 40, walking = false;
  const W_ = () => pa.offsetWidth, H_ = () => pa.offsetHeight;
  const rectAt = (x) => ({ left: x, right: x + W_(), top: innerHeight - 10 - H_(), bottom: innerHeight - 10 });
  const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  const chronione = () => [...document.querySelectorAll('.hero-photo img,.hero-me img,.hero h1,.pl-hero-img,.pl-hero h1,form,.wyjdz,.art-toc,main nav,#nl-badge-frame')]
    .map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.bottom > 0 && r.top < innerHeight);
  const wolne = (x) => {
    const r = rectAt(x), a = document.activeElement;
    if (chronione().some((p) => hit(r, p))) return false;
    if (a && a !== document.body && !pa.contains(a) && !a.closest('#pa-panel,#pa-bub') && hit(r, a.getBoundingClientRect())) return false;
    return true;
  };
  const bezpiecznyX = (pref) => {
    const max = innerWidth - W_() - 16;
    return [pref, max, 16, max * 0.5, max * 0.25, max * 0.75].map((v) => Math.max(16, Math.min(max, v))).find(wolne);
  };
  const mini = (on) => {
    if (trudna) return;
    pa.classList.toggle('mini', on);
    face.src = P(on ? 'przewodnik/zza.webp' : 'przewodnik/stoi.webp');
    pa.style.setProperty('--t', '0s');
    if (!on) pa.style.setProperty('--x', X + 'px');
  };
  function walkTo(x, done) {
    if (trudna || pa.classList.contains('mini')) { done && done(); return; }
    const d = Math.abs(x - X);
    if (RM.matches || d < 4) { pa.style.setProperty('--t', '0s'); X = x; pa.style.setProperty('--x', x + 'px'); done && done(); return; }
    const t = Math.min(2.6, Math.max(0.4, d / 260)); // ruch krótszy niż 5 s (WCAG 2.2.2)
    pa.style.setProperty('--lean', (x < X ? -5 : 5) + 'deg');
    pa.classList.add('walk'); walking = true;
    pa.style.setProperty('--t', t + 's');
    requestAnimationFrame(() => { X = x; pa.style.setProperty('--x', x + 'px'); });
    clearTimeout(walkTo.k);
    walkTo.k = setTimeout(() => { pa.classList.remove('walk'); walking = false; done && done(); }, t * 1000 + 30);
  }

  // Dymek
  const bub = document.createElement('div'); bub.id = 'pa-bub'; bub.setAttribute('role', 'status');
  document.body.append(bub);
  let czeka = null;
  function dymek(html, ms, ostrozny) {
    bub.innerHTML = html;
    const r = pa.getBoundingClientRect();
    const left = Math.max(12, Math.min(innerWidth - bub.offsetWidth - 12, r.left + r.width / 2 - bub.offsetWidth + 40));
    const top = Math.max(12, r.top - bub.offsetHeight - 10);
    const box = { left, right: left + bub.offsetWidth, top, bottom: top + bub.offsetHeight };
    // Powitanie nie zasłania zdjęcia ani nagłówka: czeka, aż znikną z ekranu
    if (ostrozny && chronione().some((p) => hit(box, p))) { czeka = [html, ms]; return; }
    czeka = null;
    bub.style.left = left + 'px'; bub.style.top = top + 'px';
    bub.classList.add('on');
    clearTimeout(dymek.k);
    if (ms) dymek.k = setTimeout(() => bub.classList.remove('on'), ms);
    bub.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { bub.classList.remove('on'); akcja(b.dataset.go); }));
  }

  // Panel
  const pan = document.createElement('div');
  pan.id = 'pa-panel'; pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-label', 'Placebo, przewodnik po stronie');
  const tabs = [['prowadz', 'Prowadź mnie'], ['szukaj', 'Szukaj'], ['pytania', 'Pytania']];
  pan.innerHTML = '<div class="pa-hd">' + (trudna ? '<span class="pa-kropla">' + KROPLA + '</span>' : '<img alt="" width="46" height="46" src="' + glowa('h2-sceptyk') + '">') +
    '<div><b>Placebo</b><small>Przewodnik po stronie · bez AI, nic nie wysyła</small></div><button type="button" class="pa-x" aria-label="Zamknij">×</button></div>' +
    '<div class="pa-tabs" role="tablist">' + tabs.map(([k, n], i) => '<button type="button" role="tab" class="pa-tab" data-k="' + k + '" aria-selected="' + (i === 0) + '">' + n + '</button>').join('') + '</div>' +
    '<div class="pa-body" id="pa-body"></div>';
  document.body.append(pan);
  const body = pan.querySelector('#pa-body');
  const mina = (n) => { const i = pan.querySelector('.pa-hd img'); if (i) i.src = glowa(n); };
  const otworz = (k) => {
    // Panel nad postacią, ale zawsze pod nagłówkiem strony
    const hd = (document.querySelector('header.site') || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom;
    const gora = Math.max(0, hd) + 12;
    let dol = trudna ? 144 : 84;
    if (!trudna) { const r = pa.getBoundingClientRect(); if (r.top - 12 - gora >= 340) dol = innerHeight - r.top + 12; }
    pan.style.bottom = dol + 'px';
    pan.style.maxHeight = Math.min(620, innerHeight - dol - gora) + 'px';
    pan.classList.add('on'); pa.setAttribute('aria-expanded', 'true'); bub.classList.remove('on');
    karta(k || 'prowadz'); pan.querySelector('[aria-selected=true]').focus();
  };
  const zamknij = () => { pan.classList.remove('on'); pa.setAttribute('aria-expanded', 'false'); pa.focus(); };
  pan.querySelector('.pa-x').addEventListener('click', zamknij);
  pan.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); zamknij(); } });
  pan.querySelectorAll('.pa-tab').forEach((t) => t.addEventListener('click', () => karta(t.dataset.k)));
  pa.addEventListener('click', () => (pan.classList.contains('on') ? zamknij() : otworz()));

  const POMOC = '<div class="pa-help"><p style="margin:0 0 6px"><b>Jeśli jest Ci teraz bardzo ciężko, zadzwoń. Te numery są bezpłatne.</b></p><p>Pomoc: 116 123 Telefon Zaufania dla Osób Dorosłych · 116 111 Telefon Zaufania dla Dzieci i Młodzieży · 800 199 990 Uzależnienia · 112</p></div>';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const OPCJE = () => {
    if (art) return [
      ['spis', 'Spis treści', 'Skocz do wybranej części tekstu'],
      ['quiz', 'Mit czy fakt?', trudna ? 'Krótki quiz z faktami z tekstu' : 'Sprawdź się przed czytaniem'],
      ['zrodla', 'Źródła', 'Skąd to wiemy: pełna lista'],
      trudna ? ['pomoc', 'Potrzebuję pomocy teraz', 'Numery bezpłatnych telefonów'] : ['home', 'Wróć na stronę główną', ''],
    ];
    return D.art.slice(0, 3).map((a) => ['art:' + a.u, a.t, a.k])
      .concat([['lista', 'Wszystkie publikacje', 'Każdy tekst kończy się listą źródeł'], ['placebo', 'Kim jest Placebo?', 'Skąd to wiemy? i dwa warianty'], ['pomoc', 'Szukam pomocy teraz', 'Numery bezpłatnych telefonów']]);
  };

  // Gotowe odpowiedzi z opublikowanych artykułów (bez AI). Każda ma źródło i link.
  const EEG = '/publikacje/eeg-co-mierzy-czego-nie-powie-biofeedback/', CHS = '/publikacje/chemseks-rozmowa-bez-oceniania/';
  const jest = (u) => D.art.some((a) => a.u === u);
  const PYT = [
    jest(EEG) && ['Czy „mapa mózgu” z EEG postawi diagnozę?', '<p>Nie. W tekście o EEG opisuję, że ilościowe EEG i wskaźnik theta/beta dawały w badaniach zbyt wiele fałszywych rozpoznań, dlatego Amerykańska Akademia Neurologii zaleca, żeby nie używać ich do diagnozy poza badaniami naukowymi.</p><p><b>Skąd to wiemy?</b> Gloss i in., 2016.</p><a href="' + EEG + '">Fale mózgowe bez obietnic</a>'],
    jest(EEG) && ['Czy neurofeedback działa?', '<p>W najlepszych badaniach pozorowany neurofeedback pomagał podobnie jak prawdziwy. Tak wyszło w podwójnie ślepych badaniach nad bezsennością i ADHD oraz w metaanalizie 38 badań z 2025 r.</p><p><b>Skąd to wiemy?</b> Schabus i in., 2017; Neurofeedback Collaborative Group, 2023; Westwood i in., 2025.</p><a href="' + EEG + '">Fale mózgowe bez obietnic</a>'],
    jest(CHS) && ['Jak zacząć rozmowę o chemseksie?', '<p>W tekście „Chemseks: rozmowa bez oceniania” jest część z krokami redukcji szkód i gotowymi zdaniami do rozmowy. Zaprowadzę Cię prosto do niej.</p><a href="' + CHS + '#wodnik">Przejdź do tej części</a>'],
  ].filter(Boolean);

  function karta(k) {
    pan.querySelectorAll('.pa-tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.k === k)));
    if (k === 'prowadz') {
      const schowany = st.get('pa-schowany');
      body.innerHTML = '<h3>' + (trudna ? 'Ten tekst dotyczy trudnego tematu.' : 'Dokąd Cię zaprowadzić?') + '</h3>' +
        (trudna ? '<p class="pa-note">Tu nie żartuję i nie chodzę po ekranie. Przycisk „Wyjdź szybko” jest obok.</p>' : '') +
        OPCJE().map(([g, t, s]) => '<button type="button" class="pa-opt" data-go="' + esc(g) + '">' + esc(t) + (s ? '<span>' + esc(s) + '</span>' : '') + '</button>').join('') +
        '<p class="pa-note">Placebo nie diagnozuje i nie zastępuje specjalisty.' + (trudna ? '' : ' <button type="button" class="pa-b" data-go="' + (schowany ? 'wypusc' : 'schowaj') + '" style="padding:4px 10px;min-height:30px;font-size:12px">' + (schowany ? 'Niech Placebo znów chodzi' : 'Schowaj Placebo do rogu') + '</button>') + '</p>';
    } else if (k === 'szukaj') {
      body.innerHTML = '<h3>Czego szukasz?</h3><label class="pa-note" for="pa-q">Szukam tylko w tekstach z tej strony. Nic nie wysyłam do sieci.</label>' +
        '<input class="pa-in" id="pa-q" type="search" autocomplete="off" placeholder="np. neurofeedback, chemseks"><div id="pa-wyn" aria-live="polite"></div>';
      const q = body.querySelector('#pa-q'), out = body.querySelector('#pa-wyn');
      q.addEventListener('input', () => szukaj(q.value, out));
      q.focus();
    } else if (k === 'pytania') {
      body.innerHTML = '<h3>Częste pytania</h3><p class="pa-note">Odpowiedzi przygotowane z artykułów na tej stronie, każda ze źródłem. To nie jest czat z AI.</p>' +
        '<div class="pa-row">' + PYT.map((p, i) => '<button type="button" class="pa-b" data-p="' + i + '" style="font-size:13px">' + p[0] + '</button>').join('') + '</div>' +
        '<div id="pa-czat" style="display:grid;gap:8px" aria-live="polite"></div>';
      body.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => odpowiedz(+b.dataset.p)));
    }
    body.querySelectorAll('.pa-opt[data-go],.pa-note [data-go]').forEach((b) => b.addEventListener('click', () => akcja(b.dataset.go)));
  }

  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l');
  const KRYZYS = /samoboj|zabic sie|zabije sie|nie chce zyc|skonczyc ze soba|przedawk|kryzys|przemoc|gwalt|krzywd|odebrac sobie|umrzec/;
  function szukaj(v, out) {
    const n = norm(v.trim());
    if (n.length < 2) { out.innerHTML = ''; return; }
    const sl = n.split(/\s+/);
    const wyn = D.art.filter((a) => sl.every((s) => norm(a.t + ' ' + a.d + ' ' + (a.k || '')).includes(s)));
    out.innerHTML = (KRYZYS.test(n) ? POMOC : '') + (wyn.length
      ? wyn.map((a) => '<a class="pa-opt" href="' + a.u + '">' + esc(a.t) + '<span>' + esc(a.d.slice(0, 110)) + '…</span></a>').join('')
      : '<p class="pa-note">Nie mam jeszcze tekstu na ten temat.' + (D.soon.length ? ' W przygotowaniu: ' + esc(D.soon.join(', ')) + '.' : '') + '</p>');
    if (!trudna) mina(KRYZYS.test(n) ? 'h6-powaga' : wyn.length ? 'h3-usmiech' : 'h2-sceptyk');
  }
  function odpowiedz(i) {
    const cz = body.querySelector('#pa-czat');
    cz.innerHTML = '';
    const pyt = document.createElement('div'); pyt.className = 'pa-q'; pyt.textContent = PYT[i][0];
    const a = document.createElement('div'); a.className = 'pa-ans'; a.innerHTML = PYT[i][1];
    cz.append(pyt, a);
    a.scrollIntoView({ block: 'nearest' });
    if (!trudna) mina('h3-usmiech');
  }

  // Prowadzenie po stronie
  function pokaz(el, tekst, powaga) {
    if (!el) return;
    pan.classList.remove('on'); pa.setAttribute('aria-expanded', 'false');
    // Zwinięte sekcje (artykuły warstwowe) rozwijamy, zanim do nich przewiniemy
    for (let d = el.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) d.open = true;
    if (el.tagName === 'DETAILS') el.open = true;
    el.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => {
      const r = el.getBoundingClientRect();
      const dalej = () => {
        el.classList.add('pa-hl'); setTimeout(() => el.classList.remove('pa-hl'), 3000);
        if (tekst) dymek('<p>' + tekst + '</p>', 5000);
        const f = el.matches('a,button,summary') ? el : el.querySelector('a,button,summary');
        if (f) f.focus({ preventScroll: true });
      };
      if (powaga || trudna || pa.classList.contains('mini')) { dalej(); return; }
      const x = bezpiecznyX(r.left - W_() - 12);
      if (x === undefined) { mini(true); dalej(); } else walkTo(x, dalej);
    }, RM.matches ? 50 : 650);
  }
  function akcja(g) {
    const q = (s) => document.querySelector(s);
    if (g.startsWith('art:')) {
      const u = g.slice(4), a = D.art.find((x) => x.u === u);
      const kafel = home && q('.posts a[href="' + u + '"]');
      if (kafel) pokaz(kafel.closest('li') || kafel, a && a.trudny ? 'Tu jest ten tekst. Spokojnie, bez oceniania.' : 'Tu jest ten tekst. Skąd to wiemy? Źródła są na końcu.', a && a.trudny);
      else location.href = u;
      return;
    }
    switch (g) {
      case 'prowadz': otworz('prowadz'); break;
      case 'pytania': otworz('pytania'); break;
      case 'nie': break;
      case 'lista': home && q('.posts') ? pokaz(q('.posts'), 'Najnowsze teksty. Każdy kończy się listą źródeł.') : (location.href = '/publikacje/'); break;
      case 'placebo': location.href = '/placebo/'; break;
      case 'home': location.href = '/'; break;
      case 'pomoc': pokaz(q('aside.help'), 'Te numery są bezpłatne.', true); break;
      case 'spis': pokaz(q('#spis'), ''); break;
      case 'quiz': pokaz(q('.quiz'), trudna ? '' : 'Najpierw sprawdź, co wiesz.'); break;
      case 'zrodla': pokaz(q('#zrodla') || q('#zrodla-lista'), trudna ? '' : 'Skąd to wiemy? Stąd.'); break;
      case 'schowaj': st.set('pa-schowany', '1'); zamknij(); mini(true); dymek('<p>Jestem tu, w rogu. Kliknij, gdy będę potrzebny.</p>', 3000); break;
      case 'wypusc': st.del('pa-schowany'); zamknij(); { const x = bezpiecznyX(innerWidth - W_() - 24); if (x !== undefined && !phone()) { X = x; mini(false); } } break;
    }
  }

  // Start
  function start() {
    pa.style.setProperty('--t', '0s');
    if (trudna) return;
    if (st.get('pa-schowany') || phone()) { mini(true); return; }
    const cel = innerWidth - W_() - 24;
    if (home && !st.get('pa-intro', true)) {
      st.set('pa-intro', '1', true);
      X = innerWidth + 20; pa.style.setProperty('--x', X + 'px');
      setTimeout(() => {
        const x = bezpiecznyX(cel);
        if (x === undefined) { mini(true); powitanie(); return; }
        walkTo(x, powitanie);
      }, 1200);
      return;
    }
    const x = bezpiecznyX(cel);
    if (x === undefined) mini(true); else { X = x; pa.style.setProperty('--x', x + 'px'); }
  }
  function powitanie() {
    dymek('<p>Cześć, jestem Placebo. Pokażę Ci, gdzie co jest, i powiem, skąd to wiemy.</p><div class="pa-row"><button type="button" class="pa-b p" data-go="prowadz">Prowadź mnie</button><button type="button" class="pa-b" data-go="pytania">Pytania</button><button type="button" class="pa-b" data-go="nie">Nie teraz</button></div>', 9000, true);
  }

  // Gdy postać zasłoniłaby zdjęcie, nagłówek, formularz albo element z fokusem: przesuwa się albo chowa do rogu
  let sk;
  addEventListener('scroll', () => {
    clearTimeout(sk);
    sk = setTimeout(() => {
      if (czeka && !walking) dymek(czeka[0], czeka[1], true);
      if (walking || trudna || st.get('pa-schowany')) return;
      if (pa.classList.contains('mini')) { if (phone()) return; const x = bezpiecznyX(X); if (x !== undefined) { X = x; mini(false); } return; }
      if (!wolne(X)) { const x = bezpiecznyX(X); x === undefined ? mini(true) : walkTo(x); }
    }, 180);
  }, { passive: true });
  addEventListener('focusin', (e) => {
    if (trudna || pa.contains(e.target) || e.target.closest('#pa-panel,#pa-bub') || pa.classList.contains('mini')) return;
    if (!wolne(X)) { const x = bezpiecznyX(X); x === undefined ? mini(true) : walkTo(x); }
  });
  addEventListener('resize', () => {
    if (trudna) return;
    if (phone() && !pa.classList.contains('mini')) { mini(true); return; }
    if (!pa.classList.contains('mini')) { X = Math.min(X, innerWidth - W_() - 16); pa.style.setProperty('--x', X + 'px'); }
  });

  start();
})();
