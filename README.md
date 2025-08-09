# MCP SaaS Platform

A comprehensive Software-as-a-Service platform built with modern web technologies, following spec-driven development methodology.

## 🚀 Quick Start

This project follows the **spec-driven development** methodology, which separates planning from execution through structured AI-assisted workflows.

### Development Workflow

1. **Planning Phase** - Use the Planner mode to specify new features
2. **Execution Phase** - Use the Executor mode to implement specifications
3. **Steering** - Use the Steering Architect mode to maintain project guidelines

## 📁 Project Structure

```
mcp-saas-platform/
├── .ai-rules/                 # AI steering files for consistent development
│   ├── product.md            # Project vision and goals
│   ├── tech.md               # Technology stack and tools
│   └── structure.md          # File structure and conventions
├── docs/                      # Comprehensive project documentation
│   ├── architecture/         # System architecture and design decisions
│   ├── features/             # Feature specifications (auto-generated)
│   ├── operations/           # Deployment and operational guides
│   └── schemas/              # Data models and API specifications
├── prompts/                  # AI assistant prompts for spec-driven development
│   ├── planner.md           # Feature specification mode
│   ├── executor.md          # Implementation mode
│   └── steering.md          # Project setup and maintenance mode
└── [Future application directories will be added here]
```

## 🤖 AI-Assisted Development

This project is designed for AI-assisted development using the spec-driven methodology. Three distinct AI modes are available:

### Planner Mode
- **Purpose**: Create comprehensive feature specifications
- **Prompt**: Use `prompts/planner.md` in your AI assistant
- **Output**: Generates `docs/features/[feature-name]/` with requirements, design, and tasks

### Executor Mode  
- **Purpose**: Implement features following specifications
- **Prompt**: Use `prompts/executor.md` in your AI assistant
- **Input**: Reads from `docs/features/[feature-name]/tasks.md`

### Steering Architect Mode
- **Purpose**: Maintain project guidelines and setup
- **Prompt**: Use `prompts/steering.md` in your AI assistant
- **Output**: Updates `.ai-rules/` files and project structure

## 🛠️ Technology Stack

- **Frontend**: React 18+ with TypeScript
- **Backend**: Node.js with Express/Fastify
- **Database**: PostgreSQL with Prisma ORM
- **Styling**: Tailwind CSS with shadcn/ui
- **Build**: Vite for fast development
- **Testing**: Vitest + React Testing Library
- **DevOps**: Docker + GitHub Actions

## 📖 Documentation

- **[Architecture Overview](./docs/architecture/README.md)** - System design and technical decisions
- **[Features Index](./docs/features/README.md)** - Feature specifications and requirements
- **[Operations Guide](./docs/operations/README.md)** - Deployment and maintenance procedures
- **[API Documentation](./docs/schemas/README.md)** - Data models and API specifications

## 🎯 Getting Started

1. **For New Features**:
   - Switch to Planner mode in your AI assistant
   - Describe your feature: "Add user authentication"
   - Follow the interactive specification process

2. **For Implementation**:
   - Switch to Executor mode in your AI assistant
   - Point to the feature's `tasks.md` file
   - Let the AI implement tasks systematically

3. **For Project Maintenance**:
   - Use Steering Architect mode
   - Update project guidelines as needed
   - Maintain consistency across the codebase

## 🔧 Development Setup

*Setup instructions will be added as the project structure is implemented.*

## 📝 Contributing

This project follows strict spec-driven development:

1. **All features must be specified before implementation**
2. **Use the AI-assisted workflow for consistency**
3. **Follow the established architecture patterns**
4. **Update documentation as part of development**

## 📄 License

*License information will be added based on project requirements.*

---

**Note**: This project is initialized with the spec-driven-ai-coding methodology. All development should follow the established AI-assisted workflow for maximum consistency and quality.
