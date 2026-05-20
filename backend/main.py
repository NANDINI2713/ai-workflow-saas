from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import workflows, jobs, credits
from db.database import engine, Base

app = FastAPI(title="AI Workflow SaaS", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

app.include_router(workflows.router, prefix="/workflows", tags=["workflows"])
app.include_router(jobs.router, prefix="/jobs", tags=["jobs"])
app.include_router(credits.router, prefix="/credits", tags=["credits"])

@app.get("/health")
async def health():
    return {"status": "ok"}