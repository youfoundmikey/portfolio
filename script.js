/* ══════════════════════════════════════
   MIKEY PORTFOLIO — MAIN SITE
   Powered by Supabase
══════════════════════════════════════ */

const SUPABASE_URL = 'https://zqmtyjqwadfaxxbjdleh.supabase.co';
const SUPABASE_KEY = 'sb_publishable_Jk6dflu-TxmJzHZ8_QbNgQ_OD1NOc4E';
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

/* ══ CLOCK ══ */
function updateClock() {
  const now = new Date();
  document.getElementById('clock').textContent =
    [now.getHours(), now.getMinutes(), now.getSeconds()]
      .map(n => String(n).padStart(2,'0')).join(':');
}
updateClock(); setInterval(updateClock, 1000);

/* ══ PANEL SYSTEM ══ */
document.querySelectorAll('.folder').forEach(f =>
  f.addEventListener('click', () => openPanel(f.dataset.section)));
document.querySelectorAll('.panel-close').forEach(btn =>
  btn.addEventListener('click', () => closePanel(btn.dataset.panel)));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('open'));
    document.querySelectorAll('.contact-overlay').forEach(o => o.classList.remove('open'));
    playerPause();
  }
});

function openPanel(section) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('open'));
  const panel = document.getElementById('panel-' + section);
  if (!panel) return;
  panel.classList.add('open');
  panel.scrollTop = 0;
  if (section === 'music') initPlayerPanel();
}
function closePanel(section) {
  document.getElementById('panel-' + section)?.classList.remove('open');
  playerPause();
}

/* ══ CONTACT OVERLAY ══ */
const contactOverlay = document.createElement('div');
contactOverlay.className = 'contact-overlay';
contactOverlay.innerHTML = `
  <div class="contact-overlay-box">
    <button class="contact-overlay-close" id="closeContact">✕</button>
    <h3>CONTACT</h3>
    <form onsubmit="handleOverlayContact(event)">
      <input type="text" placeholder="Your name" required />
      <input type="email" placeholder="your@email.com" required />
      <textarea placeholder="What's up?" rows="4" required></textarea>
      <button type="submit">SEND IT</button>
    </form>
  </div>`;
document.body.appendChild(contactOverlay);
document.getElementById('contactBtn').addEventListener('click', () => contactOverlay.classList.add('open'));
document.getElementById('closeContact').addEventListener('click', () => contactOverlay.classList.remove('open'));
contactOverlay.addEventListener('click', e => { if (e.target === contactOverlay) contactOverlay.classList.remove('open'); });
function handleOverlayContact(e) {
  e.preventDefault();
  contactOverlay.querySelector('form').innerHTML =
    `<p style="font-family:var(--ff-display);font-size:1.6rem;color:#34d399;letter-spacing:.08em">MESSAGE SENT ✓</p>`;
  setTimeout(() => contactOverlay.classList.remove('open'), 2000);
}

/* ══ MUSIC PLAYER STATE ══ */
let musicData = { tracks: [], playlists: [], albums: [], tools: [] };
let currentTrackId = null;
let currentQueue   = [];
let currentQueueIdx = 0;
let shuffle = false;
let repeat  = false;
let currentView = { type: 'all' };
const audio = document.getElementById('audioEl');

/* ══ LOAD ALL DATA FROM SUPABASE ══ */
async function loadSiteData() {
  const [
    { data: tracks },
    { data: playlists },
    { data: ptRows },
    { data: albums },
    { data: atRows },
    { data: tools },
    { data: design },
    { data: fits },
    { data: pins },
    { data: settings },
  ] = await Promise.all([
    sb.from('tracks').select('*').order('sort_order'),
    sb.from('playlists').select('*').order('sort_order'),
    sb.from('playlist_tracks').select('*').order('sort_order'),
    sb.from('albums').select('*').order('sort_order'),
    sb.from('album_tracks').select('*').order('sort_order'),
    sb.from('music_tools').select('*').order('id'),
    sb.from('design_items').select('*').order('sort_order'),
    sb.from('fits').select('*').order('sort_order'),
    sb.from('inspo_pins').select('*').order('sort_order'),
    sb.from('settings').select('*'),
  ]);

  musicData = {
    tracks: (tracks || []).map(t => ({ ...t, src: t.src_url })),
    playlists: (playlists || []).map(pl => ({
      ...pl,
      tracks: (ptRows || [])
        .filter(r => r.playlist_id === pl.id)
        .sort((a,b) => a.sort_order - b.sort_order)
        .map(r => r.track_id)
    })),
    albums: (albums || []).map(al => ({
      ...al,
      tracks: (atRows || [])
        .filter(r => r.album_id === al.id)
        .sort((a,b) => a.sort_order - b.sort_order)
        .map(r => r.track_id)
    })),
    tools: (tools || []).map(t => t.name),
  };

  /* Profile photo */
  const photo = (settings || []).find(s => s.key === 'profile_photo')?.value;
  if (photo) {
    const el  = document.getElementById('avatarEl');
    const txt = document.getElementById('avatarPlaceholderText');
    el.style.cssText = `background-image:url(${photo});background-size:cover;background-position:center top`;
    if (txt) txt.style.display = 'none';
  }

  renderDesignPanel(design   || []);
  renderFitsPanel  (fits     || []);
  renderInspoPins  (pins     || []);
}

