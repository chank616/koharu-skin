import * as fetch from '@/scripts/net'
import pacman from '@/scripts/cli/PacmanCommand'
import { Stdio } from './stdio'

vi.mock('@/scripts/net')

test('no arguments', async () => {
  const stdio = new Stdio()
  await pacman(stdio, [])
  expect(stdio.getStdout()).toContain('help')
  expect(fetch.post).not.toHaveBeenCalled()
})

describe('install plugin', () => {
  it('succeeded', async () => {
    fetch.post.mockResolvedValue({ code: 0, message: 'ok' })
    const stdio = new Stdio()

    await pacman(stdio, ['-S', 'test'])
    expect(fetch.post).toHaveBeenCalledWith('/admin/plugins/market/download', {
      name: 'test',
    })
    expect(stdio.getStdout()).toContain('ok')
  })

  it('failed with reasons', async () => {
    fetch.post.mockResolvedValue({
      code: 1,
      message: 'failed',
      data: { reason: ['unresolved'] },
    })
    const stdio = new Stdio()

    await pacman(stdio, ['-S', 'test'])
    expect(fetch.post).toHaveBeenCalledWith('/admin/plugins/market/download', {
      name: 'test',
    })
    expect(stdio.getStdout()).toContain('failed')
    expect(stdio.getStdout()).toContain('- unresolved')
  })
})

describe('remove plugin', () => {
  beforeAll(() => vi.useRealTimers())

  it('cancelled', async () => {
    const stdio = new Stdio()

    setTimeout(() => process.stdin.emit('keypress', 'n', 'n'), 0)
    await pacman(stdio, ['-R', 'test'])
    expect(fetch.post).not.toHaveBeenCalled()
  })

  it('succeeded', async () => {
    fetch.post.mockResolvedValue({ code: 0, message: 'ok' })
    const stdio = new Stdio()

    setTimeout(() => process.stdin.emit('keypress', 'y', 'y'), 0)
    await pacman(stdio, ['-R', 'test'])
    expect(fetch.post).toHaveBeenCalledWith('/admin/plugins/manage', {
      action: 'delete',
      name: 'test',
    })
    expect(stdio.getStdout()).toContain('ok')
  })
})
