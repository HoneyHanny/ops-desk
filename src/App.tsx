import { AppSidebar } from '@/components/sidebar/app-sidebar'
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar'
import MainContent from './components/main/main-content'
import { useBoardStore } from './stores/boardStore'
import { useEffect } from 'react'

function App() {
  const { fetchBoards } = useBoardStore()

  useEffect(() => {
    fetchBoards()
  }, [])

  return (
    <div className='flex h-screen overflow-x-clip w-screen'>
      <AppSidebar />
      <SidebarTrigger />
      <SidebarInset className='w-full h-full'>
        <MainContent />
      </SidebarInset>
    </div>
  )
}

export default App