/* ══ RENDER DESIGN PANEL ══ */
const DC_SIZES = ['dc-large','','','dc-wide','',''];
function renderDesignPanel(items) {
  const el = document.getElementById('designCollage');
  if (!el) return;
  if (!items.length) { el.innerHTML = '<p style="color:#aaa;padding:1rem;font-size:.85rem">No design work yet — add some in Admin.</p>'; return; }
  el.innerHTML = items.map((d, i) => {
    const sizeClass = DC_SIZES[i] || '';
    const bg = d.img_url ? `background-image:url(${d.img_url});background-size:cover;background-position:center` : `background:${d.color}`;
    return `<div class="dc-item ${sizeClass}" style="${bg}">
      <div class="gallery-overlay">
        <span class="gallery-cat">${d.cat || ''}</span>
        <h4>${d.title || d.label || ''}</h4>
        <p>${d.description || ''}</p>
      </div>
    </div>`;
  }).join('');
  // re-attach tilt
  el.querySelectorAll('.dc-item').forEach(item => {
    item.addEventListener('mousemove', e => {
      const r = item.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width  - 0.5) * 12;
      const y = ((e.clientY - r.top)  / r.height - 0.5) * 12;
      item.style.transform = `perspective(500px) rotateY(${x}deg) rotateX(${-y}deg) scale(1.04)`;
    });
    item.addEventListener('mouseleave', () => item.style.transform = '');
  });
}

/* ══ RENDER FITS PANEL ══ */
function renderFitsPanel(fits) {
  const el = document.getElementById('fitsGrid');
  if (!el) return;
  if (!fits.length) { el.innerHTML = '<p style="color:#aaa;padding:1rem;font-size:.85rem">No fits yet — add some in Admin.</p>'; return; }
  el.innerHTML = fits.map(f => {
    const bg = f.img_url
      ? `background-image:url(${f.img_url});background-size:cover;background-position:center top`
      : `background:${f.color}`;
    return `<div class="fit-card" style="${bg}">
      ${!f.img_url ? `<div class="fit-placeholder"><span>📸<br>Add Photo</span></div>` : ''}
      <div class="fit-meta">
        <span class="fit-tag">${f.tag || ''}</span>
        <p>${f.name || ''}</p>
      </div>
    </div>`;
  }).join('');
}

/* ══ RENDER INSPO PINS ══ */
function renderInspoPins(pins) {
  const el = document.getElementById('pinBoard');
  if (!el) return;
  if (!pins.length) { el.innerHTML = '<p style="color:#aaa;padding:1rem;font-size:.85rem">No pins yet — add some in Admin.</p>'; return; }

  const heights = [220,310,260,180,290,240,200,340,210,270,190,250,220,300];
  el.innerHTML = pins.map((p, i) => `
    <div class="pin" data-cat="${p.cat}">
      <div class="pin-img" style="height:${heights[i % heights.length]}px; background:${p.color}">
        <div class="pin-emoji">${p.emoji || '✦'}</div>
      </div>
      <div class="pin-body">
        <span class="pin-cat" style="--pc:${p.color}">${p.cat}</span>
        <p>${p.text || ''}</p>
      </div>
      <button class="pin-heart" aria-label="like">♡</button>
    </div>`).join('');

  // Re-attach heart listeners
  el.querySelectorAll('.pin-heart').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const liked = btn.classList.toggle('liked');
      btn.textContent = liked ? '♥' : '♡';
      btn.style.color = '#e05';
      if (liked) btn.animate([{transform:'scale(1.4)'},{transform:'scale(1)'}],
        {duration:300, easing:'cubic-bezier(0.34,1.56,0.64,1)'});
    });
  });

  // Re-attach filter listeners
  document.querySelectorAll('.board-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.board-filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      el.querySelectorAll('.pin').forEach(pin =>
        pin.classList.toggle('hidden', f !== 'all' && pin.dataset.cat !== f));
    });
  });
}

