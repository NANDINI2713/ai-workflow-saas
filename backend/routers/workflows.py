from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import Any
from db.database import get_db
from models.workflow import Workflow
import uuid

router = APIRouter()


class WorkflowCreate(BaseModel):
    name: str = "Untitled Workflow"
    description: str = ""
    user_id: str
    nodes: list[Any] = []
    edges: list[Any] = []


class WorkflowUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    nodes: list[Any] | None = None
    edges: list[Any] | None = None


@router.get("/")
async def list_workflows(user_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Workflow).where(Workflow.user_id == user_id))
    return result.scalars().all()


@router.post("/")
async def create_workflow(payload: WorkflowCreate, db: AsyncSession = Depends(get_db)):
    workflow = Workflow(
        id=str(uuid.uuid4()),
        user_id=payload.user_id,
        name=payload.name,
        description=payload.description,
        nodes=payload.nodes,
        edges=payload.edges,
    )
    db.add(workflow)
    await db.commit()
    await db.refresh(workflow)
    return workflow


@router.get("/{workflow_id}")
async def get_workflow(workflow_id: str, user_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Workflow).where(Workflow.id == workflow_id, Workflow.user_id == user_id)
    )
    workflow = result.scalar_one_or_none()
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    return workflow


@router.put("/{workflow_id}")
async def update_workflow(
    workflow_id: str, user_id: str, payload: WorkflowUpdate, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Workflow).where(Workflow.id == workflow_id, Workflow.user_id == user_id)
    )
    workflow = result.scalar_one_or_none()
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    if payload.name is not None:
        workflow.name = payload.name
    if payload.description is not None:
        workflow.description = payload.description
    if payload.nodes is not None:
        workflow.nodes = payload.nodes
    if payload.edges is not None:
        workflow.edges = payload.edges
    await db.commit()
    await db.refresh(workflow)
    return workflow


@router.delete("/{workflow_id}")
async def delete_workflow(workflow_id: str, user_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Workflow).where(Workflow.id == workflow_id, Workflow.user_id == user_id)
    )
    workflow = result.scalar_one_or_none()
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    
    # Delete related jobs first to avoid FK constraint error
    from models.job import Job
    jobs_result = await db.execute(select(Job).where(Job.workflow_id == workflow_id))
    for job in jobs_result.scalars().all():
        await db.delete(job)
    
    await db.delete(workflow)
    await db.commit()
    return {"deleted": True}