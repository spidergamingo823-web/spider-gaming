import React from 'react'
import Logo from './Logo.jsx'
import LoadingLink from './LoadingLink.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useLoading } from '../context/LoadingContext.jsx'

export default function AuthLayout({ mode = 'login', navState, children }) {
  const { mods, categories } = useAuth()
  const { navigateWithLoading } = useLoading()
  const isAdminMode = mode === 'admin'

  const perks = isAdminMode
    ? [
        { title: 'Mod Repository Control', desc: 'Upload, edit, and curate mod releases with instant previews.' },
        { title: 'Category Architecture', desc: 'Organize Bus Simulator Indonesia, ETS 2, and custom hubs.' },
        { title: 'Protected Endpoint', desc: 'Dedicated administrative clearance isolated from public accounts.' }
      ]
    : [
        { title: 'Verified Mod Downloads', desc: 'Sign in once to unlock instant, verified mod pack downloads.' },
        { title: 'Save Favorite Mods', desc: 'Bookmark your top BUSSID and ETS 2 mods in your personal list.' },
        { title: 'Rich Previews & Trailers', desc: 'Inspect HD screenshots and YouTube showcases before downloading.' }
      ]

  const switchPortal = (target, title, subtitle) => {
    if ((target === '/login' && mode === 'login') || (target === '/signup' && mode === 'signup')) return
    navigateWithLoading(target, { title, subtitle, state: navState })
  }

  return (
    <div className={`sg-auth-page ${isAdminMode ? 'sg-auth-admin' : 'sg-auth-player'}`}>
      <div className="sg-auth-glow sg-auth-glow-a" />
      <div className="sg-auth-glow sg-auth-glow-b" />

      <div className="sg-auth-shell">
        <aside className="sg-auth-showcase">
          <div className="sg-auth-brand">
            <Logo size={46} />
            <div>
              <div className="sg-auth-brand-name">SPIDER GAMING <span>2.0</span></div>
              <div className="sg-auth-brand-tag">
                {isAdminMode ? 'ADMIN COMMAND CENTER' : 'PREMIUM MODS ARENA'}
              </div>
            </div>
          </div>

          <div className="sg-auth-badge">
            <span className="sg-auth-badge-dot" />
            {isAdminMode ? 'RESTRICTED CLEARANCE' : 'PLAYER HUB ACCESS'}
          </div>

          <h2 className="sg-auth-hero-title">
            {isAdminMode
              ? 'Manage Every Mod Release With Precision.'
              : 'Your Ultimate Hub for BUSSID & ETS 2 Mods.'}
          </h2>
          <p className="sg-auth-hero-sub">
            {isAdminMode
              ? 'Authenticate with your administrator credentials to publish builds, update media galleries, and manage categories.'
              : 'Sign in or create your player profile to bookmark favorite builds, inspect galleries, and download verified mods.'}
          </p>

          <div className="sg-auth-perks">
            {perks.map((p, idx) => (
              <div key={idx} className="sg-auth-perk">
                <div className="sg-auth-perk-icon">{idx + 1}</div>
                <div>
                  <div className="sg-auth-perk-title">{p.title}</div>
                  <div className="sg-auth-perk-desc">{p.desc}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="sg-auth-stats">
            <div className="sg-auth-stat">
              <strong>{mods.length}</strong>
              <span>Live Mods</span>
            </div>
            <div className="sg-auth-stat">
              <strong>{categories.length}</strong>
              <span>Categories</span>
            </div>
            <div className="sg-auth-stat">
              <strong>24/7</strong>
              <span>Hub Access</span>
            </div>
          </div>
        </aside>

        <section className="sg-auth-panel">
          {!isAdminMode && (
            <div className="sg-portal-tabs sg-portal-tabs-2" role="tablist" aria-label="Player Authentication">
              <button
                type="button"
                className={`sg-portal-tab ${mode === 'login' ? 'active' : ''}`}
                onClick={() => switchPortal('/login', 'Player Login', 'Opening player sign-in portal...')}
              >
                Player Login
              </button>
              <button
                type="button"
                className={`sg-portal-tab ${mode === 'signup' ? 'active' : ''}`}
                onClick={() => switchPortal('/signup', 'Create Account', 'Preparing player registration...')}
              >
                Sign Up
              </button>
            </div>
          )}

          {children}

          <div className="sg-auth-footer-links">
            <LoadingLink
              to="/"
              loadingTitle="Returning Home"
              loadingSubtitle="Loading Spider Gaming 2.0 showcase..."
              className="sg-back-link"
            >
              ← Back to Spider Gaming Hub
            </LoadingLink>
          </div>
        </section>
      </div>
    </div>
  )
}
