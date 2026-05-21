export type Tab = 'home' | 'settings' | 'board'

export type Status = 'todo' | 'in-progress' | 'done'

export interface Task {
  id: number
  name: string
  boardId: number
  description: string
  status: Status
}

export interface CreateTaskDto {
  name: string
  description: string
  status: Status
}

export interface Board {
  id: number
  name: string
  tasks: Task[]
}

export interface BoardResult {
  id: number
  name: string
  tasks: string | null
}

export interface CreateBoardDto {
  name: string
}
