(() => {
  const items = window.catalogItems || [];
  const formats = window.catalogFormats || [];
  const series = window.catalogSeries || [];
  const byId = new Map(items.map(item => [item.id, item]));
  const sections = document.getElementById('catalog-sections');
  const jumps = document.getElementById('catalog-jumps');
  const results = document.getElementById('results-line');
  const search = document.getElementById('search');
  const relatedDialog = document.createElement('dialog');
  relatedDialog.className = 'related-dialog';
  relatedDialog.setAttribute('aria-labelledby', 'related-dialog-title');
  const relatedHeader = document.createElement('div');
  relatedHeader.className = 'related-dialog-header';
  const relatedTitle = document.createElement('h2');
  relatedTitle.id = 'related-dialog-title';
  const closeRelated = document.createElement('button');
  closeRelated.type = 'button';
  closeRelated.className = 'related-dialog-close';
  closeRelated.textContent = 'Close';
  closeRelated.addEventListener('click', () => relatedDialog.close());
  relatedHeader.append(relatedTitle, closeRelated);
  const relatedList = document.createElement('div');
  relatedList.className = 'related-dialog-list';
  relatedDialog.append(relatedHeader, relatedList);
  document.body.append(relatedDialog);
  let relatedTrigger = null;
  relatedDialog.addEventListener('close', () => {
    if (relatedTrigger?.isConnected) relatedTrigger.focus();
    relatedTrigger = null;
  });
  const pageSize = 6;
  const state = { domain: 'All', query: '', shown: Object.fromEntries(formats.map(format => [format.id, pageSize])) };

  function resetShown() {
    formats.forEach(format => { state.shown[format.id] = pageSize; });
  }

  function selectDomain() {
    document.querySelectorAll('[data-filter-domain]').forEach(button => {
      const active = button.dataset.filterDomain === state.domain;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function filteredItems(domain = state.domain) {
    const normalize = value => value.toLocaleLowerCase().replace(/[‐‑‒–—-]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
    const query = normalize(state.query);
    return items.filter(item => {
      const format = formats.find(candidate => candidate.id === item.format);
      const searchText = [item.title, item.description, item.domain, format?.label || '', item.task, item.subject,
        series.find(entry => entry.id === item.series_id)?.title || ''].join(' ');
      const normalizedText = normalize(searchText);
      return (domain === 'All' || item.domain === domain) &&
        (!query || query.split(' ').every(term => normalizedText.includes(term)));
    });
  }

  function action(url, label, primary = false) {
    const link = document.createElement('a');
    link.href = url;
    link.textContent = label;
    if (primary) link.classList.add('tool-primary');
    if (/^https?:\/\//.test(url)) {
      link.target = '_blank';
      link.rel = 'noopener';
    }
    return link;
  }

  function showResource(id) {
    const target = byId.get(id);
    if (!target) return;
    relatedDialog.close();
    state.domain = 'All';
    selectDomain();
    state.query = target.title;
    search.value = target.title;
    resetShown();
    render();
    history.replaceState(null, '', '#resource-' + id);
    const destination = document.getElementById('resource-' + id);
    destination?.focus({ preventScroll: true });
    destination?.scrollIntoView({ block: 'center' });
  }

  function openRelated(item, trigger) {
    relatedTrigger = trigger;
    relatedTitle.textContent = 'Related to ' + item.title;
    relatedList.replaceChildren();
    item.related_ids.forEach(id => {
      const target = byId.get(id);
      if (!target) return;
      const link = document.createElement('a');
      link.href = '#resource-' + id;
      link.className = 'related-dialog-item';
      const image = document.createElement('img');
      image.src = target.image;
      image.alt = '';
      const copy = document.createElement('span');
      const format = formats.find(entry => entry.id === target.format);
      const type = document.createElement('small');
      type.textContent = target.domain + ' · ' + (format?.singular || target.format);
      const title = document.createElement('strong');
      title.textContent = target.title;
      copy.append(type, title);
      link.append(image, copy);
      link.addEventListener('click', event => {
        event.preventDefault();
        showResource(id);
      });
      relatedList.append(link);
    });
    relatedDialog.showModal();
  }

  function promptBlock(item) {
    const block = document.createElement('details');
    block.className = 'prompt-block';
    const summary = document.createElement('summary');
    summary.textContent = 'Try a fictional first prompt';
    const field = document.createElement('textarea');
    field.readOnly = true;
    field.setAttribute('aria-label', 'First prompt for ' + item.title);
    field.value = item.starter_prompt;
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'copy-prompt';
    copy.textContent = 'Copy prompt';
    const expected = document.createElement('p');
    const lead = document.createElement('strong');
    lead.textContent = 'What to expect: ';
    expected.append(lead, document.createTextNode(item.expected_result));
    block.append(summary, field, copy, expected);
    return block;
  }

  function card(item, format) {
    const article = document.createElement('article');
    article.className = 'tool-card';
    article.tabIndex = -1;
    article.dataset.catalogId = item.id;
    const media = document.createElement('div');
    media.className = 'tool-media';
    const image = document.createElement('img');
    image.src = item.image;
    image.alt = item.title + ' preview';
    image.loading = 'lazy';
    media.append(image);
    const content = document.createElement('div');
    content.className = 'tool-content';
    const meta = document.createElement('span');
    meta.className = 'tool-meta';
    meta.textContent = item.episode ? 'Episode ' + item.episode + ' · ' + item.level :
      item.domain + ' · ' + format.singular;
    const title = document.createElement(format.id === 'training' ? 'h5' : 'h3');
    const seriesTitle = series.find(entry => entry.id === item.series_id)?.title;
    title.textContent = seriesTitle && item.title.startsWith(seriesTitle + ': ') ?
      item.title.slice(seriesTitle.length + 2) : item.title;
    const description = document.createElement('p');
    description.className = 'tool-description';
    description.textContent = item.description;
    content.append(meta, title, description);
    if (format.card_note) {
      const note = document.createElement('p');
      note.className = 'tool-format-note';
      note.textContent = format.card_note;
      content.append(note);
    }
    if (item.requirements) {
      const requirements = document.createElement('p');
      requirements.className = 'tool-format-note';
      requirements.textContent = item.requirements;
      content.append(requirements);
    }
    const actions = document.createElement('div');
    actions.className = 'tool-actions';
    actions.append(action(item.primary_url, format.primary_label, true));
    if (item.secondary_url && format.secondary_label) {
      actions.append(action(item.secondary_url, format.secondary_label));
    }
    if (item.related_ids?.length) {
      const related = document.createElement('button');
      related.type = 'button';
      related.className = 'related-trigger';
      related.setAttribute('aria-label', 'Show ' + item.related_ids.length + ' related ' +
        (item.related_ids.length === 1 ? 'resource' : 'resources') + ' for ' + item.title);
      related.title = 'Related resources';
      related.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M10 13a5 5 0 0 0 7.1 0l2.1-2.1a5 5 0 0 0-7.1-7.1L10.9 5M14 11a5 5 0 0 0-7.1 0l-2.1 2.1a5 5 0 0 0 7.1 7.1l1.2-1.2"/></svg><span aria-hidden="true">' + item.related_ids.length + '</span>';
      related.addEventListener('click', () => openRelated(item, related));
      actions.append(related);
    }
    content.append(actions);
    if (item.starter_prompt) content.append(promptBlock(item));
    article.id = 'resource-' + item.id;
    article.append(media, content);
    return article;
  }

  function render() {
    const matches = filteredItems();
    sections.replaceChildren();
    jumps.replaceChildren();
    if (!matches.length) {
      jumps.hidden = true;
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      const title = document.createElement('strong');
      title.textContent = state.domain === 'All' ? 'No solutions found' : 'No matches in ' + state.domain;
      const hasOtherMatches = state.domain !== 'All' && state.query.trim() && filteredItems('All').length;
      const hint = document.createElement('span');
      hint.textContent = hasOtherMatches ? 'This search has matches in another collection.' :
        'Try a different search or choose another collection.';
      empty.append(title, hint);
      if (hasOtherMatches) {
        const searchAll = document.createElement('button');
        searchAll.type = 'button';
        searchAll.className = 'button button-outline';
        searchAll.textContent = 'Search all collections';
        searchAll.addEventListener('click', () => {
          state.domain = 'All';
          resetShown();
          selectDomain();
          render();
          search.focus();
        });
        empty.append(searchAll);
      }
      sections.append(empty);
      results.textContent = 'No matching solutions' + (state.domain === 'All' ? '' : ' in ' + state.domain);
      return;
    }
    jumps.hidden = false;
    let visibleTotal = 0;
    formats.forEach(format => {
      const group = matches.filter(item => item.format === format.id);
      if (!group.length) return;
      const id = 'format-' + format.id;
      const jump = document.createElement('a');
      jump.href = '#' + id;
      jump.textContent = format.label + ' (' + group.length + ')';
      jumps.append(jump);
      const section = document.createElement('section');
      section.className = 'catalog-format';
      section.id = id;
      section.setAttribute('aria-labelledby', id + '-title');
      const heading = document.createElement('div');
      heading.className = 'catalog-format-heading';
      const title = document.createElement('h3');
      title.id = id + '-title';
      title.textContent = format.label;
      const instruction = document.createElement('p');
      instruction.textContent = format.instruction;
      heading.append(title, instruction);
      const grid = document.createElement('div');
      grid.className = 'tool-grid';
      const visible = state.query || format.id === 'training' ? group.length :
        Math.min(group.length, state.shown[format.id] || pageSize);
      visibleTotal += visible;
      section.append(heading);
      if (format.guide_template_id) {
        const template = document.getElementById(format.guide_template_id);
        if (template) section.append(template.content.cloneNode(true));
      }
      if (format.id === 'training') {
        series.forEach(seriesEntry => {
          const episodes = group.filter(item => item.series_id === seriesEntry.id)
            .sort((a, b) => a.episode - b.episode);
          if (!episodes.length) return;
          const seriesGroup = document.createElement('div');
          seriesGroup.className = 'training-series';
          const seriesTitle = document.createElement('h4');
          seriesTitle.textContent = seriesEntry.title;
          const seriesDescription = document.createElement('p');
          seriesDescription.textContent = seriesEntry.description;
          const seriesGrid = document.createElement('div');
          seriesGrid.className = 'tool-grid';
          seriesGrid.append(...episodes.map(item => card(item, format)));
          seriesGroup.append(seriesTitle, seriesDescription, seriesGrid);
          section.append(seriesGroup);
        });
        const standalone = group.filter(item => !item.series_id);
        if (standalone.length) {
          const standaloneGroup = document.createElement('div');
          standaloneGroup.className = 'training-series';
          const standaloneTitle = document.createElement('h4');
          standaloneTitle.textContent = 'Standalone training';
          const standaloneGrid = document.createElement('div');
          standaloneGrid.className = 'tool-grid';
          standaloneGrid.append(...standalone.map(item => card(item, format)));
          standaloneGroup.append(standaloneTitle, standaloneGrid);
          section.append(standaloneGroup);
        }
      } else {
        grid.append(...group.slice(0, visible).map(item => card(item, format)));
        section.append(grid);
      }
      if (visible < group.length) {
        const end = document.createElement('div');
        end.className = 'browse-end';
        const more = document.createElement('button');
        more.className = 'button button-outline';
        more.type = 'button';
        more.textContent = 'Show more ' + format.label;
        more.addEventListener('click', () => {
          state.shown[format.id] += pageSize;
          render();
          document.getElementById(id)?.scrollIntoView({ block: 'start' });
        });
        end.append(more);
        section.append(end);
      }
      sections.append(section);
    });
    results.textContent = 'Showing ' + visibleTotal + ' of ' + matches.length + ' ' +
      (matches.length === 1 ? 'solution' : 'solutions') +
      (state.domain === 'All' ? '' : ' in ' + state.domain);
  }

  document.querySelectorAll('[data-filter-domain]').forEach(button => button.addEventListener('click', () => {
    state.domain = button.dataset.filterDomain;
    resetShown();
    selectDomain();
    render();
  }));
  document.querySelectorAll('[data-domain]').forEach(button => button.addEventListener('click', () => {
    state.domain = button.dataset.domain;
    state.query = '';
    search.value = '';
    resetShown();
    selectDomain();
    render();
    document.getElementById('browse').scrollIntoView({ behavior: 'smooth' });
  }));
  search.addEventListener('input', () => {
    state.query = search.value;
    resetShown();
    render();
  });
  document.querySelectorAll('.demo-card[data-plugin-id]').forEach(demo => {
    const plugin = byId.get(demo.dataset.pluginId);
    if (!plugin || plugin.format !== 'ai-plugin') return;
    const release = demo.querySelector('.demo-release');
    if (release) release.href = plugin.release_url;
    demo.querySelector('.demo-content')?.append(promptBlock(plugin));
  });
  const demoVideos = [...document.querySelectorAll('.demo-video')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const visibleVideos = new Set();
  const userPausedVideos = new WeakSet();
  const userPlayedVideos = new WeakSet();
  function syncDemo(video) {
    if (visibleVideos.has(video) && !userPausedVideos.has(video) &&
        (!reducedMotion.matches || userPlayedVideos.has(video))) video.play().catch(() => {});
    else video.pause();
  }
  demoVideos.forEach(video => {
    if (reducedMotion.matches) {
      video.autoplay = false;
      video.pause();
      video.load();
    }
    video.addEventListener('click', () => {
      if (video.paused) {
        userPausedVideos.delete(video);
        userPlayedVideos.add(video);
        video.play().catch(() => {});
      } else {
        userPlayedVideos.delete(video);
        userPausedVideos.add(video);
        video.pause();
      }
    });
    video.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        video.click();
      }
    });
    video.addEventListener('play', () => video.setAttribute('aria-pressed', 'true'));
    video.addEventListener('pause', () => video.setAttribute('aria-pressed', 'false'));
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) visibleVideos.add(entry.target);
        else {
          visibleVideos.delete(entry.target);
          if (reducedMotion.matches) userPlayedVideos.delete(entry.target);
        }
        syncDemo(entry.target);
      });
    }, { threshold: 0.5 });
    demoVideos.forEach(video => observer.observe(video));
  } else {
    demoVideos.forEach(video => { visibleVideos.add(video); syncDemo(video); });
  }
  reducedMotion.addEventListener?.('change', () => demoVideos.forEach(syncDemo));
  render();
  if (location.hash.startsWith('#resource-')) {
    const target = byId.get(location.hash.slice('#resource-'.length));
    if (target) {
      state.domain = 'All';
      selectDomain();
      state.query = target.title;
      search.value = target.title;
      render();
      document.getElementById('resource-' + target.id)?.scrollIntoView();
    }
  }
  if (location.hash.startsWith('#format-')) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
})();

