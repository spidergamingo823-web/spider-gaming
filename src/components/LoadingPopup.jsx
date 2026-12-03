import React from 'react'
import Logo from './Logo.jsx'

export default function LoadingPopup({ active, title, subtitle, progress, remainingMs }) {
  if (!active) return null

  const pct = Math.min(100, Math.max(0, Math.round(progress)))
  const secondsLeft = (remainingMs / 1000).toFixed(1)

  const radius = 48
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (progress / 100) * circumference

  const phaseLabel =
    progress < 35
      ? 'Initializing request'
      : progress < 75
        ? 'Synchronizing assets'
        : 'Finalizing workspace'

  return (
    <div
      className="sg-loader-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Loading'}
    >
      <div className="sg-loader-card">
        <div className="sg-loader-orb sg-loader-orb-1" />
        <div className="sg-loader-orb sg-loader-orb-2" />

        <div className="sg-loader-pill">
          <span className="sg-loader-dot" />
          <span>SPIDER GAMING 2.0</span>
        </div>

        <div className="sg-loader-ring-wrap">
          <svg className="sg-loader-svg" viewBox="0 0 120 120">
            <defs>
              <linearGradient id="sgLoaderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFD600" />
                <stop offset="55%" stopColor="#FFF2A6" />
                <stop offset="100%" stopColor="#FFA800" />
              </linearGradient>
            </defs>
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="5"
            />
            <circle
              cx="60"
              cy="60"
              r="55"
              fill="none"
              stroke="rgba(255, 214, 0, 0.22)"
              strokeWidth="1.5"
              strokeDasharray="6 6"
              className="sg-loader-spin-slow"
            />
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="url(#sgLoaderGrad)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              transform="rotate(-90 60 60)"
            />
          </svg>
          <div className="sg-loader-logo">
            <Logo size={54} />
          </div>
        </div>

        <h4 className="sg-loader-title">{title}</h4>
        <p className="sg-loader-sub">{subtitle}</p>

        <div className="sg-loader-bar-track">
          <div className="sg-loader-bar-fill" style={{ width: `${progress}%` }}>
            <span className="sg-loader-bar-glow" />
          </div>
        </div>

        <div className="sg-loader-meta">
          <span className="sg-loader-phase">{phaseLabel}</span>
          <span className="sg-loader-timer">
            <strong>{secondsLeft}s</strong> · {pct}%
          </span>
        </div>
      </div>
    </div>
  )
}
