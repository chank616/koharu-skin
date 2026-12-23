// Shared modal and toast code uses the client root API. In the plugin bundle
// these roots must use the same renderer as the plugin's React elements.
import ReactDOM from 'react-dom'

export function createRoot(container) {
  return {
    render(element) {
      ReactDOM.render(element, container)
    },
    unmount() {
      ReactDOM.unmountComponentAtNode(container)
    },
  }
}

export function hydrateRoot(container, element) {
  ReactDOM.hydrate(element, container)
  return createRoot(container)
}
