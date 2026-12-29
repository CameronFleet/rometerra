// Pick the first free lane even if earlier blows had longer projectile delays.
export function splat(layer, to, damage, kind, delay) {
  const tag = document.createElement('em')
  let lane = 0
  while (layer.querySelector('em[data-to="' + to + '"][data-lane="' + lane + '"]')) lane++
  tag.dataset.to = to
  tag.dataset.lane = lane
  tag.style.marginTop = 64 * lane + 'px'
  tag.className = 'splat ' + kind + (to === -1 ? ' taken' : '')
  const glyph =
    kind === 'block'
      ? '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><path d="M3 5L16 1 29 5V14Q29 24 16 31Q3 24 3 14Z" fill="#eafaff"/><path d="M16 5L25 8V14Q25 21 16 26Z" fill="#739bb6"/></svg>'
      : kind === 'miss'
        ? '–'
        : damage
  tag.innerHTML = '<b>' + glyph + '</b>' + (kind === 'hit' ? '' : '<small>' + kind.toUpperCase() + '</small>')
  tag.style.animationDelay = delay + 'ms'
  layer.append(tag)
  if (kind === 'max' && !document.body.classList.contains('still')) {
    document
      .querySelector('#world')
      .animate(
        [
          { filter: 'brightness(1)' },
          { filter: 'brightness(1.26) saturate(1.16)', offset: 0.22 },
          { filter: 'brightness(1)' },
        ],
        { duration: 180, delay },
      )
  }
  setTimeout(() => tag.remove(), 1250 + delay)
  return tag
}
