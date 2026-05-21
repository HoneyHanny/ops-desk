import { Board, BoardResult, CreateBoardDto, Task, CreateTaskDto } from '@/lib/types'
import { create } from 'zustand'
import { persist, StorageValue } from 'zustand/middleware'
import Database from '@tauri-apps/plugin-sql'
import { databasePath } from '@/lib/utils'
import { invoke } from '@tauri-apps/api/core'

const SELECTED_BOARD_KEY = 'selected-board-id'

// Custom Tauri storage adapter
const tauriStorage = {
  getItem: async (name: string): Promise<string | null> => {
    try {
      const value = await invoke<string | null>('get_store_value', { key: name })
      return value
    } catch {
      return null
    }
  },
  setItem: async (name: string, value: string): Promise<void> => {
    try {
      await invoke('set_store_value', { key: name, value })
    } catch (error) {
      console.error('Failed to set store value:', error)
    }
  },
  removeItem: async (name: string): Promise<void> => {
    try {
      await invoke('remove_store_value', { key: name })
    } catch {
      // ignore
    }
  },
}

export interface BoardStore extends BoardState, BoardActions {}

export interface BoardState {
  boards: Board[]
  selectedBoardId: number
}

export interface BoardActions {
  setSelectedBoardId: (id: number) => void
  fetchBoards: () => void
  addBoard: (board: CreateBoardDto) => void
  removeBoard: (id: number) => void
  editBoard: (id: number, updatedBoard: CreateBoardDto) => void
  addTask: (boardId: number, task: CreateTaskDto) => void
  removeTask: (boardId: number, taskId: number) => void
  editTask: (boardId: number, taskId: number, updatedTask: Partial<Task>) => void
  reorderTasks: (boardId: number, tasks: Task[]) => void
}

