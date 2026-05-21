import Board from '@/components/main/board/board'
import { useMainStateStore } from '@/stores/mainStateStore'
import Home from '@/components/main/home/home'
import Settings from '@/components/main/settings/settings'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'

const MainContent = () => {
  const { current } = useMainStateStore()

  return (
    <>
      <ScrollArea className='h-full w-full'>
        {current === 'home' ? <Home /> : current === 'board' ? <Board /> : current === 'settings' ? <Settings /> : null}
        <ScrollBar orientation='horizontal' />
      </ScrollArea>
    </>
  )
}

export default MainContent
