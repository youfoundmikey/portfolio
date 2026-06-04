/* ══════════════════════════════════════
   MIKEY ADMIN — Supabase Edition
   Password: mikey2025
══════════════════════════════════════ */
const ADMIN_PASS   = 'mikey2025';
const SUPABASE_URL = 'https://zqmtyjqwadfaxxbjdleh.supabase.co';
const SUPABASE_KEY = 'sb_publishable_Jk6dflu-TxmJzHZ8_QbNgQ_OD1NOc4E';
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

/* ── Auth ── */
if (sessionStorage.getItem('mikey_admin') === '1') unlock();

document.getElementById('loginForm').addEventListener('submit', e => {
  e.preventDefault();
  if (document.getElementById('passwordInput').value === ADMIN_PASS) {
    sessionStorage.setItem('mikey_admin', '1');
    unlock();
  } else {
    document.getElementById('loginErr').textContent = 'Wrong password.';
    document.getElementById('passwordInput').value = '';
  }
});

function unlock() {
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('adminShell').classList.remove('hidden');
  initAdmin();
}

document.getElementById('logoutBtn').addEventListener('click', () => {
  sessionStorage.removeItem('mikey_admin');
  location.reload();
});

/* ── Tabs ── */
document.querySelectorAll('.an-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.an-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
  });
});

/* ── State ── */
let state = { music: { tracks:[], playlists:[], albums:[], tools:[] }, design:[], fits:[], inspo:[], photo: null };

