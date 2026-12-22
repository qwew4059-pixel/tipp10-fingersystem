import { useEffect, useState } from 'react'

export const ROUTES = [
  '/',
  '/lernen',
  '/trainer',
  '/methode',
  '/themes',
  '/statistik',
  '/ueber',
  '/zahlen',
  '/prinzipien',
] as const

export type RoutePath = (typeof ROUTES)[number]

type RouteLocation = {
  path: RoutePath
  hash: string
}

const NAVIGATE_EVENT = 'tipp10:navigate'

function isRoutePath(path: string): path is RoutePath {
  return (ROUTES as readonly string[]).includes(path)
}

/** Normalize a URL pathname and hash to a known route. */
function parseLocation(
  source: { pathname: string; hash: string } = window.location,
): RouteLocation {
  const normalized = source.pathname.replace(/\/+$/, '') || '/'
  const path = isRoutePath(normalized) ? normalized : '/'
  const hash = source.hash.startsWith('#') ? source.hash.slice(1) : source.hash
  return { path, hash }
}

/** Route an internal link on the client. */
export function navigate(href: string): void {
  const url = new URL(href, window.location.origin)
  if (url.origin !== window.location.origin) {
    window.location.assign(url.href)
    return
  }
  const target = parseLocation(url)
  const nextUrl = target.path + (target.hash ? `#${target.hash}` : '')
  const currentUrl = window.location.pathname + window.location.hash
  if (currentUrl !== nextUrl) {
    window.history.pushState(null, '', nextUrl)
  }
  window.dispatchEvent(new CustomEvent<RouteLocation>(NAVIGATE_EVENT, { detail: target }))
}

/** Route path and hash of the current page, kept in sync with history. */
export function useRoute(): RouteLocation {
  const [location, setLocation] = useState<RouteLocation>(() => parseLocation())

  useEffect(() => {
    const update = () => setLocation(parseLocation())
    window.addEventListener('popstate', update)
    window.addEventListener(NAVIGATE_EVENT, update)
    return () => {
      window.removeEventListener('popstate', update)
      window.removeEventListener(NAVIGATE_EVENT, update)
    }
  }, [])

  return location
}
