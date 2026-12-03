import React, { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)

// These two categories always exist for every visitor and for the admin,
// in addition to any custom categories added later.
const DEFAULT_CATEGORIES = [
  'Bus Simulator Indonesia Mods',
  'ETS 2 (Euro Truck Simulator 2)'
]

// Admin credentials -- not displayed anywhere in the UI.
const ADMIN_USERNAME = 'sg_admin_2026'
const ADMIN_PASSWORD = 'K9#mLp$Vr2Tx!8Qw'

function useLocalState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch {}
  }, [key, value])
  return [value, setValue]
}

export function AuthProvider({ children }) {
  const [user, setUser] = useLocalState('sg_current_user', null)
  const [users, setUsers] = useLocalState('sg_users', [])
  const [mods, setMods] = useLocalState('sg_mods', [])
  const [categories, setCategories] = useLocalState('sg_categories', [])
  const [favoritesMap, setFavoritesMap] = useLocalState('sg_favorites', {})

  // One-time migration: make sure the two required categories always exist,
  // without removing anything the admin already added.
  useEffect(() => {
    const existingNames = categories.map(c => c.name)
    const missing = DEFAULT_CATEGORIES.filter(name => !existingNames.includes(name))
    if (missing.length > 0) {
      setCategories([
        ...categories,
        ...missing.map((name, i) => ({ id: Date.now() + i, name }))
      ])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Player registration
  const signup = (input, maybePassword) => {
    const payload = typeof input === 'object'
      ? input
      : { username: input, password: maybePassword, email: '' }

    const username = (payload.username || '').trim()
    const email = (payload.email || '').trim().toLowerCase()
    const password = payload.password || ''

    if (username.length < 3 || username.length > 20) {
      return { ok: false, error: 'Username must be between 3 and 20 characters.' }
    }
    if (!/^[a-zA-Z0-9_.-]+$/.test(username)) {
      return { ok: false, error: 'Username can only contain letters, numbers, underscores, dots, or hyphens.' }
    }
    if (username.toLowerCase() === ADMIN_USERNAME.toLowerCase()) {
      return { ok: false, error: 'This username is reserved.' }
    }
    if (!email) {
      return { ok: false, error: 'Email address is required.' }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: 'Please enter a valid email address.' }
    }
    if (password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' }
    }
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      return { ok: false, error: 'Password must contain at least one letter and one number.' }
    }
    if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
      return { ok: false, error: 'That username is already registered.' }
    }
    if (users.some(u => u.email && u.email.toLowerCase() === email)) {
      return { ok: false, error: 'An account with this email already exists.' }
    }

    const newUser = {
      id: Date.now(),
      username,
      email,
      password,
      role: 'user',
      joinedAt: new Date().toISOString()
    }
    setUsers([...users, newUser])
    setUser({
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      role: 'user',
      joinedAt: newUser.joinedAt
    })
    return { ok: true }
  }

  // Player login (username or email)
  const login = (input, maybePassword) => {
    const payload = typeof input === 'object'
      ? input
      : { identifier: input, password: maybePassword }

    const identifier = (payload.identifier || '').trim()
    const password = payload.password || ''

    if (!identifier || !password) {
      return { ok: false, error: 'Please enter your username/email and password.' }
    }
    if (identifier.toLowerCase() === ADMIN_USERNAME.toLowerCase()) {
      return { ok: false, error: 'Please use the Admin Portal to sign in as administrator.' }
    }

    const foundByIdentifier = users.find(
      u =>
        u.username.toLowerCase() === identifier.toLowerCase() ||
        (u.email && u.email.toLowerCase() === identifier.toLowerCase())
    )

    if (!foundByIdentifier) {
      return { ok: false, error: 'Account not found. Please sign up first to create a player account.' }
    }

    if (foundByIdentifier.password !== password) {
      return { ok: false, error: 'Incorrect password. Please try again.' }
    }

    const found = foundByIdentifier

    setUser({
      id: found.id,
      username: found.username,
      email: found.email || '',
      role: 'user',
      joinedAt: found.joinedAt
    })
    return { ok: true }
  }

  // Admin has its own fixed, separate login
  const adminLogin = (username, password) => {
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      setUser({ username: ADMIN_USERNAME, role: 'admin' })
      return { ok: true }
    }
    return { ok: false, error: 'Invalid admin credentials' }
  }

  const logout = () => setUser(null)

  const addMod = (mod) => setMods([...mods, { downloads: 0, ...mod }])
  const deleteMod = (id) => setMods(mods.filter(m => m.id !== id))
  const updateMod = (id, updates) => setMods(mods.map(m => m.id === id ? { ...m, ...updates } : m))
  const incrementDownload = (id) => {
    setMods(mods.map(m => m.id === id ? { ...m, downloads: (m.downloads || 0) + 1 } : m))
  }

  const userKey = user?.username || null
  const favorites = userKey ? (favoritesMap[userKey] || []) : []
  const isFavorite = (modId) => favorites.includes(modId)
  const toggleFavorite = (modId) => {
    if (!userKey) return false
    const current = favoritesMap[userKey] || []
    const next = current.includes(modId)
      ? current.filter(id => id !== modId)
      : [...current, modId]
    setFavoritesMap({ ...favoritesMap, [userKey]: next })
    return true
  }

  const addCategory = (name) => {
    if (!name || !name.trim()) return { ok: false, error: 'Category name required' }
    if (categories.find(c => c.name.toLowerCase() === name.trim().toLowerCase())) {
      return { ok: false, error: 'Category already exists' }
    }
    setCategories([...categories, { id: Date.now(), name: name.trim() }])
    return { ok: true }
  }
  const deleteCategory = (id) => setCategories(categories.filter(c => c.id !== id))

  return (
    <AuthContext.Provider value={{
      user,
      usersCount: users.length,
      signup,
      login,
      adminLogin,
      logout,
      mods,
      addMod,
      deleteMod,
      updateMod,
      incrementDownload,
      favorites,
      isFavorite,
      toggleFavorite,
      categories,
      addCategory,
      deleteCategory
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
