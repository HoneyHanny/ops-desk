import type { Status } from '@/lib/types'

export const statusColors: Record<
  Status,
  {
    light: string
    dark: string
    text: string
    darkText: string
    dotLight: string
    dotDark: string
  }
> = {
  todo: {
    light: 'bg-zinc-50',
    dark: 'dark:bg-zinc-800/60',
    text: 'text-zinc-700',
    darkText: 'dark:text-zinc-400',
    dotLight: 'bg-zinc-400',
    dotDark: 'dark:bg-zinc-500',
  },
  'in-progress': {
    light: 'bg-blue-50',
    dark: 'dark:bg-blue-950/60',
    text: 'text-blue-700',
    darkText: 'dark:text-blue-400',
    dotLight: 'bg-blue-400',
    dotDark: 'dark:bg-blue-500',
  },
  done: {
    light: 'bg-green-50',
    dark: 'dark:bg-green-950/60',
    text: 'text-green-700',
    darkText: 'dark:text-green-400',
    dotLight: 'bg-green-400',
    dotDark: 'dark:bg-green-500',
  },
}

export const getStatusColor = (status: Status) => statusColors[status]

export const getStatusDot = (status: Status) => `${statusColors[status].dotLight} ${statusColors[status].dotDark}`
