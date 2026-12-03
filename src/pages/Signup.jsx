import React, { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useLoading } from '../context/LoadingContext.jsx'
import AuthLayout from '../components/AuthLayout.jsx'
import LoadingLink from '../components/LoadingLink.jsx'

function getStrength(password) {
  if (!password) return { score: 0, label: '', color: 'transparent' }
  let score = 0
  if (password.length >= 6) score++
  if (password.length >= 10) score++
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++

  if (score <= 1) return { score: 1, label: 'Weak', color: '#ff5268' }
  if (score === 2) return { score: 2, label: 'Fair', color: '#ffb020' }
  if (score === 3) return { score: 3, label: 'Strong', color: '#22d3ee' }
  return { score: 4, label: 'Elite', color: '#34d399' }
}

export default function Signup() {
  const { signup } = useAuth()
  const { triggerLoading } = useLoading()
  const navigate = useNavigate()
  const location = useLocation()
  const navState = location.state || null

  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' })
  const [showPass, setShowPass] = useState(false)
  const [err, setErr] = useState('')

  const strength = useMemo(() => getStrength(form.password), [form.password])

  const submit = (e) => {
    e.preventDefault()
    setErr('')

    const username = form.username.trim()
    const email = form.email.trim()

    if (username.length < 3 || username.length > 20) {
      setErr('Username must be between 3 and 20 characters.')
      return
    }
    if (!/^[a-zA-Z0-9_.-]+$/.test(username)) {
      setErr('Username can only contain letters, numbers, underscores, dots, or hyphens.')
      return
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErr('Please enter a valid email address.')
      return
    }
    if (form.password.length < 6) {
      setErr('Password must be at least 6 characters.')
      return
    }
    if (!/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      setErr('Password must include at least one letter and one number.')
      return
    }
    if (form.password !== form.confirm) {
      setErr('Passwords do not match.')
      return
    }

    triggerLoading({
      title: 'Creating Player Account',
      subtitle: 'Setting up your Spider Gaming 2.0 profile...',
      onComplete: () => {
        const res = signup({
          username,
          email,
          password: form.password
        })
        if (!res.ok) {
          setErr(res.error)
          return
        }
        navigate(navState?.from || '/', { replace: true })
      }
    })
  }

  return (
    <AuthLayout mode="signup" navState={navState}>
      <div className="sg-form-head">
        <h3>Join Spider Gaming 2.0</h3>
        <p>Create your free player account to unlock verified downloads &amp; favorites.</p>
      </div>

      {navState?.reason === 'download' && (
        <div className="sg-auth-info mb-3">
          Create a player account to download <strong>{navState.modName || 'this mod'}</strong>.
        </div>
      )}

      <form onSubmit={submit} className="sg-auth-form" noValidate>
        <div className="sg-field">
          <label className="sg-label">Player Username *</label>
          <div className="sg-input-wrap">
            <span className="sg-input-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </span>
            <input
              type="text"
              className="form-control-sg sg-input-padded"
              placeholder="3-20 chars (letters, numbers, _ . -)"
              value={form.username}
              onChange={e => setForm({ ...form, username: e.target.value })}
              autoComplete="username"
            />
          </div>
        </div>

        <div className="sg-field">
          <label className="sg-label">Email Address *</label>
          <div className="sg-input-wrap">
            <span className="sg-input-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </span>
            <input
              type="email"
              className="form-control-sg sg-input-padded"
              placeholder="player@example.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              autoComplete="email"
            />
          </div>
        </div>

        <div className="sg-field">
          <label className="sg-label">Password *</label>
          <div className="sg-input-wrap">
            <span className="sg-input-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </span>
            <input
              type={showPass ? 'text' : 'password'}
              className="form-control-sg sg-input-padded sg-input-with-eye"
              placeholder="Min 6 chars with letter & number"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              autoComplete="new-password"
            />
            <button
              type="button"
              className="sg-eye-btn"
              onClick={() => setShowPass(s => !s)}
              aria-label={showPass ? 'Hide password' : 'Show password'}
            >
              {showPass ? 'Hide' : 'Show'}
            </button>
          </div>
          {form.password && (
            <div className="sg-strength">
              <div className="sg-strength-bars">
                {[1, 2, 3, 4].map(n => (
                  <span
                    key={n}
                    style={{ background: strength.score >= n ? strength.color : 'rgba(255,255,255,.1)' }}
                  />
                ))}
              </div>
              <span style={{ color: strength.color }}>{strength.label}</span>
            </div>
          )}
        </div>

        <div className="sg-field">
          <label className="sg-label">Confirm Password *</label>
          <div className="sg-input-wrap">
            <span className="sg-input-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
            <input
              type={showPass ? 'text' : 'password'}
              className="form-control-sg sg-input-padded"
              placeholder="Re-enter your password"
              value={form.confirm}
              onChange={e => setForm({ ...form, confirm: e.target.value })}
              autoComplete="new-password"
            />
          </div>
        </div>

        {err && <div className="sg-auth-alert">{err}</div>}

        <button type="submit" className="btn-sg-main w-100 sg-submit-btn">
          Create Player Account →
        </button>

        <div className="text-center mt-3" style={{ fontSize: '.82rem', color: 'var(--muted)' }}>
          Already have an account?{' '}
          <LoadingLink
            to="/login"
            state={navState}
            loadingTitle="Player Login"
            loadingSubtitle="Opening player sign-in portal..."
            className="sg-inline-link"
          >
            Sign in
          </LoadingLink>
        </div>
      </form>
    </AuthLayout>
  )
}
