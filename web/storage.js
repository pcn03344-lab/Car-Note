"use strict";

window.GarageStore = (() => {
  const key = "garage-note-v1";
  const checkpointKey = key + ".previous";
  const native = GaragePlatform.nativeStorage;

  function candidates() {
    if (native) {
      const stored = JSON.parse(native.loadData());
      if (stored.error) throw new Error(stored.error);
      if (stored.current !== null || stored.previous !== null) {
        return [stored.current,stored.previous].filter(value => value !== null);
      }
    }
    return [localStorage.getItem(key),localStorage.getItem(checkpointKey)].filter(value => value !== null);
  }

  function commit(text,preservePrevious = true) {
    if (native) {
      const message = native.saveData(text,preservePrevious);
      if (message !== "ok") throw new Error(message || "앱 데이터를 저장할 수 없습니다.");
      return;
    }
    const previous = localStorage.getItem(key);
    // localStorage.setItem replaces one value atomically. A failed write keeps the existing value.
    localStorage.setItem(key,text);
    if (preservePrevious && previous && previous !== text) {
      try { localStorage.setItem(checkpointKey,previous); } catch {}
    }
  }

  return Object.freeze({key,candidates,commit});
})();
