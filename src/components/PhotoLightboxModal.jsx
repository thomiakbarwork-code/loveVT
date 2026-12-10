import React, { useEffect, useState, useCallback } from 'react'
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CButton,
  CBadge,
} from '@coreui/react'
import { ChevronLeft, ChevronRight, Play, Pause, Heart, X } from 'lucide-react'

export default function PhotoLightboxModal({
  photos,
  activeIndex,
  onClose,
  onChangeIndex,
}) {
  const [isAutoPlay, setIsAutoPlay] = useState(false)

  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < photos.length
  const current = isOpen ? photos[activeIndex] : null

  const goPrev = useCallback(() => {
    if (!photos.length) return
    onChangeIndex((activeIndex - 1 + photos.length) % photos.length)
  }, [activeIndex, photos.length, onChangeIndex])

  const goNext = useCallback(() => {
    if (!photos.length) return
    onChangeIndex((activeIndex + 1) % photos.length)
  }, [activeIndex, photos.length, onChangeIndex])

  useEffect(() => {
    if (!isOpen) {
      setIsAutoPlay(false)
      return
    }
    const handleKey = (e) => {
      if (e.key === 'ArrowLeft') goPrev()
      else if (e.key === 'ArrowRight') goNext()
      else if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, goPrev, goNext, onClose])

  useEffect(() => {
    if (!isOpen || !isAutoPlay) return
    const timer = setInterval(() => {
      onChangeIndex((prev) => (prev + 1) % photos.length)
    }, 3600)
    return () => clearInterval(timer)
  }, [isOpen, isAutoPlay, photos.length, onChangeIndex])

  return (
    <CModal
      visible={isOpen}
      onClose={onClose}
      size="xl"
      alignment="center"
      className="lightbox-modal"
    >
      <CModalHeader closeButton={false} className="lightbox-modal__header">
        <div className="d-flex align-items-center gap-2 flex-wrap">
          {current && (
            <CBadge className="chapter-pill-badge rounded-pill px-3 py-1">
              {current.chapterIndex} · {current.chapterStage}
            </CBadge>
          )}
          <CModalTitle className="font-serif-editorial fw-bold m-0" style={{ fontSize: '1.35rem' }}>
            {current?.chapterTitle}
          </CModalTitle>
        </div>

        <div className="d-flex align-items-center gap-2">
          <span className="font-mono-tech small" style={{ color: 'var(--ink-muted)' }}>
            {isOpen ? `${activeIndex + 1} / ${photos.length}` : ''}
          </span>
          <button
            type="button"
            className="lightbox-close-btn"
            onClick={onClose}
            aria-label="Tutup galeri"
          >
            <X size={18} />
          </button>
        </div>
      </CModalHeader>

      <CModalBody className="lightbox-modal__body">
        {current && (
          <div className="lightbox-stage">
            <button
              type="button"
              className="lightbox-nav lightbox-nav--prev"
              onClick={goPrev}
              aria-label="Foto sebelumnya"
            >
              <ChevronLeft size={22} />
            </button>

            <figure className="lightbox-figure m-0">
              <img
                key={current.id}
                src={current.src}
                alt={current.caption}
                className="lightbox-img"
              />
              <figcaption className="lightbox-caption mt-3">
                <Heart size={14} fill="currentColor" className="me-2" style={{ color: 'var(--rose-accent)' }} />
                <span>{current.caption}</span>
              </figcaption>
            </figure>

            <button
              type="button"
              className="lightbox-nav lightbox-nav--next"
              onClick={goNext}
              aria-label="Foto berikutnya"
            >
              <ChevronRight size={22} />
            </button>
          </div>
        )}
      </CModalBody>

      <CModalFooter className="lightbox-modal__footer justify-content-between">
        <CButton
          type="button"
          color="light"
          size="sm"
          className="rounded-pill px-3 d-inline-flex align-items-center gap-2"
          onClick={() => setIsAutoPlay((prev) => !prev)}
        >
          {isAutoPlay ? <Pause size={14} /> : <Play size={14} />}
          <span>{isAutoPlay ? 'Jeda Slideshow' : 'Putar Slideshow'}</span>
        </CButton>

        <div className="d-flex gap-2">
          <CButton
            type="button"
            color="light"
            size="sm"
            className="rounded-pill px-3 d-inline-flex align-items-center gap-1"
            onClick={goPrev}
          >
            <ChevronLeft size={15} /> Sebelumnya
          </CButton>
          <CButton
            type="button"
            color="primary"
            size="sm"
            className="rounded-pill px-3 d-inline-flex align-items-center gap-1"
            onClick={goNext}
          >
            Berikutnya <ChevronRight size={15} />
          </CButton>
        </div>
      </CModalFooter>
    </CModal>
  )
}
