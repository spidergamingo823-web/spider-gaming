import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import LoadingPopup from '../components/LoadingPopup.jsx'

const LoadingContext = createContext(null)

export const LOADING_DURATION_MS = 2000

export function LoadingProvider({ children }) {
  const navigate = useNavigate()
  const [state, setState] = useState({
    active: false,
    title: 'Loading Experience',
    subtitle: 'Preparing Spider Gaming 2.0...',
    progress: 0,
    remainingMs: LOADING_DURATION_MS
  })

  const activeRef = useRef(false)
  const rafRef = useRef(null)
  const callbackRef = useRef(null)

  const clearTimer = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  useEffect(() => clearTimer, [clearTimer])

  const triggerLoading = useCallback(({
    title = 'Loading Experience',
    subtitle = 'Preparing Spider Gaming 2.0...',
    duration = LOADING_DURATION_MS,
    onComplete
  } = {}) => {
    if (activeRef.current) return

    clearTimer()
    activeRef.current = true
    callbackRef.current = typeof onComplete === 'function' ? onComplete : null

    const startTime = performance.now()
    setState({
      active: true,
      title,
      subtitle,
      progress: 0,
      remainingMs: duration
    })

    const tick = (now) => {
      const elapsed = now - startTime
      const ratio = Math.min(elapsed / duration, 1)
      const remainingMs = Math.max(duration - elapsed, 0)

      if (ratio < 1) {
        setState(prev => ({
          ...prev,
          progress: ratio * 100,
          remainingMs
        }))
        rafRef.current = requestAnimationFrame(tick)
      } else {
        activeRef.current = false
        rafRef.current = null
        setState(prev => ({
          ...prev,
          active: false,
          progress: 100,
          remainingMs: 0
        }))
        const done = callbackRef.current
        callbackRef.current = null
        if (done) done()
      }
    }

    rafRef.current = requestAnimationFrame(tick)
  }, [clearTimer])

  const navigateWithLoading = useCallback((to, options = {}) => {
    const { title, subtitle, replace = false, state: navState, duration = LOADING_DURATION_MS } = options
    triggerLoading({
      title: title || 'Navigating Hub',
      subtitle: subtitle || 'Loading destination view...',
      duration,
      onComplete: () => navigate(to, { replace, state: navState })
    })
  }, [navigate, triggerLoading])

  return (
    <LoadingContext.Provider value={{
      isLoading: state.active,
      triggerLoading,
      navigateWithLoading
    }}>
      {children}
      <LoadingPopup
        active={state.active}
        title={state.title}
        subtitle={state.subtitle}
        progress={state.progress}
        remainingMs={state.remainingMs}
      />
    </LoadingContext.Provider>
  )
}

export const useLoading = () => useContext(LoadingContext)
