# Quadro Foco Kanban

🇺🇸 English | 🇧🇷 [Ler em Português](./README.md)

![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

Sprint-oriented Kanban board built with **React + TypeScript + Vite**, featuring Work-In-Progress (WIP) guardrails, integrated **Pomodoro** deep-work tracking per card, keyboard shortcuts, live sprint analytics, and schema-validated JSON backup/restore.

## Architecture

```mermaid
flowchart LR
  UI["React UI (App, Board Columns, Modal)"] --> Reducer["Pure boardReducer (WIP Limits & Transitions)"]
  Reducer --> Metrics["calculateMetrics (Completion %, WIP, Focus)"]
  Reducer --> Storage["localStorage Adapter + JSON Backup Validator"]
  Pomodoro["PomodoroTimer"] --> Reducer
```

## Folder Structure

```text
quadro-foco-kanban/
├── src/
│   ├── tipos/         # Domain models (Task, ColumnId, BoardMetrics)
│   ├── estado/        # Pure reducer, WIP guardrails & localStorage adapter
│   ├── componentes/   # TaskCard, TaskModal, and PomodoroTimer
│   ├── estilos/       # Dark/light CSS custom properties
│   └── App.tsx
└── testes/            # Unit tests for state transitions and sprint metrics
```

## Key Features

- **WIP Limit Enforcement:** Blocks card drops or creation when *In Progress* (3) or *Code Review* (2) reaches capacity.
- **Integrated Pomodoro Focus Sessions:** Bind 25-minute deep-work sessions to an active card and compare focused vs. estimated time.
- **Keyboard-First UX:** Press `N` to add a task, `/` to focus search, and `Esc` to dismiss modals.
- **Drag-and-Drop + Accessible Controls:** Native drag-and-drop paired with quick-move buttons.
- **Validated JSON Backup & Restore:** Export workspace snapshots and validate structure before importing.

## Running Locally

```bash
npm install
npm run dev
```

## Tests & Production Build

```bash
npm test
npm run build
```

## License

MIT © Vitor Camargo Kunicki (`vitto2099`)
