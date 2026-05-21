import { useBoardStore } from '@/stores/boardStore'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { getStatusColor } from '@/config/statusColors'
import type { Status } from '@/lib/types'
import { Badge } from '../../ui/badge'
import TaskCard from './task-card'
import { Button } from '@/components/ui/button'
import { Add } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useState } from 'react'
import Task from '../task/task'
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'

const Board = () => {
  const [newTaskName, setNewTaskName] = useState<string>('')
  const [newTaskDescription, setNewTaskDescription] = useState<string>('')
  const [newTaskStatus, setNewTaskStatus] = useState<Status>('todo')
  const [activeId, setActiveId] = useState<number | null>(null)

  const { selectedBoardId, boards, addTask, editTask, reorderTasks } = useBoardStore()

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        delay: 200,
        tolerance: 5,
      },
    }),
  )

  const selectedBoard = boards.find(board => board.id === selectedBoardId)

  const statuses: Status[] = ['todo', 'in-progress', 'done']

  const handleNewTask = () => {
    if (!newTaskName.trim()) {
      return
    }

    if (!selectedBoardId) {
      return
    }

    if (!newTaskStatus) {
      return
    }

    if (!statuses.includes(newTaskStatus)) {
      return
    }

    addTask(selectedBoardId!, {
      name: newTaskName,
      description: newTaskDescription,
      status: newTaskStatus,
    })
  }

  const getTasksByStatus = (status: Status) => {
    return selectedBoard?.tasks.filter(task => task.status === status) || []
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (!over || !selectedBoardId || !selectedBoard) return

    const activeId = active.id as number
    const overId = over.id as number

    if (activeId === overId) return

    const activeTask = selectedBoard.tasks.find(t => t.id === activeId)
    const overTask = selectedBoard.tasks.find(t => t.id === overId)

    if (!activeTask || !overTask || activeTask.status !== overTask.status) return

    const columnTasks = getTasksByStatus(activeTask.status)
    const oldIndex = columnTasks.findIndex(t => t.id === activeId)
    const newIndex = columnTasks.findIndex(t => t.id === overId)

    if (oldIndex === -1 || newIndex === -1) return

    const reordered = arrayMove(columnTasks, oldIndex, newIndex)

    // ✅ Keep all tasks from OTHER columns, replace this column's tasks with reordered
    const otherTasks = selectedBoard.tasks.filter(t => t.status !== activeTask.status)
    reorderTasks(selectedBoardId, [...otherTasks, ...reordered])
  }

  const getDraggedTask = () => {
    if (!activeId || !selectedBoard) return null
    return selectedBoard.tasks.find(task => task.id === activeId)
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over || !selectedBoardId || !selectedBoard) return

    const activeId = active.id as number
    const overId = over.id

    const activeStatus = selectedBoard.tasks.find(t => t.id === activeId)?.status
    const overStatus =
      typeof overId === 'string' && overId.startsWith('status-')
        ? (overId.replace('status-', '') as Status)
        : selectedBoard.tasks.find(t => t.id === overId)?.status

    if (!activeStatus || !overStatus || activeStatus === overStatus) return

    editTask(selectedBoardId, activeId, { status: overStatus })
  }

  const StatusBadge = ({ status }: { status: Status }) => {
    const { light, dark, text, darkText } = getStatusColor(status)
    const color = `${light} ${dark} ${text} ${darkText}`
    return <Badge className={`text-sm font-medium capitalize ${color}`}>{status.replace('-', ' ')}</Badge>
  }

  const StatusColumn = ({ status }: { status: Status }) => {
    const tasks = getTasksByStatus(status)
    const taskIds = tasks.map(task => task.id)
    const { setNodeRef, isOver } = useDroppable({
      id: `status-${status}`,
      data: {
        type: 'Status',
        status: status,
      },
    })

    return (
      <div className='flex flex-col gap-4 w-72 shrink-0 h-full'>
        <div className='flex justify-start items-center gap-8'>
          <StatusBadge status={status} />
          <div></div>
        </div>
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          <ScrollArea className={`h-201 rounded-lg p-4 min-h-48 transition-colors ${isOver ? 'bg-primary/10 ring-2 ring-primary' : 'bg-accent/50'}`}>
            <div ref={setNodeRef} className='flex flex-col gap-3 pl-1 pr-4 pt-1 pb-2'>
              {tasks.length === 0 ? (
                <div className='text-muted-foreground text-sm text-center py-8'>No tasks</div>
              ) : (
                tasks.map(task => {
                  return (
                    <Task key={task.id} task={task}>
                      <TaskCard task={task} />
                    </Task>
                  )
                })
              )}
            </div>
            <ScrollBar orientation='vertical' />
          </ScrollArea>
        </SortableContext>
      </div>
    )
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragEnd={handleDragEnd}
      onDragStart={event => setActiveId(event.active.id as number)}
      onDragOver={handleDragOver}
    >
      <div className='flex flex-col p-8 gap-6 h-full'>
        <div className='flex justify-between items-center'>
          <span className='text-2xl font-bold'>{selectedBoard?.name}</span>
          <Popover>
            <PopoverTrigger asChild>
              <Button className='flex justify-between items-center'>
                <HugeiconsIcon icon={Add} />
                <span className='translate-y-0.5'>New Task</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent>
              <div className='flex gap-4 items-center'>
                <Label>Name</Label>
                <Input value={newTaskName} onChange={e => setNewTaskName(e.target.value)} placeholder='Task name' />
              </div>
              <div className='flex gap-4 items-start'>
                <Label>Description</Label>
                <Textarea value={newTaskDescription} onChange={e => setNewTaskDescription(e.target.value)} placeholder='Task description' />
              </div>
              <div className='flex gap-4 items-center'>
                <Label>Status</Label>
                <Select value={newTaskStatus} onValueChange={value => setNewTaskStatus(value as Status)}>
                  <SelectTrigger className='w-32' size='sm'>
                    <SelectValue placeholder='Select status' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {statuses.map(status => (
                        <SelectItem key={status} value={status}>
                          {status.replace('-', ' ')}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className='flex gap-4 items-center'>
                <Button className='w-full' onClick={handleNewTask}>
                  Create Task
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
        <ScrollArea className='w-full h-full'>
          <div className='flex gap-6 pb-4 h-full'>
            {statuses.map(status => (
              <StatusColumn key={status} status={status} />
            ))}
          </div>
          <ScrollBar orientation='horizontal' />
        </ScrollArea>
      </div>
      <DragOverlay>{activeId ? getDraggedTask() && <TaskCard task={getDraggedTask()!} /> : null}</DragOverlay>
    </DndContext>
  )
}

export default Board