async function initAdmin() {
  showToast('Loading…', true);
  const [
    { data: tracks }, { data: playlists }, { data: ptRows },
    { data: albums },  { data: atRows },
    { data: tools },   { data: design },
    { data: fits },    { data: pins },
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

  state.music = {
    tracks: tracks || [],
    playlists: (playlists || []).map(pl => ({
      ...pl,
      tracks: (ptRows||[]).filter(r => r.playlist_id === pl.id).map(r => r.track_id)
    })),
    albums: (albums || []).map(al => ({
      ...al,
      tracks: (atRows||[]).filter(r => r.album_id === al.id).map(r => r.track_id)
    })),
    tools: (tools || []).map(t => t.name),
  };
  state.design = design || [];
  state.fits   = fits   || [];
  state.inspo  = pins   || [];
  state.photo  = (settings||[]).find(s => s.key === 'profile_photo')?.value || null;

  initProfile();
  initMusic();
  initDesign();
  initFits();
  initInspo();
  hideToast();
}

/* ── Save All ── */
document.getElementById('saveAllBtn').addEventListener('click', saveAll);

async function saveAll() {
  showToast('Saving…', true);
  try {
    await Promise.all([ saveMusic(), saveDesign(), saveFits(), saveInspo(), savePhoto() ]);
    showToast('✓ All changes saved!');
  } catch(err) {
    showToast('Error: ' + err.message);
    console.error(err);
  }
}

/* ── File upload helper ── */
async function uploadFile(bucket, file, folder = '') {
  const ext  = file.name.split('.').pop();
  const name = `${folder}${Date.now()}.${ext}`;
  const { error } = await sb.storage.from(bucket).upload(name, file, { upsert: true });
  if (error) throw error;
  return sb.storage.from(bucket).getPublicUrl(name).data.publicUrl;
}

/* ══ PROFILE ══ */
function initProfile() {
  const preview = document.getElementById('photoPreview');
  const input   = document.getElementById('photoInput');
  if (state.photo) preview.innerHTML = `<img src="${state.photo}" alt="Profile" />`;

  input.addEventListener('change', async e => {
    const file = e.target.files[0]; if (!file) return;
    showToast('Uploading photo…', true);
    try {
      state.photo = await uploadFile('images', file, 'profile/');
      preview.innerHTML = `<img src="${state.photo}" />`;
      await savePhoto();
      showToast('✓ Photo saved!');
    } catch(err) { showToast('Upload failed: ' + err.message); }
  });
  preview.addEventListener('click', () => input.click());
}

async function savePhoto() {
  if (!state.photo) return;
  await sb.from('settings').upsert({ key:'profile_photo', value:state.photo }, { onConflict:'key' });
}

/* ══ MUSIC ══ */
let editingTrackId = null;
let pendingAudioUrl = null;

function initMusic() {
  renderTrackLibrary(); renderPlaylistAdmin(); renderAlbumAdmin(); renderToolChips();

  document.getElementById('addTrackBtn').addEventListener('click', () => openTrackModal());
  document.getElementById('addPlaylistBtn').addEventListener('click', () => {
    state.music.playlists.push({ id:'pl'+Date.now(), name:'New Playlist', color:'#FFB5C8', tracks:[] });
    renderPlaylistAdmin();
  });
  document.getElementById('addAlbumBtn').addEventListener('click', () => {
    state.music.albums.push({ id:'al'+Date.now(), name:'New Album', color:'#B5EAD7', year:new Date().getFullYear()+'', tracks:[] });
    renderAlbumAdmin();
  });
  document.getElementById('addToolBtn').addEventListener('click', addTool);
  document.getElementById('toolInput').addEventListener('keydown', e => { if (e.key==='Enter') { e.preventDefault(); addTool(); } });
  document.getElementById('cancelTrackBtn').addEventListener('click', closeTrackModal);
  document.getElementById('saveTrackBtn').addEventListener('click', saveTrackModal);
  document.getElementById('trackFileDrop').addEventListener('click', () => document.getElementById('trackFileInput').click());
  document.getElementById('trackFileInput').addEventListener('change', async e => {
    const file = e.target.files[0]; if (!file) return;
    showToast('Uploading audio…', true);
    try {
      pendingAudioUrl = await uploadFile('audio', file, 'tracks/');
      document.getElementById('trackFileDrop').classList.add('has-file');
      document.getElementById('trackFileLabel').textContent = '✓ ' + file.name;
      showToast('✓ Audio ready');
    } catch(err) { showToast('Upload failed: ' + err.message); }
  });
}

function addTool() {
  const v = document.getElementById('toolInput').value.trim(); if (!v) return;
  state.music.tools.push(v);
  document.getElementById('toolInput').value = '';
  renderToolChips();
}

function renderTrackLibrary() {
  const el = document.getElementById('trackLibrary');
  el.innerHTML = state.music.tracks.map(t => `
    <div class="track-admin-row">
      <div class="tar-color" style="background:${t.color}"></div>
      <div class="tar-info">
        <strong>${t.title}</strong><span>${t.genre} · ${t.year}</span>
        ${t.src_url ? '<span class="tar-has-audio">● Audio loaded</span>' : ''}
      </div>
      <div class="tar-actions">
        <button class="small-btn ghost" data-edit="${t.id}">Edit</button>
        <button class="small-btn danger" data-del="${t.id}">✕</button>
      </div>
    </div>`).join('');
  el.querySelectorAll('[data-edit]').forEach(btn => btn.addEventListener('click', () => openTrackModal(btn.dataset.edit)));
  el.querySelectorAll('[data-del]').forEach(btn => btn.addEventListener('click', () => {
    if (!confirm('Delete track?')) return;
    const id = btn.dataset.del;
    state.music.tracks = state.music.tracks.filter(t => t.id !== id);
    state.music.playlists.forEach(p => p.tracks = p.tracks.filter(i => i !== id));
    state.music.albums.forEach(a => a.tracks = a.tracks.filter(i => i !== id));
    renderTrackLibrary(); renderPlaylistAdmin(); renderAlbumAdmin();
  }));
}

function openTrackModal(editId) {
  pendingAudioUrl = null;
  document.getElementById('trackFileDrop').classList.remove('has-file');
  document.getElementById('trackFileLabel').textContent = 'Drop .mp3 / .wav here or click';
  document.getElementById('trackFileInput').value = '';
  document.getElementById('trackModal').classList.add('open');
  if (editId) {
    const t = state.music.tracks.find(t => t.id === editId); if (!t) return;
    editingTrackId = t.id;
    document.getElementById('trackTitle').value = t.title;
    document.getElementById('trackGenre').value = t.genre;
    document.getElementById('trackYear').value  = t.year;
    document.getElementById('trackColor').value = t.color;
    if (t.src_url) { document.getElementById('trackFileDrop').classList.add('has-file'); document.getElementById('trackFileLabel').textContent = '✓ Audio loaded'; }
  } else {
    editingTrackId = null;
    document.getElementById('trackTitle').value = '';
    document.getElementById('trackGenre').value = '';
    document.getElementById('trackYear').value  = new Date().getFullYear()+'';
    document.getElementById('trackColor').value = '#FFB5C8';
  }
}
function closeTrackModal() { document.getElementById('trackModal').classList.remove('open'); editingTrackId = null; }
function saveTrackModal() {
  const title = document.getElementById('trackTitle').value.trim(); if (!title) { alert('Needs a title.'); return; }
  const genre = document.getElementById('trackGenre').value.trim() || 'Original';
  const year  = document.getElementById('trackYear').value.trim()  || new Date().getFullYear()+'';
  const color = document.getElementById('trackColor').value;
  if (editingTrackId) {
    const t = state.music.tracks.find(t => t.id === editingTrackId);
    if (t) { t.title=title; t.genre=genre; t.year=year; t.color=color; if (pendingAudioUrl) t.src_url=pendingAudioUrl; }
  } else {
    state.music.tracks.push({ id:'t'+Date.now(), title, genre, year, color, src_url: pendingAudioUrl });
  }
  closeTrackModal(); renderTrackLibrary(); renderPlaylistAdmin(); renderAlbumAdmin();
}

function renderPlaylistAdmin() {
  const el = document.getElementById('playlistAdmin');
  el.innerHTML = state.music.playlists.map(pl => `
    <div class="playlist-admin-item">
      <div class="pai-header">
        <input type="color" value="${pl.color}" class="pa-color" data-id="${pl.id}" style="width:24px;height:24px;border:none;cursor:pointer;border-radius:50%;padding:0"/>
        <input type="text" class="pai-name" value="${pl.name}" data-id="${pl.id}" placeholder="Playlist name"/>
        <button class="small-btn danger pa-del" data-id="${pl.id}" style="padding:.3rem .6rem;font-size:.7rem">✕</button>
      </div>
      <div class="pai-track-select">
        ${state.music.tracks.map(t=>`<div class="pts-chip ${pl.tracks.includes(t.id)?'selected':''}" data-pl="${pl.id}" data-track="${t.id}">${t.title}</div>`).join('')}
      </div>
    </div>`).join('');
  el.querySelectorAll('.pa-color').forEach(i=>i.addEventListener('input',e=>{const pl=state.music.playlists.find(p=>p.id===e.target.dataset.id);if(pl)pl.color=e.target.value;}));
  el.querySelectorAll('.pai-name').forEach(i=>i.addEventListener('input',e=>{const pl=state.music.playlists.find(p=>p.id===e.target.dataset.id);if(pl)pl.name=e.target.value;}));
  el.querySelectorAll('.pa-del').forEach(btn=>btn.addEventListener('click',()=>{if(!confirm('Delete playlist?'))return;state.music.playlists=state.music.playlists.filter(p=>p.id!==btn.dataset.id);renderPlaylistAdmin();}));
  el.querySelectorAll('.pts-chip').forEach(chip=>chip.addEventListener('click',()=>{const pl=state.music.playlists.find(p=>p.id===chip.dataset.pl);if(!pl)return;if(pl.tracks.includes(chip.dataset.track)){pl.tracks=pl.tracks.filter(id=>id!==chip.dataset.track);chip.classList.remove('selected');}else{pl.tracks.push(chip.dataset.track);chip.classList.add('selected');}}));
}

function renderAlbumAdmin() {
  const el = document.getElementById('albumAdmin');
  el.innerHTML = state.music.albums.map(al => `
    <div class="album-admin-item">
      <div class="pai-header">
        <input type="color" value="${al.color}" class="al-color" data-id="${al.id}" style="width:24px;height:24px;border:none;cursor:pointer;border-radius:50%;padding:0"/>
        <input type="text" class="al-name" value="${al.name}" data-id="${al.id}" placeholder="Album name"/>
        <input type="text" class="al-year" value="${al.year||''}" data-id="${al.id}" placeholder="Year" style="width:60px;border:none;border-bottom:1px solid #eee;font-size:.8rem;outline:none;background:transparent"/>
        <button class="small-btn danger al-del" data-id="${al.id}" style="padding:.3rem .6rem;font-size:.7rem">✕</button>
      </div>
      <div class="pai-track-select">
        ${state.music.tracks.map(t=>`<div class="pts-chip ${al.tracks.includes(t.id)?'selected':''}" data-al="${al.id}" data-track="${t.id}">${t.title}</div>`).join('')}
      </div>
    </div>`).join('');
  el.querySelectorAll('.al-color').forEach(i=>i.addEventListener('input',e=>{const al=state.music.albums.find(a=>a.id===e.target.dataset.id);if(al)al.color=e.target.value;}));
  el.querySelectorAll('.al-name').forEach(i=>i.addEventListener('input',e=>{const al=state.music.albums.find(a=>a.id===e.target.dataset.id);if(al)al.name=e.target.value;}));
  el.querySelectorAll('.al-year').forEach(i=>i.addEventListener('input',e=>{const al=state.music.albums.find(a=>a.id===e.target.dataset.id);if(al)al.year=e.target.value;}));
  el.querySelectorAll('.al-del').forEach(btn=>btn.addEventListener('click',()=>{if(!confirm('Delete album?'))return;state.music.albums=state.music.albums.filter(a=>a.id!==btn.dataset.id);renderAlbumAdmin();}));
  el.querySelectorAll('.pts-chip').forEach(chip=>chip.addEventListener('click',()=>{const al=state.music.albums.find(a=>a.id===chip.dataset.al);if(!al)return;if(al.tracks.includes(chip.dataset.track)){al.tracks=al.tracks.filter(id=>id!==chip.dataset.track);chip.classList.remove('selected');}else{al.tracks.push(chip.dataset.track);chip.classList.add('selected');}}));
}

function renderToolChips() {
  const el = document.getElementById('toolChips');
  el.innerHTML = state.music.tools.map((t,i)=>`<span class="tool-chip">${t}<button data-i="${i}">×</button></span>`).join('');
  el.querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>{state.music.tools.splice(+btn.dataset.i,1);renderToolChips();}));
}

