// Keep raw captures even if the report writer fails. This allows offline
// reviews of the same journey without another browser or reroll.
await import('./capture.mjs')
await import('./build.mjs')
