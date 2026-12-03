import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useLoading } from '../context/LoadingContext.jsx'
import { fileToBase64, fmtDate } from '../utils/helpers'

function UploadForm({ addMod, categories, presetCategory, notify }) {
  const { triggerLoading } = useLoading()
  const [f, setF] = useState({ name: '', version: '', desc: '', source: '', yt: '', category: presetCategory || categories[0]?.name || '' })
  const [thumb, setThumb] = useState(null)
  const [images, setImages] = useState([])

  useEffect(() => {
    if (presetCategory && categories.find(c => c.name === presetCategory)) {
      setF(prev => ({ ...prev, category: presetCategory }))
    } else if (categories.length > 0 && !categories.find(c => c.name === f.category)) {
      setF(prev => ({ ...prev, category: categories[0].name }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories, presetCategory])

  const handleThumb = async (e) => {
    if (e.target.files[0]) setThumb(await fileToBase64(e.target.files[0]))
  }

  const addImages = async (e) => {
    const files = Array.from(e.target.files)
    const b64s = await Promise.all(files.map(fileToBase64))
    setImages([...images, ...b64s])
  }

  const removeImage = (i) => {
    triggerLoading({
      title: 'Removing Image',
      subtitle: 'Updating gallery attachments...',
      onComplete: () => setImages(images.filter((_, j) => j !== i))
    })
  }

  const submit = (e) => {
    e.preventDefault()
    if (!f.name || !f.version || !thumb) {
      notify('error', 'Mod Name, Version and Thumbnail are required.')
      return
    }
    if (categories.length === 0) {
      notify('error', 'Please add a category first in the Categories tab.')
      return
    }
    if (!f.category) {
      notify('error', 'Please select a category.')
      return
    }

    const payload = { ...f, thumb, images, id: Date.now(), uploadedAt: new Date().toISOString() }
    triggerLoading({
      title: 'Uploading Mod Package',
      subtitle: `Publishing ${f.name} v${f.version} to ${f.category}...`,
      onComplete: () => {
        addMod(payload)
        setF({ name: '', version: '', desc: '', source: '', yt: '', category: categories[0]?.name || '' })
        setThumb(null)
        setImages([])
        notify('success', `${payload.name} v${payload.version} published successfully!`)
      }
    })
  }

  return (
    <div className="card-sg mb-4">
      <h4 className="mb-3 fw-bold">Upload New Mod</h4>
      <form onSubmit={submit}>
        <div className="row">
          <div className="col-md-6">
            <label className="sg-label">Mod Name *</label>
            <input className="form-control-sg" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="sg-label">Mod Version *</label>
            <input className="form-control-sg" value={f.version} onChange={e => setF({ ...f, version: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="sg-label">Category *</label>
            {categories.length === 0 ? (
              <div style={{ fontSize: '.8rem', color: 'var(--muted)' }}>
                No categories yet — add one in the <strong>Categories</strong> tab first.
              </div>
            ) : (
              <select className="form-control-sg" value={f.category} onChange={e => setF({ ...f, category: e.target.value })}>
                {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
            )}
          </div>
          <div className="col-12">
            <label className="sg-label">Description</label>
            <textarea className="form-control-sg" rows="3" value={f.desc} onChange={e => setF({ ...f, desc: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="sg-label">Source Type (link to original mod)</label>
            <input className="form-control-sg" placeholder="https://..." value={f.source} onChange={e => setF({ ...f, source: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="sg-label">YouTube Preview URL</label>
            <input className="form-control-sg" placeholder="https://youtube.com/watch?v=..." value={f.yt} onChange={e => setF({ ...f, yt: e.target.value })} />
          </div>
          <div className="col-12">
            <label className="sg-label">Thumbnail Image * (main image shown to users)</label>
            <input type="file" accept="image/*" className="form-control-sg" onChange={handleThumb} />
            {thumb && <div className="imgrow"><div className="imgchip"><img src={thumb} alt="Thumbnail" /></div></div>}
          </div>
          <div className="col-12">
            <label className="sg-label">Additional Images</label>
            <input type="file" accept="image/*" multiple className="form-control-sg" onChange={addImages} />
            <div className="imgrow">
              {images.map((img, i) => (
                <div className="imgchip" key={i}>
                  <img src={img} alt={`Extra ${i + 1}`} />
                  <div className="rm" onClick={() => removeImage(i)}>×</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <button type="submit" className="btn-sg-main mt-4">⬆ Upload Mod</button>
      </form>
    </div>
  )
}

function EditModModal({ mod, categories, onSave, onClose, notify }) {
  const { triggerLoading } = useLoading()
  const [f, setF] = useState({
    name: mod.name, version: mod.version, desc: mod.desc || '',
    source: mod.source || '', yt: mod.yt || '', category: mod.category || categories[0]?.name || ''
  })
  const [thumb, setThumb] = useState(mod.thumb)
  const [images, setImages] = useState(mod.images || [])

  const handleThumb = async (e) => {
    if (e.target.files[0]) setThumb(await fileToBase64(e.target.files[0]))
  }
  const addImages = async (e) => {
    const files = Array.from(e.target.files)
    const b64s = await Promise.all(files.map(fileToBase64))
    setImages([...images, ...b64s])
  }
  const removeImage = (i) => {
    triggerLoading({
      title: 'Removing Image',
      subtitle: 'Updating mod gallery...',
      onComplete: () => setImages(images.filter((_, j) => j !== i))
    })
  }

  const save = (e) => {
    e.preventDefault()
    if (!f.name || !f.version || !thumb) {
      notify('error', 'Mod Name, Version and Thumbnail are required.')
      return
    }
    triggerLoading({
      title: 'Saving Changes',
      subtitle: `Updating ${f.name} v${f.version}...`,
      onComplete: () => onSave({ ...f, thumb, images })
    })
  }

  const handleCancel = () => {
    triggerLoading({
      title: 'Closing Editor',
      subtitle: 'Returning to mod list...',
      onComplete: () => onClose()
    })
  }

  return (
    <div className="modal d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,.78)', backdropFilter: 'blur(6px)' }} onClick={(e) => e.target === e.currentTarget && handleCancel()}>
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content modal-content-sg p-4">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h4 className="mb-0 fw-bold">Edit Mod</h4>
            <button type="button" className="btn-close btn-close-white" onClick={handleCancel}></button>
          </div>
          <form onSubmit={save}>
            <div className="row">
              <div className="col-md-6">
                <label className="sg-label">Mod Name *</label>
                <input className="form-control-sg" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="sg-label">Mod Version *</label>
                <input className="form-control-sg" value={f.version} onChange={e => setF({ ...f, version: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="sg-label">Category *</label>
                <select className="form-control-sg" value={f.category} onChange={e => setF({ ...f, category: e.target.value })}>
                  {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div className="col-12">
                <label className="sg-label">Description</label>
                <textarea className="form-control-sg" rows="3" value={f.desc} onChange={e => setF({ ...f, desc: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="sg-label">Source Type (link to original mod)</label>
                <input className="form-control-sg" value={f.source} onChange={e => setF({ ...f, source: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="sg-label">YouTube Preview URL</label>
                <input className="form-control-sg" value={f.yt} onChange={e => setF({ ...f, yt: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="sg-label">Thumbnail Image *</label>
                <input type="file" accept="image/*" className="form-control-sg" onChange={handleThumb} />
                {thumb && <div className="imgrow"><div className="imgchip"><img src={thumb} alt="Thumbnail" /></div></div>}
              </div>
              <div className="col-12">
                <label className="sg-label">Additional Images</label>
                <input type="file" accept="image/*" multiple className="form-control-sg" onChange={addImages} />
                <div className="imgrow">
                  {images.map((img, i) => (
                    <div className="imgchip" key={i}>
                      <img src={img} alt={`Extra ${i + 1}`} />
                      <div className="rm" onClick={() => removeImage(i)}>×</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="d-flex gap-2 mt-4">
              <button type="submit" className="btn-sg-main">Save Changes</button>
              <button type="button" className="btn-sg-ghost" onClick={handleCancel}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

function ManageList({ mods, deleteMod, categories, updateMod, notify }) {
  const { triggerLoading } = useLoading()
  const [editing, setEditing] = useState(null)

  const openEditor = (m) => {
    triggerLoading({
      title: 'Loading Mod Editor',
      subtitle: `Opening details for ${m.name}...`,
      onComplete: () => setEditing(m)
    })
  }

  const handleDelete = (m) => {
    triggerLoading({
      title: 'Deleting Mod',
      subtitle: `Removing ${m.name} from repository...`,
      onComplete: () => {
        deleteMod(m.id)
        notify('success', `${m.name} deleted.`)
      }
    })
  }

  return (
    <div className="card-sg">
      <h4 className="mb-3 fw-bold">Manage Mods ({mods.length})</h4>
      {mods.length === 0 ? (
        <div className="empty-sg">No mods uploaded yet.</div>
      ) : (
        <div className="table-responsive">
          <table className="table-sg">
            <thead>
              <tr><th>Thumb</th><th>Name</th><th>Category</th><th>Version</th><th>Uploaded</th><th></th></tr>
            </thead>
            <tbody>
              {mods.map(m => (
                <tr key={m.id}>
                  <td><img src={m.thumb} alt={m.name} /></td>
                  <td>{m.name}</td>
                  <td><span className="badge-sg">{m.category || '—'}</span></td>
                  <td>v{m.version}</td>
                  <td>{fmtDate(m.uploadedAt)}</td>
                  <td className="d-flex gap-2">
                    <button type="button" className="btn-sg-ghost" onClick={() => openEditor(m)}>Edit</button>
                    <button type="button" className="btn-sg-danger" onClick={() => handleDelete(m)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && (
        <EditModModal
          mod={editing}
          categories={categories}
          notify={notify}
          onClose={() => setEditing(null)}
          onSave={(updates) => {
            updateMod(editing.id, updates)
            setEditing(null)
            notify('success', `${updates.name} updated successfully!`)
          }}
        />
      )}
    </div>
  )
}

function CategoryManager({ categories, addCategory, deleteCategory, mods, notify }) {
  const { triggerLoading } = useLoading()
  const [name, setName] = useState('')
  const [err, setErr] = useState('')

  const submit = (e) => {
    e.preventDefault()
    setErr('')
    triggerLoading({
      title: 'Adding Category',
      subtitle: `Creating ${name.trim() || 'new'} category...`,
      onComplete: () => {
        const res = addCategory(name)
        if (!res.ok) { setErr(res.error); return }
        setName('')
        notify('success', 'Category added!')
      }
    })
  }

  const handleDelete = (c) => {
    triggerLoading({
      title: 'Deleting Category',
      subtitle: `Removing ${c.name}...`,
      onComplete: () => {
        deleteCategory(c.id)
        notify('success', `Category "${c.name}" deleted.`)
      }
    })
  }

  const countFor = (catName) => mods.filter(m => m.category === catName).length

  return (
    <div className="card-sg">
      <h4 className="mb-3 fw-bold">Categories</h4>
      <form onSubmit={submit} className="d-flex gap-2 flex-wrap mb-4">
        <input
          className="form-control-sg"
          style={{ maxWidth: 260 }}
          placeholder="e.g. Maps, Cars, Buses..."
          value={name}
          onChange={e => setName(e.target.value)}
        />
        <button className="btn-sg-main" type="submit">+ Add Category</button>
      </form>
      {err && <div className="sg-auth-alert mb-3">{err}</div>}

      {categories.length === 0 ? (
        <div className="empty-sg">No categories yet. Add your first one above (e.g. Maps, Cars, Buses).</div>
      ) : (
        <div className="table-responsive">
          <table className="table-sg">
            <thead><tr><th>Category</th><th>Mods</th><th></th></tr></thead>
            <tbody>
              {categories.map(c => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{countFor(c.name)}</td>
                  <td>
                    <button type="button" className="btn-sg-danger" onClick={() => handleDelete(c)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default function AdminDashboard() {
  const { mods, addMod, deleteMod, updateMod, categories, addCategory, deleteCategory, usersCount } = useAuth()
  const { triggerLoading } = useLoading()
  const [searchParams] = useSearchParams()
  const presetCategory = searchParams.get('category') || ''
  const [tab, setTab] = useState(searchParams.get('tab') || 'upload')
  const [notice, setNotice] = useState(null)

  const notify = (type, message) => {
    setNotice({ type, message })
    setTimeout(() => setNotice(null), 4000)
  }

  const switchTab = (nextTab, label) => {
    if (nextTab === tab) return
    triggerLoading({
      title: `Loading ${label}`,
      subtitle: `Switching admin workspace to ${label.toLowerCase()}...`,
      onComplete: () => setTab(nextTab)
    })
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <div className="container py-4 flex-grow-1">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <h3 className="mb-1 fw-bold">Admin Control Center</h3>
            <div style={{ fontSize: '.82rem', color: 'var(--muted)' }}>
              {mods.length} mods · {categories.length} categories · {usersCount} registered player{usersCount === 1 ? '' : 's'}
            </div>
          </div>

          <div className="d-flex gap-2 flex-wrap">
            <button type="button" className={`tab ${tab === 'upload' ? 'active' : ''}`} onClick={() => switchTab('upload', 'Upload Mod')}>
              Upload
            </button>
            <button type="button" className={`tab ${tab === 'manage' ? 'active' : ''}`} onClick={() => switchTab('manage', 'Manage Mods')}>
              Manage
            </button>
            <button type="button" className={`tab ${tab === 'categories' ? 'active' : ''}`} onClick={() => switchTab('categories', 'Categories')}>
              Categories
            </button>
          </div>
        </div>

        {notice && (
          <div className={`sg-notice ${notice.type === 'error' ? 'error' : 'success'} mb-3`}>
            {notice.message}
          </div>
        )}

        {tab === 'upload' && <UploadForm addMod={addMod} categories={categories} presetCategory={presetCategory} notify={notify} />}
        {tab === 'manage' && <ManageList mods={mods} deleteMod={deleteMod} updateMod={updateMod} categories={categories} notify={notify} />}
        {tab === 'categories' && (
          <CategoryManager categories={categories} addCategory={addCategory} deleteCategory={deleteCategory} mods={mods} notify={notify} />
        )}
      </div>
    </div>
  )
}
