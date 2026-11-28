const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
menuToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  mainNav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));
document.getElementById('year').textContent = new Date().getFullYear();



/* Interactive portfolio categories and browser-local project manager */
(() => {
  const grid = document.getElementById('projectGrid');
  const tabs = document.getElementById('categoryTabs');
  const panel = document.getElementById('managerPanel');
  const toggle = document.getElementById('managerToggle');
  const form = document.getElementById('projectForm');
  if (!grid || !tabs || !panel || !toggle || !form) return;
  const key = 'aarambh-projects-v2';
  const starterProjects = [
    {title:'AniVerse — Anime Discovery',category:'Entertainment',description:'A live anime discovery website with catalogue and watchlist features.',link:'https://himonbaruah-prog.github.io/anime-website/',image:'',live:true},
    {title:'Modern Storefront',category:'Websites',description:'Interactive sample shop with product cards and a working demo cart.',link:'https://himonbaruah-prog.github.io/aarambh-digital-solutions/demos/modern-storefront.html',image:''},
    {title:'Greenleaf Local Business',category:'Business',description:'Sample local business site with services, navigation and enquiry form demo.',link:'https://himonbaruah-prog.github.io/aarambh-digital-solutions/demos/local-business.html',image:''},
    {title:'Form & Field Design Studio',category:'Design',description:'Interactive design portfolio with category filters and a copyable colour palette.',link:'https://himonbaruah-prog.github.io/aarambh-digital-solutions/demos/design-studio.html',image:''}
  ];
  let projects = starterProjects.slice();
  try {
    const stored = JSON.parse(localStorage.getItem(key) || 'null');
    if (Array.isArray(stored)) projects = starterProjects.concat(stored);
  } catch (_) {}
  let active = 'All';
  function render() {
    grid.replaceChildren();
    const shown = projects.filter(p => active === 'All' || p.category === active);
    shown.forEach(p => {
      const card = document.createElement('article');
      card.className = 'portfolio-card';
      const art = document.createElement('div');
      art.className = 'portfolio-art' + (p.live ? ' aniverse-card' : '');
      if (p.image) {
        const img = document.createElement('img'); img.src = p.image; img.alt = p.title; img.loading = 'lazy'; art.append(img);
      } else {
        const kicker = document.createElement('small'); kicker.textContent = p.live ? 'LIVE PROJECT / ANIME' : p.category.toUpperCase() + ' / PROJECT';
        const title = document.createElement('strong'); title.textContent = p.live ? 'ANIVERSE' : p.title;
        const sub = document.createElement('span'); sub.textContent = p.live ? 'YOUR ANIME UNIVERSE' : 'AARAMBH DIGITAL SOLUTIONS';
        art.append(kicker,title,sub);
      }
      const info = document.createElement('div'); info.className = 'portfolio-info';
      const name = document.createElement('h3'); name.textContent = p.title;
      const desc = document.createElement('p'); desc.textContent = p.description;
      const cat = document.createElement('span'); cat.className = 'portfolio-category'; cat.textContent = p.category;
      info.append(name,desc,cat);
      if (p.link) {
        const link = document.createElement('a'); link.href = p.link; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.className = 'portfolio-link'; link.textContent = 'View project ↗'; link.setAttribute('aria-label', 'View project: ' + p.title); info.append(link);
      }
      card.append(art,info); grid.append(card);
    });
    document.getElementById('emptyProjects').hidden = shown.length !== 0;
  }
  tabs.addEventListener('click', e => {
    const button = e.target.closest('[data-category]');
    if (!button) return;
    active = button.dataset.category;
    tabs.querySelectorAll('[data-category]').forEach(b => b.classList.toggle('active', b === button));
    render();
  });
  function closePanel(){panel.hidden=true;toggle.setAttribute('aria-expanded','false');}
  toggle.addEventListener('click',()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)panel.scrollIntoView({behavior:'smooth',block:'nearest'});});
  document.getElementById('managerClose').addEventListener('click',closePanel);
  document.getElementById('managerCancel').addEventListener('click',closePanel);
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const item={
      title:document.getElementById('projectTitle').value.trim(),
      category:document.getElementById('projectCategory').value,
      description:document.getElementById('projectDescription').value.trim(),
      image:document.getElementById('projectImage').value.trim(),
      link:document.getElementById('projectLink').value.trim()
    };
    if(!item.title||!item.description)return;
    const stored=projects.slice(starterProjects.length).concat(item);
    try {
      localStorage.setItem(key,JSON.stringify(stored));
      projects.push(item);active='All';
      tabs.querySelectorAll('[data-category]').forEach(b=>b.classList.toggle('active',b.dataset.category==='All'));
      render();form.reset();closePanel();
    } catch (_) { alert('Could not save this project in your browser storage.'); }
  });
  render();
})();
