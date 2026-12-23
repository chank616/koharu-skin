const bus = new Map<string | symbol, Set<CallableFunction>>()

function subscribe(event: string | symbol, listener: CallableFunction) {
  if (!bus.has(event)) {
    bus.set(event, new Set())
  }
  const listeners = bus.get(event)!
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

function publish(event: string | symbol, payload?: unknown) {
  bus.get(event)?.forEach((listener) => listener(payload))
}

// The synchronous plugin entry and the lazy pages must share one bus.
export const { on, emit } = (blessing.event ??= {
  on: subscribe,
  emit: publish,
})
