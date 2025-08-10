# Features Documentation

This directory contains feature-specific documentation following the spec-driven development methodology.

## Feature Index

Each feature has its own subdirectory with standardized documentation:

- **requirements.md** - User stories and acceptance criteria
- **design.md** - Technical architecture and implementation details
- **tasks.md** - Step-by-step implementation plan
- **README.md** - Feature overview and operation guide

## Current Features

- [1.1-interface-drag-drop-workflows](./1.1-interface-drag-drop-workflows/) — Visual Workflow Canvas
- [1.2-backend-mcp-component-integration-palette](./1.2-backend-mcp-component-integration-palette/) — MCP Component Palette Backend
- [1.3-real-time-mcp-server-connection-validation](./1.3-real-time-mcp-server-connection-validation/) — Real-time Connection Validation
- [1.4-workflow-validation-load](./1.4-workflow-validation-load/) — Workflow Validation & Save/Load
- [1.5-workflow-builder-ui](./1.5-workflow-builder-ui/) — Workflow Builder UI
 
 ## Feature Development Process

### 1. Planning Phase (Planner Mode)
- Create feature directory
- Define requirements with user stories
- Design technical architecture
- Break down into implementable tasks

### 2. Execution Phase (Executor Mode)
- Implement tasks one by one
- Update task status as work progresses
- Ensure adherence to specifications

### 3. Documentation Phase
- Update README with usage instructions
- Document any architectural decisions
- Add operational notes if needed

## Feature Template

When creating a new feature, use this directory structure:

```
feature-name/
├── README.md          # Feature overview and usage
├── requirements.md    # User stories and acceptance criteria
├── design.md         # Technical design and architecture
└── tasks.md          # Implementation task list
```

## Getting Started

To specify a new feature:

1. Use the **Planner mode** in your AI assistant
2. Provide a high-level feature description
3. Work through the interactive specification process
4. Review and approve the generated documentation

To implement a feature:

1. Switch to **Executor mode** in your AI assistant
2. Point to the feature's `tasks.md` file
3. Let the executor work through tasks systematically
4. Review and test the implementation
