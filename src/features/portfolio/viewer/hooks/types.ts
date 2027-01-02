import type { TattooViewFrame } from '@/features/portfolio/utils/ink-views'

export type TattooVideoSession = {
  seek: (position: number) => void
  cancelSeek: () => number
  clearTransition: () => void
  dispose: () => void
}

export type ViewSession = {
  select: (index: number, isDrag?: boolean) => void
  freeze: (dragOnly?: boolean) => void
  dispose: () => void
}

export type ViewSessionState = {
  key: string
  frame: TattooViewFrame
  index: number
  ready: boolean
  loading: boolean
  error: string | null
}
