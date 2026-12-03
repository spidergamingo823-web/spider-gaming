import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useLoading } from '../context/LoadingContext.jsx'
import Logo from './Logo.jsx'
import LoadingLink from './LoadingLink.jsx'

export default function Navbar() {
  const { user, logout, categories, favorites } = useAuth()
  const { triggerLoading, navigateWithLoading } = useLoading()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const dropdownRef = useRef(null)

  const isAdmin = user?.role === 'admin'

  useEffect(() => {
    const onDocClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  const handleLogout = () => {
    setMobileOpen(false)
    triggerLoading({
      title: 'Signing Out',
      subtitle: 'Closing your Spider Gaming 2.0 session safely...',
      onComplete: () => {
        logout()
        navigate('/')
      }
    })
  }

  const toggleCategories = () => {
    triggerLoading({
      title: 'Loading Categories',
      subtitle: 'Fetching available mod collections...',
      onComplete: () => setMenuOpen(prev => !prev)
    })
  }

  const toggleMobileMenu = () => {
    triggerLoading({
      title: mobileOpen ? 'Closing Menu' : 'Opening Menu',
      subtitle: 'Updating navigation bar...',
      onComplete: () => setMobileOpen(prev => !prev)
    })
  }

  const destFor = (name) =>
    isAdmin
      ? `/admin?tab=upload&category=${encodeURIComponent(name)}`
      : `/browse/${encodeURIComponent(name)}`

  return (
    <header className="navbar-sg">
      <div className="sg-nav-inner">
        <LoadingLink
          to="/"
          loadingTitle="Spider Gaming 2.0"
          loadingSubtitle="Returning to the main showcase..."
          onClick={() => setMobileOpen(false)}
          className="logo d-flex align-items-center gap-2 text-decoration-none"
        >
          <Logo size={34} />
          <span> SPIDER GAMING</span> 2.0
        </LoadingLink>

        <button
          type="button"
          className="sg-mobile-toggle"
          onClick={toggleMobileMenu}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          <span />
          <span />
          <span />
        </button>

        <div className={`sg-nav-collapse ${mobileOpen ? 'open' : ''}`}>
          <nav className="sg-nav-links">
            <LoadingLink
              to="/"
              loadingTitle="Home"
              loadingSubtitle="Loading Spider Gaming 2.0 hub..."
              onClick={() => setMobileOpen(false)}
              className="btn-sg-ghost sg-btn-sm text-decoration-none"
            >
              Home
            </LoadingLink>

            <div className="sg-nav-center" ref={dropdownRef}>
              <button
                type="button"
                className={`btn-sg-ghost sg-btn-sm sg-dropdown-btn ${menuOpen ? 'open' : ''}`}
                onClick={toggleCategories}
                aria-expanded={menuOpen}
              >
                <span>Categories</span>
                <span className="sg-caret">▾</span>
              </button>

              {menuOpen && (
                <ul className="dropdown-menu dropdown-menu-sg show sg-dropdown-panel">
                  {categories.length === 0 ? (
                    <li><span className="dropdown-item disabled">No categories yet</span></li>
                  ) : (
                    categories.map(c => (
                      <li key={c.id}>
                        <button
                          type="button"
                          className="dropdown-item"
                          onClick={() => {
                            setMenuOpen(false)
                            setMobileOpen(false)
                            navigateWithLoading(destFor(c.name), {
                              title: c.name,
                              subtitle: `Opening ${c.name} collection...`
                            })
                          }}
                        >
                          {c.name}
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              )}
            </div>
          </nav>

          <div className="sg-nav-actions">
            {user ? (
              <>
                <div className={`sg-user-pill ${isAdmin ? 'admin' : 'player'}`}>
                  <span className="sg-user-dot" />
                  <span>{user.username}</span>
                  <span className="sg-role-tag">
                    {isAdmin ? 'ADMIN' : `PLAYER · ${favorites.length} ★`}
                  </span>
                </div>
                {isAdmin && (
                  <LoadingLink
                    to="/admin"
                    loadingTitle="Admin Console"
                    loadingSubtitle="Opening management dashboard..."
                    onClick={() => setMobileOpen(false)}
                    className="btn-sg-main sg-btn-sm text-decoration-none"
                  >
                    Dashboard
                  </LoadingLink>
                )}
                <button type="button" className="btn-sg-ghost sg-btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <LoadingLink
                  to="/login"
                  loadingTitle="Player Login"
                  loadingSubtitle="Opening player sign-in portal..."
                  onClick={() => setMobileOpen(false)}
                  className="btn-sg-ghost sg-btn-sm text-decoration-none"
                >
                  User Login
                </LoadingLink>
                <LoadingLink
                  to="/signup"
                  loadingTitle="Create Account"
                  loadingSubtitle="Preparing player registration..."
                  onClick={() => setMobileOpen(false)}
                  className="btn-sg-main sg-btn-sm text-decoration-none"
                >
                  Sign Up
                </LoadingLink>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
