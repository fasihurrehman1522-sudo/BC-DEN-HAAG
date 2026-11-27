const stage = document.querySelector('.stage');
const frames = [...stage.querySelectorAll('.frames img')];
const shots = [...stage.querySelectorAll('.shots button')];
const caption = document.querySelector('#scene-name');
const labels = ['Behind the chair', 'The finished cut', 'The style collection'];
const motion = document.querySelector('#motion');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const meter = stage.querySelector('.timer i');
let index = 0;
let timer;
let inView = true;
let paused = false;
try { paused = localStorage.getItem('bc-motion-paused') === 'true'; } catch {}
function schedule() {
  clearTimeout(timer);
  meter.classList.remove('run');
  if (paused || preference.matches || document.hidden || !inView || stage.closest('[hidden]')) return;
  void meter.offsetWidth;
  meter.classList.add('run');
  timer = setTimeout(() => show((index + 1) % frames.length), 7000);
}
function show(next) {
  frames.forEach((frame, i) => {
    frame.classList.toggle('leaving', i === index && i !== next);
    frame.classList.toggle('current', i === next);
    frame.setAttribute('aria-hidden', String(i !== next));
    shots[i].setAttribute('aria-pressed', String(i === next));
  });
  caption.textContent = labels[next];
  index = next;
  schedule();
}
function updateMotion() {
  document.documentElement.classList.toggle('still', paused || preference.matches);
  motion.textContent = preference.matches ? 'Motion off' : paused ? 'Play motion' : 'Pause motion';
  motion.disabled = preference.matches;
  schedule();
}
motion.addEventListener('click', () => {
  paused = !paused;
  try { localStorage.setItem('bc-motion-paused', String(paused)); } catch {}
  updateMotion();
});
shots.forEach((button, i) => button.addEventListener('click', () => show(i)));
preference.addEventListener('change', updateMotion);
document.addEventListener('visibilitychange', schedule);
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    schedule();
  }).observe(stage);
  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('arrive');
      reveal.unobserve(entry.target);
    }
  }));
  document.querySelectorAll('.story,.rows,.profile,.products').forEach(el => reveal.observe(el));
}
updateMotion();
const pages = [...document.querySelectorAll('[data-page]')];
const titles = { home: 'Home', book: 'Book a Chair', team: 'The Team', visit: 'Visit', shop: 'Shop' };
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  document.querySelector('main').focus();
});
function navigate(moveFocus) {
  const hash = location.hash.slice(1);
  const key = Object.hasOwn(titles, hash) ? hash : 'home';
  pages.forEach(page => { page.hidden = page.dataset.page !== key; });
  document.title = titles[key] + ' | BC Barbershop Den Haag';
  document.querySelectorAll('header a').forEach(link => {
    const active = link.hash === '#' + (hash === 'services' ? 'services' : key);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const target = hash === 'services' ? document.getElementById('services') : pages.find(page => !page.hidden).querySelector('h1');
  if (moveFocus) {
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }
  if (hash === 'services') target.scrollIntoView();
  else window.scrollTo({ top: 0, behavior: 'instant' });
}
window.addEventListener('hashchange', () => navigate(true));
document.querySelectorAll('.filters').forEach(filters => {
  filters.addEventListener('click', event => {
    const choice = event.target.closest('[data-filter]');
    if (!choice) return;
    filters.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button === choice)));
    filters.closest('[data-page]').querySelectorAll('[data-category]').forEach(item => {
      item.hidden = choice.dataset.filter !== 'All' && choice.dataset.filter !== item.dataset.category;
    });
  });
});
navigate(false);

window.addEventListener("hashchange", schedule); show(0);
