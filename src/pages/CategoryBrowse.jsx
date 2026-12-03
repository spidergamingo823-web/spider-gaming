import React, { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import ModCard from '../components/ModCard.jsx'
import ModModal from '../components/ModModal.jsx'
import LoadingLink from '../components/LoadingLink.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function CategoryBrowse() {
  const { category } = useParams()
  const decoded = decodeURIComponent(category)
  const { mods } = useAuth()
  const [versionFilter, setVersionFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  const modsInCategory = useMemo(
    () => mods.filter(m => m.category === decoded),
    [mods, decoded]
  )
  const versions = useMemo(
    () => Array.from(new Set(modsInCategory.map(m => m.version))).sort(),
    [modsInCategory]
  )
  const visibleMods = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = modsInCategory.filter(m => {
      const versionOk = versionFilter === 'all' || m.version === versionFilter
      const searchOk = !q || m.name.toLowerCase().includes(q) || (m.desc || '').toLowerCase().includes(q)
      return versionOk && searchOk
    })
    return [...list].reverse()
  }, [modsInCategory, versionFilter, search])

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <div className="container py-4 flex-grow-1">
        <LoadingLink
          to="/"
          loadingTitle="Returning Home"
          loadingSubtitle="Loading Spider Gaming 2.0 showcase..."
          className="btn-sg-ghost mb-3 d-inline-block text-decoration-none"
        >
          ← Back to Home
        </LoadingLink>

        <div className="d-flex align-items-end justify-content-between flex-wrap gap-3 mb-4">
          <div>
            <h3 className="mb-1 fw-bold">{decoded}</h3>
            <div style={{ fontSize: '.82rem', color: 'var(--muted)' }}>
              {visibleMods.length} mod{visibleMods.length === 1 ? '' : 's'} available
            </div>
          </div>

          <div className="d-flex gap-2 flex-wrap align-items-end">
            <div>
              <label className="sg-label mb-1">Search mods</label>
              <input
                className="form-control-sg"
                style={{ minWidth: 210 }}
                placeholder="Search by title..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            {versions.length > 0 && (
              <div>
                <label className="sg-label mb-1">Filter by version</label>
                <select className="form-control-sg" value={versionFilter} onChange={e => setVersionFilter(e.target.value)}>
                  <option value="all">All versions</option>
                  {versions.map(v => <option key={v} value={v}>v{v}</option>)}
                </select>
              </div>
            )}
          </div>
        </div>

        {visibleMods.length === 0 ? (
          <div className="empty-sg">No mods found for this selection.</div>
        ) : (
          <div className="grid-sg">
            {visibleMods.map(m => (
              <ModCard key={m.id} mod={m} onClick={() => setSelected(m)} />
            ))}
          </div>
        )}
      </div>
      <Footer />
      {selected && <ModModal mod={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
