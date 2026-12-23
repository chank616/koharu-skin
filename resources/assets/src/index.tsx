import * as React from 'react'
import { pluginReactDOM } from './scripts/pluginReactDOM'
import { createRoot } from 'react-dom/client'
import $ from 'jquery'
import './scripts/bootstrap'
import routes from './scripts/routes'

Object.assign(window, { React, ReactDOM: pluginReactDOM, $ })

if (blessing.route.startsWith('admin')) {
  const entry = document.querySelector<HTMLAnchorElement>('#launch-cli')
  entry?.addEventListener('click', async () => {
    const { launch } = await import('./scripts/cli')
    launch()
  })
}

const route = routes.find((route) =>
  new RegExp(`^${route.path}$`, 'i').test(blessing.route),
)
if (route) {
  if (route.module) {
    Promise.all(route.module.map((m) => m()))
  }
  if (route.react) {
    const Component = React.lazy(
      route.react as () => Promise<{ default: React.ComponentType }>,
    )
    const Root = () => (
      <React.StrictMode>
        <React.Suspense fallback={route.frame?.() ?? ''}>
          <Component />
        </React.Suspense>
      </React.StrictMode>
    )
    const { el } = route
    const container = typeof el === 'string' ? document.querySelector(el) : el
    if (container) createRoot(container).render(<Root />)
  }
}
