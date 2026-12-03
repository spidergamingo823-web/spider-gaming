import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import AdminLogin from './pages/AdminLogin.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import Home from './pages/Home.jsx'
import CategoryBrowse from './pages/CategoryBrowse.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'

function RequireAdmin({ children }) {
  const { user } = useAuth()
  if (!user || user.role !== 'admin') return <Navigate to="/admin-login" replace />
  return children
}

function RedirectIfAdmin({ children }) {
  const { user } = useAuth()
  if (user && user.role === 'admin') return <Navigate to="/admin" replace />
  return children
}

function RedirectIfLoggedIn({ children }) {
  const { user } = useAuth()
  if (user?.role === 'admin') return <Navigate to="/admin" replace />
  if (user?.role === 'user') return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<RedirectIfLoggedIn><Login /></RedirectIfLoggedIn>} />
      <Route path="/signup" element={<RedirectIfLoggedIn><Signup /></RedirectIfLoggedIn>} />
      <Route path="/admin-login" element={<RedirectIfAdmin><AdminLogin /></RedirectIfAdmin>} />
      <Route path="/admin" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />
      <Route path="/browse/:category" element={<CategoryBrowse />} />
      <Route path="/" element={<Home />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
