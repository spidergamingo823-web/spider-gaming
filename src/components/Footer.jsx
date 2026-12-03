import React from 'react'
import Logo from './Logo.jsx'
import LoadingLink from './LoadingLink.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useLoading } from '../context/LoadingContext.jsx'

const SOCIAL_LINKS = [
  {
    name: 'YouTube',
    href: 'https://www.youtube.com',
    colorClass: 'yt',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
      </svg>
    )
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com',
    colorClass: 'ig',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    )
  },
  {
    name: 'Discord',
    href: 'https://discord.com',
    colorClass: 'dc',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.3 4.4A19.7 19.7 0 0 0 15.4 3l-.2.4a18.2 18.2 0 0 1 4.3 1.7 15.4 15.4 0 0 0-15 0A18.2 18.2 0 0 1 8.8 3.4L8.6 3a19.7 19.7 0 0 0-4.9 1.4C.6 9-.2 13.5.2 18a19.9 19.9 0 0 0 6 3l.7-1a12.8 12.8 0 0 1-2-.9l.5-.4a14 14 0 0 0 13.2 0l.5.4a12.8 12.8 0 0 1-2 .9l.7 1a19.9 19.9 0 0 0 6-3c.5-5.2-.8-9.7-3.5-13.6zM8.5 15.3c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4zm7 0c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4z" />
      </svg>
    )
  },
  {
    name: 'Telegram',
    href: 'https://t.me',
    colorClass: 'tg',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M9.9 15.6l-.4 5.2c.6 0 .8-.2 1.1-.5l2.7-2.6 5.6 4.1c1 .6 1.8.3 2-.9l3.6-16.8c.3-1.4-.5-2-1.5-1.6L1.9 10.6c-1.4.5-1.4 1.3-.2 1.7l5.4 1.7L19.6 6.1c.6-.4 1.1-.2.7.2L9.9 15.6z" />
      </svg>
    )
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com',
    colorClass: 'fb',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M22 12a10 10 0 1 0-11.6 9.9v-7h-2.5V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z" />
      </svg>
    )
  }
]

export default function Footer() {
  const { categories, user } = useAuth()
  const { triggerLoading } = useLoading()

  const handleSocialClick = (social) => {
    triggerLoading({
      title: `Opening ${social.name}`,
      subtitle: `Connecting to Spider Gaming 2.0 on ${social.name}...`,
      onComplete: () => {
        window.open(social.href, '_blank', 'noopener,noreferrer')
      }
    })
  }

  return (
    <footer className="footer-sg">
      <div className="container py-5">
        <div className="sg-footer-grid">
          <div className="sg-footer-brand">
            <div className="d-flex align-items-center gap-2 mb-3">
              <Logo size={34} />
              <span className="sg-footer-title">SPIDER GAMING <span>2.0</span></span>
            </div>
            <p className="sg-footer-desc">
              Your premium destination for Bus Simulator Indonesia &amp; Euro Truck Simulator 2 mods.
              Verified builds, galleries, and instant downloads for players worldwide.
            </p>
            <div className="sg-footer-status">
              <span className="sg-hero-dot" />
              <span>All Mod Hubs Online</span>
            </div>
          </div>

          <div className="sg-footer-col">
            <h6>Quick Links</h6>
            <ul>
              <li>
                <LoadingLink to="/" loadingTitle="Home" loadingSubtitle="Loading Spider Gaming 2.0 home...">
                  Home Dashboard
                </LoadingLink>
              </li>
              {!user && (
                <>
                  <li>
                    <LoadingLink to="/login" loadingTitle="Player Login" loadingSubtitle="Opening player login...">
                      Player Login
                    </LoadingLink>
                  </li>
                  <li>
                    <LoadingLink to="/signup" loadingTitle="Sign Up" loadingSubtitle="Preparing player registration...">
                      Create Free Account
                    </LoadingLink>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div className="sg-footer-col">
            <h6>Mod Categories</h6>
            <ul>
              {categories.slice(0, 4).map(c => (
                <li key={c.id}>
                  <LoadingLink
                    to={`/browse/${encodeURIComponent(c.name)}`}
                    loadingTitle={c.name}
                    loadingSubtitle={`Opening ${c.name} collection...`}
                  >
                    {c.name}
                  </LoadingLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="sg-footer-col">
            <h6>Follow Spider Gaming</h6>
            <p className="sg-footer-social-note">
              Join our community for new mod drops, liveries, and gameplay trailers.
            </p>
            <div className="sg-social-row">
              {SOCIAL_LINKS.map(s => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => handleSocialClick(s)}
                  className={`sg-social-btn ${s.colorClass}`}
                  title={s.name}
                  aria-label={s.name}
                >
                  {s.icon}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="sg-footer-bottom">
          <span>© {new Date().getFullYear()} Spider Gaming 2.0. All rights reserved.</span>
          <span>Crafted for BUSSID &amp; ETS 2 Communities</span>
        </div>
      </div>
    </footer>
  )
}
