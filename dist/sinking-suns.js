(() => {
  const $ = selector => document.querySelector(selector);
  const player = $('#theatre');
  const video = $('video');
  const audio = $('audio');
  const start = $('#watch');
  const toggle = $('.toggle');
  const track = $('.track');
  const seek = $('input[type=range]');
  const mute = $('.sound');
  const expand = $('.expand');
  const listen = $('.listen');
  const controls = $('.transport');
  const cues = [...document.querySelectorAll('.cues a')];
  const stamp = t => [Math.floor(t / 60), Math.floor(t % 60)].map(v => String(v).padStart(2, '0')).join(':');
  const isFull = () => document.fullscreenElement === player || document.webkitFullscreenElement === player;
  const needsScroll = () => {
    const r = player.getBoundingClientRect();
    return r.top < -10 || r.bottom > window.innerHeight + 10;
  };
  function sync() {
    const t = video.currentTime;
    const length = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 389;
    $('.elapsed').textContent = stamp(t);
    $('.length').textContent = stamp(length);
    seek.max = length;
    seek.value = t;
    seek.setAttribute('aria-valuetext', stamp(t) + ' of ' + stamp(length));
    track.style.setProperty('--at', 100 * t / length + '%');
    const current = cues.filter(link => Number(link.dataset.time) <= t).pop();
    for (const cue of cues) {
      if (cue === current && !video.ended) cue.setAttribute('aria-current','true');
      else cue.removeAttribute('aria-current');
    }
    const muted = video.muted || video.volume === 0;
    player.classList.toggle('muted', muted);
    player.classList.toggle('playing', !video.paused);
    toggle.setAttribute('aria-label',video.paused ? 'Play excerpt' : 'Pause excerpt');
    mute.setAttribute('aria-label',muted ? 'Unmute' : 'Mute');
    expand.setAttribute('aria-label',isFull() ? 'Exit fullscreen' : 'Fullscreen');
  }
  function revealMovie() {
    const focusMoved = $('.cover').contains(document.activeElement);
    player.classList.add('started');
    $('.film-title').hidden = false;
    if (focusMoved) toggle.focus({preventScroll:true});
  }
  async function playFrom(t) {
    $('.error').hidden = true;
    audio.pause();
    revealMovie();
    if (!isFull() && needsScroll()) player.scrollIntoView({block:'start',behavior:'instant'});
    try {
      if (typeof t === 'number') video.currentTime = t;
      await video.play();
    } catch (e) {
      if (e.name !== 'AbortError') $('.error').hidden = false;
    }
  }
  function toggleMovie() {
    if (video.paused) playFrom();
    else video.pause();
  }
  for (const link of [start, ...document.querySelectorAll('a[data-time]')]) {
    link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      playFrom(Number(link.dataset.time || 0));
      toggle.focus({preventScroll:true});
    });
  }
  toggle.addEventListener('click',toggleMovie);
  video.addEventListener('click',toggleMovie);
  video.addEventListener('play', () => { audio.pause(); revealMovie(); });
  function showCover() {
    video.pause();
    player.classList.remove('started');
    $('.film-title').hidden = true;
  }
  $('.return').addEventListener('click', () => {
    showCover();
    video.currentTime = 0;
    start.focus({preventScroll:true});
    document.querySelector('#top').scrollIntoView();
  });
  video.addEventListener('ended', () => { if (!isFull()) showCover(); });
  seek.addEventListener('input', () => {
    revealMovie();
    video.currentTime = Number(seek.value);
    sync();
  });
  mute.addEventListener('click', () => {
    if (video.volume === 0) video.volume = 1;
    video.muted = !video.muted;
    sync();
  });
  expand.addEventListener('click', async () => {
    try {
      if (isFull()) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else document.webkitExitFullscreen();
      } else {
        if (!player.classList.contains('started')) playFrom(0);
        if (player.requestFullscreen) await player.requestFullscreen();
        else if (player.webkitRequestFullscreen) player.webkitRequestFullscreen();
        else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      }
    } catch { video.controls = true; }
  });
  for (const event of ['play','pause','timeupdate','volumechange','loadedmetadata','ended','seeked']) video.addEventListener(event,sync);
  for (const event of ['fullscreenchange','webkitfullscreenchange']) document.addEventListener(event,sync);
  function syncAudio() {
    listen.classList.toggle('active',!audio.paused);
    listen.querySelector('span:nth-child(2)').textContent = audio.paused ? 'Hear the bandaged bow' : 'Pause Movement I';
    listen.querySelector('time').textContent = stamp(audio.paused && (audio.ended || !audio.currentTime) ? 12 : audio.currentTime);
  }
  listen.addEventListener('click', async () => {
    if (!audio.paused) { audio.pause(); return; }
    video.pause();
    try { await audio.play(); }
    catch { $('.audio-error').hidden = false; }
  });
  for (const event of ['play','pause','timeupdate','ended']) audio.addEventListener(event,syncAudio);
  const viewer = $('dialog');
  if (viewer.showModal) {
    const detail = viewer.querySelector('img');
    const close = () => viewer.close();
    viewer.addEventListener('click',close);
    document.querySelectorAll('.photo').forEach(link => link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      detail.src = link.href;
      detail.alt = link.querySelector('img').alt;
      viewer.showModal();
    }));
  }
  sync();
  player.classList.add('enhanced');
  video.controls = false;
  controls.hidden = false;
  audio.controls = false;
  listen.hidden = false;
  if (!player.requestFullscreen && !player.webkitRequestFullscreen && !video.webkitEnterFullscreen) expand.hidden = true;
})();
