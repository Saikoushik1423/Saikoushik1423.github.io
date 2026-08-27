/* ==========================================================================
   BENTO STUDIO — hydration
   Everything visible comes from data/*.json. A missing/empty file hides its
   section (and its board tile) entirely. No frameworks, no globals leaked.
   ========================================================================== */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const motionOK = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const has = (arr) => Array.isArray(arr) && arr.length > 0;
  const hide = (el) => { if (el) el.hidden = true; };
  const show = (el) => { if (el) el.hidden = false; };
  const text = (id, value) => { const el = $(id); if (el) el.textContent = value == null ? '' : value; };

  const fetchJSON = (name) =>
    fetch('data/' + name + '.json')
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);

  /* ---------- identity helpers ---------- */

  const initialsOf = (name) =>
    String(name || '').trim().split(/\s+/).slice(0, 2).map((w) => (w[0] || '').toUpperCase()).join('') || '•';

  const monogramDataURI = (name) => {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">' +
      '<rect width="512" height="512" fill="#1A1917"/>' +
      '<text x="256" y="256" dy="0.36em" fill="#FCFBF9" font-family="Helvetica, Arial, sans-serif" ' +
      'font-size="190" font-weight="600" text-anchor="middle">' + initialsOf(name) + '</text></svg>';
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  };

  /* ---------- inline SVG icons (fill: currentColor via CSS) ---------- */

  const ICONS = {
    github: 'M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.75 2.69 1.25 3.35.95.1-.75.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.77 1.05.77 2.12 0 1.53-.01 2.76-.01 3.14 0 .31.21.67.8.56A11.52 11.52 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z',
    linkedin: 'M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.55C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.72C24 .77 23.2 0 22.22 0z',
    mail: 'M12 13.5 2 6.75V18a1.5 1.5 0 0 0 1.5 1.5h17A1.5 1.5 0 0 0 22 18V6.75L12 13.5zM12 11 22 4.5a1.5 1.5 0 0 0-1.4-1h-17c-.63 0-1.17.41-1.4 1L12 11z',
    globe: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm7.93 9h-3.45a15.7 15.7 0 0 0-1.4-6.13A8.02 8.02 0 0 1 19.93 11zM12 4.06c.9 1.28 1.94 3.55 2.22 6.94H9.78c.28-3.39 1.32-5.66 2.22-6.94zM4.07 13h3.45c.13 2.31.62 4.43 1.4 6.13A8.02 8.02 0 0 1 4.07 13zm3.45-2H4.07a8.02 8.02 0 0 1 4.85-6.13A15.7 15.7 0 0 0 7.52 11zM12 19.94c-.9-1.28-1.94-3.55-2.22-6.94h4.44c-.28 3.39-1.32 5.66-2.22 6.94zm3.08-.81c.78-1.7 1.27-3.82 1.4-6.13h3.45a8.02 8.02 0 0 1-4.85 6.13z',
    arrow: 'M6.4 18.7 5 17.3 14.9 7.4H7V5.4h11.3v11.3h-2V8.8L6.4 18.7z'
  };

  const iconFor = (platform) => {
    const p = String(platform || '').toLowerCase();
    if (p.includes('git')) return ICONS.github;
    if (p.includes('linked')) return ICONS.linkedin;
    if (p.includes('mail') || p.includes('email')) return ICONS.mail;
    if (p.includes('web') || p.includes('site') || p.includes('portfolio')) return ICONS.globe;
    return ICONS.arrow;
  };

  const socialHTML = (links) => (links || [])
    .filter((l) => l && l.url)
    .map((l) =>
      '<a href="' + esc(l.url) + '" aria-label="' + esc(l.platform || 'Link') + '"' +
      (String(l.url).startsWith('mailto:') ? '' : ' target="_blank" rel="noopener noreferrer"') + '>' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + iconFor(l.platform) + '"/></svg></a>'
    ).join('');

  const chipsHTML = (items, max) => (items || [])
    .slice(0, max || items.length)
    .map((s) => '<span class="chip">' + esc(s) + '</span>')
    .join('');

  /* ---------- fit long display names ---------- */

  function fitName(el, minPx) {
    if (!el || !el.textContent.trim()) return;
    el.style.fontSize = '';
    // batch reads, then one proportional write (plus one corrective pass) —
    // no interleaved read/write layout thrash.
    const base = parseFloat(window.getComputedStyle(el).fontSize);
    const scrollW = el.scrollWidth;
    const clientW = el.clientWidth;
    if (scrollW <= clientW + 1 || clientW === 0) return;
    let size = Math.max(minPx, Math.floor(base * (clientW / scrollW) * 0.98));
    el.style.fontSize = size + 'px';
    if (el.scrollWidth > el.clientWidth + 1 && size > minPx) {
      el.style.fontSize = Math.max(minPx, size - 2) + 'px';
    }
  }

  const refitAll = () => fitName($('identity-name'), 26);

  /* ==========================================================================
     RENDERERS
     ========================================================================== */

  function renderSiteConfig(cfg, hero) {
    const meta = (cfg && cfg.meta) || cfg || {};
    const fallbackTitle = hero && hero.name ? hero.name + (hero.eyebrow ? ' — ' + hero.eyebrow : '') : '';
    const title = meta.title || fallbackTitle;
    if (title) document.title = title;
    const desc = document.querySelector('meta[name="description"]');
    if (desc && meta.description) desc.setAttribute('content', meta.description);
    const author = document.querySelector('meta[name="author"]');
    if (author && meta.author) author.setAttribute('content', meta.author);
  }

  function renderNavigation(nav, hero) {
    const brandName = (nav && nav.brand && nav.brand.name) || (hero && hero.name) || '';
    if (!brandName && !(nav && has(nav.menuItems))) { hide($('nav')); return; }
    text('nav-name', brandName);
    text('nav-monogram', (nav && nav.brand && nav.brand.monogram) || initialsOf(brandName));
    const menu = $('nav-menu');
    if (menu && nav && has(nav.menuItems)) {
      menu.innerHTML = nav.menuItems
        .map((item) => '<li><a class="nav-link" href="' + esc(item.href) + '">' + esc(item.text) + '</a></li>')
        .join('');
    }
  }

  function renderHero(hero) {
    if (!hero || !hero.name) {
      hide($('tile-identity'));
      hide($('tile-stat-1')); hide($('tile-stat-2')); hide($('tile-stat-3'));
      return;
    }

    /* avatar: photo URL or initials monogram — never a broken <img> */
    const avatarBox = $('identity-avatar');
    if (avatarBox) {
      const url = (hero.avatarUrl || '').trim() || monogramDataURI(hero.name);
      const img = document.createElement('img');
      img.alt = hero.avatarAlt || 'Portrait of ' + hero.name;
      img.addEventListener('error', () => { img.src = monogramDataURI(hero.name); }, { once: true });
      img.src = url;
      avatarBox.innerHTML = '';
      avatarBox.appendChild(img);
    }

    if (hero.availability) {
      text('identity-pill-text', hero.availability);
      show($('identity-pill'));
    }

    text('identity-eyebrow', hero.eyebrow || hero.title || '');
    text('identity-name', hero.name);
    text('identity-intro', hero.intro || '');

    const cta = $('identity-cta');
    if (cta) {
      const btns = [];
      if (hero.cta && hero.cta.primary && hero.cta.primary.text) {
        btns.push('<a class="btn btn-primary" href="' + esc(hero.cta.primary.href || '#contact') + '">' + esc(hero.cta.primary.text) + '</a>');
      }
      if (hero.cta && hero.cta.secondary && hero.cta.secondary.text) {
        btns.push('<a class="btn btn-ghost" href="' + esc(hero.cta.secondary.href || '#projects') + '">' + esc(hero.cta.secondary.text) + '</a>');
      }
      cta.innerHTML = btns.join('');
      if (!btns.length) hide(cta);
    }

    if (hero.location) text('identity-location', hero.location);
    else hide($('identity-location'));

    const social = $('identity-social');
    if (social) {
      social.innerHTML = socialHTML(hero.socialLinks);
      if (!social.innerHTML) hide(social);
    }

    /* stat tiles — honest numbers straight from data */
    const tiles = [$('tile-stat-1'), $('tile-stat-2'), $('tile-stat-3')];
    const stats = (hero.stats || []).slice(0, 3);
    tiles.forEach((tile, i) => {
      const stat = stats[i];
      if (!tile) return;
      if (!stat || stat.value == null || stat.value === '') { hide(tile); return; }
      tile.innerHTML =
        '<p class="stat-label mono">' + esc(stat.label) + '</p>' +
        '<p class="stat-value">' + esc(stat.value) + '</p>';
      if (stat.accent) tile.classList.add('is-accent');
      show(tile);
    });

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refitAll);
    refitAll();
  }

  /* ---------- board tiles fed by section data ---------- */

  function renderBoardTimeline(exp) {
    const tile = $('tile-timeline');
    if (!exp || !has(exp.roles)) { hide(tile); return; }
    text('timeline-label', exp.tileLabel || exp.sectionTitle || 'Experience');
    const list = $('timeline-list');
    if (list) {
      list.innerHTML = exp.roles.slice(0, 3).map((role) =>
        '<li' + (role.current ? ' class="is-current"' : '') + '>' +
        '<p class="tl-role">' + esc(role.position) + '</p>' +
        '<p class="tl-meta">' + esc(role.company) + (role.period ? ' · ' + esc(role.period) : '') + '</p>' +
        '</li>'
      ).join('');
    }
    const more = $('timeline-more');
    if (more) {
      if (exp.tileMoreText) more.textContent = exp.tileMoreText;
      else hide(more);
    }
    show(tile);
  }

  function projectTileHTML(project) {
    return (
      '<p class="tile-label mono tp-label">' + esc(project.label || '') + '</p>' +
      '<h3 class="tp-name">' + esc(project.name) + '</h3>' +
      '<p class="tp-desc">' + esc(project.description || '') + '</p>' +
      '<span class="tile-arrow" aria-hidden="true">↗</span>'
    );
  }

  function linkTile(tile, project) {
    const url = has(project.links) ? project.links[0].url : '';
    if (url) {
      tile.setAttribute('href', url);
      tile.setAttribute('target', '_blank');
      tile.setAttribute('rel', 'noopener noreferrer');
      tile.setAttribute('aria-label', project.name + ' — opens in a new tab');
    } else {
      tile.setAttribute('href', '#projects');
      tile.setAttribute('aria-label', project.name + ' — details below');
    }
  }

  function renderBoardProjects(data) {
    const feature = $('tile-feature');
    const tileB = $('tile-project-b');
    const tileC = $('tile-project-c');
    if (!data || !has(data.projects)) { hide(feature); hide(tileB); hide(tileC); return; }

    const list = data.projects;
    const featured = list.find((p) => p.featured) || list[0];
    const rest = list.filter((p) => p !== featured);

    if (feature && featured) {
      text('feature-label', featured.label || data.featuredLabel || 'Featured');
      text('feature-name', featured.name);
      text('feature-desc', featured.description || '');
      const stack = $('feature-stack');
      if (stack) stack.innerHTML = chipsHTML(featured.stack, 4);
      linkTile(feature, featured);
      show(feature);
    }

    [[tileB, rest[0]], [tileC, rest[1]]].forEach(([tile, project]) => {
      if (!tile) return;
      if (!project) { hide(tile); return; }
      tile.innerHTML = projectTileHTML(project);
      linkTile(tile, project);
      show(tile);
    });
  }

  function renderBoardSkills(data) {
    const tile = $('tile-skills');
    if (!data || !has(data.topSkills)) { hide(tile); return; }
    text('skills-tile-label', data.tileLabel || data.sectionTitle || 'Toolkit');
    const chips = $('skills-tile-chips');
    if (chips) {
      let html = chipsHTML(data.topSkills, 8);
      if (data.moreCount > 0) html += '<span class="chip chip-more">+' + esc(data.moreCount) + ' more</span>';
      chips.innerHTML = html;
    }
    show(tile);
  }

  function renderBoardEducation(data) {
    const tile = $('tile-education');
    if (!data || !has(data.schools)) { hide(tile); return; }
    const school = data.schools[0];
    text('education-tile-label', data.tileLabel || data.sectionTitle || 'Education');
    text('education-tile-degree', school.degree);
    text('education-tile-school', school.institution);
    text('education-tile-period', school.period || '');
    show(tile);
  }

  function renderBoardContact(data) {
    const tile = $('tile-contact');
    if (!data || (!data.email && !data.barText)) { hide(tile); return; }
    if (data.availability) text('np-status', data.availability);
    else hide($('np-status'));
    text('np-name', data.barText || data.email || '');
    const cta = $('np-cta');
    if (cta) {
      cta.textContent = data.ctaText || 'Say hello';
      cta.setAttribute('href', data.email ? 'mailto:' + data.email : '#contact');
    }
    show(tile);
  }

  /* ---------- below-the-fold sections ---------- */

  function renderAbout(data) {
    const section = $('about');
    if (!data || !has(data.paragraphs)) { hide(section); return; }
    text('about-label', data.sectionLabel || '');
    text('about-title', data.sectionTitle || 'About');
    const wrap = $('about-paragraphs');
    if (wrap) wrap.innerHTML = data.paragraphs.map((p) => '<p>' + esc(p) + '</p>').join('');
    if (has(data.facts)) {
      const facts = $('about-facts');
      if (facts) {
        facts.innerHTML = data.facts
          .filter((f) => f && f.value)
          .map((f) => '<div><dt>' + esc(f.label) + '</dt><dd>' + esc(f.value) + '</dd></div>')
          .join('');
        if (facts.innerHTML) show($('about-facts-card'));
      }
    }
    show(section);
  }

  function renderExperience(data) {
    const section = $('experience');
    if (!data || !has(data.roles)) { hide(section); return; }
    text('experience-label', data.sectionLabel || '');
    text('experience-title', data.sectionTitle || 'Experience');
    const list = $('role-list');
    if (list) {
      const anyLogo = data.roles.some((r) => r && r.logo);
      list.innerHTML = data.roles.map((role) => {
        const company = [role.company, role.location].filter(Boolean).join(' · ');
        return (
          '<article class="card role-card">' +
            '<div class="role-head">' +
              (anyLogo
                ? '<span class="role-logo">' + (role.logo
                    ? '<img src="' + esc(role.logo) + '" alt="' +
                      esc(role.logoAlt || role.company || '') + '" loading="lazy" decoding="async">'
                    : '') + '</span>'
                : '') +
              '<div><h3 class="role-title">' + esc(role.position) + '</h3>' +
              '<p class="role-company">' + esc(company) + '</p></div>' +
              (role.period
                ? '<span class="role-period">' + (role.current ? '<span class="pill-dot" aria-hidden="true"></span>' : '') + esc(role.period) + '</span>'
                : '') +
            '</div>' +
            (role.summary ? '<p class="role-summary">' + esc(role.summary) + '</p>' : '') +
            (has(role.highlights)
              ? '<ul class="role-points">' + role.highlights.map((h) => '<li>' + esc(h) + '</li>').join('') + '</ul>'
              : '') +
            (has(role.stack) ? '<div class="chip-row">' + chipsHTML(role.stack) + '</div>' : '') +
          '</article>'
        );
      }).join('');
    }
    show(section);
  }

  function renderProjects(data) {
    const section = $('projects');
    if (!data || !has(data.projects)) { hide(section); return; }
    text('projects-label', data.sectionLabel || '');
    text('projects-title', data.sectionTitle || 'Projects');
    const grid = $('project-grid');
    if (grid) {
      grid.innerHTML = data.projects.map((p) => {
        const links = (p.links || [])
          .filter((l) => l && l.url)
          .map((l) =>
            '<a href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer">' + esc(l.label) + ' ↗</a>')
          .join('');
        return (
          '<article class="card project-card' + (p.featured ? ' is-featured' : '') + '">' +
            (p.image
              ? '<div class="project-media"><img src="' + esc(p.image) + '" alt="" loading="lazy" decoding="async"></div>'
              : '') +
            '<p class="project-label mono">' +
              (p.featured ? '<span class="label-dot" aria-hidden="true"></span>' : '') +
              esc(p.label || '') +
            '</p>' +
            '<h3 class="project-name">' + esc(p.name) + '</h3>' +
            '<p class="project-desc">' + esc(p.description || '') + '</p>' +
            '<div class="project-foot">' +
              (has(p.stack) ? '<div class="chip-row">' + chipsHTML(p.stack, 5) + '</div>' : '<span></span>') +
              (links ? '<div class="project-links">' + links + '</div>' : '') +
            '</div>' +
          '</article>'
        );
      }).join('');
    }
    show(section);
  }

  function renderSkills(data) {
    const section = $('skills');
    if (!data || !has(data.groups)) { hide(section); return; }
    text('skills-label', data.sectionLabel || '');
    text('skills-title', data.sectionTitle || 'Skills');
    const ledger = $('skills-ledger');
    if (ledger) {
      ledger.innerHTML = data.groups
        .filter((g) => has(g.skills))
        .map((g) =>
          '<div class="skills-row">' +
            '<div class="skills-row-head"><span class="mono">' + esc(g.name) + '</span>' +
              '<span class="skill-count">' + g.skills.length + '</span></div>' +
            '<div class="chip-row">' + chipsHTML(g.skills) + '</div>' +
          '</div>'
        ).join('');
    }
    show(section);
  }

  function renderEducation(data) {
    const section = $('education');
    const hasSchools = data && has(data.schools);
    const hasCerts = data && has(data.certifications);
    if (!hasSchools && !hasCerts) { hide(section); return; }
    text('education-label', data.sectionLabel || '');
    text('education-title', data.sectionTitle || 'Education');
    const grid = $('education-grid');
    if (grid) {
      const schools = (data.schools || []).map((s) =>
        '<article class="card edu-card">' +
          '<h3 class="edu-degree">' + esc(s.degree) + '</h3>' +
          '<p class="edu-school">' + esc(s.institution) + '</p>' +
          (s.detail ? '<p class="edu-detail">' + esc(s.detail) + '</p>' : '') +
          (s.period ? '<p class="edu-period">' + esc(s.period) + '</p>' : '') +
        '</article>'
      ).join('');
      const certs = hasCerts
        ? '<article class="card cert-card">' +
            '<p class="tile-label mono">' + esc(data.certsLabel || 'Certifications') + '</p>' +
            '<ul class="cert-list">' + data.certifications.map((c) =>
              '<li><span>' + esc(c.name) + (c.issuer ? ' · ' + esc(c.issuer) : '') + '</span>' +
              (c.year ? '<span>' + esc(c.year) + '</span>' : '') + '</li>'
            ).join('') + '</ul>' +
          '</article>'
        : '';
      grid.innerHTML = schools + certs;
    }
    show(section);
  }

  function renderContact(data) {
    const section = $('contact');
    if (!data || (!data.email && !data.subtitle && !has(data.socialLinks))) { hide(section); return; }
    text('contact-label', data.sectionLabel || '');
    text('contact-title', data.sectionTitle || 'Get in touch');
    if (data.subtitle) text('contact-subtitle', data.subtitle);
    else hide($('contact-subtitle'));

    const actions = $('contact-actions');
    if (actions) {
      const btns = [];
      if (data.email) {
        btns.push('<a class="btn btn-primary" href="mailto:' + esc(data.email) + '">' + esc(data.ctaText || 'Say hello') + '</a>');
      }
      if (data.phone) {
        btns.push('<a class="btn btn-ghost" href="tel:' + esc(String(data.phone).replace(/[^+\d]/g, '')) + '">' + esc(data.phone) + '</a>');
      }
      actions.innerHTML = btns.join('');
      if (!btns.length) hide(actions);
    }

    const meta = $('contact-meta');
    if (meta) {
      const bits = [data.location, data.email].filter(Boolean);
      meta.innerHTML = bits.map((b) => '<span>' + esc(b) + '</span>').join('');
      if (!bits.length) hide(meta);
    }

    const social = $('contact-social');
    if (social) {
      social.innerHTML = socialHTML(data.socialLinks);
      if (!social.innerHTML) hide(social);
    }
    show(section);
  }

  function renderFooter(data) {
    const footer = $('footer');
    if (!data || (!data.text && !data.copyright)) { hide(footer); return; }
    text('footer-text', data.text || '');
    text('footer-copyright', data.copyright || '');
    const links = $('footer-links');
    if (links) {
      links.innerHTML = (data.links || [])
        .filter((l) => l && l.url)
        .map((l) => {
          const external = !String(l.url).startsWith('mailto:');
          return '<a href="' + esc(l.url) + '"' + (external ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + esc(l.text) + '</a>';
        }).join('');
      if (!links.innerHTML) hide(links);
    }
    show(footer);
  }

  /* ==========================================================================
     BEHAVIOR
     ========================================================================== */

  function pruneNav() {
    document.querySelectorAll('#nav-menu a').forEach((a) => {
      const href = a.getAttribute('href') || '';
      if (!href.startsWith('#')) return;
      const target = document.getElementById(href.slice(1));
      if (!target || target.hidden) {
        const li = a.closest('li');
        if (li) li.remove();
      }
    });
  }

  function initNavToggle() {
    const toggle = $('nav-toggle');
    const menu = $('nav-menu');
    if (!toggle || !menu) return;
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    menu.addEventListener('click', (e) => {
      if (e.target.closest('a')) {
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('click', (e) => {
      if (!menu.classList.contains('is-open')) return;
      if (!e.target.closest('#nav-menu') && !e.target.closest('#nav-toggle')) {
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function initScrollSpy() {
    if (!('IntersectionObserver' in window)) return;
    const sections = Array.from(document.querySelectorAll('main > section:not([hidden])'));
    const linkFor = {};
    document.querySelectorAll('#nav-menu a').forEach((a) => {
      const href = a.getAttribute('href') || '';
      if (href.startsWith('#')) linkFor[href.slice(1)] = a;
    });
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        document.querySelectorAll('#nav-menu a.is-active').forEach((a) => a.classList.remove('is-active'));
        const link = linkFor[entry.target.id];
        if (link) link.classList.add('is-active');
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    sections.forEach((s) => spy.observe(s));
  }

  function initReveal() {
    if (!motionOK) return;
    // Scroll-driven animations available: the pure-CSS reveal path in
    // styles.css (@supports (animation-timeline: view())) takes over.
    if (window.CSS && CSS.supports && CSS.supports('animation-timeline: view()')) {
      document.documentElement.classList.add('sda');
      return;
    }
    if (!('IntersectionObserver' in window)) return;
    const cards = document.querySelectorAll('.section:not([hidden]) .card, .footer:not([hidden]) .footer-inner');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -32px 0px' });
    cards.forEach((c) => { c.classList.add('reveal'); io.observe(c); });
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(refitAll, 120);
  });

  /* ==========================================================================
     BOOT
     ========================================================================== */

  async function init() {
    const [siteConfig, navigation, hero, about, experience, projects, skills, education, contact, footer] =
      await Promise.all([
        'site-config', 'navigation', 'hero', 'about', 'experience',
        'projects', 'skills', 'education', 'contact', 'footer'
      ].map(fetchJSON));

    renderSiteConfig(siteConfig, hero);
    renderNavigation(navigation, hero);
    renderHero(hero);
    renderBoardTimeline(experience);
    renderBoardProjects(projects);
    renderBoardSkills(skills);
    renderBoardEducation(education);
    renderBoardContact(contact);
    renderAbout(about);
    renderExperience(experience);
    renderProjects(projects);
    renderSkills(skills);
    renderEducation(education);
    renderContact(contact);
    renderFooter(footer);

    pruneNav();
    initNavToggle();
    initScrollSpy();
    initReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
