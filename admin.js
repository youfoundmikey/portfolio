/* ══════════════════════════════════════
   MIKEY ADMIN PANEL
   Password: mikey2025  (change in ADMIN_PASS below)
══════════════════════════════════════ */
const ADMIN_PASS = 'mikey2025';

/* ── Auth ── */
const loginScreen = document.getElementById('loginScreen');
const adminShell  = document.getElementById('adminShell');

if (sessionStorage.getItem('mikey_admin') === '1') unlock();

document.getElementById('loginForm').addEventListener('submit', e => {
  e.preventDefault();
  if (document.getElementById('passwordInput').value === ADMIN_PASS) {
    sessionStorage.setItem('mikey_admin', '1');
    unlock();
  } else {
    document.getElementById('loginErr').textContent = 'Wrong password. Try again.';
    document.getElementById('passwordInput').value = '';
    document.getElementById('passwordInput').focus();
  }
});

function unlock() {
  loginScreen.classList.add('hidden');
  adminShell.classList.remove('hidden');
  initAdmin();
}

document.getElementById('logoutBtn').addEventListener('click', () => {
  sessionStorage.removeItem('mikey_admin');
  location.reload();
});

/* ── Tab navigation ── */
document.querySelectorAll('.an-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.an-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
  });
});

/* ── Data helpers ── */
const DEFAULTS = {
  music: {
    tools: ['FL Studio','Ableton','Logic Pro','808s','Sample Flipping','Vocal Chops'],
    playlists: [
      { id:'pl1', name:'Chill Wave', color:'#FFB5C8', tracks:[] },
      { id:'pl2', name:'Late Nights', color:'#C9B8E8', tracks:[] },
    ],
    albums: [
      { id:'al1', name:'Vol. 1', color:'#B5EAD7', year:'2024', tracks:[] },
    ],
    tracks: [
      { id:'t1', title:'Soft Noise',     genre:'Lo-fi / Ambient',       year:'2024', color:'#FFB5C8', src:null },
      { id:'t2', title:'Golden Hour',     genre:'R&B / Soul',            year:'2024', color:'#B5EAD7', src:null },
      { id:'t3', title:'Lavender Dreams', genre:'Trap / Experimental',   year:'2023', color:'#FFD4B2', src:null },
      { id:'t4', title:'Midnight Haze',   genre:'Alternative / Chill',   year:'2023', color:'#C9B8E8', src:null },
      { id:'t5', title:'Neon Peach',      genre:'Hyperpop / Electronic', year:'2023', color:'#FFF1A8', src:null },
    ]
  },
  design: [
    { id:'d1', label:'Branding',    cat:'BRANDING',   color:'#FFB5C8', img:null, title:'Soft Studio',     desc:'Full identity system' },
    { id:'d2', label:'EP Artwork',  cat:'COVER ART',  color:'#B5EAD7', img:null, title:'EP Artwork',      desc:'Visual rollout' },
    { id:'d3', label:'Event Flyer', cat:'PRINT',       color:'#FFD4B2', img:null, title:'Event Flyers',    desc:'Posters & promo' },
    { id:'d4', label:'App Design',  cat:'DIGITAL/UI',  color:'#C9B8E8', img:null, title:'App Concepts',    desc:'Mobile UI concepts' },
    { id:'d5', label:'Type Work',   cat:'TYPOGRAPHY',  color:'#FFF1A8', img:null, title:'Type Exploration', desc:'Experimental lettering' },
    { id:'d6', label:'Retouching',  cat:'PHOTO EDIT',  color:'#B5D8F7', img:null, title:'Photo Editing',   desc:'Retouching & color' },
  ],
  fits: [
    { id:'f1', tag:'CASUAL', name:'The Everyday Fit', img:null, color:'#FFB5C8' },
    { id:'f2', tag:'EVENT',  name:'When I Pull Up',   img:null, color:'#C9B8E8' },
    { id:'f3', tag:'STUDIO', name:'In the Lab',       img:null, color:'#B5EAD7' },
    { id:'f4', tag:'NIGHT',  name:'After Hours',      img:null, color:'#FFD4B2' },
    { id:'f5', tag:'VIBES',  name:'Just Existing',    img:null, color:'#B5D8F7' },
  ],
  inspo: [
    { id:'i1', emoji:'🎹', cat:'music',   color:'#FFB5C8', text:'Late night sessions with no plan.' },
    { id:'i2', emoji:'🧥', cat:'fashion', color:'#C9B8E8', text:'Oversized silhouettes. Always.' },
    { id:'i3', emoji:'🎬', cat:'film',    color:'#FFF1A8', text:'A24 does something to the soul.' },
    { id:'i4', emoji:'🖋️', cat:'design',  color:'#B5EAD7', text:'Typography is just vibes in font form.' },
    { id:'i5', emoji:'☕', cat:'life',    color:'#FFD4B2', text:'Morning coffee. Sacred.' },
    { id:'i6', emoji:'🎧', cat:'music',   color:'#B5D8F7', text:'Frank Ocean proved you don\'t have to rush greatness.' },
  ],
  profilePhoto: null,
};

