import type { Mock } from 'vitest'
import type * as net from '../../../src/scripts/net'

export type { ResponseBody } from '../../../src/scripts/net'

export const init: typeof net.init

export const walkFetch: Mock<typeof net.walkFetch>

type FetchFn = <T = any>(url: string, data?: object) => Promise<T>

export const get: Mock<(...args: Parameters<typeof net.get>) => any> & FetchFn

export const post: Mock<(...args: Parameters<typeof net.post>) => any> & FetchFn

export const put: Mock<(...args: Parameters<typeof net.put>) => any> & FetchFn

export const del: Mock<(...args: Parameters<typeof net.del>) => any> & FetchFn
