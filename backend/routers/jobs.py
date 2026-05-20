from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from datetime import datetime, timezone
from db.database import get_db
from models.job import Job
from models.workflow import Workflow
from models.user import User
from services.llm_runner import execute_workflow_nodes
import uuid

router = APIRouter()


class JobCreate(BaseModel):
    user_id: str
    workflow_id: str
    input_data: dict = {}


async def _run_job(job_id: str, nodes: list, edges: list, initial_input: str):
    from db.database import AsyncSessionLocal
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(Job).where(Job.id == job_id))
        job = result.scalar_one_or_none()
        if not job:
            return
        job.status = "running"
        await db.commit()
        try:
            outputs = await execute_workflow_nodes(nodes, edges, initial_input)
            final_output = list(outputs.values())[-1] if outputs else ""
            job.status = "completed"
            job.output_data = final_output
            job.completed_at = datetime.now(timezone.utc)
        except Exception as e:
            job.status = "failed"
            job.error = str(e)
            job.completed_at = datetime.now(timezone.utc)
        await db.commit()


@router.post("/")
async def create_job(
    payload: JobCreate,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
):
    user_result = await db.execute(select(User).where(User.id == payload.user_id))
    user = user_result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.credits < 1:
        raise HTTPException(status_code=402, detail="Insufficient credits")

    wf_result = await db.execute(
        select(Workflow).where(Workflow.id == payload.workflow_id, Workflow.user_id == payload.user_id)
    )
    workflow = wf_result.scalar_one_or_none()
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")

    user.credits -= 1
    job = Job(
        id=str(uuid.uuid4()),
        user_id=payload.user_id,
        workflow_id=payload.workflow_id,
        status="pending",
        input_data=payload.input_data,
    )
    db.add(job)
    await db.commit()
    await db.refresh(job)

    initial_input = payload.input_data.get("text", "")
    background_tasks.add_task(_run_job, job.id, workflow.nodes, workflow.edges, initial_input)
    return {"job_id": job.id, "status": "pending"}


@router.get("/{job_id}")
async def get_job(job_id: str, user_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Job).where(Job.id == job_id, Job.user_id == user_id))
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return {
        "id": job.id,
        "status": job.status,
        "output": job.output_data,
        "error": job.error,
        "created_at": job.created_at,
        "completed_at": job.completed_at,
    }


@router.get("/")
async def list_jobs(user_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Job).where(Job.user_id == user_id).order_by(Job.created_at.desc()).limit(50)
    )
    return result.scalars().all()