function getStore(key) {
  try { return JSON.parse(localStorage.getItem('mikey_' + key)) ?? DEFAULTS[key]; }
  catch { return DEFAULTS[key]; }
}
function setStore(key, val) { localStorage.setItem('mikey_' + key, JSON.stringify(val)); }

let state = {};

function initAdmin() {
  state.music   = getStore('music');
  state.design  = getStore('design');
  state.fits    = getStore('fits');
  state.inspo   = getStore('inspo');
  state.photo   = getStore('profilePhoto');

  initProfile();
  initMusic();
  initDesign();
  initFits();
  initInspo();
}

/* ── Save All ── */
document.getElementById('saveAllBtn').addEventListener('click', saveAll);

function saveAll() {
  setStore('music',        state.music);
  setStore('design',       state.design);
  setStore('fits',         state.fits);
  setStore('inspo',        state.inspo);
  setStore('profilePhoto', state.photo);
  showToast();
}

function showToast() {
  const t = document.getElementById('saveToast');
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

/* ══════ PROFILE ══════ */
function initProfile() {
  const preview = document.getElementById('photoPreview');
  const input   = document.getElementById('photoInput');

  if (state.photo) {
    preview.innerHTML = `<img src="${state.photo}" alt="Profile" />`;
  }

  input.addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      state.photo = ev.target.result;
      preview.innerHTML = `<img src="${state.photo}" alt="Profile" />`;
    };
    reader.readAsDataURL(file);
  });

  preview.addEventListener('click', () => input.click());
}

/* ══════ MUSIC ══════ */
let editingTrackId = null;
let pendingAudioBlob = null;

function initMusic() {
  renderTrackLibrary();
  renderPlaylistAdmin();
  renderAlbumAdmin();
  renderToolChips();

  document.getElementById('addTrackBtn').addEventListener('click', openTrackModal);
  document.getElementById('addPlaylistBtn').addEventListener('click', () => {
    const pl = { id:'pl'+Date.now(), name:'New Playlist', color:'#FFB5C8', tracks:[] };
    state.music.playlists.push(pl);
    renderPlaylistAdmin();
  });
  document.getElementById('addAlbumBtn').addEventListener('click', () => {
    const al = { id:'al'+Date.now(), name:'New Album', color:'#B5EAD7', year:new Date().getFullYear()+'', tracks:[] };
    state.music.albums.push(al);
    renderAlbumAdmin();
  });
  document.getElementById('addToolBtn').addEventListener('click', () => {
    const v = document.getElementById('toolInput').value.trim();
    if (!v) return;
    state.music.tools.push(v);
    document.getElementById('toolInput').value = '';
    renderToolChips();
  });
  document.getElementById('toolInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); document.getElementById('addToolBtn').click(); }
  });

  // Track modal
  document.getElementById('cancelTrackBtn').addEventListener('click', closeTrackModal);
  document.getElementById('saveTrackBtn').addEventListener('click', saveTrack);
  document.getElementById('trackFileDrop').addEventListener('click', () =>
    document.getElementById('trackFileInput').click());
  document.getElementById('trackFileInput').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    pendingAudioBlob = null;
    const reader = new FileReader();
    reader.onload = ev => {
      pendingAudioBlob = ev.target.result;
      const drop = document.getElementById('trackFileDrop');
      drop.classList.add('has-file');
      document.getElementById('trackFileLabel').textContent = '✓ ' + file.name;
    };
    reader.readAsDataURL(file);
  });
}

