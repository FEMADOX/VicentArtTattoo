const listeners = new Set<() => void>()
let learnedInPage = false

const hasLearnedTouchAngleDrag = () => learnedInPage

const subscribeToTouchAngleDragLearning = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const markTouchAngleDragLearned = () => {
  if (learnedInPage) return
  learnedInPage = true

  for (const notify of listeners) notify()
}

export {
  hasLearnedTouchAngleDrag,
  markTouchAngleDragLearned,
  subscribeToTouchAngleDragLearning
}
