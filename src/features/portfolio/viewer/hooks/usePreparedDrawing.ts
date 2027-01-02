import { useEffect, useState } from 'react'
import {
  parseTattooDrawing,
  type TattooDrawingData
} from '@/features/portfolio/utils/ink-drawing'

const usePreparedDrawing = (drawingUrl: string, playOnMount: boolean) => {
  const [drawing, setDrawing] = useState<TattooDrawingData | null>(null)
  const [failed, setFailed] = useState(false)
  const [request, setRequest] = useState<number | null>(playOnMount ? 0 : null)

  useEffect(() => {
    if (request === null) return
    const controller = new AbortController()
    void fetch(drawingUrl, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error('Drawing data is unavailable')
        const data: unknown = await response.json()
        const result = parseTattooDrawing(data)
        if (!controller.signal.aborted) setDrawing(result)
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [drawingUrl, request])

  const requestDrawing = () => {
    setFailed(false)
    setRequest(value => (value ?? -1) + 1)
  }

  return { drawing, failed, requested: request !== null, requestDrawing }
}

export default usePreparedDrawing