/* ══ MUSIC PLAYER ══ */
function initPlayerPanel() {
  renderSidebar();
  renderView({ type: 'all' });
  syncNowPlayingBar();
}

function renderSidebar() {
  const md = musicData;
  const toolsEl = document.getElementById('toolTags');
  if (toolsEl) toolsEl.innerHTML = (md.tools||[]).map(t => `<span class="ps-tag">${t}</span>`).join('');

  const plNav = document.getElementById('playlistNav');
  if (plNav) plNav.innerHTML = (md.playlists||[]).map(pl =>
    `<button class="ps-sub-item" data-view="playlist" data-id="${pl.id}" style="border-left:3px solid ${pl.color}">
      ${pl.name} <small style="opacity:.5">(${pl.tracks.length})</small>
    </button>`).join('');

  const alNav = document.getElementById('albumNav');
  if (alNav) alNav.innerHTML = (md.albums||[]).map(al =>
    `<button class="ps-sub-item" data-view="album" data-id="${al.id}" style="border-left:3px solid ${al.color}">
      ${al.name} <small style="opacity:.5">${al.year||''}</small>
    </button>`).join('');

  document.querySelectorAll('.ps-item').forEach(btn =>
    btn.addEventListener('click', () => renderView({ type: btn.dataset.view })));
  document.querySelectorAll('.ps-sub-item').forEach(btn =>
    btn.addEventListener('click', () => renderView({ type: btn.dataset.view, id: btn.dataset.id })));
}

function renderView(view) {
  currentView = view;
  const md  = musicData;
  const container = document.getElementById('playerView');
  if (!container) return;

  document.querySelectorAll('.ps-item,.ps-sub-item').forEach(b => b.classList.remove('active'));
  if (view.type === 'all') document.querySelector('.ps-item[data-view="all"]')?.classList.add('active');
  else document.querySelector(`.ps-sub-item[data-view="${view.type}"][data-id="${view.id}"]`)?.classList.add('active');

  let title, color, icon, tracks = [], subtitle = '';
  if (view.type === 'all') {
    title = 'All Tracks'; color = '#C9B8E8'; icon = '♪';
    tracks = md.tracks || [];
    subtitle = `${tracks.length} track${tracks.length !== 1 ? 's' : ''}`;
  } else if (view.type === 'playlist') {
    const pl = (md.playlists||[]).find(p => p.id === view.id);
    if (!pl) return;
    title = pl.name; color = pl.color; icon = '≡';
    tracks = (pl.tracks||[]).map(id => (md.tracks||[]).find(t => t.id === id)).filter(Boolean);
    subtitle = `Playlist · ${tracks.length} track${tracks.length !== 1 ? 's' : ''}`;
  } else if (view.type === 'album') {
    const al = (md.albums||[]).find(a => a.id === view.id);
    if (!al) return;
    title = al.name; color = al.color; icon = '◉';
    tracks = (al.tracks||[]).map(id => (md.tracks||[]).find(t => t.id === id)).filter(Boolean);
    subtitle = `Album · ${al.year||''} · ${tracks.length} track${tracks.length !== 1 ? 's' : ''}`;
  }

  if (!tracks.length) {
    container.innerHTML = `
      <div class="pv-header">
        <div class="pv-art" style="background:${color}">${icon}</div>
        <div class="pv-meta"><h2>${title}</h2><p>${subtitle}</p></div>
      </div>
      <div class="pv-empty"><span>♪</span><p>No tracks yet.<br>Upload music from <strong>/admin</strong>.</p></div>`;
    return;
  }

  container.innerHTML = `
    <div class="pv-header">
      <div class="pv-art" style="background:${color}">${icon}</div>
      <div class="pv-meta">
        <h2>${title}</h2><p>${subtitle}</p>
        <button class="pv-play-all" id="pvPlayAll">▶ Play All</button>
      </div>
    </div>
    <div class="pv-track-list">
      ${tracks.map((t,i) => `
        <div class="pv-track ${t.id === currentTrackId ? 'playing' : ''}" data-id="${t.id}">
          <span class="pv-track-num">${t.id === currentTrackId ? '♪' : i+1}</span>
          <div class="pv-track-bar" style="background:${t.color}"></div>
          <div class="pv-track-info"><h4>${t.title}</h4><span>${t.genre} · ${t.year}</span></div>
          <span class="pv-track-dur">${t.src_url ? '' : '—'}</span>
          <button class="pv-track-opts" data-id="${t.id}">···</button>
        </div>`).join('')}
    </div>`;

  document.getElementById('pvPlayAll')?.addEventListener('click', () => playQueue(tracks, 0));
  container.querySelectorAll('.pv-track').forEach((row, i) => {
    row.addEventListener('click', e => {
      if (e.target.classList.contains('pv-track-opts')) return;
      playQueue(tracks, i);
    });
  });
}

