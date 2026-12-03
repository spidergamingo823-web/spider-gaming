import React from 'react'
import { useLocation } from 'react-router-dom'
import { fmtDate } from '../utils/helpers'
import { useAuth } from '../context/AuthContext.jsx'
import { useLoading } from '../context/LoadingContext.jsx'

export default function ModCard({ mod, onClick }) {
  const { user, isFavorite, toggleFavorite } = useAuth()
  const { triggerLoading, navigateWithLoading } = useLoading()
  const location = useLocation()
  const fav = isFavorite(mod.id)

  const handleCardClick = () => {
    triggerLoading({
      title: mod.name,
      subtitle: 'Loading high-res preview & mod details...',
      onComplete: () => onClick?.()
    })
  }

  const handleFavClick = (e) => {
    e.stopPropagation()
    if (!user) {
      navigateWithLoading('/login', {
        title: 'Player Sign-In Required',
        subtitle: 'Opening player login to save favorites...',
        state: { from: location.pathname, reason: 'download', modName: mod.name }
      })
      return
    }
    triggerLoading({
      title: fav ? 'Removing Favorite' : 'Saving Favorite',
      subtitle: `Updating your saved list for ${mod.name}...`,
      onComplete: () => toggleFavorite(mod.id)
    })
  }

  return (
    <div className="mcard" onClick={handleCardClick} role="button" tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleCardClick() }}
    >
      <div className="mcard-media">
        <img src={mod.thumb} alt={mod.name} />
        <button
          type="button"
          className={`sg-fav-btn ${fav ? 'active' : ''}`}
          onClick={handleFavClick}
          title={fav ? 'Remove from favorites' : 'Save to favorites'}
          aria-label={fav ? 'Remove from favorites' : 'Save to favorites'}
        >
          {fav ? '★' : '☆'}
        </button>
      </div>
      <div className="body">
        <h3 className="h6 mb-2">{mod.name}</h3>
        <div className="d-flex flex-wrap gap-1 align-items-center">
          <span className="badge-sg">v{mod.version}</span>
          {mod.category && (
            <span className="badge-sg-muted">{mod.category}</span>
          )}
        </div>
        <div className="meta d-flex justify-content-between align-items-center">
          <span>{fmtDate(mod.uploadedAt)}</span>
          <span>↓ {mod.downloads || 0}</span>
        </div>
      </div>
    </div>
  )
}