async function saveMusic() {
  const md = state.music;
  if (md.tracks.length) await sb.from('tracks').upsert(md.tracks.map((t,i)=>({id:t.id,title:t.title,genre:t.genre,year:t.year,color:t.color,src_url:t.src_url||null,sort_order:i})),{onConflict:'id'});
  const {data:exT} = await sb.from('tracks').select('id');
  const delT = (exT||[]).map(r=>r.id).filter(id=>!md.tracks.find(t=>t.id===id));
  if (delT.length) await sb.from('tracks').delete().in('id',delT);

  if (md.playlists.length) await sb.from('playlists').upsert(md.playlists.map((pl,i)=>({id:pl.id,name:pl.name,color:pl.color,sort_order:i})),{onConflict:'id'});
  const {data:exPl} = await sb.from('playlists').select('id');
  const delPl = (exPl||[]).map(r=>r.id).filter(id=>!md.playlists.find(p=>p.id===id));
  if (delPl.length) await sb.from('playlists').delete().in('id',delPl);
  await sb.from('playlist_tracks').delete().gte('sort_order',0);
  const ptRows = md.playlists.flatMap(pl=>pl.tracks.map((tid,i)=>({playlist_id:pl.id,track_id:tid,sort_order:i})));
  if (ptRows.length) await sb.from('playlist_tracks').insert(ptRows);

  if (md.albums.length) await sb.from('albums').upsert(md.albums.map((al,i)=>({id:al.id,name:al.name,color:al.color,year:al.year||null,sort_order:i})),{onConflict:'id'});
  const {data:exAl} = await sb.from('albums').select('id');
  const delAl = (exAl||[]).map(r=>r.id).filter(id=>!md.albums.find(a=>a.id===id));
  if (delAl.length) await sb.from('albums').delete().in('id',delAl);
  await sb.from('album_tracks').delete().gte('sort_order',0);
  const atRows = md.albums.flatMap(al=>al.tracks.map((tid,i)=>({album_id:al.id,track_id:tid,sort_order:i})));
  if (atRows.length) await sb.from('album_tracks').insert(atRows);

  await sb.from('music_tools').delete().gte('id',0);
  if (md.tools.length) await sb.from('music_tools').insert(md.tools.map(name=>({name})));
}