/* ── Playback ── */
function playQueue(tracks, idx) {
  currentQueue = tracks; currentQueueIdx = idx;
  playTrack(tracks[idx]);
}

let simInterval = null;
let simProgress = 0;

function playTrack(track) {
  if (!track) return;
  currentTrackId = track.id;
  clearInterval(simInterval);

  if (track.src_url) {
    audio.src = track.src_url;
    audio.play().catch(() => {});
  } else {
    audio.pause(); audio.src = '';
    simProgress = 0;
    const dur = 220;
    simInterval = setInterval(() => {
      simProgress++;
      document.getElementById('npFill').style.width = Math.min((simProgress/dur)*100, 100) + '%';
      document.getElementById('npCurrent').textContent  = fmtTime(simProgress);
      document.getElementById('npDuration').textContent = fmtTime(dur);
      if (simProgress >= dur) { clearInterval(simInterval); skipNext(); }
    }, 1000);
  }

  document.getElementById('npPlay').textContent  = '⏸';
  document.getElementById('npTitle').textContent = track.title;
  document.getElementById('npSub').textContent   = track.genre;
  document.getElementById('npArt').style.background = track.color;
  document.getElementById('npArt').textContent   = '♪';
  renderView(currentView);
}

function playerPause() {
  audio.pause(); clearInterval(simInterval);
  document.getElementById('npPlay').textContent = '▶';
}

function fmtTime(s) {
  return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
}

audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  document.getElementById('npFill').style.width = (audio.currentTime/audio.duration*100) + '%';
  document.getElementById('npCurrent').textContent  = fmtTime(Math.floor(audio.currentTime));
  document.getElementById('npDuration').textContent = fmtTime(Math.floor(audio.duration));
});
audio.addEventListener('ended', skipNext);

document.getElementById('npBar')?.addEventListener('click', e => {
  if (!audio.duration) return;
  const r = e.currentTarget.getBoundingClientRect();
  audio.currentTime = ((e.clientX - r.left) / r.width) * audio.duration;
});

document.getElementById('npPlay')?.addEventListener('click', () => {
  if (audio.src) {
    audio.paused ? audio.play() : audio.pause();
    document.getElementById('npPlay').textContent = audio.paused ? '▶' : '⏸';
  } else if (simInterval) {
    clearInterval(simInterval); simInterval = null;
    document.getElementById('npPlay').textContent = '▶';
  } else if (currentQueue.length) {
    playTrack(currentQueue[currentQueueIdx]);
  }
});

function skipNext() {
  if (!currentQueue.length) return;
  if (repeat) { playTrack(currentQueue[currentQueueIdx]); return; }
  const next = shuffle
    ? Math.floor(Math.random() * currentQueue.length)
    : (currentQueueIdx + 1) % currentQueue.length;
  currentQueueIdx = next; playTrack(currentQueue[next]);
}
function skipPrev() {
  if (!currentQueue.length) return;
  if (audio.currentTime > 3) { audio.currentTime = 0; return; }
  const prev = shuffle
    ? Math.floor(Math.random() * currentQueue.length)
    : (currentQueueIdx - 1 + currentQueue.length) % currentQueue.length;
  currentQueueIdx = prev; playTrack(currentQueue[prev]);
}

document.getElementById('npNext')?.addEventListener('click', skipNext);
document.getElementById('npPrev')?.addEventListener('click', skipPrev);
document.getElementById('npShuffle')?.addEventListener('click', function() {
  shuffle = !shuffle; this.classList.toggle('active', shuffle);
});
document.getElementById('npRepeat')?.addEventListener('click', function() {
  repeat = !repeat; this.classList.toggle('active', repeat);
});
document.getElementById('npVol')?.addEventListener('input', function() { audio.volume = this.value; });

function syncNowPlayingBar() {
  if (!currentTrackId) return;
  const t = musicData.tracks.find(t => t.id === currentTrackId);
  if (t) document.getElementById('npTitle').textContent = t.title;
}

/* ══ PARALLAX ══ */
document.addEventListener('mousemove', e => {
  const x = e.clientX / window.innerWidth  - 0.5;
  const y = e.clientY / window.innerHeight - 0.5;
  document.querySelectorAll('.folder').forEach((f, i) => {
    const d = 0.6 + (i % 3) * 0.3;
    f.style.transform = `translate(${x*d*10}px,${y*d*8}px)`;
  });
});

/* ══ BOOT ══ */
loadSiteData();
