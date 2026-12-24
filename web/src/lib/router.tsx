import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

export function normalizePath(rawPath: string): string {
  const withoutQuery = rawPath.split(/[?#]/)[0] || '/'
  const cleaned = withoutQuery.replace(/\.html$/, '').replace(/\/+$/, '') || '/'
  return cleaned
}

interface RouterContextValue {
  pathname: string
  navigate: (to: string) => void
}

const RouterContext = createContext<RouterContextValue>({
  pathname: '/',
  navigate: () => {},
})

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

  const navigate = useCallback((to: string) => {
    if (typeof window === 'undefined') return
    const targetUrl = new URL(to, window.location.origin)
    if (targetUrl.origin !== window.location.origin) {
      window.location.href = targetUrl.href
      return
    }
    const nextPath = normalizePath(targetUrl.pathname)
    const nextHref = `${nextPath}${targetUrl.search}${targetUrl.hash}`
    window.history.pushState(null, '', nextHref)
    setPathname(nextPath)
    if (targetUrl.hash) {
      requestAnimationFrame(() => {
        const el = document.getElementById(targetUrl.hash.slice(1))
        if (el) el.scrollIntoView()
      })
    } else {
      window.scrollTo(0, 0)
    }
  }, [])

  return (
    <RouterContext.Provider value={{ pathname, navigate }}>
      {children}
    </RouterContext.Provider>
  )
}

export function usePathname(): string {
  return useContext(RouterContext).pathname
}

export function useNavigate(): (to: string) => void {
  return useContext(RouterContext).navigate
}
