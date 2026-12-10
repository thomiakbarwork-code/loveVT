import React from 'react'
import { CButton } from '@coreui/react'
import { Play, Pause, Volume2, VolumeX, Music2 } from 'lucide-react'
import { AUDIO_TRACK } from '../data/storyData'

export default function MusicPlayer({
  isPlaying,
  isMuted,
  progress,
  onTogglePlay,
  onToggleMute,
}) {
  return (
    <aside className="music-dock" aria-label="Pemutar musik latar">
      <div className="music-dock__inner">
        <div className={`music-dock__disc ${isPlaying ? 'is-spinning' : ''}`} aria-hidden="true">
          <Music2 size={16} />
        </div>

        <div className="music-dock__meta">
          <div className="music-dock__title">{AUDIO_TRACK.title}</div>
          <div className="music-dock__artist">{AUDIO_TRACK.artist}</div>
          <div className="music-dock__bar">
            <div className="music-dock__bar-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="music-dock__controls">
          <CButton
            type="button"
            className="music-dock__btn music-dock__btn--primary"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
            title={isPlaying ? 'Jeda musik' : 'Putar musik'}
          >
            {isPlaying ? <Pause size={15} /> : <Play size={15} />}
          </CButton>

          <CButton
            type="button"
            className="music-dock__btn"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Bunyikan musik' : 'Bisukan musik'}
            title={isMuted ? 'Bunyikan musik' : 'Bisukan musik'}
          >
            {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </CButton>
        </div>
      </div>
    </aside>
  )
}
