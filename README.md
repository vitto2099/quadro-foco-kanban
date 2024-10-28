# Quadro Foco Kanban

🇧🇷 Português | 🇺🇸 [Read in English](./README.en.md)

![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Licença](https://img.shields.io/badge/Licen%C3%A7a-MIT-green)

Quadro Kanban orientado a sprints desenvolvido em **React + TypeScript + Vite**, com limites de WIP (*Work-In-Progress*), cronômetro **Pomodoro** integrado por cartão, atalhos de teclado, métricas da sprint em tempo real e backup/restauração validada em JSON.

## Arquitetura

```mermaid
flowchart LR
  UI["Interface React (App, Colunas, Modal)"] --> Reducer["boardReducer puro (Limites de WIP e Transições)"]
  Reducer --> Metricas["calculateMetrics (% Conclusão, WIP, Foco)"]
  Reducer --> Armazenamento["localStorage + Validador de Backup JSON"]
  Pomodoro["PomodoroTimer"] --> Reducer
```

## Estrutura de Pastas

```text
quadro-foco-kanban/
├── src/
│   ├── tipos/         # Modelos de domínio (Task, ColumnId, BoardMetrics)
│   ├── estado/        # Reducer puro, limites de WIP e persistência localStorage
│   ├── componentes/   # TaskCard, TaskModal e PomodoroTimer
│   ├── estilos/       # Tema escuro/claro com variáveis CSS
│   └── App.tsx
└── testes/            # Testes unitários do motor de estado e métricas
```

## Principais Recursos

- **Travas de WIP (Work-In-Progress):** Impede sobrecarga nas colunas *In Progress* (máx. 3) e *Code Review* (máx. 2).
- **Sessões de Foco Pomodoro:** Vincula blocos de 25 minutos diretamente a uma tarefa e registra o tempo focado versus estimado.
- **Produtividade por Teclado:** Pressione `N` para criar tarefa, `/` para buscar e `Esc` para fechar modais.
- **Drag-and-Drop + Acessibilidade:** Suporte nativo a arrastar e soltar além de botões de movimentação rápida.
- **Backup JSON Validado:** Exportação e importação com validação de esquema contra arquivos corrompidos.

## Como Executar

```bash
npm install
npm run dev
```

## Testes e Build

```bash
npm test
npm run build
```

## Licença

MIT © Vitor Camargo Kunicki (`vitto2099`)