function renderTrackLibrary() {
  const el = document.getElementById('trackLibrary');
  el.innerHTML = (state.music.tracks||[]).map(t => `
    <div class="track-admin-row" data-id="${t.id}">
      <div class="tar-color" style="background:${t.color}"></div>
      <div class="tar-info">
        <strong>${t.title}</strong>
        <span>${t.genre} · ${t.year}</span>
        ${t.src ? '<span class="tar-has-audio">● Audio loaded</span>' : ''}
      </div>
      <div class="tar-actions">
        <button class="small-btn ghost" data-edit="${t.id}">Edit</button>
        <button class="small-btn danger" data-del="${t.id}">✕</button>
      </div>
    </div>`).join('');

  el.querySelectorAll('[data-edit]').forEach(btn =>
    btn.addEventListener('click', () => openTrackModal(btn.dataset.edit)));
  el.querySelectorAll('[data-del]').forEach(btn =>
    btn.addEventListener('click', () => {
      if (confirm('Delete this track?')) {
        state.music.tracks = state.music.tracks.filter(t => t.id !== btn.dataset.del);
        // Also remove from playlists/albums
        state.music.playlists.forEach(p => p.tracks = p.tracks.filter(id => id !== btn.dataset.del));
        state.music.albums.forEach(a => a.tracks = a.tracks.filter(id => id !== btn.dataset.del));
        renderTrackLibrary(); renderPlaylistAdmin(); renderAlbumAdmin();
      }
    }));
}

function openTrackModal(editId) {
  pendingAudioBlob = null;
  document.getElementById('trackModal').classList.add('open');
  const drop = document.getElementById('trackFileDrop');
  drop.classList.remove('has-file');
  document.getElementById('trackFileLabel').textContent = 'Drop .mp3 / .wav here or click';
  document.getElementById('trackFileInput').value = '';

  if (editId && typeof editId === 'string') {
    const t = (state.music.tracks||[]).find(t => t.id === editId);
    if (t) {
      editingTrackId = t.id;
      document.getElementById('trackTitle').value = t.title;
      document.getElementById('trackGenre').value = t.genre;
      document.getElementById('trackYear').value  = t.year;
      document.getElementById('trackColor').value = t.color;
      if (t.src) { drop.classList.add('has-file'); document.getElementById('trackFileLabel').textContent = '✓ Audio loaded'; }
    }
  } else {
    editingTrackId = null;
    document.getElementById('trackTitle').value = '';
    document.getElementById('trackGenre').value = '';
    document.getElementById('trackYear').value  = new Date().getFullYear()+'';
    document.getElementById('trackColor').value = '#FFB5C8';
  }
}

function closeTrackModal() {
  document.getElementById('trackModal').classList.remove('open');
  editingTrackId = null;
}

function saveTrack() {
  const title = document.getElementById('trackTitle').value.trim();
  if (!title) { alert('Track needs a title.'); return; }
  const genre = document.getElementById('trackGenre').value.trim() || 'Original';
  const year  = document.getElementById('trackYear').value.trim()  || new Date().getFullYear()+'';
  const color = document.getElementById('trackColor').value;

  if (editingTrackId) {
    const t = state.music.tracks.find(t => t.id === editingTrackId);
    if (t) { t.title = title; t.genre = genre; t.year = year; t.color = color; if (pendingAudioBlob) t.src = pendingAudioBlob; }
  } else {
    state.music.tracks.push({ id:'t'+Date.now(), title, genre, year, color, src: pendingAudioBlob });
  }
  closeTrackModal();
  renderTrackLibrary();
  renderPlaylistAdmin();
  renderAlbumAdmin();
}

