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


// Project category filters and browser-local project manager.
(() => {
  const grid = document.querySelector('#work .projects');
  const filterBar = document.getElementById('projectCategories');
  const manageButton = document.getElementById('manageProjectsBtn');
  const form = document.getElementById('projectAdminForm');
  if (!grid || !filterBar || !manageButton || !form) return;
  const storageKey = 'aarambh-local-projects-v1';
  const cards = () => Array.from(grid.querySelectorAll('.project-card'));
  function applyFilter(category) {
    filterBar.querySelectorAll('[data-category]').forEach(button => button.classList.toggle('active', button.dataset.category === category));
    cards().forEach(card => { card.hidden = category !== 'all' && card.dataset.projectCategory !== category; });
  }
  filterBar.addEventListener('click', event => {
    const button = event.target.closest('[data-category]');
    if (button) applyFilter(button.dataset.category);
  });
  manageButton.addEventListener('click', () => { form.hidden = !form.hidden; if (!form.hidden) form.scrollIntoView({behavior:'smooth',block:'nearest'}); });
  document.getElementById('closeProjectForm').addEventListener('click', () => { form.hidden = true; });
  function addProject(item) {
    const card = document.createElement('article');
    card.className = 'project-card added-project';
    card.dataset.projectCategory = item.category;
    const visual = document.createElement('div');
    visual.className = 'project';
    const tag = document.createElement('small'); tag.textContent = 'AARAMBH PROJECT';
    const heading = document.createElement('h3'); heading.textContent = item.name;
    const label = document.createElement('label'); label.textContent = 'VIEW PROJECT';
    visual.append(tag, heading, label);
    const meta = document.createElement('div'); meta.className = 'project-meta';
    const name = document.createElement('b'); name.textContent = item.name;
    const desc = document.createElement('span'); desc.textContent = item.description;
    const category = document.createElement('span'); category.className = 'project-category-label'; category.textContent = item.category;
    meta.append(name, desc, category);
    if (item.link) {
      const links = document.createElement('div'); links.className = 'project-links';
      const link = document.createElement('a'); link.href = item.link; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = 'Open website ↗';
      links.append(link); meta.append(links);
    }
    card.append(visual,meta); grid.append(card);
  }
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(storageKey) || '[]'); if (!Array.isArray(saved)) saved = []; } catch (_) { saved = []; }
  saved.forEach(addProject);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const item = {
      name: document.getElementById('newProjectName').value.trim(),
      category: document.getElementById('newProjectCategory').value,
      description: document.getElementById('newProjectDescription').value.trim(),
      link: document.getElementById('newProjectLink').value.trim()
    };
    if (!item.name || !item.description) return;
    saved.push(item);
    try {
      localStorage.setItem(storageKey, JSON.stringify(saved));
      addProject(item);
      form.reset();
      document.getElementById('projectAdminMessage').textContent = 'Project added on this device.';
      applyFilter('all');
    } catch (_) {
      document.getElementById('projectAdminMessage').textContent = 'Could not save. Browser storage may be full.';
    }
  });
})();
