import { animate, inView, scroll, stagger } from 'motion';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

if (!calm) {
  // Muncul saat masuk layar. Elemen dalam satu [data-reveal-group] muncul berurutan.
  document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
    const items = group.querySelectorAll<HTMLElement>('[data-reveal]');
    inView(group, () => {
      animate(items, { opacity: [0, 1], transform: ['translateY(28px)', 'translateY(0)'] }, { delay: stagger(0.1), duration: 0.6, ease: 'easeOut' });
    }, { amount: 0.2 });
  });
  document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-reveal-group] [data-reveal])').forEach((el) => {
    inView(el, () => {
      animate(el, { opacity: [0, 1], transform: ['translateY(28px)', 'translateY(0)'] }, { duration: 0.6, ease: 'easeOut' });
    }, { amount: 0.3 });
  });

  // Maskot hero melayang pelan.
  document.querySelectorAll<HTMLElement>('[data-float]').forEach((el) => {
    animate(el, { transform: ['translateY(0px) rotate(-2deg)', 'translateY(-14px) rotate(2deg)'] }, { duration: 3, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' });
  });

  // Parallax ringan mengikuti gulir.
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const d = Number(el.dataset.parallax) || 40;
    scroll(animate(el, { transform: [`translateY(${d}px)`, `translateY(${-d}px)`] }, { ease: 'linear' }), { target: el, offset: ['start end', 'end start'] });
  });

  // Garis rute Rihlah tergambar saat digulir.
  const route = document.querySelector<SVGPathElement>('[data-route]');
  if (route) {
    const len = route.getTotalLength();
    route.style.strokeDasharray = String(len);
    route.style.strokeDashoffset = String(len);
    scroll(animate(route, { strokeDashoffset: [len, 0] }, { ease: 'linear' }), { target: route.closest('section')!, offset: ['start 80%', 'end 60%'] });
  }
}

// Bayangan header setelah gulir.
const nav = document.querySelector<HTMLElement>('[data-nav]');
if (nav) addEventListener('scroll', () => nav.toggleAttribute('data-stuck', scrollY > 8), { passive: true });