/* ══ DESIGN ══ */
function initDesign() {
  renderDesignGrid();
  document.getElementById('addDesignBtn').addEventListener('click',()=>{
    state.design.push({id:'d'+Date.now(),label:'New Item',cat:'WORK',color:'#FFB5C8',img_url:null,title:'',description:''});
    renderDesignGrid();
  });
}

function renderDesignGrid() {
  const el = document.getElementById('designAdminGrid');
  el.innerHTML = state.design.map((d,i)=>`
    <div class="dg-card" draggable="true" data-i="${i}">
      <div class="dg-img" style="${d.img_url?`background-image:url(${d.img_url});background-size:cover`:`background:${d.color}`}">
        <div class="dg-img-upload" data-i="${i}">Click to upload</div>
        <input type="file" accept="image/*" hidden class="dg-img-input" data-i="${i}"/>
      </div>
      <div class="dg-body">
        <input type="text" value="${d.cat||''}" placeholder="Category" class="dg-cat" data-i="${i}"/>
        <input type="text" value="${d.title||''}" placeholder="Title" class="dg-title" data-i="${i}"/>
        <div class="dg-body-row">
          <input type="color" value="${d.color}" class="dg-color" data-i="${i}"/>
          <button class="small-btn danger dg-del" data-i="${i}" style="padding:.3rem .5rem;font-size:.7rem">✕</button>
        </div>
      </div>
    </div>`).join('');
  el.querySelectorAll('.dg-img-upload').forEach(div=>div.addEventListener('click',()=>el.querySelectorAll('.dg-img-input')[+div.dataset.i].click()));
  el.querySelectorAll('.dg-img-input').forEach(inp=>inp.addEventListener('change',async e=>{
    const i=+inp.dataset.i;const file=e.target.files[0];if(!file)return;
    showToast('Uploading…',true);state.design[i].img_url=await uploadFile('images',file,'design/');renderDesignGrid();showToast('✓ Uploaded');
  }));
  el.querySelectorAll('.dg-cat').forEach(inp=>inp.addEventListener('input',e=>state.design[+inp.dataset.i].cat=e.target.value));
  el.querySelectorAll('.dg-title').forEach(inp=>inp.addEventListener('input',e=>state.design[+inp.dataset.i].title=e.target.value));
  el.querySelectorAll('.dg-color').forEach(inp=>inp.addEventListener('input',e=>{state.design[+inp.dataset.i].color=e.target.value;renderDesignGrid();}));
  el.querySelectorAll('.dg-del').forEach(btn=>btn.addEventListener('click',()=>{state.design.splice(+btn.dataset.i,1);renderDesignGrid();}));
  let dragFrom=null;
  el.querySelectorAll('.dg-card').forEach(card=>{
    card.addEventListener('dragstart',()=>{dragFrom=+card.dataset.i;card.classList.add('dragging');});
    card.addEventListener('dragend',()=>card.classList.remove('dragging'));
    card.addEventListener('dragover',e=>{e.preventDefault();card.classList.add('drag-over');});
    card.addEventListener('dragleave',()=>card.classList.remove('drag-over'));
    card.addEventListener('drop',()=>{card.classList.remove('drag-over');const to=+card.dataset.i;if(dragFrom===null||dragFrom===to)return;const[item]=state.design.splice(dragFrom,1);state.design.splice(to,0,item);renderDesignGrid();});
  });
}

