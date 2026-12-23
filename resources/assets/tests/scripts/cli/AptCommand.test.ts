import * as fetch from '@/scripts/net'
import apt from '@/scripts/cli/AptCommand'
import { Stdio } from './stdio'

vi.mock('@/scripts/net')

describe('install plugin', () => {
  it('succeeded', async () => {
    fetch.post.mockResolvedValue({ code: 0, message: 'ok' })
    const stdio = new Stdio()

    await apt(stdio, ['install', 'test'])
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

    await apt(stdio, ['install', 'test'])
    expect(fetch.post).toHaveBeenCalledWith('/admin/plugins/market/download', {
      name: 'test',
    })
    expect(stdio.getStdout()).toContain('failed')
    expect(stdio.getStdout()).toContain('- unresolved')
  })

  it('use `upgrade` command', async () => {
    fetch.post.mockResolvedValue({ code: 0, message: 'ok' })
    const stdio = new Stdio()

    await apt(stdio, ['upgrade', 'test'])
    expect(fetch.post).toHaveBeenCalledWith('/admin/plugins/market/download', {
      name: 'test',
    })
    expect(stdio.getStdout()).toContain('ok')
  })
})

describe('remove plugin', () => {
  beforeAll(() => vi.useRealTimers())

  it('cancelled', async () => {
    const stdio = new Stdio()

    setTimeout(() => process.stdin.emit('keypress', 'n', 'n'), 0)
    await apt(stdio, ['remove', 'test'])
    expect(fetch.post).not.toHaveBeenCalled()
  })

  it('succeeded', async () => {
    fetch.post.mockResolvedValue({ code: 0, message: 'ok' })
    const stdio = new Stdio()

    setTimeout(() => process.stdin.emit('keypress', 'y', 'y'), 0)
    await apt(stdio, ['remove', 'test'])
    expect(fetch.post).toHaveBeenCalledWith('/admin/plugins/manage', {
      action: 'delete',
      name: 'test',
    })
    expect(stdio.getStdout()).toContain('ok')
  })
})