export const useBoardStore = create<BoardStore>()(
  persist(
    set => ({
      boards: [],
      selectedBoardId: 0,

      setSelectedBoardId: id => set({ selectedBoardId: id }),

      fetchBoards: async () => {
        try {
          const db = await Database.load(databasePath)

          const result: BoardResult[] = await db.select<BoardResult[]>(`
            SELECT 
              b.id,
              b.name,
              CASE
                WHEN COUNT(t.id) = 0 THEN json_array()
                ELSE json_group_array(
                  json_object(
                    'id', t.id,
                    'name', t.name,
                    'description', t.description,
                    'status', t.status,
                    'boardId', t.board_id
                  )
                )
              END as tasks
            FROM boards b
            LEFT JOIN tasks t ON b.id = t.board_id
            GROUP BY b.id, b.name
            ORDER BY b.id;
          `)

          const parsedResult = result.map(board => ({
            ...board,
            tasks: board.tasks ? JSON.parse(board.tasks) : [],
          }))

          set({ boards: parsedResult })
        } catch (error) {
          console.error(error)
        }
      },

      addBoard: async (board: CreateBoardDto) => {
        const db = await Database.load(databasePath)

        const result = await db.execute('INSERT INTO boards (name) VALUES ($1)', [board.name])

        if (result.rowsAffected === 0) {
          console.error('Failed to add board')
          return
        }

        if (result.lastInsertId === undefined) {
          console.error('Failed to retrieve last insert ID')
          return
        }

        set(state => ({ boards: [...state.boards, { ...board, id: result.lastInsertId!, tasks: [] }] }))
      },

      removeBoard: async (id: number) => {
        const db = await Database.load(databasePath)
        const result = await db.execute('DELETE FROM boards WHERE id = $1', [id])

        if (result.rowsAffected === 0) {
          console.error('Failed to remove board')
          return
        }

        set(state => ({
          boards: state.boards.filter(board => board.id !== id),
          selectedBoardId: state.selectedBoardId === id ? 0 : state.selectedBoardId,
        }))
      },

      editBoard: async (id: number, updatedBoard: CreateBoardDto) => {
        const db = await Database.load(databasePath)
        const result = await db.execute('UPDATE boards SET name = $1 WHERE id = $2', [updatedBoard.name, id])

        if (result.rowsAffected === 0) {
          console.error('Failed to edit board')
          return
        }

        set(state => ({
          boards: state.boards.map(board => (board.id === id ? { ...board, ...updatedBoard } : board)),
        }))
      },

      addTask: async (boardId: number, task: CreateTaskDto) => {
        try {
          const db = await Database.load(databasePath)

          const result = await db.execute('INSERT INTO tasks (name, description, status, board_id) VALUES ($1, $2, $3, $4)', [
            task.name,
            task.description,
            task.status,
            boardId,
          ])

          if (result.rowsAffected === 0) {
            console.error('Failed to add task')
            return
          }

          if (result.lastInsertId === undefined) {
            console.error('Failed to retrieve last insert ID')
            return
          }

          set(state => ({
            boards: state.boards.map(board =>
              board.id === boardId
                ? {
                    ...board,
                    tasks: [...board.tasks, { ...task, id: result.lastInsertId!, boardId }],
                  }
                : board,
            ),
          }))
        } catch (error) {
          console.error('Error adding task:', error)
        }
      },

      removeTask: async (boardId: number, taskId: number) => {
        try {
          const db = await Database.load(databasePath)
          const result = await db.execute('DELETE FROM tasks WHERE id = $1 AND board_id = $2', [taskId, boardId])

          if (result.rowsAffected === 0) {
            console.error('Failed to remove task')
            return
          }

          set(state => ({
            boards: state.boards.map(board => (board.id === boardId ? { ...board, tasks: board.tasks.filter(t => t.id !== taskId) } : board)),
          }))
        } catch (error) {
          console.error('Error removing task:', error)
        }
      },

      editTask: async (boardId: number, taskId: number, updatedTask: Partial<Task>) => {
        try {
          const db = await Database.load(databasePath)

          const setClauses = []
          const values: (string | number)[] = []
          let paramIndex = 1

          if (updatedTask.name !== undefined) {
            setClauses.push(`name = $${paramIndex++}`)
            values.push(updatedTask.name)
          }
          if (updatedTask.description !== undefined) {
            setClauses.push(`description = $${paramIndex++}`)
            values.push(updatedTask.description)
          }
          if (updatedTask.status !== undefined) {
            setClauses.push(`status = $${paramIndex++}`)
            values.push(updatedTask.status)
          }

          if (setClauses.length === 0) {
            return
          }

          values.push(taskId, boardId)
          const query = `UPDATE tasks SET ${setClauses.join(', ')} WHERE id = $${paramIndex++} AND board_id = $${paramIndex++}`

          const result = await db.execute(query, values)

          if (result.rowsAffected === 0) {
            console.error('Failed to edit task')
            return
          }

          set(state => ({
            boards: state.boards.map(board =>
              board.id === boardId
                ? {
                    ...board,
                    tasks: board.tasks.map(t => (t.id === taskId ? { ...t, ...updatedTask } : t)),
                  }
                : board,
            ),
          }))
        } catch (error) {
          console.error('Error editing task:', error)
        }
      },

      reorderTasks: (boardId: number, tasks: Task[]) => {
        set(state => ({
          boards: state.boards.map(board =>
            board.id === boardId ? { ...board, tasks } : board
          )
        }))
      }
    }),
    {
      name: SELECTED_BOARD_KEY,
      storage: {
        getItem: async (name: string): Promise<StorageValue<BoardStore> | null> => {
          const value = await tauriStorage.getItem(name)
          return value ? JSON.parse(value) : null
        },
        setItem: async (name: string, value: StorageValue<BoardStore>): Promise<void> => {
          await tauriStorage.setItem(name, JSON.stringify(value))
        },
        removeItem: async (name: string): Promise<void> => {
          await tauriStorage.removeItem(name)
        },
      },
      partialize: (state) => ({ selectedBoardId: state.selectedBoardId }) as BoardStore,
    },
  ),
)
