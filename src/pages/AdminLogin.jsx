import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useLoading } from '../context/LoadingContext.jsx'
import AuthLayout from '../components/AuthLayout.jsx'

export default function AdminLogin() {
  const { adminLogin } = useAuth()
  const { triggerLoading } = useLoading()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [err, setErr] = useState('')

  const submit = (e) => {
    e.preventDefault()
    setErr('')
    if (!form.username.trim() || !form.password) {
      setErr('Administrator username and security key are required.')
      return
    }

    triggerLoading({
      title: 'Verifying Admin Clearance',
      subtitle: 'Authenticating control panel privileges...',
      onComplete: () => {
        const res = adminLogin(form.username.trim(), form.password)
        if (!res.ok) {
          setErr(res.error)
          return
        }
        navigate('/admin', { replace: true })
      }
    })
  }

  return (
    <AuthLayout mode="admin">
      <div className="sg-form-head">
        <div className="sg-admin-chip">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          <span>ADMINISTRATOR GATEWAY</span>
        </div>
        <h3>Admin Control Access</h3>
        <p>Authorized staff only. Enter your administrator credentials to launch the console.</p>
      </div>

      <form onSubmit={submit} className="sg-auth-form">
        <div className="sg-field">
          <label className="sg-label">Admin Username</label>
          <div className="sg-input-wrap">
            <span className="sg-input-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </span>
            <input
              type="text"
              className="form-control-sg sg-input-padded"
              placeholder="Enter admin identifier"
              value={form.username}
              onChange={e => setForm({ ...form, username: e.target.value })}
              autoComplete="username"
            />
          </div>
        </div>

        <div className="sg-field">
          <label className="sg-label">Admin Security Key</label>
          <div className="sg-input-wrap">
            <span className="sg-input-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
              </svg>
            </span>
            <input
              type={showPass ? 'text' : 'password'}
              className="form-control-sg sg-input-padded sg-input-with-eye"
              placeholder="Enter security password"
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

        <div className="sg-security-note">
          Protected session — all upload &amp; catalog actions require active admin clearance.
        </div>

        {err && <div className="sg-auth-alert">{err}</div>}

        <button type="submit" className="btn-sg-admin w-100 sg-submit-btn">
          Authorize &amp; Launch Console →
        </button>
      </form>
    </AuthLayout>
  )
}
