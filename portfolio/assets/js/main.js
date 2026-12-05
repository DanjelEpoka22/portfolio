/*
 * Portfolio — Danjel Ramku
 * All content comes from /content/*.json (edited in the /admin dashboard).
 * Security: everything is rendered with textContent / createElement (no innerHTML
 * with data), and every URL is checked before it is used, so content cannot inject
 * scripts (XSS) or "javascript:" links.
 */
(function () {
  'use strict';

  /* ---------- Helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value === undefined || value === null || value === false) continue;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else node.setAttribute(key, value === true ? '' : String(value));
    }
    for (const child of [].concat(children)) {
      if (child === null || child === undefined || child === false) continue;
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return node;
  }

  // Only allow http(s), mailto, tel and relative paths. Blocks "javascript:" and "data:" links.
  function safeUrl(url) {
    if (!url || typeof url !== 'string') return null;
    const value = url.trim();
    if (/^(https?:|mailto:|tel:)/i.test(value)) return value;
    if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return null; // any other scheme
    if (value.startsWith('//')) return null;
    return value; // relative path, e.g. assets/uploads/x.png
  }

  function link(href, text, attrs = {}) {
    const url = safeUrl(href);
    if (!url) return null;
    const external = /^https?:/i.test(url);
    return el('a', Object.assign({ href: url }, external ? { target: '_blank', rel: 'noopener noreferrer' } : {}, attrs), [text]);
  }

  function img(src, alt, attrs = {}) {
    const url = safeUrl(src);
    if (!url || /^(mailto|tel):/i.test(url)) return null;
    return el('img', Object.assign({ src: url, alt: alt || '', loading: 'lazy', decoding: 'async' }, attrs));
  }

  async function load(name) {
    const res = await fetch(`content/${name}.json`, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`Could not load ${name}.json`);
    return res.json();
  }

  const icons = {
    server: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/></svg>',
    database: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/></svg>',
    tool: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6z"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.6c0-1.3 0-3-1.9-3s-2.2 1.5-2.2 2.9V21H9z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M12 12v6M9 15l3 3 3-3"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
  };
  // Icons are fixed strings written in this file (never content), so innerHTML is safe here.
  function icon(name) {
    const span = document.createElement('span');
    span.innerHTML = icons[name] || icons.code;
    return span.firstChild;
  }

  function btn(href, text, iconName, primary, attrs = {}) {
    const a = link(href, '', Object.assign({ class: primary ? 'btn primary' : 'btn' }, attrs));
    if (!a) return null;
    a.append(icon(iconName), document.createTextNode(text));
    return a;
  }

  // Very small, safe Markdown: paragraphs, "- " bullet lists, **bold**, `code`, [text](url).
  function renderInline(text) {
    const frag = document.createDocumentFragment();
    const re = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;
    let last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) frag.append(text.slice(last, m.index));
      if (m[1]) frag.append(el('strong', { text: m[1] }));
      else if (m[2]) frag.append(el('code', { text: m[2] }));
      else frag.append(link(m[4], m[3]) || m[3]);
      last = re.lastIndex;
    }
    if (last < text.length) frag.append(text.slice(last));
    return frag;
  }
  function renderMarkdown(src) {
    const root = el('div', { class: 'prose' });
    const blocks = String(src || '').replace(/\r/g, '').split(/\n{2,}/);
    for (const block of blocks) {
      const lines = block.split('\n').filter(l => l.trim());
      if (!lines.length) continue;
      if (lines.every(l => /^\s*[-*]\s+/.test(l))) {
        const ul = el('ul');
        lines.forEach(l => ul.append(el('li', {}, [renderInline(l.replace(/^\s*[-*]\s+/, ''))])));
        root.append(ul);
      } else {
        root.append(el('p', {}, [renderInline(lines.join(' '))]));
      }
    }
    return root;
  }

  function period(start, end) {
    if (!start && !end) return '';
    return [start, end].filter(Boolean).join(' – ');
  }

  function categoryIcon(cat) {
    const c = (cat || '').toLowerCase();
    if (c.includes('security')) return 'shield';
    if (c.includes('back')) return 'server';
    if (c.includes('web')) return 'globe';
    return 'code';
  }

  const CATEGORY_ORDER = ['Back-end', 'Security', 'Web', 'Other'];
  function sortProjects(list) {
    return list.slice().sort((a, b) =>
      (b.featured === true) - (a.featured === true) ||
      String(b.year || '').localeCompare(String(a.year || '')));
  }

  /* ---------- Reveal on scroll ---------- */
  function setupReveal() {
    const items = document.querySelectorAll('.reveal:not(.visible)');
    if (!('IntersectionObserver' in window)) { items.forEach(i => i.classList.add('visible')); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    items.forEach(i => io.observe(i));
  }

  /* ---------- Home page ---------- */
  function renderHero(profile, data) {
    $('#hero-name').textContent = profile.name;
    $('#hero-role').textContent = `${profile.role} · ${profile.focus_line}`;
    $('#hero-tagline').textContent = profile.tagline;
    if (!profile.open_to_work) $('#status').classList.add('hidden');
    $('#footer-name').textContent = `© ${new Date().getFullYear()} ${profile.name}`;

    $('#hero-actions').append(...[
      el('a', { class: 'btn primary', href: '#projects' }, [icon('code'), 'View projects']),
      profile.cv_file ? btn(profile.cv_file, 'Download CV', 'file', false, { download: '' }) : null,
      btn(profile.github, 'GitHub', 'github'),
      btn(profile.linkedin, 'LinkedIn', 'linkedin')
    ].filter(Boolean));

    // Terminal
    const term = $('#terminal');
    const lines = (profile.terminal || []).filter(t => t && t.command);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const addLine = (t) => {
      term.append(el('div', {}, [el('span', { class: 'prompt', text: '$ ' }), el('span', { class: 'cmd', text: t.command })]));
      term.append(el('div', { class: 'out', text: t.output || '' }));
    };
    const finish = () => term.append(el('div', {}, [el('span', { class: 'prompt', text: '$ ' }), el('span', { class: 'cursor' })]));
    if (reduce) { lines.forEach(addLine); finish(); }
    else {
      let i = 0;
      const next = () => { if (i < lines.length) { addLine(lines[i++]); setTimeout(next, 650); } else finish(); };
      setTimeout(next, 300);
    }

    // Stats
    const stats = [
      [String(data.projects.length), 'Projects'],
      [String(data.experience.filter(e => e.company !== 'Freelance').length), 'Companies'],
      ['C# / .NET', 'Main stack'],
      ['MSc', 'Computer Engineering']
    ];
    const box = $('#stats');
    stats.forEach(([v, l]) => box.append(el('div', { class: 'stat' }, [el('b', { text: v }), el('span', { text: l })])));
  }

  function renderAbout(profile, education) {
    const about = $('#about-text');
    about.append(renderMarkdown(profile.summary));
    const latest = education[0];
    const facts = [
      ['Location', profile.location],
      ['Focus', 'Back-end · Security'],
      ['Education', latest ? `${latest.degree.replace('Master of Science', 'MSc').replace('Bachelor of Science', 'BSc')}` : ''],
      ['E-mail', profile.email ? link(`mailto:${profile.email}`, profile.email) : ''],
      ['Phone', profile.phone]
    ];
    const box = $('#facts');
    facts.filter(f => f[1]).forEach(([k, v]) => box.append(el('div', { class: 'fact' }, [el('span', { text: k }), el('span', {}, [v])])));
  }

  function renderExperience(items) {
    const list = $('#experience-list');
    items.forEach(x => {
      const when = el('div', { class: 'tl-when' }, [el('b', { text: x.company }), period(x.start, x.end)]);
      const body = el('div', {}, [
        el('div', { class: 'tl-role', text: x.role }),
        x.location ? el('div', { class: 'tl-meta', text: x.location }) : null,
        (x.points || []).length ? el('ul', { class: 'tl-points' }, x.points.map(p => el('li', { text: p }))) : null,
        (x.tech || []).length ? el('div', { class: 'chips' }, x.tech.map(t => el('span', { class: 'chip', text: t }))) : null
      ]);
      list.append(el('article', { class: 'tl-item reveal' }, [when, body]));
    });
  }

  function projectCard(p) {
    const href = `project.html?p=${encodeURIComponent(p.slug)}`;
    const cover = el('div', { class: 'project-cover' });
    const coverImg = img(p.cover, p.title);
    if (coverImg) cover.append(coverImg);
    else cover.append(el('div', { class: 'cover-fallback' }, [icon(categoryIcon(p.category))]));
    if (p.featured) cover.append(el('span', { class: 'badge-featured', text: 'Featured' }));

    const links = el('div', { class: 'project-links' }, [
      el('a', { href }, ['Details →']),
      link(p.code_url, 'Code'),
      link(p.demo_url, 'Live demo')
    ]);
    return el('article', { class: 'project-card reveal', 'data-category': p.category }, [
      el('a', { href, 'aria-label': p.title, tabindex: '-1' }, [cover]),
      el('div', { class: 'project-body' }, [
        el('div', { class: 'project-kicker', text: [p.category, p.context].filter(Boolean).join(' · ') }),
        el('h3', { class: 'project-title' }, [el('a', { href }, [p.title])]),
        el('p', { class: 'project-summary', text: p.summary }),
        (p.tech || []).length ? el('div', { class: 'chips' }, p.tech.slice(0, 5).map(t => el('span', { class: 'chip', text: t }))) : null,
        links
      ])
    ]);
  }

  function renderProjects(projects) {
    const grid = $('#projects-grid');
    const filters = $('#filters');
    const sorted = sortProjects(projects);
    const cats = [...new Set(sorted.map(p => p.category).filter(Boolean))]
      .sort((a, b) => (CATEGORY_ORDER.indexOf(a) + 99) % 99 - (CATEGORY_ORDER.indexOf(b) + 99) % 99);

    const draw = (cat) => {
      grid.replaceChildren();
      const list = cat === 'All' ? sorted : sorted.filter(p => p.category === cat);
      if (!list.length) { grid.append(el('p', { class: 'empty', text: 'No projects in this category yet.' })); return; }
      list.forEach(p => grid.append(projectCard(p)));
      setupReveal();
    };

    ['All', ...cats].forEach((cat, i) => {
      const b = el('button', { class: 'filter' + (i === 0 ? ' active' : ''), type: 'button', role: 'tab', 'aria-selected': i === 0 ? 'true' : 'false', text: cat });
      b.addEventListener('click', () => {
        filters.querySelectorAll('.filter').forEach(f => { f.classList.remove('active'); f.setAttribute('aria-selected', 'false'); });
        b.classList.add('active'); b.setAttribute('aria-selected', 'true');
        draw(cat);
      });
      filters.append(b);
    });
    draw('All');
  }

  function renderSkills(groups) {
    const grid = $('#skills-grid');
    groups.forEach(g => {
      grid.append(el('div', { class: 'skill-card reveal' }, [
        el('h3', {}, [icon(g.icon || 'code'), g.name]),
        el('div', { class: 'skill-list' }, (g.items || []).map(s => el('span', { text: s })))
      ]));
    });
  }

  function renderCerts(items) {
    if (!items.length) {
      document.querySelector('[data-section-link="certifications"]')?.parentElement.remove();
      return;
    }
    $('#certifications').classList.remove('hidden');
    const grid = $('#cert-grid');
    items.forEach(c => {
      grid.append(el('article', { class: 'cert-card reveal' }, [
        img(c.image, c.name),
        el('h3', { text: c.name }),
        el('div', { class: 'muted', text: [c.issuer, c.date].filter(Boolean).join(' · ') }),
        link(c.credential_url, 'Verify credential →')
      ]));
    });
  }

  function renderEducation(items) {
    const list = $('#education-list');
    items.forEach(x => {
      list.append(el('article', { class: 'tl-item reveal' }, [
        el('div', { class: 'tl-when' }, [el('b', { text: x.school }), period(x.start, x.end)]),
        el('div', {}, [el('div', { class: 'tl-role', text: x.degree }), x.note ? el('div', { class: 'tl-meta', text: x.note }) : null])
      ]));
    });
  }

  function renderContact(profile) {
    const box = $('#contact-actions');
    [
      btn(profile.email ? `mailto:${profile.email}` : '', profile.email || 'E-mail', 'mail', true),
      btn(profile.linkedin, 'LinkedIn', 'linkedin'),
      btn(profile.github, 'GitHub', 'github'),
      profile.cv_file ? btn(profile.cv_file, 'Download CV', 'file', false, { download: '' }) : null
    ].filter(Boolean).forEach(b => box.append(b));
  }

  function setupNav() {
    const toggle = $('.nav-toggle');
    const links = $('.nav-links');
    if (!toggle) return;
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    links.addEventListener('click', e => { if (e.target.tagName === 'A') links.classList.remove('open'); });

    const sections = [...document.querySelectorAll('main section[id]')];
    const navLinks = [...links.querySelectorAll('a')];
    window.addEventListener('scroll', () => {
      let current = '';
      sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) current = s.id; });
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${current}`));
    }, { passive: true });
  }

  async function initHome() {
    setupNav();
    try {
      const [profile, exp, proj, skills, certs, edu] = await Promise.all(
        ['profile', 'experience', 'projects', 'skills', 'certifications', 'education'].map(load));
      const data = { experience: exp.items || [], projects: proj.items || [] };
      renderHero(profile, data);
      renderAbout(profile, edu.items || []);
      renderExperience(data.experience);
      renderProjects(data.projects);
      renderSkills(skills.groups || []);
      renderCerts(certs.items || []);
      renderEducation(edu.items || []);
      renderContact(profile);
    } catch (err) {
      console.error(err);
      $('#projects-grid').append(el('p', { class: 'empty', text: 'Content could not be loaded. If you opened the file directly, run a local server (see README).' }));
    }
    setupReveal();
  }

  /* ---------- Project page ---------- */
  async function initProject() {
    const slug = new URLSearchParams(location.search).get('p');
    const head = $('#project-head');
    try {
      const [proj, profile] = await Promise.all([load('projects'), load('profile')]);
      const p = (proj.items || []).find(x => x.slug === slug);
      if (!p) {
        head.append(el('h1', { text: 'Project not found' }), el('p', { class: 'lead' }, [el('a', { href: 'index.html#projects' }, ['See all projects'])]));
        return;
      }
      document.title = `${p.title} — ${profile.name}`;

      head.append(
        el('div', { class: 'eyebrow', text: [p.category, p.context, p.year].filter(Boolean).join(' · ') }),
        el('h1', { text: p.title }),
        el('p', { class: 'lead', text: p.summary })
      );
      const actions = el('div', { class: 'project-actions' }, [
        btn(p.demo_url, 'Live demo', 'globe', true),
        btn(p.code_url, 'Source code', 'github')
      ].filter(Boolean));
      if (!p.code_url && p.code_private) {
        actions.append(el('span', { class: 'private-note' }, [icon('lock'), ' Source code is private (company project). Details available on request.']));
      }
      if (actions.children.length) head.append(actions);

      const main = $('#project-main');
      const cover = img(p.cover, p.title);
      if (cover) main.append(el('div', { class: 'project-cover-lg' }, [cover]));
      if (p.overview) main.append(el('div', { class: 'block' }, [el('h2', { text: 'Overview' }), renderMarkdown(p.overview)]));
      if ((p.highlights || []).length) {
        main.append(el('div', { class: 'block' }, [el('h2', { text: 'Key features' }),
          el('ul', { class: 'highlights' }, p.highlights.map(h => el('li', {}, [renderInline(h)])))]));
      }
      const gallery = (p.gallery || []).filter(g => g && safeUrl(g.image));
      if (gallery.length) {
        const grid = el('div', { class: 'gallery' });
        const dialog = $('#lightbox');
        gallery.forEach(g => {
          const b = el('button', { type: 'button', 'aria-label': `Open image: ${g.caption || p.title}` }, [
            img(g.image, g.caption || p.title),
            g.caption ? el('figcaption', { text: g.caption }) : null
          ]);
          b.addEventListener('click', () => {
            const big = dialog.querySelector('img');
            big.src = safeUrl(g.image); big.alt = g.caption || p.title;
            dialog.showModal();
          });
          grid.append(b);
        });
        dialog.addEventListener('click', () => dialog.close());
        main.append(el('div', { class: 'block' }, [el('h2', { text: 'Screenshots' }), grid]));
      }

      const side = el('div', { class: 'side-card' }, [
        p.role ? el('h3', { text: 'My role' }) : null,
        p.role ? el('p', { text: p.role }) : null,
        (p.tech || []).length ? el('h3', { text: 'Tech stack' }) : null,
        (p.tech || []).length ? el('div', { class: 'chips' }, p.tech.map(t => el('span', { class: 'chip', text: t }))) : null,
        p.context ? el('h3', { text: 'Context' }) : null,
        p.context ? el('p', { text: p.context }) : null,
        p.year ? el('h3', { text: 'Year' }) : null,
        p.year ? el('p', { text: p.year }) : null
      ]);
      $('#project-side').append(side);
    } catch (err) {
      console.error(err);
      head.append(el('h1', { text: 'Content could not be loaded' }));
    }
  }

  if (document.body.dataset.page === 'project') initProject();
  else initHome();
})();
