(function (global) {
  const STORAGE_KEY = "cs344_lab14_taskflow_v3";

  function defaultState() {
    return {
      mode: "zen",
      sound: true,
      xp: 0,
      streak: 0,
      focusedId: null,
      filter: "all",
      query: "",
      tasks: [
        { id: "seed-1", title: "Sketch wireframe for Zen vs. Arcade states", xp: 25, done: false },
        { id: "seed-2", title: "Document design rationale for Lab 14 report", xp: 50, done: false },
      ],
    };
  }

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed, {
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      });
    } catch (_) {
      return defaultState();
    }
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota/private-mode errors
    }
  }

  function createTaskId() {
    try {
      if (global.crypto && typeof global.crypto.randomUUID === "function") {
        return global.crypto.randomUUID();
      }
    } catch (_) {}
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function levelFromXp(xp) {
    return Math.floor(Math.max(0, xp) / 100) + 1;
  }

  function visibleTasks(state) {
    const q = (state.query || "").trim().toLowerCase();
    return state.tasks.filter((t) => {
      if (state.filter === "active" && t.done) return false;
      if (state.filter === "done" && !t.done) return false;
      if (q && !String(t.title).toLowerCase().includes(q)) return false;
      return true;
    });
  }

  global.TaskFlow = global.TaskFlow || {};
  global.TaskFlow.store = {
    loadState,
    saveState,
    createTaskId,
    levelFromXp,
    visibleTasks,
  };
})(window);