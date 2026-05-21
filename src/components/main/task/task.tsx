import { type ReactNode } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { type Task as TaskType } from '@/lib/types'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useBoardStore } from '@/stores/boardStore'
import { HugeiconsIcon } from '@hugeicons/react'
import { Trash } from '@hugeicons/core-free-icons'
import { Button } from '@/components/ui/button'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useRef, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

interface TaskProps {
  children: ReactNode
  task: TaskType
}

const Task = ({ children, task }: TaskProps) => {
  const { editTask, removeTask } = useBoardStore()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [isEditingDescription, setIsEditingDescription] = useState(false)
  const [editedName, setEditedName] = useState(task.name)
  const [editedDescription, setEditedDescription] = useState(task.description)
  const handleRef = useRef<HTMLDivElement>(null)

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: {
      type: 'Task',
      status: task.status,
    },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const handleDeleteTask = () => {
    removeTask(task.boardId, task.id)
    setIsDialogOpen(false)
  }

  const handleSaveTitle = () => {
    editTask(task.boardId, task.id, { ...task, name: editedName })
    setIsEditingTitle(false)
  }

  const handleSaveDescription = () => {
    editTask(task.boardId, task.id, { ...task, description: editedDescription })
    setIsEditingDescription(false)
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <div ref={setNodeRef} style={style} {...attributes} className={isDragging ? 'opacity-50' : ''}>
        <div ref={handleRef} {...listeners} onClick={() => setIsDialogOpen(true)} className={isDragging ? 'cursor-grabbing' : 'cursor-grab'}>
          {children}
        </div>
      </div>
      <DialogContent>
        <DialogHeader>
          {isEditingTitle ? (
            <div className='flex gap-2'>
              <Input
                autoFocus
                value={editedName}
                onChange={e => setEditedName(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSaveTitle()
                  if (e.key === 'Escape') {
                    setEditedName(task.name)
                    setIsEditingTitle(false)
                  }
                }}
              />
              <Button size='sm' onClick={handleSaveTitle}>
                Save
              </Button>
              <Button
                size='sm'
                variant='outline'
                onClick={() => {
                  setEditedName(task.name)
                  setIsEditingTitle(false)
                }}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <DialogTitle asChild>
              <div onClick={() => setIsEditingTitle(true)} className='cursor-pointer hover:text-gray-600'>
                {task.name}
              </div>
            </DialogTitle>
          )}
          {isEditingDescription ? (
            <div className='flex flex-col gap-2 mt-4'>
              <Textarea
                autoFocus
                value={editedDescription}
                onChange={e => setEditedDescription(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && e.ctrlKey) handleSaveDescription()
                  if (e.key === 'Escape') {
                    setEditedDescription(task.description)
                    setIsEditingDescription(false)
                  }
                }}
              />
              <div className='flex gap-2'>
                <Button size='sm' onClick={handleSaveDescription}>
                  Save
                </Button>
                <Button
                  size='sm'
                  variant='outline'
                  onClick={() => {
                    setEditedDescription(task.description)
                    setIsEditingDescription(false)
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <DialogDescription asChild>
              <div onClick={() => setIsEditingDescription(true)} className='cursor-pointer hover:text-gray-600'>
                {task.description}
              </div>
            </DialogDescription>
          )}
        </DialogHeader>
        <DialogFooter>
          <Select value={task.status} onValueChange={value => editTask(task.boardId, task.id, { ...task, status: value as TaskType['status'] })}>
            <SelectTrigger className='w-32' size='sm'>
              <SelectValue placeholder={task.status} />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value='todo'>To Do</SelectItem>
                <SelectItem value='in-progress'>In Progress</SelectItem>
                <SelectItem value='done'>Done</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <Button variant='destructive' size='icon' onClick={handleDeleteTask}>
            <HugeiconsIcon icon={Trash} />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default Task
