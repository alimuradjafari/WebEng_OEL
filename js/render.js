(function (global) {
  const { levelFromXp, visibleTasks } = global.TaskFlow.store;

  function render(state, refs, opts) {
    const editingId = opts && opts.editingId;
    const multiplier = (opts && opts.multiplier) || 1.0;
    const isArcade = state.mode === "arcade";

    document.documentElement.dataset.mode = state.mode;
    refs.modeToggle.setAttribute("aria-pressed", String(isArcade));
    refs.modeToggle.textContent = isArcade ? "Zen Mode" : "Engage Mode";
    refs.modeLabel.textContent = isArcade
      ? "Arcade mode • Gamified HUD active"
      : "Minimalist mode • Fast & clutter-free";

    refs.soundToggle.textContent = state.sound ? "SFX: On" : "SFX: Off";
    refs.soundToggle.setAttribute("aria-pressed", String(!state.sound));

    const level = levelFromXp(state.xp);
    const progress = state.xp % 100;
    refs.levelVal.textContent = String(level);
    refs.streakVal.textContent = String(state.streak);
    refs.xpVal.textContent = String(state.xp);
    refs.xpBar.style.width = `${progress}%`;
    refs.xpTrack.setAttribute("aria-valuenow", String(progress));
    refs.comboMult.textContent = `${multiplier.toFixed(1)}x`;

    document.querySelectorAll(".chip").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.filter === state.filter);
    });

    const items = visibleTasks(state);
    refs.taskList.innerHTML = "";

    if (items.length === 0) {
      const empty = document.createElement("li");
      empty.className = "empty";
      empty.textContent =
        state.tasks.length === 0
          ? "No tasks yet. Add one above to get started."
          : "No tasks match your current filter.";
      refs.taskList.appendChild(empty);
    } else {
      for (const task of items) {
        const li = document.createElement("li");
        li.className = `task-item${task.done ? " done" : ""}${state.focusedId === task.id ? " is-focused" : ""}`;
        li.dataset.id = task.id;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-check";
        checkbox.checked = Boolean(task.done);
        checkbox.setAttribute("aria-label", `Complete ${task.title}`);

        const timeEl = document.createElement("span");
        timeEl.className = "task-time";
        if (task.createdAt) {
          const d = new Date(task.createdAt);
          timeEl.textContent = d.toLocaleString([], {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          });
        }

        let middle;
        if (editingId === task.id) {
          middle = document.createElement("input");
          middle.type = "text";
          middle.className = "edit-input";
          middle.value = task.title;
          middle.maxLength = 140;
        } else {
          middle = document.createElement("span");
          middle.className = "task-title";
          middle.textContent = task.title;
          middle.title = "Double-click to edit";
        }

        const pill = document.createElement("span");
        pill.className = "xp-pill";
        pill.textContent = `+${task.xp || 25} XP`;

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const focusBtn = document.createElement("button");
        focusBtn.type = "button";
        focusBtn.className = "btn icon arcade-only";
        focusBtn.dataset.action = "focus";
        focusBtn.textContent = state.focusedId === task.id ? "Active" : "Focus";
        focusBtn.setAttribute("aria-label", `Focus ${task.title}`);

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn icon danger";
        delBtn.dataset.action = "delete";
        delBtn.textContent = "×";
        delBtn.setAttribute("aria-label", `Delete ${task.title}`);

        actions.appendChild(focusBtn);
        actions.appendChild(delBtn);

        li.appendChild(checkbox);
        if (task.createdAt) li.appendChild(timeEl);
        li.appendChild(middle);
        li.appendChild(pill);
        li.appendChild(actions);
        refs.taskList.appendChild(li);
      }
    }

    const remaining = state.tasks.filter((t) => !t.done).length;
    refs.remainingCount.textContent = `${remaining} left`;

    if (editingId) {
      const input = refs.taskList.querySelector(".edit-input");
      if (input) {
        input.focus();
        input.select();
      }
    }
  }

  global.TaskFlow = global.TaskFlow || {};
  global.TaskFlow.render = { render };
})(window);