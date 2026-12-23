(function () {
  if (!window.TaskFlow || !window.TaskFlow.store || !window.TaskFlow.render) {
    console.error("TaskFlow scripts did not load in order. Check store.js, fx.js, render.js, app.js.");
    return;
  }

  const { loadState, saveState, createTaskId, levelFromXp } = window.TaskFlow.store;
  const { playTone, spawnXpFloat, burstParticles } = window.TaskFlow.fx || {};
  const { render } = window.TaskFlow.render;

  const COMBO_MS = 12000;
  const state = loadState();

  let editingId = null;
  let comboEndsAt = 0;
  let comboTimer = null;
  let lastDeleted = null;
  let toastTimer = null;

  const refs = {
    modeToggle: document.getElementById("modeToggle"),
    modeLabel: document.getElementById("modeLabel"),
    soundToggle: document.getElementById("soundToggle"),
    levelVal: document.getElementById("levelVal"),
    streakVal: document.getElementById("streakVal"),
    xpVal: document.getElementById("xpVal"),
    xpTrack: document.getElementById("xpTrack"),
    xpBar: document.getElementById("xpBar"),
    comboMult: document.getElementById("comboMult"),
    comboFill: document.getElementById("comboFill"),
    taskForm: document.getElementById("taskForm"),
    taskInput: document.getElementById("taskInput"),
    difficultySelect: document.getElementById("difficultySelect"),
    searchInput: document.getElementById("searchInput"),
    taskList: document.getElementById("taskList"),
    remainingCount: document.getElementById("remainingCount"),
    clearCompleted: document.getElementById("clearCompleted"),
    toast: document.getElementById("toast"),
    toastMsg: document.getElementById("toastMsg"),
    undoBtn: document.getElementById("undoBtn"),
    levelBanner: document.getElementById("levelBanner"),
    levelBannerNum: document.getElementById("levelBannerNum"),
    fxCanvas: document.getElementById("fxCanvas"),
  };

  function comboMultiplier() {
    return Date.now() < comboEndsAt ? 1 + Math.min(state.streak * 0.1, 1.0) : 1.0;
  }

  function commit() {
    saveState(state);
    render(state, refs, { editingId, multiplier: comboMultiplier() });
  }

  function startComboLoop() {
    comboEndsAt = Date.now() + COMBO_MS;
    clearInterval(comboTimer);
    comboTimer = setInterval(() => {
      const rem = Math.max(0, comboEndsAt - Date.now());
      if (refs.comboFill) refs.comboFill.style.width = `${(rem / COMBO_MS) * 100}%`;
      if (refs.comboMult) refs.comboMult.textContent = `${comboMultiplier().toFixed(1)}x`;
      if (rem <= 0) clearInterval(comboTimer);
    }, 100);
  }

  function showToast(msg, snapshot) {
    lastDeleted = snapshot;
    refs.toastMsg.textContent = msg;
    refs.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      refs.toast.hidden = true;
      lastDeleted = null;
    }, 5000);
  }

  function showLevelUp(lvl) {
    refs.levelBannerNum.textContent = String(lvl);
    refs.levelBanner.hidden = false;
    if (playTone) playTone("level", { enabled: state.sound, mode: state.mode });
    setTimeout(() => {
      refs.levelBanner.hidden = true;
    }, 2200);
  }

  function finishEdit(id, rawValue, cancel) {
    if (editingId !== id) return;
    editingId = null;
    if (!cancel) {
      const task = state.tasks.find((t) => t.id === id);
      const val = String(rawValue || "").trim();
      if (task && val) task.title = val;
    }
    commit();
  }

  refs.modeToggle?.addEventListener("click", () => {
    state.mode = state.mode === "zen" ? "arcade" : "zen";
    if (playTone) playTone("mode", { enabled: state.sound, mode: state.mode });
    commit();
  });

  refs.soundToggle?.addEventListener("click", () => {
    state.sound = !state.sound;
    commit();
  });

  refs.taskForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = (refs.taskInput?.value || "").trim();
    if (!title) return;
    const xp = Number(refs.difficultySelect?.value) || 25;

    state.tasks.unshift({
      id: createTaskId(),
      title,
      xp,
      done: false,
      createdAt: new Date().toISOString(),
    });

    state.filter = "all";
    state.query = "";
    if (refs.searchInput) refs.searchInput.value = "";
    refs.taskInput.value = "";

    if (playTone) playTone("add", { enabled: state.sound, mode: state.mode });
    commit();
  });

  refs.searchInput?.addEventListener("input", (e) => {
    state.query = e.target.value;
    render(state, refs, { editingId, multiplier: comboMultiplier() });
  });

  document.querySelector(".filters")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    state.filter = btn.dataset.filter;
    commit();
  });

  refs.taskList?.addEventListener("change", (e) => {
    if (e.target.type !== "checkbox") return;
    const li = e.target.closest(".task-item");
    if (!li) return;
    const task = state.tasks.find((t) => t.id === li.dataset.id);
    if (!task) return;

    const prevLevel = levelFromXp(state.xp);
    task.done = e.target.checked;

    if (task.done) {
      state.streak += 1;
      const earned = Math.round(task.xp * comboMultiplier());
      state.xp += earned;
      startComboLoop();

      const rect = e.target.getBoundingClientRect();
      if (state.mode === "arcade") {
        if (spawnXpFloat) spawnXpFloat(rect.left + 20, rect.top, `+${earned} XP`);
        if (burstParticles) burstParticles(refs.fxCanvas, state.mode, rect.left + 10, rect.top + 10);
        if (playTone) playTone("done", { enabled: state.sound, mode: state.mode });
      }
      if (state.focusedId === task.id) state.focusedId = null;
      if (levelFromXp(state.xp) > prevLevel && state.mode === "arcade") {
        showLevelUp(levelFromXp(state.xp));
      }
    } else {
      state.streak = Math.max(0, state.streak - 1);
    }
    commit();
  });

  refs.taskList?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const li = btn.closest(".task-item");
    if (!li) return;
    const id = li.dataset.id;

    if (btn.dataset.action === "delete") {
      const snapshot = state.tasks.slice();
      state.tasks = state.tasks.filter((t) => t.id !== id);
      if (state.focusedId === id) state.focusedId = null;
      showToast("Task deleted", snapshot);
      commit();
    } else if (btn.dataset.action === "focus") {
      state.focusedId = state.focusedId === id ? null : id;
      if (playTone) playTone("mode", { enabled: state.sound, mode: state.mode });
      commit();
    }
  });

  refs.taskList?.addEventListener("dblclick", (e) => {
    const titleEl = e.target.closest(".task-title");
    if (!titleEl) return;
    const li = titleEl.closest(".task-item");
    if (!li) return;
    editingId = li.dataset.id;
    render(state, refs, { editingId, multiplier: comboMultiplier() });
  });

  refs.taskList?.addEventListener("keydown", (e) => {
    if (!e.target.classList.contains("edit-input")) return;
    const li = e.target.closest(".task-item");
    if (!li) return;
    const id = li.dataset.id;
    if (e.key === "Enter") finishEdit(id, e.target.value, false);
    else if (e.key === "Escape") finishEdit(id, e.target.value, true);
  });

  refs.taskList?.addEventListener("focusout", (e) => {
    if (!e.target.classList.contains("edit-input")) return;
    const li = e.target.closest(".task-item");
    if (!li) return;
    finishEdit(li.dataset.id, e.target.value, false);
  });

  refs.clearCompleted?.addEventListener("click", () => {
    const snapshot = state.tasks.slice();
    const remaining = state.tasks.filter((t) => !t.done);
    if (remaining.length === state.tasks.length) return;
    state.tasks = remaining;
    showToast("Cleared completed tasks", snapshot);
    commit();
  });

  refs.undoBtn?.addEventListener("click", () => {
    if (!lastDeleted) return;
    state.tasks = lastDeleted;
    lastDeleted = null;
    refs.toast.hidden = true;
    clearTimeout(toastTimer);
    commit();
  });

  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === "/") {
      e.preventDefault();
      refs.searchInput?.focus();
    } else if (e.key.toLowerCase() === "n") {
      e.preventDefault();
      refs.taskInput?.focus();
    }
  });

  render(state, refs, { editingId, multiplier: comboMultiplier() });
})();