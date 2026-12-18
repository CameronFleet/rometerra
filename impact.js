// Pick the first free lane even if earlier blows had longer projectile delays.
export function splat(layer, to, damage, kind, delay) {
  const tag = document.createElement('em')
  let lane = 0
  while (layer.querySelector('em[data-to="' + to + '"][data-lane="' + lane + '"]')) lane++
  tag.dataset.to = to
  tag.dataset.lane = lane
  tag.style.marginTop = -54 * lane + 'px'
  tag.className = 'splat ' + kind + (to === -1 ? ' taken' : '')
  tag.innerHTML =
    '<b>' + damage + '</b>' + (kind === 'hit' ? '' : '<small>' + kind.toUpperCase() + '</small>')
  tag.style.animationDelay = delay + 'ms'
  layer.append(tag)
  setTimeout(() => tag.remove(), 1250 + delay)
  return tag
}
