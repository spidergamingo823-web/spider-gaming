import React from 'react'
import { Link } from 'react-router-dom'
import { useLoading } from '../context/LoadingContext.jsx'

export default function LoadingLink({
  to,
  loadingTitle,
  loadingSubtitle,
  replace = false,
  state,
  onClick,
  children,
  ...rest
}) {
  const { navigateWithLoading } = useLoading()

  const handleClick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (onClick) onClick(e)
    navigateWithLoading(to, {
      title: loadingTitle,
      subtitle: loadingSubtitle,
      replace,
      state
    })
  }

  return (
    <Link to={to} onClick={handleClick} {...rest}>
      {children}
    </Link>
  )
}
