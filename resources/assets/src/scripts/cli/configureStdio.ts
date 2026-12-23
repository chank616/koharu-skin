import type { Stdio } from 'blessing-skin-shell'
import * as event from '../event'

export function hackStdin() {
  if (process.env.NODE_ENV === 'test') {
    return process.stdin
  }

  let off: (() => void) | undefined
  return {
    on(eventName: string | symbol, handler: (...args: any[]) => void) {
      if (eventName === 'keypress') {
        off = event.on('terminalKeyPress', (key: string) => {
          handler(key, key)
        })
      }
      return this
    },
    isTTY: true,
    setRawMode(_enabled: boolean) {
      return this
    },
    removeListener(_name: string | symbol, _handler: (...args: any[]) => void) {
      off?.()
      return this
    },
  } as NodeJS.ReadStream
}

export function hackStdout(stdio: Stdio) {
  return {
    write(msg: string) {
      stdio.print(msg.replace(/\n/g, '\r\n'))
      return true
    },
  } as NodeJS.WriteStream
}