// Moving banner: four scenes, one at a time. Pauses off screen, when a scene is chosen, and for reduced motion.
(()=>{const r=document.getElementById('rot');if(!r)return;const sc=[...r.querySelectorAll('.sc')],t=r.querySelector('.tabs'),b=[...t.querySelectorAll('button:not(.pz)')],p=t.querySelector('.pz'),st=r.querySelector('.stage'),inn=r.querySelector('.in');let n=0;
const go=i=>{n=i;sc.forEach((s,k)=>{s.classList.toggle('on',k===i);s.setAttribute('aria-hidden',k!==i)});b.forEach((x,k)=>x.setAttribute('aria-pressed',k===i))};
const stop=v=>{t.classList.toggle('stop',v);p.setAttribute('aria-label',v?'Play':'Pause')};
b.forEach((x,k)=>{x.onclick=()=>{stop(true);if(k!==n)go(k)};x.querySelector('s').addEventListener('animationend',()=>go((n+1)%sc.length))});
p.onclick=()=>stop(!t.classList.contains('stop'));
const fit=()=>{const k=Math.min(1,st.clientWidth/600);inn.style.transform='scale('+k+')';st.style.height=516*k+'px'};new ResizeObserver(fit).observe(st);fit();
new IntersectionObserver(e=>r.classList.toggle('held',!e[0].isIntersecting)).observe(r);
stop(matchMedia('(prefers-reduced-motion:reduce)').matches);go(0)})();