function renderPlaylistAdmin() {
  const el = document.getElementById('playlistAdmin');
  el.innerHTML = (state.music.playlists||[]).map(pl => `
    <div class="playlist-admin-item" data-id="${pl.id}">
      <div class="pai-header">
        <input type="color" class="pa-color" value="${pl.color}" data-id="${pl.id}" style="width:24px;height:24px;border:none;cursor:pointer;border-radius:50%;padding:0" />
        <input type="text" class="pai-name" value="${pl.name}" data-id="${pl.id}" placeholder="Playlist name" />
        <input type="text" class="pa-year" value="${pl.year||''}" data-id="${pl.id}" placeholder="Year" style="width:60px;border:none;border-bottom:1px solid #eee;font-family:var(--ff);font-size:0.8rem;outline:none;background:transparent" />
        <button class="small-btn danger pa-del" data-id="${pl.id}" style="padding:.3rem .6rem;font-size:.7rem">✕</button>
      </div>
      <div class="pai-track-select">
        ${(state.music.tracks||[]).map(t => `
          <div class="pts-chip ${(pl.tracks||[]).includes(t.id)?'selected':''}" data-pl="${pl.id}" data-track="${t.id}">
            ${t.title}
          </div>`).join('')}
      </div>
    </div>`).join('');

  el.querySelectorAll('.pa-color').forEach(inp =>
    inp.addEventListener('input', e => {
      const pl = state.music.playlists.find(p => p.id === e.target.dataset.id);
      if (pl) pl.color = e.target.value;
    }));
  el.querySelectorAll('.pai-name').forEach(inp =>
    inp.addEventListener('input', e => {
      const pl = state.music.playlists.find(p => p.id === e.target.dataset.id);
      if (pl) pl.name = e.target.value;
    }));
  el.querySelectorAll('.pa-year').forEach(inp =>
    inp.addEventListener('input', e => {
      const pl = state.music.playlists.find(p => p.id === e.target.dataset.id);
      if (pl) pl.year = e.target.value;
    }));
  el.querySelectorAll('.pa-del').forEach(btn =>
    btn.addEventListener('click', e => {
      if (!confirm('Delete playlist?')) return;
      state.music.playlists = state.music.playlists.filter(p => p.id !== btn.dataset.id);
      renderPlaylistAdmin();
    }));
  el.querySelectorAll('.pts-chip').forEach(chip =>
    chip.addEventListener('click', () => {
      const pl = state.music.playlists.find(p => p.id === chip.dataset.pl);
      if (!pl) return;
      if (pl.tracks.includes(chip.dataset.track)) {
        pl.tracks = pl.tracks.filter(id => id !== chip.dataset.track);
        chip.classList.remove('selected');
      } else {
        pl.tracks.push(chip.dataset.track);
        chip.classList.add('selected');
      }
    }));
}

function renderAlbumAdmin() {
  const el = document.getElementById('albumAdmin');
  el.innerHTML = (state.music.albums||[]).map(al => `
    <div class="album-admin-item" data-id="${al.id}">
      <div class="pai-header">
        <input type="color" class="al-color" value="${al.color}" data-id="${al.id}" style="width:24px;height:24px;border:none;cursor:pointer;border-radius:50%;padding:0" />
        <input type="text" class="al-name" value="${al.name}" data-id="${al.id}" placeholder="Album name" />
        <input type="text" class="al-year" value="${al.year||''}" data-id="${al.id}" placeholder="Year" style="width:60px;border:none;border-bottom:1px solid #eee;font-family:var(--ff);font-size:0.8rem;outline:none;background:transparent" />
        <button class="small-btn danger al-del" data-id="${al.id}" style="padding:.3rem .6rem;font-size:.7rem">✕</button>
      </div>
      <div class="pai-track-select">
        ${(state.music.tracks||[]).map(t => `
          <div class="pts-chip ${(al.tracks||[]).includes(t.id)?'selected':''}" data-al="${al.id}" data-track="${t.id}">
            ${t.title}
          </div>`).join('')}
      </div>
    </div>`).join('');

  el.querySelectorAll('.al-color').forEach(inp =>
    inp.addEventListener('input', e => {
      const al = state.music.albums.find(a => a.id === e.target.dataset.id);
      if (al) al.color = e.target.value;
    }));
  el.querySelectorAll('.al-name').forEach(inp =>
    inp.addEventListener('input', e => {
      const al = state.music.albums.find(a => a.id === e.target.dataset.id);
      if (al) al.name = e.target.value;
    }));
  el.querySelectorAll('.al-year').forEach(inp =>
    inp.addEventListener('input', e => {
      const al = state.music.albums.find(a => a.id === e.target.dataset.id);
      if (al) al.year = e.target.value;
    }));
  el.querySelectorAll('.al-del').forEach(btn =>
    btn.addEventListener('click', () => {
      if (!confirm('Delete album?')) return;
      state.music.albums = state.music.albums.filter(a => a.id !== btn.dataset.id);
      renderAlbumAdmin();
    }));
  el.querySelectorAll('.pts-chip').forEach(chip =>
    chip.addEventListener('click', () => {
      const al = state.music.albums.find(a => a.id === chip.dataset.al);
      if (!al) return;
      if (al.tracks.includes(chip.dataset.track)) {
        al.tracks = al.tracks.filter(id => id !== chip.dataset.track);
        chip.classList.remove('selected');
      } else {
        al.tracks.push(chip.dataset.track);
        chip.classList.add('selected');
      }
    }));
}

