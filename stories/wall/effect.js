// A failed sound or view hook must not take the next tap with it.
// Log a broken hook once, including a rejection from a suspended mixer.
const failed = new WeakSet()
export function effect(fn,...args) {
  if (typeof fn !== 'function') return
  function report(err) {
    if (failed.has(fn)) return
    failed.add(fn)
    console.warn('Wall callback',err)
  }
  try {
    const value = fn(...args)
    value?.catch?.(report)
    return value
  } catch (err) { report(err) }
}
