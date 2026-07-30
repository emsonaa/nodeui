type UpdateCallback = () => void

let scheduled = false
const pendingCallbacks: Set<UpdateCallback> = new Set()

/**
 * Schedule a re-render callback. Multiple calls within the same tick are batched
 * into a single execution via setImmediate — the Node.js equivalent of
 * React's scheduler (which uses MessageChannel in the browser).
 */
export function scheduleUpdate(callback: UpdateCallback): void {
  pendingCallbacks.add(callback)
  if (!scheduled) {
    scheduled = true
    setImmediate(flush)
  }
}

function flush(): void {
  scheduled = false
  const callbacks = [...pendingCallbacks]
  pendingCallbacks.clear()
  for (const cb of callbacks) {
    cb()
  }
}

/** Run callback synchronously in the next microtask (for layout effects). */
export function scheduleLayoutEffect(callback: UpdateCallback): void {
  Promise.resolve().then(callback)
}

/** Cancel a previously scheduled update. */
export function cancelUpdate(callback: UpdateCallback): void {
  pendingCallbacks.delete(callback)
}

/** Flush all pending updates immediately (used in tests). */
export function flushSync(): void {
  if (pendingCallbacks.size === 0) return
  flush()
}
