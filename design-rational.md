# TaskFlow — Task List Management Website

**Course:** CS344: Web Engineering (Fall 2026)  
**Lab:** Lab 14 — Open Ended Lab  

---

## Project Overview

**TaskFlow** is a task list management web application built to solve a unique design challenge: balancing two conflicting sets of requirements in a single website.

- **Set 1 (Minimalist / Zen Mode):** A clean, light-themed interface with minimal text, fast loading, mobile responsiveness, and easy task management.
- **Set 2 (Engaging / Arcade Mode):** A dark, vibrant interface with interactive animations, sound effects, XP tracking, streaks, combo multipliers, and a focus feature.

Instead of choosing one style over the other, TaskFlow starts in **Zen Mode** by default and lets users switch smoothly into **Engage (Arcade) Mode** whenever they want a more motivating, gamified experience.

---

## Features

### Available in Both Modes
- Add, complete, edit (double-click a task), and delete tasks
- Automatic date and time stamp displayed in small text in front of each new task
- Filter tasks by **All**, **Active**, and **Done**
- Live search bar to quickly find tasks
- **Undo** toast notification after deleting or clearing completed tasks
- Keyboard shortcuts: press **`N`** to add a task, **`/`** to search
- Saves tasks and progress automatically using `localStorage`
- Mobile-responsive layout with zero build tools required

### Engage (Arcade) Mode Extras
- Dark vibrant color scheme with a subtle drifting background animation
- **XP & Leveling System** with progress bar and **Level Up** banner
- **Task Difficulty Selector** (Quick: 10 XP, Standard: 25 XP, Boss: 50 XP)
- **Streak & Combo Window** multiplier bar for completing tasks in sequence
- **Floating `+XP` popup** and particle burst animation on task completion
- **Web Audio API sound effects** with a mute/unmute toggle (`SFX: On/Off`)
- **Focus** button to highlight the task you are currently working on

---

## Folder Structure

```text
OEL_Lab14/
├── index.html          # Main HTML structure
├── styles/
│   ├── tokens.css      # Light (Zen) and Dark (Arcade) CSS variables
│   └── app.css         # Layout, components, animations, and responsive styles
├── js/
│   ├── store.js        # localStorage CRUD, ID helper, XP/level logic
│   ├── fx.js           # Sound effects, floating XP, and particle burst
│   ├── render.js       # DOM rendering for tasks, timestamps, and HUD
│   └── app.js          # Event listeners, filters, shortcuts, and app state
└── docs/               # Lab report and design rationale
```

---

## How to Run

1. Open the `OEL_Lab14` folder.
2. Double-click **`index.html`** to open it directly in any modern web browser (Chrome, Edge, Firefox).  
   *(No server, installation, or build step is needed because scripts use standard `<script>` tags.)*
3. Add a task, try double-clicking to edit it, and click **Engage Mode** in the top-right corner to switch themes and enable gamification.

---

