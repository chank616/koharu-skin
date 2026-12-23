import React from 'react'
import { act, fireEvent } from '@testing-library/react'
import { pluginReactDOM as dom } from '@/scripts/pluginReactDOM'

test('legacy plugins can mount, update and unmount a stateful component', () => {
  function Counter({ label }: { label: string }) {
    const [count, setCount] = React.useState(0)
    return (
      <button onClick={() => setCount(count + 1)}>
        {label}
        {count}
      </button>
    )
  }

  const container = document.createElement('div')
  const mounted = vi.fn()
  act(() => dom.render(<Counter label="A" />, container, mounted))
  expect(mounted).toHaveBeenCalledTimes(1)
  fireEvent.click(container.querySelector('button')!)
  expect(container).toHaveTextContent('A1')
  act(() => dom.render(<Counter label="B" />, container))
  expect(container).toHaveTextContent('B1')
  act(() => {
    expect(dom.unmountComponentAtNode(container)).toBe(true)
  })
  expect(container).toBeEmptyDOMElement()
  expect(dom.unmountComponentAtNode(container)).toBe(false)
})
