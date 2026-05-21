import { useBoardStore } from '@/stores/boardStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useMainStateStore } from '@/stores/mainStateStore'
import { Badge } from '@/components/ui/badge'
import { statusColors } from '@/config/statusColors'
import type { Status } from '@/lib/types'

const Home = () => {
  // TODO: Add recent boards

  const { setCurrent } = useMainStateStore()
  const { boards, setSelectedBoardId } = useBoardStore()

  const handleSelectCard = (boardId: number) => {
    setSelectedBoardId(boardId)
    setCurrent('board')
  }

  const statuses: Status[] = ['todo', 'in-progress', 'done']

  return (
    <div className='flex flex-col justify-center items-center p-8'>
      <h1 className='text-4xl font-bold mb-10'>Welcome to Ops Desk</h1>
      <div className='mb-8 w-full'>Recents</div>
      <div className={`${boards.length != 0 && 'justify-start grid grid-cols-1 md:grid-cols-3 gap-8 md:min-w-189.75 '} w-full`}>
        {boards.length === 0 && (
          <div className='flex flex-col justify-center items-center gap-4 h-full'>
            <div className='text-muted-foreground text-xl'>No recent boards</div>
            <div className='text-muted-foreground text-sm'>Work needs doing and it must be done.</div>
          </div>
        )}
        {boards.map(board => (
          <Card key={board.id} className='w-64 min-w-0' onClick={() => handleSelectCard(board.id)}>
            <CardHeader>
              <CardTitle>{board.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className='text-muted-foreground text-sm py-1'>{board.tasks.length} tasks</div>
              {statuses.map(status => {
                const colors = statusColors[status]
                return (
                  <div key={status} className='text-muted-foreground text-sm py-1 flex items-center gap-1'>
                    {board.tasks.filter(t => t.status === status).length}{' '}
                    <Badge className={`${colors.light} ${colors.dark} ${colors.text} ${colors.darkText}`}>{status}</Badge>
                  </div>
                )
              })}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

export default Home
