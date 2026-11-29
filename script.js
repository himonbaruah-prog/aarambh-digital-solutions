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

(() => {
  const grid = document.getElementById('projectGrid');
  const tabs = document.getElementById('categoryTabs');
  if (!grid || !tabs) return;
  const fallbackProjects = [
    {title:'AniVerse — Anime Discovery',category:'Entertainment',description:'A live anime discovery website with catalogue and watchlist features.',link:'https://himonbaruah-prog.github.io/anime-website/',image:''},
    {title:'Modern Storefront',category:'Websites',description:'Interactive sample shop with product cards and a working demo cart.',link:'https://himonbaruah-prog.github.io/aarambh-digital-solutions/demos/modern-storefront.html',image:''},
    {title:'MIRAÉ Boutique — Fashion Store',category:'Business',description:'An elegant, mobile-friendly boutique showcase with collections, product enquiries and store information.',link:'https://himonbaruah-prog.github.io/aarambh-digital-solutions/demos/boutique-showcase.html',image:''},
    {title:'Greenleaf Local Business',category:'Business',description:'Sample local business site with services and enquiry form demo.',link:'https://himonbaruah-prog.github.io/aarambh-digital-solutions/demos/local-business.html',image:''},
    {title:'Form & Field Design Studio',category:'Design',description:'Interactive design portfolio with category filters and a copyable colour palette.',link:'https://himonbaruah-prog.github.io/aarambh-digital-solutions/demos/design-studio.html',image:''}
  ];
  let projects = fallbackProjects.slice();
  let active = 'All';
  function render() {
    grid.replaceChildren();
    const shown = projects.filter(p => active === 'All' || p.category === active);
    shown.forEach(p => {
      const card = document.createElement('article');
      card.className = 'portfolio-card';
      const art = document.createElement('div');
      art.className = 'portfolio-art';
      const imageUrl = p.image_url || p.image;
      if (imageUrl) {
        const img = document.createElement('img');
        img.src = imageUrl; img.alt = p.title; img.loading = 'lazy'; art.append(img);
      } else {
        const kicker = document.createElement('small'); kicker.textContent = p.category.toUpperCase() + ' / PROJECT';
        const title = document.createElement('strong'); title.textContent = p.title;
        const sub = document.createElement('span'); sub.textContent = 'AARAMBH DIGITAL SOLUTIONS';
        art.append(kicker,title,sub);
      }
      const info = document.createElement('div'); info.className = 'portfolio-info';
      const name = document.createElement('h3'); name.textContent = p.title;
      const desc = document.createElement('p'); desc.textContent = p.description;
      const cat = document.createElement('span'); cat.className = 'portfolio-category'; cat.textContent = p.category;
      info.append(name,desc,cat);
      const url = p.project_url || p.link;
      if (url) {
        const link = document.createElement('a');
        link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
        link.className = 'portfolio-link'; link.textContent = 'View project ↗';
        info.append(link);
      }
      card.append(art,info); grid.append(card);
    });
    document.getElementById('emptyProjects').hidden = shown.length !== 0;
  }
  render();
  tabs.addEventListener('click', e => {
    const button = e.target.closest('[data-category]');
    if (!button) return;
    active = button.dataset.category;
    tabs.querySelectorAll('[data-category]').forEach(b => b.classList.toggle('active', b === button));
    render();
  });
  const api = window.AARAMBH_API_URL;
  if (api && !api.includes('YOUR-RENDER-SERVICE')) {
    fetch(api.replace(/\/$/, '') + '/api/projects')
      .then(response => { if (!response.ok) throw new Error('API unavailable'); return response.json(); })
      .then(data => { if (Array.isArray(data)) { projects = data; render(); } })
      .catch(() => console.info('Showing portfolio preview until the database API is connected.'));
  }
})();