async function saveDesign() {
  if (!state.design.length) return;
  await sb.from('design_items').upsert(state.design.map((d,i)=>({id:d.id,label:d.label||d.title,cat:d.cat,color:d.color,img_url:d.img_url||null,title:d.title,description:d.description||null,sort_order:i})),{onConflict:'id'});
  const {data:ex}=await sb.from('design_items').select('id');
  const del=(ex||[]).map(r=>r.id).filter(id=>!state.design.find(d=>d.id===id));
  if(del.length)await sb.from('design_items').delete().in('id',del);
}

/* ══ FITS ══ */
function initFits() {
  renderFitsGrid();
  document.getElementById('addFitBtn').addEventListener('click',()=>{
    const colors=['#FFB5C8','#C9B8E8','#B5EAD7','#FFD4B2','#B5D8F7'];
    state.fits.push({id:'f'+Date.now(),tag:'NEW',name:'New Fit',img_url:null,color:colors[state.fits.length%5]});
    renderFitsGrid();
  });
}

function renderFitsGrid() {
  const el = document.getElementById('fitsAdminGrid');
  el.innerHTML = state.fits.map((f,i)=>`
    <div class="fa-card">
      <div class="fa-img" style="${f.img_url?`background-image:url(${f.img_url});background-size:cover;background-position:center top`:`background:${f.color}`}">
        ${!f.img_url?'<span style="color:#aaa;font-size:.8rem">Click to upload</span>':''}
        <div class="fa-img-hint">Upload photo</div>
        <input type="file" accept="image/*" hidden class="fa-img-input" data-i="${i}"/>
      </div>
      <div class="fa-body">
        <input type="text" value="${f.tag||''}" placeholder="Tag" class="fa-tag" data-i="${i}"/>
        <input type="text" value="${f.name||''}" placeholder="Caption" class="fa-name" data-i="${i}"/>
        <div style="display:flex;gap:.4rem;align-items:center;margin-top:.3rem">
          <input type="color" value="${f.color}" class="fa-color" data-i="${i}" style="width:28px;height:24px;border:none;cursor:pointer;border-radius:4px;padding:0"/>
          <button class="small-btn danger fa-del" data-i="${i}" style="padding:.25rem .5rem;font-size:.7rem">✕</button>
        </div>
      </div>
    </div>`).join('');
  el.querySelectorAll('.fa-img').forEach((div,i)=>div.addEventListener('click',()=>el.querySelectorAll('.fa-img-input')[i].click()));
  el.querySelectorAll('.fa-img-input').forEach(inp=>inp.addEventListener('change',async e=>{
    const i=+inp.dataset.i;const file=e.target.files[0];if(!file)return;
    showToast('Uploading…',true);state.fits[i].img_url=await uploadFile('images',file,'fits/');renderFitsGrid();showToast('✓ Photo uploaded');
  }));
  el.querySelectorAll('.fa-tag').forEach(inp=>inp.addEventListener('input',e=>state.fits[+inp.dataset.i].tag=e.target.value));
  el.querySelectorAll('.fa-name').forEach(inp=>inp.addEventListener('input',e=>state.fits[+inp.dataset.i].name=e.target.value));
  el.querySelectorAll('.fa-color').forEach(inp=>inp.addEventListener('input',e=>{state.fits[+inp.dataset.i].color=e.target.value;renderFitsGrid();}));
  el.querySelectorAll('.fa-del').forEach(btn=>btn.addEventListener('click',()=>{state.fits.splice(+btn.dataset.i,1);renderFitsGrid();}));
}

