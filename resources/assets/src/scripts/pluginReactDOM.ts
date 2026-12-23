import * as ReactDOM from 'react-dom'
import { createRoot, hydrateRoot, type Root } from 'react-dom/client'
import type { ReactNode } from 'react'

// Legacy plugins mount their own components through window.ReactDOM.
const roots = new WeakMap<Element, Root>()

function render(element: ReactNode, container: Element, callback?: () => void) {
  let root = roots.get(container)
  if (!root) {
    root = createRoot(container)
    roots.set(container, root)
  }
  ReactDOM.flushSync(() => root.render(element))
  callback?.()
}

function unmountComponentAtNode(container: Element) {
  const root = roots.get(container)
  if (!root) return false
  roots.delete(container)
  root.unmount()
  return true
}

export const pluginReactDOM = {
  ...ReactDOM,
  createRoot,
  hydrateRoot,
  render,
  unmountComponentAtNode,
}
