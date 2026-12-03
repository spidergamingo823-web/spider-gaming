import React, { useMemo, useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import ModCard from '../components/ModCard.jsx'
import ModModal from '../components/ModModal.jsx'
import LoadingLink from '../components/LoadingLink.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useLoading } from '../context/LoadingContext.jsx'

const ICON_RULES = [
  ['bus', '🚌'],
  ['truck', '🚛'],
  ['ets', '🚛'],
  ['car', '🚗'],
  ['map', '🗺️']
]

function iconFor(name) {
  const key = name.toLowerCase()
  const hit = ICON_RULES.find(([k]) => key.includes(k))
  return hit ? hit[1] : '📁'
}

export default function Home() {
  const { user, mods, categories, favorites } = useAuth()
  const { triggerLoading } = useLoading()
  const [selected, setSelected] = useState(null)
  const [showCategories, setShowCategories] = useState(false)

  const isAdmin = user?.role === 'admin'
  const isPlayer = user?.role === 'user'

  const countFor = (name) => mods.filter(m => m.category === name).length

  const destFor = (name) =>
    isAdmin
      ? `/admin?tab=upload&category=${encodeURIComponent(name)}`
      : `/browse/${encodeURIComponent(name)}`

  const latestMods = useMemo(() => [...mods].reverse().slice(0, 8), [mods])

  const handleToggleCategories = () => {
    triggerLoading({
      title: showCategories ? 'Hiding Categories' : 'Loading Categories',
      subtitle: showCategories
        ? 'Collapsing category directory...'
        : 'Preparing all Spider Gaming 2.0 categories...',
      onComplete: () => setShowCategories(prev => !prev)
    })
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />

      <section className="hero-sg text-center py-5 px-3">
        <div className="container">
          <div className="sg-hero-eyebrow mb-3">
            <span className="sg-hero-dot" />
            {isPlayer
              ? `WELCOME BACK, ${user.username.toUpperCase()} · ${favorites.length} SAVED`
              : isAdmin
                ? `ADMIN SESSION · ${user.username}`
                : 'NEXT-GEN MODS REPOSITORY'}
          </div>

          <h1 className="display-5 fw-800 mb-3">
            Welcome to <span className="grad-text">Spider Gaming 2.0</span>
          </h1>
          <p className="lead mx-auto" style={{ color: 'var(--muted)', maxWidth: 640 }}>
            Your hub for premium Bus Simulator Indonesia and ETS 2 mods — browse, preview, and download.
          </p>

          <div className="d-flex justify-content-center gap-3 mt-4 flex-wrap">
            <button
              type="button"
              onClick={handleToggleCategories}
              className="btn-sg-main"
            >
              <span>{showCategories ? '✕ Hide Categories' : '🗂️ Categories'}</span>
            </button>

            {!user && (
              <>
                <LoadingLink
                  to="/login"
                  loadingTitle="Player Login"
                  loadingSubtitle="Opening player sign-in portal..."
                  className="btn-sg-ghost text-decoration-none"
                >
                  Player Login
                </LoadingLink>
                <LoadingLink
                  to="/signup"
                  loadingTitle="Create Account"
                  loadingSubtitle="Preparing player registration..."
                  className="btn-sg-ghost text-decoration-none"
                >
                  Create Free Account
                </LoadingLink>
              </>
            )}
          </div>

          <div className="d-flex justify-content-center gap-5 mt-5 flex-wrap">
            <div className="sg-stat-box">
              <div className="stat-num">{mods.length}</div>
              <div className="stat-label">Total Mods</div>
            </div>
            <div className="sg-stat-box">
              <div className="stat-num">{categories.length}</div>
              <div className="stat-label">Categories</div>
            </div>
            {isPlayer && (
              <div className="sg-stat-box">
                <div className="stat-num">{favorites.length}</div>
                <div className="stat-label">Saved Mods</div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container py-5 flex-grow-1">
        {showCategories && (
          <div className="sg-cat-reveal mb-5">
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
              <h3 className="mb-0 fw-bold">Browse by Category</h3>
              <span style={{ fontSize: '.82rem', color: 'var(--muted)' }}>
                Select a category to explore verified mods
              </span>
            </div>

            {categories.length === 0 ? (
              <div className="empty-sg">No categories available yet.</div>
            ) : (
              <div className="grid-sg">
                {categories.map(c => (
                  <LoadingLink
                    key={c.id}
                    to={destFor(c.name)}
                    loadingTitle={c.name}
                    loadingSubtitle={`Loading ${c.name} mods...`}
                    className="mcard sg-cat-card text-decoration-none d-block"
                  >
                    <div className="sg-cat-icon">{iconFor(c.name)}</div>
                    <div className="body" style={{ padding: '10px 14px' }}>
                      <h3 className="h6 mb-1" style={{ color: 'var(--text)' }}>{c.name}</h3>
                      <div className="meta">{countFor(c.name)} mod{countFor(c.name) === 1 ? '' : 's'}</div>
                    </div>
                  </LoadingLink>
                ))}
              </div>
            )}
          </div>
        )}

        <div>
          <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
            <h3 className="mb-0 fw-bold">Latest Releases</h3>
            <span style={{ fontSize: '.82rem', color: 'var(--muted)' }}>
              {user
                ? 'Click any mod for full preview & download'
                : 'Preview mods freely — login or sign up required to download'}
            </span>
          </div>

          {latestMods.length === 0 ? (
            <div className="empty-sg card-sg">
              No mods published yet. Click <strong>Categories</strong> above to explore hubs.
            </div>
          ) : (
            <div className="grid-sg">
              {latestMods.map(m => (
                <ModCard key={m.id} mod={m} onClick={() => setSelected(m)} />
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
      {selected && <ModModal mod={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
