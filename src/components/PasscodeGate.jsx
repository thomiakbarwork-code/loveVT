import React, { useState, useEffect, useCallback } from 'react'
import { CContainer, CCard, CCardBody, CButton, CBadge } from '@coreui/react'
import { Heart, Lock, Unlock, Delete, Sparkles, Eye, EyeOff, HelpCircle } from 'lucide-react'
import { PASSCODE, ANNIVERSARY_META } from '../data/storyData'

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
]

export default function PasscodeGate({ onUnlock }) {
  const [code, setCode] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [isShaking, setIsShaking] = useState(false)
  const [isUnlocking, setIsUnlocking] = useState(false)
  const [showDigits, setShowDigits] = useState(false)
  const [showHint, setShowHint] = useState(false)

  const triggerUnlock = useCallback(() => {
    setIsUnlocking(true)
    setErrorMsg('')
    setTimeout(() => {
      onUnlock()
    }, 700)
  }, [onUnlock])

  const validateCode = useCallback(
    (candidate) => {
      if (candidate === PASSCODE) {
        triggerUnlock()
        return
      }
      setIsShaking(true)
      setErrorMsg('Kode belum tepat, coba ingat kembali tanggal spesial kita.')
      setTimeout(() => {
        setIsShaking(false)
        setCode('')
      }, 550)
    },
    [triggerUnlock]
  )

  const appendDigit = useCallback(
    (digit) => {
      if (isUnlocking || isShaking) return
      setErrorMsg('')
      setCode((prev) => {
        if (prev.length >= PASSCODE.length) return prev
        const next = prev + digit
        if (next.length === PASSCODE.length) {
          setTimeout(() => validateCode(next), 120)
        }
        return next
      })
    },
    [isUnlocking, isShaking, validateCode]
  )

  const removeDigit = useCallback(() => {
    if (isUnlocking || isShaking) return
    setErrorMsg('')
    setCode((prev) => prev.slice(0, -1))
  }, [isUnlocking, isShaking])

  const clearCode = useCallback(() => {
    if (isUnlocking || isShaking) return
    setErrorMsg('')
    setCode('')
  }, [isUnlocking, isShaking])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        appendDigit(e.key)
      } else if (e.key === 'Backspace') {
        removeDigit()
      } else if (e.key === 'Escape') {
        clearCode()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [appendDigit, removeDigit, clearCode])

  const renderSlotGroup = (start, length) => (
    <div className="passcode-slots__group">
      {Array.from({ length }).map((_, idx) => {
        const char = code[start + idx]
        const isFilled = Boolean(char)
        const isActive = code.length === start + idx && !isUnlocking
        return (
          <div
            key={start + idx}
            className={`passcode-slot ${isFilled ? 'is-filled' : ''} ${isActive ? 'is-active' : ''}`}
          >
            {isFilled ? (showDigits ? char : '•') : ''}
          </div>
        )
      })}
    </div>
  )

  return (
    <main className={`gate-stage ${isUnlocking ? 'is-unlocking' : ''}`}>
      {/* Subtle floating ambient particles */}
      <div className="ambient-petals" aria-hidden="true">
        {Array.from({ length: 10 }).map((_, idx) => (
          <span key={idx} className={`ambient-petal ambient-petal--${idx + 1}`}>
            <Heart size={idx % 2 === 0 ? 14 : 10} fill="currentColor" strokeWidth={0} />
          </span>
        ))}
      </div>

      <CContainer className="d-flex align-items-center justify-content-center min-vh-100 py-4 position-relative" style={{ zIndex: 2 }}>
        <CCard className={`gate-card ${isShaking ? 'is-shaking' : ''}`}>
          <CCardBody className="p-4 p-md-5 text-center">
            <div className="d-flex justify-content-center mb-3">
              <CBadge className="gate-badge rounded-pill px-3 py-2 d-inline-flex align-items-center gap-2">
                <Sparkles size={13} />
                <span>Private Memory Vault</span>
              </CBadge>
            </div>

            <div className="gate-monogram mx-auto mb-3">
              {isUnlocking ? <Unlock size={24} /> : <Lock size={22} />}
            </div>

            <h1 className="font-serif-editorial gate-title mb-1">
              {ANNIVERSARY_META.monogram}
            </h1>
            <p className="gate-subtitle mb-4">
              Masukkan 8 digit kode rahasia untuk membuka kisah kita
            </p>

            {/* 8-digit grouped slots: DD - MM - YYYY */}
            <div className="passcode-slots mb-3" aria-label="Masukkan 8 digit kode">
              {renderSlotGroup(0, 2)}
              <span className="passcode-slots__sep">·</span>
              {renderSlotGroup(2, 2)}
              <span className="passcode-slots__sep">·</span>
              {renderSlotGroup(4, 4)}
            </div>

            <div className="d-flex justify-content-center align-items-center gap-3 mb-3">
              <button
                type="button"
                className="gate-utility-btn"
                onClick={() => setShowDigits((prev) => !prev)}
              >
                {showDigits ? <EyeOff size={14} /> : <Eye size={14} />}
                <span>{showDigits ? 'Sembunyikan angka' : 'Lihat angka'}</span>
              </button>
              <button
                type="button"
                className="gate-utility-btn"
                onClick={() => setShowHint((prev) => !prev)}
              >
                <HelpCircle size={14} />
                <span>Petunjuk</span>
              </button>
            </div>

            {showHint && (
              <p className="gate-hint mb-3">
                Format tanggal spesial kita: <span className="font-mono-tech">DDMMYYYY</span>
              </p>
            )}

            <div className="gate-feedback mb-3" aria-live="polite">
              {isUnlocking ? (
                <span className="gate-feedback--success d-inline-flex align-items-center gap-2">
                  <Heart size={15} fill="currentColor" /> Membuka kenangan indah kita...
                </span>
              ) : errorMsg ? (
                <span className="gate-feedback--error">{errorMsg}</span>
              ) : (
                <span className="gate-feedback--idle">Ketik di keyboard atau tekan angka di bawah</span>
              )}
            </div>

            {/* Tactile Romantic Keypad */}
            <div className="keypad-grid mx-auto">
              {KEYPAD_ROWS.map((row) =>
                row.map((digit) => (
                  <CButton
                    key={digit}
                    type="button"
                    color="light"
                    className="keypad-btn"
                    onClick={() => appendDigit(digit)}
                    disabled={isUnlocking}
                  >
                    {digit}
                  </CButton>
                ))
              )}

              <CButton
                type="button"
                color="light"
                className="keypad-btn keypad-btn--action"
                onClick={clearCode}
                disabled={isUnlocking || !code}
              >
                Reset
              </CButton>
              <CButton
                type="button"
                color="light"
                className="keypad-btn"
                onClick={() => appendDigit('0')}
                disabled={isUnlocking}
              >
                0
              </CButton>
              <CButton
                type="button"
                color="light"
                className="keypad-btn keypad-btn--action"
                onClick={removeDigit}
                disabled={isUnlocking || !code}
                aria-label="Hapus digit terakhir"
              >
                <Delete size={18} />
              </CButton>
            </div>
          </CCardBody>
        </CCard>
      </CContainer>
    </main>
  )
}
