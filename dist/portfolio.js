// Native controls remain the fallback until the controls below the picture are ready.
const recordings = [...document.querySelectorAll('.exhibition-work video')];
const clock = seconds => {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};
recordings.forEach(recording => {
  const player = recording.closest('.portfolio-player');
  const title = recording.getAttribute('aria-label');
  const controls = document.createElement('div');
  controls.className = 'video-controls';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', `Video controls: ${title}`);
  controls.innerHTML = '<button type="button" class="video-play">Play</button>'
    + '<span class="video-time" aria-hidden="true">0:00 / 0:00</span>'
    + '<input class="video-seek" type="range" min="0" max="0" step="0.1" value="0" disabled>'
    + '<button type="button" class="video-mute">Mute</button>'
    + '<input class="video-volume" type="range" min="0" max="1" step="0.05" value="1">'
    + '<button type="button" class="video-fullscreen">Fullscreen</button>';
  const play = controls.querySelector('.video-play');
  const time = controls.querySelector('.video-time');
  const seek = controls.querySelector('.video-seek');
  const mute = controls.querySelector('.video-mute');
  const volume = controls.querySelector('.video-volume');
  const fullscreen = controls.querySelector('.video-fullscreen');
  const status = document.createElement('p');
  status.className = 'video-status';
  status.setAttribute('role', 'status');
  seek.setAttribute('aria-label', `Seek ${title}`);
  volume.setAttribute('aria-label', `Volume for ${title}`);
  const refresh = () => {
    const duration = Number.isFinite(recording.duration) ? recording.duration : 0;
    play.textContent = recording.paused ? 'Play' : 'Pause';
    play.setAttribute('aria-label', `${recording.paused ? 'Play' : 'Pause'} ${title}`);
    time.textContent = `${clock(recording.currentTime)} / ${clock(duration)}`;
    seek.disabled = !duration;
    seek.max = duration;
    seek.value = recording.currentTime;
    seek.setAttribute('aria-valuetext', `${clock(recording.currentTime)} of ${clock(duration)}`);
    mute.textContent = recording.muted || recording.volume === 0 ? 'Unmute' : 'Mute';
    mute.setAttribute('aria-label', `${mute.textContent} ${title}`);
    volume.value = recording.muted ? 0 : recording.volume;
    volume.setAttribute('aria-valuetext', `${Math.round(Number(volume.value) * 100)} percent`);
    fullscreen.textContent = document.fullscreenElement === player ? 'Exit fullscreen' : 'Fullscreen';
  };
  const toggle = () => {
    status.textContent = '';
    if (recording.paused) recording.play().catch(() => {
      status.textContent = 'Playback could not start. Try Play again or use the video link below.';
    });
    else recording.pause();
  };
  play.addEventListener('click', toggle);
  recording.addEventListener('click', toggle);
  seek.addEventListener('input', () => {
    if (Number.isFinite(recording.duration)) recording.currentTime = Number(seek.value);
    refresh();
  });
  mute.addEventListener('click', () => {
    const unmute = recording.muted || recording.volume === 0;
    if (unmute && recording.volume === 0) recording.volume = 1;
    recording.muted = !unmute;
    refresh();
  });
  volume.addEventListener('input', () => {
    recording.volume = Number(volume.value);
    recording.muted = recording.volume === 0;
    refresh();
  });
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement === player) await document.exitFullscreen();
      else if (player.requestFullscreen) await player.requestFullscreen();
      else if (recording.webkitEnterFullscreen) recording.webkitEnterFullscreen();
    } catch {
      status.textContent = 'Fullscreen is unavailable in this browser.';
    }
  });
  if (!player.requestFullscreen && !recording.webkitEnterFullscreen) fullscreen.hidden = true;
  document.addEventListener('fullscreenchange', refresh);
  for (const event of ['loadedmetadata', 'durationchange', 'timeupdate', 'play', 'pause', 'ended', 'volumechange']) {
    recording.addEventListener(event, refresh);
  }
  recording.addEventListener('error', () => {
    status.textContent = 'Video unavailable. Use the video link below.';
  });
  recording.tabIndex = 0;
  recording.addEventListener('keydown', event => {
    if (event.key === ' ' || event.key === 'k') { event.preventDefault(); toggle(); }
    if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && Number.isFinite(recording.duration)) {
      event.preventDefault();
      recording.currentTime = Math.min(recording.duration, Math.max(0, recording.currentTime + (event.key === 'ArrowRight' ? 5 : -5)));
    }
    if (event.key === 'm') mute.click();
    if (event.key === 'f') fullscreen.click();
  });
  player.append(controls, status);
  recording.controls = false;
  refresh();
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
