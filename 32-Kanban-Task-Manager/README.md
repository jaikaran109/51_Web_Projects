# 32 - Kanban Task Manager

A drag-and-drop Kanban board with To Do, In Progress, and Done columns. Built with plain HTML, CSS, and JavaScript. Tasks persist in your browser's `localStorage`.

## Features
- Three columns: To Do, In Progress, Done
- Create, edit, and delete tasks
- Each task has title, description, priority (Low/Medium/High), and an optional due date
- Move tasks between columns by dragging or using the move buttons on each card
- Overdue date highlighting
- Task counts per column
- Persists all tasks in `localStorage`
- Responsive board that stacks columns on mobile
- Empty state when there are no tasks

## Run Instructions
1. Open the project folder.
2. Open `index.html` in any modern browser.
3. Click "+ Add Task" to create a task, then drag it between columns or use the move buttons.
4. No build step, server, or API key is required.

## Files
- `index.html` — markup
- `style.css` — styles (responsive)
- `script.js` — board logic, drag-and-drop, and `localStorage` persistence
- `README.md` — this file

## Notes
- All data is stored locally in your browser. Clearing browser data will remove your tasks.
- Drag-and-drop uses native HTML5 drag events; move buttons provide a keyboard/mouse alternative.