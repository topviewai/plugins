/**
 * Page-continuing loader for Board picker and asset grids.
 * Keeps underlying page/cursor pagination reachable without visible prev/next.
 */

export function pageItems(page) {
  if (Array.isArray(page?.data)) return page.data;
  if (Array.isArray(page?.records)) return page.records;
  if (Array.isArray(page?.list)) return page.list;
  if (Array.isArray(page)) return page;
  return [];
}

export function createScrollPager({ getId, pageSize = 24 } = {}) {
  if (typeof getId !== "function") throw new Error("createScrollPager requires getId");
  let generation = 0;
  let inFlight = 0;
  let pageNo = 1;
  let startPageNo = 1;
  let seen = new Set();
  let items = [];
  let hasMore = true;
  let status = "idle";
  let lastError = null;
  let cursor = undefined;
  let prevCursor = undefined;

  const snapshot = () => ({
    generation,
    pageNo,
    startPageNo,
    endPageNo: loadedPageNo(),
    items: items.slice(),
    hasMore,
    hasPrev: startPageNo > 1 || Boolean(prevCursor),
    hasNext: hasMore,
    status,
    lastError,
    seen: seen.size,
    cursor,
    prevCursor,
    inFlight,
  });

  function reset() {
    generation += 1;
    inFlight = 0;
    pageNo = 1;
    startPageNo = 1;
    seen = new Set();
    items = [];
    hasMore = true;
    status = "idle";
    lastError = null;
    cursor = undefined;
    prevCursor = undefined;
    return generation;
  }

  function hasMoreFrom(page, requestPage, rowCount) {
    if (Object.hasOwn(page || {}, "nextCursor")) return Boolean(page.nextCursor);
    const size = page?.pageSize || pageSize;
    if (Number.isFinite(page?.total)) return requestPage * size < page.total;
    return rowCount >= size;
  }

  async function load(fetcher, { append = false } = {}) {
    if (typeof fetcher !== "function") throw new Error("load requires a fetcher");
    if (append) {
      if (inFlight) return { ignored: "busy", stale: false, ...snapshot() };
      if (!hasMore) return { ignored: "done", stale: false, ...snapshot() };
    } else {
      reset();
    }
    const gen = generation;
    const requestPage = append ? pageNo : 1;
    const requestCursor = append ? cursor : undefined;
    inFlight += 1;
    status = "loading";
    lastError = null;
    try {
      const page = await fetcher({
        pageNo: requestPage,
        cursor: requestCursor,
        append,
        generation: gen,
      });
      if (gen !== generation) return { stale: true, generation: gen, current: generation };
      const rows = pageItems(page);
      const unique = [];
      for (const row of rows) {
        const id = getId(row);
        if (id == null || id === "" || seen.has(id)) continue;
        seen.add(id);
        unique.push(row);
      }
      items = append ? items.concat(unique) : unique;
      hasMore = hasMoreFrom(page, requestPage, rows.length);
      if (!append) {
        startPageNo = requestPage;
        prevCursor = page?.previousCursor || undefined;
      }
      if (hasMore) {
        pageNo = requestPage + 1;
        cursor = Object.hasOwn(page || {}, "nextCursor") ? page.nextCursor : undefined;
      } else {
        cursor = undefined;
      }
      status = items.length === 0 ? "empty" : hasMore ? "idle" : "done";
      return { stale: false, unique, page, ignored: null, ...snapshot() };
    } catch (error) {
      if (gen !== generation) return { stale: true, error, generation: gen, current: generation };
      lastError = error;
      status = "error";
      throw error;
    } finally {
      if (gen === generation) inFlight = Math.max(0, inFlight - 1);
    }
  }

  function loadedPageNo() {
    if (!items.length) return 0;
    return hasMore ? Math.max(1, pageNo - 1) : pageNo;
  }

  function patchItems(updater) {
    if (typeof updater !== "function") throw new Error("patchItems requires an updater");
    items = items.map((item) => {
      const next = updater(item);
      return next == null ? item : next;
    });
    return snapshot();
  }

  function prependItems(rows) {
    const list = Array.isArray(rows) ? rows : [];
    const unique = [];
    for (const row of list) {
      const id = getId(row);
      if (id == null || id === "" || seen.has(id)) continue;
      seen.add(id);
      unique.push(row);
    }
    if (unique.length > 0) {
      items = unique.concat(items);
      if (status === "empty") status = hasMore ? "idle" : "done";
    }
    return { unique, ...snapshot() };
  }

  return {
    reset,
    load,
    snapshot,
    patchItems,
    prependItems,
    get items() { return items; },
    get status() { return status; },
    get hasMore() { return hasMore; },
    get lastError() { return lastError; },
    get loadedPageNo() { return loadedPageNo(); },
    get startPageNo() { return startPageNo; },
    get hasPrev() { return startPageNo > 1 || Boolean(prevCursor); },
    get hasNext() { return hasMore; },
    get prevCursor() { return prevCursor; },
    get cursor() { return cursor; },
  };
}


