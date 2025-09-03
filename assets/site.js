(() => {
  // Sticky header offset for in-page anchors
  const setHeaderOffset = () => {
    const h = (document.querySelector('header')?.offsetHeight) || 72;
    document.documentElement.style.setProperty('--header-offset', h + 'px');
  };
  window.addEventListener('load', setHeaderOffset, { once:true });
  window.addEventListener('resize', () => { window.requestAnimationFrame(setHeaderOffset); });

  // Toggle nav (mobile)
  const toggle = document.querySelector('.nav-toggle');
  const linksWrap = document.getElementById('navlinks');
  if (toggle && linksWrap) {
    toggle.addEventListener('click', () => {
      const open = linksWrap.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Reveal-on-scroll
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  },{threshold:.08});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

  // Footer year
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // Active nav link highlighting based on section in view
  const sections = [...document.querySelectorAll('main section[id]')];
  const navLinks = [...document.querySelectorAll('.navlinks a[href^="#"]')];
  const indexById = Object.fromEntries(navLinks.map((a,i)=>[a.getAttribute('href').slice(1), i]));
  const setActive = (id) => {
    navLinks.forEach(a => a.removeAttribute('aria-current'));
    const i = indexById[id];
    if (i != null) navLinks[i].setAttribute('aria-current','true');
  };
  const secIO = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting) setActive(e.target.id); });
  },{ rootMargin: "-40% 0px -55% 0px", threshold: 0 });
  sections.forEach(s=>secIO.observe(s));

  // Contact form validation & submission (Formspree)
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  if (!form || !note) return;

  const setError = (id, show, message='') => {
    const wrap = document.getElementById(id+'-wrap');
    const err  = document.getElementById(id+'-err');
    if (!wrap) return;
    wrap.classList.toggle('error', !!show);
    if (err) err.textContent = show ? message : '';
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nameEl  = document.getElementById('name');
    const emailEl = document.getElementById('email');
    const msgEl   = document.getElementById('msg');

    const name  = nameEl.value.trim();
    const email = emailEl.value.trim();
    const msg   = msgEl.value.trim();

    let bad = false;
    if (!name){ setError('name', true, 'Please enter your name.'); bad=true; } else setError('name', false);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ setError('email', true, 'Enter a valid email.'); bad=true; } else setError('email', false);
    if (!msg || msg.length < 5){ setError('msg', true, 'Please add a short message.'); bad=true; } else setError('msg', false);
    if (bad) { note.className='error'; note.textContent = 'Please fix the highlighted fields.'; return; }

    // UX: disable while sending
    const btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    note.className=''; note.textContent = 'Sending…';

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      });

      if (res.ok) {
        note.className='success';
        note.textContent = 'Thanks! Your message has been sent.';
        form.reset();
      } else {
        note.className='error';
        note.textContent = 'Oops, something went wrong. You can also email me at example@gmail.com.';
      }
    } catch (_) {
      note.className='error';
      note.textContent = 'Network error. You can also email me at example@gmail.com.';
    } finally {
      if (btn) btn.disabled = false;
    }
  });
})();
