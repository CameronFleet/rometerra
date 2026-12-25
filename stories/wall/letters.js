import { group, line, box, red, gold, ivory, hide, ink, disc } from './props.js'

// Brush strokes in a two by four grid. Keep letters as meshes so the
// painter can work across the wall one stroke at a time.
const alphabet = {
  A:'042044 1333',C:'40000444',E:'40000444 0232',F:'040040 0232',G:'400004444222',
  I:'0040 2024 0444',L:'000444',M:'0400224044',O:'0004444000',R:'0400404202 2244',
  S:'400002424404',U:'00044440',X:'0044 0440', '·':'2223'
}
export function lettering(root,text,x,y,z,width,colour=red) {
  const title = group(root,x,y,z)
  title.name=text
  const k = width/(6*text.length-2)
  const strokes = []
  for (let i=0;i<text.length;i++) for (const path of (alphabet[text[i]] || '').split(' ')) {
    const point = j => [(6*i+Number(path[j]))*k-width/2,(2-Number(path[j+1]))*k]
    for (let j=2;j<path.length;j+=2) strokes.push(line(title,colour,point(j-2),point(j),0,k*0.89))
  }
  return { title,strokes }
}
export function bill(root,x,y,z,title='FEROX',w=2.4) {
  const g = group(root,x,y,z)
  const page = box(g,ivory,0,0,0,w,1.72,0.05)
  for (const s of [-1,1]) {
    box(g,hide,0,s*0.89,-0.02,w+0.18,0.085,0.12)
    box(g,red,0,s*0.75,0.036,w-0.16,0.028,0.025)
    disc(g,gold,s*(w/2-0.14),0.63,0.046,0.055)
  }
  const name = lettering(g,title,0,0.28,0.06,w*0.78)
  for (const y of [-0.14,-0.61]) box(g,ink,0,y,0.033,w*0.78,0.018,0.01)
  return {g,page,name}
}
export function mark(parent,x,y,z,colour) {
  const g=group(parent,x,y,z)
  const strokes = [line(g,colour,[-0.16,0.16],[-0.16,-0.16],0,0.046),
    line(g,colour,[-0.16,-0.16],[0.15,-0.16],0,0.046),
    line(g,colour,[-0.03,-0.04],[0.2,0.16],0,0.046)]
  return {g,strokes}
}
export function ladder(root) {
  const g = group(root,0,0,0.5)
  g.rotation.x = -0.17
  for (const x of [-0.51,0.51]) {
    box(g,hide,x,1.85,0,0.109,3.7,0.12)
    for (const y of [0.19,1.29,2.79,3.59]) box(g,gold,x,y,0,0.12,0.09,0.14)
  }
  for (let i=0;i<9;i++) box(g,0xbc8051,0,0.28+i*0.38,0,1.04,0.088,0.09)
  return g
}
