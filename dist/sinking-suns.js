// The portfolio handles the video controls. The extra links work without JS too.
(() => {
  const film = document.querySelector('video');
  const clip = document.querySelector('audio');
  const listen = document.querySelector('.listen');
  const player = film.closest('.portfolio-player');
  const instrument = document.querySelector('#spekana iframe');
  let playingExcerpt = false;
  const updateLabel = () => {
    listen.textContent = playingExcerpt || !clip.paused ? 'Pause Movement I excerpt' : 'Play Movement I excerpt (0:12)';
  };
  // Use one transport for the bow recording and the graph. Keep native audio
  // available while the lazy frame loads or is analyzing a different file.
  const pauseTool = () => instrument.dispatchEvent(new Event('spekana:pause'));
  film.addEventListener('play', () => { clip.pause(); pauseTool(); });
  clip.addEventListener('play', () => { film.pause(); pauseTool(); updateLabel(); });
  clip.addEventListener('pause', updateLabel);
  instrument.addEventListener('spekana:play', e => {
    film.pause();
    clip.pause();
    playingExcerpt = e.detail.excerpt;
    updateLabel();
  });
  instrument.addEventListener('spekana:stop', () => {
    playingExcerpt = false;
    updateLabel();
  });
  const modified = e => e.ctrlKey || e.metaKey || e.shiftKey || e.altKey;
  listen.addEventListener('click', async e => {
    if (modified(e)) return;
    e.preventDefault();
    if (!clip.paused) { clip.pause(); return; }
    if (!instrument.dispatchEvent(new Event('spekana:toggle', {cancelable:true}))) return;
    film.pause();
    try { await clip.play(); }
    catch (err) { if (err.name !== 'AbortError') location.href = listen.href; }
  });
  // Direct links from the work sample open on the requested frame, ready to play.
  const cues = [...document.querySelectorAll('a[data-time]')];
  const cueFromHash = () => {
    const cue = cues.find(link => link.hash === location.hash);
    if (!cue) return;
    film.currentTime = Number(cue.dataset.time);
    player.scrollIntoView({block:'center', behavior:'instant'});
  };
  window.addEventListener('hashchange', cueFromHash);
  if (film.readyState) cueFromHash();
  else film.addEventListener('loadedmetadata', cueFromHash, {once:true});
  cues.forEach(link => {
    link.addEventListener('click', async e => {
      if (modified(e)) return;
      e.preventDefault();
      clip.pause();
      film.currentTime = Number(link.dataset.time);
      player.scrollIntoView({block:'center', behavior:'instant'});
      film.focus({preventScroll:true});
      try { await film.play(); }
      catch (err) { if (err.name !== 'AbortError') location.href = link.href; }
    });
  });
  const viewer = document.querySelector('dialog');
  if (!viewer.showModal) return;
  const detail = viewer.querySelector('img');
  const original = viewer.querySelector('.score-original');
  viewer.addEventListener('click', e => {
    if (e.target !== original) viewer.close();
  });
  document.querySelectorAll('.photo, .original').forEach(link => link.addEventListener('click', e => {
    if (modified(e)) return;
    e.preventDefault();
    detail.src = link.href;
    const photo = link.matches('.photo') ? link : link.closest('.exhibition-work').querySelector('.photo');
    original.hidden = !link.closest('#score');
    if (!original.hidden) original.href = link.href;
    detail.alt = photo.dataset.originalAlt || photo.querySelector('img').alt;
    viewer.showModal();
  }));
})();
