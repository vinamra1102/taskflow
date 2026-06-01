import uuid

from fastapi import APIRouter, HTTPException, Response, status
from sqlalchemy import select

from api.dependencies import CurrentUser, DBSession
from api.models.task import Task
from api.schemas.task import TaskCreate, TaskOut, TaskUpdate

router = APIRouter(prefix="/api/tasks", tags=["tasks"])


async def _get_owned_task(task_id: uuid.UUID, user_id: uuid.UUID, session) -> Task:
    result = await session.execute(select(Task).where(Task.id == task_id))
    task = result.scalar_one_or_none()
    if task is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="task not found")
    if task.owner_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="forbidden")
    return task


@router.get("/", response_model=list[TaskOut])
async def list_tasks(user: CurrentUser, session: DBSession) -> list[Task]:
    result = await session.execute(
        select(Task).where(Task.owner_id == user.id).order_by(Task.created_at.desc())
    )
    return list(result.scalars().all())


@router.post("/", response_model=TaskOut, status_code=status.HTTP_201_CREATED)
async def create_task(payload: TaskCreate, user: CurrentUser, session: DBSession) -> Task:
    task = Task(
        owner_id=user.id,
        title=payload.title,
        description=payload.description,
        status=payload.status,
        due_date=payload.due_date,
    )
    session.add(task)
    await session.commit()
    await session.refresh(task)
    return task


@router.get("/{task_id}", response_model=TaskOut)
async def get_task(task_id: uuid.UUID, user: CurrentUser, session: DBSession) -> Task:
    return await _get_owned_task(task_id, user.id, session)


@router.patch("/{task_id}", response_model=TaskOut)
async def update_task(
    task_id: uuid.UUID,
    payload: TaskUpdate,
    user: CurrentUser,
    session: DBSession,
) -> Task:
    task = await _get_owned_task(task_id, user.id, session)
    data = payload.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(task, key, value)
    await session.commit()
    await session.refresh(task)
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(task_id: uuid.UUID, user: CurrentUser, session: DBSession) -> Response:
    task = await _get_owned_task(task_id, user.id, session)
    await session.delete(task)
    await session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
