import React, { createContext, useContext, useEffect, useState } from 'react'

export function normalizePath(rawPath: string): string {
  const withoutQuery = rawPath.split(/[?#]/)[0] || '/'
  const cleaned = withoutQuery.replace(/\.html$/, '').replace(/\/+$/, '') || '/'
  return cleaned
}

const PathnameContext = createContext<string>('/')

export function RouterProvider({
  initialPath,
  children,
}: {
  initialPath?: string
  children: React.ReactNode
}) {
  const [pathname, setPathname] = useState<string>(() =>
    normalizePath(
      initialPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/'),
    ),
  )

  useEffect(() => {
    if (typeof window === 'undefined') return
    const onPopState = () => {
      setPathname(normalizePath(window.location.pathname))
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  return (
    <PathnameContext.Provider value={pathname}>
      {children}
    </PathnameContext.Provider>
  )
}

export function usePathname(): string {
  return useContext(PathnameContext)
}
