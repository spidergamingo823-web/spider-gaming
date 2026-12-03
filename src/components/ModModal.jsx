import React, { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { fmtDate, ytId } from '../utils/helpers'
import { useAuth } from '../context/AuthContext.jsx'
import { useLoading } from '../context/LoadingContext.jsx'

export default function ModModal({ mod, onClose }) {
  const { user, isFavorite, toggleFavorite, incrementDownload } = useAuth()
  const { triggerLoading, navigateWithLoading } = useLoading()
  const location = useLocation()
  const allImages = [mod.thumb, ...(mod.images || [])]
  const [active, setActive] = useState(mod.thumb)
  const yid = mod.yt ? ytId(mod.yt) : null
  const fav = isFavorite(mod.id)

  const handleClose = () => {
    triggerLoading({
      title: 'Closing Preview',
      subtitle: 'Returning to mod gallery...',
      onComplete: () => onClose()
    })
  }

  const handleThumbSelect = (img) => {
    if (img === active) return
    triggerLoading({
      title: 'Loading Screenshot',
      subtitle: 'Switching gallery view...',
      onComplete: () => setActive(img)
    })
  }

  const handleDownload = () => {
    if (!user) {
      navigateWithLoading('/login', {
        title: 'Authentication Required',
        subtitle: 'Opening player login to validate download access...',
        state: {
          from: location.pathname,
          reason: 'download',
          modName: mod.name
        }
      })
      return
    }

    triggerLoading({
      title: 'Preparing Download',
      subtitle: `Packaging ${mod.name} v${mod.version}...`,
      onComplete: () => {
        incrementDownload(mod.id)
        const a = document.createElement('a')
        a.href = mod.thumb
        a.download = `${mod.name}.png`
        document.body.appendChild(a)
        a.click()
        a.remove()
      }
    })
  }

  const handleVisitSource = () => {
    if (!user) {
      navigateWithLoading('/login', {
        title: 'Authentication Required',
        subtitle: 'Please sign in to access mod source links...',
        state: {
          from: location.pathname,
          reason: 'download',
          modName: mod.name
        }
      })
      return
    }
    triggerLoading({
      title: 'Opening External Source',
      subtitle: 'Preparing source destination...',
      onComplete: () => {
        window.open(mod.source, '_blank', 'noopener,noreferrer')
      }
    })
  }

  const handleToggleFav = () => {
    if (!user) {
      navigateWithLoading('/login', {
        title: 'Player Sign-In Required',
        subtitle: 'Opening player login to bookmark mods...',
        state: {
          from: location.pathname,
          reason: 'download',
          modName: mod.name
        }
      })
      return
    }
    triggerLoading({
      title: fav ? 'Removing Bookmark' : 'Bookmarking Mod',
      subtitle: `Updating saved collection for ${mod.name}...`,
      onComplete: () => toggleFavorite(mod.id)
    })
  }

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      style={{ background: 'rgba(0,0,0,.78)', backdropFilter: 'blur(6px)' }}
      onClick={(e) => e.target === e.currentTarget && handleClose()}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content modal-content-sg p-4">
          <div className="d-flex justify-content-between align-items-start gap-3">
            <div>
              <h4 className="mb-1 fw-bold">{mod.name}</h4>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <span className="badge-sg">v{mod.version}</span>
                {mod.category && <span className="badge-sg-muted">{mod.category}</span>}
                <span className="meta mt-0">Uploaded: {fmtDate(mod.uploadedAt)}</span>
              </div>
            </div>
            <button type="button" className="btn-close btn-close-white" onClick={handleClose} aria-label="Close" />
          </div>

          <img src={active} alt={mod.name} className="w-100 mt-3 rounded" style={{ maxHeight: 340, objectFit: 'cover' }} />

          {allImages.length > 1 && (
            <div className="thumbs mt-3">
              {allImages.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt={`Preview ${i + 1}`}
                  className={active === img ? 'sel' : ''}
                  onClick={() => handleThumbSelect(img)}
                />
              ))}
            </div>
          )}

          {yid && (
            <div className="yt-wrap mt-3">
              <iframe src={`https://www.youtube.com/embed/${yid}`} title={mod.name} allowFullScreen></iframe>
            </div>
          )}

          {mod.desc && <p className="mt-3" style={{ color: 'var(--muted)', lineHeight: 1.6 }}>{mod.desc}</p>}

          {!user && (
            <div className="sg-auth-info mt-2">
              Player login or signup is required to download this mod.
            </div>
          )}

          <div className="d-flex gap-2 flex-wrap mt-3">
            <button type="button" onClick={handleDownload} className="btn-sg-main">
              {user ? '⬇ Download Mod' : '🔒 Login to Download'}
            </button>
            <button type="button" onClick={handleToggleFav} className="btn-sg-ghost">
              {fav ? '★ Saved' : '☆ Save Favorite'}
            </button>
            {mod.source && (
              <button type="button" onClick={handleVisitSource} className="btn-sg-ghost">
                🔗 Visit Source
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
