import React, { useState, useRef, useEffect, useCallback } from 'react'
import PasscodeGate from './components/PasscodeGate'
import TimelineView from './components/TimelineView'
import MusicPlayer from './components/MusicPlayer'
import { AUDIO_TRACK } from './data/storyData'

export default function App() {
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [progress, setProgress] = useState(0)

  const audioRef = useRef(null)
  const fadeTimerRef = useRef(null)

  const fadeInAudio = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    if (fadeTimerRef.current) clearInterval(fadeTimerRef.current)

    audio.volume = 0.05
    const targetVolume = 0.65
    fadeTimerRef.current = setInterval(() => {
      if (!audioRef.current) return
      const next = Math.min(targetVolume, audioRef.current.volume + 0.05)
      audioRef.current.volume = next
      if (next >= targetVolume) {
        clearInterval(fadeTimerRef.current)
        fadeTimerRef.current = null
      }
    }, 120)
  }, [])

  const startMusic = useCallback(async () => {
    const audio = audioRef.current
    if (!audio) return
    try {
      await audio.play()
      setIsPlaying(true)
      fadeInAudio()
    } catch {
      setIsPlaying(false)
    }
  }, [fadeInAudio])

  const handleUnlock = useCallback(() => {
    setIsUnlocked(true)
    window.scrollTo({ top: 0, behavior: 'auto' })
    startMusic()
  }, [startMusic])

  const handleLock = useCallback(() => {
    const audio = audioRef.current
    if (audio) {
      audio.pause()
      audio.currentTime = 0
    }
    setIsPlaying(false)
    setProgress(0)
    setIsUnlocked(false)
  }, [])

  const handleTogglePlay = useCallback(async () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      try {
        await audio.play()
        setIsPlaying(true)
      } catch {
        setIsPlaying(false)
      }
    } else {
      audio.pause()
      setIsPlaying(false)
    }
  }, [])

  const handleToggleMute = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.muted = !audio.muted
    setIsMuted(audio.muted)
  }, [])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const updateProgress = () => {
      if (audio.duration && !Number.isNaN(audio.duration)) {
        setProgress((audio.currentTime / audio.duration) * 100)
      }
    }
    const onPlay = () => setIsPlaying(true)
    const onPause = () => setIsPlaying(false)

    audio.addEventListener('timeupdate', updateProgress)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)

    return () => {
      audio.removeEventListener('timeupdate', updateProgress)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      if (fadeTimerRef.current) clearInterval(fadeTimerRef.current)
    }
  }, [])

  return (
    <>
      <audio ref={audioRef} src={AUDIO_TRACK.src} loop preload="auto" />

      {!isUnlocked ? (
        <PasscodeGate onUnlock={handleUnlock} />
      ) : (
        <>
          <TimelineView onLock={handleLock} />
          <MusicPlayer
            isPlaying={isPlaying}
            isMuted={isMuted}
            progress={progress}
            onTogglePlay={handleTogglePlay}
            onToggleMute={handleToggleMute}
          />
        </>
      )}
    </>
  )
}
