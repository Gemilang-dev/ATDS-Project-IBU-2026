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
- **Real-Time Team Sync (Same-Origin Express + PostgreSQL + SSE)**:
  - All task assignments, spin wheel picks, and status updates are persisted in **PostgreSQL** and broadcast in real time via Server-Sent Events (`/api/events`) so all group members see updates instantly with zero CORS configuration.

## Deploy on Render (1-Click Blueprint)

1. Go to [render.com](https://render.com) → **New +** → **Blueprint**.
2. Connect this GitHub repository (`Gemilang-dev/ATDS-Project-IBU-2026`).
3. Render automatically reads `render.yaml` and provisions:
   - **PostgreSQL Database** (`atds-project-db`, Free plan)
   - **Node Web Service** (`atds-project-ibu-2026`, Free plan) with `DATABASE_URL` automatically connected.
4. Click **Apply** and share the generated URL with your team!

## Local Development

```bash
npm install
npm run build
npm start
```

Open `http://localhost:3001` (runs both the frontend and live sync API on the same origin; falls back to in-memory store automatically when `DATABASE_URL` is not set).
