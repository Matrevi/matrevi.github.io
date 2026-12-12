// Follow the visible chapter. Native fragment navigation handles focus, history
// and scrolling, including deep links before this script loads.
const links = document.querySelectorAll('.bar a[href^="#"]:not(.brand)');
const sections = document.querySelectorAll('main .band[id]');
let current;

function syncCurrent() {
  let active = '';
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= innerHeight * .4) active = section.id;
  }
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) active = 'talk';
  if (active === current) return;
  current = active;
  for (const link of links) {
    if (link.hash === '#' + current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

syncCurrent();
window.addEventListener('scroll', syncCurrent, { passive: true });
window.addEventListener('resize', syncCurrent);
