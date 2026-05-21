import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar'

import { HugeiconsIcon } from '@hugeicons/react'
import { Add, Home01Icon, MoreHorizontalIcon, Pencil, Settings01FreeIcons, Trash } from '@hugeicons/core-free-icons'
import { useMainStateStore } from '@/stores/mainStateStore'
import { Button } from '../ui/button'
import { useBoardStore } from '@/stores/boardStore'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { useState } from 'react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu'

export const AppSidebar = () => {
  const [newBoardName, setNewBoardName] = useState<string>('')
  const [editingBoardId, setEditingBoardId] = useState<number | null>(null)
  const [editingBoardName, setEditingBoardName] = useState<string>('')
  const { current, setCurrent } = useMainStateStore()
  const { selectedBoardId, boards, setSelectedBoardId, addBoard, editBoard, removeBoard } = useBoardStore()

  const handleSelectHome = () => {
    if (current === 'home') return
    setCurrent('home')
  }

  const handleSelectSettings = () => {
    if (current === 'settings') return
    setCurrent('settings')
  }

  const handleSelectBoard = (boardId: number) => {
    if (current === 'board' && selectedBoardId === boardId) return
    setCurrent('board')
    setSelectedBoardId(boardId)
  }

  const handleNewBoard = () => {
    const board = {
      name: newBoardName || `New Board ${boards.length + 1}`,
      tasks: [],
    }
    addBoard(board)
  }

  const handleEditBoard = (boardId: number, boardName: string) => {
    setEditingBoardId(boardId)
    setEditingBoardName(boardName)
  }

  const handleSaveEditBoard = (boardId: number) => {
    if (editingBoardName.trim()) {
      editBoard(boardId, { name: editingBoardName })
    }
    setEditingBoardId(null)
    setEditingBoardName('')
  }

  const handleCancelEditBoard = () => {
    setEditingBoardId(null)
    setEditingBoardName('')
  }

  const handleDeleteBoard = (boardId: number) => {
    if (confirm('Are you sure you want to delete this board?')) {
      removeBoard(boardId)
    }
  }

  return (
    <Sidebar collapsible='icon'>
      <SidebarHeader>
        <div className='px-4 py-2 font-bold'>Ops Desk</div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={handleSelectHome}
                  isActive={current === 'home'}
                  className='data-[active=true]:bg-blue-500 data-[active=true]:text-primary-foreground'
                >
                  <div className='justify-start items-center flex flex-row gap-2'>
                    <HugeiconsIcon icon={Home01Icon} />
                    <span>Home</span>
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={handleSelectSettings}
                  isActive={current === 'settings'}
                  className='data-[active=true]:bg-blue-500 data-[active=true]:text-primary-foreground'
                >
                  <div className='justify-start items-center flex flex-row gap-2'>
                    <HugeiconsIcon icon={Settings01FreeIcons} />
                    <span>Settings</span>
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>
            <div className='flex justify-between items-center w-full'>
              Boards{' '}
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant='outline'>
                    <HugeiconsIcon icon={Add} />
                    <span className='translate-y-0.5'>New Board</span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent>
                  <Label>Board Name:</Label>
                  <Input placeholder='Board name' value={newBoardName} onChange={e => setNewBoardName(e.target.value)} />
                  <Button className='mt-2' onClick={handleNewBoard}>
                    <HugeiconsIcon icon={Add} />
                    <span>Create Board</span>
                  </Button>
                </PopoverContent>
              </Popover>
            </div>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {boards.map(board => (
                <SidebarMenuItem key={board.id}>
                  <SidebarMenuButton
                    onClick={() => handleSelectBoard(board.id)}
                    isActive={selectedBoardId === board.id && current === 'board'}
                    asChild
                    className='data-[active=true]:bg-blue-500 data-[active=true]:text-primary-foreground'
                  >
                    <div className='justify-between w-full'>
                      {editingBoardId === board.id ? (
                        <div className='flex items-center gap-2 flex-1'>
                          <Input
                            value={editingBoardName}
                            onChange={e => setEditingBoardName(e.target.value)}
                            onClick={e => e.stopPropagation()}
                            onKeyDown={e => {
                              if (e.key === 'Enter') {
                                handleSaveEditBoard(board.id)
                              } else if (e.key === 'Escape') {
                                handleCancelEditBoard()
                              }
                            }}
                            autoFocus
                            className='h-8'
                          />
                          <Button size='sm' variant='ghost' onClick={() => handleSaveEditBoard(board.id)}>
                            Save
                          </Button>
                          <Button size='sm' variant='ghost' onClick={handleCancelEditBoard}>
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <>
                          <span>{board.name}</span>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button size='icon' variant='ghost'>
                                <HugeiconsIcon icon={MoreHorizontalIcon} />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem onClick={() => handleEditBoard(board.id, board.name)}>
                                <HugeiconsIcon icon={Pencil} />
                                <span>Edit Board</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleDeleteBoard(board.id)}>
                                <HugeiconsIcon icon={Trash} />
                                <span>Delete Board</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </>
                      )}
                    </div>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
