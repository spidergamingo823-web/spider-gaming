import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useLoading } from '../context/LoadingContext.jsx'
import AuthLayout from '../components/AuthLayout.jsx'
import LoadingLink from '../components/LoadingLink.jsx'

export default function Login() {
  const { login } = useAuth()
  const { triggerLoading } = useLoading()
  const navigate = useNavigate()
  const location = useLocation()
  const navState = location.state || null

  const [form, setForm] = useState({ identifier: '', password: '', remember: true })
  const [showPass, setShowPass] = useState(false)
  const [err, setErr] = useState('')

  const submit = (e) => {
    e.preventDefault()
    setErr('')

    const identifier = form.identifier.trim()
    if (!identifier) {
      setErr('Please enter your username or email address.')
      return
    }
    if (identifier.length < 3) {
      setErr('Username or email must be at least 3 characters.')
      return
    }
    if (!form.password) {
      setErr('Please enter your password.')
      return
    }
    if (form.password.length < 6) {
      setErr('Password must be at least 6 characters.')
      return
    }

    triggerLoading({
      title: 'Authenticating Player',
      subtitle: 'Verifying your Spider Gaming 2.0 credentials...',
      onComplete: () => {
        const res = login({ identifier, password: form.password })
        if (!res.ok) {
          setErr(res.error)
          return
        }
        navigate(navState?.from || '/', { replace: true })
      }
    })
  }

  return (
    <AuthLayout mode="login" navState={navState}>
      <div className="sg-form-head">
        <h3>Welcome Back, Player</h3>
        <p>Sign in with your registered username or email to access downloads &amp; saved mods.</p>
      </div>

      {navState?.reason === 'download' && (
        <div className="sg-auth-info mb-3">
          Please login or sign up to download <strong>{navState.modName || 'this mod'}</strong>.
        </div>
      )}

      <form onSubmit={submit} className="sg-auth-form" noValidate>
        <div className="sg-field">
          <label className="sg-label">Username or Email *</label>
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
              placeholder="e.g. spider_racer or you@mail.com"
              value={form.identifier}
              onChange={e => setForm({ ...form, identifier: e.target.value })}
              autoComplete="username"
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
              placeholder="Enter your password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              autoComplete="current-password"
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
        </div>

        <div className="sg-form-row">
          <label className="sg-check">
            <input
              type="checkbox"
              checked={form.remember}
              onChange={e => setForm({ ...form, remember: e.target.checked })}
            />
            <span>Keep me signed in</span>
          </label>
          <LoadingLink
            to="/signup"
            state={navState}
            loadingTitle="Create Account"
            loadingSubtitle="Opening player registration..."
            className="sg-inline-link"
          >
            New player? Sign up
          </LoadingLink>
        </div>

        {err && <div className="sg-auth-alert">{err}</div>}

        <button type="submit" className="btn-sg-main w-100 sg-submit-btn">
          Sign In to Hub →
        </button>
      </form>
    </AuthLayout>
  )
}
