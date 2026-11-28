(() => {
  const apiBase = window.AARAMBH_API_URL;
  const loginPanel = document.getElementById('loginPanel');
  const dashboard = document.getElementById('dashboard');
  const loginStatus = document.getElementById('loginStatus');
  const status = document.getElementById('dashboardStatus');
  let client = null;
  let session = null;
  const $ = id => document.getElementById(id);
  function say(node, message, bad=false) { node.textContent = message; node.style.color = bad ? '#a83232' : '#245bd6'; }
  async function init() {
    if (!apiBase || apiBase.includes('YOUR-RENDER-SERVICE')) {
      say(loginStatus, 'Backend URL is not configured yet. Complete the Render setup first.', true); return;
    }
    try {
      const response = await fetch(apiBase.replace(/\/$/, '') + '/api/config');
      if (!response.ok) throw new Error();
      const config = await response.json();
      client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);
      const { data } = await client.auth.getSession();
      if (data.session) { session = data.session; showDashboard(); await loadProjects(); }
    } catch (_e) { say(loginStatus, 'Could not connect to the backend. Please try again later.', true); }
  }
  async function api(path, options={}) {
    const response = await fetch(apiBase.replace(/\/$/, '') + path, {
      ...options, headers: { 'Content-Type':'application/json', 'Authorization':'Bearer ' + session.access_token, ...(options.headers||{}) }
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || 'Request failed.');
    return body;
  }
  function showDashboard() { loginPanel.classList.add('admin-hidden'); dashboard.classList.remove('admin-hidden'); }
  function clearForm() { $('projectId').value=''; $('projectForm').reset(); $('published').checked=true; $('saveBtn').textContent='Save project'; }
  async function loadProjects() {
    try {
      const items = await api('/api/admin/projects');
      const list = $('projectList'); list.replaceChildren();
      if (!items.length) { list.textContent='No projects added yet.'; return; }
      items.forEach(item => {
        const card = document.createElement('article'); card.className='admin-project';
        const title = document.createElement('h3'); title.textContent=item.title;
        const detail = document.createElement('p'); detail.textContent=item.category + ' · ' + (item.published ? 'Published' : 'Hidden');
        const desc = document.createElement('p'); desc.textContent=item.description;
        const actions = document.createElement('div'); actions.className='admin-row';
        const edit = document.createElement('button'); edit.className='admin-btn secondary'; edit.textContent='Edit';
        edit.addEventListener('click',()=>{ $('projectId').value=item.id; $('title').value=item.title; $('category').value=item.category; $('description').value=item.description; $('imageUrl').value=item.image_url||''; $('projectUrl').value=item.project_url||''; $('published').checked=item.published; $('saveBtn').textContent='Update project'; window.scrollTo({top:0,behavior:'smooth'}); });
        const del = document.createElement('button'); del.className='admin-btn danger'; del.textContent='Delete';
        del.addEventListener('click',async()=>{ if(!confirm('Delete "'+item.title+'"? This cannot be undone.')) return; try { await api('/api/admin/projects/'+encodeURIComponent(item.id),{method:'DELETE'}); say(status,'Project deleted.'); await loadProjects(); } catch(e) { say(status,e.message,true); } });
        actions.append(edit,del); card.append(title,detail,desc,actions); list.append(card);
      });
    } catch(e) { say(status,e.message,true); }
  }
  $('loginForm').addEventListener('submit',async e=>{
    e.preventDefault(); say(loginStatus,'Signing in…');
    try {
      if (!client) await init();
      if (!client) return;
      const {data,error}=await client.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});
      if(error) throw error;
      session=data.session;
      // Verify server-side admin allowlist before displaying management tools.
      await api('/api/admin/projects');
      showDashboard(); say(status,'Signed in.'); await loadProjects();
    } catch(e) { if(client) await client.auth.signOut(); session=null; say(loginStatus,e.message || 'Sign in failed.',true); }
  });
  $('projectForm').addEventListener('submit',async e=>{
    e.preventDefault(); if(!session) return;
    const item={title:$('title').value.trim(),category:$('category').value,description:$('description').value.trim(),image_url:$('imageUrl').value.trim(),project_url:$('projectUrl').value.trim(),published:$('published').checked};
    try {
      if($('projectId').value) await api('/api/admin/projects/'+encodeURIComponent($('projectId').value),{method:'PUT',body:JSON.stringify(item)});
      else await api('/api/admin/projects',{method:'POST',body:JSON.stringify(item)});
      clearForm(); say(status,'Project saved successfully.'); await loadProjects();
    } catch(e) { say(status,e.message,true); }
  });
  $('resetBtn').addEventListener('click',clearForm);
  $('logoutBtn').addEventListener('click',async()=>{ if(client) await client.auth.signOut(); session=null; dashboard.classList.add('admin-hidden'); loginPanel.classList.remove('admin-hidden'); say(loginStatus,'You have signed out.'); });
  init();
})();
