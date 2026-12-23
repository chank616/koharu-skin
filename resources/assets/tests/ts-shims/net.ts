import type { Mock } from 'vitest'
import type * as net from '../../src/scripts/net'

export type { ResponseBody } from '../../src/scripts/net'

export const init = {} as typeof net.init

export const walkFetch = {} as Mock<typeof net.walkFetch>

type FetchFn = <T = any>(url: string, data?: object) => Promise<T>

export const get = {} as Mock<(...args: Parameters<typeof net.get>) => any> & FetchFn

export const post = {} as Mock<(...args: Parameters<typeof net.post>) => any> & FetchFn

export const put = {} as Mock<(...args: Parameters<typeof net.put>) => any> & FetchFn

export const del = {} as Mock<(...args: Parameters<typeof net.del>) => any> & FetchFn