/** Statuses that should keep the asset-grid poll alive. */
export const RUNNING_TASK_STATUSES = ["init", "running", "pending", "processing"];

export function hasRunningTasks(items) {
  return (items || []).some((task) => RUNNING_TASK_STATUSES.includes(task.status));
}

export function mergeLoadedTaskStatuses(items, updates, getId) {
  if (typeof getId !== "function") throw new Error("mergeLoadedTaskStatuses requires getId");
  return (items || []).map((item) => {
    const id = getId(item);
    if (id == null || id === "") return item;
    const fresh = updates.get(String(id)) || updates.get(id);
    if (!fresh) return item;
    return {
      ...item,
      status: fresh.status ?? item.status,
      mediaType: fresh.mediaType ?? item.mediaType,
      ...(fresh.result !== undefined ? { result: fresh.result } : {}),
      ...(fresh.customName !== undefined ? { customName: fresh.customName } : {}),
    };
  });
}

export function statusPollPageCount(loadedPageNo, itemCount, pageSize = 24) {
  const size = Math.max(1, Number(pageSize) || 24);
  const loaded = Math.max(0, Number(loadedPageNo) || 0);
  const byCount = itemCount > 0 ? Math.ceil(itemCount / size) : 0;
  return Math.max(loaded, byCount);
}

export function parseTaskCreatedAtMs(task) {
  const raw = task?.gmtCreate ?? task?.createTime ?? task?.createdAt;
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  if (typeof raw === "string" && raw) {
    const parsed = Date.parse(raw);
    if (Number.isFinite(parsed)) return parsed;
  }
  return Number.NaN;
}

export function maxTaskCreatedAtMs(items, floorMs = null) {
  let max = Number.isFinite(floorMs) ? floorMs : null;
  for (const item of items || []) {
    const ts = parseTaskCreatedAtMs(item);
    if (Number.isFinite(ts) && (max === null || ts > max)) max = ts;
  }
  return max;
}

export function selectNewExternalRows(rows, seenIds, minCreatedAtMs = null, getId = (t) => t?.boardTaskId || t?.taskId) {
  const fresh = [];
  let reachedBoundary = false;
  for (const row of rows || []) {
    const id = getId(row);
    if (id == null || id === "") continue;
    if (seenIds.has(id)) {
      reachedBoundary = true;
      continue;
    }
    const ts = parseTaskCreatedAtMs(row);
    if (Number.isFinite(minCreatedAtMs) && Number.isFinite(ts) && ts < minCreatedAtMs) {
      reachedBoundary = true;
      continue;
    }
    fresh.push(row);
  }
  return { fresh, reachedBoundary };
}

/**
 * Detail navigator context for a merged infinite-scroll window.
 * pageNo is the last *loaded* API page (not 1, not the next request slot).
 * page.data is the full merged list so in-window prev/next stay local.
 */
export function buildAssetNavContext({
  items,
  page,
  pageSize = 24,
  hasMore = false,
  cursor = null,
  loadedPageNo = 1,
  startPageNo,
  prevCursor = null,
  hasPrev,
  hasNext,
  query = "",
  mediaType = "",
  folderKey = null,
} = {}) {
  const size = page?.pageSize || pageSize;
  const endPage = Math.max(1, Number(loadedPageNo) || 1);
  const startPage = Math.max(1, Number(startPageNo) || 1);
  const windowPrev = prevCursor ?? null;
  const windowHasPrev = hasPrev == null ? startPage > 1 || Boolean(windowPrev) : Boolean(hasPrev);
  const windowHasNext = hasNext == null ? Boolean(hasMore) : Boolean(hasNext);
  return {
    query: query || "",
    mediaType: mediaType || "",
    folder: folderKey ? { ...folderKey } : null,
    pageNo: endPage,
    startPageNo: startPage,
    endPageNo: endPage,
    hasPrev: windowHasPrev,
    hasNext: windowHasNext,
    prevCursor: windowPrev,
    nextCursor: windowHasNext ? cursor ?? null : null,
    page: {
      ...(page || {}),
      data: Array.isArray(items) ? items : [],
      records: undefined,
      pageSize: size,
      // Window-level cursors, not the last fetched page's neighbors.
      previousCursor: windowHasPrev ? windowPrev : null,
      nextCursor: windowHasNext ? cursor ?? null : null,
      total: page?.total,
    },
  };
}