async function saveFits() {
  if (!state.fits.length) return;
  await sb.from('fits').upsert(state.fits.map((f,i)=>({id:f.id,tag:f.tag,name:f.name,img_url:f.img_url||null,color:f.color,sort_order:i})),{onConflict:'id'});
  const {data:ex}=await sb.from('fits').select('id');
  const del=(ex||[]).map(r=>r.id).filter(id=>!state.fits.find(f=>f.id===id));
  if(del.length)await sb.from('fits').delete().in('id',del);
}

/* ══ INSPO ══ */
const CATS=['music','fashion','design','film','life'];

function initInspo() {
  renderInspoList();
  document.getElementById('addPinBtn').addEventListener('click',()=>{
    state.inspo.push({id:'i'+Date.now(),emoji:'✦',cat:'life',color:'#FFF1A8',text:'New pin'});
    renderInspoList();
  });
}

function renderInspoList() {
  const el = document.getElementById('inspoAdminList');
  el.innerHTML = state.inspo.map((p,i)=>`
    <div class="ia-row">
      <input type="color" class="ia-color" value="${p.color}" data-i="${i}"/>
      <input type="text" class="ia-emoji" value="${p.emoji||'✦'}" data-i="${i}" maxlength="2"/>
      <select class="ia-cat" data-i="${i}">${CATS.map(c=>`<option value="${c}"${p.cat===c?' selected':''}>${c}</option>`).join('')}</select>
      <input type="text" class="ia-text" value="${p.text||''}" data-i="${i}" placeholder="Caption…"/>
      <button class="small-btn danger ia-del" data-i="${i}" style="padding:.3rem .5rem;font-size:.7rem;flex-shrink:0">✕</button>
    </div>`).join('');
  el.querySelectorAll('.ia-color').forEach(i=>i.addEventListener('input',e=>state.inspo[+e.target.dataset.i].color=e.target.value));
  el.querySelectorAll('.ia-emoji').forEach(i=>i.addEventListener('input',e=>state.inspo[+e.target.dataset.i].emoji=e.target.value));
  el.querySelectorAll('.ia-cat').forEach(s=>s.addEventListener('change',e=>state.inspo[+e.target.dataset.i].cat=e.target.value));
  el.querySelectorAll('.ia-text').forEach(i=>i.addEventListener('input',e=>state.inspo[+e.target.dataset.i].text=e.target.value));
  el.querySelectorAll('.ia-del').forEach(btn=>btn.addEventListener('click',()=>{state.inspo.splice(+btn.dataset.i,1);renderInspoList();}));
}

async function saveInspo() {
  if (!state.inspo.length) return;
  await sb.from('inspo_pins').upsert(state.inspo.map((p,i)=>({id:p.id,emoji:p.emoji,cat:p.cat,color:p.color,text:p.text,sort_order:i})),{onConflict:'id'});
  const {data:ex}=await sb.from('inspo_pins').select('id');
  const del=(ex||[]).map(r=>r.id).filter(id=>!state.inspo.find(p=>p.id===id));
  if(del.length)await sb.from('inspo_pins').delete().in('id',del);
}

/* ══ TOAST ══ */
let toastTimer=null;
function showToast(msg,persist=false){const t=document.getElementById('saveToast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);if(!persist)toastTimer=setTimeout(hideToast,2800);}
function hideToast(){document.getElementById('saveToast').classList.remove('show');}
