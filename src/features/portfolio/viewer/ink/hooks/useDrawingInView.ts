import { useInView } from 'motion/react'
import { useCallback, useRef } from 'react'

const useDrawingInView = (inDialog: boolean) => {
  const frameRef = useRef<HTMLDivElement>(null)
  const inView = useInView(frameRef, { amount: inDialog ? 'some' : 0.25 })
  const onFrameChange = useCallback((element: HTMLDivElement | null) => {
    frameRef.current = element
  }, [])
  return { inView, onFrameChange }
}

export default useDrawingInView
