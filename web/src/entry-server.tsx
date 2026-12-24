import React from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App.js'
import { PRERENDER_ROUTES, renderRouteHeadHtml } from './lib/seo.js'

export { PRERENDER_ROUTES }

export function renderRoute(pathname: string): { html: string; head: string } {
  const html = renderToString(<App initialPath={pathname} />)
  const head = renderRouteHeadHtml(pathname)
  return { html, head }
}
