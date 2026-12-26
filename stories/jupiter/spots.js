import { V } from '../parts/props.js'
// Any point of a moving thing, in the local metres of its stage.
export function at(object,point=V(0,0,0)) {
  let root = object
  while (root.parent && !root.userData.stage) root = root.parent
  root.updateWorldMatrix(true,true)
  const p = root.worldToLocal(object.localToWorld(point.clone()))
  return [p.x,p.y,p.z]
}
export const handAt = (rig,i=0,y=-.36)=>at(rig.joints[i],V(0,y,.04))
