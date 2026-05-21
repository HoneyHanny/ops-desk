import { Card } from '@/components/ui/card'
import { getStatusDot } from '@/config/statusColors'
import { Task } from '@/lib/types'
import { useEffect } from 'react'

const TaskCard = ({ task }: { task: Task }) => {
  useEffect(() => {
    const handleMouseDown = () => (document.body.style.cursor = 'grabbing')
    const handleMouseUp = () => (document.body.style.cursor = '')

    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('mouseup', handleMouseUp)
    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [])

  return (
    <Card className='p-4 hover:shadow-lg transition-all border-l-4 border-l-primary'>
      <div className='flex items-start justify-between gap-2 h-20'>
        <div className='flex-1 min-w-0'>
          <h4 className='font-semibold text-sm mb-1 truncate text-start'>{task.name}</h4>
          <p className='text-xs text-muted-foreground line-clamp-2 text-start'>{task.description}</p>
        </div>
        <div className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${getStatusDot(task.status)}`} />
      </div>
    </Card>
  )
}

export default TaskCard
