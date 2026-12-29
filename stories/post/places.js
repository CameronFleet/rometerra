// Lazy map adapter. The city can override any anchor with a surveyed floor
// or interior. A preview uses the same destinations on local display floors.
import * as T from 'three'
import { sites, venues, nearest } from '../../src/city/world.js'
import { moved } from '../../src/map/places-2.js'
import { QUAYS } from '../../src/ostia/barge.js'

export const places = {
  forum: sites.flavia, rostra: sites.rostra, basilica: venues.aemilia,
  water: sites.water, forge: sites.forge, grain: sites.grain, oven: sites.oven,
  titus: sites.titus, baths: venues.baths, gaius: sites.gaius, kiln: sites.kiln,
  loom: sites.loom, capitol: venues.capitol, circus: sites.circus, quay: sites.nia,
  nonius: QUAYS.rome.man, campus: moved('course:campus:start') || sites.flax,
}
export function locate(ctx, id) {
  const p = ctx.places[id]
  if (!Number.isFinite(p?.x) || !Number.isFinite(p?.z)) throw Error('Missing Post place ' + id)
  return p
}
export function station(ctx, place, view = place) {
  const anchor = locate(ctx, place)
  const root = new T.Group()
  root.name = 'post:' + place
  if (!ctx.preview) {
    const y = ctx.floor(anchor.x, anchor.z)
    const floor = y == null ? anchor.approach || nearest(anchor) : anchor
    if (!floor) throw Error('No floor at ' + root.name)
    const height = y ?? ctx.floor(floor.x, floor.z)
    if (height == null) throw Error('No approach at ' + root.name)
    const front = (view === 'door' || place === 'quay') && anchor.front
    if (front) root.userData.cityDoor = { model: anchor.model, ...anchor.door }
    const pose = front || anchor.court || floor
    root.position.set(pose.x, ctx.floor(pose.x, pose.z) ?? height, pose.z)
    root.rotation.y = pose.yaw ?? anchor.yaw ?? 0
  }
  ctx.scene.add(root)
  const fixtures = ctx.preview ? ctx.dress?.(root, view) || {} : {}
  return { root, fixtures }
}