function renderToolChips() {
  const el = document.getElementById('toolChips');
  el.innerHTML = (state.music.tools||[]).map((tool,i) => `
    <span class="tool-chip">
      ${tool}
      <button data-i="${i}" title="Remove">×</button>
    </span>`).join('');
  el.querySelectorAll('button').forEach(btn =>
    btn.addEventListener('click', () => {
      state.music.tools.splice(+btn.dataset.i, 1);
      renderToolChips();
    }));
}

/* ══════ DESIGN ══════ */
function initDesign() {
  renderDesignGrid();
  document.getElementById('addDesignBtn').addEventListener('click', () => {
    state.design.push({ id:'d'+Date.now(), label:'New Item', cat:'WORK', color:'#FFB5C8', img:null, title:'', desc:'' });
    renderDesignGrid();
  });
}

function renderDesignGrid() {
  const el = document.getElementById('designAdminGrid');
  el.innerHTML = state.design.map((d,i) => `
    <div class="dg-card" draggable="true" data-i="${i}">
      <div class="dg-img" style="background:${d.img?'none':d.color}">
        ${d.img ? `<img src="${d.img}" style="width:100%;height:100%;object-fit:cover" />` : ''}
        <div class="dg-img-upload" data-i="${i}">Click to upload image</div>
        <input type="file" accept="image/*" hidden class="dg-img-input" data-i="${i}" />
      </div>
      <div class="dg-body">
        <input type="text" value="${d.cat}" placeholder="Category" class="dg-cat" data-i="${i}" />
        <input type="text" value="${d.title}" placeholder="Title" class="dg-title" data-i="${i}" />
        <div class="dg-body-row">
          <input type="color" value="${d.color}" class="dg-color" data-i="${i}" />
          <button class="small-btn danger dg-del" data-i="${i}" style="padding:.3rem .5rem;font-size:.7rem">✕</button>
        </div>
      </div>
    </div>`).join('');

  el.querySelectorAll('.dg-img-upload').forEach(div =>
    div.addEventListener('click', e => el.querySelectorAll('.dg-img-input')[+div.dataset.i].click()));
  el.querySelectorAll('.dg-img-input').forEach(inp =>
    inp.addEventListener('change', e => {
      const i = +inp.dataset.i; const file = e.target.files[0]; if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => { state.design[i].img = ev.target.result; renderDesignGrid(); };
      reader.readAsDataURL(file);
    }));
  el.querySelectorAll('.dg-cat').forEach(inp =>
    inp.addEventListener('input', e => { state.design[+inp.dataset.i].cat = e.target.value; }));
  el.querySelectorAll('.dg-title').forEach(inp =>
    inp.addEventListener('input', e => { state.design[+inp.dataset.i].title = e.target.value; }));
  el.querySelectorAll('.dg-color').forEach(inp =>
    inp.addEventListener('input', e => { state.design[+inp.dataset.i].color = e.target.value; renderDesignGrid(); }));
  el.querySelectorAll('.dg-del').forEach(btn =>
    btn.addEventListener('click', e => {
      state.design.splice(+btn.dataset.i, 1);
      renderDesignGrid();
    }));

  // Drag to reorder
  let dragFrom = null;
  el.querySelectorAll('.dg-card').forEach(card => {
    card.addEventListener('dragstart', () => { dragFrom = +card.dataset.i; card.classList.add('dragging'); });
    card.addEventListener('dragend',  () => card.classList.remove('dragging'));
    card.addEventListener('dragover', e => { e.preventDefault(); card.classList.add('drag-over'); });
    card.addEventListener('dragleave', () => card.classList.remove('drag-over'));
    card.addEventListener('drop', () => {
      card.classList.remove('drag-over');
      const to = +card.dataset.i;
      if (dragFrom === null || dragFrom === to) return;
      const [item] = state.design.splice(dragFrom, 1);
      state.design.splice(to, 0, item);
      renderDesignGrid();
    });
  });
}

/* ══════ FITS ══════ */
function initFits() {
  renderFitsGrid();
  document.getElementById('addFitBtn').addEventListener('click', () => {
    const colors = ['#FFB5C8','#C9B8E8','#B5EAD7','#FFD4B2','#B5D8F7'];
    state.fits.push({ id:'f'+Date.now(), tag:'NEW', name:'New Fit', img:null, color: colors[state.fits.length % colors.length] });
    renderFitsGrid();
  });
}

