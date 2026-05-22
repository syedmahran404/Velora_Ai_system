# VELORA AI SYSTEM

An advanced full-stack AI assistant platform built with a modular agentic architecture capable of intelligent conversations, autonomous task execution, memory management, and extensible tool orchestration.

VELORA is designed to simulate a scalable AI ecosystem where agents can reason, plan, execute tasks, manage context, and interact with external tools efficiently.

---

# 🚀 Features

- 💬 AI-powered conversational interface
- 🧠 Short-term & long-term memory system
- ⚡ Autonomous task planning & execution
- 🔧 Modular tool orchestration architecture
- 🌐 Integrated web search capabilities
- 📂 File handling & summarization support
- 🔄 Real-time response streaming
- 🎨 Modern React + TypeScript frontend
- 🧩 Extensible backend architecture
- 🛠 Clean separation of services and modules

---

# 🏗 Architecture Overview

```text
Frontend (React + TypeScript)
            ↓
     FastAPI API Layer
            ↓
 Agent Controller / Planner
            ↓
    Tool Execution Layer
            ↓
 Memory + LLM Management
```

---

# 🛠 Tech Stack

## Frontend
- React
- TypeScript
- Vite
- CSS

## Backend
- FastAPI
- Python
- Pydantic
- SQLAlchemy

## AI Architecture
- Agentic AI Workflow
- Tool Orchestration
- Context Management
- Memory Systems

---

# 📁 Project Structure

```text
VELORA/
│
├── backend/
│   ├── app/
│   │   ├── agent/
│   │   ├── api/
│   │   ├── llm/
│   │   ├── memory/
│   │   ├── models/
│   │   ├── services/
│   │   ├── tools/
│   │   ├── config.py
│   │   └── main.py
│   │
│   ├── database/
│   └── venv/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── context/
│   │   └── lib/
│   │
│   ├── App.tsx
│   └── main.tsx
│
└── README.md
```

-# 🧠 Core Components

## Agent System

The agent system is responsible for:
- Task planning
- Execution flow
- Context management
- Tool selection
- Autonomous reasoning

### Main Agent Modules

```text
backend/app/agent/
```

### Included Files

| File | Purpose |
|------|---------|
| `planner.py` | Creates execution plans for tasks |
| `executor.py` | Executes planned operations |
| `controller.py` | Controls overall agent workflow |
| `context_builder.py` | Builds contextual memory for prompts |
| `tool_registry.py` | Registers and manages tools |
| `prompts.py` | Stores system and agent prompts |

---

## 🧠 Memory System

VELORA includes both:
- Short-term conversational memory
- Long-term persistent memory

The memory layer helps maintain context-aware conversations and improves continuity during interactions.

### Memory Modules

```text
backend/app/memory/
```

### Capabilities
- Conversation history management
- Context retrieval
- Persistent memory storage
- Intelligent context injection

---

## 🔧 Tool System

VELORA supports modular tools that can be dynamically executed by the agent system.

### Tool Modules

```text
backend/app/tools/
```

### Available Tools

| Tool | Function |
|------|----------|
| `calculator.py` | Mathematical calculations |
| `code_executor.py` | Executes code snippets |
| `file_reader.py` | Reads uploaded/local files |
| `summarizer.py` | Summarizes content |
| `web_search.py` | Performs web searches |

---

## 🌐 API Layer

The FastAPI backend exposes modular APIs for:
- Chat handling
- File operations
- Health checks
- AI interaction

### API Modules

```text
backend/app/api/
```

### Main Routes

| Route File | Purpose |
|------------|---------|
| `routes_chat.py` | Chat APIs |
| `routes_files.py` | File handling APIs |
| `routes_health.py` | Health monitoring APIs |

---

# 🎨 Frontend Overview

The frontend is built using React + TypeScript and provides a clean, responsive interface for interacting with the AI system.

### Frontend Features

- Real-time chat interface
- Streaming responses
- Session management
- Modular component structure
- Responsive UI design

### Frontend Structure

```text
frontend/src/
```

### Important Directories

| Folder | Purpose |
|--------|---------|
| `components/` | Reusable UI components |
| `pages/` | Main application pages |
| `hooks/` | Custom React hooks |
| `context/` | Global state management |
| `lib/` | Utility/helper functions |

-----
# ⚙️ Installation & Setup

## 1️⃣ Clone Repository

```bash
git clone https://github.com/syedmahran404/Velora_Ai_system.git
cd Velora_Ai_system
```

---

# 🖥 Backend Setup

## Create Virtual Environment

```bash
cd backend

python -m venv venv
```

---

## Activate Virtual Environment

### Windows
```bash
venv\Scripts\activate
```

### Linux / macOS
```bash
source venv/bin/activate
```

---

## Install Dependencies

```bash
pip install -r requirements.txt
```

---

## Run Backend Server

```bash
uvicorn app.main:app --reload
```

Backend will start at:

```text
http://127.0.0.1:8000
```

---

# 🎨 Frontend Setup

## Navigate to Frontend

```bash
cd frontend
```

---

## Install Dependencies

```bash
npm install
```

---

## Run Frontend

```bash
npm run dev
```

Frontend will start at:

```text
http://localhost:5173
```

---

# 🔥 Future Improvements

- Multi-agent collaboration
- Voice interaction support
- Local LLM integration
- Advanced autonomous workflows
- Authentication system
- Cloud deployment support
- Plugin architecture
- Persistent vector memory
- AI workflow automation

---

# 📌 Vision

VELORA aims to become a scalable autonomous AI ecosystem capable of:

- Intelligent reasoning
- Dynamic planning
- Autonomous task execution
- Context-aware interactions
- External tool integrations
- Adaptive memory management

The project focuses on combining modern AI-agent architecture with modular software engineering principles to create a flexible and extensible AI platform.

---

# 👨‍💻 Developer

## Syed Mahran

### GitHub
```text
https://github.com/syedmahran404
```

---

# 📜 License

This project is currently under development and intended for:

- Educational purposes
- Research experimentation
- AI system architecture learning
- Full-stack AI application development

---
