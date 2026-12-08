(function (scope, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    scope.TopviewHomeProjects = api;
    // Suppress the native menu without stopping the project card's own handler.
    scope.document.addEventListener('contextmenu', (event) => event.preventDefault(), { capture: true });
  }
})(globalThis, function () {
  'use strict';
  const t = (key, values) => globalThis.TopviewHomeLocale?.t(key, values) ?? key;

  const studioListSnapshots = {
    board: { state: 'not-loaded' },
    canvas: { state: 'not-loaded' },
    drama: { state: 'not-loaded' },
  };
  let snapshotOwner = 0;
  const kindKey = (kind) => kind === 'Board' ? 'board' : kind === 'Canvas' ? 'canvas' : kind === 'Drama Studio' ? 'drama' : null;
  function resetStudioListSnapshots() {
    studioListSnapshots.board = { state: 'not-loaded' };
    studioListSnapshots.canvas = { state: 'not-loaded' };
    studioListSnapshots.drama = { state: 'not-loaded' };
  }
  function getStudioListSnapshot(kind) {
    return studioListSnapshots[kind] ? { ...studioListSnapshots[kind] } : { state: 'not-loaded' };
  }
  function displayName(value) {
    return typeof value === 'string' && value.trim() ? value.trim() : '';
  }
  function recentListItems(items) {
    return sortProjects(items, 'updatedAt').slice(0, 3).map((item) => ({
      name: item.nameMissing ? null : displayName(item.name) || null,
      updatedAt: item.updatedAt || null,
    }));
  }
  function recordStudioListSnapshot(kind, query, items, { total, hasTotal, failed, pageNo, sort } = {}) {
    const key = kindKey(kind);
    if (!key || (typeof query === 'string' && query.trim())) return;
    if (failed) {
      studioListSnapshots[key] = { state: 'unavailable' };
      return;
    }
    if (!items.length && (pageNo == null || pageNo === 1)) {
      studioListSnapshots[key] = { state: 'empty', count: 0 };
      return;
    }
    const snapshot = { state: 'loaded' };
    if (hasTotal && Number.isInteger(total) && total >= 0) snapshot.count = total;
    else if (kind === 'Canvas') snapshot.count = items.length;
    const canUseRecent = (pageNo == null || pageNo === 1) && (!sort || sort === 'updatedAt' || kind === 'Canvas');
    if (canUseRecent) snapshot.recent = recentListItems(items);
    else if (Array.isArray(studioListSnapshots[key]?.recent)) snapshot.recent = studioListSnapshots[key].recent;
    studioListSnapshots[key] = snapshot;
  }


  function projectTime(value) {
    if (typeof value !== 'string' || !value.trim()) return 0;
    const iso = value.trim().replace(' ', 'T');
    return Date.parse(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(iso) ? iso : `${iso}Z`) || 0;
  }

  function coverUrl(value, resourceOrigin) {
    if (typeof value !== 'string' || !value.trim()) return null;
    const source = value.trim();
    try {
      // Absolute URL or a durable object key resolved by the host's resource origin.
      // No browser-origin fallback: an object key is not a relative page URL.
      if (!/^https:\/\//i.test(source) && (!resourceOrigin || /^[a-z][a-z\d+.-]*:/i.test(source) || source.startsWith('//'))) return null;
      const url = new URL(source, resourceOrigin);
      return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
    } catch {
      return null;
    }
  }

  /** Input matches the main site's CanvasProject type, with no account fields forwarded. */
  function normalizeProjects(items, resourceOrigin) {
    if (!Array.isArray(items)) throw new Error('PROJECTS_INVALID_RESPONSE');
    const seen = new Set();
    return items.map((item) => {
      if (!item || typeof item.canvasId !== 'string' || !item.canvasId.trim() || seen.has(item.canvasId)) throw new Error('PROJECTS_INVALID_RESPONSE');
      seen.add(item.canvasId);
      const candidates = [
        ...(Array.isArray(item.coverUrls) ? item.coverUrls : []),
        ...(Array.isArray(item.coverS3Keys) ? item.coverS3Keys : []),
        item.coverUrl, item.coverS3Key,
      ];
      return {
        canvasId: item.canvasId,
        name: displayName(item.name) || t("projects.untitled"),
        nameMissing: !displayName(item.name),
        covers: [...new Set(candidates.map((value) => coverUrl(value, resourceOrigin)).filter(Boolean))].slice(0, 3),
        createdAt: projectTime(item.gmtCreate ?? item.createdAt),
        updatedAt: projectTime(item.gmtModify ?? item.updatedAt),
      };
    });
  }

  function normalizeBoards(items, resourceOrigin) {
    if (!Array.isArray(items)) throw new Error('PROJECTS_INVALID_RESPONSE');
    return items.map(board => {
      if (!board || !board.boardId) throw new Error('PROJECTS_INVALID_RESPONSE');
      const given = displayName(board.name);
      return {boardId:board.boardId, name:given || t("projects.untitled"), nameMissing: !given,
        covers:(board.recentThumbnails || []).map(url => coverUrl(url,resourceOrigin)).filter(Boolean).slice(0,3),
        createdAt:projectTime(board.gmtCreate), updatedAt:projectTime(board.gmtModify)};
    });
  }

  /** Drama Studio list rows: { projectId, name, coverUrls, studioVersion, phase, updatedAt }. */
  function normalizeDramaProjects(items, resourceOrigin) {
    if (!Array.isArray(items)) throw new Error('PROJECTS_INVALID_RESPONSE');
    const seen = new Set();
    const out = [];
    for (const item of items) {
      if (!item || typeof item.projectId !== 'string' || !item.projectId.trim() ) continue;
      const studioVersion = item.studioVersion === 1 || item.studioVersion === 2 ? item.studioVersion : undefined;
      const key = `${studioVersion ?? ''}:${item.projectId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        dramaId: item.projectId, studioVersion,
        name: displayName(item.name) || t("projects.untitled"),
        nameMissing: !displayName(item.name),
        phase: typeof item.phase === 'string' && item.phase.trim() ? item.phase.trim() : undefined,
        covers: [...new Set((Array.isArray(item.coverUrls) ? item.coverUrls : []).map((value) => coverUrl(value, resourceOrigin)).filter(Boolean))].slice(0, 3),
        createdAt: projectTime(item.createdAt),
        updatedAt: projectTime(item.updatedAt),
      });
    }
    return out;
  }

  function nextProjectSort(sort) { return sort === 'updatedAt' ? 'createdAt' : 'updatedAt'; }

  function sortProjects(items, sort) {
    const field = sort === 'createdAt' ? 'createdAt' : 'updatedAt';
    return [...items].sort((a, b) => b[field] - a[field] || (a.boardId || a.canvasId || a.dramaId).localeCompare(b.boardId || b.canvasId || b.dramaId));
  }

  // One in-memory snapshot per mounted list, never shared across accounts or written to storage.
  // The bridge exposes modified-time pages only; global creation order requires a complete scan.
  function createBoardSnapshot(listBoards, resourceOrigin, context = () => globalThis.topviewHomeServices, now = Date.now) {
    const pageSize = 30, ttl = 30000, maxBoards = 10000, maxBytes = 8 * 1024 * 1024;
    let snapshot;
    const invalid = () => new Error('PROJECTS_INVALID_RESPONSE');
    const cancelled = () => Object.assign(new Error('Board snapshot superseded'), { name: 'AbortError' });
    function invalidate() { snapshot = undefined; }
    function load(query) {
      const source = context();
      if (snapshot && snapshot.query === query && snapshot.source === source && (!snapshot.ready || now() < snapshot.expires)) return snapshot.promise;
      const entry = { query, source, ready: false };
      snapshot = entry;
      const active = () => {
        if (snapshot !== entry || context() !== source) throw cancelled();
      };
      entry.promise = (async () => {
        const boards = new Map();
        let bytes = 0, expected = null;
        const read = async pageNo => {
          active();
          const page = await listBoards({ pageNo, name: query });
          active();
          const batch = normalizeBoards(page?.data || page?.records || page?.list, resourceOrigin);
          const rawTotal = page.total;
          const declared = rawTotal === null || rawTotal === undefined || rawTotal === '' ? null : Number(rawTotal);
          if (declared !== null && (!Number.isSafeInteger(declared) || declared < 0)) throw invalid();
          if (declared !== null) {
            if (expected !== null && declared !== expected) throw invalid();
            expected = declared;
          }
          if (expected > maxBoards) throw Object.assign(invalid(), { code: 'BOARD_SNAPSHOT_LIMIT' });
          if (batch.length > pageSize) throw invalid();
          for (const board of batch) {
            // Duplicated/moving pages must not be presented as a complete global ordering.
            if (boards.has(board.boardId)) throw invalid();
            boards.set(board.boardId, board);
            bytes += JSON.stringify(board).length * 2;
            if (boards.size > maxBoards || bytes > maxBytes) throw Object.assign(invalid(), { code: 'BOARD_SNAPSHOT_LIMIT' });
          }
          return batch.length;
        };
        let count = await read(1);
        if (expected !== null) {
          const pages = Math.ceil(expected / pageSize);
          let nextPage = 2;
          // Only known page ranges are parallelized, with at most three requests in flight.
          await Promise.all(Array.from({ length: Math.min(3, Math.max(0, pages - 1)) }, async () => {
            while (nextPage <= pages) {
              active();
              await read(nextPage++);
            }
          }));
        } else {
          for (let pageNo = 2; count === pageSize; pageNo++) count = await read(pageNo);
        }
        active();
        if (expected !== null && boards.size !== expected) throw invalid();
        const rows = sortProjects([...boards.values()], 'createdAt');
        entry.ready = true;
        entry.expires = now() + ttl;
        return rows;
      })().catch(error => {
        if (snapshot === entry) invalidate();
        throw error;
      });
      return entry.promise;
    }
    return { load, invalidate };
  }

  const dramaPageSize = 30;
  const maxDramaSnapshotProjects = 10000;

  async function readDramaPage(list, resourceOrigin, query, pageNo, studioVersion) {
    const page = await list({ pageNo, pageSize: dramaPageSize, ...(query ? { query } : {}),
      ...(studioVersion === undefined ? {} : { studioVersion }) });
    const raw = page?.data ?? page?.records ?? page?.list ?? page?.projects;
    const invalid = () => new Error('PROJECTS_INVALID_RESPONSE');
    if (!Array.isArray(raw) || raw.length > dramaPageSize) throw invalid();
    const rows = normalizeDramaProjects(raw, resourceOrigin);
    if (rows.length !== raw.length || rows.some(row => !row.updatedAt ||
        (studioVersion !== undefined && row.studioVersion !== studioVersion))) throw invalid();
    const value = page.total;
    const total = value == null || value === '' ? null : Number(value);
    if (total !== null && (!Number.isSafeInteger(total) || total < 0)) throw invalid();
    return { rows, total };
  }

  // The server pages by modification time. Only creation-time sorting needs all rows.
  function createDramaSnapshot(listDramaProjects, resourceOrigin, context = () => globalThis.topviewHomeServices, now = Date.now) {
    const pageSize = dramaPageSize, ttl = 30000, maxProjects = maxDramaSnapshotProjects, maxBytes = 8 * 1024 * 1024;
    let snapshot;
    const invalid = () => new Error('PROJECTS_INVALID_RESPONSE');
    const invalidate = () => { snapshot = undefined; };
    function load(query, studioVersion) {
      if (studioVersion !== undefined && studioVersion !== 1 && studioVersion !== 2) return Promise.reject(invalid());
      const source = context();
      if (snapshot && snapshot.query === query && snapshot.studioVersion === studioVersion && snapshot.source === source && (!snapshot.ready || now() < snapshot.expires)) return snapshot.promise;
      const entry = { query, studioVersion, source, ready: false };
      snapshot = entry;
      const active = () => {
        if (snapshot !== entry || context() !== source) throw Object.assign(new Error('Drama snapshot superseded'), { name: 'AbortError' });
      };
      entry.promise = (async () => {
        const projects = new Map();
        let bytes = 0, expected = null;
        const read = async pageNo => {
          active();
          const { rows: batch, total: declared } = await readDramaPage(listDramaProjects, resourceOrigin, query, pageNo, studioVersion);
          active();
          if (declared !== null) {
            if (expected !== null && expected !== declared) throw invalid();
            expected = declared;
          }
          if (expected > maxProjects) throw Object.assign(invalid(), { code: 'DRAMA_SNAPSHOT_LIMIT' });
          for (const project of batch) {
            const key = `${project.studioVersion ?? ''}:${project.dramaId}`;
            if (projects.has(key)) throw invalid();
            projects.set(key, project);
            bytes += JSON.stringify(project).length * 2;
            if (projects.size > maxProjects || bytes > maxBytes) throw Object.assign(invalid(), { code: 'DRAMA_SNAPSHOT_LIMIT' });
          }
          return batch.length;
        };
        let count = await read(1);
        if (expected !== null) {
          const pages = Math.ceil(expected / pageSize);
          let nextPage = 2;
          await Promise.all(Array.from({ length: Math.min(3, Math.max(0, pages - 1)) }, async () => {
            while (nextPage <= pages) { active(); await read(nextPage++); }
          }));
        } else {
          for (let pageNo = 2; count === pageSize; pageNo++) count = await read(pageNo);
        }
        active();
        if (expected !== null && projects.size !== expected) throw invalid();
        const rows = sortProjects([...projects.values()], 'updatedAt');
        entry.ready = true;
        entry.expires = now() + ttl;
        return { rows, canSortCreated: rows.length > 0 && rows.every(project => project.createdAt > 0) };
      })().catch(error => {
        if (snapshot === entry) invalidate();
        throw error;
      });
      return entry.promise;
    }
    return { load, invalidate };
  }

  function relativeTime(timestamp, now = Date.now()) {
    if (!timestamp) return t("projects.updatedUnknown");
    const minutes = Math.max(0, Math.floor((now - timestamp) / 60000));
    if (minutes < 1) return t("projects.justUpdated");
    const locale = globalThis.TopviewHomeLocale?.language || 'zh-CN';
    const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'always' });
    if (minutes < 60) return relative.format(-minutes, 'minute');
    if (minutes < 1440) return relative.format(-Math.floor(minutes / 60), 'hour');
    return relative.format(-Math.floor(minutes / 1440), 'day');
  }

  /**
   * Host binds both callbacks to the same authorized principal as the credit service.
   * listProjects({signal}) returns the full main-site CanvasProject array.
   * openProject(canvasId) obtains the authorized handoff; no client-invented URL.
   */
  let sortMenuId = 0;
  function mount(container, { listProjects, openProject, listBoards, openBoard, onOpenBoard, listDramaProjects, openDramaProject, onOpenInAgent, canOpenInAgent, resourceOrigin, onContinue, onCreate, onOpenError, onConnect } = {}) {
    const doc = container.ownerDocument;
    const boardSnapshot = createBoardSnapshot(listBoards, resourceOrigin);
    const dramaSnapshot = createDramaSnapshot(listDramaProjects, resourceOrigin);
    let dramaCanSortCreated = false;
    let nonDramaSort = 'updatedAt';
    let kind = 'Canvas', pageNo = 1, total = 0, hasTotal = false, items = [], sort = 'updatedAt', controller, request = 0, disposed = false;
    const owner = ++snapshotOwner;
    const element = (tag, className, text) => {
      const node = doc.createElement(tag);
      node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    };
    const root = element('section', 'account-projects');
    root.setAttribute('aria-label', t("home.projectsTab"));
    const header = element('div', 'account-projects-header');
    header.append(element('h2', 'account-projects-title', t("home.projectsTab")));
    const sortButton = element('button', 'account-projects-sort');
    sortButton.type = 'button';
    sortButton.classList.add('account-projects-order');
    function syncSortButton() {
      sortButton.textContent = sort === 'createdAt' ? t("projects.created") : t("projects.lastChanged");
      sortButton.setAttribute('aria-label', `${t("projects.sortProjects")}：${sortButton.textContent}`);
    }
    syncSortButton();
    // All tabs expose the same sort control; Drama options reflect its validated snapshot.
    function syncSortVisibility() { sortButton.hidden = false; }
    const actions = element('div', 'account-projects-actions account-projects-tools');
    const filters = element('div', 'account-projects-actions account-projects-filters');
    const filterLabelKey = {
      Canvas: "studios.entryCanvas",
      Board: "studios.entryBoard",
      "Drama Studio": "studios.entryDrama",
    };
    for (const value of ['Canvas','Board','Drama Studio']) {
      const filter = element('button', 'account-projects-sort', t(filterLabelKey[value]));
      filter.type = 'button';
      filter.dataset.kind = value;
      filter.setAttribute('aria-pressed', String(kind === value));
      filter.onclick = () => {
        if (kind === value) return;
        closeSortMenu();
        if (value === 'Drama Studio') {
          nonDramaSort = sort;
          sort = 'updatedAt';
          dramaCanSortCreated = false;
        } else if (kind === 'Drama Studio') {
          sort = nonDramaSort;
        }
        syncSortButton();
        kind = value; pageNo = 1;
        syncSortVisibility();
        for (const other of filters.children) other.setAttribute('aria-pressed', String(other === filter));
        search.value = ''; void load();
      };
      filters.append(filter);
    }
    const searchBar = element('form','board-row account-projects-search-bar');
    const search = element('input','account-projects-search');
    search.type = 'search'; search.placeholder = t("projects.find"); search.setAttribute("aria-label",t("projects.find"));
    const submitSearch=element('button','account-projects-sort',t("projects.search"));
    searchBar.onsubmit=event=>{event.preventDefault();pageNo=1;void load();};
    searchBar.append(search, submitSearch, sortButton);
    actions.append(filters);
    const pager=element('div','account-projects-actions');
    const previous=element('button','account-projects-sort',t('studios.previous'));
    const next=element('button','account-projects-sort',t('studios.next'));
    previous.type=next.type='button';
    previous.onclick=()=>{if(previous.disabled)return;pageNo--;void load({ reuse: true });};next.onclick=()=>{if(next.disabled)return;pageNo++;void load({ reuse: true });};
    const pageStatus = element('span','account-projects-page-status');
    pageStatus.setAttribute('aria-live','polite');
    pager.classList.add('account-projects-pager');
    pager.append(previous,pageStatus,next);
    header.append(actions);
    const grid = element('div', 'account-projects-grid');
    const status = element('div', 'account-projects-status');
    status.setAttribute('role', 'status');
    const body = element('div', 'account-projects-body');
    body.append(grid,status);
    root.append(header, searchBar, body, pager);
    container.replaceChildren(root);

    // Placeholder row shared by loading (pulsing skeleton) and empty (static ghost cards).
    function renderSkeleton(kind = 'account-project-skeleton') {
      grid.replaceChildren();
      for (let index = 0; index < 6; index++) {
        const card = element('div', `account-project-card ${kind}`);
        card.setAttribute('aria-hidden', 'true');
        const collage = element('div', 'account-project-collage');
        for (let cell = 0; cell < 3; cell++) collage.append(element('div', `account-project-cover account-project-cover-${cell}`));
        const info = element('div', 'account-project-info');
        info.append(element('span', 'account-project-skeleton-line'), element('span', 'account-project-skeleton-line is-short'));
        card.append(collage, info);
        grid.append(card);
      }
    }

    function showStatus(title, description, retry, action) {
      status.replaceChildren(element('p', 'account-projects-status-title', title));
      if (description) status.append(element('p', 'account-projects-status-description', description));
      status.hidden = false;
      status.classList.remove('is-loading');
      if (action) {
        const button = element('button', action.connect ? 'account-projects-connect' : 'account-projects-create', action.label);
        button.type = 'button';
        let timer;
        button.onclick = async () => {
          if (button.dataset.done === 'true') return;
          // Same tonal-purple "done" state as the Motion Studio button after a fill.
          if (await action.onClick(button) === true && !disposed) {
            button.dataset.done = 'true';
            button.textContent = `✓ ${t("composer.added")}`;
            clearTimeout(timer);
            timer = setTimeout(() => { delete button.dataset.done; button.textContent = action.label; }, 1800);
          }
        };
        status.append(button);
      }
      if (retry) {
        const button = element('button', 'account-projects-retry', t("projects.reload"));
        button.type = 'button';
        button.onclick = load;
        status.append(button);
      }
    }

    let activeMenu;
    function closeMenu() {
      activeMenu?.remove();
      activeMenu = undefined;
    }
    function showMenu(card, project, x, y) {
      closeMenu();
      const menu = element('div', 'account-project-menu');
      menu.popover = 'auto';
      const menuAction = (label, pathData) => {
        const button = element('button', '', label);
        button.type = 'button';
        const icon = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
        icon.setAttribute('viewBox', '0 0 24 24');
        icon.setAttribute('aria-hidden', 'true');
        const path = doc.createElementNS(icon.namespaceURI, 'path');
        path.setAttribute('d', pathData);
        icon.append(path);
        button.prepend(icon);
        return button;
      };
      const resume = menuAction(t('projects.continueInAgent'),
        'M20 12.5a4 4 0 0 1-4 4H9l-5 4v-13a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4z M8 9h8 M8 12.5h5');
      const open = menuAction(t('projects.defaultBrowser'),
        'M14 4h6v6 M20 4l-9 9 M10 5H7a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3h9a3 3 0 0 0 3-3v-3');
      const run = (action) => {
        closeMenu();
        card.focus();
        action();
      };
      open.onclick = () => run(() => openInBrowser(project, card));
      resume.onclick = () => run(() => onContinue(project, card));
      menu.append(resume, open);
      root.append(menu);
      activeMenu = menu;
      menu.addEventListener('toggle', () => {
        if (activeMenu === menu && !menu.matches(':popover-open')) closeMenu();
      });
      menu.showPopover();
      menu.style.left = Math.max(0, Math.min(x, doc.documentElement.clientWidth - menu.offsetWidth)) + 'px';
      menu.style.top = Math.max(0, Math.min(y, doc.documentElement.clientHeight - menu.offsetHeight)) + 'px';
      resume.focus();
    }
    async function openInBrowser(project, card) {
      const open = project.dramaId ? openDramaProject : project.boardId ? openBoard : openProject;
      if (typeof open !== 'function') {
        onOpenError?.({ code: "AUTHORIZATION_REQUIRED" }, card);
        return;
      }
      card.disabled = true;
      try { await open(project.dramaId || project.boardId || project.canvasId); }
      catch (error) {
        card.disabled = false;
        if (!disposed) onOpenError?.(error, card, project);
      }
      finally { card.disabled = false; }
    }
    function syncCopy() {
      root.setAttribute('aria-label', t("home.projectsTab"));
      header.querySelector('h2').textContent = t("home.projectsTab");
      search.placeholder = t("projects.find");
      search.setAttribute('aria-label', t("projects.find"));
      submitSearch.textContent = t("projects.search");
      for (const filter of filters.children) {
        const key = filterLabelKey[filter.dataset.kind];
        if (key) filter.textContent = t(key);
      }
      previous.textContent = t("studios.previous");
      next.textContent = t("studios.next");
      const number = value => new Intl.NumberFormat(globalThis.TopviewHomeLocale?.language || 'en').format(value);
      pager.setAttribute('role', 'navigation');
      const label = hasTotal ? t("projects.pageStatus", { page: number(pageNo), pages: number(Math.max(1, Math.ceil(total / 30))) }) : t("home.projectsTab");
      pager.setAttribute('aria-label',label);
      pageStatus.textContent = hasTotal ? label : '';
      pageStatus.hidden = !hasTotal;
      syncSortButton();
    }
    function render() {
      syncCopy();
      closeSortMenu();
      closeMenu();
      grid.replaceChildren();
      pager.hidden = kind === 'Canvas' || total <= 30;
      previous.disabled = pageNo <= 1; next.disabled = pageNo * 30 >= total;
      status.hidden = items.length > 0;
      status.classList.remove('is-loading');
      root.classList.toggle('is-empty', !items.length);
      root.dataset.state = items.length ? 'ready' : search.value.trim() ? 'no-results' : 'empty';
      if (!items.length) {
        grid.replaceChildren();
        const create = root.dataset.state === 'empty' && typeof onCreate === 'function'
          ? { label: t("workbench.createNow"), onClick: button => onCreate(kind, button) }
          : null;
        showStatus(t(search.value.trim() ? "projects.noResults" : "projects.empty"), "", false, create);
        return;
      }
      for (const project of kind === 'Drama Studio' ? items : sortProjects(items, sort)) {
        const card = element('button', 'account-project-card');
        card.type = 'button';
        if (project.boardId) card.dataset.boardId = project.boardId;
        const opensBoard = Boolean(project.boardId && onOpenBoard);
        const isDrama = Boolean(project.dramaId);
        card.setAttribute('aria-label', onContinue && !(onOpenInAgent && canOpenInAgent?.()) && !opensBoard && !isDrama ? project.name + " · " + t("projects.continueInAgent") : t("projects.open", { name: project.name }));
        const collage = element('div', 'account-project-collage');
        for (let index = 0; index < 3; index++) {
          const cell = element('div', `account-project-cover account-project-cover-${index}`);
          if (project.covers[index]) {
            const image = element('img', '');
            image.alt = '';
            image.loading = 'lazy';
            image.decoding = 'async';
            image.referrerPolicy = 'no-referrer';
            image.src = project.covers[index];
            image.onerror = () => image.remove();
            cell.append(image);
          }
          collage.append(cell);
        }
        const info = element('div', 'account-project-info');
        const name = element('h3', 'account-project-name', project.name);
        name.title = project.name;
        info.append(name, element('p', 'account-project-time', kind + ' · ' + relativeTime(project.updatedAt)));
        card.append(collage, info);
        card.onclick = async () => {
          if (onOpenInAgent && canOpenInAgent?.()) {
            card.disabled = true;
            try { await onOpenInAgent(project); }
            catch (error) { if (!disposed) onOpenError?.(error, card, project); }
            finally { card.disabled = false; }
          }
          else if (opensBoard) onOpenBoard(project.boardId);
          else if (isDrama) void openInBrowser(project, card);
          else if (onContinue) onContinue(project, card);
          else void openInBrowser(project, card);
        };
        if (onContinue && !isDrama) {
          card.oncontextmenu = (event) => {
            event.preventDefault();
            const rect = card.getBoundingClientRect();
            showMenu(card, project, event.clientX || rect.left, event.clientY || rect.bottom);
          };
        }
        grid.append(card);
      }
    }

    async function load({ reuse = false } = {}) {
      if (disposed) return;
      closeSortMenu();
      if (!reuse) { boardSnapshot.invalidate(); dramaSnapshot.invalidate(); }
      const source = globalThis.topviewHomeServices;
      syncCopy();
      const current = ++request;
      controller?.abort();
      controller = new AbortController();
      grid.replaceChildren();
      pager.hidden = true;
      items = []; // Never retain the previous account's projects across a reload.
      hasTotal = false;
      root.classList.remove('is-empty');
      root.dataset.state = 'loading';
      root.setAttribute('aria-busy', 'true');
      sortButton.disabled = true;
      showStatus(t("projects.loading"), t("projects.description"));
      status.classList.add('is-loading'); // announced to assistive tech; the skeleton row is what is seen
      renderSkeleton();
      try {
        const query = search.value.trim();
        if (kind === 'Board') {
          if (typeof listBoards !== 'function') throw Object.assign(new Error(), {code:'AUTHORIZATION_REQUIRED'});
          const sortByCreation = sort === 'createdAt';
          if (sortByCreation) {
            const rows = await boardSnapshot.load(query);
            if (disposed || current !== request) return;
            total = rows.length;
            hasTotal = true;
            pageNo = Math.max(1, Math.min(pageNo, Math.ceil(total / 30)));
            items = rows.slice((pageNo - 1) * 30, pageNo * 30);
          } else {
            const page = await listBoards({pageNo, name: query});
            if (disposed || current !== request) return;
            items = normalizeBoards(page.data || page.records || page.list, resourceOrigin);
            total = Number(page.total) || items.length;
            hasTotal = page.total !== null && page.total !== undefined && page.total !== '' && Number.isFinite(Number(page.total)) && Number(page.total) >= 0;
          }
        } else if (kind === 'Drama Studio') {
          if (typeof listDramaProjects !== 'function') throw Object.assign(new Error(), {code:'AUTHORIZATION_REQUIRED'});
          if (sort === 'createdAt') {
            let snapshot;
            try {
              snapshot = await dramaSnapshot.load(query);
            } catch (error) {
              if (error?.code !== 'DRAMA_SNAPSHOT_LIMIT') throw error;
            }
            if (disposed || current !== request) return;
            if (snapshot?.canSortCreated) {
              total = snapshot.rows.length; hasTotal = true;
              pageNo = Math.max(1, Math.min(pageNo, Math.ceil(total / dramaPageSize)));
              items = sortProjects(snapshot.rows, sort).slice((pageNo - 1) * dramaPageSize, pageNo * dramaPageSize);
              dramaCanSortCreated = true;
            } else {
              sort = 'updatedAt'; pageNo = 1; dramaCanSortCreated = false;
            }
          } else {
            dramaCanSortCreated = true;
          }
          if (sort === 'updatedAt') {
            let page = await readDramaPage(listDramaProjects, resourceOrigin, query, pageNo);
            if (disposed || current !== request) return;
            let knownTotal = page.total;
            if (!page.rows.length && pageNo > 1) {
              knownTotal ??= (pageNo - 1) * dramaPageSize;
              pageNo = Math.max(1, Math.min(pageNo - 1, Math.ceil(knownTotal / dramaPageSize)));
              page = await readDramaPage(listDramaProjects, resourceOrigin, query, pageNo);
              if (disposed || current !== request) return;
            }
            items = page.rows;
            hasTotal = knownTotal !== null;
            total = knownTotal ?? ((pageNo - 1) * dramaPageSize + items.length + Number(items.length === dramaPageSize));
            dramaCanSortCreated = dramaCanSortCreated && total <= maxDramaSnapshotProjects &&
              items.length > 0 && items.every(row => row.createdAt > 0);
          }
        } else {
          if (typeof listProjects !== 'function') throw Object.assign(new Error(), {code:'AUTHORIZATION_REQUIRED'});
          const result = await listProjects({signal:controller.signal});
          if (disposed || current !== request) return;
          items = normalizeProjects(result, resourceOrigin).filter(item => item.name.toLowerCase().includes(query.toLowerCase()));
        }
        if (source !== globalThis.topviewHomeServices) { pageNo = 1; void load(); return; }
        recordStudioListSnapshot(kind, query, items, { total, hasTotal, pageNo, sort });
        render();
      } catch (error) {
        if (disposed || current !== request) return;
        if (source !== globalThis.topviewHomeServices) { pageNo = 1; void load(); return; }
        recordStudioListSnapshot(kind, search.value.trim(), [], { failed: true });
        grid.replaceChildren();
        root.classList.remove('is-empty');
        root.dataset.state = error?.code === 'AUTHORIZATION_REQUIRED' || error?.messageKey === 'host.websiteSignIn' ? 'connect' : 'error';
        if (error?.code === 'AUTHORIZATION_REQUIRED' || error?.messageKey === 'host.websiteSignIn') showStatus(t("projects.connectAccount"), t("projects.connectHint"), false, {
          label: t("projects.connectCta"),
          connect: true,
          onClick: () => onConnect?.()
        });
        else {
          showStatus(t("projects.loadFailed"), t("projects.readFailed"), true);
          if (kind === 'Drama Studio' && pageNo > 1) {
            syncCopy();
            previous.disabled = false;
            next.disabled = true;
            pager.hidden = false;
          }
        }
      } finally {
        if (!disposed && current === request) {
          root.setAttribute('aria-busy', 'false');
          sortButton.disabled = !items.length;
          syncSortVisibility();
        }
      }
    }
    const sortMenu = element('div', 'account-project-sort-menu');
    sortMenu.hidden = true;
    sortMenu.id = `account-project-sort-${++sortMenuId}`;
    sortButton.setAttribute('aria-controls', sortMenu.id);
    sortMenu.setAttribute('role', 'menu');
    sortMenu.setAttribute('aria-label', t('projects.sortProjects'));
    let sortAnchor = null, sortAnchorRect = null;
    function closeSortMenu(restore = false) {
      sortMenu.hidden = true;
      sortButton.setAttribute('aria-expanded', 'false');
      if (restore && !sortButton.disabled) sortButton.focus();
    }
    function openSortMenu(last = false) {
      if (sortButton.disabled) return;
      closeMenu();
      sortMenu.replaceChildren();
      sortAnchor = sortButton;
      for (const field of ['updatedAt', 'createdAt']) {
        const option = element('button', '', t(field === 'createdAt' ? 'projects.created' : 'projects.lastChanged'));
        option.type = 'button'; option.tabIndex = -1;
        option.dataset.sort = field;
        option.setAttribute('role', 'menuitemradio');
        option.setAttribute('aria-checked', String(sort === field));
        option.disabled = kind === 'Drama Studio' && field === 'createdAt' && !dramaCanSortCreated;
        option.setAttribute('aria-disabled', String(option.disabled));
        if (sort === field) {
          const check = element('span', 'account-project-sort-check', '✓');
          check.setAttribute('aria-hidden', 'true'); option.append(check);
        }
        option.onclick = async () => {
          if (option.disabled) return;
          closeSortMenu(true);
          if (sort === field) return;
          sort = field; syncSortButton();
          if (kind === 'Board' || kind === 'Drama Studio') {
            pageNo = 1;
            await load({ reuse: kind === 'Drama Studio' });
            if (!disposed && !sortButton.disabled && (doc.activeElement === doc.body || doc.activeElement === sortButton)) sortButton.focus();
          } else render();
        };
        sortMenu.append(option);
      }
      if (!sortMenu.isConnected) doc.body.append(sortMenu);
      sortMenu.hidden = false;
      sortButton.setAttribute('aria-expanded', 'true');
      const anchor = sortButton.getBoundingClientRect();
      sortAnchorRect = anchor;
      const width = sortMenu.offsetWidth, height = sortMenu.offsetHeight;
      const viewportWidth = doc.documentElement.clientWidth, viewportHeight = doc.documentElement.clientHeight;
      sortMenu.style.left = `${Math.max(8, Math.min(anchor.right - width, viewportWidth - width - 8))}px`;
      sortMenu.style.top = `${anchor.bottom + height + 12 > viewportHeight ? Math.max(8, anchor.top - height - 6) : anchor.bottom + 6}px`;
      const options = [...sortMenu.children].filter(option => !option.disabled);
      (last ? options[options.length - 1] : options.find(option => option.getAttribute('aria-checked') === 'true') || options[0])?.focus();
    }
    sortButton.setAttribute('aria-haspopup', 'menu');
    sortButton.setAttribute('aria-expanded', 'false');
    sortButton.onclick = () => sortMenu.hidden ? openSortMenu() : closeSortMenu(true);
    sortButton.onkeydown = event => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); openSortMenu(event.key === 'ArrowUp'); }
    };
    sortMenu.onkeydown = event => {
      if (event.key === 'Escape') { event.preventDefault(); closeSortMenu(true); }
      else if (event.key === 'Tab') closeSortMenu(true); // Native Tab continues from the trigger, without trapping focus.
      else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        const options = [...sortMenu.children].filter(option => !option.disabled), index = options.indexOf(doc.activeElement);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
        options[next]?.focus();
      }
    };
    const outsideSort = event => { if (!sortMenu.contains(event.target) && !sortButton.contains(event.target)) closeSortMenu(); };
    const leaveSort = () => { if (!sortMenu.hidden && !sortMenu.contains(doc.activeElement) && doc.activeElement !== sortAnchor) closeSortMenu(); };
    const repositionSort = event => {
      if (sortMenu.hidden || sortMenu.contains(event?.target)) return;
      const current = sortButton.getBoundingClientRect();
      // A focus/click can queue a scroll event before opening. Ignore that event
      // when the anchor has not actually moved; do close on real viewport changes.
      if (event?.type === 'resize' || !sortAnchorRect || Math.abs(current.top - sortAnchorRect.top) > .5 || Math.abs(current.left - sortAnchorRect.left) > .5) closeSortMenu();
    };
    doc.addEventListener('pointerdown', outsideSort, true);
    doc.addEventListener('focusin', leaveSort);
    doc.addEventListener('scroll', repositionSort, true);
    globalThis.addEventListener?.('resize', repositionSort);
    let contextRefreshQueued = false;
    const contextChanged = () => {
      closeSortMenu(); boardSnapshot.invalidate(); dramaSnapshot.invalidate(); ++request; controller?.abort();
      if (contextRefreshQueued) return;
      contextRefreshQueued = true;
      Promise.resolve().then(() => {
        contextRefreshQueued = false;
        // app.mjs may have remounted the list during the same Host notification.
        if (!disposed) { pageNo = 1; void load(); }
      });
    };
    const boardClosed = event => {
      if (event.target.classList?.contains('board-dialog')) {
        boardSnapshot.invalidate();
        if (kind === 'Board') void load();
      }
    };
    const visibleAgain = () => {
      if (doc.visibilityState === 'hidden') { closeSortMenu(); boardSnapshot.invalidate(); dramaSnapshot.invalidate(); }
      else if (kind === 'Board' || kind === 'Drama Studio') void load();
    };
    const workspaceLeft = event => {
      boardSnapshot.invalidate();
      if (kind !== 'Board') return;
      const before = doc.activeElement;
      void load().then(() => {
        if (!event.detail?.restoreProjectFocus || disposed ||
            (doc.activeElement !== before && !(doc.activeElement === doc.body && !before?.isConnected))) return;
        const target = [...grid.querySelectorAll('[data-board-id]')].find(node=>node.dataset.boardId===event.detail.boardId);
        (target || search).focus({preventScroll:true});
      });
    };
    globalThis.addEventListener?.('topview:board-workspace-left', workspaceLeft);
    globalThis.addEventListener?.('topview:services-installed', contextChanged);
    globalThis.addEventListener?.('topview:services-ready', contextChanged);
    doc.addEventListener('close', boardClosed, true);
    doc.addEventListener('visibilitychange', visibleAgain);
    void load();
    return {
      reload: load,
      dispose() {
        closeMenu(); closeSortMenu(); sortMenu.remove(); disposed = true; ++request; controller?.abort(); boardSnapshot.invalidate(); dramaSnapshot.invalidate();
        if (snapshotOwner === owner) resetStudioListSnapshots();
        doc.removeEventListener('pointerdown', outsideSort, true);
        doc.removeEventListener('focusin', leaveSort);
        doc.removeEventListener('scroll', repositionSort, true);
        globalThis.removeEventListener?.('resize', repositionSort);
        globalThis.removeEventListener?.('topview:services-installed', contextChanged);
        globalThis.removeEventListener?.('topview:services-ready', contextChanged);
        globalThis.removeEventListener?.('topview:board-workspace-left', workspaceLeft);
        doc.removeEventListener('close', boardClosed, true);
        doc.removeEventListener('visibilitychange', visibleAgain);
        container.replaceChildren();
      },
    };
  }

  return { projectTime, normalizeBoards, normalizeDramaProjects, normalizeProjects, sortProjects, nextProjectSort, relativeTime, createBoardSnapshot, createDramaSnapshot, getStudioListSnapshot, mount };
});
