# ATDS Project Tracker — IBU 2026

Interactive **Work Project Tracker** built for the **Advanced Topics in Data Science (ATDS)** group project at **International Burch University (Dr. Muamer Bezdrob)** following the **CRISP-DM** methodology.

## Features

- **Overview / Roadmap Page**:
  - Horizontal alternating zig-zag project timeline (`W2`, `W3`, `W4`, `W5`) with smooth scrolling to weekly breakdowns and quick workspace jumps.
  - Weekly Breakdown & Objectives cards synced live with task assignments and completion checkboxes.
  - Official IBU Mandatory Hand-In Dossier tracker (two presentations, ≤500-word Case Brief, 3,000–5,000-word Project Report before Dec 27).
- **Dedicated Weekly Workspaces (`Week 2` – `Week 5`)**:
  - Team member columns (`S1`–`S4`) with smooth drag-and-drop (`@dnd-kit/core`) between members and the **Log Task** backlog tray.
  - Inline task status toggles (`To Do` / `In Progress` / `Done`) and full job description inspection modal.
- **Interactive "Pick Random for Me" Spin Wheel**:
  - Physics-based SVG Spin Wheel populated with remaining unassigned tasks in `Log Task`.
  - Automatically renders the winning task's complete CRISP-DM job description, step-by-step execution guide, and expected deliverables before confirming assignment.
- **Local Persistence**: All drag-and-drop assignments, spin wheel picks, and task statuses persist in `localStorage`, with a **Reset Demo Data** button in the header and footer.

## Tech Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (Light-mode editorial theme)
- Framer Motion
- `@dnd-kit/core`
- Lucide React

## Local Development & Deployment

```bash
npm install
npm run dev
```

Build for production (ready for Vercel, Netlify, or Cloudflare Pages):

```bash
npm run build
```
