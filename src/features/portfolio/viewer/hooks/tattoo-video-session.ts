import {
  clampVideoPosition,
  crossesVideoCut,
  getVideoTime,
  type TattooVideoConfig
} from '../../utils/video-view'
import type { TattooVideoSession } from './types'

type TattooVideoSessionOptions = {
  element: HTMLVideoElement
  overlay: HTMLCanvasElement | null
  video: TattooVideoConfig
  imageWidth: number
  imageHeight: number
  source: string
  position: number
  isComplete: () => boolean
  isReducedMotion: () => boolean
  onStateChange: (state: 'loading' | 'ready' | Error) => void
  onTimeChange: (time: number) => void
  onTransitionChange: (transition: 'idle' | 'holding' | 'fading') => void
}

const SEEK_TIMEOUT_MS = 30_000
const SEEK_POLL_INTERVAL_MS = 50
const SEEK_FALLBACK_DELAY_MS = 100
const CUT_TRANSITION_MS = 240
const FRAME_TOLERANCE = 0.5

export const createTattooVideoSession = ({
  element,
  overlay,
  video,
  imageWidth,
  imageHeight,
  source,
  position,
  isComplete,
  isReducedMotion,
  onStateChange,
  onTimeChange,
  onTransitionChange
}: TattooVideoSessionOptions): TattooVideoSession => {
  const abortController = new AbortController()
  const { signal } = abortController
  const playback = {
    blocked: false,
    busy: false,
    hasFrame: false,
    requested: position,
    applied: video.referenceTime,
    appliedPosition: 0,
    targetPosition: 0,
    version: 0,
    decodeRequest: 0,
    frameRequest: 0,
    fallbackTimer: undefined as ReturnType<typeof setTimeout> | undefined,
    timeout: undefined as ReturnType<typeof setTimeout> | undefined,
    fadeTimer: undefined as ReturnType<typeof setTimeout> | undefined,
    holding: false
  }

  const cancelDecode = () => {
    playback.version += 1
    if (playback.decodeRequest)
      element.cancelVideoFrameCallback(playback.decodeRequest)
    playback.decodeRequest = 0

    if (playback.frameRequest) cancelAnimationFrame(playback.frameRequest)
    playback.frameRequest = 0

    clearTimeout(playback.fallbackTimer)
  }

  const clearTransition = () => {
    playback.holding = false
    clearTimeout(playback.fadeTimer)

    if (!signal.aborted) onTransitionChange('idle')
  }

  const fail = (cause: unknown) => {
    if (signal.aborted || playback.blocked) return

    playback.blocked = true
    playback.busy = false
    cancelDecode()
    clearTimeout(playback.timeout)
    clearTransition()
    onStateChange(new Error('Recorded views unavailable', { cause }))
  }

  const watchTimeout = () => {
    clearTimeout(playback.timeout)
    playback.timeout = setTimeout(
      () => fail(new Error('Recorded views loading timed out')),
      SEEK_TIMEOUT_MS
    )
  }

  const snapshot = () => {
    if (!playback.hasFrame || !isComplete() || isReducedMotion()) return

    const context = overlay?.getContext('2d')
    if (!overlay || !context || !element.videoWidth) return

    try {
      overlay.width = element.videoWidth
      overlay.height = element.videoHeight
      context.drawImage(element, 0, 0)
      clearTimeout(playback.fadeTimer)
      playback.holding = true
      onTransitionChange('holding')
    } catch (error) {
      fail(error)
    }
  }

  const canFinishSeek = () => {
    return (
      !signal.aborted &&
      !playback.blocked &&
      playback.busy &&
      !element.seeking &&
      element.readyState >= 2
    )
  }

  const finishSeek = () => {
    if (!canFinishSeek()) return

    cancelDecode()
    clearTimeout(playback.timeout)
    playback.busy = false
    playback.hasFrame = true
    playback.applied = element.currentTime
    playback.appliedPosition = playback.targetPosition
    onTimeChange(playback.applied)
    onStateChange('ready')

    if (playback.holding) {
      playback.holding = false
      if (isReducedMotion()) clearTransition()
      else {
        onTransitionChange('fading')
        playback.fadeTimer = setTimeout(clearTransition, CUT_TRANSITION_MS)
      }
    }

    if (
      Math.abs(getVideoTime(playback.requested, video) - playback.applied) >=
      FRAME_TOLERANCE / video.fps
    )
      seek(playback.requested)
  }

  const decoded = () => {
    if (!canFinishSeek()) return

    cancelDecode()

    const version = playback.version
    const finishCurrentSeek = () => {
      if (version === playback.version) finishSeek()
    }

    if (typeof element.requestVideoFrameCallback === 'function') {
      playback.decodeRequest =
        element.requestVideoFrameCallback(finishCurrentSeek)
    }

    // Paused seeks may not schedule a video callback in every browser.
    playback.fallbackTimer = setTimeout(() => {
      if (version !== playback.version) return
      playback.frameRequest = requestAnimationFrame(() => {
        playback.frameRequest = requestAnimationFrame(finishCurrentSeek)
      })
    }, SEEK_FALLBACK_DELAY_MS)
  }

  const seek = (value: number) => {
    playback.requested = clampVideoPosition(value)

    if (unavailable() || playback.busy || element.readyState < 1) return

    const target = getVideoTime(playback.requested, video)
    if (
      playback.hasFrame &&
      Math.abs(target - playback.applied) < FRAME_TOLERANCE / video.fps
    )
      return

    if (crossesVideoCut(playback.applied, target, video.cuts)) snapshot()
    if (playback.blocked) return
    requestFrame(target)
  }

  const requestFrame = (target: number) => {
    cancelDecode()
    playback.busy = true
    playback.targetPosition = playback.requested
    watchTimeout()

    try {
      element.currentTime = target
      pollSeek()
    } catch (error) {
      fail(error)
    }
  }

  const pollSeek = () => {
    if (unavailable() || !playback.busy) return

    if (!element.seeking && element.readyState >= 2) decoded()
    else playback.fallbackTimer = setTimeout(pollSeek, SEEK_POLL_INTERVAL_MS)
  }

  const unavailable = () => {
    return signal.aborted || playback.blocked
  }

  const metadata = () => {
    if (unavailable()) return

    const aspectDifference = Math.abs(
      element.videoWidth / element.videoHeight / (imageWidth / imageHeight) - 1
    )

    if (
      !Number.isFinite(element.duration) ||
      element.duration + 1 / video.fps < video.duration ||
      aspectDifference > 0.01
    ) {
      fail(new Error('Recorded views have incompatible dimensions or duration'))
      return
    }

    seek(playback.requested)
  }

  const loading = () => {
    if (!unavailable()) onStateChange('loading')
  }

  const cancelSeek = () => {
    cancelDecode()
    clearTimeout(playback.timeout)
    playback.busy = false
    playback.requested = playback.appliedPosition
    clearTransition()
    if (playback.hasFrame) {
      try {
        element.currentTime = playback.applied
      } catch (error) {
        fail(error)
      }
    }
    return playback.appliedPosition
  }

  const dispose = () => {
    if (signal.aborted) return
    abortController.abort()
    cancelDecode()
    clearTimeout(playback.timeout)
    clearTimeout(playback.fadeTimer)
    element.pause()
    element.removeAttribute('src')
    element.load()
  }

  clearTransition()
  element.addEventListener('loadstart', loading, { signal })
  element.addEventListener('loadedmetadata', metadata, { signal })
  element.addEventListener('loadeddata', decoded, { signal })
  element.addEventListener('seeked', decoded, { signal })
  element.addEventListener('error', fail, { signal })
  element.src = source
  element.load()
  watchTimeout()

  return { seek, cancelSeek, clearTransition, dispose }
}
