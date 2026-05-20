cd ~/Documents/Extra\ Projects/ai-workflow-saas
cat > README.md << 'EOF'
# AI Workflow Builder ⚡

A drag-and-drop LLM workflow builder that lets non-technical users visually chain AI steps without writing any code.

**Live Stack:** Next.js · FastAPI · PostgreSQL · Docker · Ansible · AWS EC2

---

## What It Does

- 🔗 **Visual workflow builder** — drag & drop LLM nodes onto a canvas and connect them
- 🤖 **Multi-provider LLM support** — OpenAI & Anthropic out of the box
- 💳 **Credit system** — each workflow run costs 1 credit, users start with 100
- ⚡ **Async job queue** — LLM jobs run in the background, UI stays responsive
- 🔒 **Per-user data isolation** — row-level security, no cross-user data leakage

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, React Flow, Tailwind CSS, TypeScript |
| Backend | FastAPI, SQLAlchemy (async), Python 3.11 |
| Database | PostgreSQL 16 |
| LLM Providers | OpenAI, Anthropic |
| Containerization | Docker, Docker Compose |
| Infrastructure | Ansible, AWS EC2 |
| CI/CD | GitHub Actions |

---

## Local Development

### Prerequisites
- Python 3.11+
- Node.js 20+
- Docker Desktop
- Git

### 1. Clone the repo
```bash
git clone git@github.com:YOUR_USERNAME/ai-workflow-saas.git
cd ai-workflow-saas
```

### 2. Start PostgreSQL
```bash
docker run -d \
  --name pg-local \
  -e POSTGRES_USER=admin \
  -e POSTGRES_PASSWORD=secret \
  -e POSTGRES_DB=workflows \
  -p 5435:5432 \
  postgres:16
```

### 3. Backend setup
```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
pip install greenlet             # required for SQLAlchemy async
cp .env.example .env             # then add your real API keys
uvicorn main:app --reload --port 8002
```

Backend runs at: `http://localhost:8002`
API docs at: `http://localhost:8002/docs`

### 4. Frontend setup
```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev -- -p 3001
```

Frontend runs at: `http://localhost:3001`

### Keep both running
You need two terminal tabs open at all times:

| Tab | Command |
|---|---|
| Tab 1 (backend) | `uvicorn main:app --reload --port 8002` |
| Tab 2 (frontend) | `npm run dev -- -p 3001` |

---

## Environment Variables

### `backend/.env`
