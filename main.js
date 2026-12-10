(() => {
  const nav = document.getElementById('nav');
  const bar = document.getElementById('progressBar');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nav state + progress */
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      nav.classList.toggle('scrolled', y > 24);
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + '%';
      if (!reduce) {
        document.querySelectorAll('[data-parallax]').forEach((el) => {
          const speed = parseFloat(el.dataset.parallax) || 0;
          const rect = el.getBoundingClientRect();
          const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * speed;
          el.style.transform = 'translate3d(0,' + offset.toFixed(2) + 'px,0)';
        });
      }
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* reveal on scroll */
  const reveals = document.querySelectorAll('.reveal, .meter');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  /* film: load only on demand, so the page stays light */
  const player = document.getElementById('player');
  const VIDEO = 'https://github.com/user-attachments/assets/f6307c38-7d98-46d1-93a1-812855785e54';
  const startFilm = () => {
    if (player.classList.contains('playing')) return;
    let video = player.querySelector('video');
    if (!video) {
      video = document.createElement('video');
      video.src = VIDEO;
      video.controls = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.setAttribute('aria-label', 'Antiphon promotional film');
      player.appendChild(video);
    }
    player.classList.add('playing');
    const play = video.play();
    if (play && play.catch) play.catch(() => {});
  };
  player.addEventListener('click', (e) => {
    if (e.target.closest('video')) return;
    startFilm();
  });
  player.querySelector('.play').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); startFilm(); }
  });

  /* contact form: compose a mail draft, the page is static */
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      status.textContent = 'Fill in name, a valid email and the message.';
      return;
    }
    const data = new FormData(form);
    const topic = data.get('topic');
    const body = [
      'Name: ' + data.get('name'),
      'Email: ' + data.get('email'),
      'About: ' + topic,
      '',
      data.get('message')
    ].join('\n');
    const href = 'mailto:galaz92@gmail.com'
      + '?subject=' + encodeURIComponent('Antiphon — ' + topic)
      + '&body=' + encodeURIComponent(body);
    window.location.href = href;
    status.textContent = 'Your mail app should open with the message ready. Send it from there.';
  });

  /* any link to the form also prepares focus */
  document.querySelectorAll('a[href="#access"]').forEach((a) => {
    a.addEventListener('click', () => {
      setTimeout(() => {
        const first = document.getElementById('f-name');
        if (first && window.innerWidth > 760) first.focus({ preventScroll: true });
      }, 700);
    });
  });
})();
