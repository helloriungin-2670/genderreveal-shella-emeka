import { useCallback, useEffect, useRef, useState } from 'react'

export function useBackgroundAudio() {
  const audioRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return undefined
    const onPlay = () => setIsPlaying(true)
    const onPause = () => setIsPlaying(false)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('ended', onPause)
    return () => {
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('ended', onPause)
    }
  }, [])

  const play = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.currentTime = 0
    const promise = audio.play()
    if (promise && typeof promise.catch === 'function') {
      promise.catch(() => setIsPlaying(false))
    }
  }, [])

  const stop = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.pause()
    audio.currentTime = 0
    setIsPlaying(false)
  }, [])

  const toggle = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      const promise = audio.play()
      if (promise && typeof promise.catch === 'function') {
        promise.catch(() => setIsPlaying(false))
      }
    } else {
      audio.pause()
    }
  }, [])

  return { audioRef, isPlaying, play, stop, toggle }
}
