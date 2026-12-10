import React, { useState, useEffect, useMemo } from 'react'
import { CContainer, CRow, CCol, CCard, CCardBody, CBadge, CButton } from '@coreui/react'
import {
  Heart,
  CalendarHeart,
  Sparkles,
  Lock,
  Maximize2,
  Play,
  ArrowUp,
  Images,
} from 'lucide-react'
import { ANNIVERSARY_META, CHAPTERS } from '../data/storyData'
import PhotoLightboxModal from './PhotoLightboxModal'

function getAnniversaryStats(isoDate) {
  const start = new Date(`${isoDate}T00:00:00`)
  const now = new Date()
  const diffMs = Math.max(0, now - start)
  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  let years = now.getFullYear() - start.getFullYear()
  let months = now.getMonth() - start.getMonth()
  let days = now.getDate() - start.getDate()

  if (days < 0) {
    months -= 1
    const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0)
    days += prevMonth.getDate()
  }
  if (months < 0) {
    years -= 1
    months += 12
  }

  return { totalDays, years: Math.max(0, years), months, days }
}

export default function TimelineView({ onLock }) {
  const [selectedStage, setSelectedStage] = useState('ALL')
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [loveBurstCount, setLoveBurstCount] = useState(0)
  const [floatingHearts, setFloatingHearts] = useState([])

  const stats = useMemo(() => getAnniversaryStats(ANNIVERSARY_META.dateISO), [])

  const allPhotos = useMemo(
    () =>
      CHAPTERS.flatMap((ch) =>
        ch.photos.map((photo) => ({
          ...photo,
          chapterId: ch.id,
          chapterIndex: ch.index,
          chapterStage: ch.stage,
          chapterTitle: ch.title,
        }))
      ),
    []
  )

  const visibleChapters =
    selectedStage === 'ALL'
      ? CHAPTERS
      : CHAPTERS.filter((ch) => ch.stage === selectedStage)

  // Scroll-reveal animation for timeline cards
  useEffect(() => {
    const elements = document.querySelectorAll('.reveal-on-scroll')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
          }
        })
      },
      { threshold: 0.1 }
    )
    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [selectedStage])

  const openPhotoInLightbox = (photoId) => {
    const idx = allPhotos.findIndex((item) => item.id === photoId)
    if (idx !== -1) setLightboxIndex(idx)
  }

  const handleSendLove = () => {
    setLoveBurstCount((prev) => prev + 1)
    const id = Date.now() + Math.random()
    setFloatingHearts((prev) => [...prev.slice(-10), id])
    setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((item) => item !== id))
    }, 1500)
  }

  const scrollToChapter = (id) => {
    setSelectedStage('ALL')
    setTimeout(() => {
      const target = document.getElementById(`chapter-${id}`)
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }, 40)
  }

  return (
    <div className="story-shell">
      {/* Sticky Glassmorphic Header */}
      <header className="story-topbar">
        <CContainer className="d-flex align-items-center justify-content-between gap-3 py-3">
          <div className="d-flex align-items-center gap-3">
            <span className="story-monogram">{ANNIVERSARY_META.monogram}</span>
            <div>
              <div className="story-brand-title">Our Anniversary Story</div>
              <div className="story-brand-date font-mono-tech">{ANNIVERSARY_META.dateLabel}</div>
            </div>
          </div>

          <nav className="d-none d-lg-flex align-items-center gap-2" aria-label="Navigasi bab cerita">
            {CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                className="chapter-jump-pill"
                onClick={() => scrollToChapter(ch.id)}
              >
                <span className="font-mono-tech">{ch.index}</span>
                <span>{ch.stage}</span>
              </button>
            ))}
          </nav>

          <CButton
            type="button"
            color="light"
            size="sm"
            className="rounded-pill px-3 d-inline-flex align-items-center gap-2 lock-btn"
            onClick={onLock}
          >
            <Lock size={14} />
            <span className="d-none d-sm-inline">Kunci</span>
          </CButton>
        </CContainer>
      </header>

      {/* Romantic Hero Section */}
      <section className="story-hero">
        <CContainer className="py-5">
          <div className="story-hero__card text-center mx-auto">
            <div className="d-flex justify-content-center mb-3">
              <CBadge className="hero-pill-badge rounded-pill px-3 py-2 d-inline-flex align-items-center gap-2">
                <CalendarHeart size={14} />
                <span>Anniversary · {ANNIVERSARY_META.dateLabel}</span>
              </CBadge>
            </div>

            <h1 className="font-serif-editorial story-hero__title mb-3">
              {ANNIVERSARY_META.headline}
            </h1>

            <p className="story-hero__subtitle mx-auto mb-4">
              {ANNIVERSARY_META.subheadline}
            </p>

            {/* Milestone Counters */}
            <CRow className="g-3 justify-content-center mb-4 mx-auto" style={{ maxWidth: '680px' }}>
              <CCol xs={6} sm={3}>
                <div className="milestone-box">
                  <div className="milestone-box__value font-serif-editorial">{stats.years}</div>
                  <div className="milestone-box__label">Tahun</div>
                </div>
              </CCol>
              <CCol xs={6} sm={3}>
                <div className="milestone-box">
                  <div className="milestone-box__value font-serif-editorial">{stats.months}</div>
                  <div className="milestone-box__label">Bulan</div>
                </div>
              </CCol>
              <CCol xs={6} sm={3}>
                <div className="milestone-box">
                  <div className="milestone-box__value font-serif-editorial">{stats.totalDays.toLocaleString('id-ID')}</div>
                  <div className="milestone-box__label">Hari Bersama</div>
                </div>
              </CCol>
              <CCol xs={6} sm={3}>
                <div className="milestone-box">
                  <div className="milestone-box__value font-serif-editorial">{allPhotos.length}</div>
                  <div className="milestone-box__label">Foto Kenangan</div>
                </div>
              </CCol>
            </CRow>

            <div className="d-flex flex-wrap justify-content-center gap-2">
              <CButton
                type="button"
                color="primary"
                className="rounded-pill px-4 py-2 d-inline-flex align-items-center gap-2 hero-cta-btn"
                onClick={() => setLightboxIndex(0)}
              >
                <Play size={15} />
                <span>Lihat Galeri Lengkap ({allPhotos.length} Foto)</span>
              </CButton>
            </div>
          </div>
        </CContainer>
      </section>

      {/* Filter Stage Bar */}
      <CContainer className="mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 border-bottom" style={{ borderColor: 'var(--hairline)' }}>
          <div className="d-flex align-items-center gap-2">
            <Sparkles size={16} style={{ color: 'var(--rose-accent)' }} />
            <span className="section-kicker">Timeline Perjalanan Cinta</span>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedStage('ALL')}
              className={`filter-pill ${selectedStage === 'ALL' ? 'is-active' : ''}`}
            >
              Semua Bab
            </button>
            {CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setSelectedStage(ch.stage)}
                className={`filter-pill ${selectedStage === ch.stage ? 'is-active' : ''}`}
              >
                {ch.index} · {ch.stage}
              </button>
            ))}
          </div>
        </div>
      </CContainer>

      {/* Romantic Vertical Timeline */}
      <CContainer className="pb-5">
        <div className="timeline-track">
          {visibleChapters.map((chapter) => (
            <section
              key={chapter.id}
              id={`chapter-${chapter.id}`}
              className="timeline-entry reveal-on-scroll is-visible"
            >
              <div className="timeline-node" aria-hidden="true">
                <Heart size={14} fill="currentColor" />
              </div>

              <CCard className="timeline-card">
                <CCardBody className="p-4 p-md-5">
                  {/* Chapter Header */}
                  <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
                    <div>
                      <span className="chapter-tag font-mono-tech d-inline-block mb-2">
                        {chapter.tag}
                      </span>
                      <div className="d-flex align-items-baseline gap-3 flex-wrap">
                        <span className="chapter-stage-pill">{chapter.stage}</span>
                        <h2 className="font-serif-editorial chapter-title m-0">
                          {chapter.title}
                        </h2>
                      </div>
                      <p className="chapter-subtitle mt-2 mb-0">{chapter.subtitle}</p>
                    </div>

                    <CBadge className="photo-count-badge rounded-pill px-3 py-2 d-inline-flex align-items-center gap-2">
                      <Images size={14} />
                      <span>{chapter.photos.length} Foto</span>
                    </CBadge>
                  </div>

                  {/* Quote & Story Narrative */}
                  <blockquote className="chapter-quote my-3">
                    {chapter.quote}
                  </blockquote>
                  <p className="chapter-desc mb-4">{chapter.description}</p>

                  {/* Photo Mosaic Grid */}
                  <div
                    className={`photo-grid ${
                      chapter.photos.length <= 2 ? 'photo-grid--duo' : ''
                    }`}
                  >
                    {chapter.photos.map((photo, idx) => (
                      <button
                        key={photo.id}
                        type="button"
                        className="memory-frame"
                        onClick={() => openPhotoInLightbox(photo.id)}
                        aria-label={`Buka foto ${photo.caption}`}
                      >
                        <div className="memory-frame__media">
                          <img
                            src={photo.src}
                            alt={photo.caption}
                            loading="lazy"
                            className="memory-frame__img"
                          />
                          <div className="memory-frame__overlay">
                            <span className="memory-frame__expand">
                              <Maximize2 size={15} />
                            </span>
                          </div>
                        </div>
                        <div className="memory-frame__footer">
                          <span className="memory-frame__caption">{photo.caption}</span>
                          <span className="memory-frame__num font-mono-tech">
                            #{String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </CCardBody>
              </CCard>
            </section>
          ))}
        </div>

        {/* Closing Love Letter */}
        <CCard className="closing-letter-card mt-5 reveal-on-scroll is-visible">
          <CCardBody className="p-4 p-md-5 text-center position-relative overflow-hidden">
            <div className="floating-burst-layer" aria-hidden="true">
              {floatingHearts.map((id) => (
                <span key={id} className="burst-heart">
                  <Heart size={20} fill="currentColor" />
                </span>
              ))}
            </div>

            <span className="section-kicker d-block mb-2">Forever &amp; Always</span>
            <h2 className="font-serif-editorial closing-letter-title mb-3">
              {ANNIVERSARY_META.closingTitle}
            </h2>
            <p className="closing-letter-body mx-auto mb-4">
              {ANNIVERSARY_META.closingLetter}
            </p>

            <div className="d-flex flex-wrap justify-content-center gap-3">
              <CButton
                type="button"
                color="primary"
                className="rounded-pill px-4 py-2 d-inline-flex align-items-center gap-2 love-send-btn"
                onClick={handleSendLove}
              >
                <Heart size={16} fill="currentColor" />
                <span>
                  Kirim Cinta {loveBurstCount > 0 ? `(${loveBurstCount})` : ''}
                </span>
              </CButton>

              <CButton
                type="button"
                color="light"
                className="rounded-pill px-4 py-2 d-inline-flex align-items-center gap-2"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                <ArrowUp size={16} />
                <span>Kembali ke Atas</span>
              </CButton>
            </div>
          </CCardBody>
        </CCard>
      </CContainer>

      {/* Photo Lightbox Modal */}
      <PhotoLightboxModal
        photos={allPhotos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  )
}
