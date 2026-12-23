import React from 'react'
import { render } from '@testing-library/react'
import useEmitMounted from '@/scripts/hooks/useEmitMounted'
import { on } from '@/scripts/event'

test('plugins see one mounted event per page even under StrictMode', () => {
  function Page() {
    useEmitMounted()
    return null
  }

  const listener = vi.fn()
  const off = on('mounted', listener)
  try {
    const page = render(
      <React.StrictMode>
        <Page />
      </React.StrictMode>,
    )
    expect(listener).toHaveBeenCalledTimes(1)
    page.unmount()
    render(<Page />)
    expect(listener).toHaveBeenCalledTimes(2)
  } finally {
    off()
  }
})