function renderFitsGrid() {
  const el = document.getElementById('fitsAdminGrid');
  el.innerHTML = state.fits.map((f,i) => `
    <div class="fa-card" data-i="${i}">
      <div class="fa-img" style="background:${f.img?'none':f.color}">
        ${f.img ? `<img src="${f.img}" />` : '<span style="color:#aaa;font-size:.8rem">Click to upload</span>'}
        <div class="fa-img-hint">Upload photo</div>
        <input type="file" accept="image/*" hidden class="fa-img-input" data-i="${i}" />
      </div>
      <div class="fa-body">
        <input type="text" value="${f.tag}" placeholder="Tag (e.g. CASUAL)" class="fa-tag" data-i="${i}" />
        <input type="text" value="${f.name}" placeholder="Caption" class="fa-name" data-i="${i}" />
        <div style="display:flex;gap:.4rem;align-items:center;margin-top:.3rem">
          <input type="color" value="${f.color}" class="fa-color" data-i="${i}" style="width:28px;height:24px;border:none;cursor:pointer;border-radius:4px;padding:0" />
          <button class="small-btn danger fa-del" data-i="${i}" style="padding:.25rem .5rem;font-size:.7rem">✕</button>
        </div>
      </div>
    </div>`).join('');

  el.querySelectorAll('.fa-img').forEach((div,i) =>
    div.addEventListener('click', () => el.querySelectorAll('.fa-img-input')[i].click()));
  el.querySelectorAll('.fa-img-input').forEach(inp =>
    inp.addEventListener('change', e => {
      const i = +inp.dataset.i; const file = e.target.files[0]; if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => { state.fits[i].img = ev.target.result; renderFitsGrid(); };
      reader.readAsDataURL(file);
    }));
  el.querySelectorAll('.fa-tag').forEach(inp =>
    inp.addEventListener('input', e => { state.fits[+inp.dataset.i].tag = e.target.value; }));
  el.querySelectorAll('.fa-name').forEach(inp =>
    inp.addEventListener('input', e => { state.fits[+inp.dataset.i].name = e.target.value; }));
  el.querySelectorAll('.fa-color').forEach(inp =>
    inp.addEventListener('input', e => { state.fits[+inp.dataset.i].color = e.target.value; renderFitsGrid(); }));
  el.querySelectorAll('.fa-del').forEach(btn =>
    btn.addEventListener('click', () => { state.fits.splice(+btn.dataset.i, 1); renderFitsGrid(); }));
}

/* ══════ INSPO ══════ */
const CATS = ['music','fashion','design','film','life'];

function initInspo() {
  renderInspoList();
  document.getElementById('addPinBtn').addEventListener('click', () => {
    state.inspo.push({ id:'i'+Date.now(), emoji:'✦', cat:'life', color:'#FFF1A8', text:'New pin' });
    renderInspoList();
  });
}

function renderInspoList() {
  const el = document.getElementById('inspoAdminList');
  el.innerHTML = state.inspo.map((pin,i) => `
    <div class="ia-row" data-i="${i}">
      <input type="color" class="ia-color" value="${pin.color}" data-i="${i}" />
      <input type="text" class="ia-emoji" value="${pin.emoji}" data-i="${i}" maxlength="2" />
      <select class="ia-cat" data-i="${i}">
        ${CATS.map(c => `<option value="${c}" ${pin.cat===c?'selected':''}>${c}</option>`).join('')}
      </select>
      <input type="text" class="ia-text" value="${pin.text}" data-i="${i}" placeholder="Caption..." />
      <button class="small-btn danger ia-del" data-i="${i}" style="padding:.3rem .5rem;font-size:.7rem;flex-shrink:0">✕</button>
    </div>`).join('');

  el.querySelectorAll('.ia-color').forEach(inp =>
    inp.addEventListener('input', e => { state.inspo[+inp.dataset.i].color = e.target.value; }));
  el.querySelectorAll('.ia-emoji').forEach(inp =>
    inp.addEventListener('input', e => { state.inspo[+inp.dataset.i].emoji = e.target.value; }));
  el.querySelectorAll('.ia-cat').forEach(sel =>
    sel.addEventListener('change', e => { state.inspo[+sel.dataset.i].cat = e.target.value; }));
  el.querySelectorAll('.ia-text').forEach(inp =>
    inp.addEventListener('input', e => { state.inspo[+inp.dataset.i].text = e.target.value; }));
  el.querySelectorAll('.ia-del').forEach(btn =>
    btn.addEventListener('click', () => { state.inspo.splice(+btn.dataset.i, 1); renderInspoList(); }));
}
