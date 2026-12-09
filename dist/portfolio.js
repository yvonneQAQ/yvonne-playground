// Each work remains playable with native controls and without JavaScript.
// Starting a new recording releases the previous one.
const recordings = [...document.querySelectorAll('.exhibition-work video')];
recordings.forEach(recording => {
  recording.addEventListener('play', () => {
    recordings.forEach(other => {
      if (other !== recording && !other.paused) other.pause();
    });
  });
});

const workLinks = [...document.querySelectorAll('.portfolio-jump a')];
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      workLinks.forEach(link => {
        const active = link.hash === `#${entry.target.id}`;
        link.classList.toggle('is-current', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-15% 0px -50% 0px' });
  document.querySelectorAll('.exhibition-work').forEach(work => observer.observe(work));
}
