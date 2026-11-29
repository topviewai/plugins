/** Navigation-only task IDs and filters. No grants, actor credentials, quotes or media URLs. */
export function createTaskNavigator(loadPage) {
  let revision = 0, context = null, page = null, current = null, candidate = null;
  const pages = new Map();
  const ids = (value) => {
    const rows = [value?.data, value?.records, value?.list].find(Array.isArray) || [];
    const result = rows.map((row) => row.boardTaskId || row.taskId);
    if (result.some((id) => typeof id !== "string" || !id) || new Set(result).size !== result.length)
      throw new Error("The asset list changed. Refresh the list and try again.");
    return result;
  };
  function normalize(value, key, number) {
    return { key, number, ids: ids(value), previous: value.previousCursor, next: value.nextCursor,
      total: value.total, size: value.pageSize || 24 };
  }
  function sliceHasMore(entry) {
    if (entry.next != null && entry.next !== "") return true;
    if (context?.folder) return Boolean(entry.next);
    return Number.isFinite(entry.total) && entry.number * entry.size < entry.total;
  }
  function sliceHasBefore(entry) {
    if (entry.previous != null && entry.previous !== "") return true;
    if (context?.folder) return Boolean(entry.previous);
    return entry.number > 1;
  }
  function expandWindow(base, slice, delta) {
    const merged = delta < 0 ? slice.ids.concat(base.ids) : base.ids.concat(slice.ids);
    if (new Set(merged).size !== merged.length)
      throw new Error("The asset list changed. Refresh the list and try again.");
    return {
      key: delta < 0 ? base.key : slice.key,
      number: delta < 0 ? base.number : slice.number,
      ids: merged,
      previous: delta < 0 ? slice.previous : base.previous,
      next: delta < 0 ? base.next : slice.next,
      total: slice.total ?? base.total,
      size: slice.size || base.size,
    };
  }
  function edgeAvailable(delta) {
    if (Object.hasOwn(context, "hasPrev") || Object.hasOwn(context, "hasNext")) {
      return Boolean(delta < 0 ? context.hasPrev : context.hasNext);
    }
    return context.folder
      ? Boolean(delta < 0 ? page.previous : page.next)
      : delta < 0 ? page.number > 1 : Number.isFinite(page.total) && page.number * page.size < page.total;
  }
  function available(delta) {
    if (!context || !page || !page.ids.includes(current)) return false;
    const index = page.ids.indexOf(current) + delta;
    if (index >= 0 && index < page.ids.length) return true;
    return edgeAvailable(delta);
  }
  return {
    reset(value, taskId) {
      ++revision; candidate = null; pages.clear(); context = null; page = null; current = taskId;
      if (!value) return;
      // Copy only the public navigation parameters, never a service/grant object.
      context = { query: value.query || "", mediaType: value.mediaType || "",
        ...(value.folder ? {folder: {...value.folder}} : {}) };
      if (Object.hasOwn(value, "hasPrev")) context.hasPrev = Boolean(value.hasPrev);
      if (Object.hasOwn(value, "hasNext")) context.hasNext = Boolean(value.hasNext);
      if (value.startPageNo != null) context.startPageNo = Number(value.startPageNo) || 1;
      if (value.endPageNo != null) context.endPageNo = Number(value.endPageNo) || 1;
      if (Object.hasOwn(value, "prevCursor")) context.prevCursor = value.prevCursor ?? null;
      if (Object.hasOwn(value, "nextCursor")) context.nextCursor = value.nextCursor ?? null;
      try {page = normalize(value.page, value.folder?.cursor || "first", value.pageNo || 1);}
      catch {context=null;page=null;return;}
      if (!page.ids.includes(taskId)) {context = null; page = null; return;}
      pages.set(context.folder ? page.key : page.number, page);
    },
    available,
    async move(delta) {
      if (![1, -1].includes(delta) || !available(delta)) return null;
      const turn = revision, original = current, originalPage = page;
      let target = page, index = page.ids.indexOf(current) + delta;
      let windowPatch = null;
      if (index < 0 || index >= page.ids.length) {
        const start = context.startPageNo || page.number;
        const end = context.endPageNo || page.number;
        const number = delta < 0 ? start - 1 : end + 1;
        const cursor = delta < 0
          ? (Object.hasOwn(context, "prevCursor") ? context.prevCursor : page.previous)
          : (Object.hasOwn(context, "nextCursor") ? context.nextCursor : page.next);
        const key = context.folder ? cursor : number;
        let slice = pages.get(key);
        if (!slice) {
          const result = await loadPage({ ...context, pageNo: number, cursor });
          if (turn !== revision || original !== current || originalPage !== page) return null;
          slice = normalize(result, key, number);
          if (!slice.ids.length || slice.ids.includes(original) || slice.ids.some((id) => page.ids.includes(id)))
            throw new Error("The asset list changed. Refresh the list and try again.");
          pages.set(key, slice);
          while (pages.size > 5) pages.delete(pages.keys().next().value);
        }
        if (turn !== revision || original !== current || originalPage !== page) return null;
        target = expandWindow(page, slice, delta);
        index = delta < 0 ? slice.ids.length - 1 : page.ids.length;
        windowPatch = delta < 0
          ? { startPageNo: slice.number, prevCursor: slice.previous ?? null, hasPrev: sliceHasBefore(slice) }
          : { endPageNo: slice.number, nextCursor: slice.next ?? null, hasNext: sliceHasMore(slice) };
      }
      if (turn !== revision || original !== current || originalPage !== page) return null;
      candidate = {id: target.ids[index], page: target, turn, window: windowPatch};
      return candidate.id;
    },
    commit(id) {
      if (!candidate || candidate.turn !== revision || candidate.id !== id) return false;
      current = candidate.id; page = candidate.page;
      if (candidate.window && context) Object.assign(context, candidate.window);
      candidate = null;
      return true;
    },
    get current() { return current; },
  };
}
