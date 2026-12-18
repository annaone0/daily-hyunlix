(() => {
  'use strict';
  const root = document.querySelector('#sweet-wall');
  if (!root) return;
  const figures = [...root.querySelectorAll('[data-pin-index]')].sort((a, b) => Number(a.dataset.pinIndex) - Number(b.dataset.pinIndex));
  const playButton = root.querySelector('[data-wall-play]');
  const fullscreenButton = root.querySelector('[data-wall-fullscreen]');
  const status = root.querySelector('[data-wall-status]');
  const players = figures.map(figure => ({
    figure, video: figure.querySelector('video'),
    button: figure.querySelector('[data-video-toggle]'),
    pausedByVisitor: false, failed: false, blocked: false
  }));
  let pausedByVisitor = false;
  let loading = true;
  let wallInView = true;

  function updateControls() {
    const available = players.filter(player => !player.failed);
    const playing = available.filter(player => !player.video.paused).length;
    const failures = players.length - available.length;
    const wantsPause = !pausedByVisitor && available.some(player => !player.pausedByVisitor && !player.blocked);
    playButton.textContent = wantsPause ? 'Pause all' : 'Play all';
    playButton.setAttribute('aria-label', wantsPause ? 'Pause all videos' : 'Play all videos');
    playButton.setAttribute('aria-pressed', String(wantsPause));
    playButton.disabled = available.length === 0;
    if (loading) status.textContent = 'Loading 10 videos';
    else if (failures) status.textContent = `${playing} playing · ${failures} available via original links`;
    else if (playing) status.textContent = `${playing} playing · muted loops`;
    else if (available.some(player => player.blocked)) status.textContent = 'Select Play all to start.';
    else status.textContent = 'Paused · 10 videos';
    for (const player of players) {
      const paused = player.video.paused;
      const number = String(Number(player.figure.dataset.pinIndex) + 1).padStart(2, '0');
      player.figure.dataset.playing = String(!paused);
      player.figure.classList.toggle('is-blocked', player.blocked);
      player.button.textContent = paused ? 'Play' : 'Pause';
      player.button.setAttribute('aria-label', `${paused ? 'Play' : 'Pause'} video ${number}`);
      player.button.setAttribute('aria-pressed', String(!paused));
      player.button.disabled = player.failed;
    }
  }

  function showFailure(player) {
    if (player.failed) return;
    player.failed = true;
    player.figure.dataset.state = 'unavailable';
    player.video.pause();
    const note = document.createElement('p');
    note.className = 'sweet-video-fallback';
    note.textContent = 'This clip is unavailable here. Use the original link to watch it.';
    player.figure.append(note);
    updateControls();
  }

  async function play(player) {
    if (player.failed || pausedByVisitor || player.pausedByVisitor || document.hidden || !wallInView) return;
    player.video.muted = true;
    try {
      await player.video.play();
      player.blocked = false;
    } catch (error) {
      // A later pause/load may abort a pending play without being a playback failure.
      if (error.name === 'NotAllowedError') player.blocked = true;
      else if (error.name === 'NotSupportedError') showFailure(player);
    }
    updateControls();
  }

  for (const player of players) {
    player.video.muted = true;
    player.video.defaultMuted = true;
    player.video.addEventListener('playing', () => {
      player.blocked = false;
      player.figure.dataset.state = 'ready';
      updateControls();
    });
    player.video.addEventListener('pause', updateControls);
    player.video.addEventListener('error', () => showFailure(player));
    player.video.addEventListener('canplay', () => play(player));
    player.button.addEventListener('click', () => {
      if (player.video.paused) {
        if (pausedByVisitor) {
          // Resuming a single work must leave every other work paused.
          for (const other of players) other.pausedByVisitor = true;
        }
        pausedByVisitor = false;
        player.pausedByVisitor = false;
        player.blocked = false;
        play(player);
      } else {
        player.pausedByVisitor = true;
        player.video.pause();
      }
      updateControls();
    });
  }

  playButton.addEventListener('click', () => {
    const shouldPlay = playButton.textContent === 'Play all';
    pausedByVisitor = !shouldPlay;
    for (const player of players) {
      player.pausedByVisitor = false;
      player.blocked = false;
      if (shouldPlay) play(player);
      else player.video.pause();
    }
    updateControls();
  });

  document.addEventListener('visibilitychange', () => {
    for (const player of players) {
      if (document.hidden) player.video.pause();
      else play(player);
    }
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      wallInView = entry.isIntersecting;
      for (const player of players) {
        if (wallInView) play(player);
        else player.video.pause();
      }
    });
    observer.observe(root);
  }
  let scrollScheduled = false;
  function galleryFocus() {
    scrollScheduled = false;
    const bounds = root.getBoundingClientRect();
    document.body.classList.toggle('sweet-gallery-active', bounds.top < innerHeight * .7 && bounds.bottom > innerHeight * .3);
  }
  function scheduleGalleryFocus() {
    if (!scrollScheduled) { scrollScheduled = true; requestAnimationFrame(galleryFocus); }
  }
  window.addEventListener('scroll', scheduleGalleryFocus, { passive: true });
  window.addEventListener('resize', scheduleGalleryFocus, { passive: true });
  galleryFocus();

  if (!root.requestFullscreen || !document.fullscreenEnabled) fullscreenButton.hidden = true;
  else {
    fullscreenButton.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement === root) await document.exitFullscreen();
        else await root.requestFullscreen();
      } catch (_) { status.textContent = 'Full screen is unavailable in this browser.'; }
    });
    document.addEventListener('fullscreenchange', () => {
      const fullscreen = document.fullscreenElement === root;
      fullscreenButton.textContent = fullscreen ? 'Exit full screen' : 'Full screen';
      fullscreenButton.setAttribute('aria-pressed', String(fullscreen));
    });
  }

  async function load() {
    try {
      const response = await fetch('./assets/sweet-gallery.json?v=20261218-section-order');
      if (!response.ok) throw new Error('Gallery metadata unavailable');
      const { clips } = await response.json();
      if (!Array.isArray(clips) || clips.length !== players.length) throw new Error('Gallery metadata incomplete');
      for (const [index, player] of players.entries()) {
        try {
          const clip = clips[index];
          const source = new URL(clip.src);
          const poster = new URL(clip.poster);
          if (clip.id !== player.figure.querySelector('a[href*="pinterest.com/pin/"]').href.match(/\/pin\/(\d+)/)?.[1]
            || source.protocol !== 'https:' || source.hostname !== 'v1.pinimg.com' || !source.pathname.endsWith('.mp4')
            || poster.protocol !== 'https:' || poster.hostname !== 'i.pinimg.com') throw new Error('Invalid clip');
          player.video.poster = poster.href;
          player.video.width = clip.width;
          player.video.height = clip.height;
          player.video.src = source.href;
          player.video.load();
          play(player);
        } catch (_) {
          showFailure(player);
        }
      }
    } catch (_) {
      players.forEach(showFailure);
    } finally {
      loading = false;
      updateControls();
    }
  }
  updateControls();
  load();
})();
