// The portfolio handles the video controls. The extra links work without JS too.
(() => {
  const film = document.querySelector('video');
  const clip = document.querySelector('audio');
  const listen = document.querySelector('.listen');
  const player = film.closest('.portfolio-player');
  const instrument = document.querySelector('#spekana iframe');
  // Keep the film’s place in the layout while the same video follows the reader.
  const slot = player.closest('.film-slot');
  const floatFilm = active => {
    if (active === slot.classList.contains('floating')) return;
    if (active) slot.style.setProperty('--bar-height', (player.offsetHeight - film.offsetHeight) + 'px');
    slot.classList.toggle('floating', active);
  };
  const stopFilm = () => {
    film.pause();
    floatFilm(false);
  };
  const returnToFilm = () => {
    floatFilm(false);
    slot.scrollIntoView({block:'center', behavior:'instant'});
  };
  player.querySelector('.film-return').addEventListener('click', () => {
    returnToFilm();
    film.focus({preventScroll:true});
  });
  const moveFilm = player.querySelector('.film-move');
  moveFilm.addEventListener('click', () => {
    const atTop = slot.classList.toggle('at-top');
    moveFilm.title = atTop ? 'Move mini player to the bottom' : 'Move mini player to the top';
    moveFilm.setAttribute('aria-label', moveFilm.title);
  });
  player.querySelector('.film-close').addEventListener('click', stopFilm);
  const updateFilm = () => {
    const floating = slot.classList.contains('floating');
    if (film.paused && !floating) return;
    const box = slot.getBoundingClientRect();
    // Separate thresholds avoid flicker around the edge of the screen.
    const away = box.bottom < box.height * (floating ? .35 : .2);
    floatFilm(away && !film.ended && !document.pictureInPictureElement);
  };
  window.addEventListener('scroll', updateFilm, {passive:true});
  window.addEventListener('resize', updateFilm);
  for (const event of ['play','ended','enterpictureinpicture','leavepictureinpicture']) {
    film.addEventListener(event, updateFilm);
  }

  let playingExcerpt = false;
  const updateLabel = () => {
    listen.textContent = playingExcerpt || !clip.paused ? 'Pause Movement I excerpt' : 'Play Movement I excerpt (0:12)';
  };
  // Use one transport for the bow recording and the graph. Keep native audio
  // available while the lazy frame loads or is analyzing a different file.
  const pauseTool = () => instrument.dispatchEvent(new Event('spekana:pause'));
  film.addEventListener('play', () => { clip.pause(); pauseTool(); });
  clip.addEventListener('play', () => { stopFilm(); pauseTool(); updateLabel(); });
  clip.addEventListener('pause', updateLabel);
  instrument.addEventListener('spekana:play', e => {
    stopFilm();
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
    stopFilm();
    try { await clip.play(); }
    catch (err) { if (err.name !== 'AbortError') location.href = listen.href; }
  });
  // Direct links from the work sample open on the requested frame, ready to play.
  const cues = [...document.querySelectorAll('a[data-time]')];
  const cueFromHash = () => {
    const cue = cues.find(link => link.hash === location.hash);
    if (!cue) return;
    film.currentTime = Number(cue.dataset.time);
    returnToFilm();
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
      returnToFilm();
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
  document.querySelectorAll('#score a.photo').forEach(link => link.addEventListener('click', e => {
    if (modified(e)) return;
    e.preventDefault();
    detail.src = link.href;
    original.href = link.href;
    detail.alt = link.querySelector('img').alt;
    viewer.showModal();
  }));
})();
